-- Funções do administrador. Todas exigem ser admin do restaurante.

create function public._exigir_admin(p_slug text) returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare v_rest uuid;
begin
  select id into v_rest from public.restaurants where slug = p_slug;
  if v_rest is null or not public.is_admin(v_rest) then raise exception 'Sem permissão.'; end if;
  return v_rest;
end $$;

create function public.admin_dados(p_slug text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug);
begin
  return jsonb_build_object(
    'restaurante', (select jsonb_build_object('id', id, 'slug', slug, 'nome', nome, 'cor_destaque', cor_destaque, 'logo_url', logo_url, 'config', config)
                    from public.restaurants where id = v_rest),
    'categorias', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'nome', nome) order by ordem, nome)
                            from public.categories where restaurant_id = v_rest), '[]'),
    'produtos', coalesce((select jsonb_agg(jsonb_build_object(
        'id', p.id, 'category_id', p.category_id, 'nome', p.nome, 'descricao', p.descricao, 'preco_centavos', p.preco_centavos,
        'foto_url', p.foto_url, 'ativo', p.ativo,
        'adicionais', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'nome', a.nome, 'preco_centavos', a.preco_centavos) order by a.nome)
                                from public.addons a where a.product_id = p.id), '[]')) order by p.ordem, p.nome)
      from public.products p where p.restaurant_id = v_rest), '[]'),
    'mesas', (select count(*) from public.tables where restaurant_id = v_rest),
    'equipe', coalesce((select jsonb_agg(jsonb_build_object('user_id', m.user_id, 'email', u.email, 'papel', m.papel) order by u.email)
                        from public.members m join auth.users u on u.id = m.user_id where m.restaurant_id = v_rest), '[]'));
end $$;

create function public.salvar_categoria(p_slug text, p_id uuid, p_nome text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug); v_id uuid; v_nome text := trim(coalesce(p_nome, ''));
begin
  if char_length(v_nome) not between 1 and 40 then raise exception 'Nome da categoria inválido.'; end if;
  if p_id is null then
    insert into public.categories (restaurant_id, nome, ordem)
      values (v_rest, v_nome, coalesce((select max(ordem) + 1 from public.categories where restaurant_id = v_rest), 1))
      returning id into v_id;
  else
    update public.categories set nome = v_nome where id = p_id and restaurant_id = v_rest returning id into v_id;
  end if;
  if v_id is null then raise exception 'Categoria não encontrada.'; end if;
  return v_id;
end $$;

