// Cria pessoas fictícias na Academia Império, para testar o app. Pode rodar de novo sem duplicar.
// Uso: npm run exemplos
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_SECRET_KEY, SENHA_EXEMPLOS } = process.env;
if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) sai("Preencha SUPABASE_URL e SUPABASE_SECRET_KEY no arquivo .env.local.");
if (!SENHA_EXEMPLOS || SENHA_EXEMPLOS.length < 8) sai("Preencha SENHA_EXEMPLOS no .env.local com 8 caracteres ou mais.");
function sai(m) { console.error(m); process.exit(1); }
const ok = ({ data, error }) => { if (error) sai(`Erro do Supabase: ${error.message}`); return data; };
const sb = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

const PESSOAS = [
  ["professor@imperio.example", "Marcos Dias", "professor"],
  ["aluno@imperio.example", "Diego Alves", "aluno"],
  ["caio@imperio.example", "Caio Ramos", "aluno"],
  ["igor@imperio.example", "Igor Matos", "aluno"],
  ["livia@imperio.example", "Lívia Souto", "aluno"],
  ["bruna@imperio.example", "Bruna Teles", "aluno"],
];

const usuarios = new Map();
for (let page = 1; ; page++) {
  const { users } = ok(await sb.auth.admin.listUsers({ page, perPage: 200 }));
  for (const u of users) usuarios.set(u.email, u.id);
  if (users.length < 200) break;
}
const prontas = new Map();
const conta = (email) => prontas.get(email) ?? prontas.set(email, criaConta(email)).get(email);
async function criaConta(email) {
  const id = usuarios.get(email);
  if (id) { ok(await sb.auth.admin.updateUserById(id, { password: SENHA_EXEMPLOS, app_metadata: { senha_provisoria: false } })); return id; }
  return ok(await sb.auth.admin.createUser({ email, password: SENHA_EXEMPLOS, email_confirm: true })).user.id;
}

const { id: academia_id } = ok(await sb.from("academias").select("id").eq("slug", "imperio").single());
// Só se ainda não houver dono: o login de verdade nunca é recriado.
if (!ok(await sb.from("membros").select("id").eq("academia_id", academia_id).eq("papel", "dono").limit(1)).length) PESSOAS.unshift(["dono@imperio.example", "Rogério Lima", "dono"]);
// Depois da primeira vez só confere a senha: nome e acesso mudados pelo dono ficam como ele deixou.
for (const [email, nome, papel] of PESSOAS) ok(await sb.from("membros").upsert({ academia_id, usuario_id: await conta(email), nome, papel }, { onConflict: "academia_id,usuario_id", ignoreDuplicates: true }));

