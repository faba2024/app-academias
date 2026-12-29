import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // Links e atalhos de quando o app atendia várias academias.
  async redirects() {
    const vai = (source: string, destination: string) => ({ source, destination, permanent: false });
    return [
      ...["app-academias-equipe.vercel.app", "app-academias-painel.vercel.app"].map((value) => ({ source: "/:tela*", has: [{ type: "host" as const, value }], destination: "https://app-academias.vercel.app/:tela*", permanent: false })),
      vai("/cadastro/vulcao", "/baixar"), vai("/cadastro/mare", "/baixar"), vai("/baixar/:resto+", "/baixar"), vai("/a/:academia", "/"), vai("/a/:academia/:tela*", "/:tela*"), vai("/app", "/"), vai("/painel", "/"), vai("/sistema/:resto*", "/"),
    ];
  },
  async headers() {
    return [{
      // A pasta do 4D leva um código do conteúdo, então o celular pode guardar para sempre.
      source: "/4d/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    }, {
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    }];
  },
};
export default config;
