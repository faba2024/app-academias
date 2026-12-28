import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eu } from "@/lib/dados";
import { supabase } from "@/lib/supabase";
import { LOGIN_INICIAL } from "@/lib/login";
import { Moldura } from "@/app/moldura";
import { Formulario } from "@/app/pecas";
import { salvarMeuLogin } from "../acoes";

export const metadata: Metadata = { title: "Meu login" };
export default async function MeuLogin() {
  if (!(await eu()).donoSistema) notFound();
  const { data } = await (await supabase()).auth.getUser(), email = data.user?.email ?? "", inicial = email === LOGIN_INICIAL;
  return (
    <Moldura>
      <Link className="voltar" href="/sistema">Todas as academias</Link>
      <div className="abre"><h1>{inicial ? "Criar meu login" : "Meu login"}</h1><p className="suave">{inicial ? "Escolha seu e-mail e sua senha. O login de teste para de funcionar." : "Troque o e-mail ou a senha que você usa neste app."}</p></div>
      <Formulario acao={salvarMeuLogin} botao={inicial ? "Criar meu login" : "Salvar"}>
        <label className="campo">Meu e-mail<input name="email" type="email" required maxLength={120} autoComplete="username" defaultValue={inicial ? "" : email} /></label>
        <label className="campo">Nova senha<input name="nova" type="password" required minLength={10} maxLength={72} autoComplete="new-password" /><small className="suave">10 letras ou números, no mínimo. Esta senha controla todas as academias.</small></label>
        {!inicial && <label className="campo">Senha atual<input name="atual" type="password" required autoComplete="current-password" /></label>}
      </Formulario>
    </Moldura>
  );
}
