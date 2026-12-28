export const configurado = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);

export function ambiente() {
  const url = process.env.SUPABASE_URL, chave = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !chave) throw new Error("Falta preencher SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY no arquivo .env.local.");
  return { url, chave };
}

// O navegador nunca fala direto com o Supabase, então o JavaScript da página não precisa ler o login.
// Na Vercel o cookie só anda em HTTPS; no teste pelo Wi-Fi de casa (HTTP) isso impediria o login.
export const opcoesCookie = { httpOnly: true, sameSite: "lax" as const, path: "/", secure: process.env.VERCEL === "1" };
