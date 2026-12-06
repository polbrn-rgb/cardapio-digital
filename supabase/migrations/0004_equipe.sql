-- Funções da equipe (cozinha, garçom, admin). Todas exigem login e vínculo com o restaurante.

alter table public.orders add column concluido_em timestamptz; -- cozinha marcou como feito (some do painel)

create function public._exigir_membro(rid uuid) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if rid is null or not public.is_member(rid) then raise exception 'Sem permissão.'; end if;
end $$;

create function public.meus_restaurantes()
returns table (slug text, nome text, papel text)
language sql stable security definer set search_path = '' as $$
  select r.slug, r.nome, m.papel from public.members m join public.restaurants r on r.id = m.restaurant_id
  where m.user_id = auth.uid() order by r.nome;
$$;

/** Tudo que a cozinha precisa: pedidos não concluídos (últimas 12 h) e alertas em aberto. */
create function public.painel(p_slug text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_rest uuid;
begin
  select id into v_rest from public.restaurants where slug = p_slug;
  perform public._exigir_membro(v_rest);
  return jsonb_build_object(
    'pedidos', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', o.id, 'tab_id', o.tab_id, 'mesa', m.numero, 'cliente', g.nome, 'status', o.status, 'criado_em', o.criado_em,
        'itens', (select jsonb_agg(jsonb_build_object('nome', oi.nome, 'qtd', oi.qtd, 'adicionais', oi.adicionais, 'obs', oi.obs) order by oi.id)
                  from public.order_items oi where oi.order_id = o.id)
      ) order by o.criado_em)
      from public.orders o
      join public.tabs t on t.id = o.tab_id
      join public.tables m on m.id = t.table_id
      join public.guests g on g.id = o.guest_id
      where o.restaurant_id = v_rest and o.concluido_em is null and o.criado_em > now() - interval '12 hours'), '[]'),
    'alertas', coalesce((
      select jsonb_agg(jsonb_build_object('id', a.id, 'mesa', m.numero, 'cliente', g.nome, 'tipo', a.tipo, 'criado_em', a.criado_em)
        order by a.criado_em)
      from public.alerts a
      join public.tabs t on t.id = a.tab_id
      join public.tables m on m.id = t.table_id
      left join public.guests g on g.id = a.guest_id
      where a.restaurant_id = v_rest and a.atendido_em is null), '[]'));
end $$;

create function public.confirmar_mesa(p_tab uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._exigir_membro((select restaurant_id from public.tabs where id = p_tab));
  update public.tabs set confirmada = true where id = p_tab;
  update public.orders set status = 'realizado' where tab_id = p_tab and status = 'aguardando_confirmacao';
end $$;

create function public.atender_alerta(p_alerta uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._exigir_membro((select restaurant_id from public.alerts where id = p_alerta));
  update public.alerts set atendido_em = now() where id = p_alerta and atendido_em is null;
end $$;

create function public.concluir_pedido(p_pedido uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._exigir_membro((select restaurant_id from public.orders where id = p_pedido));
  update public.orders set concluido_em = now() where id = p_pedido;
end $$;

revoke execute on function public._exigir_membro(uuid) from public, anon, authenticated;
revoke execute on function public.meus_restaurantes(), public.painel(text), public.confirmar_mesa(uuid),
  public.atender_alerta(uuid), public.concluir_pedido(uuid) from public, anon;
grant execute on function public.meus_restaurantes(), public.painel(text), public.confirmar_mesa(uuid),
  public.atender_alerta(uuid), public.concluir_pedido(uuid) to authenticated;
