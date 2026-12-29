-- O app deixa de atender várias academias e passa a ser só da Academia Império (decisão do Fabricio em 29/12/2026).
-- Nada é apagado: as academias de teste ficam guardadas, sem acesso. A separação por academia (RLS) continua valendo.
insert into public.academias (slug, nome, cor_fundo, cor_painel, cor_texto, cor_destaque)
  values ('imperio', 'Academia Império', '#F5F2F3', '#FFFFFF', '#1E0C15', '#FF8A3D') on conflict (slug) do update set situacao = 'ativa';
update public.academias set situacao = 'removida' where slug in ('vulcao', 'mare');
-- O link da equipe tem código: professor vê avaliação física, então ninguém vira professor sem receber o link do dono.
update public.convites set aberto = false where academia_id = (select id from public.academias where slug = 'imperio');
-- Quem cuidava do sistema inteiro passa a ser o dono da academia, com o mesmo login.
insert into public.membros (academia_id, usuario_id, nome, papel)
  select a.id, d.usuario_id, 'Fabricio', 'dono' from public.donos_sistema d cross join public.academias a where a.slug = 'imperio'
  on conflict (academia_id, usuario_id) do nothing;
delete from public.donos_sistema;
drop function public.buscar_academias(text);

create function privado.imperio() returns uuid language sql stable security definer set search_path = '' as $$
  select id from public.academias where slug = 'imperio';
$$;
revoke all on function privado.imperio() from public, anon;
grant execute on function privado.imperio() to authenticated, service_role;

-- Mensagens da ajuda agora chegam para o dono da academia.
drop policy "dono do sistema le" on public.mensagens_ajuda;
drop policy "dono do sistema marca" on public.mensagens_ajuda;
drop policy "dono do sistema apaga" on public.mensagens_ajuda;
create policy "dono le" on public.mensagens_ajuda for select to authenticated using (privado.meu_papel(privado.imperio()) = 'dono');
create policy "dono marca" on public.mensagens_ajuda for update to authenticated using (privado.meu_papel(privado.imperio()) = 'dono') with check (privado.meu_papel(privado.imperio()) = 'dono');
create policy "dono apaga" on public.mensagens_ajuda for delete to authenticated using (privado.meu_papel(privado.imperio()) = 'dono');

-- Endereço, horários e contato que o aluno vê.
create table public.informacoes (
  academia_id uuid primary key references public.academias (id) on delete cascade,
  endereco text not null default '' check (char_length(endereco) <= 160),
  whatsapp text check (whatsapp ~ '^\d{10,11}$'),
  instagram text not null default '' check (instagram ~ '^[A-Za-z0-9._]{0,30}$'),
  semana text not null default '' check (char_length(semana) <= 60),
  sabado text not null default '' check (char_length(sabado) <= 60),
  domingo text not null default '' check (char_length(domingo) <= 60)
);
alter table public.informacoes enable row level security;
revoke all on public.informacoes from anon, authenticated;
grant select, insert, update on public.informacoes to authenticated;
grant all on public.informacoes to service_role;
create policy "ver informacoes" on public.informacoes for select to authenticated using (privado.meu_papel(academia_id) is not null);
create policy "dono cria informacoes" on public.informacoes for insert to authenticated with check (privado.meu_papel(academia_id) = 'dono');
create policy "dono muda informacoes" on public.informacoes for update to authenticated using (privado.meu_papel(academia_id) = 'dono') with check (privado.meu_papel(academia_id) = 'dono');

-- Avaliação física: dado de saúde. Só existe com a autorização do aluno, maior de idade. Leem só o aluno e os professores, nunca o dono.
create table public.autorizacoes (
  aluno_id uuid primary key,
  academia_id uuid not null,
  autorizado_em timestamptz not null default now(),
  foreign key (aluno_id, academia_id) references public.membros (id, academia_id) on delete cascade
);
create index autorizacoes_academia_idx on public.autorizacoes (academia_id);
create function privado.autorizou(p_aluno uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.autorizacoes a where a.aluno_id = p_aluno) and not privado.menor_de_idade(p_aluno);
$$;
revoke all on function privado.autorizou(uuid) from public, anon;
grant execute on function privado.autorizou(uuid) to authenticated, service_role;

