"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { certo, marcaDe, type Marca } from "@/lib/dados";
import { limpa } from "@/lib/formato";
import { COOKIE_ACADEMIA } from "@/lib/nativo";
import { supabase } from "@/lib/supabase";

/** Aberto ao público: só devolve nome, logo e cores, que já são públicos. */
export async function procurar(texto: string): Promise<Marca[]> {
  const t = limpa(String(texto)).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40).replace(/-$/, "");
  return t.length < 2 ? [] : (certo(await (await supabase()).rpc("buscar_academias", { p_texto: t })) as Marca[]);
}
export async function escolher(slug: string) {
  if (!/^[a-z0-9-]{1,40}$/.test(slug) || !(await marcaDe(slug))) redirect("/app?trocar=1");
  (await cookies()).set(COOKIE_ACADEMIA, slug, { httpOnly: true, sameSite: "lax", secure: process.env.VERCEL === "1", path: "/", maxAge: 31536000 });
  redirect(`/entrar?volta=${encodeURIComponent(`/a/${slug}`)}`);
}
