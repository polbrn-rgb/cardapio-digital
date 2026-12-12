-- Testes do status do restaurante (fotos de 24 h que o cliente vê na logo). Desfaz tudo no fim.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a9', 'admin@teste.local'),
  ('00000000-0000-0000-0000-0000000000e9', 'equipe@teste.local');
insert into public.restaurants (id, slug, nome) values
  ('00000000-0000-0000-0000-0000000000a1', 'teste-status', 'Teste'),
  ('00000000-0000-0000-0000-0000000000a2', 'outro-status', 'Outro');
insert into public.members (restaurant_id, user_id, papel, areas) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000a9', 'admin', '{}'),
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000e9', 'equipe', '{cozinha,garcom,caixa}');

-- Só o admin posta; equipe e visitante não
set local role anon;
do $$ begin
  begin perform public.postar_status('teste-status', 'https://x/a.webp', null); raise exception 'FALHOU: visitante postou';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin insert into public.status_fotos (restaurant_id, foto_url) values ('00000000-0000-0000-0000-0000000000a1', 'https://x/h.webp');
    raise exception 'FALHOU: visitante inseriu direto na tabela';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000e9","role":"authenticated"}';
do $$ begin
  begin perform public.postar_status('teste-status', 'https://x/a.webp', null); raise exception 'FALHOU: equipe postou';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

-- Admin posta com e sem legenda; valida foto, legenda e o limite de 5
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a9","role":"authenticated"}';
do $$
declare v uuid;
begin
  v := public.postar_status('teste-status', 'https://x/a.webp', '  Chope em dobro  ');
  if (select legenda from public.status_fotos where id = v) <> 'Chope em dobro' then raise exception 'FALHOU: legenda sem trim'; end if;
  v := public.postar_status('teste-status', 'https://x/b.webp', '   ');
  if (select legenda from public.status_fotos where id = v) is not null then raise exception 'FALHOU: legenda vazia deveria virar null'; end if;
  begin perform public.postar_status('teste-status', 'javascript:alert(1)', null); raise exception 'FALHOU: aceitou foto sem https';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  begin perform public.postar_status('teste-status', 'https://x/c.webp', repeat('a', 121)); raise exception 'FALHOU: aceitou legenda longa';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  perform public.postar_status('teste-status', 'https://x/' || n || '.webp', null) from generate_series(3, 5) n;
  begin perform public.postar_status('teste-status', 'https://x/6.webp', null); raise exception 'FALHOU: passou de 5 fotos';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
  perform public.remover_status(v);
  if (select count(*) from public.status_fotos where restaurant_id = '00000000-0000-0000-0000-0000000000a1') <> 4 then raise exception 'FALHOU: remover'; end if;
end $$;
reset role;

-- Foto de mais de 24 h: some para o cliente e não conta no limite
update public.status_fotos set criado_em = now() - interval '25 hours' where foto_url = 'https://x/a.webp';
insert into public.status_fotos (restaurant_id, foto_url, criado_em) values ('00000000-0000-0000-0000-0000000000a2', 'https://x/outro.webp', now() - interval '1 hour');

set local role anon;
do $$ begin
  if (select count(*) from public.status_fotos where restaurant_id = '00000000-0000-0000-0000-0000000000a1') <> 3 then
    raise exception 'FALHOU: cliente deveria ver só as 3 fotos das últimas 24 h'; end if;
  begin perform public.remover_status((select id from public.status_fotos limit 1)); raise exception 'FALHOU: visitante removeu';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a9","role":"authenticated"}';
do $$ begin
  perform public.postar_status('teste-status', 'https://x/nova.webp', null); -- 3 no ar + 1 = 4: cabe
  begin perform public.remover_status((select id from public.status_fotos where foto_url = 'https://x/outro.webp'));
    raise exception 'FALHOU: admin removeu foto de outro restaurante';
  exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end;
end $$;
reset role;

select 'OK: status do restaurante passou' as resultado;
rollback;
