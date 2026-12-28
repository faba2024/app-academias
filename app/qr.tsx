import QR from "qrcode";

/** QR Code feito no servidor pela biblioteca, só com o endereço recebido. */
export async function CodigoQR({ link, nome }: { link: string; nome: string }) {
  const svg = await QR.toString(link, { type: "svg", margin: 0, errorCorrectionLevel: "M" });
  return <div className="qr" role="img" aria-label={nome} dangerouslySetInnerHTML={{ __html: svg }} />;
}
