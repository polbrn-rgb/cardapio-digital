-- Fase 8: o restaurante escolhe os idiomas do cardápio (PT sempre, EN e ES opcionais).

create or replace function public.salvar_restaurante(p_slug text, p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v_rest uuid := public._exigir_admin(p_slug); v_taxa numeric := coalesce((p->'config'->>'taxa_servico')::numeric, 0);
begin
  if char_length(trim(coalesce(p->>'nome', ''))) not between 1 and 60 then raise exception 'Nome inválido.'; end if;
  if v_taxa not between 0 and 30 then raise exception 'A taxa de serviço deve ficar entre 0%% e 30%%.'; end if;
  update public.restaurants set nome = trim(p->>'nome'), cor_destaque = nullif(p->>'cor_destaque', ''), logo_url = nullif(p->>'logo_url', ''),
    tema = coalesce(nullif(p->>'tema', ''), tema),
    config = config || jsonb_build_object('taxa_servico', v_taxa, 'observacoes', coalesce((p->'config'->>'observacoes')::boolean, true),
      -- idiomas do cardápio do cliente: português sempre, inglês e espanhol opcionais
      'idiomas', to_jsonb(array['pt'] || array(select i from unnest(array['en','es']) i
        where coalesce(p->'config'->'idiomas', '[]') ? i)))
    where id = v_rest;
end $$;

