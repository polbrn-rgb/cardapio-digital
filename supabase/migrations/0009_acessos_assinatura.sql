-- Fase 9: um admin por restaurante, áreas por pessoa (cozinha/garçom), mensalidade e painel do dono da plataforma.

-- Equipe: papel vira 'admin' (só um por restaurante) ou 'equipe' (com as áreas marcadas pelo admin) ------
alter table public.members add column areas text[] not null default '{}';
alter table public.members drop constraint members_papel_check;
update public.members set areas = array[papel], papel = 'equipe' where papel in ('cozinha', 'garcom');
alter table public.members add constraint members_papel_check check (papel in ('admin', 'equipe'));
alter table public.members add constraint members_areas_check check (areas <@ array['cozinha', 'garcom']::text[]);
create unique index members_um_admin on public.members (restaurant_id) where papel = 'admin';

-- Mensalidade: pago_ate nulo = cortesia (sem vencimento) ---------------------------------------
alter table public.restaurants add column pago_ate date, add column bloqueado boolean not null default false;
update public.restaurants set pago_ate = current_date + 30;

-- Só as funções do banco mexem em restaurante e equipe (o admin não pode mudar a própria mensalidade nem virar 2 admins)
revoke insert, update, delete on public.restaurants, public.members from authenticated;

-- Dono da plataforma (quem vende o sistema). Preenchido à mão no SQL Editor:
--   insert into public.donos (user_id) select id from auth.users where email = 'seu@email';
create table public.donos (user_id uuid primary key references auth.users on delete cascade);
alter table public.donos enable row level security;

create function public.is_dono() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.donos where user_id = auth.uid());
$$;

create function public._exigir_dono() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_dono() then raise exception 'Sem permissão.'; end if;
end $$;

-- Equipe --------------------------------------------------------------------------------------
drop function public.meus_restaurantes();
create function public.meus_restaurantes()
returns table (slug text, nome text, papel text, areas text[], pago_ate date, bloqueado boolean)
language sql stable security definer set search_path = '' as $$
  select r.slug, r.nome, m.papel, m.areas, r.pago_ate, r.bloqueado from public.members m join public.restaurants r on r.id = m.restaurant_id
  where m.user_id = auth.uid() order by r.nome;
$$;

drop function public.adicionar_membro(text, uuid, text);
create function public.adicionar_membro(p_slug text, p_user uuid, p_areas text[]) returns void
language plpgsql security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug);
begin
  if p_areas is null or cardinality(p_areas) = 0 or not (p_areas <@ array['cozinha', 'garcom']::text[]) then
    raise exception 'Marque pelo menos uma área: cozinha ou garçom.'; end if;
  if p_user = auth.uid() then raise exception 'Você não pode mudar o próprio acesso.'; end if;
  insert into public.members (restaurant_id, user_id, papel, areas) values (v_rest, p_user, 'equipe', p_areas)
    on conflict (restaurant_id, user_id) do update set areas = excluded.areas where public.members.papel = 'equipe';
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
        'adicionais', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'nome', a.nome, 'preco_centavos', a.preco_centavos) order by a.nome)
                                from public.addons a where a.product_id = p.id), '[]')) order by p.ordem, p.nome)
      from public.products p where p.restaurant_id = v_rest), '[]'),
    'mesas', (select count(*) from public.tables where restaurant_id = v_rest),
    'equipe', coalesce((select jsonb_agg(jsonb_build_object('user_id', m.user_id, 'email', u.email, 'papel', m.papel, 'areas', m.areas)
                        order by m.papel, u.email)
                        from public.members m join auth.users u on u.id = m.user_id where m.restaurant_id = v_rest), '[]'));
end $$;

-- Painel do dono ------------------------------------------------------------------------------
create function public.plataforma_restaurantes() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public._exigir_dono();
  return coalesce((select jsonb_agg(jsonb_build_object(
      'slug', r.slug, 'nome', r.nome, 'pago_ate', r.pago_ate, 'bloqueado', r.bloqueado, 'criado_em', r.criado_em,
      'admin_email', (select u.email from public.members m join auth.users u on u.id = m.user_id
                      where m.restaurant_id = r.id and m.papel = 'admin')) order by r.nome)
    from public.restaurants r), '[]');
end $$;

create function public.plataforma_criar_restaurante(p_slug text, p_nome text, p_admin uuid, p_pago_ate date) returns void
language plpgsql security definer set search_path = '' as $$
declare v_rest uuid;
begin
  perform public._exigir_dono();
  if char_length(trim(coalesce(p_nome, ''))) not between 1 and 60 then raise exception 'Nome inválido.'; end if;
  if exists (select 1 from public.restaurants where slug = p_slug) then raise exception 'Esse endereço já está em uso.'; end if;
  insert into public.restaurants (slug, nome, pago_ate) values (p_slug, trim(p_nome), p_pago_ate) returning id into v_rest;
  insert into public.members (restaurant_id, user_id, papel) values (v_rest, p_admin, 'admin');
  insert into public.tables (restaurant_id, numero) select v_rest, n from generate_series(1, 10) n;
end $$;

create function public.plataforma_atualizar(p_slug text, p_pago_ate date, p_bloqueado boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._exigir_dono();
  update public.restaurants set pago_ate = p_pago_ate, bloqueado = coalesce(p_bloqueado, false) where slug = p_slug;
  if not found then raise exception 'Restaurante não encontrado.'; end if;
end $$;

revoke execute on function public.is_dono(), public._exigir_dono() from public, anon;
revoke execute on function public._exigir_dono() from authenticated;
grant execute on function public.is_dono() to authenticated;
revoke execute on function public.meus_restaurantes(), public.adicionar_membro(text, uuid, text[]), public.plataforma_restaurantes(),
  public.plataforma_criar_restaurante(text, text, uuid, date), public.plataforma_atualizar(text, date, boolean) from public, anon;
grant execute on function public.meus_restaurantes(), public.adicionar_membro(text, uuid, text[]), public.plataforma_restaurantes(),
  public.plataforma_criar_restaurante(text, text, uuid, date), public.plataforma_atualizar(text, date, boolean) to authenticated;
