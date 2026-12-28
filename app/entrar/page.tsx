import { configurado } from "@/lib/ambiente";
import { Formulario } from "./formulario";

export const dynamic = "force-dynamic";

export default function Entrar() {
  return (
    <div className="tela">
      <main className="miolo entrada">
        <div className="abre">
          <h1>Entrar</h1>
          <p className="suave">Use o e-mail e a senha que a academia passou para você.</p>
        </div>
        {configurado() ? <Formulario /> : (
          <div className="painel" role="alert">
            <h2>Falta configurar</h2>
            <p>Preencha SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY no arquivo .env.local e ligue o app de novo.</p>
          </div>
        )}
      </main>
    </div>
  );
}
