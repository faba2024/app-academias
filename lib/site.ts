import { headers } from "next/headers";
import { eNativo } from "./nativo";

/** Endereço público do app. No ar usa sempre o domínio principal do projeto, porque os outros endereços da Vercel pedem login dela. */
export async function site() {
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}
/** Link para instalar o app. Aluno, professor e dono usam o mesmo app: o login decide o que aparece. */
export const linkDoApp = async () => `${await site()}/baixar`;
/** Link que o dono manda para o professor criar a conta. Sem o código, não cria. */
export const linkDaEquipe = async (codigo: string) => `${await site()}/cadastro/equipe?c=${codigo}`;
/** A pessoa está usando o app da App Store, e não o navegador. */
export const noAppDaLoja = async () => eNativo((await headers()).get("user-agent"));
