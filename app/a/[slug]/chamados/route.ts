import { acesso, certo, membrosDa } from "@/lib/dados";
import { EXERCICIOS } from "@/lib/exercicios";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { academia, papel, membro, sb } = await acesso((await params).slug);
  const cabecalho = { headers: { "Cache-Control": "no-store" } };
  const abertos = certo(await sb.from("chamados").select("id,aluno_id,exercicio,criado_em").eq("academia_id", academia.id).is("atendido_em", null).order("criado_em")) as { id: string; aluno_id: string; exercicio: string | null; criado_em: string }[];
  if (papel === "aluno") return Response.json({ aberto: abertos.some((c) => c.aluno_id === membro) }, cabecalho);
  const nomes = abertos.length ? new Map((await membrosDa(academia.id)).map((m) => [m.id, m.nome])) : new Map();
  return Response.json({
    abertos: abertos.map((c) => ({
      id: c.id, nome: nomes.get(c.aluno_id) ?? "Aluno", minutos: Math.floor((Date.now() - Date.parse(c.criado_em)) / 6e4),
      exercicio: EXERCICIOS.find((e) => e.id === c.exercicio)?.nome ?? null,
    })),
  }, cabecalho);
}
