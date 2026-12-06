-- Restaurante de demonstração (para apresentar aos clientes). Pode rodar de novo: recria do zero.
delete from public.restaurants where slug = 'demo';

with r as (
  insert into public.restaurants (slug, nome, tema, config)
  values ('demo', 'Seu Restaurante', 'fresco', '{"taxa_servico": 10, "adicionais": true, "observacoes": true, "idiomas": ["pt"]}')
  returning id
), mesas as (
  insert into public.tables (restaurant_id, numero) select r.id, n from r, generate_series(1, 30) n
), cats as (
  insert into public.categories (restaurant_id, nome, ordem)
  select r.id, c.nome, c.ordem from r, (values ('Lanches', 1), ('Porções', 2), ('Bebidas', 3), ('Doces', 4)) c(nome, ordem)
  returning id, nome, restaurant_id
), prods as (
  insert into public.products (restaurant_id, category_id, nome, descricao, preco_centavos, ordem)
  select cats.restaurant_id, cats.id, p.nome, p.descricao, p.preco, p.ordem from cats join (values
    ('Lanches', 'Smash duplo da casa', 'Dois smash de 90 g, cheddar, cebola caramelizada e molho da casa.', 3490, 1),
    ('Lanches', 'Frango crocante', 'Sobrecoxa empanada, salada de repolho e maionese de ervas.', 2990, 2),
    ('Lanches', 'Veggie de grão-de-bico', 'Hambúrguer de grão-de-bico, rúcula, tomate e molho de iogurte.', 3190, 3),
    ('Lanches', 'Cheddar & bacon', 'Blend de 160 g, cheddar cremoso e bacon crocante.', 3690, 4),
    ('Porções', 'Batata rústica', 'Com alecrim e páprica. Serve 2 pessoas.', 2490, 1),
    ('Porções', 'Onion rings', 'Anéis de cebola empanados com molho barbecue.', 2290, 2),
    ('Bebidas', 'Suco de laranja', '400 ml, feito na hora.', 1190, 1),
    ('Bebidas', 'Limonada suíça', '400 ml.', 1290, 2),
    ('Doces', 'Brownie com sorvete', 'Brownie de chocolate meio amargo e sorvete de creme.', 1890, 1),
    ('Doces', 'Milkshake de Ovomaltine', '400 ml.', 2190, 2)
  ) p(cat, nome, descricao, preco, ordem) on p.cat = cats.nome
  returning id, nome, restaurant_id
)
insert into public.addons (restaurant_id, product_id, nome, preco_centavos)
select prods.restaurant_id, prods.id, a.nome, a.preco from prods join (values
  ('Smash duplo da casa', 'Bacon', 500), ('Smash duplo da casa', 'Cheddar extra', 400),
  ('Cheddar & bacon', 'Bacon extra', 500), ('Frango crocante', 'Queijo prato', 400)
) a(prod, nome, preco) on a.prod = prods.nome;

-- Suco com sabores: o cliente escolhe até 2; Maracujá está esgotado.
with suco as (
  insert into public.products (restaurant_id, category_id, nome, descricao, preco_centavos, max_sabores, ordem)
  select c.restaurant_id, c.id, 'Suco natural', '500 ml. Escolha até 2 sabores.', 1190, 2, 3
  from public.categories c join public.restaurants r on r.id = c.restaurant_id where r.slug = 'demo' and c.nome = 'Bebidas'
  returning id, restaurant_id
)
insert into public.addons (restaurant_id, product_id, nome, preco_centavos, sabor, esgotado)
select suco.restaurant_id, suco.id, s.nome, s.preco, true, s.esgotado from suco cross join (values
  ('Laranja', 0, false), ('Morango', 200, false), ('Abacaxi com hortelã', 0, false), ('Maracujá', 0, true)
) s(nome, preco, esgotado);

select (select count(*) from public.products p join public.restaurants r on r.id = p.restaurant_id where r.slug = 'demo') as produtos,
       (select count(*) from public.tables t join public.restaurants r on r.id = t.restaurant_id where r.slug = 'demo') as mesas;
