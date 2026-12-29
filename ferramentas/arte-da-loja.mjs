// Gera o ícone e a tela de abertura do app do iPhone a partir de app/icon.svg. Uso: node ferramentas/arte-da-loja.mjs
// Precisa do Playwright. Mudou o símbolo? Rode de novo.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const arte = new URL("../ios/App/App/Assets.xcassets/", import.meta.url).pathname;
const simbolo = readFileSync(new URL("../app/icon.svg", import.meta.url), "utf8");
const nav = await chromium.launch();
async function desenha(lado, tam, ...saidas) {
  const p = await nav.newPage({ viewport: { width: lado, height: lado } });
  await p.setContent(`<body style="margin:0;height:100vh;display:grid;place-items:center;background:#5C0F36"><div style="width:${tam}px;height:${tam}px">${simbolo}</div>`);
  for (const s of saidas) await p.screenshot({ path: arte + s });
  await p.close();
}
await desenha(1024, 1000, "AppIcon.appiconset/AppIcon-512@2x.png");
await desenha(2732, 640, "Splash.imageset/splash-2732x2732.png", "Splash.imageset/splash-2732x2732-1.png", "Splash.imageset/splash-2732x2732-2.png");
await nav.close();
