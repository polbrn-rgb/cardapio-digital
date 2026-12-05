-- Permissões de tabela (as regras finas continuam no RLS da 0001).

-- Cardápio: qualquer pessoa lê
grant select on public.restaurants, public.categories, public.products, public.addons, public.tables
  to anon, authenticated;

-- Equipe logada (cozinha, garçom, admin): o RLS limita ao próprio restaurante
grant select, update on public.tabs, public.orders, public.alerts to authenticated;
grant select on public.guests, public.order_items to authenticated;
grant select, insert, update, delete on public.members, public.categories, public.products,
  public.addons, public.tables to authenticated;
grant update on public.restaurants to authenticated;

grant execute on function public.is_member(uuid), public.is_admin(uuid) to anon, authenticated;
