-- Aviso de pedido pronto: quando a cozinha conclui, o garçom vê o pedido até marcar como entregue.

alter table public.orders add column entregue_em timestamptz; -- garçom levou o pedido à mesa

/** Igual ao painel de 0004, mais os 'prontos': concluídos pela cozinha, ainda não entregues, de mesas abertas. */
create or replace function public.painel(p_slug text) returns jsonb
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
    'prontos', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', o.id, 'tab_id', o.tab_id, 'mesa', m.numero, 'cliente', g.nome, 'pronto_em', o.concluido_em,
        'itens', (select jsonb_agg(jsonb_build_object('nome', oi.nome, 'qtd', oi.qtd) order by oi.id)
                  from public.order_items oi where oi.order_id = o.id)
      ) order by o.concluido_em)
      from public.orders o
      join public.tabs t on t.id = o.tab_id
      join public.tables m on m.id = t.table_id
      join public.guests g on g.id = o.guest_id
      where o.restaurant_id = v_rest and o.concluido_em is not null and o.entregue_em is null
        and t.fechada_em is null and o.criado_em > now() - interval '12 hours'), '[]'),
    'alertas', coalesce((
      select jsonb_agg(jsonb_build_object('id', a.id, 'mesa', m.numero, 'cliente', g.nome, 'tipo', a.tipo, 'criado_em', a.criado_em)
        order by a.criado_em)
      from public.alerts a
      join public.tabs t on t.id = a.tab_id
      join public.tables m on m.id = t.table_id
      left join public.guests g on g.id = a.guest_id
      where a.restaurant_id = v_rest and a.atendido_em is null), '[]'));
end $$;

create function public.entregar_pedido(p_pedido uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._exigir_area((select restaurant_id from public.orders where id = p_pedido), 'garcom');
  update public.orders set entregue_em = now() where id = p_pedido and concluido_em is not null and entregue_em is null;
end $$;

revoke execute on function public.entregar_pedido(uuid) from public, anon;
grant execute on function public.entregar_pedido(uuid) to authenticated;
