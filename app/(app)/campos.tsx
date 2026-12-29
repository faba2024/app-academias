import type { Ficha } from "@/lib/dados";

export const Pessoa = () => (
  <>
    <label className="campo">Nome<input name="nome" required minLength={2} maxLength={80} autoComplete="off" /></label>
    <label className="campo">E-mail<input name="email" type="email" required autoCapitalize="none" autoComplete="off" /></label>
  </>
);
export const Mensalidade = ({ ficha }: { ficha?: Ficha }) => (
  <>
    <label className="campo">WhatsApp com DDD<input name="telefone" type="tel" inputMode="tel" autoComplete="off" defaultValue={ficha?.telefone ?? ""} /></label>
    <div className="lado">
      <label className="campo">Mensalidade em reais<input name="valor" inputMode="decimal" autoComplete="off" defaultValue={ficha?.valor_centavos ? String(ficha.valor_centavos / 100).replace(".", ",") : ""} /></label>
      <label className="campo">Vence dia<input name="dia" type="number" min={1} max={28} required defaultValue={ficha?.dia_vencimento ?? 5} /></label>
    </div>
  </>
);
