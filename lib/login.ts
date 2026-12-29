import { limpa } from "./formato";
import { SLUG } from "./marca";

// Aluno que se cadastra sozinho entra só com nome e senha. O login precisa de um e-mail, então o nome vira um endereço interno
// que não existe (".invalid" é reservado para isso).
const FIM = ".invalid";
export const nomeDeLogin = (nome: string) => limpa(nome).replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "");
export const emailDoNome = (nome: string) => `${nomeDeLogin(nome).slice(0, 60)}@${SLUG}${FIM}`;
export const entraPorNome = (email: string) => email.endsWith(FIM);
/** O que a pessoa digita para entrar. */
export const comoEntra = (email: string) => (entraPorNome(email) ? email.split("@")[0].replaceAll(".", " ") : email);
