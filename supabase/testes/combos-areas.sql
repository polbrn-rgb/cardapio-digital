-- Testes de combos (grupos de escolha) e áreas da equipe no banco. Desfaz tudo no fim.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000c1', 'so-cozinha@teste.local'),
  ('00000000-0000-0000-0000-0000000000c2', 'so-garcom@teste.local');
insert into public.restaurants (id, slug, nome) values ('00000000-0000-0000-0000-0000000000a1', 'teste-combo', 'Teste');
insert into public.members (restaurant_id, user_id, papel, areas) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'equipe', '{cozinha}'),
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c2', 'equipe', '{garcom}');
insert into public.tables (restaurant_id, numero) values ('00000000-0000-0000-0000-0000000000a1', 1);
insert into public.categories (id, restaurant_id, nome) values ('00000000-0000-0000-0000-0000000000ca', '00000000-0000-0000-0000-0000000000a1', 'Combos');
insert into public.products (id, restaurant_id, category_id, nome, preco_centavos) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000ca', 'Combo', 3990);
insert into public.addons (id, restaurant_id, product_id, nome, preco_centavos, grupo) values
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000b1', 'Coca', 0, 'Bebida'),
  ('00000000-0000-0000-0000-0000000000d2', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000b1', 'Suco', 300, 'Bebida'),
  ('00000000-0000-0000-0000-0000000000d3', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000b1', 'Bacon', 500, null);

-- Cliente: precisa escolher exatamente 1 bebida
set local role anon;
select public.abrir_mesa('teste-combo', 1, 'cel-ana-0001', 'Ana');
do $$ begin
  begin perform public.fazer_pedido('teste-combo', 1, 'cel-ana-0001', '[{"produto_id":"00000000-0000-0000-0000-0000000000b1","qtd":1,"adicionais":["00000000-0000-0000-0000-0000000000d3"]}]');
    raise exception 'FALHOU: combo sem bebida';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.fazer_pedido('teste-combo', 1, 'cel-ana-0001', '[{"produto_id":"00000000-0000-0000-0000-0000000000b1","qtd":1,"adicionais":["00000000-0000-0000-0000-0000000000d1","00000000-0000-0000-0000-0000000000d2"]}]');
    raise exception 'FALHOU: combo com duas bebidas';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  perform public.fazer_pedido('teste-combo', 1, 'cel-ana-0001', '[{"produto_id":"00000000-0000-0000-0000-0000000000b1","qtd":1,"adicionais":["00000000-0000-0000-0000-0000000000d2","00000000-0000-0000-0000-0000000000d3"]}]');
end $$;
reset role;
do $$ begin
  if (select count(*) from public.order_items oi, jsonb_array_elements(oi.adicionais) x where x->>'grupo' = 'Bebida' and x->>'nome' = 'Suco') <> 1 then
    raise exception 'FALHOU: escolha do combo não ficou no pedido'; end if;
end $$;

-- Só cozinha: conclui pedido, mas não vê nem fecha mesas
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}';
do $$ begin
  perform public.concluir_pedido((select id from public.orders limit 1));
  begin perform public.mesas_abertas('teste-combo'); raise exception 'FALHOU: cozinha viu mesas';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.fechar_mesa((select id from public.tabs limit 1)); raise exception 'FALHOU: cozinha fechou mesa';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin update public.orders set concluido_em = null; raise exception 'FALHOU: mudou pedido direto na tabela';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

-- Só garçom: vê e fecha mesas, mas não conclui pedido
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}';
do $$ begin
  if jsonb_array_length(public.mesas_abertas('teste-combo')) <> 1 then raise exception 'FALHOU: garçom não viu a mesa'; end if;
  perform public.conta_mesa((select id from public.tabs limit 1));
  begin perform public.concluir_pedido((select id from public.orders limit 1)); raise exception 'FALHOU: garçom concluiu pedido';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public._mesas_abertas('teste-combo'); raise exception 'FALHOU: chamou a função interna';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  perform public.fechar_mesa((select id from public.tabs limit 1));
end $$;
reset role;

select 'OK: combos e áreas passaram' as resultado;
rollback;
