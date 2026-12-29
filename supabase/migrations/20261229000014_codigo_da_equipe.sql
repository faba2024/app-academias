-- O código da equipe fica curto, para o professor poder digitar na tela Criar conta. 8 caracteres de 32 (sem I, O, 0 e 1) dão mais de 1 trilhão de combinações.
alter table public.convites drop constraint convites_codigo_check;
create or replace function privado.novo_codigo() returns text language sql volatile set search_path = '' as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', get_byte(u.b, i) % 32 + 1, 1), '' order by i)
    from (select uuid_send(gen_random_uuid()) as b) u cross join unnest(array[0, 1, 2, 3, 4, 5, 9, 10]) as i;
$$;
update public.convites set codigo = privado.novo_codigo(), mudou_em = now();
alter table public.convites add constraint convites_codigo_check check (codigo ~ '^[A-HJ-NP-Z2-9]{8}$');
