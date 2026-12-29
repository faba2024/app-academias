/** Percentual de gordura por três dobras (Jackson e Pollock, 1978 e 1980) com a fórmula de Siri. Devolve nulo se faltar dado ou se o número não fizer sentido. */
export function gorduraPorDobras(sexo: "homem" | "mulher", idade: number | null, dobras: (number | null)[]) {
  if (!idade || idade < 18 || idade > 90 || dobras.length !== 3 || dobras.some((d) => !d || d < 2 || d > 90)) return null;
  const s = dobras.reduce<number>((t, d) => t + d!, 0);
  const densidade = sexo === "homem" ? 1.10938 - 0.0008267 * s + 0.0000016 * s * s - 0.0002574 * idade : 1.0994921 - 0.0009929 * s + 0.0000023 * s * s - 0.0001392 * idade;
  const g = Math.round((495 / densidade - 450) * 10) / 10;
  return g >= 2 && g <= 70 ? g : null;
}
