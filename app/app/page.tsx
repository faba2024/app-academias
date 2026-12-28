import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { marcaDe } from "@/lib/dados";
import { COOKIE_ACADEMIA } from "@/lib/nativo";
import { supabase } from "@/lib/supabase";
import { Simbolo } from "../marca-sistema";
import { Procura } from "./procura";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Treino 4D" };

/** Primeira tela do app da App Store. Quem já entrou vai direto para a academia; quem já escolheu, para a entrada dela. */
export default async function App({ searchParams }: { searchParams: Promise<{ trocar?: string }> }) {
  if ((await (await supabase()).auth.getClaims()).data?.claims) redirect("/");
  const slug = (await cookies()).get(COOKIE_ACADEMIA)?.value;
  if (!(await searchParams).trocar && slug && /^[a-z0-9-]{1,40}$/.test(slug) && (await marcaDe(slug))) redirect(`/entrar?volta=${encodeURIComponent(`/a/${slug}`)}`);
  return (
    <div className="tela porta curta">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="porta-foto"><img src="/fotos/capa-entrada.webp" alt="" width={960} height={1200} /></div>
      <main className="porta-lado">
        <div className="abre"><p className="nome-app"><span><Simbolo tam={40} /></span>Treino 4D</p><h1>Qual é a sua academia?</h1><p className="suave">Escreva o nome e toque nela. Você só escolhe uma vez.</p></div>
        <Procura />
        <p className="suave nota"><Link href="/privacidade">Privacidade</Link> e <Link href="/ajuda">ajuda</Link></p>
      </main>
    </div>
  );
}
