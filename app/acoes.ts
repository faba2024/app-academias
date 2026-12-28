"use server";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { destinoSeguro } from "@/lib/destino";
import { createClient } from "@supabase/supabase-js";
import { ambiente } from "@/lib/ambiente";
import { admin } from "@/lib/admin";
import { emailDoNome } from "@/lib/login";
import type { Retorno } from "./pecas";

export type EstadoEntrada = { erro: string; email: string } | null;

export async function entrar(_: EstadoEntrada, dados: FormData): Promise<EstadoEntrada> {
  const email = String(dados.get("email") ?? "").trim().toLowerCase();
  const senha = String(dados.get("senha") ?? "");
  if (!email || !senha) return { erro: "Preencha o nome e a senha.", email };
  // Quem se cadastrou sozinho entra com o nome. O nome só vale dentro da academia do link.
  const slug = destinoSeguro(dados.get("volta"))?.split("/")[2];
  if (!email.includes("@") && !slug) return { erro: "Para entrar com o nome, abra o link ou o QR Code da sua academia.", email };
  const login = email.includes("@") ? email : emailDoNome(email, slug!);

  const sb = await supabase();
  const { error } = await sb.auth.signInWithPassword({ email: login, password: senha });
  if (error) {
    if (error.code === "invalid_credentials") return { erro: "Nome, e-mail ou senha incorretos.", email };
    if (error.status === 429) return { erro: "Muitas tentativas. Espere alguns minutos e tente de novo.", email };
    console.error("Falha no login:", error.code, error.status);
    return { erro: "Não foi possível entrar agora. Confira a internet e tente de novo.", email };
  }
  redirect(destinoSeguro(dados.get("volta")) ?? "/");
}

export async function sair(dados: FormData) {
  const sb = await supabase();
  await sb.auth.signOut({ scope: "local" });
  // Volta para a entrada com a cara da mesma academia.
  const volta = destinoSeguro(dados.get("slug") ? `/a/${dados.get("slug")}` : null);
  redirect(volta ? `/entrar?volta=${encodeURIComponent(volta)}` : "/entrar");
}

/** Troca a senha de quem está logado. No primeiro acesso não pede a atual, porque a pessoa acabou de usar. */
export async function trocarSenha(_: Retorno, dados: FormData): Promise<Retorno> {
  const sb = await supabase(), { data } = await sb.auth.getUser();
  if (!data.user?.email) redirect("/entrar");
  const nova = String(dados.get("nova") ?? ""), provisoria = Boolean(data.user.app_metadata.senha_provisoria);
  if (nova.length < 8) return { erro: "Use uma senha com 8 letras ou números, no mínimo." };
  const servico = admin();
  if (!provisoria) {
    const { url, chave } = ambiente();
    const teste = await createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } }).auth.signInWithPassword({ email: data.user.email, password: String(dados.get("atual") ?? "") });
    if (teste.error) return { erro: teste.error.status === 429 ? "Muitas tentativas. Espere alguns minutos." : "A senha atual não confere." };
  }
  const { error } = await servico.auth.admin.updateUserById(data.user.id, { password: nova, app_metadata: { senha_provisoria: false } });
  if (error) return { erro: error.code === "weak_password" ? "Essa senha é fácil de adivinhar. Escolha outra." : "Não foi possível trocar agora. Tente de novo." };
  // Trocar a senha encerra os logins abertos em todos os aparelhos. Este aqui entra de novo com a senha nova.
  const volta = await sb.auth.signInWithPassword({ email: data.user.email, password: nova });
  if (volta.error) redirect("/entrar");
  if (provisoria) redirect("/");
  return { ok: "Senha trocada. Os outros aparelhos vão pedir para entrar de novo." };
}
