// Ícones de linha do menu e dos botões. Sempre acompanham um nome escrito ou um aria-label.
const TRACOS = {
  inicio: "M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z",
  treino: "M3 9v6M6 6.5v11M18 6.5v11M21 9v6M6 12h12",
  exercicios: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  evolucao: "M4 20h16M6 16l4-5 4 3 5-8M15 6h4v4",
  conta: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.8-3.8 3.800-5.500 7.500-5.500s6.700 1.700 7.500 5.500",
  alunos: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c.5-3.500 3-5 6.500-5s6 1.500 6.500 5M16 4.300a3.500 3.500 0 0 1 0 6.400M18 15.300c2 .7 3.200 2.300 3.500 4.700",
  equipe: "M8 4h8v4H8zM5 6H4v15h16V6h-1M8 13h8M8 17h5",
  chama: "M12 3c1 3.500 5.500 5.500 5.500 10.500a5.500 5.500 0 0 1-11 0C6.500 11 8 9.500 8.500 8c1.200.8 1.800 1.800 2 3C12 9 12.500 6 12 3z",
  relogio: "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2.500 2M9.500 2h5",
  anilha: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z",
  mao: "M7 12V6a1.500 1.500 0 0 1 3 0v5V4.500a1.500 1.500 0 0 1 3 0V11V6a1.500 1.500 0 0 1 3 0v7V9.500a1.500 1.500 0 0 1 3 0V15a6 6 0 0 1-6 6h-1c-2.500 0-4-1-5.200-3L4 13.800c-.8-1.500 1-2.600 2-1.400z",
  aviso: "M4 10v4h3l8 4.500v-13L7 10zM18.500 9.500a3.500 3.500 0 0 1 0 5M7 14l1.500 5.500",
  coracao: "M12 20C5 15.500 3.500 12 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 3-1.500 6.500-8.500 11z",
  certo: "M5 12.500l4.500 4.500L19 7.500",
  fecha: "M6 6l12 12M18 6L6 18",
  volta: "M15 5l-7 7 7 7",
  vai: "M9 5l7 7-7 7",
  play: "M8 5l11 7-11 7z",
  mais: "M12 5v14M5 12h14",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2",
  celular: "M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2",
  conversa: "M4 5h16v11H10l-4 4v-4H4z",
  gota: "M12 3.5c3.500 4 6 7 6 10.200a6 6 0 0 1-12 0c0-3.200 2.500-6.200 6-10.200z",
  corrida: "M13 3L5 13.500h6L10 21l8-10.500h-6z",
  agenda: "M5 6h14v14H5zM5 10.500h14M9 3.500V7M15 3.500V7",
  balanca: "M5 4h14v16H5zM8 8.500a5.500 5.500 0 0 1 8 0M12 11.500l1.500-3.500",
  prancheta: "M8 5H5.500v15.500h13V5H16M8 3.500h8v4H8zM8.500 12h7M8.500 16h5",
  trofeu: "M7 4h10v5a5 5 0 0 1-10 0zM7 6H3.500c0 3 1.500 4.500 4 5M17 6h3.500c0 3-1.500 4.500-4 5M12 14v4M8 20.500h8M9.500 18h5",
} as const;
export type NomeIcone = keyof typeof TRACOS;
export function Icone({ nome, tam = 24 }: { nome: NomeIcone; tam?: number }) {
  return <svg className="icone" width={tam} height={tam} viewBox="0 0 24 24" aria-hidden="true"><path d={TRACOS[nome]} /></svg>;
}
