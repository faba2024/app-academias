# Treino 4D, app para academias (SaaS com instrutor 4D)

Projeto do Fabricio Dev (Rio do Pires, BA). Responda sempre em português do Brasil, em linguagem simples.

## O que é
Um sistema só, usado por várias academias. Cada uma paga mensalidade (referência: R$ 59,90) e tem logo, cores, professores e alunos próprios. O diferencial é o instrutor 4D: um corpo realista mostra como usar cada aparelho, a forma certa e os erros comuns.

O objetivo principal é **facilitar a vida de quem trabalha na academia**: o aluno tira a dúvida básica no app e o professor atende quem mais precisa. O app é assistente do professor, não substituto.

## Quem usa
| Perfil | Faz o quê |
|---|---|
| Dono do sistema (Fabricio) | Cadastra academias, personaliza, vê quem pagou, bloqueia e libera |
| Dono da academia | Cadastra professores e alunos, controla mensalidades, vê quem atrasou e quem sumiu |
| Professor | Monta treinos com os exercícios do catálogo, recebe chamados dos alunos |
| Aluno | Vê o treino do dia, assiste ao 4D, marca séries, acompanha cargas, chama o professor |

## O que já existe
- `demo-4d/`: demonstração pronta e funcionando, HTML e JavaScript puros com three.js r128.
  - `motor.js`: esqueleto, cinemática inversa, músculos e peças dos aparelhos (`Kit`).
  - `exercicios.js`: os 40 exercícios. Cada um tem `pose(t, erro)` e `monta(k)`.
  - `corpo.js`, `pele.jpg`, `poros.jpg`: **gerados**. Não edite à mão; mude `ferramentas/gerar_corpo.py`.
  - `index.html`: tela, luz, menu e controles. `#leg-press` no endereço abre direto o exercício (base para QR Code).
- `referencia/telas/`: telas aprovadas como direção visual (aluno, dono da academia, painel geral). São fonte de layout e cores, não código para reaproveitar: usam um formato próprio e não abrem sozinhas no navegador.
- `docs/EXERCICIOS.md`: como criar ou corrigir um exercício.

Rodar a demo: `python -m http.server 8000` na raiz e abrir `http://localhost:8000/demo-4d/`. Abrir o arquivo com dois cliques não funciona, porque o navegador bloqueia as texturas.
- App da Fase 1 (Next.js) na raiz: telas em `app/`, acesso ao banco em `lib/dados.ts`, tabelas e RLS em `supabase/migrations/`, teste de separação em `testes/`. Como rodar: `docs/COMO-TESTAR.md`.
  - O navegador nunca fala direto com o Supabase. O app usa só a chave pública; a secreta fica em `lib/admin.ts`, só para criar login e senha, sempre depois de conferir a permissão com o login da pessoa.
  - O dono do sistema não vê professores nem alunos, por privacidade. Toda tabela nova entra no teste de separação.

- Fase 2: catálogo em `/a/<academia>/exercicios` e um endereço por exercício (`/a/<academia>/exercicios/leg-press`, base do QR Code; quem não entrou faz login e volta para ele).
  - `motor-4d/cena.js` é a cena usada no app (luz, câmera, qualidade que cai sozinha em aparelho fraco). O motor continua em `demo-4d/`.
  - `ferramentas/copiar-4d.mjs` roda antes de `dev` e `build`: copia o motor para `public/4d/` e gera `lib/exercicios.json`. Não edite esses dois à mão.
  - Revisão do profissional: `APROVACOES` em `lib/exercicios.ts`. Exercício sem revisão mostra o aviso na tela.

- Fases 3 a 6 e instalação: toda tela e ação de academia começa por `acesso(slug, ...papeis)` em `lib/dados.ts`; ações em `app/a/[slug]/acoes.ts` e `app/sistema/acoes.ts`.
  - Treino: `treinos`, `treino_itens` (gravados juntos por `salvar_treino`) e `series_feitas`. O aluno só marca o dia de hoje; tirar um exercício não apaga o histórico.
  - Mensalidade: `fichas` e `pagamentos`. O professor não vê. A conta de atraso é a função `mensalidades` no banco.
  - Marca: `app/tema.ts` e `lib/cores.ts`. Entrada, ícone e manifesto por academia em `app/marca/[slug]/`. Antes do login só saem nome, logo e cores (`marca_publica`, `logo_publica`).
  - Senha provisória: aparece uma vez para a recepção; `eu()` manda para `/senha` até a pessoa criar a dela.
  - Fotos: `public/fotos/`, tiradas do 4D dentro de uma academia montada em 3D por `ferramentas/fotografar.mjs` (`<id>.webp` e `capa-<grupo>.webp`). Refaça quando um exercício mudar.
  - Chamados: a tela da equipe confere a cada 10 segundos e só avisa com o app aberto.
