-- App do aluno mais completo: treino próprio, objetivo, semana planejada, água, outras atividades, avaliação do treino e ranking.
-- Só acrescenta: nada do que já existe é apagado.

-- Treino criado pelo próprio aluno. O do professor continua só com a equipe.
alter table public.treinos add column do_aluno boolean not null default false;
grant insert (do_aluno) on public.treinos to authenticated;
create policy "aluno cria treino" on public.treinos for insert to authenticated
  with check (do_aluno and aluno_id = privado.meu_membro(academia_id) and privado.meu_papel(academia_id) = 'aluno');
create policy "aluno muda o proprio treino" on public.treinos for update to authenticated
  using (do_aluno and aluno_id = privado.meu_membro(academia_id)) with check (do_aluno and aluno_id = privado.meu_membro(academia_id));
create function privado.meu_treino(p_treino uuid, p_academia uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.treinos t where t.id = p_treino and t.academia_id = p_academia and t.do_aluno and t.aluno_id = privado.meu_membro(p_academia));
$$;
revoke all on function privado.meu_treino(uuid, uuid) from public, anon;
grant execute on function privado.meu_treino(uuid, uuid) to authenticated, service_role;
create policy "aluno monta itens" on public.treino_itens for insert to authenticated with check (privado.meu_treino(treino_id, academia_id));
create policy "aluno altera itens" on public.treino_itens for update to authenticated
  using (privado.meu_treino(treino_id, academia_id)) with check (privado.meu_treino(treino_id, academia_id));
create policy "aluno tira itens" on public.treino_itens for delete to authenticated using (privado.meu_treino(treino_id, academia_id));

