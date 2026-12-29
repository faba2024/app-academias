// O app é só da Academia Império, mas o banco continua separando por academia. Este teste prova a separação e o que cada papel alcança.
// Cria academias e contas temporárias, tenta invadir com logins reais e apaga só o que criou.
// Uso: npm run teste
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { gorduraPorDobras } from "../lib/dobras.ts";

const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !SUPABASE_SECRET_KEY) throw new Error("Preencha o .env.local antes de testar.");
const opcoes = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, opcoes);
const novo = () => createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, opcoes);
const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const marca = `teste-${randomBytes(4).toString("hex")}`, senha = randomBytes(18).toString("base64url");

const TABELAS = ["treinos", "treino_itens", "series_feitas", "chamados", "fichas", "pagamentos", "logos", "preferencias", "avisos", "cadastros", "medidas", "convites", "objetivos", "agua", "atividades", "avaliacoes", "informacoes", "autorizacoes", "avaliacoes_fisicas"];
const usuarios = [], P = {}, M = {}, T = {};
let A, B;
const ids = (linhas) => linhas.map((l) => l.id).sort();
const lista = (...nomes) => nomes.map((n) => M[n].id).sort();

const ITEM = { exercicio: "leg-press", series: 3, reps: "12", carga: 80, descanso: 60, nota: "" };
const serie = (t, mais = {}) => ({ academia_id: t.academia_id, aluno_id: t.aluno, item_id: t.item, treino_id: t.treino, exercicio: "leg-press", numero: 1, reps: 12, carga: 80, ...mais });
const recusado = (r) => assert.ok(r.error || !r.data?.length, `deveria recusar: ${JSON.stringify(r.data)}`);

async function pessoa(chave, academia, papel) {
  const email = `${chave}@${marca}.example`;
  const { user } = ok(await admin.auth.admin.createUser({ email, password: senha, email_confirm: true }));
  usuarios.push(user.id);
  if (academia) M[chave] = ok(await admin.from("membros").insert({ academia_id: academia.id, usuario_id: user.id, nome: chave, papel }).select().single());
  P[chave] = novo();
  ok(await P[chave].auth.signInWithPassword({ email, password: senha }));
  P[chave].uid = user.id;
}
const membrosVistos = async (quem) => ids(ok(await P[quem].from("membros").select("id").in("academia_id", [A.id, B.id])));
const guardado = async (id) => ok(await admin.from("membros").select().eq("id", id).single());

before(async () => {
  [A, B] = ok(await admin.from("academias").insert([{ nome: "Teste A", slug: `${marca}-a` }, { nome: "Teste B", slug: `${marca}-b` }]).select().order("slug"));
  await Promise.all([
    pessoa("donoA", A, "dono"), pessoa("profA", A, "professor"), pessoa("alunoA", A, "aluno"), pessoa("alunoA2", A, "aluno"),
    pessoa("donoB", B, "dono"), pessoa("profB", B, "professor"), pessoa("alunoB", B, "aluno"),
    pessoa("sistema"), pessoa("solto"),
  ]);
  ok(await admin.from("donos_sistema").insert({ usuario_id: P.sistema.uid }));
  // Cada academia recebe um registro em cada tabela, feito pela própria pessoa: prova também que o caminho certo funciona.
  await Promise.all([["A", A], ["B", B]].map(async ([k, ac]) => {
    const aluno = M[`aluno${k}`].id, academia_id = ac.id;
    const treino = ok(await P[`prof${k}`].rpc("salvar_treino", { p_academia: academia_id, p_aluno: aluno, p_treino: null, p_nome: "Treino", p_itens: [ITEM] }));
    const item = ok(await P[`aluno${k}`].from("treino_itens").select("id").eq("treino_id", treino).single()).id;
    T[k] = { treino, item, aluno, academia_id };
    ok(await P[`aluno${k}`].from("series_feitas").insert(serie(T[k])));
    ok(await admin.from("cadastros").insert({ aluno_id: aluno, academia_id, nascimento: "1990-05-10", liberado_em: new Date().toISOString() }));
    ok(await P[`aluno${k}`].from("medidas").insert({ aluno_id: aluno, academia_id, peso: 72.5, altura: 175 }));
    ok(await P[`aluno${k}`].from("preferencias").insert({ aluno_id: aluno, academia_id }));
    ok(await P[`aluno${k}`].from("objetivos").insert({ aluno_id: aluno, academia_id, objetivo: "massa", nivel: "treino" }));
    assert.equal(ok(await P[`aluno${k}`].rpc("beber", { p_academia: academia_id, p_ml: 300 })), 300);
    ok(await P[`aluno${k}`].from("atividades").insert({ aluno_id: aluno, academia_id, tipo: "corrida", minutos: 30, km: 5 }));
    ok(await P[`aluno${k}`].from("avaliacoes").insert({ aluno_id: aluno, academia_id, treino_id: treino, esforco: 2 }));
    ok(await P[`aluno${k}`].from("autorizacoes").insert({ aluno_id: aluno, academia_id }));
    ok(await P[`prof${k}`].from("avaliacoes_fisicas").insert({ aluno_id: aluno, academia_id, peso: 72.5, altura: 175, gordura: 18.5, cintura: 80 }));
    ok(await P[`dono${k}`].from("informacoes").insert({ academia_id, semana: "5h às 22h" }));
    ok(await P[`dono${k}`].from("avisos").insert({ academia_id, titulo: `Aviso ${k}` }));
    ok(await P[`aluno${k}`].from("chamados").insert({ academia_id, aluno_id: aluno, exercicio: "leg-press" }));
    ok(await P[`dono${k}`].from("fichas").insert({ academia_id, aluno_id: aluno, telefone: "77900000000", valor_centavos: 9000, dia_vencimento: 1, inicio: "2026-01-01" }));
    ok(await P[`dono${k}`].from("pagamentos").insert({ academia_id, aluno_id: aluno, referencia: "2026-01-01", valor_centavos: 9000 }));
    ok(await P.sistema.from("logos").insert({ academia_id, png: "iVBORw0KGgoAAAA" }));
  }));
});

