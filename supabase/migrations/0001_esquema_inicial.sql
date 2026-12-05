-- Cardápio Digital: esquema inicial (multi-restaurante)
-- Dinheiro sempre em centavos (integer).

create extension if not exists pgcrypto;

-- Restaurantes ----------------------------------------------------------
create table public.restaurants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,40}$'),
  nome text not null,
  tema text not null default 'fresco' check (tema in ('fresco','bistro','noite')),
  cor_destaque text check (cor_destaque ~ '^#[0-9A-Fa-f]{6}$'),
  logo_url text,
  config jsonb not null default '{"taxa_servico": 0, "adicionais": true, "observacoes": true, "idiomas": ["pt"]}',
  criado_em timestamptz not null default now()
);

-- Equipe (admin, cozinha, garçom) ligada a usuários do Supabase Auth ----
create table public.members (
  restaurant_id uuid not null references public.restaurants on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  papel text not null check (papel in ('admin','cozinha','garcom')),
  primary key (restaurant_id, user_id)
);

create table public.tables (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants on delete cascade,
  numero int not null check (numero > 0),
  unique (restaurant_id, numero)
);

-- Cardápio ----------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants on delete cascade,
  nome text not null,
  ordem int not null default 0
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants on delete cascade,
  category_id uuid not null references public.categories on delete cascade,
  nome text not null,
  descricao text,
  preco_centavos int not null check (preco_centavos >= 0),
  foto_url text,
  ativo boolean not null default true,
  ordem int not null default 0
);

create table public.addons (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants on delete cascade,
  product_id uuid not null references public.products on delete cascade,
  nome text not null,
  preco_centavos int not null default 0 check (preco_centavos >= 0)
);

-- Conta da mesa, pessoas (celulares), pedidos e alertas ------------------
create table public.tabs (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants on delete cascade,
  table_id uuid not null references public.tables on delete cascade,
  confirmada boolean not null default false,
  aberta_em timestamptz not null default now(),
  fechada_em timestamptz
);
-- Só uma conta aberta por mesa
create unique index tabs_uma_aberta_por_mesa on public.tabs (table_id) where fechada_em is null;

create table public.guests (
  id uuid primary key default gen_random_uuid(),
  tab_id uuid not null references public.tabs on delete cascade,
  device_id text not null,
  nome text not null check (char_length(nome) between 2 and 40),
  unique (tab_id, device_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants on delete cascade,
  tab_id uuid not null references public.tabs on delete cascade,
  guest_id uuid not null references public.guests on delete cascade,
  status text not null check (status in ('aguardando_confirmacao','realizado')),
  criado_em timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders on delete cascade,
  product_id uuid references public.products on delete set null,
  nome text not null,                       -- cópia: o pedido não muda se o produto mudar
  preco_unit_centavos int not null check (preco_unit_centavos >= 0),
  qtd int not null check (qtd > 0),
  adicionais jsonb not null default '[]',
  obs text
);

create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants on delete cascade,
  tab_id uuid not null references public.tabs on delete cascade,
  guest_id uuid references public.guests on delete set null,
  tipo text not null check (tipo in ('garcom','conta')),
  criado_em timestamptz not null default now(),
  atendido_em timestamptz
);

create index on public.orders (restaurant_id, criado_em desc);
create index on public.alerts (restaurant_id) where atendido_em is null;
create index on public.products (restaurant_id, category_id);

-- Funções de permissão ----------------------------------------------------
create function public.is_member(rid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members m where m.restaurant_id = rid and m.user_id = auth.uid());
$$;

create function public.is_admin(rid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members m
    where m.restaurant_id = rid and m.user_id = auth.uid() and m.papel = 'admin');
$$;

-- RLS: tudo fechado por padrão ------------------------------------------
-- Clientes (anônimos) só LEEM o cardápio. Pedidos, conta e alertas
-- do cliente passam pelo servidor (Next.js), que valida tudo.
alter table public.restaurants enable row level security;
alter table public.members     enable row level security;
alter table public.tables      enable row level security;
alter table public.categories  enable row level security;
alter table public.products    enable row level security;
alter table public.addons      enable row level security;
alter table public.tabs        enable row level security;
alter table public.guests      enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;
alter table public.alerts      enable row level security;

-- Cardápio público (leitura)
create policy "cardapio publico" on public.restaurants for select using (true);
create policy "cardapio publico" on public.categories  for select using (true);
create policy "cardapio publico" on public.products    for select using (true);
create policy "cardapio publico" on public.addons      for select using (true);
create policy "cardapio publico" on public.tables      for select using (true);

-- Admin edita o cardápio do próprio restaurante
create policy "admin edita" on public.restaurants for update using (public.is_admin(id));
create policy "admin edita" on public.categories  for all using (public.is_admin(restaurant_id)) with check (public.is_admin(restaurant_id));
create policy "admin edita" on public.products    for all using (public.is_admin(restaurant_id)) with check (public.is_admin(restaurant_id));
create policy "admin edita" on public.addons      for all using (public.is_admin(restaurant_id)) with check (public.is_admin(restaurant_id));
create policy "admin edita" on public.tables      for all using (public.is_admin(restaurant_id)) with check (public.is_admin(restaurant_id));

-- Equipe vê a si mesma; admin gerencia a equipe
create policy "ver equipe" on public.members for select using (user_id = auth.uid() or public.is_admin(restaurant_id));
create policy "admin gerencia equipe" on public.members for all using (public.is_admin(restaurant_id)) with check (public.is_admin(restaurant_id));

-- Equipe (cozinha, garçom, admin) acompanha e atualiza o salão
create policy "equipe ve" on public.tabs   for select using (public.is_member(restaurant_id));
create policy "equipe atualiza" on public.tabs for update using (public.is_member(restaurant_id));
create policy "equipe ve" on public.orders for select using (public.is_member(restaurant_id));
create policy "equipe atualiza" on public.orders for update using (public.is_member(restaurant_id));
create policy "equipe ve" on public.alerts for select using (public.is_member(restaurant_id));
create policy "equipe atualiza" on public.alerts for update using (public.is_member(restaurant_id));
create policy "equipe ve" on public.guests for select
  using (exists (select 1 from public.tabs t where t.id = tab_id and public.is_member(t.restaurant_id)));
create policy "equipe ve" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and public.is_member(o.restaurant_id)));

-- Tempo real para a cozinha e o garçom
alter publication supabase_realtime add table public.orders, public.alerts, public.tabs;

-- Fotos (Storage): leitura pública; só o admin envia, na pasta do restaurante
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 2097152, array['image/webp','image/jpeg','image/png'])
on conflict (id) do nothing;

create policy "admin envia fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and public.is_admin(((storage.foldername(name))[1])::uuid));
create policy "admin troca fotos" on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and public.is_admin(((storage.foldername(name))[1])::uuid));
create policy "admin apaga fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and public.is_admin(((storage.foldername(name))[1])::uuid));
