import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { ambiente, opcoesCookie } from "./ambiente";

// Usa a chave pública e o login da pessoa: toda consulta passa pelas regras (RLS) do banco.
export async function supabase() {
  const { url, chave } = ambiente();
  const pote = await cookies();
  return createServerClient(url, chave, {
    cookieOptions: opcoesCookie,
    cookies: {
      getAll: () => pote.getAll(),
      setAll: (lista) => {
        try {
          for (const { name, value, options } of lista) pote.set(name, value, options);
        } catch {
          // Páginas não podem gravar cookies; quem renova o login é o proxy.ts.
        }
      },
    },
  });
}
