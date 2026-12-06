-- Testes de sabores no combo. Desfaz tudo no fim.
begin;

insert into public.restaurants (id, slug, nome) values ('00000000-0000-0000-0000-0000000006b1', 'teste-sabor-combo', 'Teste');
insert into public.tables (restaurant_id, numero) values ('00000000-0000-0000-0000-0000000006b1', 1);
insert into public.categories (id, restaurant_id, nome) values ('00000000-0000-0000-0000-0000000006c1', '00000000-0000-0000-0000-0000000006b1', 'Tudo');
insert into public.products (id, restaurant_id, category_id, nome, preco_centavos, max_sabores) values
  ('00000000-0000-0000-0000-0000000006d1', '00000000-0000-0000-0000-0000000006b1', '00000000-0000-0000-0000-0000000006c1', 'Suco Natural', 1000, 2),
  ('00000000-0000-0000-0000-0000000006d2', '00000000-0000-0000-0000-0000000006b1', '00000000-0000-0000-0000-0000000006c1', 'Combo', 3000, 1);
insert into public.addons (restaurant_id, product_id, nome, preco_centavos, grupo, sabor, esgotado) values
  ('00000000-0000-0000-0000-0000000006b1', '00000000-0000-0000-0000-0000000006d1', 'Laranja', 0, null, true, false),
  ('00000000-0000-0000-0000-0000000006b1', '00000000-0000-0000-0000-0000000006d1', 'Morango', 250, null, true, false),
  ('00000000-0000-0000-0000-0000000006b1', '00000000-0000-0000-0000-0000000006d1', 'Uva', 0, null, true, true),
  ('00000000-0000-0000-0000-0000000006b1', '00000000-0000-0000-0000-0000000006d2', 'Jarra de suco natural', 0, 'Bebida', false, false),
  ('00000000-0000-0000-0000-0000000006b1', '00000000-0000-0000-0000-0000000006d2', 'Água', 0, 'Bebida', false, false);

-- Cliente: a opção que cita o suco pede de 1 a 2 sabores dele, nunca esgotado; sem a opção, sabor do suco é inválido
set local role anon;
select public.abrir_mesa('teste-sabor-combo', 1, 'cel-ana-0001', 'Ana');
do $$
declare ids jsonb := (select jsonb_object_agg(nome, id) from public.addons where restaurant_id = '00000000-0000-0000-0000-0000000006b1');
  pedir text := '[{"produto_id":"00000000-0000-0000-0000-0000000006d2","qtd":1,"adicionais":%s}]';
begin
  begin perform public.fazer_pedido('teste-sabor-combo', 1, 'cel-ana-0001', format(pedir, jsonb_build_array(ids->'Jarra de suco natural'))::jsonb);
    raise exception 'FALHOU: combo sem o sabor do suco';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.fazer_pedido('teste-sabor-combo', 1, 'cel-ana-0001', format(pedir, jsonb_build_array(ids->'Jarra de suco natural', ids->'Uva'))::jsonb);
    raise exception 'FALHOU: sabor esgotado no combo';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.fazer_pedido('teste-sabor-combo', 1, 'cel-ana-0001', format(pedir, jsonb_build_array(ids->'Água', ids->'Laranja'))::jsonb);
    raise exception 'FALHOU: sabor de produto que a opção não cita';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  perform public.fazer_pedido('teste-sabor-combo', 1, 'cel-ana-0001', format(pedir, jsonb_build_array(ids->'Água'))::jsonb);
  perform public.fazer_pedido('teste-sabor-combo', 1, 'cel-ana-0001', format(pedir, jsonb_build_array(ids->'Jarra de suco natural', ids->'Laranja', ids->'Morango'))::jsonb);
end $$;
reset role;
do $$ begin
  if (select count(*) from public.order_items oi join public.orders o on o.id = oi.order_id
        where o.restaurant_id = '00000000-0000-0000-0000-0000000006b1') <> 2 then raise exception 'FALHOU: pedidos válidos'; end if;
  if (select string_agg(x->>'nome' || '=' || (x->>'preco_centavos') || coalesce(':' || (x->>'sabor'), ''), ',' order by x->>'nome')
        from public.order_items oi join public.orders o on o.id = oi.order_id, jsonb_array_elements(oi.adicionais) x
        where o.restaurant_id = '00000000-0000-0000-0000-0000000006b1' and jsonb_array_length(oi.adicionais) = 3)
     <> 'Jarra de suco natural=0,Laranja=0:true,Morango=250:true' then
    raise exception 'FALHOU: sabores do combo no pedido'; end if;
end $$;

rollback;