after(async () => {
  const falhas = [];
  const tenta = async (p) => { const { error } = await p; if (error) falhas.push(error.message); };
  const academias = [A, B].filter(Boolean).map((a) => a.id);
  if (academias.length) for (const t of ["informacoes", "avaliacoes_fisicas", "autorizacoes", "avaliacoes", "atividades", "agua", "objetivos", "medidas", "cadastros", "preferencias", "avisos", "series_feitas", "chamados", "pagamentos", "fichas", "treinos"]) await tenta(admin.from(t).delete().in("academia_id", academias));
  if (academias.length) await tenta(admin.from("membros").delete().in("academia_id", academias));
  if (academias.length) await tenta(admin.from("academias").delete().in("id", academias));
  for (const id of usuarios) await tenta(admin.auth.admin.deleteUser(id));
  assert.deepEqual(falhas, [], `sobraram dados de teste com a marca ${marca}`);
});

describe("cada perfil vê só o que é seu", () => {
  test("aluno vê só o próprio cadastro", async () => assert.deepEqual(await membrosVistos("alunoA"), lista("alunoA")));
  test("professor vê a academia dele", async () => assert.deepEqual(await membrosVistos("profA"), lista("donoA", "profA", "alunoA", "alunoA2")));
  test("dono vê a academia dele", async () => assert.deepEqual(await membrosVistos("donoB"), lista("donoB", "profB", "alunoB")));
  test("dono do sistema vê os donos, não professores nem alunos", async () => assert.deepEqual(await membrosVistos("sistema"), lista("donoA", "donoB")));
  test("dono do sistema vê todas as academias", async () => assert.equal(ok(await P.sistema.from("academias").select("id").in("id", [A.id, B.id])).length, 2));
  test("conta sem academia não vê nada", async () => {
    assert.deepEqual(await membrosVistos("solto"), []);
    assert.deepEqual(ok(await P.solto.from("academias").select("id")), []);
  });
  test("visitante sem login é recusado em todas as tabelas", async () => {
    for (const t of ["academias", "membros", "donos_sistema", ...TABELAS]) assert.equal((await novo().from(t).select("*")).error?.code, "42501", t);
  });
});

describe("academia A não alcança a B", () => {
  for (const quem of ["donoA", "profA", "alunoA"]) {
    test(`${quem} não lê`, async () => {
      assert.deepEqual(ok(await P[quem].from("membros").select("*").eq("academia_id", B.id)), []);
      assert.deepEqual(ok(await P[quem].from("academias").select("*").eq("id", B.id)), []);
      assert.deepEqual(ok(await P[quem].from("academias").select("id,membros(id)")).map((a) => a.id), [A.id]);
    });
    test(`${quem} não cria`, async () => {
      for (const papel of ["dono", "professor", "aluno"]) {
        const r = await P[quem].from("membros").insert({ academia_id: B.id, usuario_id: P.solto.uid, nome: "Invasor", papel });
        assert.equal(r.error?.code, "42501", papel);
      }
    });
    test(`${quem} não altera nem apaga`, async () => {
      const r = await P[quem].from("membros").update({ nome: "Invadido" }).eq("id", M.alunoB.id).select();
      assert.deepEqual(r.data ?? [], []);
      assert.equal((await P[quem].from("membros").delete().eq("id", M.alunoB.id)).error?.code, "42501");
      await P[quem].from("academias").update({ nome: "Invadida" }).eq("id", B.id);
      assert.deepEqual(await guardado(M.alunoB.id), M.alunoB);
      assert.equal(ok(await admin.from("academias").select("nome").eq("id", B.id).single()).nome, "Teste B");
    });
  }
  test("ninguém leva um cadastro para outra academia", async () => {
    assert.equal((await P.donoA.from("membros").update({ academia_id: B.id }).eq("id", M.alunoA.id)).error?.code, "42501");
  });
});

