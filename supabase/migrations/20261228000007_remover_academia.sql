-- Remover tira a academia da lista e o acesso de todos. Os dados ficam guardados e dá para trazer de volta.
-- As regras do banco já exigem situacao = 'ativa', então a academia removida perde tudo sozinha.
alter type public.situacao_academia add value 'removida';
-- Compara como texto porque o valor novo só vale depois que esta migração termina.
create or replace function public.marca_publica(p_slug text)
returns table (nome text, slug text, logo_url text, cor_fundo text, cor_painel text, cor_texto text, cor_destaque text, fonte text, cantos smallint)
language sql stable security definer set search_path = '' as $$
  select a.nome, a.slug, a.logo_url, a.cor_fundo, a.cor_painel, a.cor_texto, a.cor_destaque, a.fonte, a.cantos
    from public.academias a where a.slug = p_slug and a.situacao::text <> 'removida';
$$;
