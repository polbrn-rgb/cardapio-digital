-- Testes do caixa: área, pagamentos, troco, fechamento do dia. Desfaz tudo no fim.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000e1', 'caixa@teste.local'),
  ('00000000-0000-0000-0000-0000000000e2', 'garcom@teste.local');
insert into public.restaurants (id, slug, nome, config) values ('00000000-0000-0000-0000-0000000000a1', 'teste-caixa', 'Teste', '{"taxa_servico": 10}');
insert into public.members (restaurant_id, user_id, papel, areas) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000e1', 'equipe', '{caixa}'),
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000e2', 'equipe', '{garcom}');
insert into public.tables (restaurant_id, numero) values ('00000000-0000-0000-0000-0000000000a1', 4);
insert into public.categories (id, restaurant_id, nome) values ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', 'X');
insert into public.products (id, restaurant_id, category_id, nome, preco_centavos) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'Suco', 1190),
  ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'Limonada', 1290);

set local role anon;
select public.abrir_mesa('teste-caixa', 4, 'cel-ana-0001', 'Ana');
select public.abrir_mesa('teste-caixa', 4, 'cel-bruno-001', 'Bruno');
select public.fazer_pedido('teste-caixa', 4, 'cel-ana-0001', '[{"produto_id":"00000000-0000-0000-0000-0000000000b1","qtd":1}]');
select public.fazer_pedido('teste-caixa', 4, 'cel-bruno-001', '[{"produto_id":"00000000-0000-0000-0000-0000000000b2","qtd":1}]');
do $$ begin
  perform public.caixa_mesa((select id from public.tabs limit 1)); raise exception 'FALHOU: anônimo viu o caixa';
exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end $$;
reset role;

-- Garçom não registra pagamento nem vê o fechamento
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e2","role":"authenticated"}';
do $$ begin
  begin perform public.registrar_pagamento((select id from public.tabs limit 1), 'pix', 100, 0); raise exception 'FALHOU: garçom registrou pagamento';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.pagamentos_do_dia('teste-caixa', current_date); raise exception 'FALHOU: garçom viu o fechamento';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform * from public.pagamentos; raise exception 'FALHOU: leu a tabela de pagamentos direto';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

do $$ begin
  if public._total_conta((select id from public.tabs limit 1)) <> 2728 then raise exception 'FALHOU: total com serviço por pessoa'; end if;
end $$;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}';
do $$
declare v_tab uuid := (select tab_id from (select (x->>'tab_id')::uuid tab_id from jsonb_array_elements(public.mesas_abertas('teste-caixa')) x) m);
  c jsonb; f jsonb;
begin
  -- total: 11,90 + 1,19 (Ana) + 12,90 + 1,29 (Bruno) = 27,28
  perform public.registrar_pagamento(v_tab, 'dinheiro', 1309, 3691); -- Ana paga com 50,00
  begin perform public.registrar_pagamento(v_tab, 'pix', 1420, 0); raise exception 'FALHOU: pagou mais do que falta';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.registrar_pagamento(v_tab, 'pix', 100, 5); raise exception 'FALHOU: troco no Pix';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.registrar_pagamento(v_tab, 'cheque', 100, 0); raise exception 'FALHOU: forma inválida';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  perform public.registrar_pagamento(v_tab, 'pix', 1419, 0); -- Bruno

  c := public.caixa_mesa(v_tab);
  if jsonb_array_length(c->'pagamentos') <> 2 or jsonb_array_length(c->'conta'->'itens') <> 2
     or (c->'pagamentos'->0->>'troco_centavos')::int <> 3691 then raise exception 'FALHOU: caixa_mesa %', c; end if;

  perform public.fechar_mesa(v_tab); -- o caixa também fecha a mesa
  if jsonb_array_length(public.mesas_abertas('teste-caixa')) <> 0 then raise exception 'FALHOU: caixa não fechou a mesa'; end if;
  begin perform public.registrar_pagamento(v_tab, 'pix', 1, 0); raise exception 'FALHOU: pagou mesa fechada';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;

  f := public.pagamentos_do_dia('teste-caixa', (now() at time zone 'America/Sao_Paulo')::date);
  if jsonb_array_length(f) <> 2 then raise exception 'FALHOU: fechamento do dia %', f; end if;
  if jsonb_array_length(public.pagamentos_do_dia('teste-caixa', '2000-01-01')) <> 0 then raise exception 'FALHOU: outro dia'; end if;
end $$;
reset role;

select 'OK: caixa passou' as resultado;
rollback;