create table public.avaliacoes_fisicas (
  id uuid primary key default gen_random_uuid(),
  academia_id uuid not null,
  aluno_id uuid not null,
  feita_por text not null default '',
  dia date not null default privado.hoje(),
  peso numeric(4,1) not null check (peso between 25 and 350),
  altura smallint check (altura between 100 and 230),
  gordura numeric(4,1) check (gordura between 2 and 70),
  pescoco numeric(4,1) check (pescoco between 10 and 250),
  ombros numeric(4,1) check (ombros between 10 and 250),
  peito numeric(4,1) check (peito between 10 and 250),
  cintura numeric(4,1) check (cintura between 10 and 250),
  abdomen numeric(4,1) check (abdomen between 10 and 250),
  quadril numeric(4,1) check (quadril between 10 and 250),
  braco_d numeric(4,1) check (braco_d between 10 and 250),
  braco_e numeric(4,1) check (braco_e between 10 and 250),
  coxa_d numeric(4,1) check (coxa_d between 10 and 250),
  coxa_e numeric(4,1) check (coxa_e between 10 and 250),
  panturrilha_d numeric(4,1) check (panturrilha_d between 10 and 250),
  panturrilha_e numeric(4,1) check (panturrilha_e between 10 and 250),
  observacao text not null default '' check (char_length(observacao) <= 500),
  criado_em timestamptz not null default now(),
  unique (aluno_id, dia),
  foreign key (aluno_id, academia_id) references public.membros (id, academia_id) on delete cascade
);
create index avaliacoes_fisicas_academia_idx on public.avaliacoes_fisicas (academia_id);
-- O nome de quem avaliou vem do login, não do que a tela manda.
create function privado.assina_avaliacao() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is not null then
    new.feita_por := (select m.nome from public.membros m where m.academia_id = new.academia_id and m.usuario_id = (select auth.uid()));
  end if;
  return new;
end $$;
revoke all on function privado.assina_avaliacao() from public, anon, authenticated;
create trigger assina_avaliacao before insert on public.avaliacoes_fisicas for each row execute function privado.assina_avaliacao();

alter table public.autorizacoes enable row level security;
alter table public.avaliacoes_fisicas enable row level security;
revoke all on public.autorizacoes, public.avaliacoes_fisicas from anon, authenticated;
grant all on public.autorizacoes, public.avaliacoes_fisicas to service_role;
grant select, delete, insert (aluno_id, academia_id) on public.autorizacoes to authenticated;
grant select, delete, insert (academia_id, aluno_id, peso, altura, gordura, pescoco, ombros, peito, cintura, abdomen, quadril, braco_d, braco_e, coxa_d, coxa_e, panturrilha_d, panturrilha_e, observacao)
  on public.avaliacoes_fisicas to authenticated;
create policy "ver autorizacao" on public.autorizacoes for select to authenticated
  using (aluno_id = privado.meu_membro(academia_id) or privado.meu_papel(academia_id) = 'professor');
create policy "aluno autoriza" on public.autorizacoes for insert to authenticated
  with check (aluno_id = privado.meu_membro(academia_id) and privado.meu_papel(academia_id) = 'aluno' and not privado.menor_de_idade(aluno_id));
create policy "aluno retira" on public.autorizacoes for delete to authenticated using (aluno_id = privado.meu_membro(academia_id));
create policy "ver avaliacao fisica" on public.avaliacoes_fisicas for select to authenticated
  using (aluno_id = privado.meu_membro(academia_id) or (privado.meu_papel(academia_id) = 'professor' and privado.autorizou(aluno_id)));
create policy "professor avalia" on public.avaliacoes_fisicas for insert to authenticated
  with check (privado.meu_papel(academia_id) = 'professor' and privado.autorizou(aluno_id));
create policy "apagar avaliacao fisica" on public.avaliacoes_fisicas for delete to authenticated
  using (aluno_id = privado.meu_membro(academia_id) or (privado.meu_papel(academia_id) = 'professor' and privado.autorizou(aluno_id)));

-- Dono e professor corrigem o próprio nome.
create function public.mudar_meu_nome(p_academia uuid, p_nome text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(privado.meu_papel(p_academia) not in ('dono', 'professor'), true) then raise exception 'sem permissao' using errcode = '42501'; end if;
  update public.membros set nome = btrim(p_nome) where academia_id = p_academia and usuario_id = (select auth.uid());
end $$;
revoke all on function public.mudar_meu_nome(uuid, text) from public, anon;
grant execute on function public.mudar_meu_nome(uuid, text) to authenticated, service_role;

-- Excluir a conta também apaga as avaliações físicas.
create or replace function public.excluir_minha_conta(p_academia uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_eu uuid := (select auth.uid()); v_aluno uuid;
begin
  select m.id into v_aluno from public.membros m
   where m.academia_id = p_academia and m.usuario_id = v_eu and m.papel = 'aluno' and m.ativo for update;
  if v_aluno is null then raise exception 'conta nao encontrada' using errcode = '42501'; end if;
  delete from public.avaliacoes_fisicas where aluno_id = v_aluno;
  delete from public.autorizacoes where aluno_id = v_aluno;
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
