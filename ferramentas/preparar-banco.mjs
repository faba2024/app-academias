// Roda na Vercel antes do build: cria no banco o que ainda falta de supabase/migrations.
// Cada arquivo roda uma vez só e fica anotado na mesma tabela que o Supabase usa.
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import pg from "pg";

const { POSTGRES_URL_NON_POOLING, SENHA_EXEMPLOS, TESTAR_SEPARACAO } = process.env;
if (!POSTGRES_URL_NON_POOLING) {
  console.log("Sem POSTGRES_URL_NON_POOLING: banco não foi alterado.");
  process.exit(0);
}
const endereco = new URL(POSTGRES_URL_NON_POOLING);
endereco.searchParams.delete("sslmode");
const local = ["127.0.0.1", "localhost"].includes(endereco.hostname);
// Conexão cifrada. O certificado do Supabase não é de uma autoridade pública, por isso não é conferido (igual a sslmode=require).
const banco = new pg.Client({ connectionString: endereco.href, ssl: local ? false : { rejectUnauthorized: false } });
await banco.connect();
try {
  await banco.query("select pg_advisory_lock(20261228)");
  await banco.query("create schema if not exists supabase_migrations");
  await banco.query("create table if not exists supabase_migrations.schema_migrations (version text primary key, statements text[], name text)");
  const feitas = new Set((await banco.query("select version from supabase_migrations.schema_migrations")).rows.map((l) => l.version));
  const pasta = new URL("../supabase/migrations/", import.meta.url);
  for (const arquivo of readdirSync(pasta).filter((a) => a.endsWith(".sql")).sort()) {
    const [, versao, nome] = arquivo.match(/^(\d+)_(.+)\.sql$/);
    if (feitas.has(versao)) { console.log(`Já aplicado: ${arquivo}`); continue; }
    await banco.query("begin");
    try {
      await banco.query(readFileSync(new URL(arquivo, pasta), "utf8"));
      await banco.query("insert into supabase_migrations.schema_migrations (version, name) values ($1, $2)", [versao, nome]);
      await banco.query("commit");
    } catch (e) { await banco.query("rollback"); throw e; }
    console.log(`Aplicado: ${arquivo}`);
  }
  await banco.query("notify pgrst, 'reload schema'");
} finally { await banco.end(); }

const roda = (...args) => spawnSync(process.execPath, args, { stdio: "inherit" }).status;
if (SENHA_EXEMPLOS && roda("ferramentas/criar-exemplos.mjs") !== 0) process.exit(1);
// Só mostra o resultado no registro; não impede a publicação.
if (TESTAR_SEPARACAO === "1") roda("--test", "--test-reporter=spec", "testes/separacao.test.mjs");
