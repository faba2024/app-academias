import type { Pedido } from "@/lib/dados";
import { diaMes, idade } from "@/lib/formato";
import { Iniciais } from "@/app/foto";
import { BotaoAcao } from "@/app/pecas";
import { responderCadastro } from "./acoes";

/** Alunos que fizeram o cadastro pelo link e esperam a academia liberar. */
export function Pedidos({ pedidos, slug }: { pedidos: Pedido[]; slug: string }) {
  if (!pedidos.length) return null;
  return (
    <section className="painel">
      <div className="titulo"><h2>Pedidos de cadastro</h2><b className="selo">{pedidos.length}</b></div>
      <ul className="lista pedidos">{pedidos.map((p) => (
        <li key={p.aluno_id}>
          <div className="gente-topo"><Iniciais nome={p.nome} /><span><b>{p.nome}</b><small className="suave">{idade(p.nascimento)} anos, nasceu em {diaMes(p.nascimento)}/{p.nascimento.slice(0, 4)}</small></span></div>
          <div className="fila"><BotaoAcao cheio acao={responderCadastro.bind(null, slug, p.aluno_id, true)} nome="Liberar" /><BotaoAcao acao={responderCadastro.bind(null, slug, p.aluno_id, false)} nome="Recusar" confirma="Apagar este pedido?" /></div>
        </li>
      ))}</ul>
    </section>
  );
}
