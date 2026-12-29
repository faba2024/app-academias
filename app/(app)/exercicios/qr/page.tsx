import type { Metadata } from "next";
import QR from "qrcode";
import { acesso } from "@/lib/dados";
import { EXERCICIOS } from "@/lib/exercicios";
import { site } from "@/lib/site";
import { Moldura } from "@/app/moldura";
import { Imprimir } from "./imprimir";

export const metadata: Metadata = { title: "QR Codes" };
export default async function QrCodes() {
  const { academia, papel } = await acesso("professor", "dono");
  const raiz = await site();
  const lista = await Promise.all(EXERCICIOS.map(async (e) => ({ ...e, svg: await QR.toString(`${raiz}/exercicios/${e.id}`, { type: "svg", margin: 0, errorCorrectionLevel: "M" }) })));
  return (
    <Moldura papel={papel} largo volta={["/exercicios", "Todos os exercícios"]} titulo="QR Codes dos aparelhos" texto="Marque os aparelhos que a academia tem, imprima e cole em cada um. O aluno aponta a câmera e o 4D abre.">
      <Imprimir academia={academia.nome} lista={lista.map(({ id, nome, aparelho, svg }) => ({ id, nome, aparelho, svg }))} />
    </Moldura>
  );
}
