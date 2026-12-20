-- Cada login pertence a um só restaurante: quem é de um não vê as telas (nem os pedidos) de outro.
create unique index members_um_restaurante on public.members (user_id);

create or replace function public.adicionar_membro(p_slug text, p_user uuid, p_areas text[]) returns void
language plpgsql security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug);
begin
  if p_areas is null or cardinality(p_areas) = 0 or not (p_areas <@ array['cozinha', 'garcom', 'caixa']::text[]) then
    raise exception 'Marque pelo menos uma área: cozinha, garçom ou caixa.'; end if;
  if p_user = auth.uid() then raise exception 'Você não pode mudar o próprio acesso.'; end if;
  if exists (select 1 from public.members where user_id = p_user and restaurant_id <> v_rest) then
    raise exception 'Esse e-mail já pertence a outro restaurante.'; end if;
  insert into public.members (restaurant_id, user_id, papel, areas) values (v_rest, p_user, 'equipe', p_areas)
    on conflict (restaurant_id, user_id) do update set areas = excluded.areas where public.members.papel = 'equipe';
end $$;

create or replace function public.plataforma_criar_restaurante(p_slug text, p_nome text, p_admin uuid, p_pago_ate date) returns void
language plpgsql security definer set search_path = '' as $$
declare v_rest uuid;
begin
  perform public._exigir_dono();
  if char_length(trim(coalesce(p_nome, ''))) not between 1 and 60 then raise exception 'Nome inválido.'; end if;
  if exists (select 1 from public.restaurants where slug = p_slug) then raise exception 'Esse endereço já está em uso.'; end if;
  if exists (select 1 from public.members where user_id = p_admin) then raise exception 'Esse e-mail já pertence a outro restaurante.'; end if;
  insert into public.restaurants (slug, nome, pago_ate) values (p_slug, trim(p_nome), p_pago_ate) returning id into v_rest;
  insert into public.members (restaurant_id, user_id, papel) values (v_rest, p_admin, 'admin');
  insert into public.tables (restaurant_id, numero) select v_rest, n from generate_series(1, 10) n;
end $$;
