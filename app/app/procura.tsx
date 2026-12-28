"use client";
import { useEffect, useState } from "react";
import type { Marca } from "@/lib/dados";
import { escolher, procurar } from "./acoes";

export function Procura() {
  const [texto, setTexto] = useState(""), [achadas, setAchadas] = useState<Marca[]>([]), [estado, setEstado] = useState<"" | "buscando" | "pronto" | "erro">("");
  useEffect(() => {
    if (texto.trim().length < 2) return;
    let vale = true;
    const t = setTimeout(() => procurar(texto).then((r) => { if (vale) { setAchadas(r); setEstado("pronto"); } }).catch(() => { if (vale) setEstado("erro"); }), 300);
    return () => { vale = false; clearTimeout(t); };
  }, [texto]);
  const curto = texto.trim().length < 2;
  return (
    <div className="ficha">
      <label className="campo">Nome da academia<input type="search" value={texto} autoComplete="off" autoCorrect="off" enterKeyHint="search" maxLength={60} onChange={(e) => { setTexto(e.target.value); setAchadas([]); setEstado(e.target.value.trim().length < 2 ? "" : "buscando"); }} /></label>
      {!curto && achadas.length > 0 && <ul className="academias">{achadas.map((a) => (
        <li key={a.slug}><form action={escolher.bind(null, a.slug)}><button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/marca/${a.slug}/icone`} alt="" width={52} height={52} /><span>{a.nome}</span>
        </button></form></li>
      ))}</ul>}
      <p role="status" className="suave">{curto ? "" : estado === "buscando" ? "Procurando" : estado === "erro" ? "Não deu para procurar agora. Confira a internet e tente de novo." : estado === "pronto" && !achadas.length ? "Nenhuma academia com esse nome. Confira na recepção como ele está escrito no app." : ""}</p>
    </div>
  );
}
