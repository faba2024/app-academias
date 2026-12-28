-- Números do início do dono e do professor. Só acrescenta: nada do que já existe é apagado.
-- As contas são feitas no banco para a tela não baixar série por série. "security invoker": valem as regras de quem está logado.
create index series_academia_dia_idx on public.series_feitas (academia_id, dia desc);

-- Quantos alunos treinaram em cada dia das últimas 8 semanas.
create function public.movimento(p_academia uuid) returns table (dia date, alunos bigint)
language sql stable security invoker set search_path = '' as $$
  select s.dia, count(distinct s.aluno_id) from public.series_feitas s
   where s.academia_id = p_academia and s.dia > privado.hoje() - 56 group by s.dia order by s.dia;
$$;
-- Quem marcou série hoje, em qual treino e quanto falta.
create function public.treinos_de_hoje(p_academia uuid)
returns table (aluno_id uuid, treino text, feitas bigint, total bigint, ultima timestamptz)
language sql stable security invoker set search_path = '' as $$
  select s.aluno_id, max(t.nome), count(*),
         (select sum(i.series) from public.treino_itens i where i.treino_id = s.treino_id), max(s.feita_em)
    from public.series_feitas s left join public.treinos t on t.id = s.treino_id
   where s.academia_id = p_academia and s.dia = privado.hoje()
   group by s.aluno_id, s.treino_id order by max(s.feita_em) desc;
$$;
-- Recebido em cada um dos últimos 6 meses. Só o dono lê pagamentos; para os outros vem tudo zero.
create function public.recebido_por_mes(p_academia uuid) returns table (mes date, total bigint)
language sql stable security invoker set search_path = '' as $$
  select m::date, coalesce(sum(p.valor_centavos), 0)
    from generate_series(date_trunc('month', privado.hoje()::timestamp) - interval '5 months', date_trunc('month', privado.hoje()::timestamp), interval '1 month') m
    left join public.pagamentos p on p.academia_id = p_academia and p.pago_em >= m::date and p.pago_em < (m + interval '1 month')::date
   group by m order by m;
$$;
revoke all on function public.movimento(uuid), public.treinos_de_hoje(uuid), public.recebido_por_mes(uuid) from public, anon;
grant execute on function public.movimento(uuid), public.treinos_de_hoje(uuid), public.recebido_por_mes(uuid) to authenticated, service_role;