describe("treinos, mensalidades e chamados também são separados", () => {
  const retrato = async (k) => JSON.stringify(await Promise.all(TABELAS.map(async (t) => ok(await admin.from(t).select("*").eq("academia_id", T[k].academia_id)))));
  for (const quem of ["donoA", "profA", "alunoA"]) {
    test(`${quem} não lê nada da B`, async () => {
      for (const t of TABELAS) assert.deepEqual(ok(await P[quem].from(t).select("*").eq("academia_id", B.id)), [], t);
      assert.deepEqual(ok(await P[quem].rpc("ultimos_treinos", { p_academia: B.id })), []);
      assert.deepEqual(ok(await P[quem].rpc("evolucao", { p_aluno: T.B.aluno })), []);
      assert.deepEqual(ok(await P[quem].rpc("sessoes", { p_aluno: T.B.aluno })), []);
      assert.deepEqual(ok(await P[quem].rpc("mensalidades", { p_academia: B.id })), []);
      assert.equal(Number(ok(await P[quem].rpc("recebido_no_mes", { p_academia: B.id }))), 0);
      assert.deepEqual(ok(await P[quem].rpc("movimento", { p_academia: B.id })), []);
      assert.deepEqual(ok(await P[quem].rpc("treinos_de_hoje", { p_academia: B.id })), []);
      assert.ok(ok(await P[quem].rpc("recebido_por_mes", { p_academia: B.id })).every((m) => Number(m.total) === 0));
      assert.deepEqual(ok(await P[quem].rpc("resumo_academias")), []);
    });
    test(`${quem} não cria, altera nem apaga na B`, async () => {
      const antes = await retrato("B"), b = T.B, p = P[quem];
      recusado(await p.rpc("salvar_treino", { p_academia: B.id, p_aluno: b.aluno, p_treino: null, p_nome: "Invasor", p_itens: [ITEM] }));
      recusado(await p.rpc("salvar_treino", { p_academia: B.id, p_aluno: b.aluno, p_treino: b.treino, p_nome: "Invasor", p_itens: [ITEM] }));
      // Mistura: academia A no papel, aluno ou treino da B por dentro.
      recusado(await p.rpc("salvar_treino", { p_academia: A.id, p_aluno: b.aluno, p_treino: null, p_nome: "Invasor", p_itens: [ITEM] }));
      recusado(await p.from("treino_itens").insert({ academia_id: A.id, treino_id: b.treino, ordem: 9, ...ITEM }).select());
      recusado(await p.from("series_feitas").insert(serie(b, { numero: 2 })).select());
      recusado(await p.from("chamados").insert({ academia_id: B.id, aluno_id: b.aluno }).select());
      recusado(await p.from("fichas").insert({ academia_id: A.id, aluno_id: b.aluno }).select());
      recusado(await p.from("pagamentos").insert({ academia_id: A.id, aluno_id: b.aluno, referencia: "2026-02-01", valor_centavos: 1 }).select());
      recusado(await p.from("treinos").update({ nome: "X" }).eq("id", b.treino).select());
      recusado(await p.from("treino_itens").update({ carga: 1 }).eq("id", b.item).select());
      recusado(await p.from("series_feitas").update({ carga: 1 }).eq("academia_id", B.id).select());
      recusado(await p.from("chamados").update({ atendido_em: new Date().toISOString() }).eq("academia_id", B.id).select());
      recusado(await p.from("fichas").update({ valor_centavos: 1 }).eq("academia_id", B.id).select());
      recusado(await p.from("logos").update({ png: "iVBORw0KGgoBBBB" }).eq("academia_id", B.id).select());
      recusado(await p.from("preferencias").insert({ academia_id: A.id, aluno_id: b.aluno }).select());
      recusado(await p.from("preferencias").update({ meta_semanal: 7 }).eq("aluno_id", b.aluno).select());
      recusado(await p.from("avisos").insert({ academia_id: B.id, titulo: "Invasor" }).select());
      recusado(await p.from("medidas").insert({ academia_id: A.id, aluno_id: b.aluno, peso: 80 }).select());
      recusado(await p.from("medidas").update({ peso: 80 }).eq("aluno_id", b.aluno).select());
      recusado(await p.from("cadastros").insert({ academia_id: B.id, aluno_id: b.aluno, nascimento: "2000-01-01" }).select());
      recusado(await p.from("cadastros").update({ nascimento: "2000-01-01" }).eq("aluno_id", b.aluno).select());
      for (const t of ["objetivos", "agua", "atividades", "avaliacoes"]) {
        const linha = { objetivos: { objetivo: "saude", nivel: "treino" }, agua: { ml: 1 }, atividades: { tipo: "corrida", minutos: 1 }, avaliacoes: { treino_id: b.treino, esforco: 1 } }[t];
        for (const academia_id of [A.id, B.id]) recusado(await p.from(t).insert({ academia_id, aluno_id: b.aluno, ...linha }).select());
      }
      recusado(await p.from("objetivos").update({ nivel: "avancado" }).eq("aluno_id", b.aluno).select());
      recusado(await p.from("agua").update({ ml: 9 }).eq("aluno_id", b.aluno).select());
      recusado(await p.from("avaliacoes").update({ esforco: 3 }).eq("aluno_id", b.aluno).select());
      for (const academia_id of [A.id, B.id]) {
        recusado(await p.from("autorizacoes").insert({ academia_id, aluno_id: b.aluno }).select());
        recusado(await p.from("avaliacoes_fisicas").insert({ academia_id, aluno_id: b.aluno, peso: 80 }).select());
      }
      recusado(await p.from("informacoes").insert({ academia_id: B.id }).select());
      recusado(await p.from("informacoes").update({ semana: "X" }).eq("academia_id", B.id).select());
      assert.ok((await p.rpc("mudar_meu_nome", { p_academia: B.id, p_nome: "Invasor" })).error);
      recusado(await p.rpc("beber", { p_academia: B.id, p_ml: 100 }));
      assert.deepEqual(ok(await p.rpc("ranking", { p_academia: B.id })), []);
      for (const t of ["informacoes", "autorizacoes", "avaliacoes_fisicas", "atividades", "medidas", "cadastros", "avisos", "treino_itens", "series_feitas", "chamados", "pagamentos"]) recusado(await p.from(t).delete().eq("academia_id", B.id).select());
      assert.equal(await retrato("B"), antes);
    });
  }
});

