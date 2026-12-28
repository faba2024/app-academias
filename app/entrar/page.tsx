import { configurado } from "@/lib/ambiente";
import { destinoSeguro } from "@/lib/destino";
import { Formulario } from "./formulario";

export const dynamic = "force-dynamic";

export default async function Entrar({ searchParams }: { searchParams: Promise<{ volta?: string | string[] }> }) {
  const volta = destinoSeguro((await searchParams).volta);
  return (
    <div className="tela">
      <main className="miolo entrada">
        <div className="abre">
          <h1>Entrar</h1>
          <p className="suave">Use o e-mail e a senha que a academia passou para você.</p>
        </div>
        {configurado() ? <Formulario volta={volta} /> : (
          <div className="painel" role="alert">
            <h2>Falta configurar</h2>
            <p>Preencha SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY no arquivo .env.local e ligue o app de novo.</p>
          </div>
        )}
      </main>
    </div>
  );
}
