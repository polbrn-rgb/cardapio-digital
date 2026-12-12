-- Status do restaurante: até 5 fotos que o admin posta e o cliente vê ao tocar na logo. Cada uma fica 24 h no ar.

create table public.status_fotos (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants on delete cascade,
  foto_url text not null check (foto_url like 'https://%'),
  legenda text check (char_length(legenda) <= 120),
  criado_em timestamptz not null default now()
);
create index status_fotos_restaurante on public.status_fotos (restaurant_id, criado_em);

-- Qualquer pessoa lê (é parte do cardápio), mas só o que ainda está no ar. Escrever, só pelas funções abaixo.
alter table public.status_fotos enable row level security;
create policy "status no ar" on public.status_fotos for select to anon, authenticated
  using (criado_em > now() - interval '24 hours');
revoke all on public.status_fotos from anon, authenticated;
grant select on public.status_fotos to anon, authenticated;

create function public.postar_status(p_slug text, p_foto_url text, p_legenda text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug); v_id uuid; v_legenda text := nullif(trim(coalesce(p_legenda, '')), '');
begin
  if p_foto_url is null or p_foto_url not like 'https://%' then raise exception 'Foto inválida.'; end if;
  if char_length(v_legenda) > 120 then raise exception 'A legenda pode ter até 120 caracteres.'; end if;
  delete from public.status_fotos where restaurant_id = v_rest and criado_em <= now() - interval '24 hours'; -- limpa as vencidas
  if (select count(*) from public.status_fotos where restaurant_id = v_rest) >= 5 then
    raise exception 'O status já tem 5 fotos. Remova uma antes de postar outra.'; end if;
  insert into public.status_fotos (restaurant_id, foto_url, legenda) values (v_rest, p_foto_url, v_legenda) returning id into v_id;
  return v_id;
end $$;

create function public.remover_status(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._exigir_admin((select r.slug from public.status_fotos s join public.restaurants r on r.id = s.restaurant_id where s.id = p_id));
  delete from public.status_fotos where id = p_id;
end $$;

revoke execute on function public.postar_status(text, text, text), public.remover_status(uuid) from public, anon;
grant execute on function public.postar_status(text, text, text), public.remover_status(uuid) to authenticated;
