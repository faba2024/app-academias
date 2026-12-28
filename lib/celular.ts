import { Capacitor } from "@capacitor/core";
import { avisosDaSemana } from "./lembretes";

// Recursos do celular que só existem no app da loja. No navegador, tudo aqui vira "não faz nada" ou usa o que o navegador tem.
export const nativo = () => Capacitor.isNativePlatform();
// Devolve dentro de um objeto: o plugin solto responde a qualquer nome, até "then", e o await o confundiria com uma promessa.
const avisos = async () => ({ a: (await import("@capacitor/local-notifications")).LocalNotifications });

/** Vibra no iPhone pelo app da loja; no Android, pelo navegador. */
export function vibrar(padrao: number | number[]) {
  if (!nativo()) { navigator.vibrate?.(padrao); return; }
  void import("@capacitor/haptics").then(({ Haptics, NotificationType }) => Haptics.notification({ type: NotificationType.Success })).catch(() => {});
}
/** Pergunta uma vez só. O iPhone lembra a resposta. */
export async function podeAvisar() {
  try { const { a } = await avisos(), p = await a.checkPermissions(); return (p.display.startsWith("prompt") ? await a.requestPermissions() : p).display === "granted"; } catch (e) { console.warn("Permissão de aviso:", e); return false; }
}

const DESCANSO = 200, LEMBRETES = [0, 1, 2, 3, 4, 5, 6].map((d) => 100 + d);
let vez = 0;
/** Avisa o fim do descanso mesmo com a tela apagada. Zero cancela. */
export async function avisarDescanso(ate: number) {
  if (!nativo()) return;
  const minha = ++vez;
  try {
    const { a } = await avisos();
    await a.cancel({ notifications: [{ id: DESCANSO }] });
    if (!ate || !(await podeAvisar()) || minha !== vez || ate - Date.now() < 1000) return;
    await a.schedule({ notifications: [{ id: DESCANSO, title: "Fim do descanso", body: "Hora da próxima série.", schedule: { at: new Date(ate), allowWhileIdle: true } }] });
  } catch (e) { console.warn("Aviso de descanso:", e); }
}

const CHAVE = "lembrete";
export const horaDoLembrete = () => { try { return localStorage.getItem(CHAVE); } catch { return null; } };
/** Marca um aviso por semana para cada dia de treino. Sem hora, desliga. */
export async function lembrarTreinos(hora: string | null, dias: { dia: number; treino: string }[]) {
  const { a } = await avisos();
  await a.cancel({ notifications: LEMBRETES.map((id) => ({ id })) });
  if (!hora) { localStorage.removeItem(CHAVE); return; }
  await a.schedule({ notifications: avisosDaSemana(hora, dias) });
  localStorage.setItem(CHAVE, hora);
}
/** Quem sai da conta não continua recebendo lembretes. */
export async function esquecerAvisos() {
  if (!nativo() || !horaDoLembrete()) return;
  await lembrarTreinos(null, []).catch(() => {});
}
/** Letras do relógio claras em fundo escuro, e o contrário. */
export async function corDoRelogio(fundoEscuro: boolean) {
  if (!nativo()) return;
  const { StatusBar, Style } = await import("@capacitor/status-bar");
  await StatusBar.setStyle({ style: fundoEscuro ? Style.Dark : Style.Light }).catch(() => {});
}
