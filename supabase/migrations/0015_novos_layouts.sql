-- Novos layouts do cardápio: Compacto e Cartões.
alter table public.restaurants drop constraint if exists restaurants_tema_check;
alter table public.restaurants add constraint restaurants_tema_check
  check (tema in ('fresco','bistro','noite','compacto','cartoes'));
