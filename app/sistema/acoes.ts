"use server";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { eu, UUID } from "@/lib/dados";
import { admin, criarLogin, renovarSenha } from "@/lib/admin";
import { linkDaEquipe } from "@/lib/site";
import { createClient } from "@supabase/supabase-js";
import { ambiente } from "@/lib/ambiente";
import { LOGIN_INICIAL } from "@/lib/login";
import { supabase } from "@/lib/supabase";
import type { Retorno } from "@/app/pecas";

const TENTE = "Não foi possível salvar. Confira a internet e tente de novo.";
const falha = (onde: string, e: { code?: string; message: string }) => { console.error(`Falha em ${onde}:`, e.code, e.message); return { erro: TENTE }; };
const texto = (d: FormData, k: string) => String(d.get(k) ?? "").trim();
async function sistema() { if (!(await eu()).donoSistema) notFound(); return supabase(); }

export async function salvarAcademia(id: string | null, _: Retorno, d: FormData): Promise<Retorno> {
  const sb = await sistema(), nome = texto(d, "nome"), logo = texto(d, "logo"), cantos = Number(texto(d, "cantos"));
  if (nome.length < 2 || nome.length > 60) return { erro: "Escreva o nome da academia." };
  const cores = Object.fromEntries(["cor_fundo", "cor_painel", "cor_texto", "cor_destaque"].map((k) => [k, texto(d, k)]));
  if (Object.values(cores).some((c) => !/^#[0-9a-f]{6}$/i.test(c)) || !["barlow", "nunito", "archivo", "rubik"].includes(texto(d, "fonte")) || !Number.isInteger(cantos)) return { erro: TENTE };
  if (logo && (!/^iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(logo) || logo.length > 400000)) return { erro: "O logo ficou pesado demais. Use uma imagem mais simples." };
  const valores = { nome, ...cores, fonte: texto(d, "fonte"), cantos };
  let slug = texto(d, "slug").toLowerCase(), alvo = id;
  if (id) {
    const r = await sb.from("academias").update(valores).eq("id", id).select("slug").single();
    if (r.error) return falha("salvar academia", r.error);
    slug = r.data.slug;
  } else {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 40) return { erro: "No endereço, use só letras sem acento, números e hífen." };
    const r = await sb.from("academias").insert({ ...valores, slug }).select("id").single();
    if (r.error) return r.error.code === "23505" ? { erro: "Já existe uma academia com esse endereço, ativa ou removida. Escolha outro." } : falha("criar academia", r.error);
    alvo = r.data.id;
  }
  if (logo) {
    const r = await sb.from("logos").upsert({ academia_id: alvo, png: logo, mudou_em: new Date().toISOString() });
    const u = r.error ? r : await sb.from("academias").update({ logo_url: `/marca/${slug}/logo?v=${Date.now()}` }).eq("id", alvo!);
    if (u.error) { falha("salvar logo", u.error); if (id) return { erro: "Os dados foram salvos, mas o logo não. Tente enviar o logo de novo." }; }
  }
  revalidatePath("/", "layout");
  if (!id) redirect(`/sistema/${slug}`);
  return { ok: "Academia salva." };
}
export async function mudarSituacao(id: string, situacao: "ativa" | "bloqueada" | "removida", _: Retorno): Promise<Retorno> {
  const sb = await sistema();
  if (!["ativa", "bloqueada", "removida"].includes(situacao)) return { erro: TENTE };
  const { error } = await sb.from("academias").update({ situacao }).eq("id", id).select("id").single();
  if (error) return falha("mudar situação", error);
  revalidatePath("/", "layout");
  if (situacao === "removida") redirect("/sistema");
  return { ok: "Salvo" };
}
export async function criarDono(id: string, slug: string, _: Retorno, d: FormData): Promise<Retorno> {
  const sb = await sistema(), nome = texto(d, "nome"), email = texto(d, "email").toLowerCase();
  if (!UUID.test(id)) return { erro: TENTE };
  if (nome.length < 2 || nome.length > 80) return { erro: "Escreva o nome do dono." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erro: "Confira o e-mail." };
  const login = await criarLogin(email);
  if (login.erro !== undefined) return { erro: login.erro };
  const { error } = await sb.from("membros").insert({ academia_id: id, usuario_id: login.id, nome, papel: "dono" });
  if (error) { await admin().auth.admin.deleteUser(login.id); return falha("criar dono", error); }
  revalidatePath("/sistema", "layout");
  return { acesso: { nome, email, senha: login.senha, endereco: await linkDaEquipe(slug) } };
}
export async function novaSenhaDono(membro: string, slug: string, _: Retorno): Promise<Retorno> {
  const sb = await sistema();
  const m = await sb.from("membros").select("nome,usuario_id").eq("id", membro).eq("papel", "dono").maybeSingle();
  if (m.error) return falha("ler dono", m.error);
  if (!m.data) return { erro: TENTE };
  const r = await renovarSenha(m.data.usuario_id);
  return r.erro !== undefined ? { erro: r.erro } : { acesso: { nome: m.data.nome, email: r.email, senha: r.senha, endereco: await linkDaEquipe(slug) } };
}
/** O dono do sistema escolhe o próprio e-mail e senha. Quem ainda está no login de teste não precisa repetir a senha atual. */
export async function salvarMeuLogin(_: Retorno, d: FormData): Promise<Retorno> {
  const sb = await sistema(), { data } = await sb.auth.getUser(), atual = data.user?.email;
  if (!atual) redirect("/entrar");
  const email = texto(d, "email").toLowerCase(), nova = String(d.get("nova") ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120 || /\.(example|invalid)$/.test(email)) return { erro: "Confira o e-mail." };
  if (nova.length < 10 || nova.length > 72) return { erro: "Use uma senha com 10 letras ou números, no mínimo." };
  if (new Set(nova).size < 5 || nova.toLowerCase().includes(email.split("@")[0])) return { erro: "Essa senha é fácil de adivinhar. Misture palavras e números, sem o seu e-mail." };
  if (atual !== LOGIN_INICIAL) {
    const { url, chave } = ambiente();
    const t = await createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } }).auth.signInWithPassword({ email: atual, password: String(d.get("atual") ?? "") });
    if (t.error) return { erro: t.error.status === 429 ? "Muitas tentativas. Espere alguns minutos." : "A senha atual não confere." };
  }
  const { error } = await admin().auth.admin.updateUserById(data.user!.id, { email, password: nova, email_confirm: true });
  if (error) return error.code === "email_exists" ? { erro: "Este e-mail já está em uso no app. Use outro." } : error.code === "weak_password" ? { erro: "Essa senha é fácil de adivinhar. Escolha outra." } : falha("salvar login", error);
  // Trocar a senha encerra os logins abertos. Este aparelho entra de novo com o login novo.
  const volta = await sb.auth.signInWithPassword({ email, password: nova });
  if (volta.error) redirect("/entrar");
  revalidatePath("/sistema", "layout");
  redirect("/sistema");
}

export async function marcarRespondida(id: string): Promise<Retorno> {
  const sb = await sistema();
  if (!UUID.test(id)) return { erro: TENTE };
  const r = await sb.from("mensagens_ajuda").update({ respondida_em: new Date().toISOString() }).eq("id", id);
  if (r.error) return falha("marcar mensagem", r.error);
  revalidatePath("/sistema", "layout");
  return null;
}
export async function apagarMensagem(id: string): Promise<Retorno> {
  const sb = await sistema();
  if (!UUID.test(id)) return { erro: TENTE };
  const r = await sb.from("mensagens_ajuda").delete().eq("id", id);
  if (r.error) return falha("apagar mensagem", r.error);
  revalidatePath("/sistema", "layout");
  return null;
}
