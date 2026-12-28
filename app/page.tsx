import Link from "next/link";
import { redirect } from "next/navigation";
import { eu, minhaEspera } from "@/lib/dados";
import { Moldura } from "./moldura";

export default async function Inicio() {
  const { donoSistema, vinculos } = await eu();
  if (donoSistema) redirect("/sistema");
  if (vinculos.length === 1) redirect(`/a/${vinculos[0].academias.slug}`);
  if (!vinculos.length) {
    if ((await minhaEspera()).length) redirect("/espera");
    return (
      <Moldura>
        <h1>Sem academia</h1>
        <p>Seu login não está ligado a nenhuma academia no momento. Fale com a recepção.</p>
      </Moldura>
    );
  }
  return (
    <Moldura>
      <h1>Escolha a academia</h1>
        <ul className="lista">
          {vinculos.map((v) => <li key={v.id}><Link href={`/a/${v.academias.slug}`}>{v.academias.nome}</Link></li>)}
        </ul>
    </Moldura>
  );
}
