-- Testes da contagem de vínculos (senha nova pelo admin). Desfaz tudo no fim.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000f1', 'so-um@teste.local'),
  ('00000000-0000-0000-0000-0000000000f2', 'dois@teste.local'),
  ('00000000-0000-0000-0000-0000000000f3', 'dono@teste.local');
insert into public.restaurants (id, slug, nome) values
  ('00000000-0000-0000-0000-0000000000a1', 'teste-senha-1', 'A'), ('00000000-0000-0000-0000-0000000000a2', 'teste-senha-2', 'B');
insert into public.members (restaurant_id, user_id, papel, areas) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000f1', 'equipe', '{garcom}'),
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000f2', 'equipe', '{garcom}'),
  ('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000f2', 'equipe', '{cozinha}'),
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000f3', 'equipe', '{cozinha}');
insert into public.donos (user_id) values ('00000000-0000-0000-0000-0000000000f3');

set local role authenticated;
do $$ begin
  begin perform public.vinculos_do_usuario('00000000-0000-0000-0000-0000000000f1'); raise exception 'FALHOU: usuário comum contou vínculos';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

set local role service_role;
do $$ begin
  if public.vinculos_do_usuario('00000000-0000-0000-0000-0000000000f1') <> 1 then raise exception 'FALHOU: um vínculo'; end if;
  if public.vinculos_do_usuario('00000000-0000-0000-0000-0000000000f2') <> 2 then raise exception 'FALHOU: dois vínculos'; end if;
  if public.vinculos_do_usuario('00000000-0000-0000-0000-0000000000f3') <= 1 then raise exception 'FALHOU: dono conta como vários'; end if;
end $$;
reset role;

select 'OK: vínculos para senha nova passaram' as resultado;
rollback;
