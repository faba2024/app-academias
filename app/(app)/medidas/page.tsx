import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { acesso, medidasDo, nascimentoDo, preferenciasDo } from "@/lib/dados";
import { diaMes, idade, quilos } from "@/lib/formato";
import { Moldura } from "@/app/moldura";
import { BotaoAcao, Formulario } from "@/app/pecas";
import { apagarMedidas, pularMedidas, salvarMedida } from "../acoes";
import { AbasEvolucao } from "../evolucao/abas";
import { Linha } from "../linha";

export const metadata: Metadata = { title: "Meu peso" };
export default async function Medidas({ searchParams }: { searchParams: Promise<{ inicio?: string | string[] }> }) {
  const { papel, membro } = await acesso("aluno"), inicio = (await searchParams).inicio === "1";
  const [medidas, nascimento, pref] = await Promise.all([medidasDo(membro), nascimentoDo(membro), preferenciasDo(membro)]), menor = nascimento !== null && idade(nascimento) < 18;
  if (inicio && (menor || medidas.length || pref.medidas_adiadas)) redirect("/");
  const ultima = medidas.at(-1), antes = medidas.at(-2), altura = medidas.findLast((m) => m.altura)?.altura;
  if (menor) return <Moldura papel={papel} titulo="Evolução" faixa={<AbasEvolucao em="/medidas" />}><p>Esta parte é só para maiores de 18 anos. Seu treino, suas cargas e suas conquistas continuam na aba Treino.</p></Moldura>;
  return (
    <Moldura papel={papel} titulo={inicio ? "Quer anotar seu peso e altura?" : "Evolução"} faixa={inicio ? undefined : <AbasEvolucao em="/medidas" />}>
      <p>{inicio ? "Ajuda a acompanhar sua evolução junto com as cargas do treino. É opcional, e dá para fazer depois." : "Anote quando quiser. O app lembra você uma vez por mês."} Só você vê: nem o professor nem a academia têm acesso.</p>
      {medidas.length > 1 && <Linha nome="Peso" pontos={medidas.map((m) => ({ dia: m.dia, carga: m.peso }))} />}
      {ultima && <p>Último peso: <b>{quilos(ultima.peso)}</b>, em {diaMes(ultima.dia)}.{altura ? ` Altura: ${(altura / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })} m.` : ""}{antes ? ` Antes, em ${diaMes(antes.dia)}: ${quilos(antes.peso)}.` : ""}</p>}
      <Formulario acao={salvarMedida.bind(null, inicio)} botao={ultima ? "Anotar peso de hoje" : "Salvar"}>
        <div className="lado">
          <label className="campo">Peso em kg<input name="peso" inputMode="decimal" autoComplete="off" required placeholder="72,5" /></label>
          <label className="campo">Altura em cm<input name="altura" inputMode="numeric" autoComplete="off" placeholder="175" defaultValue={altura ?? ""} /></label>
        </div>
        {!ultima && <label className="aceite"><input type="checkbox" name="aceite" required /><span>Tenho 18 anos ou mais e autorizo o app a guardar meu peso e minha altura. Posso apagar quando quiser.</span></label>}
      </Formulario>
      {inicio && <BotaoAcao acao={pularMedidas} nome="Agora não" />}
      {ultima && <BotaoAcao acao={apagarMedidas} nome="Apagar meu peso e altura" confirma="Apaga todas as anotações, sem volta." />}
    </Moldura>
  );
}
