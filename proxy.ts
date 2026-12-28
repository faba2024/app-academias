import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { ambiente, configurado, opcoesCookie } from "./lib/ambiente";
import { destinoSeguro } from "./lib/destino";
import { eNativo } from "./lib/nativo";

// Renova o login e manda quem não entrou para /entrar. A proteção dos dados está no banco (RLS), não aqui.
export async function proxy(pedido: NextRequest) {
  const naEntrada = ["/entrar", "/app"].includes(pedido.nextUrl.pathname);
  const paraEntrada = () => {
    // No app da loja, quem abre sem academia escolhe uma antes de entrar.
    if (pedido.nextUrl.pathname === "/" && eNativo(pedido.headers.get("user-agent"))) return NextResponse.redirect(new URL("/app", pedido.url));
    const destino = new URL("/entrar", pedido.url), volta = destinoSeguro(pedido.nextUrl.pathname);
    if (volta) destino.searchParams.set("volta", volta);
    if (volta && pedido.nextUrl.searchParams.has("equipe")) {
      destino.searchParams.set("equipe", "1");
      const c = pedido.nextUrl.searchParams.get("c");
      if (c) destino.searchParams.set("c", c);
    }
    return NextResponse.redirect(destino);
  };
  if (!configurado()) return naEntrada ? NextResponse.next() : paraEntrada();

  let resposta = NextResponse.next({ request: pedido });
  const { url, chave } = ambiente();
  const sb = createServerClient(url, chave, {
    cookieOptions: opcoesCookie,
    cookies: {
      getAll: () => pedido.cookies.getAll(),
      setAll: (lista, cabecalhos) => {
        for (const { name, value } of lista) pedido.cookies.set(name, value);
        resposta = NextResponse.next({ request: pedido });
        for (const { name, value, options } of lista) resposta.cookies.set(name, value, options);
        for (const [k, v] of Object.entries(cabecalhos)) resposta.headers.set(k, v);
      },
    },
  });
  const { data } = await sb.auth.getClaims();
  if (data?.claims || naEntrada) return resposta;

  const saida = paraEntrada();
  for (const c of resposta.cookies.getAll()) saida.cookies.set(c);
  return saida;
}

export const config = { matcher: ["/((?!_next/static|_next/image|logos/|fotos/|marca/|baixar/|cadastro/|privacidade$|ajuda$|painel|4d/|favicon.ico|icon.svg).*)"] };