- App do aluno (refeito em 28/12/2026, a pedido do Fabricio, que achou o anterior feio e com poucas opções):
  - `inicio-aluno.tsx` (semana, próximo treino, avisos), `treinos/` (lista, detalhe e `fazer`, a tela de treinar), `evolucao/` (calendário, conquistas, gráficos), `ferramentas/` (cronômetro e anilhas), `exercicios/` com favoritos, `conta/` com meta da semana.
  - Série feita é gravada pela rota `serie/route.ts` (com `keepalive`), não por ação: ações saem em fila e se perdem ao fechar o app.
  - Banco: `preferencias` (só o próprio aluno vê), `avisos` (o dono escreve, todos leem) e a função `sessoes` (histórico por dia). Contas de treino em `lib/treinos.ts`.
- Telas da equipe (refeitas em 28/12/2026): `inicio-dono.tsx` e `inicio-professor.tsx` usam `hoje.tsx` (treinaram hoje, treinando agora, movimento). O dinheiro só aparece para o dono.
  - Números prontos no banco: `movimento`, `treinos_de_hoje` e `recebido_por_mes`. "Treinando agora" é quem marcou série nos últimos 30 minutos e não terminou.
  - Pessoas aparecem com as iniciais (`Iniciais` em `app/foto.tsx`): o app não guarda foto de ninguém.
- São três apps instaláveis, cada um com ícone e domínio próprios (`lib/site.ts`): no mesmo domínio o Android não deixa instalar o segundo. Alunos em `app-academias.vercel.app`, equipe em `app-academias-equipe.vercel.app`, painel em `app-academias-painel.vercel.app`. Páginas: `/painel` (dono do sistema), `/baixar/[slug]/equipe` (dono, professor e personal) e `/baixar/[slug]` (alunos). O código é um só; muda o manifesto, o ícone e a tela de entrada (`?equipe=1`).
- Cadastro da equipe: `/cadastro/[slug]/equipe`, aberto a qualquer pessoa, sem código e sem aprovação (decisão do Fabricio em 28/12/2026, avisado do risco: um aluno pode virar professor e ver os colegas). O dono fecha em Equipe (`convites.aberto`); fechado, só vale o link com `?c=CODIGO`.
- Login do painel: o dono do sistema troca em `/sistema/login`. `criar-exemplos.mjs` só cria `sistema@app.example` se não existir nenhum dono do sistema.
- App do aluno (28/12/2026): o aluno cria os próprios treinos (`treinos.do_aluno`), usa os de `lib/programas.ts` e não mexe nos do professor. Água e atividades só ele vê; objetivo e avaliação do treino a equipe também vê. O ranking é por adesão, mostra só primeiro nome e inicial, e nunca menor de idade. Os programas prontos não foram revisados: mantenha o aviso.
- App da App Store (28/12/2026, ver `docs/APP-STORE.md`): um app só, em Capacitor (`ios/`, `capacitor.config.json`), que abre `/app`, onde a pessoa procura a academia (`buscar_academias`). Recursos do celular em `lib/celular.ts`; no navegador eles não fazem nada. `lib/nativo.ts` só muda a tela, nunca dá permissão. O nome é "Treino 4D" (escolha do Fabricio); o código `app.treino4d` ainda pode mudar até o primeiro envio. Em `capacitor.config.json`, o endereço fica sem caminho (`appStartPath` cuida disso), senão as outras telas abrem no Safari.
- Ajuda (`/ajuda`): o formulário grava em `mensagens_ajuda`, sem academia, e só o dono do sistema lê, em `/sistema/mensagens`. Símbolo do Treino 4D: `app/icon.svg` e `app/marca-sistema.tsx` (o mesmo desenho nos dois); depois de mudar, rode `ferramentas/arte-da-loja.mjs`.
- Conta excluída pelo aluno (`excluir_minha_conta`): apaga tudo o que é dele e o login. Se houve pagamento, sobra `membros` sem nome e com `usuario_id` nulo, que ninguém vê, só para as contas da academia fecharem.
- Remover academia: `situacao = 'removida'`. Some da lista e do público, ninguém entra, os dados ficam e dá para trazer de volta. Nunca apague a linha.
- App dos alunos: `/baixar/[slug]` é a página pública que o aluno abre pelo link ou QR Code. A equipe acha o link, o WhatsApp e o cartaz em `/a/[slug]/divulgar`; o dono do sistema, em `/sistema/[slug]`. Todo link que sai do app usa `lib/site.ts`, porque só o domínio principal abre sem login da Vercel.
- Cadastro pelo aluno: `/cadastro/[slug]` (público) pede nome, nascimento e senha. Cria o aluno e uma linha em `cadastros`, e ele entra direto, sem liberação da academia (decisão do Fabricio em 28/12/2026). Limite de 80 cadastros por dia em cada academia.
  - Ele entra com o nome: `lib/login.ts` transforma o nome em um e-mail interno `.invalid`, por academia.
  - Peso e altura: `medidas`, em `/a/[slug]/medidas`. Dado de saúde: opcional, com autorização, só para maiores de 18 anos, e só o próprio aluno lê. O início lembra uma vez por mês; "Agora não" adia 30 dias (`preferencias.medidas_adiadas`).
