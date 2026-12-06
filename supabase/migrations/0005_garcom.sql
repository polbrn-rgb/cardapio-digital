-- Funções do garçom: mesas abertas, conta de uma mesa e fechamento.

create function public.mesas_abertas(p_slug text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_rest uuid;
begin
  select id into v_rest from public.restaurants where slug = p_slug;
  perform public._exigir_membro(v_rest);
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'tab_id', t.id, 'mesa', m.numero, 'confirmada', t.confirmada, 'aberta_em', t.aberta_em,
      'pessoas', (select count(*) from public.guests g where g.tab_id = t.id),
      'subtotal_centavos', coalesce((
        select sum((oi.preco_unit_centavos + coalesce((select sum((a->>'preco_centavos')::int) from jsonb_array_elements(oi.adicionais) a), 0)) * oi.qtd)
        from public.orders o join public.order_items oi on oi.order_id = o.id where o.tab_id = t.id), 0),
      'pediu_conta', exists (select 1 from public.alerts a where a.tab_id = t.id and a.tipo = 'conta' and a.atendido_em is null)
    ) order by m.numero)
    from public.tabs t join public.tables m on m.id = t.table_id
    where t.restaurant_id = v_rest and t.fechada_em is null), '[]');
end $$;

/** Mesmo formato de ver_conta (do cliente), para a equipe ver qualquer mesa do restaurante. */
create function public.conta_mesa(p_tab uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_rest uuid; v_conf boolean;
begin
  select restaurant_id, confirmada into v_rest, v_conf from public.tabs where id = p_tab;
  perform public._exigir_membro(v_rest);
  return jsonb_build_object(
    'confirmada', v_conf, 'meu_guest_id', null,
    'taxa_servico', coalesce((select (config->>'taxa_servico')::numeric from public.restaurants where id = v_rest), 0),
    'itens', coalesce((
      select jsonb_agg(jsonb_build_object(
        'guest_id', gu.id, 'nome_cliente', gu.nome, 'produto_id', oi.product_id, 'nome', oi.nome,
        'preco_unit_centavos', oi.preco_unit_centavos, 'qtd', oi.qtd, 'adicionais', oi.adicionais,
        'obs', oi.obs, 'status', o.status) order by o.criado_em, oi.id)
      from public.orders o join public.order_items oi on oi.order_id = o.id join public.guests gu on gu.id = o.guest_id
      where o.tab_id = p_tab), '[]'));
end $$;

create function public.fechar_mesa(p_tab uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._exigir_membro((select restaurant_id from public.tabs where id = p_tab));
  update public.tabs set fechada_em = now() where id = p_tab and fechada_em is null;
  update public.alerts set atendido_em = now() where tab_id = p_tab and atendido_em is null;
end $$;

revoke execute on function public.mesas_abertas(text), public.conta_mesa(uuid), public.fechar_mesa(uuid) from public, anon;
grant execute on function public.mesas_abertas(text), public.conta_mesa(uuid), public.fechar_mesa(uuid) to authenticated;
