import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { acesso, medidasDo, nascimentoDo, preferenciasDo } from "@/lib/dados";
import { diaMes, idade, quilos } from "@/lib/formato";
import { Moldura } from "@/app/moldura";
import { BotaoAcao, Formulario } from "@/app/pecas";
import { apagarMedidas, pularMedidas, salvarMedida } from "../acoes";
import { Linha } from "../linha";

export const metadata: Metadata = { title: "Peso e altura" };
export default async function Medidas({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ inicio?: string | string[] }> }) {
  const { academia, papel, membro } = await acesso((await params).slug, "aluno"), base = `/a/${academia.slug}`, inicio = (await searchParams).inicio === "1";
  const [medidas, nascimento, pref] = await Promise.all([medidasDo(membro), nascimentoDo(membro), preferenciasDo(membro)]), menor = nascimento !== null && idade(nascimento) < 18;
  if (inicio && (menor || medidas.length || pref.medidas_adiadas)) redirect(base);
  const ultima = medidas.at(-1), antes = medidas.at(-2), altura = medidas.findLast((m) => m.altura)?.altura;
  if (menor) return <Moldura academia={academia} papel={papel}><div className="abre"><h1>Peso e altura</h1><p className="suave">Esta parte é só para maiores de 18 anos. Seu treino, suas cargas e suas conquistas continuam em Evolução.</p></div><Link className="botao" href={`${base}/evolucao`}>Ver evolução</Link></Moldura>;
  return (
    <Moldura academia={academia} papel={papel}>
      {!inicio && <Link className="voltar" href={`${base}/evolucao`}>Evolução</Link>}
      <div className="abre"><h1>{inicio ? "Quer anotar seu peso e altura?" : "Peso e altura"}</h1>
        <p className="suave">{inicio ? "Ajuda a acompanhar sua evolução junto com as cargas do treino. É opcional, e dá para fazer depois." : "Anote quando quiser. O app lembra você uma vez por mês."} Só você vê: nem o professor nem a academia têm acesso.</p></div>
      {medidas.length > 1 && <Linha nome="Peso" pontos={medidas.map((m) => ({ dia: m.dia, carga: m.peso }))} />}
      {ultima && <p>Último peso: <b>{quilos(ultima.peso)}</b>, em {diaMes(ultima.dia)}.{altura ? ` Altura: ${(altura / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })} m.` : ""}{antes ? ` Antes, em ${diaMes(antes.dia)}: ${quilos(antes.peso)}.` : ""}</p>}
      <Formulario acao={salvarMedida.bind(null, academia.slug, inicio)} botao={ultima ? "Anotar peso de hoje" : "Salvar"}>
        <div className="lado">
          <label className="campo">Peso em kg<input name="peso" inputMode="decimal" autoComplete="off" required placeholder="72,5" /></label>
          <label className="campo">Altura em cm<input name="altura" inputMode="numeric" autoComplete="off" placeholder="175" defaultValue={altura ?? ""} /></label>
        </div>
        {!ultima && <label className="aceite"><input type="checkbox" name="aceite" required /><span>Tenho 18 anos ou mais e autorizo o app a guardar meu peso e minha altura. Posso apagar quando quiser.</span></label>}
      </Formulario>
      {inicio && <BotaoAcao acao={pularMedidas.bind(null, academia.slug)} nome="Agora não" />}
      {ultima && <BotaoAcao acao={apagarMedidas.bind(null, academia.slug)} nome="Apagar meu peso e altura" confirma="Apaga todas as anotações, sem volta." />}
    </Moldura>
  );
}
