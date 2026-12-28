// Cria as duas academias fictícias e as contas de teste. Pode rodar de novo sem duplicar.
// Uso: npm run exemplos
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_SECRET_KEY, SENHA_EXEMPLOS } = process.env;
if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) sai("Preencha SUPABASE_URL e SUPABASE_SECRET_KEY no arquivo .env.local.");
if (!SENHA_EXEMPLOS || SENHA_EXEMPLOS.length < 8) sai("Preencha SENHA_EXEMPLOS no .env.local com 8 caracteres ou mais.");
function sai(m) { console.error(m); process.exit(1); }
const ok = ({ data, error }) => { if (error) sai(`Erro do Supabase: ${error.message}`); return data; };
const sb = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

const ACADEMIAS = [
  { slug: "vulcao", nome: "Academia Vulcão", logo_url: "/logos/vulcao.svg", cor_fundo: "#16130F", cor_painel: "#241F1A", cor_texto: "#FAF6F1", cor_destaque: "#FF6A2B", fonte: "barlow", cantos: 8 },
  { slug: "mare", nome: "Studio Maré", logo_url: "/logos/mare.svg", cor_fundo: "#EFF6F7", cor_painel: "#FFFFFF", cor_texto: "#0F2E35", cor_destaque: "#00707E", fonte: "nunito", cantos: 24 },
];
const PESSOAS = [
  ["dono@vulcao.example", "Rogério Lima", "vulcao", "dono"],
  ["professor@vulcao.example", "Marcos Dias", "vulcao", "professor"],
  ["aluno@vulcao.example", "Diego Alves", "vulcao", "aluno"],
  ["caio@vulcao.example", "Caio Ramos", "vulcao", "aluno"],
  ["igor@vulcao.example", "Igor Matos", "vulcao", "aluno"],
  ["dono@mare.example", "Helena Prado", "mare", "dono"],
  ["professor@mare.example", "Ana Farias", "mare", "professor"],
  ["aluno@mare.example", "Lívia Souto", "mare", "aluno"],
  ["bruna@mare.example", "Bruna Teles", "mare", "aluno"],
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

const academias = ok(await sb.from("academias").upsert(ACADEMIAS, { onConflict: "slug" }).select("id,slug"));
const idDa = Object.fromEntries(academias.map((a) => [a.slug, a.id]));
// Só na primeira vez. Depois disso o login do painel é do dono do sistema: recriar a conta de teste abriria todas as academias.
const semDono = !ok(await sb.from("donos_sistema").select("usuario_id").limit(1)).length;
if (semDono) ok(await sb.from("donos_sistema").insert({ usuario_id: await conta("sistema@app.example") }));
for (const [email, nome, slug, papel] of PESSOAS) {
  ok(await sb.from("membros").upsert({ academia_id: idDa[slug], usuario_id: await conta(email), nome, papel }, { onConflict: "academia_id,usuario_id" }));
}

// Treinos, histórico e mensalidades fictícios. Só entram uma vez, para não desfazer o que você mudar nos testes.
const TREINOS = {
  "aluno@vulcao.example": ["Marcos Dias", [["Costas e bíceps", [["puxada-frontal", 4, "12", 45, 60], ["remada-curvada", 4, "10", 40, 90], ["rosca-direta", 3, "12", 20, 45], ["rosca-martelo", 3, "12", 10, 45]]], ["Pernas", [["leg-press", 4, "12", 120, 90], ["cadeira-extensora", 3, "15", 40, 60], ["mesa-flexora", 3, "12", 35, 60], ["panturrilha", 4, "15", 50, 45]]]]],
  "caio@vulcao.example": ["Marcos Dias", [["Peito e tríceps", [["supino-reto", 4, "10", 50, 90], ["crucifixo-maquina", 3, "12", 35, 60], ["triceps-polia", 3, "12", 25, 45]]]]],
  "aluno@mare.example": ["Ana Farias", [["Pernas e glúteos", [["leg-press", 4, "12", 80, 60], ["elevacao-pelvica", 4, "12", 40, 60], ["cadeira-extensora", 3, "15", 30, 60], ["panturrilha", 4, "15", 40, 45]]]]],
};
// [valor em centavos, dia, meses pagos contando de trás para a frente, dias desde o último treino]. Telefone inventado, que não existe.
const FICHAS = { "aluno@vulcao.example": [9000, 5, 3, 2], "caio@vulcao.example": [9000, 5, 0, 16], "igor@vulcao.example": [7500, 10, 1, null], "aluno@mare.example": [12000, 10, 3, 1], "bruna@mare.example": [12000, 10, 0, null] };
const DIA = 864e5, dia = (n) => new Date(Date.now() - n * DIA).toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }), esteMes = dia(0).slice(0, 7);
const mes = (n) => { const [a, m] = esteMes.split("-").map(Number); return new Date(Date.UTC(a, m - 1 - n, 1)).toISOString().slice(0, 10); };
for (const [email, , slug] of PESSOAS.filter((p) => p[3] === "aluno")) {
  const academia_id = idDa[slug];
  const { id: aluno_id } = ok(await sb.from("membros").select("id").eq("academia_id", academia_id).eq("usuario_id", await conta(email)).single());
  if (ok(await sb.from("fichas").select("aluno_id").eq("aluno_id", aluno_id)).length) continue;
  const [valor_centavos, dia_vencimento, pagos, parado] = FICHAS[email];
  ok(await sb.from("fichas").insert({ aluno_id, academia_id, telefone: "77900000000", valor_centavos, dia_vencimento, inicio: mes(Math.max(0, pagos - 1)) }));
  if (pagos) ok(await sb.from("pagamentos").insert(Array.from({ length: pagos }, (_, n) => ({ academia_id, aluno_id, referencia: mes(n), valor_centavos, pago_em: `${mes(n).slice(0, 8)}0${n ? 5 : 1}` }))));
  const [professor, treinos] = TREINOS[email] ?? [null, []];
  for (const [k, [nome, itens]] of treinos.entries()) {
    const { id: treino_id } = ok(await sb.from("treinos").insert({ academia_id, aluno_id, nome, montado_por: professor, criado_em: new Date(Date.now() - (60 - k) * DIA).toISOString() }).select("id").single());
    const gravados = ok(await sb.from("treino_itens").insert(itens.map(([exercicio, series, reps, carga, descanso], ordem) => ({ academia_id, treino_id, exercicio, ordem, series, reps, carga, descanso, nota: ordem ? "" : "Suba a carga só se a última série sair com a forma certa." }))).select());
    // Seis semanas de histórico, com a carga subindo aos poucos.
    const feitas = [5, 4, 3, 2, 1, 0].flatMap((semana) => gravados.flatMap((i) => Array.from({ length: i.series }, (_, n) => ({ academia_id, aluno_id, item_id: i.id, treino_id, exercicio: i.exercicio, dia: dia(parado + k * 2 + semana * 7), numero: n + 1, reps: Number(i.reps), carga: Math.max(5, i.carga - Math.ceil(semana / 2) * (i.carga > 60 ? 10 : 2.5)) }))));
    ok(await sb.from("series_feitas").insert(feitas));
  }
}
const AVISOS = { vulcao: ["Horário de fim de ano", "Dia 31 abrimos das 7h às 12h. Dia 1º ficamos fechados e voltamos no dia 2, às 6h."], mare: ["Aula de alongamento", "Toda quarta, às 19h, com a professora Ana. É só chegar."] };
for (const [slug, [titulo, texto]] of Object.entries(AVISOS)) if (idDa[slug] && !ok(await sb.from("avisos").select("id").eq("academia_id", idDa[slug]).limit(1)).length) ok(await sb.from("avisos").insert({ academia_id: idDa[slug], titulo, texto }));
console.log("Pronto. Contas criadas, todas com a senha que você colocou em SENHA_EXEMPLOS:\n");
console.log(semDono ? "  sistema@app.example  (dono do sistema)" : "  O login do dono do sistema já existia e não mudou.");
for (const [email, nome, slug, papel] of PESSOAS) console.log(`  ${email}  (${papel}, ${nome}, ${slug})`);
