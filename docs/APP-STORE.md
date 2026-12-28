# Treino 4D na App Store

Um app só, para todas as academias. O aluno baixa, escolhe a academia dele, e o app fica com o logo e as cores dela.

## O que já está pronto
- Projeto do iPhone em `ios/`, feito com Capacitor (`capacitor.config.json`). Ele abre `https://app-academias.vercel.app/app`, então quase toda melhoria chega ao celular sem nova versão na loja.
- Escolha da academia (`/app`), lembrete de treino, aviso do fim do descanso com a tela apagada, vibração e tela de sem internet.
- O que a Apple cobra: excluir a própria conta (Perfil), privacidade (`/privacidade`) e ajuda (`/ajuda`).
- Ícone e abertura (`node ferramentas/arte-da-loja.mjs`) e fotos da loja em `loja/telas/`, no tamanho de 6,9 polegadas.
- Teste de montagem no GitHub: aba Actions, "App do iPhone". Verde quer dizer que o app compila.

## O que só o Fabricio pode fazer
1. **Conferir o nome.** Fabricio escolheu "Treino 4D" em 28/12/2026. Buscas na internet nesse dia não acharam outro app nem marca com o nome. Falta procurar direto na App Store e no INPI. A Apple só confirma se está livre na hora de criar o app na conta. Se precisar trocar, ele fica em `capacitor.config.json` e em `CFBundleDisplayName` (`ios/App/App/Info.plist`).
2. **Escolher o código do app** (hoje `app.treino4d`, ainda dá para trocar). Ele fica em `capacitor.config.json` e em `project.pbxproj`. Depois do primeiro envio, não muda nunca mais.
3. **Abrir a conta de desenvolvedor** em https://developer.apple.com/programs/ . Como pessoa física, a loja mostra o seu nome. Como empresa, precisa de CNPJ e do número D-U-N-S, que é gratuito.
4. **Olhar as mensagens da ajuda.** A página de ajuda tem um formulário, e as mensagens chegam no painel, em Mensagens. Se quiser mostrar também um e-mail, ponha na Vercel a variável `CONTATO_EMAIL`.
5. **Pedir a revisão dos exercícios e dos treinos prontos** a um profissional de educação física. O aviso de "não revisado" na tela pode fazer a Apple recusar. O material para ele preencher sai com `node ferramentas/material-de-revisao.mjs saida.pdf`.

## Depois da conta aberta
- Criar a chave de envio no App Store Connect e guardar nos segredos do GitHub (Settings, Secrets and variables, Actions). Nunca na conversa nem em arquivo.
- Acrescentar o passo de assinar e enviar em `.github/workflows/iphone.yml`.
- Testar em um iPhone de verdade pelo TestFlight antes de pedir a análise.

## Textos da loja (rascunho)
- **Nome na loja (até 30 letras):** Treino 4D: sua academia
- **Subtítulo (até 30 letras):** Ficha, cargas e professor
- **Categoria:** Saúde e fitness
- **Palavras-chave:** treino,academia,musculação,exercícios,ficha,professor,personal,cargas,séries,cronômetro
- **Descrição:**

  O app da sua academia. Veja o treino do dia, aprenda cada exercício em 4D e acompanhe suas cargas.

  - Treino do professor, treinos prontos ou montados por você
  - Exercícios em 4D, com a forma certa e os erros comuns
  - Séries, cargas e descanso com aviso
  - Lembrete nos dias de treino
  - Evolução, desafio do mês, água e outras atividades
  - Chame o professor quando tiver dúvida

  Para usar, sua academia precisa fazer parte do sistema. O app não substitui a orientação de um profissional.
- **Privacidade:** https://app-academias.vercel.app/privacidade
- **Suporte:** https://app-academias.vercel.app/ajuda

## Questionário de privacidade da Apple
Tudo ligado à pessoa, usado só para o app funcionar, sem rastreamento e sem anúncio:
- Informações de contato: nome e telefone
- Saúde e fitness: treinos, peso, altura, água e atividades
- Informações financeiras: histórico da mensalidade anotado pela academia
- Conteúdo do usuário: comentário sobre o treino
- Outros dados: data de nascimento

## Recado para quem analisa
Explique que a academia é escolhida na primeira tela (use "Academia Vulcão"), que o aluno cria a própria conta, que a mensalidade é da academia física e não é paga no app, e onde fica Excluir minha conta. O login de teste vai só no formulário da Apple, nunca neste arquivo, porque o repositório é público.

## Risco conhecido
A Apple recusa app que é só um site embrulhado (regra 4.2) e vários apps iguais trocando a marca (4.2.6). Por isso é um app só, com recursos do próprio celular. Mesmo assim, a decisão é dela, e pode pedir mudanças.
