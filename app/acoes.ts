"use server";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { destinoSeguro } from "@/lib/destino";

export type EstadoEntrada = { erro: string; email: string } | null;

export async function entrar(_: EstadoEntrada, dados: FormData): Promise<EstadoEntrada> {
  const email = String(dados.get("email") ?? "").trim().toLowerCase();
  const senha = String(dados.get("senha") ?? "");
  if (!email || !senha) return { erro: "Preencha o e-mail e a senha.", email };

  const sb = await supabase();
  const { error } = await sb.auth.signInWithPassword({ email, password: senha });
  if (error) {
    if (error.code === "invalid_credentials") return { erro: "E-mail ou senha incorretos.", email };
    if (error.status === 429) return { erro: "Muitas tentativas. Espere alguns minutos e tente de novo.", email };
    console.error("Falha no login:", error.code, error.status);
    return { erro: "Não foi possível entrar agora. Confira a internet e tente de novo.", email };
  }
  redirect(destinoSeguro(dados.get("volta")) ?? "/");
}

export async function sair() {
  const sb = await supabase();
  await sb.auth.signOut({ scope: "local" });
  redirect("/entrar");
}
