-- Cadastro feito pelo próprio aluno e medidas opcionais. Só acrescenta: nada do que já existe é apagado.
-- Quem se cadastra entra como membro inativo e não enxerga nada até a academia liberar.
create table public.cadastros (
  aluno_id uuid primary key,
  academia_id uuid not null,
  nascimento date not null check (nascimento >= date '1900-01-01'),
  criado_em timestamptz not null default now(),
  liberado_em timestamptz,
  foreign key (aluno_id, academia_id) references public.membros (id, academia_id) on delete cascade
);
create index cadastros_espera_idx on public.cadastros (academia_id, criado_em) where liberado_em is null;

-- Peso e altura são dados de saúde: opcionais, só de maior de idade, e só o próprio aluno lê.
create table public.medidas (
  id uuid primary key default gen_random_uuid(),
  academia_id uuid not null,
  aluno_id uuid not null,
  dia date not null default privado.hoje(),
  peso numeric(4,1) not null check (peso between 25 and 350),
  altura smallint check (altura between 100 and 230),
  unique (aluno_id, dia),
  foreign key (aluno_id, academia_id) references public.membros (id, academia_id) on delete restrict
);
create index medidas_academia_idx on public.medidas (academia_id);
-- O app pergunta o peso uma vez por mês. "Agora não" adia por mais um mês a partir deste dia.
alter table public.preferencias add column medidas_adiadas date;
grant update (medidas_adiadas) on public.preferencias to authenticated;

create function privado.menor_de_idade(p_aluno uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.cadastros c where c.aluno_id = p_aluno and c.nascimento > (privado.hoje() - interval '18 years')::date);
$$;
revoke all on function privado.menor_de_idade(uuid) from public, anon;
grant execute on function privado.menor_de_idade(uuid) to authenticated, service_role;

alter table public.cadastros enable row level security;
alter table public.medidas enable row level security;
revoke all on public.cadastros, public.medidas from anon, authenticated;
grant select on public.cadastros, public.medidas to authenticated;
grant all on public.cadastros, public.medidas to service_role;
create policy "ver cadastros" on public.cadastros for select to authenticated
  using (privado.meu_papel(academia_id) in ('dono', 'professor') or aluno_id = privado.meu_membro(academia_id));

grant insert (academia_id, aluno_id, peso, altura), update (peso, altura), delete on public.medidas to authenticated;
create policy "ver medidas" on public.medidas for select to authenticated using (aluno_id = privado.meu_membro(academia_id));
create policy "anotar medidas" on public.medidas for insert to authenticated
  with check (aluno_id = privado.meu_membro(academia_id) and privado.meu_papel(academia_id) = 'aluno' and not privado.menor_de_idade(aluno_id));
create policy "corrigir medidas" on public.medidas for update to authenticated
  using (aluno_id = privado.meu_membro(academia_id)) with check (aluno_id = privado.meu_membro(academia_id));
create policy "apagar medidas" on public.medidas for delete to authenticated using (aluno_id = privado.meu_membro(academia_id));

-- Dono ou professor aceita ou recusa um pedido. Recusar apaga o pedido, que ainda não tem histórico, e devolve a conta para o servidor apagar o login.
create function public.responder_cadastro(p_aluno uuid, p_aceita boolean) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_academia uuid; v_usuario uuid;
begin
  select m.academia_id, m.usuario_id into v_academia, v_usuario
    from public.cadastros c join public.membros m on m.id = c.aluno_id
   where c.aluno_id = p_aluno and c.liberado_em is null and not m.ativo and m.papel = 'aluno' for update;
  if v_academia is null or coalesce(privado.meu_papel(v_academia) not in ('dono', 'professor'), true) then
    raise exception 'pedido nao encontrado' using errcode = '42501';
  end if;
  if p_aceita then
    update public.cadastros set liberado_em = now() where aluno_id = p_aluno;
    update public.membros set ativo = true where id = p_aluno;
  else
    delete from public.membros where id = p_aluno;
  end if;
  return v_usuario;
end $$;
-- Academias em que a pessoa logada ainda espera a liberação. Só nome e endereço.
create function public.minha_espera() returns table (slug text, nome text)
language sql stable security definer set search_path = '' as $$
  select a.slug, a.nome from public.membros m join public.cadastros c on c.aluno_id = m.id join public.academias a on a.id = m.academia_id
   where m.usuario_id = (select auth.uid()) and not m.ativo and c.liberado_em is null;
$$;
revoke all on function public.responder_cadastro(uuid, boolean), public.minha_espera() from public, anon;
grant execute on function public.responder_cadastro(uuid, boolean), public.minha_espera() to authenticated, service_role;
