import QR from "qrcode";
import { linkDoApp } from "@/lib/site";
import { AcoesDoLink } from "./divulga-acoes";

/** Link, WhatsApp e cartaz com QR Code para os alunos instalarem o app da academia. */
export async function Divulga({ slug, nome }: { slug: string; nome: string }) {
  const link = await linkDoApp(slug), svg = await QR.toString(link, { type: "svg", margin: 0, errorCorrectionLevel: "M" });
  return (
    <div className="divulga">
      <div className="cartaz-app">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/marca/${slug}/icone`} alt="" width={72} height={72} />
        <strong>Baixe o app {nome}</strong>
        {/* SVG feito no servidor pela biblioteca, só com o endereço do app. */}
        <div className="qr" role="img" aria-label="QR Code do app dos alunos" dangerouslySetInnerHTML={{ __html: svg }} />
        <p>Aponte a câmera do celular</p>
        <small>{link.replace(/^https?:\/\//, "")}</small>
      </div>
      <AcoesDoLink link={link} nome={nome} />
    </div>
  );
}
