-- Fase 7: o admin escolhe o layout (tema) do cardápio.

create or replace function public.admin_dados(p_slug text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug);
begin
  return jsonb_build_object(
    'restaurante', (select jsonb_build_object('id', id, 'slug', slug, 'nome', nome, 'tema', tema, 'cor_destaque', cor_destaque, 'logo_url', logo_url, 'config', config)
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

create or replace function public.salvar_restaurante(p_slug text, p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug); v_taxa numeric := coalesce((p->'config'->>'taxa_servico')::numeric, 0);
begin
  if char_length(trim(coalesce(p->>'nome', ''))) not between 1 and 60 then raise exception 'Nome inválido.'; end if;
  if v_taxa not between 0 and 30 then raise exception 'A taxa de serviço deve ficar entre 0%% e 30%%.'; end if;
  update public.restaurants set nome = trim(p->>'nome'), cor_destaque = nullif(p->>'cor_destaque', ''), logo_url = nullif(p->>'logo_url', ''),
    tema = coalesce(nullif(p->>'tema', ''), tema),
    config = config || jsonb_build_object('taxa_servico', v_taxa, 'observacoes', coalesce((p->'config'->>'observacoes')::boolean, true))
    where id = v_rest;
end $$;

