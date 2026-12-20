-- Cada login pertence a um só restaurante: ninguém da equipe de um vê as telas do outro. Desfaz tudo no fim.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000f1', 'admin-a@teste.local'),
  ('00000000-0000-0000-0000-0000000000f2', 'admin-b@teste.local'),
  ('00000000-0000-0000-0000-0000000000f3', 'garcom-a@teste.local'),
  ('00000000-0000-0000-0000-0000000000f9', 'dono@teste.local');
insert into public.donos (user_id) values ('00000000-0000-0000-0000-0000000000f9');
insert into public.restaurants (id, slug, nome) values
  ('00000000-0000-0000-0000-00000000aa01', 'teste-a', 'A'),
  ('00000000-0000-0000-0000-00000000aa02', 'teste-b', 'B');
insert into public.members (restaurant_id, user_id, papel, areas) values
  ('00000000-0000-0000-0000-00000000aa01', '00000000-0000-0000-0000-0000000000f1', 'admin', '{}'),
  ('00000000-0000-0000-0000-00000000aa02', '00000000-0000-0000-0000-0000000000f2', 'admin', '{}'),
  ('00000000-0000-0000-0000-00000000aa01', '00000000-0000-0000-0000-0000000000f3', 'equipe', '{garcom}');

-- Admin de B tenta pôr na equipe o admin de A e o garçom de A
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f2","role":"authenticated"}';
do $$ begin
  begin perform public.adicionar_membro('teste-b', '00000000-0000-0000-0000-0000000000f1', '{garcom}'); raise exception 'FALHOU: admin de A entrou na equipe de B';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if;
    if sqlerrm <> 'Esse e-mail já pertence a outro restaurante.' then raise exception 'FALHOU: mensagem: %', sqlerrm; end if; end;
  begin perform public.adicionar_membro('teste-b', '00000000-0000-0000-0000-0000000000f3', '{cozinha}'); raise exception 'FALHOU: garçom de A entrou na equipe de B';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

-- Admin de A ainda muda as áreas da própria equipe
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f1","role":"authenticated"}';
do $$ begin
  perform public.adicionar_membro('teste-a', '00000000-0000-0000-0000-0000000000f3', '{garcom,caixa}');
  if (select areas from public.members where user_id = '00000000-0000-0000-0000-0000000000f3') <> '{garcom,caixa}' then raise exception 'FALHOU: mudar áreas da própria equipe'; end if;
end $$;
reset role;

-- Dono não cria restaurante com admin que já é de outro
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f9","role":"authenticated"}';
do $$ begin
  begin perform public.plataforma_criar_restaurante('teste-c', 'C', '00000000-0000-0000-0000-0000000000f3', null); raise exception 'FALHOU: criou restaurante com login de outro';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  if exists (select 1 from public.restaurants where slug = 'teste-c') then raise exception 'FALHOU: restaurante ficou criado'; end if;
end $$;
reset role;

-- Nem direto no banco
do $$ begin
  begin insert into public.members (restaurant_id, user_id, papel, areas) values ('00000000-0000-0000-0000-00000000aa02', '00000000-0000-0000-0000-0000000000f3', 'equipe', '{garcom}');
    raise exception 'FALHOU: banco aceitou login em dois restaurantes';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;

rollback;
