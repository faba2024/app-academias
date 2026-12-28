// O app da App Store se apresenta com este nome (capacitor.config.json). Serve só para mudar a tela, nunca para dar permissão.
export const MARCA_NATIVA = "AppAcademiasNativo";
export const eNativo = (agente: string | null | undefined) => Boolean(agente?.includes(MARCA_NATIVA));
/** Guarda a última academia escolhida no app da loja. */
export const COOKIE_ACADEMIA = "academia";
