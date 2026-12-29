/** Para onde voltar depois do login. Só aceita telas deste app, para ninguém usar o login para levar a outro site. */
export const destinoSeguro = (v: unknown) =>
  typeof v === "string" && /^\/[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(v) && !v.startsWith("/entrar") ? v : null;
