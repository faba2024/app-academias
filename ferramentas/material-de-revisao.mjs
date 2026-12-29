// Gera o PDF para o profissional de educação física revisar exercícios e treinos prontos.
// Uso: node ferramentas/material-de-revisao.mjs saida.pdf   (precisa do Playwright)
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const le = (p) => readFileSync(new URL(p, import.meta.url)), { lista } = JSON.parse(le("../lib/exercicios.json"));
const fonte = String(le("../lib/programas.ts")), programas = new Function(`return ${fonte.match(/PROGRAMAS[^=]*=\s*(\[[\s\S]*?\n\]);/)[1]}`)();
const t = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]), foto = (id) => `data:image/webp;base64,${le(`../public/fotos/${id}.webp`).toString("base64")}`;
const nome = (id) => lista.find((e) => e.id === id).nome, dose = (d) => `${d[0]} séries de ${d[1]}, descanso ${d[2]}`;
const OBJ = { massa: "ganhar massa", emagrecer: "emagrecer", condicionamento: "ter mais fôlego", saude: "saúde e bem-estar" }, NIV = { comecando: "começando", treino: "já treina", avancado: "treina há anos" };
const marca = `<p class="marca"><i></i>Aprovado <i></i>Precisa mudar: <u></u></p><p class="linha"></p>`;
const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>
@page { size: A4; margin: 14mm; } * { box-sizing: border-box; margin: 0; } body { font: 11pt/1.4 Barlow, "Liberation Sans", Arial, sans-serif; color: #1E0C15; }
h1 { font-size: 28pt; line-height: 1.1; } h2 { font-size: 18pt; margin: 0 0 3mm; } h3 { font-size: 13pt; } section { break-before: page; } p + p { margin-top: 2mm; } ol, ul { padding-left: 5mm; }
.ex { break-inside: avoid; border-top: .3mm solid #999; padding: 4mm 0; } .topo { display: grid; grid-template-columns: 38mm 1fr; gap: 5mm; } .topo img { width: 38mm; height: 38mm; object-fit: cover; border-radius: 2mm; }
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; margin-top: 2mm; font-size: 10pt; } .suave { color: #4A5359; } .marca { display: flex; align-items: center; gap: 2mm; margin-top: 3mm; font-weight: 600; } .marca i { width: 4.5mm; height: 4.5mm; border: .4mm solid #1E0C15; margin-left: 3mm; } .marca i:first-child { margin-left: 0; } .marca u { flex: 1; align-self: end; border-bottom: .3mm solid #999; } .linha { height: 7mm; border-bottom: .3mm solid #999; } .campo { margin-top: 9mm; border-top: .3mm solid #1E0C15; padding-top: 1mm; }
</style><h1>Academia Império</h1><h2>Revisão dos exercícios e treinos prontos</h2>
<p>Este material é para um profissional de educação física com registro no CREF. São ${lista.length} exercícios e ${programas.length} programas de treino que aparecem no app dos alunos. Nenhum foi revisado por um profissional até agora.</p>
<h3 style="margin-top:8mm">Como revisar</h3><ol><li>Leia o exercício e veja o movimento em 4D no app, em Exercícios.</li><li>Confira a posição, os passos, os erros comuns e a sugestão de séries.</li><li>Marque Aprovado, ou Precisa mudar e escreva o que mudar.</li><li>Faça o mesmo com os treinos prontos, no final.</li><li>Preencha e assine a última página.</li></ol>
<p style="margin-top:6mm">Preste atenção em especial no que pode machucar: amplitude, posição da coluna e dos joelhos, e quantidade para quem está começando.</p>
<section><h2>Exercícios</h2>${lista.map((e, i) => `<div class="ex"><div class="topo"><img src="${foto(e.id)}"><div><h3>${i + 1}. ${t(e.nome)}</h3><p class="suave">${t(e.grupo)}. ${t(e.aparelho)}</p><p>Trabalha: ${t(e.trabalha)}</p><p>Sugestão: ${t(dose(e.dose))}</p></div></div><div class="cols"><div><b>Passos</b><ol>${e.passos.map((p) => `<li>${t(p)}</li>`).join("")}</ol></div><div><b>Erros comuns</b><ul>${e.erros.map((r) => `<li><b>${t(r.nome)}.</b> ${t(r.porque)} ${t(r.corrige)}</li>`).join("")}</ul></div></div>${marca}</div>`).join("")}</section>
<section><h2>Treinos prontos</h2><p>As séries e repetições são as sugeridas em cada exercício.</p>${programas.map((p) => `<div class="ex"><h3>${t(p.nome)}</h3><p>${t(p.texto)}</p><p class="suave">Para: ${p.objetivos.map((o) => OBJ[o]).join(", ")}. Experiência: ${p.niveis.map((n) => NIV[n]).join(", ")}.</p><ul>${p.treinos.map((x) => `<li><b>${t(x.nome)}:</b> ${x.exercicios.map((id) => t(nome(id))).join(", ")}</li>`).join("")}</ul>${marca}</div>`).join("")}</section>
<section><h2>Quem revisou</h2><p>Revisei os itens marcados neste material. Os marcados como Aprovado podem aparecer no app com o meu nome e o meu registro.</p><p class="campo" style="margin-top:18mm">Nome completo</p><p class="campo">CREF</p><p class="campo">Data</p><p class="campo" style="margin-top:22mm">Assinatura</p></section></html>`;
const nav = await chromium.launch(), p = await nav.newPage();
await p.setContent(html, { waitUntil: "load" });
await p.pdf({ path: process.argv[2] ?? "revisao.pdf", preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: `<div style="font-size:8px;width:100%;text-align:center">Academia Império, página <span class="pageNumber"></span> de <span class="totalPages"></span></div>` });
await nav.close();
console.log(`${lista.length} exercícios e ${programas.length} programas`);