create function public.excluir_categoria(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_slug text := (select r.slug from public.categories c join public.restaurants r on r.id = c.restaurant_id where c.id = p_id);
begin
  perform public._exigir_admin(v_slug);
  if exists (select 1 from public.products where category_id = p_id) then raise exception 'Categoria tem produtos. Mova ou exclua os produtos antes.'; end if;
  delete from public.categories where id = p_id;
end $$;

create function public.salvar_produto(p_slug text, p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug); v_id uuid := (p->>'id')::uuid; v_nome text := trim(coalesce(p->>'nome', ''));
  v_preco int := (p->>'preco_centavos')::int; v_cat uuid := (p->>'categoria_id')::uuid; a jsonb; v_manter uuid[] := '{}';
begin
  if char_length(v_nome) not between 1 and 80 then raise exception 'Nome do produto inválido.'; end if;
  if v_preco is null or v_preco not between 0 and 10000000 then raise exception 'Preço inválido.'; end if;
  if not exists (select 1 from public.categories where id = v_cat and restaurant_id = v_rest) then raise exception 'Categoria inválida.'; end if;
  if jsonb_typeof(coalesce(p->'adicionais', '[]')) <> 'array' then raise exception 'Adicionais inválidos.'; end if;
  if jsonb_array_length(coalesce(p->'adicionais', '[]')) > 20 then raise exception 'No máximo 20 adicionais.'; end if;

  if v_id is null then
    insert into public.products (restaurant_id, category_id, nome, descricao, preco_centavos, foto_url, ativo, ordem)
      values (v_rest, v_cat, v_nome, nullif(left(trim(coalesce(p->>'descricao', '')), 300), ''), v_preco, p->>'foto_url',
              coalesce((p->>'ativo')::boolean, true), coalesce((select max(ordem) + 1 from public.products where category_id = v_cat), 1))
      returning id into v_id;
  else
    update public.products set category_id = v_cat, nome = v_nome, descricao = nullif(left(trim(coalesce(p->>'descricao', '')), 300), ''),
      preco_centavos = v_preco, foto_url = p->>'foto_url', ativo = coalesce((p->>'ativo')::boolean, true)
      where id = v_id and restaurant_id = v_rest returning id into v_id;
    if v_id is null then raise exception 'Produto não encontrado.'; end if;
  end if;

  for a in select * from jsonb_array_elements(coalesce(p->'adicionais', '[]')) loop
    if char_length(trim(coalesce(a->>'nome', ''))) not between 1 and 40 or coalesce((a->>'preco_centavos')::int, -1) not between 0 and 1000000 then
      raise exception 'Adicional inválido.'; end if;
    if a->>'id' is not null and exists (select 1 from public.addons where id = (a->>'id')::uuid and product_id = v_id) then
      update public.addons set nome = trim(a->>'nome'), preco_centavos = (a->>'preco_centavos')::int where id = (a->>'id')::uuid;
      v_manter := v_manter || (a->>'id')::uuid;
    else
      insert into public.addons (restaurant_id, product_id, nome, preco_centavos)
        values (v_rest, v_id, trim(a->>'nome'), (a->>'preco_centavos')::int) returning id into v_cat;
      v_manter := v_manter || v_cat;
    end if;
  end loop;
  delete from public.addons where product_id = v_id and not (id = any (v_manter));
  return v_id;
end $$;

create function public.excluir_produto(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public._exigir_admin((select r.slug from public.products p join public.restaurants r on r.id = p.restaurant_id where p.id = p_id));
  delete from public.products where id = p_id;
end $$;

create function public.salvar_restaurante(p_slug text, p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug); v_taxa numeric := coalesce((p->'config'->>'taxa_servico')::numeric, 0);
begin
  if char_length(trim(coalesce(p->>'nome', ''))) not between 1 and 60 then raise exception 'Nome inválido.'; end if;
  if v_taxa not between 0 and 30 then raise exception 'A taxa de serviço deve ficar entre 0%% e 30%%.'; end if;
  update public.restaurants set nome = trim(p->>'nome'), cor_destaque = nullif(p->>'cor_destaque', ''), logo_url = nullif(p->>'logo_url', ''),
    config = config || jsonb_build_object('taxa_servico', v_taxa, 'observacoes', coalesce((p->'config'->>'observacoes')::boolean, true))
    where id = v_rest;
end $$;

create function public.definir_mesas(p_slug text, p_total int) returns void
language plpgsql security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug); v_bloqueada int;
begin
  if p_total not between 1 and 300 then raise exception 'Escolha entre 1 e 300 mesas.'; end if;
  select min(m.numero) into v_bloqueada from public.tables m
    where m.restaurant_id = v_rest and m.numero > p_total and exists (select 1 from public.tabs t where t.table_id = m.id);
  if v_bloqueada is not null then raise exception 'A mesa % já tem histórico de pedidos e não pode ser removida.', v_bloqueada; end if;
  delete from public.tables where restaurant_id = v_rest and numero > p_total;
  insert into public.tables (restaurant_id, numero) select v_rest, n from generate_series(1, p_total) n
    on conflict (restaurant_id, numero) do nothing;
end $$;

create function public.remover_membro(p_slug text, p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug);
begin
  if p_user = auth.uid() then raise exception 'Você não pode remover a si mesmo.'; end if;
  delete from public.members where restaurant_id = v_rest and user_id = p_user;
end $$;

create function public.adicionar_membro(p_slug text, p_user uuid, p_papel text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug);
begin
  if p_papel not in ('admin', 'cozinha', 'garcom') then raise exception 'Papel inválido.'; end if;
  if p_user = auth.uid() then raise exception 'Você não pode mudar o próprio papel.'; end if;
  insert into public.members (restaurant_id, user_id, papel) values (v_rest, p_user, p_papel)
    on conflict (restaurant_id, user_id) do update set papel = excluded.papel;
end $$;

-- Só o servidor (chave secreta) usa: achar o usuário de um e-mail para ligar à equipe.
create function public.id_usuario_por_email(p_email text) returns uuid
language sql stable security definer set search_path = '' as $$
  select id from auth.users where lower(email) = lower(trim(p_email));
$$;

revoke execute on function public._exigir_admin(text), public.id_usuario_por_email(text) from public, anon, authenticated;
grant execute on function public.id_usuario_por_email(text) to service_role;
revoke execute on function public.admin_dados(text), public.salvar_categoria(text, uuid, text), public.excluir_categoria(uuid),
  public.salvar_produto(text, jsonb), public.excluir_produto(uuid), public.salvar_restaurante(text, jsonb),
  public.definir_mesas(text, int), public.remover_membro(text, uuid), public.adicionar_membro(text, uuid, text) from public, anon;
grant execute on function public.admin_dados(text), public.salvar_categoria(text, uuid, text), public.excluir_categoria(uuid),
  public.salvar_produto(text, jsonb), public.excluir_produto(uuid), public.salvar_restaurante(text, jsonb),
  public.definir_mesas(text, int), public.remover_membro(text, uuid), public.adicionar_membro(text, uuid, text) to authenticated;
