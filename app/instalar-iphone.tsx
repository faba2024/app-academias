"use client";
import { useEffect, useRef, useState } from "react";
import { Icone } from "./icones";

type Onde = "novo" | "antigo" | "chrome" | "outro" | "dentro";
/** Qual navegador do iPhone está aberto. No Safari 26 o Compartilhar foi para dentro dos três pontinhos. */
function onde(a: string): Onde {
  if (/Instagram|FBAN|FBAV|FB_IAB|WhatsApp|TikTok|musical_ly|BytedanceWebview|Line\/|Snapchat|GSA\//i.test(a)) return "dentro";
  if (/CriOS/.test(a)) return "chrome";
  if (/FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo/.test(a)) return "outro";
  const v = a.match(/Version\/(\d+)/);
  return !v ? "dentro" : Number(v[1]) >= 26 ? "novo" : "antigo";
}

/** A Apple não deixa um site instalar sozinho. O botão abre o caminho certo para o navegador da pessoa, com os mesmos desenhos que ela vai ver. */
export function InstalarIphone() {
  const [aberto, setAberto] = useState(false), [copiado, setCopiado] = useState<boolean | null>(null), janela = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (aberto) janela.current?.showModal(); }, [aberto]);
  const lugar = aberto ? onde(navigator.userAgent) : "novo";
  const copia = async () => { try { await navigator.clipboard.writeText(location.href); setCopiado(true); } catch { setCopiado(false); } };
  return (
    <>
      <button type="button" className="botao" onClick={() => setAberto(true)}>Instalar no iPhone</button>
      {aberto && <dialog ref={janela} className="guia" aria-label="Instalar no iPhone" onClose={() => setAberto(false)} onClick={(e) => { if (e.target === e.currentTarget) janela.current?.close(); }}>
        <div className="guia-miolo">
          <div className="titulo"><h2>{lugar === "dentro" ? "Abra no Safari" : "Falta pouco"}</h2><button type="button" className="redondo" aria-label="Fechar" onClick={() => janela.current?.close()}><Icone nome="fecha" /></button></div>
          {lugar === "dentro" ? <>
            <p>Você abriu o link dentro de outro aplicativo, e ali o iPhone não mostra a opção de instalar.</p>
            <ol className="guia-passos">
              <li><i><Icone nome="copiar" tam={26} /></i><span>Copie o link<small>Toque no botão aqui embaixo.</small></span></li>
              <li><i><Icone nome="bussola" tam={26} /></i><span>Abra o Safari e cole o link<small>O Safari é o ícone da bússola azul.</small></span></li>
              <li><i><Icone nome="celular" tam={26} /></i><span>Toque em Instalar no iPhone de novo</span></li>
            </ol>
            <button type="button" className="botao" onClick={copia}>{copiado ? "Link copiado" : "Copiar link"}</button>
            {copiado === false && <p role="alert">Não deu para copiar sozinho. Segure o dedo neste endereço e copie: <b className="endereco">{location.href}</b></p>}
          </> : <>
            <ol className="guia-passos">
              {lugar === "novo" && <li><i><Icone nome="pontos" tam={26} /></i><span>Toque nos três pontinhos<small>Ficam ao lado do endereço do site. Se o quadrado com a seta já aparecer, vá direto nele.</small></span></li>}
              <li><i><Icone nome="compartilhar" tam={26} /></i><span>Toque em Compartilhar<small>{lugar === "chrome" ? "Fica ao lado do endereço, no alto da tela." : lugar === "outro" ? "Fica no menu do navegador. Se não achar, abra esta página no Safari." : lugar === "novo" ? "É o quadrado com a seta para cima." : "É o quadrado com a seta para cima, na barra do Safari."}</small></span></li>
              <li><i><Icone nome="maisquadro" tam={26} /></i><span>Adicionar à Tela de Início<small>Arraste a lista para cima até achar. Se não estiver lá, toque em Editar Ações, no fim da lista.</small></span></li>
              <li><i><Icone nome="certo" tam={26} /></i><span>Toque em Adicionar<small>O ícone aparece junto com os seus outros aplicativos.</small></span></li>
            </ol>
            <button type="button" className="botao" onClick={() => janela.current?.close()}>Entendi, vou fazer</button>
          </>}
          <p className="suave nota">Só se faz uma vez. Depois é só tocar no ícone, como em qualquer aplicativo.</p>
        </div>
      </dialog>}
    </>
  );
}
