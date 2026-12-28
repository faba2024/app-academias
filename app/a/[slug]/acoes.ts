"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { acesso, preferenciasDo, UUID } from "@/lib/dados";
import { admin, criarLogin, renovarSenha } from "@/lib/admin";
import { hoje, numero } from "@/lib/formato";
import { linkDaEquipe, linkDoApp } from "@/lib/site";
import { EXERCICIOS } from "@/lib/exercicios";
import type { Retorno } from "@/app/pecas";

// Toda ação confere o papel aqui e de novo no banco (RLS).
const TENTE = "Não foi possível salvar. Confira a internet e tente de novo.";
const falha = (onde: string, e: { code?: string; message: string }) => { console.error(`Falha em ${onde}:`, e.code, e.message); return { erro: TENTE }; };
const atualiza = (slug: string) => revalidatePath(`/a/${slug}`, "layout");
const texto = (d: FormData, k: string) => String(d.get(k) ?? "").trim();

/* ---------- aluno ---------- */
export async function prefere(slug: string, mudanca: { meta_semanal?: number; favoritos?: string[]; medidas_adiadas?: string; agenda?: string[]; agua_meta?: number; no_ranking?: boolean }): Promise<Retorno> {
  const { academia, membro, sb } = await acesso(slug, "aluno");
  const antes = await sb.from("preferencias").update(mudanca).eq("aluno_id", membro).select("aluno_id");
  if (antes.error) return falha("mudar preferências", antes.error);
  if (!antes.data.length) {
    const { error } = await sb.from("preferencias").insert({ aluno_id: membro, academia_id: academia.id, ...mudanca });
    if (error) return falha("criar preferências", error);
  }
  atualiza(slug);
  return { ok: "Salvo" };
}
export async function mudarMeta(slug: string, meta: number): Promise<Retorno> {
  return Number.isInteger(meta) && meta >= 1 && meta <= 7 ? prefere(slug, { meta_semanal: meta }) : { erro: TENTE };
}
export async function favoritar(slug: string, exercicio: string, sim: boolean): Promise<Retorno> {
  const { membro } = await acesso(slug, "aluno");
  if (!EXERCICIOS.some((e) => e.id === exercicio)) return { erro: TENTE };
  const { favoritos } = await preferenciasDo(membro);
  return prefere(slug, { favoritos: [...favoritos.filter((f) => f !== exercicio), ...(sim ? [exercicio] : [])] });
}
export async function chamar(slug: string, exercicio: string | null): Promise<Retorno> {
  const { academia, membro, sb } = await acesso(slug, "aluno");
  const { error } = await sb.from("chamados").insert({ academia_id: academia.id, aluno_id: membro, exercicio: EXERCICIOS.some((e) => e.id === exercicio) ? exercicio : null });
  // 23505: já existe um chamado aberto deste aluno.
  return error && error.code !== "23505" ? falha("chamar", error) : { ok: "Avisado" };
}
export async function cancelarChamado(slug: string): Promise<Retorno> {
  const { membro, sb } = await acesso(slug, "aluno");
  const { error } = await sb.from("chamados").delete().eq("aluno_id", membro).is("atendido_em", null);
  return error ? falha("cancelar chamado", error) : { ok: "Cancelado" };
}

/** Peso e altura: um registro por dia. O banco recusa menor de idade e não mostra para mais ninguém. */
export async function salvarMedida(slug: string, inicio: boolean, _: Retorno, d: FormData): Promise<Retorno> {
  const { academia, membro, sb } = await acesso(slug, "aluno");
  const peso = numero(texto(d, "peso")), t = texto(d, "altura").replace(",", "."), lida = t ? Number(t) : null;
  const altura = lida === null ? null : Math.round(lida < 3 ? lida * 100 : lida);
  if (!peso || peso < 25 || peso > 350) return { erro: "Confira o peso, como 72,5." };
  if (altura !== null && !(altura >= 100 && altura <= 230)) return { erro: "Confira a altura em centímetros, como 175." };
  const ja = await sb.from("medidas").select("id").eq("aluno_id", membro).limit(1);
  if (ja.error) return falha("ler medidas", ja.error);
  if (!ja.data.length && d.get("aceite") !== "on") return { erro: "Marque a autorização para guardar seu peso e sua altura." };
  const antes = await sb.from("medidas").update({ peso, altura }).eq("aluno_id", membro).eq("dia", hoje()).select("id");
  if (antes.error) return falha("corrigir medida", antes.error);
  if (!antes.data.length) {
    const { error } = await sb.from("medidas").insert({ academia_id: academia.id, aluno_id: membro, peso, altura });
    if (error) return falha("anotar medida", error);
  }
  atualiza(slug);
  if (inicio) redirect(`/a/${slug}`);
  return { ok: "Anotado." };
}
export async function pularMedidas(slug: string): Promise<Retorno> {
  const r = await prefere(slug, { medidas_adiadas: hoje() });
  if (r?.erro) return r;
  redirect(`/a/${slug}`);
}
export async function apagarMedidas(slug: string): Promise<Retorno> {
  const { membro, sb } = await acesso(slug, "aluno");
  const { error } = await sb.from("medidas").delete().eq("aluno_id", membro);
  if (error) return falha("apagar medidas", error);
  atualiza(slug);
  return { ok: "Apagado" };
}

