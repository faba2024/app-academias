import "server-only";
import { randomInt } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// Chave secreta: passa por cima das regras do banco. Use só para criar login e senha,
// e só depois de conferir, com o login da pessoa, que ela pode fazer isso. Nunca vai para o navegador.
// Exceção: app/cadastro, aberto ao público, que cria aluno na academia do link, e professor se o cadastro da equipe estiver aberto ou com o código (lib/convite.ts).
export function admin() {
  const url = process.env.SUPABASE_URL, chave = process.env.SUPABASE_SECRET_KEY;
  if (!url || !chave) throw new Error("Falta preencher SUPABASE_SECRET_KEY no servidor.");
  return createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });
}

const PALAVRAS = "agua areia barco bola brisa cabra cacto campo canoa cesta chuva cobre corda dado doce farol fibra folha forte fruta gaita galho grama janela lagoa lenha limao livro lua mala manga mapa mesa milho morro navio nuvem onda ouro palha pedra ponte porta prata praia raiz rede remo rio roda sabia sela selo serra sino sol tenda terra tigre trem trilha umbu vento viola".split(" ");
/** Senha fácil de ditar no balcão. A pessoa é obrigada a trocar no primeiro acesso. */
export const senhaProvisoria = () => [0, 1, 2].map(() => PALAVRAS[randomInt(PALAVRAS.length)]).join("-") + "-" + randomInt(1000, 10000);

/** Cria o login. Devolve o motivo em português se não der. */
export async function criarLogin(email: string) {
  const senha = senhaProvisoria();
  const { data, error } = await admin().auth.admin.createUser({ email, password: senha, email_confirm: true, app_metadata: { senha_provisoria: true } });
  if (error) {
    if (error.code === "email_exists") return { erro: "Este e-mail já está em uso no app. Use outro e-mail." };
    if (error.code === "validation_failed" || error.code === "email_address_invalid") return { erro: "Confira o e-mail: ele não parece válido." };
    console.error("Falha ao criar login:", error.code, error.status);
    return { erro: "Não foi possível criar o acesso agora. Tente de novo." };
  }
  return { id: data.user.id, senha };
}

/** Gera outra senha provisória. Recusa se a pessoa participa de outra academia: uma academia não pode tomar a conta que a outra usa. */
export async function renovarSenha(usuarioId: string) {
  const sb = admin();
  const [vinculos, sistema] = await Promise.all([
    sb.from("membros").select("id").eq("usuario_id", usuarioId),
    sb.from("donos_sistema").select("usuario_id").eq("usuario_id", usuarioId),
  ]);
  if (vinculos.error || sistema.error) throw new Error("Falha ao conferir a conta.");
  if (vinculos.data.length !== 1 || sistema.data.length) return { erro: "Esta conta é usada em mais de um lugar. Só a própria pessoa pode trocar a senha." };
  const senha = senhaProvisoria();
  const { data, error } = await sb.auth.admin.updateUserById(usuarioId, { password: senha, app_metadata: { senha_provisoria: true } });
  if (error) { console.error("Falha ao renovar senha:", error.code); return { erro: "Não foi possível gerar a senha agora. Tente de novo." }; }
  return { email: data.user.email!, senha };
}
