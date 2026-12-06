-- Testes do painel do dono e do admin único. Desfaz tudo no fim.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000d1', 'dono@teste.local'),
  ('00000000-0000-0000-0000-0000000000d2', 'cliente-admin@teste.local'),
  ('00000000-0000-0000-0000-0000000000d3', 'outro@teste.local');
insert into public.donos (user_id) values ('00000000-0000-0000-0000-0000000000d1');

-- Quem não é dono não usa o painel
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000d3","role":"authenticated"}';
do $$ begin
  if public.is_dono() then raise exception 'FALHOU: virou dono'; end if;
  begin perform public.plataforma_criar_restaurante('teste-plat', 'X', '00000000-0000-0000-0000-0000000000d3', null);
    raise exception 'FALHOU: não-dono criou restaurante';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin insert into public.donos values ('00000000-0000-0000-0000-0000000000d3'); raise exception 'FALHOU: virou dono sozinho';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

-- Dono cria, registra pagamento e bloqueia
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000d1","role":"authenticated"}';
do $$ declare r jsonb; begin
  if not public.is_dono() then raise exception 'FALHOU: dono não reconhecido'; end if;
  perform public.plataforma_criar_restaurante('teste-plat', ' Bar Teste ', '00000000-0000-0000-0000-0000000000d2', '2027-01-10');
  begin perform public.plataforma_criar_restaurante('teste-plat', 'Outro', '00000000-0000-0000-0000-0000000000d3', null);
    raise exception 'FALHOU: endereço repetido';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  select e into r from jsonb_array_elements(public.plataforma_restaurantes()) e where e->>'slug' = 'teste-plat';
  if r->>'nome' <> 'Bar Teste' or r->>'admin_email' <> 'cliente-admin@teste.local' or r->>'pago_ate' <> '2027-01-10' then
    raise exception 'FALHOU: lista do dono: %', r; end if;
  perform public.plataforma_atualizar('teste-plat', '2027-02-10', true);
  if not (select bloqueado from public.restaurants where slug = 'teste-plat') then raise exception 'FALHOU: bloquear'; end if;
end $$;
reset role;

-- O admin criado entra com as mesas prontas e não consegue pôr um segundo admin
insert into public.members (restaurant_id, user_id, papel, areas)
  select id, '00000000-0000-0000-0000-0000000000d3', 'equipe', '{garcom}' from public.restaurants where slug = 'teste-plat';
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000d2","role":"authenticated"}';
do $$ declare r record; begin
  select * into r from public.meus_restaurantes() where slug = 'teste-plat';
  if r.papel <> 'admin' or r.pago_ate <> '2027-02-10' or not r.bloqueado then raise exception 'FALHOU: meus_restaurantes: %', r; end if;
  if (public.admin_dados('teste-plat')->>'mesas')::int <> 10 then raise exception 'FALHOU: mesas iniciais'; end if;
  perform public.adicionar_membro('teste-plat', '00000000-0000-0000-0000-0000000000d3', '{cozinha}');
  if (select papel from public.members where user_id = '00000000-0000-0000-0000-0000000000d3') <> 'equipe' then raise exception 'FALHOU: virou admin'; end if;
end $$;
reset role;
do $$ begin
  begin insert into public.members (restaurant_id, user_id, papel)
    select id, '00000000-0000-0000-0000-0000000000d1', 'admin' from public.restaurants where slug = 'teste-plat';
    raise exception 'FALHOU: dois admins';
  exception when unique_violation then null; end;
end $$;

select 'OK: painel do dono e admin único passaram' as resultado;
rollback;
