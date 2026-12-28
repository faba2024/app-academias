export const reais = (centavos: number) => (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/\u00a0/g, " ");
export const hoje = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
export const diaMes = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
export const diasDesde = (d: string) => Math.round((Date.parse(hoje()) - Date.parse(d.slice(0, 10))) / 864e5);
export const nomeMes = (d: string) => new Date(`${d.slice(0, 7)}-15T12:00:00Z`).toLocaleDateString("pt-BR", { month: "long", timeZone: "UTC" });
export const quilos = (n: number) => `${n.toLocaleString("pt-BR")} kg`;
export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
export const primeiro = (nome: string) => nome.trim().split(/\s+/)[0];
/** "22,5" vira 22.5. Vazio vira null. Inválido vira undefined. */
export function numero(t: string) {
  const s = t.trim().replace(",", ".");
  if (!s) return null;
  return /^\d{1,6}(\.\d{1,2})?$/.test(s) ? Number(s) : undefined;
}
export const zap = (telefone: string, texto: string) => `https://wa.me/55${telefone}?text=${encodeURIComponent(texto)}`;
export const limpa = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function saudacao() {
  const h = Number(new Date().toLocaleString("en-GB", { hour: "2-digit", hour12: false, timeZone: "America/Sao_Paulo" }));
  return h >= 5 && h < 12 ? "Bom dia" : h >= 12 && h < 18 ? "Boa tarde" : "Boa noite";
}
export function idade(nascimento: string, dia = hoje()) {
  return Number(dia.slice(0, 4)) - Number(nascimento.slice(0, 4)) - (dia.slice(5) < nascimento.slice(5) ? 1 : 0);
}