describe("cada papel mexe só no que é dele", () => {
  test("professor não vê telefone nem mensalidade", async () => {
    for (const t of ["fichas", "pagamentos"]) assert.deepEqual(ok(await P.profA.from(t).select("*")), [], t);
    recusado(await P.profA.from("pagamentos").insert({ academia_id: A.id, aluno_id: T.A.aluno, referencia: "2026-03-01", valor_centavos: 1 }).select());
  });
  test("um aluno não vê treino, série nem mensalidade de outro aluno", async () => {
    for (const t of TABELAS.filter((t) => !["avisos", "informacoes"].includes(t))) assert.deepEqual(ok(await P.alunoA2.from(t).select("*")), [], t);
    recusado(await P.alunoA2.from("series_feitas").insert(serie(T.A, { aluno_id: M.alunoA2.id, numero: 3 })).select());
  });
  test("aluno não monta treino nem dá baixa na própria mensalidade", async () => {
    recusado(await P.alunoA.rpc("salvar_treino", { p_academia: A.id, p_aluno: T.A.aluno, p_treino: T.A.treino, p_nome: "Meu", p_itens: [ITEM] }));
    recusado(await P.alunoA.from("treino_itens").update({ carga: 1 }).eq("id", T.A.item).select());
    recusado(await P.alunoA.from("pagamentos").insert({ academia_id: A.id, aluno_id: T.A.aluno, referencia: "2026-03-01", valor_centavos: 1 }).select());
    recusado(await P.alunoA.from("fichas").update({ valor_centavos: 1 }).eq("aluno_id", T.A.aluno).select());
    recusado(await P.alunoA.from("chamados").update({ atendido_em: new Date().toISOString() }).eq("aluno_id", T.A.aluno).select());
  });
  test("aluno cria e muda só o próprio treino", async () => {
    const meu = ok(await P.alunoA2.rpc("salvar_treino", { p_academia: A.id, p_aluno: M.alunoA2.id, p_treino: null, p_nome: "Meu", p_itens: [ITEM] }));
    try {
      const t = ok(await P.alunoA2.from("treinos").select("do_aluno,itens:treino_itens(id)").eq("id", meu).single());
      assert.equal(t.do_aluno, true);
      ok(await P.alunoA2.rpc("salvar_treino", { p_academia: A.id, p_aluno: M.alunoA2.id, p_treino: meu, p_nome: "Meu 2", p_itens: [{ ...ITEM, id: t.itens[0].id, series: 5 }] }));
      recusado(await P.alunoA2.rpc("salvar_treino", { p_academia: A.id, p_aluno: T.A.aluno, p_treino: null, p_nome: "Para outro", p_itens: [ITEM] }));
      recusado(await P.alunoA2.from("treinos").insert({ academia_id: A.id, aluno_id: M.alunoA2.id, nome: "Falso", montado_por: "Professor" }).select());
      recusado(await P.alunoA.from("treino_itens").insert({ academia_id: A.id, treino_id: meu, ordem: 9, ...ITEM }).select());
      recusado(await P.alunoA.from("treinos").update({ ativo: false }).eq("id", meu).select());
      recusado(await P.alunoA.from("treinos").update({ ativo: false }).eq("id", T.A.treino).select());
      assert.equal(ok(await P.alunoA.from("treinos").select("id").eq("id", meu)).length, 0);
    } finally { ok(await admin.from("treinos").delete().eq("id", meu)); }
  });
  test("água e atividades só o aluno vê; objetivo e avaliação a equipe também", async () => {
    for (const quem of ["donoA", "profA"]) {
      for (const t of ["agua", "atividades"]) assert.deepEqual(ok(await P[quem].from(t).select("*")), [], `${quem} ${t}`);
      for (const t of ["objetivos", "avaliacoes"]) assert.equal(ok(await P[quem].from(t).select("academia_id")).length, 1, `${quem} ${t}`);
    }
    recusado(await P.alunoA.from("atividades").insert({ academia_id: A.id, aluno_id: T.A.aluno, tipo: "corrida", minutos: 10, dia: "2099-01-01" }).select());
    recusado(await P.alunoA2.from("avaliacoes").insert({ academia_id: A.id, aluno_id: M.alunoA2.id, treino_id: T.A.treino, esforco: 1 }).select());
  });
  test("ranking só mostra quem aceitou, sem nome completo e sem menor de idade", async () => {
    const ver = async (quem) => ok(await P[quem].rpc("ranking", { p_academia: A.id }));
    assert.deepEqual(await ver("alunoA2"), []);
    ok(await P.alunoA.from("preferencias").update({ no_ranking: true }).eq("aluno_id", T.A.aluno));
    ok(await admin.from("membros").update({ nome: "Ana Maria Souza" }).eq("id", T.A.aluno));
    try {
      assert.deepEqual(await ver("alunoA2"), [{ nome: "Ana S.", dias: 1, eu: false }]);
      for (const quem of ["alunoB", "donoB", "solto", "sistema"]) assert.deepEqual(await ver(quem), [], quem);
      ok(await admin.from("cadastros").update({ nascimento: `${new Date().getFullYear() - 15}-01-01` }).eq("aluno_id", T.A.aluno));
      assert.deepEqual(await ver("alunoA"), []);
    } finally {
      ok(await admin.from("cadastros").update({ nascimento: "1990-05-10" }).eq("aluno_id", T.A.aluno));
      ok(await admin.from("membros").update({ nome: "alunoA" }).eq("id", T.A.aluno));
      ok(await P.alunoA.from("preferencias").update({ no_ranking: false }).eq("aluno_id", T.A.aluno));
    }
  });
  test("só o dono publica avisos, e a equipe não vê as preferências do aluno", async () => {
    for (const quem of ["profA", "alunoA"]) {
      recusado(await P[quem].from("avisos").insert({ academia_id: A.id, titulo: "X" }).select());
      recusado(await P[quem].from("avisos").delete().eq("academia_id", A.id).select());
      assert.equal(ok(await P[quem].from("avisos").select("titulo")).length, 1);
    }
    for (const quem of ["donoA", "profA"]) assert.deepEqual(ok(await P[quem].from("preferencias").select("*")), []);
  });
  test("peso e altura: nem a equipe vê, e menor de idade não anota", async () => {
    for (const quem of ["donoA", "profA", "alunoA2", "sistema"]) assert.deepEqual(ok(await P[quem].from("medidas").select("*")), [], quem);
    ok(await admin.from("cadastros").insert({ aluno_id: M.alunoA2.id, academia_id: A.id, nascimento: `${new Date().getFullYear() - 15}-01-01`, liberado_em: new Date().toISOString() }));
    try { recusado(await P.alunoA2.from("medidas").insert({ academia_id: A.id, aluno_id: M.alunoA2.id, peso: 60 }).select()); }
    finally { ok(await admin.from("cadastros").delete().eq("aluno_id", M.alunoA2.id)); }
  });
  test("avaliação física: só o aluno e os professores veem, nunca o dono nem um colega", async () => {
    for (const quem of ["alunoA", "profA"]) {
      const [a] = ok(await P[quem].from("avaliacoes_fisicas").select("aluno_id,feita_por,peso"));
      assert.deepEqual([a.aluno_id, a.feita_por, Number(a.peso)], [T.A.aluno, "profA", 72.5], quem);
    }
    for (const quem of ["donoA", "alunoA2", "sistema", "solto"]) for (const t of ["avaliacoes_fisicas", "autorizacoes"]) assert.deepEqual(ok(await P[quem].from(t).select("*")), [], `${quem} ${t}`);
    for (const quem of ["donoA", "alunoA", "alunoA2"]) recusado(await P[quem].from("avaliacoes_fisicas").insert({ academia_id: A.id, aluno_id: T.A.aluno, peso: 60 }).select());
    // Quem avaliou e o dia vêm do banco, e nada é alterado depois.
    recusado(await P.profA.from("avaliacoes_fisicas").insert({ academia_id: A.id, aluno_id: T.A.aluno, peso: 60, feita_por: "Outro" }).select());
    recusado(await P.profA.from("avaliacoes_fisicas").insert({ academia_id: A.id, aluno_id: T.A.aluno, peso: 60, dia: "2020-01-01" }).select());
    recusado(await P.profA.from("avaliacoes_fisicas").update({ peso: 60 }).eq("aluno_id", T.A.aluno).select());
  });
  test("avaliação física só existe com a autorização do próprio aluno, maior de idade", async () => {
    const avaliar = async () => P.profA.from("avaliacoes_fisicas").insert({ academia_id: A.id, aluno_id: M.alunoA2.id, peso: 60 }).select();
    recusado(await avaliar());
    for (const quem of ["profA", "donoA", "alunoA"]) recusado(await P[quem].from("autorizacoes").insert({ academia_id: A.id, aluno_id: M.alunoA2.id }).select());
    ok(await admin.from("cadastros").insert({ aluno_id: M.alunoA2.id, academia_id: A.id, nascimento: `${new Date().getFullYear() - 15}-01-01`, liberado_em: new Date().toISOString() }));
    try {
      recusado(await P.alunoA2.from("autorizacoes").insert({ academia_id: A.id, aluno_id: M.alunoA2.id }).select());
      ok(await admin.from("autorizacoes").insert({ academia_id: A.id, aluno_id: M.alunoA2.id }));
      recusado(await avaliar());
    } finally {
      ok(await admin.from("autorizacoes").delete().eq("aluno_id", M.alunoA2.id));
      ok(await admin.from("cadastros").delete().eq("aluno_id", M.alunoA2.id));
    }
  });
  test("retirar a autorização esconde as avaliações do professor na hora, sem apagar as do aluno", async () => {
    ok(await P.alunoA.from("autorizacoes").delete().eq("aluno_id", T.A.aluno));
    try {
      assert.deepEqual(ok(await P.profA.from("avaliacoes_fisicas").select("*")), []);
      recusado(await P.profA.from("avaliacoes_fisicas").delete().eq("aluno_id", T.A.aluno).select());
      assert.equal(ok(await P.alunoA.from("avaliacoes_fisicas").select("id")).length, 1);
    } finally { ok(await P.alunoA.from("autorizacoes").insert({ academia_id: A.id, aluno_id: T.A.aluno })); }
    assert.equal(ok(await P.profA.from("avaliacoes_fisicas").select("id")).length, 1);
  });
  test("horários e contato: todos da academia leem, só o dono muda", async () => {
    for (const quem of ["donoA", "profA", "alunoA"]) assert.equal(ok(await P[quem].from("informacoes").select("semana").single()).semana, "5h às 22h", quem);
    for (const quem of ["profA", "alunoA"]) recusado(await P[quem].from("informacoes").update({ semana: "X" }).eq("academia_id", A.id).select());
  });
  test("a equipe muda só o próprio nome", async () => {
    ok(await P.profA.rpc("mudar_meu_nome", { p_academia: A.id, p_nome: " Prof Novo " }));
    try {
      assert.equal((await guardado(M.profA.id)).nome, "Prof Novo");
      assert.equal((await guardado(M.donoA.id)).nome, "donoA");
      assert.equal((await P.alunoA.rpc("mudar_meu_nome", { p_academia: A.id, p_nome: "Outro" })).error?.code, "42501");
    } finally { ok(await admin.from("membros").update({ nome: "profA" }).eq("id", M.profA.id)); }
  });
  test("só o servidor cadastra pelo link: ninguém se coloca em uma academia nem muda o próprio nascimento", async () => {
    for (const quem of ["solto", "alunoA"]) recusado(await P[quem].from("membros").insert({ academia_id: B.id, usuario_id: P[quem].uid, nome: "Entrei", papel: "aluno" }).select());
    recusado(await P.alunoA2.from("cadastros").insert({ academia_id: A.id, aluno_id: M.alunoA2.id, nascimento: "1990-01-01" }).select());
    recusado(await P.alunoA.from("cadastros").update({ nascimento: "1980-01-01" }).eq("aluno_id", T.A.aluno).select());
  });
  test("só o dono vê e troca o convite da equipe da própria academia", async () => {
    for (const quem of ["profA", "alunoA", "solto"]) assert.deepEqual(ok(await P[quem].from("convites").select("*")), [], quem);
    const antes = ok(await P.donoA.from("convites").select("*"));
    assert.deepEqual(antes.map((c) => c.academia_id), [A.id]);
    for (const quem of ["donoB", "profA", "alunoA", "solto"]) assert.equal((await P[quem].rpc("trocar_convite", { p_academia: A.id })).error?.code, "42501", quem);
    for (const quem of ["donoB", "profA", "alunoA", "solto"]) assert.equal((await P[quem].rpc("abrir_equipe", { p_academia: A.id, p_aberto: true })).error?.code, "42501", quem);
    recusado(await P.donoA.from("convites").update({ codigo: "0".repeat(20) }).eq("academia_id", A.id).select());
    ok(await P.donoA.rpc("trocar_convite", { p_academia: A.id }));
    assert.notEqual(ok(await P.donoA.from("convites").select("codigo").single()).codigo, antes[0].codigo);
  });
  test("histórico soma séries e quilos do dia", async () => {
    const [s] = ok(await P.alunoA.rpc("sessoes", { p_aluno: T.A.aluno }));
    assert.deepEqual([Number(s.series), Number(s.quilos), s.treino_id], [1, 960, T.A.treino]);
  });
  test("painel da equipe conta quem treinou, e só o dono vê o dinheiro", async () => {
    for (const quem of ["donoA", "profA"]) {
      const [h] = ok(await P[quem].rpc("treinos_de_hoje", { p_academia: A.id })), dias = ok(await P[quem].rpc("movimento", { p_academia: A.id }));
      assert.deepEqual([h.aluno_id, Number(h.feitas), Number(h.total)], [T.A.aluno, 1, 3]);
      assert.deepEqual(dias.map((d) => Number(d.alunos)), [1]);
    }
    const meses = async (quem) => ok(await P[quem].rpc("recebido_por_mes", { p_academia: A.id })).map((m) => Number(m.total));
    assert.deepEqual(await meses("donoA"), [0, 0, 0, 0, 0, 9000]);
    assert.deepEqual(await meses("profA"), [0, 0, 0, 0, 0, 0]);
  });
  test("aluno não inventa série de outro dia", async () => {
    assert.equal((await P.alunoA.from("series_feitas").insert(serie(T.A, { numero: 3, dia: "2026-01-01" }))).error?.code, "42501");
  });
  test("dono do sistema não vê treino, telefone nem pagamento de aluno", async () => {
    for (const t of TABELAS.filter((t) => !["logos", "convites"].includes(t))) assert.deepEqual(ok(await P.sistema.from(t).select("*")), [], t);
    const r = ok(await P.sistema.rpc("resumo_academias")).find((x) => x.academia_id === A.id);
    assert.deepEqual([r.alunos, r.professores], [2, 1]);
  });
  test("visitante vê só a marca da academia, pelas funções liberadas", async () => {
    const v = novo(), m = ok(await v.rpc("marca_publica", { p_slug: A.slug }));
    assert.deepEqual(Object.keys(m[0]).sort(), ["cantos", "cor_destaque", "cor_fundo", "cor_painel", "cor_texto", "fonte", "logo_url", "nome", "slug"]);
    for (const [f, a] of [["beber", { p_academia: A.id, p_ml: 1 }], ["ranking", { p_academia: A.id }], ["evolucao", { p_aluno: T.A.aluno }], ["sessoes", { p_aluno: T.A.aluno }], ["mensalidades", { p_academia: A.id }], ["recebido_no_mes", { p_academia: A.id }], ["ultimos_treinos", { p_academia: A.id }], ["movimento", { p_academia: A.id }], ["treinos_de_hoje", { p_academia: A.id }], ["recebido_por_mes", { p_academia: A.id }], ["resumo_academias", {}], ["salvar_treino", { p_academia: A.id, p_aluno: T.A.aluno, p_treino: null, p_nome: "x", p_itens: [ITEM] }]])
      assert.equal((await v.rpc(f, a)).error?.code, "42501", f);
  });
  test("editar o treino guarda o histórico do aluno", async () => {
    ok(await P.profA.rpc("salvar_treino", { p_academia: A.id, p_aluno: T.A.aluno, p_treino: T.A.treino, p_nome: "Novo nome", p_itens: [{ ...ITEM, exercicio: "supino-reto" }, { ...ITEM, id: T.A.item, series: 4 }] }));
    const itens = ok(await P.alunoA.from("treino_itens").select("id,exercicio,series").eq("treino_id", T.A.treino).order("ordem"));
    assert.deepEqual(itens.map((i) => [i.exercicio, i.series]), [["supino-reto", 3], ["leg-press", 4]]);
    assert.equal(itens[1].id, T.A.item);
    ok(await P.profA.rpc("salvar_treino", { p_academia: A.id, p_aluno: T.A.aluno, p_treino: T.A.treino, p_nome: "Sem leg", p_itens: [{ ...ITEM, exercicio: "supino-reto" }] }));
    assert.equal(ok(await P.alunoA.from("series_feitas").select("id")).length, 1);
  });
  test("mensalidade conta os meses em aberto e some quando paga", async () => {
    const conta = async () => ok(await P.donoA.rpc("mensalidades", { p_academia: A.id }))[0];
    const antes = await conta();
    assert.equal(antes.primeiro_aberto, "2026-02-01");
    ok(await P.donoA.from("pagamentos").insert({ academia_id: A.id, aluno_id: T.A.aluno, referencia: "2026-02-01", valor_centavos: 9000 }));
    const depois = await conta();
    assert.equal(depois.primeiro_aberto, "2026-03-01");
    assert.equal(Number(depois.abertos), Number(antes.abertos) - 1);
    assert.equal(Number(ok(await P.donoA.rpc("recebido_no_mes", { p_academia: A.id }))), 18000);
  });
});

