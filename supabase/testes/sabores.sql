-- Testes de sabores no banco. Desfaz tudo no fim.
begin;

insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000005a1', 'admin-sabor@teste.local');
insert into public.restaurants (id, slug, nome) values ('00000000-0000-0000-0000-0000000005b1', 'teste-sabor', 'Teste');
insert into public.members (restaurant_id, user_id, papel) values ('00000000-0000-0000-0000-0000000005b1', '00000000-0000-0000-0000-0000000005a1', 'admin');
insert into public.tables (restaurant_id, numero) values ('00000000-0000-0000-0000-0000000005b1', 1);
insert into public.categories (id, restaurant_id, nome) values ('00000000-0000-0000-0000-0000000005c1', '00000000-0000-0000-0000-0000000005b1', 'Bebidas');

-- Admin: salva sabores (esgotado e até 2 por pedido) e recusa máximo maior que a quantidade de sabores
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000005a1","role":"authenticated"}';
do $$
declare v_id uuid; v_dados jsonb;
begin
  v_id := public.salvar_produto('teste-sabor', '{"categoria_id":"00000000-0000-0000-0000-0000000005c1","nome":"Suco","preco_centavos":1000,"max_sabores":2,"adicionais":[
    {"nome":"Laranja","preco_centavos":0,"sabor":true},{"nome":"Morango","preco_centavos":250,"sabor":true},{"nome":"Kiwi","preco_centavos":150,"sabor":true},
    {"nome":"Uva","preco_centavos":0,"sabor":true,"esgotado":true},{"nome":"Gelo","preco_centavos":100}]}');
  v_dados := public.admin_dados('teste-sabor')->'produtos'->0;
  if (v_dados->>'max_sabores')::int <> 2 then raise exception 'FALHOU: max_sabores não salvou'; end if;
  if (select count(*) from jsonb_array_elements(v_dados->'adicionais') x where x ? 'sabor') <> 4
     or (select count(*) from jsonb_array_elements(v_dados->'adicionais') x where x ? 'esgotado') <> 1 then
    raise exception 'FALHOU: admin_dados sem sabores/esgotado'; end if;
  begin perform public.salvar_produto('teste-sabor', jsonb_build_object('id', v_id, 'categoria_id', '00000000-0000-0000-0000-0000000005c1', 'nome', 'Suco',
      'preco_centavos', 1000, 'max_sabores', 2, 'adicionais', '[{"nome":"Laranja","preco_centavos":0,"sabor":true}]'::jsonb));
    raise exception 'FALHOU: aceitou escolher 2 de 1 sabor';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

-- Cliente: precisa de 1 a 2 sabores, nunca esgotado; com dois, só o mais caro cobra
set local role anon;
select public.abrir_mesa('teste-sabor', 1, 'cel-leo-0001', 'Leo');
do $$
declare v_p text := (select id::text from public.products where nome = 'Suco');
  s text := (select jsonb_object_agg(nome, id)::text from public.addons);
  ids jsonb := s::jsonb;
  pedir text := '[{"produto_id":"%s","qtd":1,"adicionais":%s}]';
begin
  begin perform public.fazer_pedido('teste-sabor', 1, 'cel-leo-0001', format(pedir, v_p, '[]')::jsonb); raise exception 'FALHOU: sem sabor';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.fazer_pedido('teste-sabor', 1, 'cel-leo-0001', format(pedir, v_p, jsonb_build_array(ids->'Uva'))::jsonb); raise exception 'FALHOU: sabor esgotado';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.fazer_pedido('teste-sabor', 1, 'cel-leo-0001', format(pedir, v_p, jsonb_build_array(ids->'Laranja', ids->'Morango', ids->'Uva'))::jsonb);
    raise exception 'FALHOU: 3 sabores';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  perform public.fazer_pedido('teste-sabor', 1, 'cel-leo-0001', format(pedir, v_p, jsonb_build_array(ids->'Kiwi', ids->'Morango', ids->'Gelo'))::jsonb);
end $$;
reset role;
do $$ begin
  if (select sum((x->>'preco_centavos')::int) from public.order_items oi join public.products p on p.id = oi.product_id, jsonb_array_elements(oi.adicionais) x
        where p.restaurant_id = '00000000-0000-0000-0000-0000000005b1') <> 350
     or (select count(*) from public.order_items oi join public.products p on p.id = oi.product_id, jsonb_array_elements(oi.adicionais) x
        where p.restaurant_id = '00000000-0000-0000-0000-0000000005b1' and x ? 'sabor') <> 2 then
    raise exception 'FALHOU: preço dos sabores no pedido'; end if;
end $$;

rollback;