- Visual: foto grande com texto por cima (`Capa`) para o que abre a tela, um botão principal por tela, ícones de linha em `app/icones.tsx` sempre com nome. Nada de emoji, enfeite sem função ou foto que não seja do 4D.

## Tecnologia
- Next.js (App Router) com TypeScript, Supabase (login, banco, arquivos) e Vercel.
- PWA instalável em iPhone e Android, com nome, ícone e cores da academia.
- O motor 4D continua em JavaScript puro, carregado só na tela do exercício. Não reescreva em React nem atualize o three.js sem pedido: o visual foi ajustado para a r128.

## Regras que não podem ser quebradas
1. **Dados separados por academia.** Toda tabela de academia tem `academia_id` e RLS ligado. Teste que a academia A não lê nem altera nada da B.
2. A chave `service_role` do Supabase nunca vai para o navegador nem para o Git. Segredos ficam em `.env.local`.
3. Academia bloqueada por atraso perde o acesso, mas **nunca os dados**.
4. Colete só o necessário do aluno. Não peça dados de saúde, CPF ou foto sem o Fabricio decidir isso. Decidido em 28/12/2026: data de nascimento no cadastro, e peso e altura opcionais.
5. Nenhum movimento ou texto de exercício foi revisado por profissional de educação física. Mantenha o aviso na tela e um campo de aprovação (`aprovado_por`, `aprovado_em`) por exercício.
6. Dados de exemplo usam academias fictícias (Academia Vulcão, Studio Maré), nunca nomes reais.
7. Não prometa na interface o que não funciona. Botão sem função não entra.

## Visual
- Academia Vulcão: fundo `#16130F`, painel `#241F1A`, texto `#FAF6F1`, destaque `#FF6A2B`, Barlow e Barlow Condensed, cantos de 8 px.
- Studio Maré: fundo `#EFF6F7`, painel branco, texto `#0F2E35`, destaque `#00707E`, Nunito, cantos de 24 px.
- As cores de cada academia vêm do banco e viram variáveis CSS. Garanta contraste legível com qualquer cor escolhida.
- Logo da academia pequena no topo. Celular primeiro. Botões com pelo menos 44 px.

## Como trabalhar
- Uma fase por vez (veja `docs/FASES.md`). Ao terminar, rode, teste, explique em poucas linhas como conferir e espere o ok.
- Antes de mudar banco, pagamento ou apagar algo, explique e pergunte.
- Faça um commit a cada etapa que funciona, para dar para voltar atrás.
- Ao mexer no 4D, confira com `python ferramentas/fotos.py nome-do-exercicio` e olhe as imagens.
