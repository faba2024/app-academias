// O app da App Store se apresenta com este nome (capacitor.config.json). Serve só para mudar a tela, nunca para dar permissão.
export const MARCA_NATIVA = "AcademiaImperioNativo";
export const eNativo = (agente: string | null | undefined) => Boolean(agente?.includes(MARCA_NATIVA));
