-- Fase 11: caixa. Nova área "caixa", tabela de pagamentos e funções de cobrança.

-- Área "caixa" na equipe --------------------------------------------------------------------------
alter table public.members drop constraint members_areas_check;
alter table public.members add constraint members_areas_check check (areas <@ array['cozinha', 'garcom', 'caixa']::text[]);

create or replace function public.adicionar_membro(p_slug text, p_user uuid, p_areas text[]) returns void
language plpgsql security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug);
begin
  if p_areas is null or cardinality(p_areas) = 0 or not (p_areas <@ array['cozinha', 'garcom', 'caixa']::text[]) then
    raise exception 'Marque pelo menos uma área: cozinha, garçom ou caixa.'; end if;
  if p_user = auth.uid() then raise exception 'Você não pode mudar o próprio acesso.'; end if;
  insert into public.members (restaurant_id, user_id, papel, areas) values (v_rest, p_user, 'equipe', p_areas)
    on conflict (restaurant_id, user_id) do update set areas = excluded.areas where public.members.papel = 'equipe';
end $$;

-- Garçom ou caixa: veem as mesas abertas e a conta, e fecham a mesa.
create function public._exigir_garcom_ou_caixa(rid uuid) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if rid is null or not (public.pode_area(rid, 'garcom') or public.pode_area(rid, 'caixa')) then raise exception 'Sem permissão.'; end if;
end $$;

create or replace function public.mesas_abertas(p_slug text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public._exigir_garcom_ou_caixa((select id from public.restaurants where slug = p_slug));
  return public._mesas_abertas(p_slug);
end $$;

create or replace function public.conta_mesa(p_tab uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public._exigir_garcom_ou_caixa((select restaurant_id from public.tabs where id = p_tab));
  return public._conta_mesa(p_tab);
end $$;

create or replace function public.fechar_mesa(p_tab uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._exigir_garcom_ou_caixa((select restaurant_id from public.tabs where id = p_tab));
  perform public._fechar_mesa(p_tab);
end $$;

-- Pagamentos ---------------------------------------------------------------------------------------
-- valor_centavos abate da conta; troco_centavos é o que voltou ao cliente (só dinheiro).
create table public.pagamentos (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants on delete cascade,
  tab_id uuid not null references public.tabs on delete cascade,
  forma text not null check (forma in ('dinheiro', 'pix', 'debito', 'credito')),
  valor_centavos int not null check (valor_centavos > 0),
  troco_centavos int not null default 0 check (troco_centavos >= 0 and (troco_centavos = 0 or forma = 'dinheiro')),
  recebido_por uuid references auth.users on delete set null,
  criado_em timestamptz not null default now()
);
create index pagamentos_tab_idx on public.pagamentos (tab_id);
create index pagamentos_dia_idx on public.pagamentos (restaurant_id, criado_em);
alter table public.pagamentos enable row level security; -- sem políticas: só pelas funções abaixo
revoke all on public.pagamentos from anon, authenticated;

/** Total da conta com serviço, igual a src/domain/conta.ts: o serviço é arredondado por pessoa. */
create function public._total_conta(p_tab uuid) returns int
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(s + round(s * coalesce((r.config->>'taxa_servico')::numeric, 0) / 100)), 0)::int
  from (
    select o.guest_id, sum((oi.preco_unit_centavos + coalesce((select sum((a->>'preco_centavos')::int) from jsonb_array_elements(oi.adicionais) a), 0)) * oi.qtd) s
    from public.orders o join public.order_items oi on oi.order_id = o.id where o.tab_id = p_tab group by o.guest_id
  ) x cross join public.restaurants r where r.id = (select restaurant_id from public.tabs where id = p_tab);
$$;

create function public.caixa_mesa(p_tab uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public._exigir_area((select restaurant_id from public.tabs where id = p_tab), 'caixa');
  return jsonb_build_object('conta', public._conta_mesa(p_tab), 'pagamentos', coalesce((
    select jsonb_agg(jsonb_build_object('id', id, 'forma', forma, 'valor_centavos', valor_centavos,
      'troco_centavos', troco_centavos, 'criado_em', criado_em) order by criado_em)
    from public.pagamentos where tab_id = p_tab), '[]'));
end $$;

create function public.registrar_pagamento(p_tab uuid, p_forma text, p_valor int, p_troco int) returns void
language plpgsql security definer set search_path = '' as $$
declare t record; v_falta int;
begin
  select id, restaurant_id, fechada_em into t from public.tabs where id = p_tab for update; -- um pagamento por vez na mesa
  perform public._exigir_area(t.restaurant_id, 'caixa');
  if t.fechada_em is not null then raise exception 'Esta mesa já foi fechada.'; end if;
  v_falta := public._total_conta(p_tab) - coalesce((select sum(valor_centavos) from public.pagamentos where tab_id = p_tab), 0);
  if p_valor is null or p_valor < 1 or p_valor > v_falta then raise exception 'O valor passa do que falta pagar.'; end if;
  if coalesce(p_troco, 0) < 0 or (coalesce(p_troco, 0) > 0 and p_forma <> 'dinheiro') then raise exception 'Só tem troco no dinheiro.'; end if;
  insert into public.pagamentos (restaurant_id, tab_id, forma, valor_centavos, troco_centavos, recebido_por)
    values (t.restaurant_id, p_tab, p_forma, p_valor, coalesce(p_troco, 0), auth.uid());
end $$;

/** Pagamentos de um dia (horário de Brasília), para o fechamento do caixa. */
create function public.pagamentos_do_dia(p_slug text, p_dia date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_rest uuid := (select id from public.restaurants where slug = p_slug);
begin
  perform public._exigir_area(v_rest, 'caixa');
  return coalesce((select jsonb_agg(jsonb_build_object('tab_id', tab_id, 'forma', forma, 'valor_centavos', valor_centavos))
    from public.pagamentos where restaurant_id = v_rest
      and criado_em >= (p_dia::timestamp at time zone 'America/Sao_Paulo')
      and criado_em < ((p_dia + 1)::timestamp at time zone 'America/Sao_Paulo')), '[]');
end $$;

revoke execute on function public._exigir_garcom_ou_caixa(uuid), public._total_conta(uuid) from public, anon, authenticated;
revoke execute on function public.caixa_mesa(uuid), public.registrar_pagamento(uuid, text, int, int), public.pagamentos_do_dia(text, date)
  from public, anon;
grant execute on function public.caixa_mesa(uuid), public.registrar_pagamento(uuid, text, int, int), public.pagamentos_do_dia(text, date)
  to authenticated;
