-- Decisão do Fabricio em 28/12/2026: qualquer pessoa cria conta no app da equipe, sem código e sem aprovação.
-- O dono da academia pode fechar. Fechado, só cria conta quem tem o link com o código.
alter table public.convites add column aberto boolean not null default true;
create function public.abrir_equipe(p_academia uuid, p_aberto boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(privado.meu_papel(p_academia) <> 'dono', true) and not privado.e_dono_sistema() then
    raise exception 'sem permissao' using errcode = '42501';
  end if;
  update public.convites set aberto = p_aberto, codigo = privado.novo_codigo(), mudou_em = now() where academia_id = p_academia;
end $$;
revoke all on function public.abrir_equipe(uuid, boolean) from public, anon;
grant execute on function public.abrir_equipe(uuid, boolean) to authenticated, service_role;
