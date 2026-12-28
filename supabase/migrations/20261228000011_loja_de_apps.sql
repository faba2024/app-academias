-- App único das lojas: a pessoa procura a academia pelo nome, e o aluno pode excluir a própria conta (a Apple e a LGPD exigem).

-- Só o que já é público na página de instalar. Exige duas letras e devolve poucas, para não entregar a lista inteira de uma vez.
create function public.buscar_academias(p_texto text)
returns table (nome text, slug text, logo_url text, cor_fundo text, cor_painel text, cor_texto text, cor_destaque text, fonte text, cantos smallint)
language sql stable security definer set search_path = '' as $$
  select a.nome, a.slug, a.logo_url, a.cor_fundo, a.cor_painel, a.cor_texto, a.cor_destaque, a.fonte, a.cantos
    from public.academias a
   where a.situacao = 'ativa' and p_texto ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(p_texto) between 2 and 40
     and (a.slug like '%' || p_texto || '%'
       or regexp_replace(translate(lower(a.nome), 'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc'), '[^a-z0-9]+', '-', 'g') like '%' || p_texto || '%')
   order by a.nome limit 8;
$$;
revoke all on function public.buscar_academias(text) from public;
grant execute on function public.buscar_academias(text) to anon, authenticated, service_role;

-- Conta excluída: some tudo o que é da pessoa. Se houve pagamento, sobra uma linha sem nome e sem login, só para as contas da academia fecharem.
alter table public.membros alter column usuario_id drop not null;
create policy "conta excluida nao aparece" on public.membros as restrictive for select to authenticated using (usuario_id is not null);

-- Devolve true quando a pessoa não participa de mais nada e o servidor pode apagar o login.
create function public.excluir_minha_conta(p_academia uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_eu uuid := (select auth.uid()); v_aluno uuid;
begin
  select m.id into v_aluno from public.membros m
   where m.academia_id = p_academia and m.usuario_id = v_eu and m.papel = 'aluno' and m.ativo for update;
  if v_aluno is null then raise exception 'conta nao encontrada' using errcode = '42501'; end if;
  delete from public.avaliacoes where aluno_id = v_aluno;
  delete from public.atividades where aluno_id = v_aluno;
  delete from public.agua where aluno_id = v_aluno;
  delete from public.objetivos where aluno_id = v_aluno;
  delete from public.medidas where aluno_id = v_aluno;
  delete from public.preferencias where aluno_id = v_aluno;
  delete from public.cadastros where aluno_id = v_aluno;
  delete from public.series_feitas where aluno_id = v_aluno;
  delete from public.chamados where aluno_id = v_aluno;
  delete from public.fichas where aluno_id = v_aluno;
  delete from public.treinos where aluno_id = v_aluno;
  if exists (select 1 from public.pagamentos where aluno_id = v_aluno) then
    update public.membros set nome = 'Conta excluída', ativo = false, usuario_id = null where id = v_aluno;
  else
    delete from public.membros where id = v_aluno;
  end if;
  return not exists (select 1 from public.membros where usuario_id = v_eu) and not exists (select 1 from public.donos_sistema where usuario_id = v_eu);
end $$;
revoke all on function public.excluir_minha_conta(uuid) from public, anon;
grant execute on function public.excluir_minha_conta(uuid) to authenticated, service_role;
