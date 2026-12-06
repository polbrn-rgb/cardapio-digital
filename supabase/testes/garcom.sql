-- Testes das funções do garçom. Desfaz tudo no fim.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000e1', 'garcom@teste.local'),
  ('00000000-0000-0000-0000-0000000000e2', 'intruso@teste.local');
insert into public.restaurants (id, slug, nome, config) values ('00000000-0000-0000-0000-0000000000a1', 'teste-garcom', 'Teste', '{"taxa_servico": 10}');
insert into public.members (restaurant_id, user_id, papel, areas) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000e1', 'equipe', '{garcom}');
insert into public.tables (restaurant_id, numero) values ('00000000-0000-0000-0000-0000000000a1', 4), ('00000000-0000-0000-0000-0000000000a1', 9);
insert into public.categories (id, restaurant_id, nome) values ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', 'X');
insert into public.products (id, restaurant_id, category_id, nome, preco_centavos) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'Burger', 3000);
insert into public.addons (id, restaurant_id, product_id, nome, preco_centavos) values
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000b1', 'Bacon', 500);

set local role anon;
select public.abrir_mesa('teste-garcom', 4, 'cel-ana-0001', 'Ana');
select public.abrir_mesa('teste-garcom', 4, 'cel-bruno-001', 'Bruno');
select public.fazer_pedido('teste-garcom', 4, 'cel-ana-0001', '[{"produto_id":"00000000-0000-0000-0000-0000000000b1","qtd":2,"adicionais":["00000000-0000-0000-0000-0000000000d1"]}]');
select public.fazer_pedido('teste-garcom', 4, 'cel-bruno-001', '[{"produto_id":"00000000-0000-0000-0000-0000000000b1","qtd":1}]');
select public.criar_alerta('teste-garcom', 4, 'cel-ana-0001', 'conta');
select public.abrir_mesa('teste-garcom', 9, 'cel-caio-001', 'Caio'); -- mesa aberta sem pedido
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e2","role":"authenticated"}';
do $$ begin
  begin perform public.mesas_abertas('teste-garcom'); raise exception 'FALHOU: intruso viu mesas';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.fechar_mesa((select id from public.tabs limit 1)); raise exception 'FALHOU: intruso fechou mesa';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}';
do $$
declare m jsonb; mesa4 jsonb; c jsonb;
begin
  m := public.mesas_abertas('teste-garcom');
  if jsonb_array_length(m) <> 2 then raise exception 'FALHOU: esperava 2 mesas abertas: %', m; end if;
  select x into mesa4 from jsonb_array_elements(m) x where (x->>'mesa')::int = 4;
  -- (30,00 + 5,00) × 2 + 30,00 = 100,00
  if (mesa4->>'subtotal_centavos')::int <> 10000 or (mesa4->>'pessoas')::int <> 2 or (mesa4->>'pediu_conta')::boolean is not true then
    raise exception 'FALHOU: resumo da mesa 4: %', mesa4; end if;

  c := public.conta_mesa((mesa4->>'tab_id')::uuid);
  if jsonb_array_length(c->'itens') <> 2 or (c->>'taxa_servico')::int <> 10 then raise exception 'FALHOU: conta_mesa: %', c; end if;

  perform public.fechar_mesa((mesa4->>'tab_id')::uuid);
  if jsonb_array_length(public.mesas_abertas('teste-garcom')) <> 1 then raise exception 'FALHOU: mesa fechada continua aberta'; end if;
  if jsonb_array_length(public.painel('teste-garcom')->'alertas') <> 0 then raise exception 'FALHOU: fechar não atendeu o pedido de conta'; end if;
end $$;
reset role;

-- Cliente que volta à mesa fechada começa uma conta nova
set local role anon;
do $$ begin
  if jsonb_array_length(public.ver_conta('teste-garcom', 4, 'cel-ana-0001')->'itens') <> 0 then raise exception 'FALHOU'; end if;
  raise exception 'FALHOU: deveria exigir entrar na mesa de novo';
exception when others then if sqlerrm like 'FALHOU%' then raise; end if;
end $$;
do $$ begin
  perform public.abrir_mesa('teste-garcom', 4, 'cel-ana-0001', 'Ana');
  if jsonb_array_length(public.ver_conta('teste-garcom', 4, 'cel-ana-0001')->'itens') <> 0 then raise exception 'FALHOU: conta nova veio com itens antigos'; end if;
end $$;
reset role;

select 'OK: funções do garçom passaram' as resultado;
rollback;
