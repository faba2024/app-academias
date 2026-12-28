-- Meta da semana, exercícios favoritos, avisos da academia e histórico de treinos.
-- Só acrescenta: nada do que já existe é apagado.
create table public.preferencias (
  aluno_id uuid primary key,
  academia_id uuid not null,
  meta_semanal smallint not null default 3 check (meta_semanal between 1 and 7),
  favoritos text[] not null default '{}' check (cardinality(favoritos) <= 200),
  foreign key (aluno_id, academia_id) references public.membros (id, academia_id) on delete restrict
);
create index preferencias_academia_idx on public.preferencias (academia_id);
create table public.avisos (
  id uuid primary key default gen_random_uuid(),
  academia_id uuid not null references public.academias (id) on delete restrict,
  titulo text not null check (char_length(btrim(titulo)) between 1 and 80),
  texto text not null default '' check (char_length(texto) <= 500),
  ate date,
  criado_em timestamptz not null default now()
);
create index avisos_academia_idx on public.avisos (academia_id, criado_em desc);

do $$ declare t text; begin
  foreach t in array array['preferencias','avisos'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- preferências: só o próprio aluno.
grant insert, update (meta_semanal, favoritos) on public.preferencias to authenticated;
create policy "ver preferencias" on public.preferencias for select to authenticated using (aluno_id = privado.meu_membro(academia_id));
create policy "criar preferencias" on public.preferencias for insert to authenticated with check (aluno_id = privado.meu_membro(academia_id) and privado.meu_papel(academia_id) = 'aluno');
create policy "mudar preferencias" on public.preferencias for update to authenticated
  using (aluno_id = privado.meu_membro(academia_id)) with check (aluno_id = privado.meu_membro(academia_id));

-- avisos: todos da academia leem; só o dono escreve.
grant insert (academia_id, titulo, texto, ate), delete on public.avisos to authenticated;
create policy "ver avisos" on public.avisos for select to authenticated using (privado.meu_papel(academia_id) is not null);
create policy "criar avisos" on public.avisos for insert to authenticated with check (privado.meu_papel(academia_id) = 'dono');
create policy "tirar avisos" on public.avisos for delete to authenticated using (privado.meu_papel(academia_id) = 'dono');

-- Um treino por dia, com séries, quilos levantados e horário. O horário só vale quando a série foi marcada no próprio dia.
create function public.sessoes(p_aluno uuid)
returns table (dia date, treino_id uuid, treino text, series bigint, quilos numeric, inicio timestamptz, fim timestamptz)
language sql stable security invoker set search_path = '' as $$
  select s.dia, s.treino_id, max(t.nome), count(*), coalesce(sum(s.reps * s.carga), 0),
         min(s.feita_em) filter (where (s.feita_em at time zone 'America/Sao_Paulo')::date = s.dia),
         max(s.feita_em) filter (where (s.feita_em at time zone 'America/Sao_Paulo')::date = s.dia)
    from public.series_feitas s left join public.treinos t on t.id = s.treino_id
   where s.aluno_id = p_aluno and s.dia > privado.hoje() - 400
   group by s.dia, s.treino_id order by s.dia desc;
$$;
revoke all on function public.sessoes(uuid) from public, anon;
grant execute on function public.sessoes(uuid) to authenticated, service_role;
