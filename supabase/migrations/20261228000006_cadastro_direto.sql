-- O aluno que se cadastra entra direto, sem a academia liberar (decisão do Fabricio em 28/12/2026).
-- Quem estava esperando passa a ter acesso. Nenhum dado é apagado.
update public.membros m set ativo = true from public.cadastros c where c.aluno_id = m.id and c.liberado_em is null and not m.ativo;
update public.cadastros set liberado_em = now() where liberado_em is null;
alter table public.cadastros alter column liberado_em set default now();
drop index public.cadastros_espera_idx;
create index cadastros_academia_idx on public.cadastros (academia_id, criado_em);
drop function public.responder_cadastro(uuid, boolean);
drop function public.minha_espera();
