-- Treinos, séries feitas, chamados, mensalidades do aluno e marca de cada academia.
-- Só acrescenta: nada do que já existe é apagado.

-- A chave (id, academia_id) impede, no próprio banco, ligar dados de academias diferentes.
alter table public.membros add constraint membros_id_academia_key unique (id, academia_id);
alter table public.academias drop constraint academias_fonte_check;
alter table public.academias add constraint academias_fonte_check check (fonte in ('barlow', 'nunito', 'archivo', 'rubik'));

create function privado.hoje() returns date language sql stable set search_path = '' as $$
  select (now() at time zone 'America/Sao_Paulo')::date;
$$;
-- Cadastro de quem está logado nesta academia, com as mesmas travas de meu_papel.
create function privado.meu_membro(p_academia uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select m.id from public.membros m join public.academias a on a.id = m.academia_id
   where m.academia_id = p_academia and m.usuario_id = (select auth.uid()) and m.ativo and a.situacao = 'ativa';
$$;

create table public.treinos (
  id uuid primary key default gen_random_uuid(),
  academia_id uuid not null references public.academias (id) on delete restrict,
  aluno_id uuid not null,
  nome text not null check (char_length(btrim(nome)) between 1 and 60),
  montado_por text not null check (char_length(montado_por) <= 80),
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  unique (id, academia_id),
  foreign key (aluno_id, academia_id) references public.membros (id, academia_id) on delete restrict
);
create index treinos_aluno_idx on public.treinos (aluno_id) where ativo;

create table public.treino_itens (
  id uuid primary key default gen_random_uuid(),
  academia_id uuid not null,
  treino_id uuid not null,
  exercicio text not null check (exercicio ~ '^[a-z0-9-]{2,40}$'),
  ordem smallint not null,
  series smallint not null check (series between 1 and 10),
  reps text not null check (char_length(btrim(reps)) between 1 and 12),
  carga numeric(5,1) check (carga between 0 and 999),
  descanso smallint not null default 60 check (descanso between 0 and 600),
  nota text not null default '' check (char_length(nota) <= 160),
  foreign key (treino_id, academia_id) references public.treinos (id, academia_id) on delete cascade
);
create index treino_itens_treino_idx on public.treino_itens (treino_id);

create table public.series_feitas (
  id uuid primary key default gen_random_uuid(),
  academia_id uuid not null,
  aluno_id uuid not null,
  -- Se o professor tirar o exercício do treino, o histórico do aluno fica.
  item_id uuid references public.treino_itens (id) on delete set null,
  treino_id uuid references public.treinos (id) on delete set null,
  exercicio text not null check (exercicio ~ '^[a-z0-9-]{2,40}$'),
  dia date not null default privado.hoje(),
  numero smallint not null check (numero between 1 and 10),
  reps smallint check (reps between 0 and 999),
  carga numeric(5,1) check (carga between 0 and 999),
  feita_em timestamptz not null default now(),
  unique (item_id, dia, numero),
  foreign key (aluno_id, academia_id) references public.membros (id, academia_id) on delete restrict
);
create index series_aluno_dia_idx on public.series_feitas (aluno_id, dia desc);

create table public.chamados (
  id uuid primary key default gen_random_uuid(),
  academia_id uuid not null,
  aluno_id uuid not null,
  exercicio text check (exercicio ~ '^[a-z0-9-]{2,40}$'),
  criado_em timestamptz not null default now(),
  atendido_em timestamptz,
  foreign key (aluno_id, academia_id) references public.membros (id, academia_id) on delete restrict
);
-- Um chamado aberto por aluno: tocar várias vezes não enche a tela do professor.
create unique index chamados_aberto_key on public.chamados (aluno_id) where atendido_em is null;
create index chamados_academia_idx on public.chamados (academia_id) where atendido_em is null;

-- Contato e mensalidade. Fica fora de membros porque o professor não precisa ver.
create table public.fichas (
  aluno_id uuid primary key,
  academia_id uuid not null,
  telefone text check (telefone ~ '^[0-9]{10,11}$'),
  valor_centavos integer check (valor_centavos between 0 and 1000000),
  dia_vencimento smallint not null default 5 check (dia_vencimento between 1 and 28),
  inicio date not null default privado.hoje(),
  foreign key (aluno_id, academia_id) references public.membros (id, academia_id) on delete restrict
);
create table public.pagamentos (
  id uuid primary key default gen_random_uuid(),
  academia_id uuid not null,
  aluno_id uuid not null,
  referencia date not null check (extract(day from referencia) = 1),
  valor_centavos integer not null check (valor_centavos between 0 and 1000000),
  pago_em date not null default privado.hoje(),
  unique (aluno_id, referencia),
  foreign key (aluno_id, academia_id) references public.membros (id, academia_id) on delete restrict
);
create index pagamentos_academia_idx on public.pagamentos (academia_id, pago_em);

-- Logo em PNG, já reduzido no navegador. Sai para o público só pela função logo_publica.
create table public.logos (
  academia_id uuid primary key references public.academias (id) on delete cascade,
  png text not null check (char_length(png) <= 400000 and png ~ '^iVBORw0KGgo'),
  mudou_em timestamptz not null default now()
);

do $$ declare t text; begin
  foreach t in array array['treinos','treino_itens','series_feitas','chamados','fichas','pagamentos','logos'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- treinos: o aluno vê os dele; professor e dono montam.
grant insert (academia_id, aluno_id, nome, montado_por), update (nome, montado_por, ativo) on public.treinos to authenticated;
create policy "ver treinos" on public.treinos for select to authenticated
  using (privado.meu_papel(academia_id) in ('dono', 'professor') or aluno_id = privado.meu_membro(academia_id));
create policy "montar treinos" on public.treinos for insert to authenticated
  with check (privado.meu_papel(academia_id) in ('dono', 'professor')
    and exists (select 1 from public.membros m where m.id = aluno_id and m.papel = 'aluno'));
create policy "alterar treinos" on public.treinos for update to authenticated
  using (privado.meu_papel(academia_id) in ('dono', 'professor')) with check (privado.meu_papel(academia_id) in ('dono', 'professor'));

grant insert (id, academia_id, treino_id, exercicio, ordem, series, reps, carga, descanso, nota),
      update (exercicio, ordem, series, reps, carga, descanso, nota), delete on public.treino_itens to authenticated;
create policy "ver itens" on public.treino_itens for select to authenticated
  using (privado.meu_papel(academia_id) in ('dono', 'professor')
    or exists (select 1 from public.treinos t where t.id = treino_id and t.aluno_id = privado.meu_membro(t.academia_id)));
create policy "montar itens" on public.treino_itens for insert to authenticated
  with check (privado.meu_papel(academia_id) in ('dono', 'professor'));
create policy "alterar itens" on public.treino_itens for update to authenticated
  using (privado.meu_papel(academia_id) in ('dono', 'professor')) with check (privado.meu_papel(academia_id) in ('dono', 'professor'));
create policy "tirar itens" on public.treino_itens for delete to authenticated
  using (privado.meu_papel(academia_id) in ('dono', 'professor'));

-- séries: só o próprio aluno marca, só hoje, e só em exercício do treino dele.
grant insert (academia_id, aluno_id, item_id, treino_id, exercicio, numero, reps, carga),
      update (reps, carga), delete on public.series_feitas to authenticated;
create policy "ver series" on public.series_feitas for select to authenticated
  using (privado.meu_papel(academia_id) in ('dono', 'professor') or aluno_id = privado.meu_membro(academia_id));
create policy "marcar serie" on public.series_feitas for insert to authenticated
  with check (aluno_id = privado.meu_membro(academia_id) and exists (
    select 1 from public.treino_itens i join public.treinos t on t.id = i.treino_id
     where i.id = item_id and i.treino_id = series_feitas.treino_id and i.exercicio = series_feitas.exercicio
       and t.aluno_id = series_feitas.aluno_id and t.ativo));
create policy "corrigir serie" on public.series_feitas for update to authenticated
  using (aluno_id = privado.meu_membro(academia_id) and dia = privado.hoje())
  with check (aluno_id = privado.meu_membro(academia_id));
create policy "desmarcar serie" on public.series_feitas for delete to authenticated
  using (aluno_id = privado.meu_membro(academia_id) and dia = privado.hoje());

-- chamados
grant insert (academia_id, aluno_id, exercicio), update (atendido_em), delete on public.chamados to authenticated;
create policy "ver chamados" on public.chamados for select to authenticated
  using (privado.meu_papel(academia_id) in ('dono', 'professor') or aluno_id = privado.meu_membro(academia_id));
create policy "chamar" on public.chamados for insert to authenticated
  with check (aluno_id = privado.meu_membro(academia_id) and privado.meu_papel(academia_id) = 'aluno');
create policy "atender" on public.chamados for update to authenticated
  using (privado.meu_papel(academia_id) in ('dono', 'professor')) with check (privado.meu_papel(academia_id) in ('dono', 'professor'));
create policy "cancelar chamado" on public.chamados for delete to authenticated
  using (aluno_id = privado.meu_membro(academia_id) and atendido_em is null);

-- fichas e pagamentos: só o dono da academia mexe; o aluno vê os próprios; o professor não vê.
grant insert, update (telefone, valor_centavos, dia_vencimento, inicio) on public.fichas to authenticated;
create policy "ver ficha" on public.fichas for select to authenticated
  using (privado.meu_papel(academia_id) = 'dono' or aluno_id = privado.meu_membro(academia_id));
create policy "criar ficha" on public.fichas for insert to authenticated with check (privado.meu_papel(academia_id) = 'dono');
create policy "alterar ficha" on public.fichas for update to authenticated
  using (privado.meu_papel(academia_id) = 'dono') with check (privado.meu_papel(academia_id) = 'dono');
grant insert (academia_id, aluno_id, referencia, valor_centavos), delete on public.pagamentos to authenticated;
create policy "ver pagamentos" on public.pagamentos for select to authenticated
  using (privado.meu_papel(academia_id) = 'dono' or aluno_id = privado.meu_membro(academia_id));
create policy "anotar pagamento" on public.pagamentos for insert to authenticated with check (privado.meu_papel(academia_id) = 'dono');
create policy "desfazer pagamento" on public.pagamentos for delete to authenticated using (privado.meu_papel(academia_id) = 'dono');

-- logos: só o dono do sistema troca.
grant insert, update on public.logos to authenticated;
create policy "ver logo" on public.logos for select to authenticated using ((select privado.e_dono_sistema()));
create policy "criar logo" on public.logos for insert to authenticated with check ((select privado.e_dono_sistema()));
create policy "trocar logo" on public.logos for update to authenticated
  using ((select privado.e_dono_sistema())) with check ((select privado.e_dono_sistema()));

-- Funções usadas pelo app. "security invoker": valem as regras de quem está logado.
-- Salva o treino inteiro de uma vez: ou grava tudo ou nada.
create function public.salvar_treino(p_academia uuid, p_aluno uuid, p_treino uuid, p_nome text, p_itens jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare v_id uuid := p_treino; v_autor text; v_ids uuid[];
begin
  if jsonb_typeof(p_itens) <> 'array' or jsonb_array_length(p_itens) not between 1 and 30 then
    raise exception 'treino precisa de 1 a 30 exercicios' using errcode = '22023';
  end if;
  select nome into v_autor from public.membros where id = privado.meu_membro(p_academia);
  if v_id is null then
    insert into public.treinos (academia_id, aluno_id, nome, montado_por) values (p_academia, p_aluno, btrim(p_nome), v_autor) returning id into v_id;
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

-- Último dia treinado por aluno.
create function public.ultimos_treinos(p_academia uuid) returns table (aluno_id uuid, dia date)
language sql stable security invoker set search_path = '' as $$
  select s.aluno_id, max(s.dia) from public.series_feitas s where s.academia_id = p_academia group by s.aluno_id;
$$;
-- Maior carga por exercício e dia.
create function public.evolucao(p_aluno uuid) returns table (exercicio text, dia date, carga numeric, series bigint)
language sql stable security invoker set search_path = '' as $$
  select s.exercicio, s.dia, max(s.carga), count(*) from public.series_feitas s
   where s.aluno_id = p_aluno and s.dia > privado.hoje() - 180 group by s.exercicio, s.dia order by s.dia;
$$;
-- Mensalidade de cada aluno ativo com valor definido. A primeira cobrança é o primeiro vencimento depois do início.
create function public.mensalidades(p_academia uuid)
returns table (aluno_id uuid, valor_centavos integer, abertos bigint, vencido_desde date, primeiro_aberto date, pago_no_mes boolean)
language sql stable security invoker set search_path = '' as $$
  select f.aluno_id, f.valor_centavos,
         count(*) filter (where p.id is null and g.vence < privado.hoje()),
         min(g.vence) filter (where p.id is null and g.vence < privado.hoje()),
         min(g.ref) filter (where p.id is null),
         coalesce(bool_or(p.id is not null and g.ref = date_trunc('month', privado.hoje())::date), false)
    from public.fichas f
    join public.membros m on m.id = f.aluno_id and m.ativo
    left join lateral (
      select r::date as ref, r::date + (f.dia_vencimento - 1) as vence
        from generate_series(date_trunc('month', f.inicio::timestamp), date_trunc('month', privado.hoje()::timestamp), interval '1 month') r
       where r::date + (f.dia_vencimento - 1) >= f.inicio
    ) g on true
    left join public.pagamentos p on p.aluno_id = f.aluno_id and p.referencia = g.ref
   where f.academia_id = p_academia and f.valor_centavos > 0
   group by f.aluno_id, f.valor_centavos;
$$;
create function public.recebido_no_mes(p_academia uuid) returns bigint
language sql stable security invoker set search_path = '' as $$
  select coalesce(sum(valor_centavos), 0) from public.pagamentos
   where academia_id = p_academia and pago_em >= date_trunc('month', privado.hoje())::date;
$$;
-- Só números para o dono do sistema: nenhum nome de aluno ou professor.
create function public.resumo_academias() returns table (academia_id uuid, alunos bigint, professores bigint)
language sql stable security definer set search_path = '' as $$
  select m.academia_id, count(*) filter (where m.papel = 'aluno'), count(*) filter (where m.papel = 'professor')
    from public.membros m where m.ativo and privado.e_dono_sistema() group by m.academia_id;
$$;
-- O que a tela de entrada mostra antes do login: só nome, logo e cores.
create function public.marca_publica(p_slug text)
returns table (nome text, slug text, logo_url text, cor_fundo text, cor_painel text, cor_texto text, cor_destaque text, fonte text, cantos smallint)
language sql stable security definer set search_path = '' as $$
  select a.nome, a.slug, a.logo_url, a.cor_fundo, a.cor_painel, a.cor_texto, a.cor_destaque, a.fonte, a.cantos
    from public.academias a where a.slug = p_slug;
$$;
create function public.logo_publica(p_slug text) returns text
language sql stable security definer set search_path = '' as $$
  select l.png from public.logos l join public.academias a on a.id = l.academia_id where a.slug = p_slug;
$$;

revoke all on all functions in schema public from public, anon;
revoke all on all functions in schema privado from public, anon;
grant execute on all functions in schema privado to authenticated, service_role;
grant execute on all functions in schema public to authenticated, service_role;
grant execute on function public.marca_publica(text), public.logo_publica(text) to anon;
