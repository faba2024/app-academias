// Leva o motor de demo-4d para public/4d e gera lib/exercicios.json (textos do catálogo).
// Roda sozinho antes de "dev" e "build". A pasta leva um código do conteúdo: se o motor mudar, o celular baixa de novo.
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const raiz = new URL("../", import.meta.url), le = (a) => readFileSync(new URL(a, raiz));
const ARQUIVOS = ["demo-4d/three.min.js", "demo-4d/three-LICENSE.txt", "demo-4d/corpo.js", "demo-4d/motor.js", "demo-4d/exercicios.js", "demo-4d/pele.jpg", "demo-4d/poros.jpg", "motor-4d/cena.js"];
const codigo = createHash("sha256");
for (const a of ARQUIVOS) codigo.update(le(a));
const pasta = `/4d/${codigo.digest("hex").slice(0, 10)}`;

rmSync(new URL("public/4d/", raiz), { recursive: true, force: true });
mkdirSync(new URL(`public${pasta}/`, raiz), { recursive: true });
for (const a of ARQUIVOS) cpSync(new URL(a, raiz), new URL(`public${pasta}/${a.split("/")[1]}`, raiz));

// Lê os exercícios direto do arquivo do motor, com um "canvas" de mentira, para os textos nunca ficarem diferentes do 4D.
const nada = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nada), apply: () => nada, set: () => true });
const mundo = vm.createContext({ console, atob, document: { createElement: () => nada, createElementNS: () => nada } });
mundo.window = mundo.self = mundo;
for (const a of ["three.min.js", "corpo.js", "motor.js", "exercicios.js"]) vm.runInContext(le(`demo-4d/${a}`).toString(), mundo, { filename: a });
const lista = JSON.parse(vm.runInContext(`JSON.stringify(EX.map(e=>({id:e.id,grupo:e.g,nome:e.nome,aparelho:e.ap,trabalha:e.trab,dose:e.dose,tempo:e.tempo||0,ciclo:!!e.ciclo,passos:e.passos,erros:e.erros.map(r=>({nome:r[0],porque:r[1],corrige:r[2]}))})))`, mundo));
if (!lista.length || new Set(lista.map((e) => e.id)).size !== lista.length) throw new Error("Catálogo vazio ou com id repetido.");
writeFileSync(new URL("lib/exercicios.json", raiz), JSON.stringify({ pasta, lista }, null, 1) + "\n");
console.log(`4D pronto: ${lista.length} exercícios em public${pasta}`);
