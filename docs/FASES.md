# Fases

**Situação em 28/12/2026:** o Fabricio pediu para adiantar tudo que agrega ao app, menos a cobrança da licença. Já existem as fases 1 a 6 e a instalação no celular (parte da 7).
Falta: valor e vencimento da licença (fase 5, o Fabricio vai definir o plano), domínio próprio (fase 7), teste em celulares de verdade e revisão dos exercícios por profissional.

## 1. Base
Next.js + Supabase, login, os 4 perfis, tabelas com RLS e duas academias fictícias.
**Pronto quando:** cada perfil entra e vê só o que é seu, e o teste de separação entre academias passa.

## 2. Instrutor 4D dentro do app
Catálogo com os 40 exercícios, tela do exercício com o motor 4D, cores da academia e link próprio por aparelho.
**Pronto quando:** funciona liso em um Android intermediário e em um iPhone. Se travar, reduza sombra e resolução em aparelho fraco.

## 3. Treino do aluno e do professor
Professor monta treino (exercício, séries, repetições, carga, descanso). Aluno marca séries e vê a evolução da carga.
**Pronto quando:** um treino criado pelo professor aparece no celular do aluno e o que ele marca fica salvo.

## 4. Painel do dono da academia
Alunos, professores, mensalidades (controle manual), atrasados, quem não treina há mais de 10 dias e botão que abre a cobrança no WhatsApp.

## 5. Painel do Fabricio
Cadastrar academia, logo e cores com prévia, valor da licença, vencimento, bloquear e liberar.

## 6. Ajuda no dia a dia
QR Code por aparelho para imprimir e botão "Chamar o professor" com aviso na hora.

## 7. Instalar e publicar
PWA com ícone de cada academia, Vercel e domínio.

## Depois de ter clientes
Cobrança automática da licença, mais aparelhos, corpo feminino, avisos no celular.
