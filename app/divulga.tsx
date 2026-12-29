import { NOME } from "@/lib/marca";
import { AcoesDoLink } from "./divulga-acoes";
import { CodigoQR } from "./qr";
import { Simbolo } from "./marca";

/** Link, WhatsApp e cartaz com QR Code: o app para os alunos ou a criação de conta da equipe. */
export function Divulga({ link, equipe }: { link: string; equipe?: boolean }) {
  return (
    <div className={equipe ? "divulga some-no-papel" : "divulga"}>
      <div className="cartaz-app">
        <span className="cartaz-marca"><Simbolo tam={52} /></span>
        <strong>{equipe ? "Conta da equipe" : `Baixe o app da ${NOME}`}</strong>
        <CodigoQR link={link} nome={equipe ? "QR Code para criar conta na equipe" : "QR Code do app"} />
        <p>Aponte a câmera do celular</p>
        <small>{link.replace(/^https?:\/\//, "").replace(/\?.*/, "")}</small>
      </div>
      <AcoesDoLink link={link} equipe={equipe} />
    </div>
  );
}