create or replace function public.salvar_treino(p_academia uuid, p_aluno uuid, p_treino uuid, p_nome text, p_itens jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare v_id uuid := p_treino; v_autor text; v_ids uuid[]; v_meu boolean := coalesce(privado.meu_papel(p_academia) = 'aluno', false);
begin
  if jsonb_typeof(p_itens) <> 'array' or jsonb_array_length(p_itens) not between 1 and 30 then
    raise exception 'treino precisa de 1 a 30 exercicios' using errcode = '22023';
  end if;
  select nome into v_autor from public.membros where id = privado.meu_membro(p_academia);
  if v_id is null then
    if v_meu and (select count(*) from public.treinos where aluno_id = p_aluno and do_aluno and ativo) >= 15 then
      raise exception 'limite de treinos' using errcode = '54000';
    end if;
    insert into public.treinos (academia_id, aluno_id, nome, montado_por, do_aluno) values (p_academia, p_aluno, btrim(p_nome), v_autor, v_meu) returning id into v_id;
  else
    update public.treinos set nome = btrim(p_nome), montado_por = v_autor where id = v_id and academia_id = p_academia and aluno_id = p_aluno;
    if not found then raise exception 'treino nao encontrado' using errcode = '42501'; end if;
  end if;
  -- Item que continua mantém o id. Se trocou o exercício, vira item novo, para não misturar as séries já marcadas.
  select coalesce(array_agg(i.id), '{}') into v_ids from public.treino_itens i
    join jsonb_array_elements(p_itens) j on (j ->> 'id')::uuid = i.id and j ->> 'exercicio' = i.exercicio where i.treino_id = v_id;
  delete from public.treino_itens where treino_id = v_id and id <> all (v_ids);
  update public.treino_itens i set ordem = j.n, series = (j.v ->> 'series')::smallint, reps = btrim(j.v ->> 'reps'),
      carga = (j.v ->> 'carga')::numeric, descanso = (j.v ->> 'descanso')::smallint, nota = coalesce(btrim(j.v ->> 'nota'), '')
    from jsonb_array_elements(p_itens) with ordinality j(v, n) where i.id = any (v_ids) and i.id = (j.v ->> 'id')::uuid;
  insert into public.treino_itens (academia_id, treino_id, exercicio, ordem, series, reps, carga, descanso, nota)
    select p_academia, v_id, v ->> 'exercicio', n, (v ->> 'series')::smallint, btrim(v ->> 'reps'), (v ->> 'carga')::numeric,
           (v ->> 'descanso')::smallint, coalesce(btrim(v ->> 'nota'), '')
      from jsonb_array_elements(p_itens) with ordinality j(v, n)
     where v ->> 'id' is null or (v ->> 'id')::uuid <> all (v_ids);
  return v_id;
end $$;

-- Preferências: treino de cada dia da semana (segunda a domingo), meta de água e participação no ranking.
alter table public.preferencias
  add column agenda text[] not null default '{}' check (cardinality(agenda) in (0, 7)),
  add column agua_meta smallint not null default 2000 check (agua_meta between 500 and 5000),
  add column no_ranking boolean not null default false;
grant update (agenda, agua_meta, no_ranking) on public.preferencias to authenticated;

-- Objetivo e experiência: a equipe também vê, para montar o treino certo.
create table public.objetivos (
  aluno_id uuid primary key,
  academia_id uuid not null,
  objetivo text not null check (objetivo in ('massa', 'emagrecer', 'condicionamento', 'saude')),
  nivel text not null check (nivel in ('comecando', 'treino', 'avancado')),
  foreign key (aluno_id, academia_id) references public.membros (id, academia_id) on delete cascade
);
create index objetivos_academia_idx on public.objetivos (academia_id);
-- Água do dia e atividades fora da musculação: só o próprio aluno vê.
create table public.agua (
  aluno_id uuid not null,
  academia_id uuid not null,
  dia date not null default privado.hoje(),
  ml integer not null check (ml between 0 and 10000),
  primary key (aluno_id, dia),
  foreign key (aluno_id, academia_id) references public.membros (id, academia_id) on delete cascade
);
create index agua_academia_idx on public.agua (academia_id);
create table public.atividades (
  id uuid primary key default gen_random_uuid(),
  academia_id uuid not null,
  aluno_id uuid not null,
  tipo text not null check (tipo ~ '^[a-z]{3,20}$'),
  dia date not null default privado.hoje(),
  minutos smallint not null check (minutos between 1 and 600),
  km numeric(5,2) check (km > 0 and km <= 300),
  criado_em timestamptz not null default now(),
  foreign key (aluno_id, academia_id) references public.membros (id, academia_id) on delete cascade
);
create index atividades_aluno_idx on public.atividades (aluno_id, dia desc);
create index atividades_academia_idx on public.atividades (academia_id);
-- Como foi o treino: o aluno escreve, a equipe lê para ajustar.
create table public.avaliacoes (
  id uuid primary key default gen_random_uuid(),
  academia_id uuid not null,
  aluno_id uuid not null,
  treino_id uuid not null,
  dia date not null default privado.hoje(),
  esforco smallint not null check (esforco between 1 and 3),
  comentario text not null default '' check (char_length(comentario) <= 200),
  unique (aluno_id, treino_id, dia),
  foreign key (aluno_id, academia_id) references public.membros (id, academia_id) on delete cascade,
  foreign key (treino_id, academia_id) references public.treinos (id, academia_id) on delete cascade
);
create index avaliacoes_academia_idx on public.avaliacoes (academia_id);

do $$ declare t text; begin
  foreach t in array array['objetivos','agua','atividades','avaliacoes'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    -- Escrever, só o próprio aluno, na própria linha.
    execute format($p$create policy "aluno escreve" on public.%I for insert to authenticated with check (aluno_id = privado.meu_membro(academia_id) and privado.meu_papel(academia_id) = 'aluno')$p$, t);
    execute format($p$create policy "aluno corrige" on public.%I for update to authenticated using (aluno_id = privado.meu_membro(academia_id)) with check (aluno_id = privado.meu_membro(academia_id))$p$, t);
  end loop;
  foreach t in array array['objetivos','avaliacoes'] loop
    execute format($p$create policy "aluno e equipe veem" on public.%I for select to authenticated using (aluno_id = privado.meu_membro(academia_id) or privado.meu_papel(academia_id) in ('dono', 'professor'))$p$, t);
  end loop;
  foreach t in array array['agua','atividades'] loop
    execute format($p$create policy "so o aluno ve" on public.%I for select to authenticated using (aluno_id = privado.meu_membro(academia_id))$p$, t);
  end loop;
end $$;
grant insert (academia_id, aluno_id, objetivo, nivel), update (objetivo, nivel) on public.objetivos to authenticated;
grant insert (academia_id, aluno_id, ml), update (ml) on public.agua to authenticated;
grant insert (academia_id, aluno_id, tipo, dia, minutos, km), delete on public.atividades to authenticated;
grant insert (academia_id, aluno_id, treino_id, esforco, comentario), update (esforco, comentario) on public.avaliacoes to authenticated;
create policy "apagar atividade" on public.atividades for delete to authenticated using (aluno_id = privado.meu_membro(academia_id));
-- Regras a mais, que se somam às de cima.
create policy "atividade recente" on public.atividades as restrictive for insert to authenticated with check (dia between privado.hoje() - 30 and privado.hoje());
create policy "avaliar treino proprio" on public.avaliacoes as restrictive for insert to authenticated
  with check (exists (select 1 from public.treinos t where t.id = treino_id and t.aluno_id = avaliacoes.aluno_id));

-- Soma água de uma vez só, para toques rápidos não se perderem. Número negativo desfaz.
create function public.beber(p_academia uuid, p_ml integer) returns integer
language sql volatile security invoker set search_path = '' as $$
  insert into public.agua as a (academia_id, aluno_id, ml) values (p_academia, privado.meu_membro(p_academia), greatest(0, least(10000, p_ml)))
  on conflict (aluno_id, dia) do update set ml = greatest(0, least(10000, a.ml + p_ml)) returning a.ml;
$$;
-- Dias de treino no mês, só de quem aceitou aparecer. Mostra primeiro nome e inicial; menor de idade nunca aparece.
create function public.ranking(p_academia uuid) returns table (nome text, dias bigint, eu boolean)
language sql stable security definer set search_path = '' as $$
  select split_part(btrim(m.nome), ' ', 1) || case when btrim(m.nome) like '% %' then ' ' || left(regexp_replace(btrim(m.nome), '^.* ', ''), 1) || '.' else '' end,
         count(distinct s.dia), m.id = privado.meu_membro(p_academia)
    from public.preferencias p
    join public.membros m on m.id = p.aluno_id and m.ativo and m.papel = 'aluno'
    left join public.series_feitas s on s.aluno_id = m.id and s.dia >= date_trunc('month', privado.hoje())::date
   where p.academia_id = p_academia and p.no_ranking and privado.meu_membro(p_academia) is not null and not privado.menor_de_idade(m.id)
   group by m.id, m.nome order by 2 desc, 1 limit 50;
$$;
revoke all on function public.beber(uuid, integer), public.ranking(uuid) from public, anon;
grant execute on function public.beber(uuid, integer), public.ranking(uuid) to authenticated, service_role;
