import { headers } from "next/headers";

/** Endereço público do app. No ar usa sempre o domínio principal do projeto, porque os outros endereços da Vercel pedem login dela. */
export async function site() {
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}
/** Link que a academia entrega para os alunos instalarem o app. */
export const linkDoApp = async (slug: string) => `${await site()}/baixar/${slug}`;
/** Link para o personal, o professor e o dono instalarem o app da equipe. */
export const linkDaEquipe = async (slug: string) => `${await site()}/baixar/${slug}/equipe`;
