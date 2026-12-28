/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";

/** Foto do exercício tirada do próprio 4D. É enfeite: o nome sempre aparece ao lado. */
export function Foto({ id, tam = 64 }: { id: string; tam?: number }) {
  return <img className="foto" src={`/fotos/${id}.webp`} alt="" width={tam} height={tam} loading="lazy" style={{ width: tam, height: tam }} />;
}
/** Foto grande com o texto por cima. O escurecido embaixo garante a leitura. */
export function Capa({ nome, classe = "", children, ja }: { nome: string; classe?: string; children?: ReactNode; ja?: boolean }) {
  return (
    <div className={`capa ${classe}`}>
      <img src={`/fotos/capa-${nome}.webp`} alt="" width={960} height={1200} loading={ja ? "eager" : "lazy"} fetchPriority={ja ? "high" : undefined} />
      <div className="capa-texto">{children}</div>
    </div>
  );
}
/** Iniciais da pessoa. O app não guarda foto de ninguém. */
export function Iniciais({ nome }: { nome: string }) {
  return <i className="iniciais" aria-hidden="true">{nome.trim().split(/\s+/).filter((_, i, l) => !i || i === l.length - 1).map((p) => p[0]).join("").toUpperCase()}</i>;
}
