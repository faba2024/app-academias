// Prova que os dados de uma academia não aparecem nem mudam a partir de outra.
// Cria academias e contas temporárias, tenta invadir com logins reais e apaga só o que criou.
// Uso: npm run teste
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { contraste, variaveis } from "../lib/cores.ts";

const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !SUPABASE_SECRET_KEY) throw new Error("Preencha o .env.local antes de testar.");
const opcoes = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, opcoes);
const novo = () => createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, opcoes);
const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const marca = `teste-${randomBytes(4).toString("hex")}`, senha = randomBytes(18).toString("base64url");

const usuarios = [], P = {}, M = {};
let A, B;
const ids = (linhas) => linhas.map((l) => l.id).sort();
const lista = (...nomes) => nomes.map((n) => M[n].id).sort();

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
});

after(async () => {
  const falhas = [];
  const tenta = async (p) => { const { error } = await p; if (error) falhas.push(error.message); };
  const academias = [A, B].filter(Boolean).map((a) => a.id);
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
    for (const t of ["academias", "membros", "donos_sistema"]) assert.equal((await novo().from(t).select("*")).error?.code, "42501", t);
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
  test("academia bloqueada perde o acesso, mas não os dados", async () => {
    ok(await P.sistema.from("academias").update({ situacao: "bloqueada" }).eq("id", B.id).select().single());
    try {
      assert.deepEqual(await membrosVistos("donoB"), lista("donoB"));
      assert.deepEqual(ok(await P.donoB.from("membros").update({ nome: "X" }).eq("id", M.alunoB.id).select()), []);
      assert.equal(ok(await admin.from("membros").select("id").eq("academia_id", B.id)).length, 3);
    } finally { ok(await P.sistema.from("academias").update({ situacao: "ativa" }).eq("id", B.id).select().single()); }
    assert.equal((await membrosVistos("donoB")).length, 3);
  });
});

test("o texto continua legível com qualquer cor escolhida", () => {
  const cor = () => "#" + randomBytes(3).toString("hex");
  for (let i = 0; i < 3000; i++) {
    const c = { cor_fundo: cor(), cor_painel: cor(), cor_texto: cor(), cor_destaque: cor() }, v = variaveis(c);
    for (const [t, f] of [["--texto", "--fundo"], ["--suave", "--fundo"], ["--texto-painel", "--painel"], ["--suave-painel", "--painel"], ["--no-destaque", "--destaque"]])
      assert.ok(contraste(v[t], v[f]) >= 4.5, `${t} em ${f}: ${JSON.stringify(c)}`);
  }
});
