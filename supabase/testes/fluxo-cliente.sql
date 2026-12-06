-- Testes do fluxo do cliente (funções abrir_mesa, fazer_pedido, ver_conta, criar_alerta).
-- Rodam numa transação e desfazem tudo. Qualquer falha para com "FALHOU: ...".
begin;

insert into public.restaurants (id, slug, nome, config) values
  ('00000000-0000-0000-0000-0000000000a1', 'teste-fluxo', 'Teste', '{"taxa_servico": 10}'),
  ('00000000-0000-0000-0000-0000000000a2', 'outro', 'Outro', '{}');
insert into public.tables (restaurant_id, numero) values ('00000000-0000-0000-0000-0000000000a1', 5);
insert into public.categories (id, restaurant_id, nome) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', 'Lanches'),
  ('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-0000000000a2', 'Outros');
insert into public.products (id, restaurant_id, category_id, nome, preco_centavos, ativo) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'Burger', 3000, true),
  ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'Esgotado', 1000, false),
  ('00000000-0000-0000-0000-0000000000b3', '00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000c2', 'De outro', 500, true);
insert into public.addons (id, restaurant_id, product_id, nome, preco_centavos) values
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000b1', 'Bacon', 500);

set local role anon;

do $$
declare r jsonb; r2 jsonb; c jsonb; n int;
begin
  -- abrir_mesa: mesmo celular = mesma pessoa; outro celular = outra pessoa na mesma conta
  r := public.abrir_mesa('teste-fluxo', 5, 'cel-ana-0001', 'Ana');
  r2 := public.abrir_mesa('teste-fluxo', 5, 'cel-ana-0001', 'Ana Paula');
  if r->>'guest_id' <> r2->>'guest_id' then raise exception 'FALHOU: mesmo celular virou outra pessoa'; end if;
  r2 := public.abrir_mesa('teste-fluxo', 5, 'cel-bruno-001', 'Bruno');
  if r->>'tab_id' <> r2->>'tab_id' then raise exception 'FALHOU: celulares da mesma mesa em contas diferentes'; end if;

  begin perform public.abrir_mesa('teste-fluxo', 99, 'cel-novo-0001', 'Ana'); raise exception 'FALHOU: abriu mesa inexistente';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.abrir_mesa('teste-fluxo', 5, 'cel-novo-0001', 'A'); raise exception 'FALHOU: aceitou nome curto';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;

  -- fazer_pedido: preço vem do banco; 1º pedido aguarda confirmação
  r := public.fazer_pedido('teste-fluxo', 5, 'cel-ana-0001',
    '[{"produto_id":"00000000-0000-0000-0000-0000000000b1","qtd":2,"adicionais":["00000000-0000-0000-0000-0000000000d1"],"obs":"sem cebola","preco_centavos":1}]');
  if r->>'status' <> 'aguardando_confirmacao' then raise exception 'FALHOU: 1º pedido não aguardou confirmação'; end if;

  begin perform public.fazer_pedido('teste-fluxo', 5, 'cel-ana-0001', '[{"produto_id":"00000000-0000-0000-0000-0000000000b2","qtd":1}]');
    raise exception 'FALHOU: pediu produto esgotado';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.fazer_pedido('teste-fluxo', 5, 'cel-ana-0001', '[{"produto_id":"00000000-0000-0000-0000-0000000000b3","qtd":1}]');
    raise exception 'FALHOU: pediu produto de outro restaurante';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.fazer_pedido('teste-fluxo', 5, 'cel-intruso-01', '[{"produto_id":"00000000-0000-0000-0000-0000000000b1","qtd":1}]');
    raise exception 'FALHOU: celular fora da mesa fez pedido';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.fazer_pedido('teste-fluxo', 5, 'cel-ana-0001', '[]');
    raise exception 'FALHOU: aceitou pedido vazio';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;

  r := public.fazer_pedido('teste-fluxo', 5, 'cel-bruno-001', '[{"produto_id":"00000000-0000-0000-0000-0000000000b1","qtd":1}]');

  -- ver_conta: mostra itens de todos, com o nome de quem pediu e o preço do banco
  c := public.ver_conta('teste-fluxo', 5, 'cel-bruno-001');
  if jsonb_array_length(c->'itens') <> 2 then raise exception 'FALHOU: conta deveria ter 2 itens'; end if;
  if (c->>'taxa_servico')::int <> 10 then raise exception 'FALHOU: taxa de serviço errada'; end if;
  select count(*) into n from jsonb_array_elements(c->'itens') i
    where i->>'nome_cliente' = 'Ana Paula' and (i->>'preco_unit_centavos')::int = 3000
      and (i->>'qtd')::int = 2 and i->'adicionais'->0->>'nome' = 'Bacon' and i->>'obs' = 'sem cebola';
  if n <> 1 then raise exception 'FALHOU: item da Ana com dados errados: %', c; end if;
  begin perform public.ver_conta('teste-fluxo', 5, 'cel-intruso-01'); raise exception 'FALHOU: intruso viu a conta';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;

  -- criar_alerta: não duplica alerta igual ainda não atendido
  perform public.criar_alerta('teste-fluxo', 5, 'cel-ana-0001', 'garcom');
  perform public.criar_alerta('teste-fluxo', 5, 'cel-bruno-001', 'garcom');
  perform public.criar_alerta('teste-fluxo', 5, 'cel-ana-0001', 'conta');
  reset role;
  select count(*) into n from public.alerts where tab_id = (r2->>'tab_id')::uuid;
  if n <> 2 then raise exception 'FALHOU: esperava 2 alertas (garçom e conta), veio %', n; end if;
end $$;

select 'OK: fluxo do cliente passou' as resultado;
rollback;
