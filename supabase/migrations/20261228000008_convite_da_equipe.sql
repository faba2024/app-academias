-- Link de cadastro da equipe: quem tem o código vira professor na hora, sem aprovação.
-- O código separa esse link do link dos alunos. Sem ele, qualquer aluno poderia virar professor e ver os dados dos colegas.
create table public.convites (
  academia_id uuid primary key references public.academias (id) on delete cascade,
  codigo text not null check (codigo ~ '^[0-9a-f]{20}$'),
  mudou_em timestamptz not null default now()
);
create function privado.novo_codigo() returns text language sql volatile set search_path = '' as $$
  select substr(md5(gen_random_uuid()::text || gen_random_uuid()::text), 1, 20);
$$;
create function privado.criar_convite() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.convites (academia_id, codigo) values (new.id, privado.novo_codigo());
  return new;
end $$;
create trigger criar_convite after insert on public.academias for each row execute function privado.criar_convite();
insert into public.convites (academia_id, codigo) select id, privado.novo_codigo() from public.academias;

alter table public.convites enable row level security;
revoke all on public.convites from anon, authenticated;
grant select on public.convites to authenticated;
grant all on public.convites to service_role;
create policy "ver convite" on public.convites for select to authenticated
  using ((select privado.e_dono_sistema()) or privado.meu_papel(academia_id) = 'dono');

-- Troca o código: o link antigo para de valer. Quem já se cadastrou continua entrando.
create function public.trocar_convite(p_academia uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(privado.meu_papel(p_academia) <> 'dono', true) and not privado.e_dono_sistema() then
    raise exception 'sem permissao' using errcode = '42501';
  end if;
  update public.convites set codigo = privado.novo_codigo(), mudou_em = now() where academia_id = p_academia;
end $$;
revoke all on function privado.novo_codigo(), privado.criar_convite() from public, anon, authenticated;
revoke all on function public.trocar_convite(uuid) from public, anon;
grant execute on function public.trocar_convite(uuid) to authenticated, service_role;
