# Design do app da Academia Império

Tudo sai do **logo oficial** (`public/marca/logo-original.webp`, enviado pelo dono em 29/12/2026): leão com coroa, preto, dourado e prata. O logo nunca é redesenhado, recolorido nem posto sobre outra cor que não seja preto.

## Cor
| Nome | Valor | Papel |
|---|---|---|
| `--faixa` | `#000` | topo, menu do computador, entrada; é o fundo do logo |
| `--ouro` | `#F2B632` | botão principal, Treinar, dado conquistado (dia treinado, série feita), onde a pessoa está |
| `--ouro-baixo` / `--ouro-fundo` | `#7A6028` / `#2A200A` | fios, barras em segundo plano / fundo de aviso importante |
| `--prata` | `#E6E2D9` | escolha marcada (filtros, metas, opções), como o "ACADEMIA" do logo |
| `--fundo` / `--painel` | `#121110` / `#1C1A17` | fundo e cartões |
| `--texto` / `--suave` | `#F6F3EC` / `#B9B1A2` | texto e texto secundário |
| `--na-cor` | `#171002` | texto sobre dourado ou prata |

Dourado é liso: sem degradê, brilho nem metal na tela. O brilho fica só no logo. Texto sempre com 4,5:1 ou mais. No papel, o cartaz e os QR Codes são brancos.

## Letra
Uma família só: Archivo variável. Títulos largos e pesados, que conversam com o letreiro do logo; corpo normal, 17 px. Título 32 px no celular e 40 px no computador; subtítulo 21 e 24; nada abaixo de 13 px, e só no menu.

## Forma
Cantos de 6 px, bordas finas, sem sombra. Círculo só para Treinar, iniciais, medalhas e botões de ícone. Botões com pelo menos 44 px.

## Peças
- `Logo` na entrada, no cartaz e na abertura; `Simbolo` (só o leão) no topo, no menu e no ícone do celular.
- `Moldura`: faixa preta com título, texto, ação e abas; menu embaixo no celular e à esquerda no computador.
- `Colunata`: a semana do aluno em sete colunas; cada treino ergue uma, dourada.
- `Capa`: foto do 4D com texto por cima. `Numeros`: o dia da academia. `Avaliacoes`: comparação da avaliação física.
- Um botão dourado por tela. Os outros são `botao simples`.

## Imagem e ícone
Fotos só do próprio 4D (`public/fotos`). Ícones de linha em `app/icones.tsx`, sempre com nome. Sem emoji.
