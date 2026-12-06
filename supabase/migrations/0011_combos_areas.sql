-- Fase 10: combos (grupos de escolha) e áreas da equipe também no banco.

-- Combos: adicional com grupo = opção de escolha obrigatória (exatamente 1 por grupo) ---------
alter table public.addons add column grupo text check (grupo is null or char_length(grupo) between 1 and 30);

create or replace function public.fazer_pedido(p_slug text, p_mesa int, p_device text, p_itens jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare g record; v_order uuid; v_status text; it jsonb; v_prod record; v_add jsonb; v_qtd int;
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
    select id, nome, preco_centavos into v_prod from public.products
      where id = (it->>'produto_id')::uuid and restaurant_id = g.restaurant_id and ativo;
    if v_prod.id is null then raise exception 'Produto indisponível.'; end if;

    select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', a.id, 'nome', a.nome, 'preco_centavos', a.preco_centavos, 'grupo', a.grupo))), '[]')
      into v_add from public.addons a
      where a.product_id = v_prod.id
        and a.id::text in (select jsonb_array_elements_text(coalesce(it->'adicionais', '[]')));
    if jsonb_array_length(v_add) <> jsonb_array_length(coalesce(it->'adicionais', '[]')) then
      raise exception 'Adicional inválido.'; end if;
    if exists (select 1 from jsonb_array_elements(v_add) x where x ? 'grupo' group by x->>'grupo' having count(*) > 1)
       or exists (select 1 from public.addons a where a.product_id = v_prod.id and a.grupo is not null
                  and not exists (select 1 from jsonb_array_elements(v_add) x where x->>'grupo' = a.grupo)) then
      raise exception 'Escolha uma opção em cada grupo do combo.'; end if;

    insert into public.order_items (order_id, product_id, nome, preco_unit_centavos, qtd, adicionais, obs)
      values (v_order, v_prod.id, v_prod.nome, v_prod.preco_centavos, v_qtd, v_add,
              nullif(left(trim(coalesce(it->>'obs', '')), 140), ''));
  end loop;
  return jsonb_build_object('order_id', v_order, 'status', v_status);
end $$;

create or replace function public.salvar_produto(p_slug text, p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug); v_id uuid := (p->>'id')::uuid; v_nome text := trim(coalesce(p->>'nome', ''));
  v_preco int := (p->>'preco_centavos')::int; v_cat uuid := (p->>'categoria_id')::uuid; a jsonb; v_manter uuid[] := '{}';
begin
  if char_length(v_nome) not between 1 and 80 then raise exception 'Nome do produto inválido.'; end if;
  if v_preco is null or v_preco not between 0 and 10000000 then raise exception 'Preço inválido.'; end if;
  if not exists (select 1 from public.categories where id = v_cat and restaurant_id = v_rest) then raise exception 'Categoria inválida.'; end if;
  if jsonb_typeof(coalesce(p->'adicionais', '[]')) <> 'array' then raise exception 'Adicionais inválidos.'; end if;
  if jsonb_array_length(coalesce(p->'adicionais', '[]')) > 20 then raise exception 'No máximo 20 adicionais.'; end if;

  if v_id is null then
    insert into public.products (restaurant_id, category_id, nome, descricao, preco_centavos, foto_url, ativo, ordem)
      values (v_rest, v_cat, v_nome, nullif(left(trim(coalesce(p->>'descricao', '')), 300), ''), v_preco, p->>'foto_url',
              coalesce((p->>'ativo')::boolean, true), coalesce((select max(ordem) + 1 from public.products where category_id = v_cat), 1))
      returning id into v_id;
  else
    update public.products set category_id = v_cat, nome = v_nome, descricao = nullif(left(trim(coalesce(p->>'descricao', '')), 300), ''),
      preco_centavos = v_preco, foto_url = p->>'foto_url', ativo = coalesce((p->>'ativo')::boolean, true)
      where id = v_id and restaurant_id = v_rest returning id into v_id;
    if v_id is null then raise exception 'Produto não encontrado.'; end if;
  end if;

  for a in select * from jsonb_array_elements(coalesce(p->'adicionais', '[]')) loop
    if char_length(trim(coalesce(a->>'nome', ''))) not between 1 and 40 or coalesce((a->>'preco_centavos')::int, -1) not between 0 and 1000000 then
      raise exception 'Adicional inválido.'; end if;
    if char_length(coalesce(trim(a->>'grupo'), '')) > 30 then raise exception 'Nome do grupo muito longo (até 30 letras).'; end if;
    if a->>'id' is not null and exists (select 1 from public.addons where id = (a->>'id')::uuid and product_id = v_id) then
      update public.addons set nome = trim(a->>'nome'), preco_centavos = (a->>'preco_centavos')::int, grupo = nullif(trim(a->>'grupo'), '')
        where id = (a->>'id')::uuid;
      v_manter := v_manter || (a->>'id')::uuid;
    else
      insert into public.addons (restaurant_id, product_id, nome, preco_centavos, grupo)
        values (v_rest, v_id, trim(a->>'nome'), (a->>'preco_centavos')::int, nullif(trim(a->>'grupo'), '')) returning id into v_cat;
      v_manter := v_manter || v_cat;
    end if;
  end loop;
  delete from public.addons where product_id = v_id and not (id = any (v_manter));
  return v_id;
end $$;

create or replace function public.admin_dados(p_slug text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug);
begin
  return jsonb_build_object(
    'restaurante', (select jsonb_build_object('id', id, 'slug', slug, 'nome', nome, 'tema', tema, 'cor_destaque', cor_destaque, 'logo_url', logo_url, 'config', config)
                    from public.restaurants where id = v_rest),
    'categorias', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'nome', nome) order by ordem, nome)
                            from public.categories where restaurant_id = v_rest), '[]'),
    'produtos', coalesce((select jsonb_agg(jsonb_build_object(
        'id', p.id, 'category_id', p.category_id, 'nome', p.nome, 'descricao', p.descricao, 'preco_centavos', p.preco_centavos,
        'foto_url', p.foto_url, 'ativo', p.ativo,
        'adicionais', coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', a.id, 'nome', a.nome, 'preco_centavos', a.preco_centavos, 'grupo', a.grupo))
                                  order by a.grupo nulls first, a.nome)
                                from public.addons a where a.product_id = p.id), '[]')) order by p.ordem, p.nome)
      from public.products p where p.restaurant_id = v_rest), '[]'),
    'mesas', (select count(*) from public.tables where restaurant_id = v_rest),
    'equipe', coalesce((select jsonb_agg(jsonb_build_object('user_id', m.user_id, 'email', u.email, 'papel', m.papel, 'areas', m.areas)
                        order by m.papel, u.email)
                        from public.members m join auth.users u on u.id = m.user_id where m.restaurant_id = v_rest), '[]'));
