// Gera o ícone e a tela de abertura do app do iPhone a partir do haltere do sistema. Uso: node ferramentas/arte-da-loja.mjs
// Precisa do Playwright. Quando o sistema tiver nome e logo próprios, troque o desenho aqui e rode de novo.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const arte = new URL("../ios/App/App/Assets.xcassets/", import.meta.url).pathname;
const nav = await chromium.launch();
async function desenha(lado, haltere, ...saidas) {
  const p = await nav.newPage({ viewport: { width: lado, height: lado } });
  await p.setContent(`<body style="margin:0;height:100vh;display:grid;place-items:center;background:#16130F"><svg width="${haltere}" height="${haltere}" viewBox="0 0 32 32"><path d="M5 16h22M9 10v12M23 10v12" stroke="#FAF6F1" stroke-width="3" stroke-linecap="round"/></svg>`);
  for (const s of saidas) await p.screenshot({ path: arte + s });
  await p.close();
}
await desenha(1024, 760, "AppIcon.appiconset/AppIcon-512@2x.png");
await desenha(2732, 560, "Splash.imageset/splash-2732x2732.png", "Splash.imageset/splash-2732x2732-1.png", "Splash.imageset/splash-2732x2732-2.png");
await nav.close();