/* ---------- professor e dono ---------- */
export async function atender(slug: string, id: string): Promise<Retorno> {
  const { academia, sb } = await acesso(slug, "professor", "dono");
  const { error } = await sb.from("chamados").update({ atendido_em: new Date().toISOString() }).eq("id", id).eq("academia_id", academia.id);
  return error ? falha("atender", error) : { ok: "Atendido" };
}
export type ItemEditado = { id: string | null; exercicio: string; series: number; reps: string; carga: number | null; descanso: number; nota: string };
export async function salvarTreino(slug: string, aluno: string, treino: string | null, nome: string, itens: ItemEditado[]): Promise<Retorno> {
  const { academia, sb } = await acesso(slug, "professor", "dono");
  if (!nome.trim()) return { erro: "Dê um nome ao treino, como Peito e tríceps." };
  if (!itens.length) return { erro: "Coloque pelo menos um exercício." };
  if (itens.some((i) => !EXERCICIOS.some((e) => e.id === i.exercicio))) return { erro: TENTE };
  const { error } = await sb.rpc("salvar_treino", { p_academia: academia.id, p_aluno: aluno, p_treino: treino, p_nome: nome, p_itens: itens });
  if (error?.code === "23514" || error?.code === "22003" || error?.code === "22P02") return { erro: "Confira os números: séries de 1 a 10, descanso até 600 segundos e carga até 999 kg." };
  if (error) return falha("salvar treino", error);
  atualiza(slug);
  redirect(`/a/${slug}/alunos/${aluno}`);
}
export async function arquivarTreino(slug: string, treino: string): Promise<Retorno> {
  const { academia, sb } = await acesso(slug, "professor", "dono");
  const { error } = await sb.from("treinos").update({ ativo: false }).eq("id", treino).eq("academia_id", academia.id);
  if (error) return falha("tirar treino", error);
  atualiza(slug);
  return { ok: "Tirado" };
}

/* ---------- dono da academia ---------- */
function leFicha(d: FormData) {
  const telefone = texto(d, "telefone").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, ""), valor = numero(texto(d, "valor")), dia = Number(texto(d, "dia") || 5);
  if (telefone && !/^\d{10,11}$/.test(telefone)) return { erro: "Confira o telefone: use o DDD e o número, como 77 99999-0000." };
  if (valor === undefined || (valor ?? 0) > 10000) return { erro: "Confira o valor da mensalidade, como 90 ou 89,90." };
  if (!Number.isInteger(dia) || dia < 1 || dia > 28) return { erro: "O dia do vencimento vai de 1 a 28." };
  return { ficha: { telefone: telefone || null, valor_centavos: valor === null ? null : Math.round(valor * 100), dia_vencimento: dia } };
}
export async function cadastrar(slug: string, papel: "aluno" | "professor", _: Retorno, d: FormData): Promise<Retorno> {
  const { academia, sb } = await acesso(slug, "dono");
  if (papel !== "aluno" && papel !== "professor") return { erro: TENTE };
  const nome = texto(d, "nome"), email = texto(d, "email").toLowerCase();
  if (nome.length < 2 || nome.length > 80) return { erro: "Escreva o nome da pessoa." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erro: "Confira o e-mail." };
  const lida = papel === "aluno" ? leFicha(d) : null;
  if (lida?.erro) return { erro: lida.erro };
  const login = await criarLogin(email);
  if (login.erro !== undefined) return { erro: login.erro };
  const novo = await sb.from("membros").insert({ academia_id: academia.id, usuario_id: login.id, nome, papel }).select("id").single();
  if (novo.error) { await admin().auth.admin.deleteUser(login.id); return falha("cadastrar pessoa", novo.error); }
  let aviso: string | undefined;
  if (lida?.ficha) {
    const { error } = await sb.from("fichas").insert({ academia_id: academia.id, aluno_id: novo.data.id, ...lida.ficha });
    if (error) { falha("criar ficha", error); aviso = "O acesso foi criado, mas a mensalidade não foi salva. Abra o aluno e preencha de novo."; }
  }
  atualiza(slug);
  return { erro: aviso, acesso: { nome, email, senha: login.senha, endereco: await (papel === "professor" ? linkDaEquipe : linkDoApp)(slug), telefone: lida?.ficha?.telefone ?? undefined } };
}
export async function salvarFicha(slug: string, aluno: string, _: Retorno, d: FormData): Promise<Retorno> {
  const { academia, sb } = await acesso(slug, "dono");
  const nome = texto(d, "nome"), lida = leFicha(d);
  if (nome.length < 2 || nome.length > 80) return { erro: "Escreva o nome do aluno." };
  if (lida.erro) return { erro: lida.erro };
  const m = await sb.from("membros").update({ nome }).eq("id", aluno).eq("academia_id", academia.id).eq("papel", "aluno").select("id");
  if (m.error) return falha("salvar nome", m.error);
  if (!m.data.length) return { erro: TENTE };
  const antes = await sb.from("fichas").update(lida.ficha!).eq("aluno_id", aluno).select("aluno_id");
  if (antes.error) return falha("salvar ficha", antes.error);
  if (!antes.data.length) {
    const { error } = await sb.from("fichas").insert({ academia_id: academia.id, aluno_id: aluno, ...lida.ficha! });
    if (error) return falha("criar ficha", error);
  }
  atualiza(slug);
  return { ok: "Cadastro salvo." };
}
export async function anotarPagamento(slug: string, aluno: string, referencia: string, _: Retorno): Promise<Retorno> {
  const { academia, sb } = await acesso(slug, "dono");
  const f = await sb.from("fichas").select("valor_centavos").eq("aluno_id", aluno).eq("academia_id", academia.id).maybeSingle();
  if (f.error) return falha("ler ficha", f.error);
  if (!f.data?.valor_centavos) return { erro: "Preencha antes o valor da mensalidade." };
  const { error } = await sb.from("pagamentos").insert({ academia_id: academia.id, aluno_id: aluno, referencia, valor_centavos: f.data.valor_centavos });
  if (error && error.code !== "23505") return falha("anotar pagamento", error);
  atualiza(slug);
  return { ok: "Anotado" };
}
export async function desfazerPagamento(slug: string, id: string, _: Retorno): Promise<Retorno> {
  const { academia, sb } = await acesso(slug, "dono");
  const { error } = await sb.from("pagamentos").delete().eq("id", id).eq("academia_id", academia.id);
  if (error) return falha("desfazer pagamento", error);
  atualiza(slug);
  return { ok: "Desfeito" };
}
export async function mudarAtivo(slug: string, id: string, ativo: boolean, _: Retorno): Promise<Retorno> {
  const { academia, sb } = await acesso(slug, "dono");
  const { data, error } = await sb.from("membros").update({ ativo }).eq("id", id).eq("academia_id", academia.id).in("papel", ["aluno", "professor"]).select("id");
  if (error) return falha("mudar acesso", error);
  if (!data.length) return { erro: TENTE };
  atualiza(slug);
  return { ok: "Salvo" };
}
export async function novaSenha(slug: string, id: string, _: Retorno): Promise<Retorno> {
  const { academia, sb } = await acesso(slug, "dono");
  // Lê com o login do dono: o banco só devolve gente da academia dele.
  const m = await sb.from("membros").select("nome,usuario_id,papel").eq("id", id).eq("academia_id", academia.id).in("papel", ["aluno", "professor"]).maybeSingle();
  if (m.error) return falha("ler cadastro", m.error);
  if (!m.data) return { erro: TENTE };
  const r = await renovarSenha(m.data.usuario_id);
  if (r.erro !== undefined) return { erro: r.erro };
  return { acesso: { nome: m.data.nome, email: r.email, senha: r.senha, endereco: await (m.data.papel === "professor" ? linkDaEquipe : linkDoApp)(slug) } };
}

