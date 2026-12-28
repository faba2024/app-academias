import Link from "next/link";
export default function NaoEncontrada() {
  return (
    <div className="tela"><main className="miolo entrada">
      <h1>Página não encontrada</h1>
      <p>O endereço não existe ou você não tem acesso a ele.</p>
      <p><Link href="/" style={{ color: "inherit", display: "inline-flex", alignItems: "center", minHeight: 44 }}>Voltar ao início</Link></p>
    </main></div>
  );
}
