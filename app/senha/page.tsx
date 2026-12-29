import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { trocarSenha } from "../acoes";
import { Moldura } from "../moldura";
import { Formulario } from "../pecas";

export const metadata: Metadata = { title: "Criar senha" };
export default async function CriarSenha() {
  const sb = await supabase(), { data } = await sb.auth.getUser();
  if (!data.user) redirect("/entrar");
  if (!data.user.app_metadata.senha_provisoria) redirect("/");
  return (
    <Moldura titulo="Crie a sua senha" texto="A senha que você recebeu só serve para o primeiro acesso.">
      <Formulario acao={trocarSenha} botao="Salvar e entrar">
        <label className="campo">Nova senha<input name="nova" type="password" autoComplete="new-password" minLength={8} required /><small className="suave">8 letras ou números, no mínimo.</small></label>
      </Formulario>
    </Moldura>
  );
}
