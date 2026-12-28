// Transforma as cores escolhidas pela academia em variáveis CSS que dá para ler com qualquer escolha.
export type CoresAcademia = { cor_fundo: string; cor_painel: string; cor_texto: string; cor_destaque: string };
type RGB = [number, number, number];
const ESCURO = "#16130F", CLARO = "#FFFFFF", MINIMO = 4.5;

const rgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const hex = (c: RGB) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
export const mistura = (a: string, b: string, t: number) => {
  const x = rgb(a), y = rgb(b);
  return hex(x.map((v, i) => v + (y[i] - v) * t) as RGB);
};
const luz = (h: string) => {
  const [r, g, b] = rgb(h).map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contraste = (a: string, b: string) => {
  const x = luz(a), y = luz(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
/** Mantém a cor se der para ler sobre o fundo; se não, troca por escuro ou claro, o que contrastar mais. */
const legivel = (cor: string, fundo: string) => {
  if (contraste(cor, fundo) >= MINIMO) return cor;
  // Preto ou branco puro sempre chegam a 4,5 em um dos dois.
  if (contraste(ESCURO, fundo) >= MINIMO) return ESCURO;
  return contraste(CLARO, fundo) >= MINIMO ? CLARO : "#000000";
};
const suave = (texto: string, fundo: string) => {
  for (let t = 0.35; t > 0; t -= 0.05) {
    const c = mistura(texto, fundo, t);
    if (contraste(c, fundo) >= MINIMO) return c;
  }
  return texto;
};

export function variaveis(c: CoresAcademia) {
  const texto = legivel(c.cor_texto, c.cor_fundo), textoPainel = legivel(c.cor_texto, c.cor_painel);
  return {
    "--fundo": c.cor_fundo,
    "--painel": c.cor_painel,
    "--texto": texto,
    "--suave": suave(texto, c.cor_fundo),
    "--texto-painel": textoPainel,
    "--suave-painel": suave(textoPainel, c.cor_painel),
    "--linha": mistura(c.cor_painel, textoPainel, 0.18),
    "--foto": mistura(c.cor_painel, textoPainel, luz(c.cor_painel) < 0.2 ? 0.2 : 0.07),
    "--destaque": c.cor_destaque,
    "--destaque-painel": legivel(c.cor_destaque, c.cor_painel),
    "--no-destaque": legivel(c.cor_texto, c.cor_destaque),
    colorScheme: luz(c.cor_fundo) < 0.2 ? "dark" : "light",
  };
}

/** Sugere fundo, painel e texto a partir da cor principal, em versão escura ou clara. */
export function paleta(destaque: string, escuro: boolean): CoresAcademia {
  const base = escuro ? ["#141414", "#222222", "#F8F8F8"] : ["#F4F4F4", "#FFFFFF", "#151515"];
  return {
    cor_fundo: mistura(base[0], destaque, escuro ? 0.05 : 0.06), cor_painel: escuro ? mistura(base[1], destaque, 0.06) : base[1],
    cor_texto: mistura(base[2], destaque, escuro ? 0.03 : 0.12), cor_destaque: destaque.toUpperCase(),
  };
}