describe("ninguém aumenta o próprio poder", () => {
  test("aluno e professor não mudam papel", async () => {
    for (const quem of ["alunoA", "profA"]) {
      await P[quem].from("membros").update({ papel: "dono" }).eq("id", M[quem].id);
      assert.equal((await guardado(M[quem].id)).papel, M[quem].papel);
    }
  });
  test("dono não cria outro dono nem promove", async () => {
    assert.equal((await P.donoA.from("membros").insert({ academia_id: A.id, usuario_id: P.solto.uid, nome: "Outro", papel: "dono" })).error?.code, "42501");
    assert.equal((await P.donoA.from("membros").update({ papel: "dono" }).eq("id", M.profA.id)).error?.code, "42501");
  });
  test("ninguém vira dono do sistema", async () => {
    assert.equal((await P.donoA.from("donos_sistema").insert({ usuario_id: P.donoA.uid })).error?.code, "42501");
    assert.deepEqual(ok(await P.donoA.from("donos_sistema").select("*")), []);
  });
  test("dono não muda a própria situação nem cria academia", async () => {
    assert.deepEqual(ok(await P.donoA.from("academias").update({ nome: "Outra" }).eq("id", A.id).select()), []);
    assert.equal((await P.donoA.from("academias").insert({ nome: "Nova", slug: `${marca}-c` })).error?.code, "42501");
  });
  test("cadastro aberto ao público está desligado", async () => {
    // Lê a configuração: tentar cadastrar enganaria, porque o Supabase também recusa e-mails .example.
    const r = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_PUBLISHABLE_KEY } });
    assert.equal(r.status, 200);
    assert.equal((await r.json()).disable_signup, true, "desligue 'Allow new users to sign up' no Supabase");
  });
});

