-- Fase 1: academias, membros e donos do sistema, com separação por academia (RLS).

create type public.papel_membro as enum ('dono', 'professor', 'aluno');
create type public.situacao_academia as enum ('ativa', 'bloqueada');

create table public.academias (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(btrim(nome)) between 2 and 60),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 40),
  logo_url text check (logo_url is null or logo_url ~ '^(https://|/)'),
  cor_fundo text not null default '#16130F' check (cor_fundo ~ '^#[0-9A-Fa-f]{6}$'),
  cor_painel text not null default '#241F1A' check (cor_painel ~ '^#[0-9A-Fa-f]{6}$'),
  cor_texto text not null default '#FAF6F1' check (cor_texto ~ '^#[0-9A-Fa-f]{6}$'),
  cor_destaque text not null default '#FF6A2B' check (cor_destaque ~ '^#[0-9A-Fa-f]{6}$'),
  fonte text not null default 'barlow' check (fonte in ('barlow', 'nunito')),
  cantos smallint not null default 8 check (cantos between 0 and 32),
  situacao public.situacao_academia not null default 'ativa',
  criado_em timestamptz not null default now()
);

create table public.membros (
  id uuid primary key default gen_random_uuid(),
  -- "restrict": apagar uma academia com pessoas dentro dá erro, para nunca perder dados sem querer.
  academia_id uuid not null references public.academias (id) on delete restrict,
  usuario_id uuid not null references auth.users (id) on delete restrict,
  nome text not null check (char_length(btrim(nome)) between 2 and 80),
  papel public.papel_membro not null,
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  unique (academia_id, usuario_id)
);
create index membros_usuario_idx on public.membros (usuario_id);

create table public.donos_sistema (
  usuario_id uuid primary key references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now()
);

-- Funções das regras. Ficam em um esquema que a API não publica.
-- "security definer" evita que a regra de membros consulte a si mesma sem fim.
create schema privado;
revoke all on schema privado from public;
grant usage on schema privado to authenticated;

create function privado.e_dono_sistema() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.donos_sistema d where d.usuario_id = (select auth.uid()));
$$;

-- Papel de quem está logado nesta academia. Nulo se não participa, se está inativo ou se a academia está bloqueada.
create function privado.meu_papel(p_academia uuid) returns public.papel_membro
language sql stable security definer set search_path = '' as $$
  select m.papel
    from public.membros m
    join public.academias a on a.id = m.academia_id
   where m.academia_id = p_academia
     and m.usuario_id = (select auth.uid())
     and m.ativo
     and a.situacao = 'ativa';
$$;

-- Participa da academia, mesmo que ela esteja bloqueada. Serve só para mostrar o aviso de bloqueio.
create function privado.participo(p_academia uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.membros m
     where m.academia_id = p_academia and m.usuario_id = (select auth.uid()) and m.ativo
  );
$$;

revoke all on all functions in schema privado from public;
grant execute on all functions in schema privado to authenticated;

alter table public.academias enable row level security;
alter table public.membros enable row level security;
alter table public.donos_sistema enable row level security;

-- Visitante sem login não lê nada. Quem entrou só recebe as permissões abaixo.
revoke all on public.academias, public.membros, public.donos_sistema from anon, authenticated;
grant select on public.academias, public.membros, public.donos_sistema to authenticated;
grant insert, update on public.academias to authenticated;
grant insert (academia_id, usuario_id, nome, papel, ativo) on public.membros to authenticated;
-- academia_id e usuario_id não podem mudar depois: ninguém leva um cadastro para outra academia.
grant update (nome, papel, ativo) on public.membros to authenticated;
grant all on public.academias, public.membros, public.donos_sistema to service_role;

-- academias
create policy "ver a propria academia" on public.academias for select to authenticated
  using ((select privado.e_dono_sistema()) or privado.participo(id));
create policy "dono do sistema cadastra academia" on public.academias for insert to authenticated
  with check ((select privado.e_dono_sistema()));
create policy "dono do sistema altera academia" on public.academias for update to authenticated
  using ((select privado.e_dono_sistema())) with check ((select privado.e_dono_sistema()));

-- membros
create policy "ver membros permitidos" on public.membros for select to authenticated
  using (
    -- a própria pessoa
    (usuario_id = (select auth.uid()) and ativo)
    -- dono e professor veem a academia deles
    or privado.meu_papel(academia_id) in ('dono', 'professor')
    -- dono do sistema vê só os donos das academias, nunca professores e alunos
    or (papel = 'dono' and (select privado.e_dono_sistema()))
  );
-- O dono da academia mexe em professores e alunos. Donos são definidos só pelo dono do sistema.
create policy "cadastrar membros" on public.membros for insert to authenticated
  with check (
    (papel in ('professor', 'aluno') and privado.meu_papel(academia_id) = 'dono')
    or (papel = 'dono' and (select privado.e_dono_sistema()))
  );
create policy "alterar membros" on public.membros for update to authenticated
  using (
    (papel in ('professor', 'aluno') and privado.meu_papel(academia_id) = 'dono')
    or (papel = 'dono' and (select privado.e_dono_sistema()))
  )
  with check (
    (papel in ('professor', 'aluno') and privado.meu_papel(academia_id) = 'dono')
    or (papel = 'dono' and (select privado.e_dono_sistema()))
  );
-- Sem regra nem permissão de apagar: em vez de apagar, marca-se ativo = false.

-- donos_sistema: cada um só descobre se ele mesmo é. Ninguém se cadastra pelo app.
create policy "saber se sou dono do sistema" on public.donos_sistema for select to authenticated
  using (usuario_id = (select auth.uid()));
