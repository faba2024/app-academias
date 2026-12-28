/** Para onde voltar depois do login. Só aceita telas de academia deste app, para ninguém usar o login para levar a outro site. */
export const destinoSeguro = (v: unknown) =>
  typeof v === "string" && /^\/a\/[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(v) ? v : null;
