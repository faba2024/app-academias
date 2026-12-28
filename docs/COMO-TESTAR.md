# Como ligar e conferir o app

O app já está publicado: https://app-academias-faba9.vercel.app (o resto deste guia é para rodar no seu computador).

## Roteiro rápido
1. `aluno@vulcao.example`: toque em **Começar treino**, conclua uma série, veja o descanso contar e toque em **Ver em 4D**. Depois veja **Evolução**.
2. `professor@vulcao.example`, em outro aparelho: o chamado aparece em até 10 segundos. Em **Alunos**, monte um treino para o Igor.
3. `dono@vulcao.example`: veja quem atrasou, dê baixa em uma mensalidade e cadastre um aluno.
4. `sistema@app.example`: cadastre uma academia com logo e cores e crie o acesso do dono.


Precisa do Node.js 22.18 ou mais novo (https://nodejs.org, versão LTS).

## 1. Criar o banco no Supabase (só na primeira vez)
1. Entre em https://supabase.com/dashboard e crie um **projeto novo** só para este app, região São Paulo.
2. No menu, abra **SQL Editor**. Para cada arquivo de `supabase/migrations`, na ordem do nome: copie o conteúdo, cole e clique em **Run**. Uma vez só cada um.
3. Em **Authentication**, abra a página de provedores de login (**Sign In / Providers**) e desligue **Allow new users to sign up**. O provedor de e-mail continua ligado.

## 2. Colocar as chaves
1. Na pasta do projeto, copie `.env.example` com o nome `.env.local`.
2. No Supabase, abra **Project Settings > API Keys** e copie para o `.env.local`:
   - `SUPABASE_PUBLISHABLE_KEY`: a chave que começa com `sb_publishable_`.
   - `SUPABASE_SECRET_KEY`: a chave que começa com `sb_secret_`. É secreta: só neste arquivo, nunca em conversa ou print.
3. `SUPABASE_URL`: o endereço do projeto, no formato `https://CODIGO.supabase.co` (botão **Connect** no topo do painel).
4. `SENHA_EXEMPLOS`: invente uma senha com 8 caracteres ou mais para as contas fictícias.

## 3. Preparar
Na pasta do projeto, um comando por vez:

    npm install
    npm run exemplos
    npm run teste

O teste tem que terminar com `pass 44` e `fail 0`.

## 4. No computador
Rode `npm run dev` e abra http://localhost:3000. Todas as contas usam a senha de `SENHA_EXEMPLOS`:

| Conta | O que deve aparecer |
|---|---|
| `sistema@app.example` | As academias, com número de alunos, sem nome de aluno |
| `dono@vulcao.example` | Recebido no mês, atrasados e sumidos, em tema escuro |
| `professor@vulcao.example` | Alunos sem treino e parados, sem ver mensalidade |
| `aluno@vulcao.example` | O treino do Diego |
| `aluno@mare.example` | O treino da Lívia, em tema claro |

Para tentar "invadir": entre como `dono@vulcao.example` e abra http://localhost:3000/a/mare. Tem que dar "Página não encontrada".

## 5. No celular
1. Celular e computador no mesmo Wi-Fi.
2. Pare o comando anterior (Ctrl+C) e rode `npm run celular`.
3. Descubra o IP do computador: no Windows, `ipconfig`, linha "Endereço IPv4". No Mac, Ajustes > Wi-Fi > Detalhes.
4. No celular, abra `http://IP-DO-COMPUTADOR:3000`, por exemplo `http://192.168.0.10:3000`.
5. Se não abrir, libere o Node.js no aviso do firewall do Windows (redes privadas).

As contas de exemplo são só para teste. Antes de ter clientes de verdade, use outro projeto do Supabase, sem elas.
