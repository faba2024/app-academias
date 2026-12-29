"use client";
import { useState } from "react";
import { NOME } from "@/lib/marca";

export function AcoesDoLink({ link, equipe }: { link: string; equipe?: boolean }) {
  const [aviso, setAviso] = useState("");
  const texto = equipe ? `Equipe da ${NOME}: crie sua conta de professor aqui, com nome e senha:\n${link}\nEste link é só da equipe, não repasse.` : `Baixe o app da ${NOME}. Nele você vê seu treino e aprende cada exercício em 4D:\n${link}\nCrie seu cadastro com nome e senha e comece a usar.`;
  return (
    <div className="divulga-acoes some-no-papel">
      <label className="campo">{equipe ? "Link da equipe" : "Link do app"}<input readOnly value={link} onFocus={(e) => e.currentTarget.select()} /></label>
      <button type="button" className="botao" onClick={async () => { try { await navigator.clipboard.writeText(link); setAviso("Link copiado."); } catch { setAviso("Não deu para copiar. Toque no link acima e copie."); } }}>Copiar link</button>
      <a className="botao simples" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(texto)}`}>Mandar no WhatsApp</a>
      {!equipe && <button type="button" className="botao simples" onClick={() => print()}>Imprimir cartaz</button>}
      <a className="botao simples" target="_blank" rel="noreferrer" href={link}>{equipe ? "Abrir a página" : "Ver como o aluno vê"}</a>
      <p role="status" className="suave">{aviso}</p>
    </div>
  );
}
