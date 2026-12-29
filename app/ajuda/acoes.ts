"use server";
import { supabase } from "@/lib/supabase";
import type { Retorno } from "@/app/pecas";

/** Aberto ao público. A mensagem aparece para o dono, em Academia, Mensagens. */
export async function enviarAjuda(_: Retorno, d: FormData): Promise<Retorno> {
  const le = (k: string) => String(d.get(k) ?? "").trim(), nome = le("nome"), contato = le("contato"), texto = le("texto");
  // Campo escondido: gente não vê, robô preenche.
  if (le("site")) return { ok: "Mensagem enviada." };
  if (nome.length < 2 || nome.length > 80) return { erro: "Escreva seu nome." };
  const fone = contato.replace(/\D/g, ""), eFone = /^[\d\s()+.-]+$/.test(contato) && fone.length >= 10 && fone.length <= 13;
  if (contato.length > 120 || (!eFone && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contato))) return { erro: "Escreva um e-mail ou um telefone com DDD, para a resposta chegar." };
  if (texto.length < 5) return { erro: "Conte o que aconteceu." };
  if (texto.length > 1000) return { erro: "A mensagem está longa demais. Use até 1.000 letras." };
  const { error } = await (await supabase()).rpc("enviar_mensagem_ajuda", { p_nome: nome, p_contato: contato, p_texto: texto });
  if (error?.code === "54000") return { erro: "Recebemos muitas mensagens hoje. Tente de novo amanhã ou fale com a recepção." };
  if (error) { console.error("Falha na ajuda:", error.code); return { erro: "Não foi possível enviar agora. Tente de novo." }; }
  return { ok: "Mensagem enviada. A resposta vai para o contato que você deixou." };
}
