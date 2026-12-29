/** Símbolo provisório: o I de Império como coluna, com anilhas no topo e na base. O mesmo desenho está em app/icon.svg. Troque quando o logo oficial chegar. */
export const Simbolo = ({ tam = 32, cor = "#FF8A3D" }: { tam?: number; cor?: string }) => (
  <svg width={tam} height={tam} viewBox="0 0 64 64" fill={cor} aria-hidden="true">
    <path d="M10 6h44v8H10zM17 17h30v6H17zM25 26h14v12H25zM17 41h30v6H17zM10 50h44v8H10z" />
  </svg>
);
