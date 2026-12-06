-- Fase 10: senha nova gerada pelo admin. Só o servidor (chave secreta) usa: quantos acessos a conta tem.
-- O admin de um restaurante só pode gerar senha para quem tem 1 vínculo (o dele) e não é dono da plataforma.
create function public.vinculos_do_usuario(p_user uuid) returns int
language sql stable security definer set search_path = '' as $$
  select (select count(*) from public.members where user_id = p_user)::int
       + (select count(*) * 100 from public.donos where user_id = p_user)::int;
$$;

revoke execute on function public.vinculos_do_usuario(uuid) from public, anon, authenticated;
grant execute on function public.vinculos_do_usuario(uuid) to service_role;
