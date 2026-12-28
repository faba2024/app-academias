-- Mensagens da página de ajuda. Só o dono do sistema lê. Não pertencem a uma academia: quem escreve pode nem ter conta.
create table public.mensagens_ajuda (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(btrim(nome)) between 2 and 80),
  contato text not null check (char_length(btrim(contato)) between 5 and 120),
  texto text not null check (char_length(btrim(texto)) between 5 and 1000),
  criado_em timestamptz not null default now(),
  respondida_em timestamptz
);
create index mensagens_ajuda_criado_idx on public.mensagens_ajuda (criado_em desc);
alter table public.mensagens_ajuda enable row level security;
revoke all on public.mensagens_ajuda from anon, authenticated;
grant select, delete, update (respondida_em) on public.mensagens_ajuda to authenticated;
grant all on public.mensagens_ajuda to service_role;
create policy "dono do sistema le" on public.mensagens_ajuda for select to authenticated using ((select privado.e_dono_sistema()));
create policy "dono do sistema marca" on public.mensagens_ajuda for update to authenticated using ((select privado.e_dono_sistema())) with check ((select privado.e_dono_sistema()));
create policy "dono do sistema apaga" on public.mensagens_ajuda for delete to authenticated using ((select privado.e_dono_sistema()));

-- Aberta ao público, com limite por dia para ninguém encher o banco.
create function public.enviar_mensagem_ajuda(p_nome text, p_contato text, p_texto text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.mensagens_ajuda where criado_em > now() - interval '1 day') >= 100 then
    raise exception 'limite do dia' using errcode = '54000';
  end if;
  insert into public.mensagens_ajuda (nome, contato, texto) values (btrim(p_nome), btrim(p_contato), btrim(p_texto));
end $$;
revoke all on function public.enviar_mensagem_ajuda(text, text, text) from public;
grant execute on function public.enviar_mensagem_ajuda(text, text, text) to anon, authenticated, service_role;
