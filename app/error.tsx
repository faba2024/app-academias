"use client";
export default function Erro() {
  return (
    <div className="tela"><main className="miolo entrada">
      <h1>Algo deu errado</h1>
      <p>Não foi possível carregar esta tela. Confira a internet e tente de novo.</p>
      <button className="botao" onClick={() => location.reload()}>Tentar de novo</button>
    </main></div>
  );
}
