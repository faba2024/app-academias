# App da Academia Império

Projeto do Fabricio Dev (Rio do Pires, BA). Responda sempre em português do Brasil, em linguagem simples.

## O que é
O app próprio da **Academia Império**, uma academia só. Em 29/12/2026 o Fabricio desistiu do SaaS para várias academias ("Treino 4D"): não volte com painel de academias, escolha de academia, cores por academia nem licença. A versão antiga está no commit `a760a8f`.

O objetivo é **facilitar a vida de quem trabalha na academia**: o aluno tira a dúvida básica no app e o professor atende quem mais precisa. O app é assistente do professor, não substituto. O diferencial é o instrutor 4D.

## Quem usa
| Perfil | Faz o quê |
|---|---|
| Dono | Alunos, equipe, mensalidades, avisos, horários e contato, link do app, mensagens da ajuda |
| Professor | Monta treinos, faz avaliação física, recebe chamados |
| Aluno | Treina com o 4D, marca séries, vê a evolução e as avaliações, chama o professor |

## Onde está cada coisa
- `lib/marca.ts` (nome e cores), `app/marca.tsx` e `public/marca/` (logo oficial), `DESIGN.md` (regras do visual).
- `app/(app)/`: telas de quem entrou. Toda tela e ação começa por `acesso(...papeis)` em `lib/dados.ts`. Ações em `acoes.ts` (equipe), `acoes-aluno.ts` e `acoes-avaliacao.ts`.
- `app/moldura.tsx`: faixa do topo e menu. Públicas: `/entrar`, `/baixar`, `/criar-conta`, `/cadastro`, `/cadastro/equipe` (com `?c=CODIGO` ou digitando o código), `/privacidade`, `/ajuda`.
- `next.config.ts` leva os endereços antigos (`/a/...`, `/app`, `/painel`) para os novos: já há links e QR Codes por aí.
- `demo-4d/`: motor 4D em JavaScript puro com three.js r128. `corpo.js`, `pele.jpg` e `poros.jpg` são gerados por `ferramentas/gerar_corpo.py`. Como mudar exercício: `docs/EXERCICIOS.md`.
- `motor-4d/cena.js`: a cena usada no app. `ferramentas/copiar-4d.mjs` copia o motor para `public/4d/` e gera `lib/exercicios.json`; não edite esses dois à mão.
- `public/fotos/`: tiradas do 4D por `ferramentas/fotografar.mjs`. Refaça quando um exercício mudar.
- `referencia/telas/`: telas da ideia antiga, só histórico.
- Rodar e testar: `docs/COMO-TESTAR.md`. iPhone: `docs/APP-STORE.md`.

## Como funciona
- O navegador nunca fala direto com o Supabase. A chave secreta fica em `lib/admin.ts`, só no servidor, sempre depois de conferir a permissão.
- Cadastro do aluno: `/cadastro`, com nome, nascimento e senha; entra direto, sem liberação (decisão do Fabricio). Ele entra com o nome: `lib/login.ts` cria um e-mail interno `.invalid`.
- Cadastro do professor: só com o código da equipe, digitado ou pelo link, que está em Equipe. Sem aprovação, mas com código, porque professor vê avaliação física. O dono troca o código quando quiser.
- Treino: `treinos`, `treino_itens` (gravados juntos por `salvar_treino`) e `series_feitas`. O aluno só marca o dia de hoje e não mexe no treino do professor. Série é gravada por `serie/route.ts` com `keepalive`.
- Avaliação física: `autorizacoes` e `avaliacoes_fisicas`. Só com autorização do aluno, maior de 18 anos. Leem o aluno e os professores; o dono não. Retirou a autorização, o professor para de ver na hora. A conta por dobras (`lib/dobras.ts`) guarda só o percentual.
- "Meu peso" (`medidas`), água e atividades: só o aluno vê.
- Mensalidade: `fichas` e `pagamentos`. O professor não vê telefone nem dinheiro.
- Ranking por adesão, só primeiro nome e inicial, nunca menor de idade.
- Conta excluída (`excluir_minha_conta`): apaga tudo do aluno. Se houve pagamento, sobra um `membros` sem nome, para as contas fecharem.
- `lib/celular.ts` e `lib/nativo.ts`: recursos do app de iPhone. Só mudam a tela, nunca dão permissão.

## Tecnologia
Next.js (App Router) com TypeScript, Supabase e Vercel. PWA instalável. Não reescreva o 4D em React nem atualize o three.js sem pedido.

## Regras que não podem ser quebradas
1. Toda tabela tem `academia_id` e RLS ligado, e entra em `testes/separacao.test.mjs`. As academias antigas de teste continuam no banco, sem acesso.
2. A chave `service_role` nunca vai para o navegador nem para o Git. Segredos ficam em `.env.local`.
3. Nunca apague dados da academia para resolver um problema.
4. Colete só o necessário. Não peça CPF, foto nem dado de saúde novo sem o Fabricio decidir.
5. Nenhum exercício nem programa pronto foi revisado por profissional de educação física. Mantenha o aviso e `APROVACOES` em `lib/exercicios.ts`.
6. Pessoas de exemplo são fictícias, `@imperio.example`.
7. Botão sem função não entra.

## Como trabalhar
- Terminou, testou, publicou: o Fabricio não quer confirmar cada publicação. Antes de apagar dado ou mexer em cobrança, explique e pergunte.
- Um commit a cada etapa que funciona.
- Ao mexer no 4D, confira com `python ferramentas/fotos.py nome-do-exercicio` e olhe as imagens.
