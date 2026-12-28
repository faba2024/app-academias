"use client";
import { useActionState } from "react";
import { entrar } from "../acoes";

export function Formulario({ volta, soEmail }: { volta: string | null; soEmail: boolean }) {
  const [estado, acao, enviando] = useActionState(entrar, null);
  return (
    <form action={acao} className="ficha">
      {volta && <input type="hidden" name="volta" value={volta} />}
      <label>{soEmail ? "E-mail" : "Nome e sobrenome, ou e-mail"}
        <input name="email" type="text" inputMode={soEmail ? "email" : "text"} autoComplete="username" autoCapitalize="none" required defaultValue={estado?.email} key={estado?.email} />
      </label>
      <label>Senha
        <input name="senha" type="password" autoComplete="current-password" required />
      </label>
      {estado && <p className="erro" role="alert">{estado.erro}</p>}
      <button className="botao" disabled={enviando}>{enviando ? "Entrando" : "Entrar"}</button>
    </form>
  );
}