describe("o que deve funcionar funciona", () => {
  test("dono altera aluno da própria academia", async () => {
    assert.equal(ok(await P.donoA.from("membros").update({ nome: "Nome novo" }).eq("id", M.alunoA2.id).select().single()).nome, "Nome novo");
  });
  test("pessoa em duas academias vê cada uma com o papel certo", async () => {
    const extra = ok(await admin.from("membros").insert({ academia_id: B.id, usuario_id: P.alunoA2.uid, nome: "alunoA2", papel: "professor" }).select().single());
    try {
      const v = ok(await P.alunoA2.from("membros").select("id,academia_id").in("academia_id", [A.id, B.id]));
      assert.deepEqual(ids(v.filter((m) => m.academia_id === A.id)), lista("alunoA2"));
      assert.equal(v.filter((m) => m.academia_id === B.id).length, 4);
    } finally { ok(await admin.from("membros").delete().eq("id", extra.id)); }
  });
  test("pessoa inativa perde o acesso", async () => {
    ok(await admin.from("membros").update({ ativo: false }).eq("id", M.profA.id));
    try { assert.deepEqual(await membrosVistos("profA"), []); }
    finally { ok(await admin.from("membros").update({ ativo: true }).eq("id", M.profA.id)); }
  });
  for (const situacao of ["bloqueada", "removida"]) test(`academia ${situacao} perde o acesso, mas não os dados`, async () => {
    ok(await P.sistema.from("academias").update({ situacao }).eq("id", B.id).select().single());
    try {
      assert.deepEqual(await membrosVistos("donoB"), lista("donoB"));
      for (const quem of ["donoB", "profB", "alunoB"]) for (const t of TABELAS) assert.deepEqual(ok(await P[quem].from(t).select("*")), [], `${quem} ${t}`);
      assert.deepEqual(ok(await P.donoB.from("membros").update({ nome: "X" }).eq("id", M.alunoB.id).select()), []);
      assert.equal(ok(await admin.from("membros").select("id").eq("academia_id", B.id)).length, 3);
      assert.equal(ok(await P.alunoA.rpc("marca_publica", { p_slug: B.slug })).length, situacao === "removida" ? 0 : 1);
    } finally { ok(await P.sistema.from("academias").update({ situacao: "ativa" }).eq("id", B.id).select().single()); }
    assert.equal((await membrosVistos("donoB")).length, 3);
  });
});

