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
async function conta(email) {
  const id = usuarios.get(email);
  if (id) { ok(await sb.auth.admin.updateUserById(id, { password: SENHA_EXEMPLOS })); return id; }
  return ok(await sb.auth.admin.createUser({ email, password: SENHA_EXEMPLOS, email_confirm: true })).user.id;
}

const academias = ok(await sb.from("academias").upsert(ACADEMIAS, { onConflict: "slug" }).select("id,slug"));
const idDa = Object.fromEntries(academias.map((a) => [a.slug, a.id]));
ok(await sb.from("donos_sistema").upsert({ usuario_id: await conta("sistema@app.example") }));
for (const [email, nome, slug, papel] of PESSOAS) {
  ok(await sb.from("membros").upsert({ academia_id: idDa[slug], usuario_id: await conta(email), nome, papel }, { onConflict: "academia_id,usuario_id" }));
}
console.log("Pronto. Contas criadas, todas com a senha que você colocou em SENHA_EXEMPLOS:\n");
console.log("  sistema@app.example  (dono do sistema)");
for (const [email, nome, slug, papel] of PESSOAS) console.log(`  ${email}  (${papel}, ${nome}, ${slug})`);
