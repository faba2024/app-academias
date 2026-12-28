import { headers } from "next/headers";
import { redirect } from "next/navigation";

const noAr = process.env.VERCEL_ENV === "production";
/** Endereço público do app. No ar usa sempre o domínio principal do projeto, porque os outros endereços da Vercel pedem login dela. */
export async function site() {
  if (noAr && process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}
// Cada app instalável mora em um endereço próprio. No mesmo endereço, o Android trata o segundo app como parte do que já está
// instalado e não deixa instalar, e os três dividiriam o mesmo login. Os domínios estão no projeto da Vercel.
const PAINEL = "https://app-academias-painel.vercel.app", EQUIPE = "https://app-academias-equipe.vercel.app";

/** Link que a academia entrega para os alunos instalarem o app. */
export const linkDoApp = async (slug: string) => `${await site()}/baixar/${slug}`;
/** Link para o personal, o professor e o dono instalarem o app da equipe. Com o convite, a página também deixa criar o login. */
export const linkDaEquipe = async (slug: string, convite?: string) => `${noAr ? EQUIPE : await site()}/baixar/${slug}/equipe${convite ? `?c=${encodeURIComponent(convite)}` : ""}`;
/** Link para o dono do sistema instalar o app dele. */
export const linkDoPainel = async () => `${noAr ? PAINEL : await site()}/painel`;

const host = async () => (await headers()).get("host");
/** Leva para o endereço certo quem abriu a página de instalar em outro. */
export async function noEndereco(link: string) {
  if (noAr && new URL(link).host !== (await host())) redirect(link);
}
export const noAppDaEquipe = async () => noAr && new URL(EQUIPE).host === (await host());
export const noPainel = async () => !noAr || new URL(PAINEL).host === (await host());
