import type { Metadata } from "next";
import { acesso, aguaDo, preferenciasDo } from "@/lib/dados";
import { diaMes, hoje } from "@/lib/formato";
import { soma } from "@/lib/treinos";
import { Moldura } from "@/app/moldura";
import { Barras } from "../evolucao/barras";
import { Agua, MetaAgua } from "./agua";

export const metadata: Metadata = { title: "Água" };
export default async function PaginaAgua() {
  const { papel, membro } = await acesso("aluno"), dia = hoje();
  const [agua, pref] = await Promise.all([aguaDo(membro), preferenciasDo(membro)]);
  const dias = Array.from({ length: 7 }, (_, i) => soma(dia, i - 6)).map((d) => { const valor = agua.get(d) ?? 0; return { rotulo: diaMes(d), quando: d === dia ? "hoje" : `em ${diaMes(d)}`, valor, texto: `${(valor / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} L` }; });
  return (
    <Moldura papel={papel} titulo="Água de hoje">
      <Agua ml={agua.get(dia) ?? 0} meta={pref.agua_meta} inteira />
      {dias.some((d) => d.valor > 0) && <section><h2>Últimos 7 dias</h2><Barras dados={dias} /></section>}
      <section><h2>Sua meta por dia</h2><MetaAgua atual={pref.agua_meta} /><p className="suave nota">Quem escolhe a meta é você. A quantidade certa varia de pessoa para pessoa: na dúvida, pergunte a um médico ou nutricionista. Só você vê esta parte.</p></section>
    </Moldura>
  );
}
