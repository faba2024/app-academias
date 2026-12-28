import { acesso, UUID } from "@/lib/dados";
import { hoje } from "@/lib/formato";

// Marca, corrige ou desmarca uma série. É rota, e não ação, porque ações saem uma por vez
// e as que estão na fila se perdem quando o aluno fecha o app.
type Serie = { item: string; treino: string; exercicio: string; numero: number; reps: number | null; carga: number | null; feita: boolean };
const resposta = (status: number) => new Response(null, { status });

export async function POST(pedido: Request, { params }: { params: Promise<{ slug: string }> }) {
  // Só o próprio app grava: outro site não pode usar o login do aluno.
  const origem = pedido.headers.get("origin");
  if (!origem || !URL.canParse(origem) || new URL(origem).host !== pedido.headers.get("host")) return resposta(403);
  const { academia, membro, sb } = await acesso((await params).slug, "aluno");
  const s = (await pedido.json().catch(() => null)) as Serie | null;
  if (!s || !UUID.test(s.item) || !UUID.test(s.treino)) return resposta(400);
  const falha = (onde: string, e: { code?: string; message: string }) => { console.error(`Falha em ${onde}:`, e.code, e.message); return resposta(500); };

  const desta = { item_id: s.item, dia: hoje(), numero: s.numero, aluno_id: membro };
  if (!s.feita) {
    const { error } = await sb.from("series_feitas").delete().match(desta);
    return error ? falha("desmarcar série", error) : resposta(204);
  }
  const valores = { reps: s.reps, carga: s.carga };
  const antes = await sb.from("series_feitas").update(valores).match(desta).select("id");
  if (antes.error) return falha("corrigir série", antes.error);
  if (antes.data.length) return resposta(204);
  const { error } = await sb.from("series_feitas").insert({ academia_id: academia.id, aluno_id: membro, item_id: s.item, treino_id: s.treino, exercicio: s.exercicio, numero: s.numero, ...valores });
  return error && error.code !== "23505" ? falha("marcar série", error) : resposta(204);
}