// Treinos, histórico e mensalidades fictícios. Só entram uma vez, para não desfazer o que você mudar nos testes.
const TREINOS = {
  "aluno@imperio.example": ["Marcos Dias", [["Costas e bíceps", [["puxada-frontal", 4, "12", 45, 60], ["remada-curvada", 4, "10", 40, 90], ["rosca-direta", 3, "12", 20, 45], ["rosca-martelo", 3, "12", 10, 45]]], ["Pernas", [["leg-press", 4, "12", 120, 90], ["cadeira-extensora", 3, "15", 40, 60], ["mesa-flexora", 3, "12", 35, 60], ["panturrilha", 4, "15", 50, 45]]]]],
  "caio@imperio.example": ["Marcos Dias", [["Peito e tríceps", [["supino-reto", 4, "10", 50, 90], ["crucifixo-maquina", 3, "12", 35, 60], ["triceps-polia", 3, "12", 25, 45]]]]],
  "livia@imperio.example": ["Marcos Dias", [["Pernas e glúteos", [["leg-press", 4, "12", 80, 60], ["elevacao-pelvica", 4, "12", 40, 60], ["cadeira-extensora", 3, "15", 30, 60], ["panturrilha", 4, "15", 40, 45]]]]],
};
// [valor em centavos, dia, meses pagos contando de trás para a frente, dias desde o último treino]. Telefone inventado, que não existe.
const FICHAS = { "aluno@imperio.example": [9000, 5, 3, 2], "caio@imperio.example": [9000, 5, 0, 16], "igor@imperio.example": [7500, 10, 1, null], "livia@imperio.example": [12000, 10, 3, 1], "bruna@imperio.example": [12000, 10, 0, null] };
const DIA = 864e5, dia = (n) => new Date(Date.now() - n * DIA).toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }), esteMes = dia(0).slice(0, 7);
const mes = (n) => { const [a, m] = esteMes.split("-").map(Number); return new Date(Date.UTC(a, m - 1 - n, 1)).toISOString().slice(0, 10); };
for (const [email] of PESSOAS.filter((p) => p[2] === "aluno")) {
  const { id: aluno_id } = ok(await sb.from("membros").select("id").eq("academia_id", academia_id).eq("usuario_id", await conta(email)).single());
  if (ok(await sb.from("fichas").select("aluno_id").eq("aluno_id", aluno_id)).length) continue;
  const [valor_centavos, dia_vencimento, pagos, parado] = FICHAS[email];
  ok(await sb.from("fichas").insert({ aluno_id, academia_id, telefone: "77900000000", valor_centavos, dia_vencimento, inicio: mes(Math.max(0, pagos - 1)) }));
  if (pagos) ok(await sb.from("pagamentos").insert(Array.from({ length: pagos }, (_, n) => ({ academia_id, aluno_id, referencia: mes(n), valor_centavos, pago_em: `${mes(n).slice(0, 8)}0${n ? 5 : 1}` }))));
  const [professor, treinos] = TREINOS[email] ?? [null, []];
  for (const [k, [nome, itens]] of treinos.entries()) {
    const { id: treino_id } = ok(await sb.from("treinos").insert({ academia_id, aluno_id, nome, montado_por: professor, criado_em: new Date(Date.now() - (60 - k) * DIA).toISOString() }).select("id").single());
    const gravados = ok(await sb.from("treino_itens").insert(itens.map(([exercicio, series, reps, carga, descanso], ordem) => ({ academia_id, treino_id, exercicio, ordem, series, reps, carga, descanso, nota: ordem ? "" : "Suba a carga só se a última série sair com a forma certa." }))).select());
    if (treinos.length > 1) { const [a, b] = ok(await sb.from("treinos").select("id").eq("aluno_id", aluno_id).order("criado_em")).map((t) => t.id); if (b) ok(await sb.from("preferencias").upsert({ aluno_id, academia_id, meta_semanal: 4, agenda: [a, b, "", a, b, "", ""] })); }
    // Seis semanas de histórico, com a carga subindo aos poucos.
    const feitas = [5, 4, 3, 2, 1, 0].flatMap((semana) => gravados.flatMap((i) => Array.from({ length: i.series }, (_, n) => ({ academia_id, aluno_id, item_id: i.id, treino_id, exercicio: i.exercicio, dia: dia(parado + k * 2 + semana * 7), numero: n + 1, reps: Number(i.reps), carga: Math.max(5, i.carga - Math.ceil(semana / 2) * (i.carga > 60 ? 10 : 2.5)) }))));
    ok(await sb.from("series_feitas").insert(feitas));
  }
}
// Avaliação física: dois alunos autorizaram e têm história; um autorizou e espera a primeira.
const AVALIACOES = {
  "aluno@imperio.example": [[150, 84.6, 24.2, 97, 94, 98, 33, 55], [92, 82.3, 21.5, 98.5, 90.5, 95, 34.2, 56], [31, 80.9, 19.1, 100, 87, 92.5, 35.4, 57.3]],
  "livia@imperio.example": [[75, 63.2, 29.8, 88, 72, 79, 27, 56]],
  "caio@imperio.example": [],
};
for (const [email, lista] of Object.entries(AVALIACOES)) {
  const { id: aluno_id } = ok(await sb.from("membros").select("id").eq("academia_id", academia_id).eq("usuario_id", await conta(email)).single());
  if (ok(await sb.from("cadastros").select("aluno_id").eq("aluno_id", aluno_id)).length) continue;
  ok(await sb.from("cadastros").insert({ aluno_id, academia_id, nascimento: "1994-03-12", liberado_em: new Date().toISOString() }));
  ok(await sb.from("autorizacoes").insert({ aluno_id, academia_id }));
  if (lista.length) ok(await sb.from("avaliacoes_fisicas").insert(lista.map(([n, peso, gordura, peito, cintura, abdomen, braco, coxa], k) => ({ academia_id, aluno_id, feita_por: "Marcos Dias", dia: dia(n), peso, altura: 176, gordura, peito, cintura, abdomen, braco_d: braco, braco_e: braco - .4, coxa_d: coxa, coxa_e: coxa - .5, observacao: k === lista.length - 1 ? "Boa evolução na cintura. Até a próxima, foco em perna e em dormir melhor." : "" }))));
}
if (!ok(await sb.from("avisos").select("id").eq("academia_id", academia_id).limit(1)).length) ok(await sb.from("avisos").insert({ academia_id, titulo: "Aviso de exemplo", texto: "Escreva aqui horário de feriado, aula nova ou promoção. Para trocar, abra Academia, depois Avisos." }));
console.log("Pronto. Contas criadas, todas com a senha que você colocou em SENHA_EXEMPLOS:\n");
for (const [email, nome, papel] of PESSOAS) console.log(`  ${email}  (${papel}, ${nome})`);
