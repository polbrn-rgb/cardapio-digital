-- Testes do aviso de pedido pronto: a cozinha conclui, o garçom vê e marca como entregue. Desfaz tudo no fim.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000f1', 'cozinha@teste.local'),
  ('00000000-0000-0000-0000-0000000000f2', 'garcom@teste.local'),
  ('00000000-0000-0000-0000-0000000000f3', 'intruso@teste.local');
insert into public.restaurants (id, slug, nome) values ('00000000-0000-0000-0000-0000000000a1', 'teste-pronto', 'Teste');
insert into public.members (restaurant_id, user_id, papel, areas) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000f1', 'equipe', '{cozinha}'),
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000f2', 'equipe', '{garcom}');
insert into public.tables (restaurant_id, numero) values ('00000000-0000-0000-0000-0000000000a1', 4), ('00000000-0000-0000-0000-0000000000a1', 5);
insert into public.categories (id, restaurant_id, nome) values ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', 'X');
insert into public.products (id, restaurant_id, category_id, nome, preco_centavos) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'Burger', 3000);

set local role anon;
select public.abrir_mesa('teste-pronto', 4, 'cel-ana-0001', 'Ana');
select public.fazer_pedido('teste-pronto', 4, 'cel-ana-0001', '[{"produto_id":"00000000-0000-0000-0000-0000000000b1","qtd":2}]');
select public.abrir_mesa('teste-pronto', 5, 'cel-bia-0001', 'Bia');
select public.fazer_pedido('teste-pronto', 5, 'cel-bia-0001', '[{"produto_id":"00000000-0000-0000-0000-0000000000b1","qtd":1}]');
reset role;

-- Cozinha conclui os dois pedidos
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f1","role":"authenticated"}';
do $$
declare p jsonb;
begin
  if public.painel('teste-pronto')->'prontos' is distinct from '[]'::jsonb then raise exception 'FALHOU: pronto antes da cozinha concluir'; end if;
  perform public.concluir_pedido(o.id) from public.orders o where o.restaurant_id = '00000000-0000-0000-0000-0000000000a1';
  p := public.painel('teste-pronto');
  if jsonb_array_length(p->'pedidos') <> 0 then raise exception 'FALHOU: concluído continua na cozinha'; end if;
  if jsonb_array_length(p->'prontos') <> 2 then raise exception 'FALHOU: esperava 2 prontos: %', p->'prontos'; end if;
  begin perform public.entregar_pedido(((p->'prontos'->0)->>'id')::uuid); raise exception 'FALHOU: só-cozinha marcou entregue';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

-- Intruso não vê nem entrega
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f3","role":"authenticated"}';
do $$ begin
  begin perform public.entregar_pedido((select id from public.orders limit 1)); raise exception 'FALHOU: intruso marcou entregue';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

-- Garçom vê o pronto com mesa, cliente e itens, entrega, e mesa fechada some da lista
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000f2","role":"authenticated"}';
do $$
declare p jsonb; ana jsonb;
begin
  p := public.painel('teste-pronto')->'prontos';
  select x into ana from jsonb_array_elements(p) x where (x->>'mesa')::int = 4;
  if ana->>'cliente' <> 'Ana' or ana->>'pronto_em' is null or (ana->'itens'->0->>'qtd')::int <> 2 or ana->'itens'->0->>'nome' <> 'Burger' then
    raise exception 'FALHOU: pronto da mesa 4: %', ana; end if;
  perform public.entregar_pedido((ana->>'id')::uuid);
  p := public.painel('teste-pronto')->'prontos';
  if jsonb_array_length(p) <> 1 or (p->0->>'mesa')::int <> 5 then raise exception 'FALHOU: entregue continua na lista: %', p; end if;
  perform public.fechar_mesa((p->0->>'tab_id')::uuid);
  if public.painel('teste-pronto')->'prontos' is distinct from '[]'::jsonb then raise exception 'FALHOU: mesa fechada continua com pronto'; end if;
end $$;
reset role;

select 'OK: aviso de pedido pronto passou' as resultado;
rollback;
