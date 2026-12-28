"use client";
import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { limpa } from "@/lib/formato";
import { comoEntra, entraPorNome } from "@/lib/login";

export type Retorno = { erro?: string; ok?: string; acesso?: { nome: string; email: string; senha: string; endereco: string; telefone?: string } } | null;
type Acao = (antes: Retorno, dados: FormData) => Promise<Retorno>;

/** Formulário que mostra o resultado e não apaga o que foi digitado quando dá erro. */
export function Formulario({ acao, botao, children, simples, limparAoSalvar }: { acao: Acao; botao: string; children?: ReactNode; simples?: boolean; limparAoSalvar?: boolean }) {
  const [volta, enviar, enviando] = useActionState(async (a: Retorno, d: { dados: FormData; form: HTMLFormElement }) => {
    const r = await acao(a, d.dados);
    if (limparAoSalvar && !r?.erro) d.form.reset();
    return r;
  }, null);
  return (
    <form className="ficha" onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget, dados = new FormData(form); startTransition(() => enviar({ dados, form })); }}>
      {children}
      {volta?.erro && <p className="erro" role="alert">{volta.erro}</p>}
      <button className={simples ? "botao simples" : "botao"} disabled={enviando}>{enviando ? "Aguarde" : botao}</button>
      {volta?.ok && !enviando && <p role="status" className="certo">{volta.ok}</p>}
      {volta?.acesso && <Acesso {...volta.acesso} />}
    </form>
  );
}

/** Senha provisória: aparece uma vez só, para a recepção passar para a pessoa. */
function Acesso({ nome, email, senha, endereco, telefone }: NonNullable<NonNullable<Retorno>["acesso"]>) {
  const [copiado, setCopiado] = useState(false), caixa = useRef<HTMLDivElement>(null);
  // Com chaves: nos navegadores novos scrollIntoView devolve uma promessa, e o React quebraria ao tentar usá-la como limpeza.
  useEffect(() => { caixa.current?.scrollIntoView({ block: "center" }); }, [senha]);
  const rotulo = entraPorNome(email) ? "Nome" : "E-mail";
  const texto = `Oi, ${nome.split(" ")[0]}! Seu acesso ao app:\n${endereco}\n${rotulo}: ${comoEntra(email)}\nSenha: ${senha}\nNo primeiro acesso você cria a sua senha.`;
  return (
    <div className="bloco" role="status" ref={caixa}>
      <strong>Acesso de {nome}</strong>
      <dl className="dados"><div><dt>{rotulo}</dt><dd>{comoEntra(email)}</dd></div><div><dt>Senha</dt><dd>{senha}</dd></div></dl>
      <p>Anote ou envie agora. Por segurança, esta senha não aparece de novo.</p>
      <div className="fila">
        <button type="button" className="botao inverso" onClick={async () => { try { await navigator.clipboard.writeText(texto); setCopiado(true); } catch { setCopiado(false); } }}>{copiado ? "Copiado" : "Copiar mensagem"}</button>
        {telefone && <a className="botao inverso" target="_blank" rel="noreferrer" href={`https://wa.me/55${telefone}?text=${encodeURIComponent(texto)}`}>Enviar no WhatsApp</a>}
      </div>
    </div>
  );
}

/** Botão de ação única. Com "confirma", pede um segundo toque. */
export function BotaoAcao({ acao, nome, confirma, cheio }: { acao: Acao; nome: string; confirma?: string; cheio?: boolean }) {
  const [volta, enviar, enviando] = useActionState(acao, null), [perguntando, setPerguntando] = useState(false);
  const vai = () => { setPerguntando(false); startTransition(() => enviar(new FormData())); };
  const classe = cheio ? "botao" : "botao simples";
  return (
    <div className="acao">
      {perguntando ? (
        <div className="fila"><span>{confirma}</span><button type="button" className="botao" onClick={vai}>Confirmar</button><button type="button" className="botao simples" onClick={() => setPerguntando(false)}>Cancelar</button></div>
      ) : <button type="button" className={classe} disabled={enviando} onClick={() => (confirma ? setPerguntando(true) : vai())}>{enviando ? "Aguarde" : nome}</button>}
      {volta?.erro && <p className="erro" role="alert">{volta.erro}</p>}
      {volta?.acesso && <Acesso {...volta.acesso} />}
    </div>
  );
}

/** Busca em uma lista já montada no servidor, com filtros opcionais. Começa no primeiro filtro; quem digita busca em todos. */
export function Busca({ rotulo, linhas, filtros = [] }: { rotulo: string; linhas: { id: string; texto: string; marcas?: string[]; corpo: ReactNode }[]; filtros?: string[] }) {
  const [busca, setBusca] = useState(""), [filtro, setFiltro] = useState(filtros[0]);
  const palavras = limpa(busca).split(/\s+/).filter(Boolean), achados = linhas.filter((l) => (palavras.length > 0 || !filtro || l.marcas?.includes(filtro)) && palavras.every((p) => limpa(l.texto).includes(p)));
  const conta = (f: string) => linhas.filter((l) => l.marcas?.includes(f)).length;
  return (
    <>
      <div className="filtros ficha">
        <label className="campo">{rotulo}<input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} /></label>
        {filtros.length > 0 && <div className="fila grupos" role="group" aria-label="Filtrar">
          {filtros.filter((f) => conta(f)).map((f) => <button key={f} type="button" aria-pressed={!palavras.length && f === filtro} onClick={() => { setBusca(""); setFiltro(f); }}>{f} {conta(f)}</button>)}
        </div>}
      </div>
      <ul className="lista gente">{achados.map((l) => <li key={l.id}>{l.corpo}</li>)}</ul>
      <p role="status" className="suave">{achados.length ? "" : "Ninguém encontrado."}</p>
    </>
  );
}
