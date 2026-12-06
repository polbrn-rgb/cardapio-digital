-- Sabores no combo: a opção do combo que cita pelo nome um produto com sabores (ex.: "Jarra de suco natural" → "Suco Natural")
-- pede o sabor desse produto, com as regras dele (de 1 até max_sabores, nenhum esgotado; com vários, só o mais caro cobra).
-- Mesma regra de src/domain/sabores-combo.ts.

create function public._produto_da_opcao(p_rest uuid, p_combo uuid, p_opcao text) returns uuid
language sql stable security definer set search_path = '' as $$
  select p.id from public.products p
   where p.restaurant_id = p_rest and p.ativo and p.id <> p_combo
     and position(lower(trim(p.nome)) in lower(trim(p_opcao))) > 0
     and exists (select 1 from public.addons a where a.product_id = p.id and a.sabor)
   order by char_length(trim(p.nome)) desc limit 1;
$$;
revoke execute on function public._produto_da_opcao(uuid, uuid, text) from public, anon, authenticated;

create or replace function public.fazer_pedido(p_slug text, p_mesa int, p_device text, p_itens jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare g record; v_order uuid; v_status text; it jsonb; v_prod record; v_add jsonb; v_lig jsonb; v_pedidos jsonb; v_qtd int; v_caro text;
  v_ligados uuid[];
begin
  select * into g from public._guest_da_mesa(p_slug, p_mesa, p_device);
  if jsonb_typeof(p_itens) <> 'array' or jsonb_array_length(p_itens) not between 1 and 50 then
    raise exception 'Pedido vazio ou grande demais.'; end if;

  v_status := case when g.confirmada then 'realizado' else 'aguardando_confirmacao' end;
  insert into public.orders (restaurant_id, tab_id, guest_id, status)
    values (g.restaurant_id, g.tab_id, g.guest_id, v_status) returning id into v_order;

  for it in select * from jsonb_array_elements(p_itens) loop
    v_qtd := (it->>'qtd')::int;
    if v_qtd is null or v_qtd not between 1 and 50 then raise exception 'Quantidade inválida.'; end if;
    select id, nome, preco_centavos, max_sabores into v_prod from public.products
      where id = (it->>'produto_id')::uuid and restaurant_id = g.restaurant_id and ativo;
    if v_prod.id is null then raise exception 'Produto indisponível.'; end if;
    v_pedidos := coalesce(it->'adicionais', '[]');

    select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', a.id, 'nome', a.nome, 'preco_centavos', a.preco_centavos, 'grupo', a.grupo,
             'sabor', case when a.sabor then true end, 'esgotado', case when a.esgotado then true end))), '[]')
      into v_add from public.addons a
      where a.product_id = v_prod.id and a.id::text in (select jsonb_array_elements_text(v_pedidos));
    if exists (select 1 from jsonb_array_elements(v_add) x where x ? 'grupo' group by x->>'grupo' having count(*) > 1)
       or exists (select 1 from public.addons a where a.product_id = v_prod.id and a.grupo is not null
                  and not exists (select 1 from jsonb_array_elements(v_add) x where x->>'grupo' = a.grupo)) then
      raise exception 'Escolha uma opção em cada grupo do combo.'; end if;
    -- Sabores do próprio produto: de 1 até max_sabores, nenhum esgotado; com vários, só o mais caro cobra a diferença.
    if exists (select 1 from public.addons a where a.product_id = v_prod.id and a.sabor) and (
         (select count(*) from jsonb_array_elements(v_add) x where x ? 'sabor') not between 1 and v_prod.max_sabores
         or exists (select 1 from jsonb_array_elements(v_add) x where x ? 'esgotado')) then
      raise exception 'Escolha o sabor.'; end if;
    v_caro := (select x->>'id' from jsonb_array_elements(v_add) x where x ? 'sabor' order by (x->>'preco_centavos')::int desc limit 1);
    select coalesce(jsonb_agg(case when x ? 'sabor' and x->>'id' <> v_caro then jsonb_set(x, '{preco_centavos}', '0') else x end - 'esgotado'), '[]')
      into v_add from jsonb_array_elements(v_add) x;

    -- Sabores no combo: produtos citados pelas opções escolhidas; cada um pede seus sabores com as regras dele.
    v_ligados := array(select distinct public._produto_da_opcao(g.restaurant_id, v_prod.id, x->>'nome') from jsonb_array_elements(v_add) x
                       where x ? 'grupo' and public._produto_da_opcao(g.restaurant_id, v_prod.id, x->>'nome') is not null);
    if exists (select 1 from public.products p where p.id = any (v_ligados) and (
         (select count(*) from public.addons a where a.product_id = p.id and a.sabor
            and a.id::text in (select jsonb_array_elements_text(v_pedidos))) not between 1 and p.max_sabores
         or exists (select 1 from public.addons a where a.product_id = p.id and a.esgotado
            and a.id::text in (select jsonb_array_elements_text(v_pedidos))))) then
      raise exception 'Escolha o sabor.'; end if;
    select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'nome', s.nome, 'sabor', true,
             'preco_centavos', case when s.n = 1 then s.preco_centavos else 0 end)), '[]')
      into v_lig from (select a.id, a.nome, a.preco_centavos,
                              row_number() over (partition by a.product_id order by a.preco_centavos desc) n
                         from public.addons a
                        where a.product_id = any (v_ligados) and a.sabor
                          and a.id::text in (select jsonb_array_elements_text(v_pedidos))) s;
    if jsonb_array_length(v_add) + jsonb_array_length(v_lig) <> jsonb_array_length(v_pedidos) then
      raise exception 'Adicional inválido.'; end if;

    insert into public.order_items (order_id, product_id, nome, preco_unit_centavos, qtd, adicionais, obs)
      values (v_order, v_prod.id, v_prod.nome, v_prod.preco_centavos, v_qtd, v_add || v_lig,
              nullif(left(trim(coalesce(it->>'obs', '')), 140), ''));
  end loop;
  return jsonb_build_object('order_id', v_order, 'status', v_status);
end $$;
