import type { Academia, Papel } from "@/lib/dados";
import { Moldura } from "./moldura";

export function Pausada({ academia, papel }: { academia: Academia; papel: Papel }) {
  return (
    <Moldura academia={academia}>
      <h1>Acesso pausado</h1>
      <p>{papel === "dono"
        ? "O acesso da sua academia está bloqueado. Fale com o responsável pelo sistema para liberar. Seus dados continuam guardados."
        : "O app desta academia está pausado no momento. Fale com a recepção."}</p>
    </Moldura>
  );
}
