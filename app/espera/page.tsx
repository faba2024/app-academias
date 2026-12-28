import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eu, marcaDe, minhaEspera } from "@/lib/dados";
import { sair } from "../acoes";
import { tema } from "../tema";
import { Conferir } from "./conferir";

export const metadata: Metadata = { title: "Cadastro enviado" };
export default async function Espera() {
  const { vinculos } = await eu(), [espera] = await minhaEspera();
  // Já liberado: vai direto para as perguntas opcionais, que só aparecem se ainda não foram respondidas.
  if (!espera) redirect(vinculos.length === 1 && vinculos[0].papel === "aluno" ? `/a/${vinculos[0].academias.slug}/medidas?inicio=1` : "/");
  const m = await marcaDe(espera.slug);
  return (
    <div className="tela porta curta" style={m ? tema(m) : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="porta-foto"><img src="/fotos/capa-entrada.webp" alt="" width={960} height={1200} /></div>
      <main className="porta-lado">
        <div className="abre">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {m?.logo_url && <img className="porta-logo" src={m.logo_url} alt="" />}
          <h1>Cadastro enviado</h1><p>Avise na recepção ou fale com o professor da {espera.nome}. Eles liberam seu acesso com um toque.</p>
        </div>
        <Conferir />
        <form action={sair}><input type="hidden" name="slug" value={espera.slug} /><button className="botao simples">Sair</button></form>
      </main>
    </div>
  );
}
