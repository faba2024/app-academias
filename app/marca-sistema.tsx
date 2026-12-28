/** Símbolo do Treino 4D: um 4 cruzado por uma barra com anilhas. O mesmo desenho está em app/icon.svg. */
export const Simbolo = ({ tam, claro = "#FAF6F1" }: { tam: number; claro?: string }) => (
  <svg width={tam} height={tam} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path d="M38 53V13L22 35.5" stroke={claro} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M8 39h48" stroke="#FFC533" strokeWidth="5" strokeLinecap="round" />
    <path d="M14 30v18M50 30v18" stroke="#FFC533" strokeWidth="7" strokeLinecap="round" />
  </svg>
);