/* ---------- avisos ---------- */
export async function criarAviso(slug: string, _: Retorno, d: FormData): Promise<Retorno> {
  const { academia, sb } = await acesso(slug, "dono");
  const titulo = texto(d, "titulo"), corpo = texto(d, "texto"), ate = texto(d, "ate");
  if (!titulo || titulo.length > 80 || corpo.length > 500) return { erro: "Escreva um título de até 80 letras e um texto de até 500." };
  if (ate && (!/^\d{4}-\d{2}-\d{2}$/.test(ate) || ate < hoje())) return { erro: "Escolha uma data de hoje em diante." };
  const { error } = await sb.from("avisos").insert({ academia_id: academia.id, titulo, texto: corpo, ate: ate || null });
  if (error) return falha("criar aviso", error);
  atualiza(slug);
  return { ok: "Aviso publicado para os alunos." };
}
export async function tirarAviso(slug: string, id: string): Promise<Retorno> {
  const { academia, sb } = await acesso(slug, "dono");
  if (!UUID.test(id)) return { erro: TENTE };
  const { error } = await sb.from("avisos").delete().eq("id", id).eq("academia_id", academia.id);
  if (error) return falha("tirar aviso", error);
  atualiza(slug);
  return { ok: "Aviso retirado." };
}
/** Gera outro link de cadastro da equipe. O antigo para de valer. */
export async function trocarConvite(slug: string, _: Retorno): Promise<Retorno> {
  const { academia, sb } = await acesso(slug, "dono");
  const { error } = await sb.rpc("trocar_convite", { p_academia: academia.id });
  if (error) return falha("trocar convite", error);
  atualiza(slug);
  return { ok: "Link trocado" };
}
/** Abre ou fecha a criação de conta no app da equipe. */
export async function abrirEquipe(slug: string, aberto: boolean, _: Retorno): Promise<Retorno> {
  const { academia, sb } = await acesso(slug, "dono");
  const { error } = await sb.rpc("abrir_equipe", { p_academia: academia.id, p_aberto: aberto === true });
  if (error) return falha("abrir equipe", error);
  atualiza(slug);
  return { ok: "Salvo" };
}
