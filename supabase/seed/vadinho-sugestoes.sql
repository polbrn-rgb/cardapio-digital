-- Vadinho: adiciona/atualiza 4 pratos da lousa "Sugestão do chefe" (preços de 13/08/2023 — confirmar com o restaurante).
-- Pode rodar de novo: não duplica, só atualiza o preço. Procura o restaurante pelo nome (contém "vadinho").
do $$
declare
  rid uuid;
  cid uuid;
  p record;
begin
  select id into rid from public.restaurants where nome ilike '%vadinho%' or slug ilike '%vadinho%' limit 1;
  if rid is null then raise exception 'Restaurante Vadinho não encontrado'; end if;

  select id into cid from public.categories where restaurant_id = rid and nome = 'Sugestões do chef';
  if cid is null then
    insert into public.categories (restaurant_id, nome, ordem)
    values (rid, 'Sugestões do chef', coalesce((select max(ordem) from public.categories where restaurant_id = rid), 0) + 1)
    returning id into cid;
  end if;

  for p in select * from (values
    ('Stinco de cordeiro', 'Com purê e legumes.', 9250, 1),
    ('Filé de pescada ao molho de camarão', 'Filé de pescada com molho de camarão.', 4690, 2),
    ('Mac & Cheese', null, 4490, 3),
    ('Bacalhau', null, 12990, 4)
  ) v(nome, descricao, preco, ordem) loop
    update public.products set preco_centavos = p.preco
      where restaurant_id = rid and nome = p.nome;
    if not found then
      insert into public.products (restaurant_id, category_id, nome, descricao, preco_centavos, ordem)
      values (rid, cid, p.nome, p.descricao, p.preco, p.ordem);
    end if;
  end loop;
end $$;

select c.nome as categoria, p.nome, to_char(p.preco_centavos / 100.0, 'FM999G990D00') as preco
from public.products p join public.categories c on c.id = p.category_id
join public.restaurants r on r.id = p.restaurant_id
where r.nome ilike '%vadinho%' and c.nome = 'Sugestões do chef' order by p.ordem;
