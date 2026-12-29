# Como ligar e conferir o app

O app já está publicado: https://app-academias.vercel.app (o resto deste guia é para rodar no seu computador).

## Roteiro rápido
1. `aluno@imperio.example`: toque em **Treinar**, conclua uma série e toque em **Ver em 4D**. Depois abra **Evolução**, **Avaliação física**.
2. `professor@imperio.example`: em **Avaliações**, abra o Caio e faça a primeira. Em **Alunos**, monte um treino para o Igor.
3. Dono: dê baixa em uma mensalidade e, em **Academia**, preencha horários e contato.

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

O teste tem que terminar com `pass 60` e `fail 0`.

## 4. No computador
Rode `npm run dev` e abra http://localhost:3000. Todas as contas usam a senha de `SENHA_EXEMPLOS`:

| Conta | O que deve aparecer |
|---|---|
| dono (veja abaixo) | Recebido no mês, atrasados e sumidos |
| `professor@imperio.example` | Alunos sem treino, parados e para avaliar, sem mensalidade |
| `aluno@imperio.example` | O treino do Diego, com três avaliações físicas |

Se o banco ainda não tiver dono, o comando cria `dono@imperio.example`.

Para tentar "invadir": entre como aluno e abra http://localhost:3000/equipe. O app não pode mostrar a tela.

## 5. No celular
1. Celular e computador no mesmo Wi-Fi.
2. Pare o comando anterior (Ctrl+C) e rode `npm run celular`.
3. Descubra o IP do computador: no Windows, `ipconfig`, linha "Endereço IPv4". No Mac, Ajustes > Wi-Fi > Detalhes.
4. No celular, abra `http://IP-DO-COMPUTADOR:3000`, por exemplo `http://192.168.0.10:3000`.
5. Se não abrir, libere o Node.js no aviso do firewall do Windows (redes privadas).

As contas de exemplo são só para teste. Antes de chamar os alunos de verdade, tire o acesso delas em Alunos e Equipe e apague `SENHA_EXEMPLOS` da Vercel.
