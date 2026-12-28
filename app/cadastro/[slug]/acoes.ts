"use server";
import { redirect } from "next/navigation";
import { admin } from "@/lib/admin";
import { hoje, idade } from "@/lib/formato";
import { emailDoNome, nomeDeLogin } from "@/lib/login";
import { supabase } from "@/lib/supabase";
import type { Retorno } from "@/app/pecas";

const TENTE = "Não foi possível criar o cadastro agora. Tente de novo.";
const POR_DIA = 80;
const facil = (senha: string, nome: string, nascimento: string) => {
  const s = senha.toLowerCase(), [a, m, d] = nascimento.split("-");
  return new Set(s).size < 4 || "01234567890 abcdefghijklmnopqrstuvwxyz qwertyuiop".includes(s) || nomeDeLogin(nome).split(".").some((p) => p.length > 3 && s.replace(/[^a-z]/g, "") === p) || [d + m + a, a + m + d].includes(s.replace(/\D/g, ""));
};

/** Aberto ao público: cria o login e um pedido. A pessoa não vê nada até a academia liberar. */
export async function criarCadastro(slug: string, _: Retorno, d: FormData): Promise<Retorno> {
  const nome = String(d.get("nome") ?? "").trim().replace(/\s+/g, " "), nascimento = String(d.get("nascimento") ?? ""), senha = String(d.get("senha") ?? "");
  if (nome.length > 60 || !/^[\p{L}\p{M}'’. -]+$/u.test(nome) || nomeDeLogin(nome).split(".").length < 2) return { erro: "Escreva seu nome e sobrenome." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nascimento) || Number.isNaN(Date.parse(nascimento)) || nascimento < "1900-01-01" || nascimento > hoje()) return { erro: "Confira a data de nascimento." };
  if (idade(nascimento) < 12) return { erro: "Para menores de 12 anos, o responsável faz o cadastro na recepção." };
  if (senha.length < 8 || senha.length > 72) return { erro: "Use uma senha com 8 letras ou números, no mínimo." };
  if (facil(senha, nome, nascimento)) return { erro: "Essa senha é fácil de adivinhar. Misture uma palavra e números, sem seu nome nem sua data." };

  const sb = admin(), falha = (onde: string, e: { code?: string; message: string }) => { console.error(`Falha no cadastro (${onde}):`, e.code, e.message); return { erro: TENTE }; };
  const a = await sb.from("academias").select("id").eq("slug", slug).eq("situacao", "ativa").maybeSingle();
  if (a.error) return falha("academia", a.error);
  if (!a.data) return { erro: "O cadastro desta academia está pausado. Fale com a recepção." };
  // Limite por academia: impede que alguém encha a lista de pedidos falsos.
  const recentes = await sb.from("cadastros").select("aluno_id", { count: "exact", head: true }).eq("academia_id", a.data.id).is("liberado_em", null).gte("criado_em", new Date(Date.now() - 864e5).toISOString());
  if (recentes.error) return falha("limite", recentes.error);
  if ((recentes.count ?? 0) >= POR_DIA) return { erro: "Muitos cadastros esperando agora. Peça para a recepção fazer o seu." };

  const email = emailDoNome(nome, slug), login = await sb.auth.admin.createUser({ email, password: senha, email_confirm: true });
  if (login.error) {
    if (login.error.code === "email_exists") return { erro: "Já existe um cadastro com esse nome. Se é você, toque em Já tenho cadastro. Se não é, escreva o nome completo." };
    if (login.error.code === "weak_password") return { erro: "Essa senha é fácil de adivinhar. Escolha outra." };
    return falha("login", login.error);
  }
  const usuario_id = login.data.user.id;
  const m = await sb.from("membros").insert({ academia_id: a.data.id, usuario_id, nome, papel: "aluno", ativo: false }).select("id").single();
  const c = m.error ? m : await sb.from("cadastros").insert({ aluno_id: m.data.id, academia_id: a.data.id, nascimento });
  if (c.error) {
    if (m.data) await sb.from("membros").delete().eq("id", m.data.id);
    await sb.auth.admin.deleteUser(usuario_id);
    return falha("gravar", c.error);
  }
  const { error } = await (await supabase()).auth.signInWithPassword({ email, password: senha });
  redirect(error ? `/entrar?volta=${encodeURIComponent(`/a/${slug}`)}` : "/espera");
}
