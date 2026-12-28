import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // Os logos de exemplo são lidos do disco para virar ícone.
  outputFileTracingIncludes: { "/marca/[slug]/icone": ["./public/logos/*"] },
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
