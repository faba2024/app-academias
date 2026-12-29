import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";
import { NOME, CURTO, PRETO } from "@/lib/marca";
import { Nativo } from "./nativo";

export const metadata: Metadata = {
  title: { default: NOME, template: `%s | ${CURTO}` }, robots: { index: false, follow: false },
  manifest: "/manifesto", icons: { icon: "/marca/icone-512.png", apple: "/marca/icone-180.png" }, appleWebApp: { capable: true, title: CURTO, statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: PRETO };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="pt-BR"><body>{children}<Nativo /></body></html>;
}
