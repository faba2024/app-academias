import type { Metadata } from "next";
import Link from "next/link";
import QR from "qrcode";
import { acesso } from "@/lib/dados";
import { EXERCICIOS } from "@/lib/exercicios";
import { site } from "@/lib/site";
import { Moldura } from "@/app/moldura";
import { Imprimir } from "./imprimir";

export const metadata: Metadata = { title: "QR Codes" };
export default async function QrCodes({ params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel } = await acesso((await params).slug, "professor", "dono");
  const base = `/a/${academia.slug}/exercicios`, raiz = await site();
  const lista = await Promise.all(EXERCICIOS.map(async (e) => ({ ...e, svg: await QR.toString(`${raiz}${base}/${e.id}`, { type: "svg", margin: 0, errorCorrectionLevel: "M" }) })));
  return (
    <Moldura academia={academia} papel={papel} largo>
      <Link className="voltar" href={base}>Todos os exercícios</Link>
      <div className="abre-lado some-no-papel"><div className="abre"><h1>QR Codes</h1><p className="suave">Marque os aparelhos que a academia tem, imprima e cole em cada um. O aluno aponta a câmera e o 4D abre.</p></div></div>
      <Imprimir academia={academia.nome} lista={lista.map(({ id, nome, aparelho, svg }) => ({ id, nome, aparelho, svg }))} />
    </Moldura>
  );
}
