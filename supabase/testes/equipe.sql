-- Testes das funções da equipe (cozinha/garçom). Desfaz tudo no fim.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000e1', 'cozinha@teste.local'),
  ('00000000-0000-0000-0000-0000000000e2', 'intruso@teste.local');
insert into public.restaurants (id, slug, nome) values ('00000000-0000-0000-0000-0000000000a1', 'teste-equipe', 'Teste');
insert into public.members (restaurant_id, user_id, papel, areas) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000e1', 'equipe', '{cozinha}');
insert into public.tables (restaurant_id, numero) values ('00000000-0000-0000-0000-0000000000a1', 3);
insert into public.categories (id, restaurant_id, nome) values ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', 'X');
insert into public.products (id, restaurant_id, category_id, nome, preco_centavos) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'Burger', 3000);

-- Cliente faz pedido e chama o garçom
set local role anon;
select public.abrir_mesa('teste-equipe', 3, 'cel-ana-0001', 'Ana');
select public.fazer_pedido('teste-equipe', 3, 'cel-ana-0001', '[{"produto_id":"00000000-0000-0000-0000-0000000000b1","qtd":2,"obs":"bem passado"}]');
select public.criar_alerta('teste-equipe', 3, 'cel-ana-0001', 'garcom');
reset role;

-- Intruso (logado, mas de outro restaurante) não vê nem mexe
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e2","role":"authenticated"}';
do $$ begin
  begin perform public.painel('teste-equipe'); raise exception 'FALHOU: intruso viu o painel';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.confirmar_mesa((select id from public.tabs limit 1)); raise exception 'FALHOU: intruso confirmou mesa';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

-- Cozinha vê, confirma, atende e conclui
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}';
do $$
declare p jsonb; ped jsonb; r jsonb;
begin
  if (select count(*) from public.meus_restaurantes()) <> 1 then raise exception 'FALHOU: meus_restaurantes'; end if;

  p := public.painel('teste-equipe');
  if jsonb_array_length(p->'pedidos') <> 1 then raise exception 'FALHOU: painel deveria ter 1 pedido: %', p; end if;
  ped := p->'pedidos'->0;
  if (ped->>'mesa')::int <> 3 or ped->>'cliente' <> 'Ana' or ped->>'status' <> 'aguardando_confirmacao'
     or ped->'itens'->0->>'obs' <> 'bem passado' or (ped->'itens'->0->>'qtd')::int <> 2 then
    raise exception 'FALHOU: dados do pedido: %', ped; end if;
  if jsonb_array_length(p->'alertas') <> 1 or p->'alertas'->0->>'tipo' <> 'garcom' then raise exception 'FALHOU: alertas: %', p; end if;

  -- confirmar a mesa libera os pedidos aguardando
  perform public.confirmar_mesa((ped->>'tab_id')::uuid);
  p := public.painel('teste-equipe');
  if p->'pedidos'->0->>'status' <> 'realizado' then raise exception 'FALHOU: confirmar não liberou o pedido'; end if;

  perform public.atender_alerta((p->'alertas'->0->>'id')::uuid);
  if jsonb_array_length(public.painel('teste-equipe')->'alertas') <> 0 then raise exception 'FALHOU: alerta não saiu'; end if;

  perform public.concluir_pedido((ped->>'id')::uuid);
  if jsonb_array_length(public.painel('teste-equipe')->'pedidos') <> 0 then raise exception 'FALHOU: pedido concluído continua no painel'; end if;
end $$;
reset role;

-- Depois de confirmada, o próximo pedido da mesa já entra como realizado
set local role anon;
do $$ begin
  if public.fazer_pedido('teste-equipe', 3, 'cel-ana-0001', '[{"produto_id":"00000000-0000-0000-0000-0000000000b1","qtd":1}]')->>'status' <> 'realizado' then
    raise exception 'FALHOU: pedido após confirmação deveria ser realizado'; end if;
end $$;
reset role;

select 'OK: funções da equipe passaram' as resultado;
rollback;
