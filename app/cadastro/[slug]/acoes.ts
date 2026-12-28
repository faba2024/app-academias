"use server";
import { redirect } from "next/navigation";
import { admin } from "@/lib/admin";
import { academiaDoConvite } from "@/lib/convite";
import { hoje, idade } from "@/lib/formato";
import { emailDoNome, nomeDeLogin } from "@/lib/login";
import { supabase } from "@/lib/supabase";
import type { Retorno } from "@/app/pecas";

const TENTE = "Não foi possível criar o cadastro agora. Tente de novo.";
const ALUNOS_POR_DIA = 80, EQUIPE_POR_DIA = 20;
const falha = (onde: string, e: { code?: string; message: string }) => { console.error(`Falha no cadastro (${onde}):`, e.code, e.message); return { erro: TENTE }; };
const desde = () => new Date(Date.now() - 864e5).toISOString();
const facil = (senha: string, nome: string, nascimento: string) => {
  const s = senha.toLowerCase(), [a, m, d] = nascimento.split("-");
  return new Set(s).size < 4 || "01234567890 abcdefghijklmnopqrstuvwxyz qwertyuiop".includes(s) || nomeDeLogin(nome).split(".").some((p) => p.length > 3 && s.replace(/[^a-z]/g, "") === p) || [d + m + a, a + m + d].includes(s.replace(/\D/g, ""));
};
const leNome = (d: FormData) => String(d.get("nome") ?? "").trim().replace(/\s+/g, " ");
const nomeRuim = (nome: string) => nome.length > 60 || !/^[\p{L}\p{M}'’. -]+$/u.test(nome) || nomeDeLogin(nome).split(".").length < 2;
const senhaRuim = (senha: string, nome: string, nascimento = "") =>
  senha.length < 8 || senha.length > 72 ? "Use uma senha com 8 letras ou números, no mínimo."
    : facil(senha, nome, nascimento) ? "Essa senha é fácil de adivinhar. Misture uma palavra e números, sem seu nome nem sua data." : null;

/** Cria o login pelo nome e o membro. Se algo falhar no meio, desfaz tudo. */
async function criarMembro(slug: string, academia_id: string, nome: string, senha: string, papel: "aluno" | "professor", nascimento?: string): Promise<{ erro: string } | { email: string }> {
  const sb = admin(), email = emailDoNome(nome, slug), login = await sb.auth.admin.createUser({ email, password: senha, email_confirm: true });
  if (login.error) {
    if (login.error.code === "email_exists") return { erro: "Já existe um cadastro com esse nome. Se é você, toque em Já tenho cadastro. Se não é, escreva o nome completo." };
    if (login.error.code === "weak_password") return { erro: "Essa senha é fácil de adivinhar. Escolha outra." };
    return falha("login", login.error);
  }
  const usuario_id = login.data.user.id;
  const m = await sb.from("membros").insert({ academia_id, usuario_id, nome, papel }).select("id").single();
  const c = m.error || !nascimento ? m : await sb.from("cadastros").insert({ aluno_id: m.data.id, academia_id, nascimento });
  if (c.error) {
    if (m.data) await sb.from("membros").delete().eq("id", m.data.id);
    await sb.auth.admin.deleteUser(usuario_id);
    return falha("gravar", c.error);
  }
  return { email };
}
async function entra(email: string, senha: string, slug: string, destino: string): Promise<never> {
  const { error } = await (await supabase()).auth.signInWithPassword({ email, password: senha });
  redirect(error ? `/entrar?volta=${encodeURIComponent(`/a/${slug}`)}` : destino);
}

/** Aberto ao público: cria o login e o aluno, que já entra no app. O dono tira o acesso na página do aluno. */
export async function criarCadastro(slug: string, _: Retorno, d: FormData): Promise<Retorno> {
  const nome = leNome(d), nascimento = String(d.get("nascimento") ?? ""), senha = String(d.get("senha") ?? "");
  if (nomeRuim(nome)) return { erro: "Escreva seu nome e sobrenome." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nascimento) || Number.isNaN(Date.parse(nascimento)) || nascimento < "1900-01-01" || nascimento > hoje()) return { erro: "Confira a data de nascimento." };
  if (idade(nascimento) < 12) return { erro: "Para menores de 12 anos, o responsável faz o cadastro na recepção." };
  const ruim = senhaRuim(senha, nome, nascimento);
  if (ruim) return { erro: ruim };

  const sb = admin(), a = await sb.from("academias").select("id").eq("slug", slug).eq("situacao", "ativa").maybeSingle();
  if (a.error) return falha("academia", a.error);
  if (!a.data) return { erro: "O cadastro desta academia está pausado. Fale com a recepção." };
  // Limite por academia: impede que alguém encha a academia de contas falsas.
  const recentes = await sb.from("cadastros").select("aluno_id", { count: "exact", head: true }).eq("academia_id", a.data.id).gte("criado_em", desde());
  if (recentes.error) return falha("limite", recentes.error);
  if ((recentes.count ?? 0) >= ALUNOS_POR_DIA) return { erro: "Muitos cadastros feitos hoje. Peça para a recepção fazer o seu." };

  const r = await criarMembro(slug, a.data.id, nome, senha, "aluno", nascimento);
  return "erro" in r ? r : entra(r.email, senha, slug, `/a/${slug}/medidas?inicio=1`);
}

/** Cadastro do personal e do professor, sem aprovação. Só vale com o código do link que o dono da academia entrega. */
export async function criarCadastroEquipe(slug: string, codigo: string, _: Retorno, d: FormData): Promise<Retorno> {
  const nome = leNome(d), senha = String(d.get("senha") ?? "");
  if (nomeRuim(nome)) return { erro: "Escreva seu nome e sobrenome." };
  const ruim = senhaRuim(senha, nome);
  if (ruim) return { erro: ruim };
  const academia = await academiaDoConvite(slug, codigo);
  if (!academia) return { erro: "Este link de cadastro não vale mais. Peça o link novo para o dono da academia." };
  const recentes = await admin().from("membros").select("id", { count: "exact", head: true }).eq("academia_id", academia).eq("papel", "professor").gte("criado_em", desde());
  if (recentes.error) return falha("limite", recentes.error);
  if ((recentes.count ?? 0) >= EQUIPE_POR_DIA) return { erro: "Muitos cadastros feitos hoje. Peça para o dono da academia fazer o seu." };
  const r = await criarMembro(slug, academia, nome, senha, "professor");
  return "erro" in r ? r : entra(r.email, senha, slug, `/a/${slug}`);
}