end $$;

-- Áreas no banco: cozinha conclui pedidos; garçom vê mesas abertas, conta e fecha a mesa. Admin entra em tudo.
create function public.pode_area(rid uuid, p_area text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members m where m.restaurant_id = rid and m.user_id = auth.uid()
                 and (m.papel = 'admin' or p_area = any (m.areas)));
$$;

create function public._exigir_area(rid uuid, p_area text) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if rid is null or not public.pode_area(rid, p_area) then raise exception 'Sem permissão.'; end if;
end $$;

-- As funções antigas viram internas; as novas checam a área e chamam as antigas.
alter function public.concluir_pedido(uuid) rename to _concluir_pedido;
alter function public.mesas_abertas(text) rename to _mesas_abertas;
alter function public.conta_mesa(uuid) rename to _conta_mesa;
alter function public.fechar_mesa(uuid) rename to _fechar_mesa;

create function public.concluir_pedido(p_pedido uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._exigir_area((select restaurant_id from public.orders where id = p_pedido), 'cozinha');
  perform public._concluir_pedido(p_pedido);
end $$;

create function public.mesas_abertas(p_slug text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public._exigir_area((select id from public.restaurants where slug = p_slug), 'garcom');
  return public._mesas_abertas(p_slug);
end $$;

create function public.conta_mesa(p_tab uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public._exigir_area((select restaurant_id from public.tabs where id = p_tab), 'garcom');
  return public._conta_mesa(p_tab);
end $$;

create function public.fechar_mesa(p_tab uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._exigir_area((select restaurant_id from public.tabs where id = p_tab), 'garcom');
  perform public._fechar_mesa(p_tab);
end $$;

-- A equipe só muda pedidos, contas e alertas pelas funções (que checam a área), nunca direto na tabela.
revoke update on public.tabs, public.orders, public.alerts from authenticated;

revoke execute on function public.pode_area(uuid, text), public._exigir_area(uuid, text), public._concluir_pedido(uuid),
  public._mesas_abertas(text), public._conta_mesa(uuid), public._fechar_mesa(uuid) from public, anon, authenticated;
revoke execute on function public.concluir_pedido(uuid), public.mesas_abertas(text), public.conta_mesa(uuid), public.fechar_mesa(uuid)
  from public, anon;
grant execute on function public.concluir_pedido(uuid), public.mesas_abertas(text), public.conta_mesa(uuid), public.fechar_mesa(uuid)
  to authenticated;
