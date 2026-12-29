# Design do app da Academia Império

Identidade **provisória**, criada sem o logo oficial. Quando o logo e as cores chegarem, mude `lib/marca.ts`, `app/marca.tsx`, `app/icon.svg` e o bloco `:root` de `app/globals.css`, e rode `node ferramentas/arte-da-loja.mjs`.

## Ideia
Império: púrpura romana e colunas. A semana do aluno é uma colunata de sete colunas, e cada treino ergue uma. É o único elemento decorativo do app, e ele informa.

## Cor
| Nome | Valor | Papel |
|---|---|---|
| `--marca` | `#5C0F36` | faixa do topo, seleção, dados em gráficos, ícones |
| `--marca-funda` | `#3D0823` | menu do computador, chamados dos alunos |
| `--marca-clara` | `#F0DDE6` | texto secundário sobre a púrpura, iniciais |
| `--acao` | `#FF8A3D` | só o botão principal, o Treinar e a coluna do dia treinado; texto por cima em `#2A0716` |
| `--fundo` / `--painel` | `#F5F2F3` / `#FFFFFF` | fundo e cartões |
| `--texto` / `--suave` | `#1E0C15` / `#624C57` | texto e texto secundário |
| `--linha` | `#E2D7DD` | bordas |

O laranja nunca vira texto sobre fundo claro nem cor de gráfico: não tem contraste. Texto sempre com 4,5:1 ou mais.

## Letra
Uma família só: Archivo variável. Títulos largos (112% a 122%) e pesados; corpo normal, 17 px. Título 32 px no celular e 40 px no computador; subtítulo 21 e 24; nada abaixo de 13 px, e só no menu.

## Forma
Cantos de 6 px, bordas finas, sem sombra. Círculo só para o botão Treinar, as iniciais e os botões de ícone. Botões com pelo menos 44 px.

## Peças
- `Moldura`: faixa púrpura com título, texto, ação e abas; menu embaixo no celular e à esquerda no computador.
- `Capa`: foto do 4D com texto por cima, só para treinos e grupos musculares.
- `Colunata`: a semana. `Numeros`: o dia da academia, para a equipe. `Avaliacoes`: comparação da avaliação física.
- Um botão laranja por tela. Os outros são `botao simples`.

## Imagem e ícone
Fotos só do próprio 4D (`public/fotos`). Ícones de linha em `app/icones.tsx`, sempre com nome. Sem emoji.
