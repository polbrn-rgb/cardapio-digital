-- Testes de segurança (RLS). Rodam numa transação e desfazem tudo no fim.
-- Se alguma regra falhar, a execução para com "FALHOU: ...".
begin;

insert into public.restaurants (slug, nome) values ('teste-rls', 'Teste RLS');
insert into public.tables (restaurant_id, numero) select id, 1 from public.restaurants where slug = 'teste-rls';
insert into public.tabs (restaurant_id, table_id)
  select r.id, t.id from public.restaurants r join public.tables t on t.restaurant_id = r.id where r.slug = 'teste-rls';

-- 1) Visitante anônimo
set local role anon;
do $$ begin
  if (select count(*) from public.restaurants where slug = 'teste-rls') <> 1 then
    raise exception 'FALHOU: visitante deveria ler o cardápio'; end if;
  begin
    perform 1 from public.tabs;
    raise exception 'FALHOU: visitante leu contas das mesas';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.restaurants (slug, nome) values ('hack', 'x');
    raise exception 'FALHOU: visitante criou restaurante';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

-- 2) Usuário logado sem vínculo com o restaurante
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}';
do $$ declare n int; begin
  if (select count(*) from public.tabs) <> 0 then
    raise exception 'FALHOU: usuário de fora viu contas'; end if;
  begin update public.restaurants set nome = 'hack' where slug = 'teste-rls'; raise exception 'FALHOU: usuário de fora alterou restaurante';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

select 'OK: todas as regras de segurança passaram' as resultado;
rollback;
