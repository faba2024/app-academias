"use client";
import { useActionState } from "react";
import { entrar } from "../acoes";

export function Formulario({ volta }: { volta: string | null }) {
  const [estado, acao, enviando] = useActionState(entrar, null);
  return (
    <form action={acao} className="ficha">
      {volta && <input type="hidden" name="volta" value={volta} />}
      <label>E-mail
        <input name="email" type="email" autoComplete="username" autoCapitalize="none" required defaultValue={estado?.email} key={estado?.email} />
      </label>
      <label>Senha
        <input name="senha" type="password" autoComplete="current-password" required />
      </label>
      {estado && <p className="erro" role="alert">{estado.erro}</p>}
      <button className="botao" disabled={enviando}>{enviando ? "Entrando" : "Entrar"}</button>
    </form>
  );
}
