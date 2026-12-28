import { linkDaEquipe, linkDoApp } from "@/lib/site";
import { AcoesDoLink } from "./divulga-acoes";
import { CodigoQR } from "./qr";

/** Link, WhatsApp e cartaz com QR Code para instalar o app da academia: o dos alunos ou o da equipe. */
export async function Divulga({ slug, nome, equipe }: { slug: string; nome: string; equipe?: boolean }) {
  const link = await (equipe ? linkDaEquipe : linkDoApp)(slug);
  return (
    <div className={equipe ? "divulga some-no-papel" : "divulga"}>
      <div className="cartaz-app">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/marca/${slug}/icone${equipe ? "?equipe=1" : ""}`} alt="" width={72} height={72} />
        <strong>{equipe ? `App da equipe ${nome}` : `Baixe o app ${nome}`}</strong>
        <CodigoQR link={link} nome={equipe ? "QR Code do app da equipe" : "QR Code do app dos alunos"} />
        <p>Aponte a câmera do celular</p>
        <small>{link.replace(/^https?:\/\//, "")}</small>
      </div>
      <AcoesDoLink link={link} nome={nome} equipe={equipe} />
    </div>
  );
}
