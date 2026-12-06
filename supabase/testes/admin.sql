-- Testes das funções do administrador. Desfaz tudo no fim.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000e1', 'admin@teste.local'),
  ('00000000-0000-0000-0000-0000000000e2', 'cozinha@teste.local'),
  ('00000000-0000-0000-0000-0000000000e3', 'novo@teste.local');
insert into public.restaurants (id, slug, nome) values ('00000000-0000-0000-0000-0000000000a1', 'teste-admin', 'Teste');
insert into public.members (restaurant_id, user_id, papel, areas) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000e1', 'admin', '{}'),
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000e2', 'equipe', '{cozinha}');

-- Cozinha (não admin) não pode editar o cardápio
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e2","role":"authenticated"}';
do $$ begin
  begin perform public.admin_dados('teste-admin'); raise exception 'FALHOU: cozinha abriu o admin';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.salvar_categoria('teste-admin', null, 'X'); raise exception 'FALHOU: cozinha criou categoria';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}';
do $$
declare cat uuid; cat2 uuid; prod uuid; d jsonb; bacon uuid;
begin
  cat := public.salvar_categoria('teste-admin', null, 'Lanches');
  cat2 := public.salvar_categoria('teste-admin', null, 'Bebidas');
  perform public.salvar_categoria('teste-admin', cat2, 'Bebidas geladas');

  prod := public.salvar_produto('teste-admin', jsonb_build_object('categoria_id', cat, 'nome', 'Burger', 'descricao', 'Bom',
    'preco_centavos', 3000, 'ativo', true, 'adicionais', '[{"nome":"Bacon","preco_centavos":500},{"nome":"Ovo","preco_centavos":300}]'::jsonb));
  d := public.admin_dados('teste-admin');
  if jsonb_array_length(d->'categorias') <> 2 or d->'categorias'->1->>'nome' <> 'Bebidas geladas' then raise exception 'FALHOU: categorias: %', d->'categorias'; end if;
  if jsonb_array_length(d->'produtos'->0->'adicionais') <> 2 then raise exception 'FALHOU: adicionais: %', d->'produtos'; end if;

  -- editar: muda preço, mantém Bacon (com id), remove Ovo, cria Queijo
  select (a->>'id')::uuid into bacon from jsonb_array_elements(d->'produtos'->0->'adicionais') a where a->>'nome' = 'Bacon';
  perform public.salvar_produto('teste-admin', jsonb_build_object('id', prod, 'categoria_id', cat, 'nome', 'Burger', 'preco_centavos', 3500,
    'ativo', false, 'adicionais', jsonb_build_array(jsonb_build_object('id', bacon, 'nome', 'Bacon crocante', 'preco_centavos', 600),
    jsonb_build_object('nome', 'Queijo', 'preco_centavos', 400))));
  d := public.admin_dados('teste-admin');
  if (d->'produtos'->0->>'preco_centavos')::int <> 3500 or (d->'produtos'->0->>'ativo')::boolean then raise exception 'FALHOU: edição do produto'; end if;
  if (select string_agg(a->>'nome', ',' order by a->>'nome') from jsonb_array_elements(d->'produtos'->0->'adicionais') a) <> 'Bacon crocante,Queijo'
    then raise exception 'FALHOU: adicionais após edição: %', d->'produtos'->0->'adicionais'; end if;
  if not exists (select 1 from public.addons where id = bacon) then raise exception 'FALHOU: Bacon perdeu o id'; end if;

  begin perform public.salvar_produto('teste-admin', jsonb_build_object('categoria_id', cat, 'nome', '', 'preco_centavos', 100));
    raise exception 'FALHOU: aceitou produto sem nome';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.salvar_produto('teste-admin', jsonb_build_object('categoria_id', cat, 'nome', 'X', 'preco_centavos', -1));
    raise exception 'FALHOU: aceitou preço negativo';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.excluir_categoria(cat); raise exception 'FALHOU: excluiu categoria com produtos';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;

  perform public.excluir_produto(prod);
  perform public.excluir_categoria(cat);
  if jsonb_array_length(public.admin_dados('teste-admin')->'categorias') <> 1 then raise exception 'FALHOU: exclusões'; end if;

  -- marca e configurações
  perform public.salvar_restaurante('teste-admin', '{"nome":"Bistrô X","cor_destaque":"#1F6F5C","logo_url":null,"config":{"taxa_servico":12,"observacoes":false},"tema":"noite"}');
  d := public.admin_dados('teste-admin')->'restaurante';
  if d->>'tema' <> 'noite' then raise exception 'FALHOU: tema: %', d; end if;
  perform public.salvar_restaurante('teste-admin', '{"nome":"Bistrô X","config":{"taxa_servico":12}}'); -- sem tema: mantém
  if public.admin_dados('teste-admin')->'restaurante'->>'tema' <> 'noite' then raise exception 'FALHOU: tema mantido'; end if;
  begin perform public.salvar_restaurante('teste-admin', '{"nome":"X","config":{"taxa_servico":1},"tema":"neon"}'); raise exception 'FALHOU: tema inválido';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  perform public.salvar_restaurante('teste-admin', '{"nome":"Bistrô X","config":{"taxa_servico":12,"idiomas":["es","xx","en","es"]}}');
  if public.admin_dados('teste-admin')->'restaurante'->'config'->'idiomas' <> '["pt","en","es"]'::jsonb then raise exception 'FALHOU: idiomas'; end if;
  perform public.salvar_restaurante('teste-admin', '{"nome":"Bistrô X","cor_destaque":"#1F6F5C","config":{"taxa_servico":12,"observacoes":false}}');
  d := public.admin_dados('teste-admin')->'restaurante';
  if d->>'nome' <> 'Bistrô X' or d->>'cor_destaque' <> '#1F6F5C' or (d->'config'->>'taxa_servico')::int <> 12 then raise exception 'FALHOU: marca: %', d; end if;
  begin perform public.salvar_restaurante('teste-admin', '{"nome":"X","config":{"taxa_servico":50}}'); raise exception 'FALHOU: taxa 50%%';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;

  -- mesas
  perform public.definir_mesas('teste-admin', 10);
  perform public.definir_mesas('teste-admin', 6);
  if (public.admin_dados('teste-admin')->>'mesas')::int <> 6 then raise exception 'FALHOU: mesas'; end if;

  -- equipe
  if jsonb_array_length(public.admin_dados('teste-admin')->'equipe') <> 2 then raise exception 'FALHOU: lista da equipe'; end if;
  perform public.adicionar_membro('teste-admin', '00000000-0000-0000-0000-0000000000e2', '{cozinha,garcom}');
  if (select areas from public.members where user_id = '00000000-0000-0000-0000-0000000000e2') <> '{cozinha,garcom}' then raise exception 'FALHOU: mudar áreas'; end if;
  begin perform public.adicionar_membro('teste-admin', '00000000-0000-0000-0000-0000000000e2', '{admin}'); raise exception 'FALHOU: área inválida';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.adicionar_membro('teste-admin', '00000000-0000-0000-0000-0000000000e2', '{}'); raise exception 'FALHOU: sem área';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.plataforma_restaurantes(); raise exception 'FALHOU: admin viu o painel do dono';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin update public.restaurants set pago_ate = '2099-01-01' where slug = 'teste-admin'; raise exception 'FALHOU: admin mudou a própria mensalidade';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  perform public.remover_membro('teste-admin', '00000000-0000-0000-0000-0000000000e2');
  if jsonb_array_length(public.admin_dados('teste-admin')->'equipe') <> 1 then raise exception 'FALHOU: remover membro'; end if;
  begin perform public.remover_membro('teste-admin', '00000000-0000-0000-0000-0000000000e1'); raise exception 'FALHOU: admin removeu a si mesmo';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

-- mesa com histórico não pode ser removida
set local role anon;
select public.abrir_mesa('teste-admin', 6, 'cel-ana-0001', 'Ana');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}';
do $$ begin
  begin perform public.definir_mesas('teste-admin', 3); raise exception 'FALHOU: removeu mesa com histórico';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

-- id por e-mail só para o servidor (service_role)
set local role authenticated;
do $$ begin
  begin perform public.id_usuario_por_email('novo@teste.local'); raise exception 'FALHOU: usuário comum buscou id por e-mail';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;
set local role service_role;
do $$ begin
  if public.id_usuario_por_email('NOVO@teste.local') <> '00000000-0000-0000-0000-0000000000e3' then raise exception 'FALHOU: id por e-mail'; end if;
end $$;
reset role;

select 'OK: funções do administrador passaram' as resultado;
rollback;