describe("app da loja", () => {
  test("mensagem de ajuda: qualquer um envia, e quem não é o dono da Império não lê", async () => {
    const v = novo(), nome = `Ajuda ${marca}`;
    ok(await v.rpc("enviar_mensagem_ajuda", { p_nome: nome, p_contato: "a@b.example", p_texto: "Não consigo entrar" }));
    try {
      const { id } = ok(await admin.from("mensagens_ajuda").select("id").eq("nome", nome).single());
      assert.ok((await v.from("mensagens_ajuda").select("*")).error);
      for (const quem of ["donoA", "profA", "alunoA", "solto", "sistema"]) {
        assert.deepEqual(ok(await P[quem].from("mensagens_ajuda").select("*")), [], quem);
        recusado(await P[quem].from("mensagens_ajuda").update({ respondida_em: new Date().toISOString() }).eq("id", id).select());
        assert.deepEqual(ok(await P[quem].from("mensagens_ajuda").delete().eq("id", id).select()), [], quem);
      }
      assert.ok((await v.rpc("enviar_mensagem_ajuda", { p_nome: "x", p_contato: "", p_texto: "" })).error);
    } finally { ok(await admin.from("mensagens_ajuda").delete().eq("nome", nome)); }
  });
  test("não existe mais procura de academias", async () => assert.ok((await novo().rpc("buscar_academias", { p_texto: A.slug })).error));
  test("ninguém exclui conta em academia alheia, e equipe não usa essa saída", async () => {
    for (const [quem, academia] of [["alunoB", A], ["alunoA", B], ["profA", A], ["donoA", A], ["solto", A]]) assert.equal((await P[quem].rpc("excluir_minha_conta", { p_academia: academia.id })).error?.code, "42501", quem);
    assert.ok((await novo().rpc("excluir_minha_conta", { p_academia: A.id })).error);
  });
  test("excluir a conta apaga só os dados da própria pessoa e guarda o pagamento sem nome", async () => {
    const conta = async (t, aluno) => ok(await admin.from(t).select("academia_id").eq("aluno_id", aluno)).length;
    const DELA = ["treinos", "series_feitas", "chamados", "fichas", "preferencias", "cadastros", "medidas", "objetivos", "agua", "atividades", "avaliacoes", "autorizacoes", "avaliacoes_fisicas"];
    const antes = await Promise.all(DELA.map((t) => conta(t, M.alunoB.id))), pagos = await conta("pagamentos", M.alunoA.id);
    assert.ok(pagos > 0);
    assert.equal(ok(await P.alunoA.rpc("excluir_minha_conta", { p_academia: A.id })), true);
    for (const t of DELA) assert.equal(await conta(t, M.alunoA.id), 0, t);
    const m = await guardado(M.alunoA.id);
    assert.deepEqual([m.nome, m.usuario_id, m.ativo], ["Conta excluída", null, false]);
    assert.equal(await conta("pagamentos", M.alunoA.id), pagos);
    for (const quem of ["alunoA", "donoA", "profA"]) assert.deepEqual(ok(await P[quem].from("membros").select("id").eq("id", M.alunoA.id)), [], quem);
    assert.deepEqual(await Promise.all(DELA.map((t) => conta(t, M.alunoB.id))), antes);
    // Sem pagamento, não sobra nada.
    assert.equal(ok(await P.alunoA2.rpc("excluir_minha_conta", { p_academia: A.id })), true);
    assert.deepEqual(ok(await admin.from("membros").select("id").eq("id", M.alunoA2.id)), []);
  });
});

test("a conta de gordura por dobras bate com a fórmula publicada", () => {
  // Homem, 30 anos, soma 60 mm: densidade 1,0578 e 17,9%. Mulher, 30 anos, soma 60 mm: 1,0440 e 24,1%.
  assert.equal(gorduraPorDobras("homem", 30, [15, 25, 20]), 17.9);
  assert.equal(gorduraPorDobras("mulher", 30, [20, 15, 25]), 24.1);
  for (const [idade, dobras] of [[null, [10, 10, 10]], [15, [10, 10, 10]], [30, [10, null, 10]], [30, [10, 10, 200]]]) assert.equal(gorduraPorDobras("homem", idade, dobras), null);
});
