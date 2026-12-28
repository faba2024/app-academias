# Como funciona um exercício

Eixos em metros: **x** = frente do aluno, **y** = cima, **z** = direita do aluno.

Em `demo-4d/exercicios.js`, cada item de `EX` tem:

| Campo | Significado |
|---|---|
| `id`, `g`, `nome`, `ap` | endereço, grupo, nome e aparelho |
| `dose` | `[séries, repetições, descanso]` |
| `pr`, `se` | músculos principais e secundários |
| `des` | `1` quando o movimento começa descendo |
| `cam` | `[altura, enquadramento, ângulo]` |
| `fases`, `passos` | textos |
| `erros` | `[nome, por que é ruim, correção, músculos, junta do anel, ângulo]` |
| `pose(t, erro)` | postura; `t` vai de 0 a 1; `erro` é `null`, `0` ou `1` |
| `monta(k)` | desenha o aparelho; `k.fx.push((P,t,o)=>…)` move peças a cada quadro |

Músculos: peito, costas, trapezio, ombro, biceps, triceps, antebraco, abdomen, obliquo, lombar, gluteo, quadriceps, posterior, panturrilha, adutor, abdutor.

## O que `pose` devolve
- `quadril`: posição; `inc`: inclinação do tronco em graus (0 em pé, 90 de bruços, -90 deitado de costas).
- `curva`: curvatura da coluna; `cabeca`: inclinação da cabeça; `encolhe`: ombros para cima.
- Mãos: `mao(s,P)` (onde segura) com `cot(s)` (para onde aponta o cotovelo), ou `braco(s,P)` com as direções do braço e do antebraço. `polegar(s)` define a pegada.
- Pernas: `pe(s,P)` com `joelho(s)`, ou `perna(s,P)` com as direções da coxa e da canela.
- `s` vale 1 na direita e -1 na esquerda.

## Para criar um novo
Copie o exercício mais parecido, troque o `id`, ajuste a pose, depois o aparelho, e confira com `python ferramentas/fotos.py id-novo`. Confira também com um profissional de educação física.
