-- Fluxo do cliente. Tudo que o celular do cliente faz passa por estas funções:
-- elas validam a mesa, o celular (device_id) e calculam os preços no banco.

-- Acha a conta aberta da mesa e a pessoa (celular) dentro dela; erro se não existir.
create function public._guest_da_mesa(p_slug text, p_mesa int, p_device text,
  out restaurant_id uuid, out tab_id uuid, out guest_id uuid, out confirmada boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  select r.id, t.id, g.id, t.confirmada into restaurant_id, tab_id, guest_id, confirmada
  from public.restaurants r
  join public.tables m on m.restaurant_id = r.id and m.numero = p_mesa
  join public.tabs t on t.table_id = m.id and t.fechada_em is null
  join public.guests g on g.tab_id = t.id and g.device_id = p_device
  where r.slug = p_slug;
  if guest_id is null then raise exception 'Entre na mesa antes de continuar.'; end if;
end $$;

create function public.abrir_mesa(p_slug text, p_mesa int, p_device text, p_nome text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_rest uuid; v_mesa uuid; v_tab uuid; v_guest uuid; v_nome text;
begin
  v_nome := regexp_replace(trim(coalesce(p_nome, '')), '\s+', ' ', 'g');
  if char_length(v_nome) not between 2 and 40 then raise exception 'Nome inválido.'; end if;
  if char_length(coalesce(p_device, '')) not between 8 and 64 then raise exception 'Celular inválido.'; end if;

  select r.id, m.id into v_rest, v_mesa from public.restaurants r
    join public.tables m on m.restaurant_id = r.id and m.numero = p_mesa where r.slug = p_slug;
  if v_mesa is null then raise exception 'Mesa não encontrada.'; end if;

  insert into public.tabs (restaurant_id, table_id) values (v_rest, v_mesa)
    on conflict (table_id) where fechada_em is null do nothing;
  select id into v_tab from public.tabs where table_id = v_mesa and fechada_em is null;

  insert into public.guests (tab_id, device_id, nome) values (v_tab, p_device, v_nome)
    on conflict (tab_id, device_id) do update set nome = excluded.nome
    returning id into v_guest;
  return jsonb_build_object('tab_id', v_tab, 'guest_id', v_guest, 'nome', v_nome);
end $$;

create function public.fazer_pedido(p_slug text, p_mesa int, p_device text, p_itens jsonb)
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

    select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'nome', a.nome, 'preco_centavos', a.preco_centavos)), '[]')
      into v_add from public.addons a
      where a.product_id = v_prod.id
        and a.id::text in (select jsonb_array_elements_text(coalesce(it->'adicionais', '[]')));
    if jsonb_array_length(v_add) <> jsonb_array_length(coalesce(it->'adicionais', '[]')) then
      raise exception 'Adicional inválido.'; end if;

    insert into public.order_items (order_id, product_id, nome, preco_unit_centavos, qtd, adicionais, obs)
      values (v_order, v_prod.id, v_prod.nome, v_prod.preco_centavos, v_qtd, v_add,
              nullif(left(trim(coalesce(it->>'obs', '')), 140), ''));
  end loop;
  return jsonb_build_object('order_id', v_order, 'status', v_status);
end $$;

create function public.ver_conta(p_slug text, p_mesa int, p_device text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare g record;
begin
  select * into g from public._guest_da_mesa(p_slug, p_mesa, p_device);
  return jsonb_build_object(
    'confirmada', g.confirmada,
    'meu_guest_id', g.guest_id,
    'taxa_servico', coalesce((select (config->>'taxa_servico')::numeric from public.restaurants where id = g.restaurant_id), 0),
    'itens', coalesce((
      select jsonb_agg(jsonb_build_object(
        'guest_id', gu.id, 'nome_cliente', gu.nome, 'produto_id', oi.product_id, 'nome', oi.nome,
        'preco_unit_centavos', oi.preco_unit_centavos, 'qtd', oi.qtd, 'adicionais', oi.adicionais,
        'obs', oi.obs, 'status', o.status) order by o.criado_em, oi.id)
      from public.orders o join public.order_items oi on oi.order_id = o.id
      join public.guests gu on gu.id = o.guest_id
      where o.tab_id = g.tab_id), '[]'));
end $$;

create function public.criar_alerta(p_slug text, p_mesa int, p_device text, p_tipo text)
returns void language plpgsql security definer set search_path = '' as $$
declare g record;
begin
  if p_tipo not in ('garcom', 'conta') then raise exception 'Tipo de alerta inválido.'; end if;
  select * into g from public._guest_da_mesa(p_slug, p_mesa, p_device);
  -- não duplica: um alerta de cada tipo por conta até ser atendido
  if exists (select 1 from public.alerts where tab_id = g.tab_id and tipo = p_tipo and atendido_em is null) then
    return; end if;
  insert into public.alerts (restaurant_id, tab_id, guest_id, tipo)
    values (g.restaurant_id, g.tab_id, g.guest_id, p_tipo);
end $$;

revoke execute on function public._guest_da_mesa(text, int, text) from public, anon, authenticated;
grant execute on function public.abrir_mesa(text, int, text, text), public.fazer_pedido(text, int, text, jsonb),
  public.ver_conta(text, int, text), public.criar_alerta(text, int, text, text) to anon, authenticated;
