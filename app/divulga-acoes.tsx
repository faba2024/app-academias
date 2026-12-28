"use client";
import { useState } from "react";

export function AcoesDoLink({ link, nome }: { link: string; nome: string }) {
  const [aviso, setAviso] = useState("");
  const texto = `Baixe o app ${nome}. Nele você vê seu treino e aprende cada exercício em 4D:\n${link}\nCrie seu cadastro com nome e senha, e a academia libera.`;
  return (
    <div className="divulga-acoes some-no-papel">
      <label className="campo">Link do app<input readOnly value={link} onFocus={(e) => e.currentTarget.select()} /></label>
      <button type="button" className="botao" onClick={async () => { try { await navigator.clipboard.writeText(link); setAviso("Link copiado."); } catch { setAviso("Não deu para copiar. Toque no link acima e copie."); } }}>Copiar link</button>
      <a className="botao simples" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(texto)}`}>Mandar no WhatsApp</a>
      <button type="button" className="botao simples" onClick={() => print()}>Imprimir cartaz</button>
      <a className="botao simples" target="_blank" rel="noreferrer" href={link}>Abrir como o aluno vê</a>
      <p role="status" className="suave">{aviso}</p>
    </div>
  );
}
