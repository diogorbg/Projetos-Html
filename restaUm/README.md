# Resta Um

O clássico jogo de tabuleiro, direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/restaUm/restaUm.html)**

![Resta Um no tabuleiro triangular, modo Restam 12](restaUm.png)

## Como jogar

Uma peça pula sobre a vizinha e cai no espaço vazio logo depois dela. A peça pulada sai do tabuleiro. O jogo tem dois tabuleiros, e cada um tem suas direções de pulo:

- **Cruz:** o tradicional, com 33 casas. Os pulos são na horizontal e na vertical.
- **Triângulo:** 28 casas, em linhas de 1 a 7. Os pulos são na horizontal e nas duas diagonais.

Você vence quando sobra apenas uma peça.

Para mover, toque em uma peça e depois em um dos espaços destacados.

O botão ao lado do placar abre o jogo em tela cheia. Ele só aparece nos navegadores que permitem isso; no iPhone, por exemplo, não há essa opção.

## Modos de jogo

Fechar o tabuleiro completo é difícil. Por isso, dá para treinar o final da partida primeiro e aumentar o desafio aos poucos. O tabuleiro e o modo são escolhidos no título do jogo.

| Modo | Como começa |
| --- | --- |
| **Restam 6, 8, 10 ou 12** | Perto do final, ideal para aprender |
| **Restam 16, 20, 24 ou 28** | Cada vez mais perto do tabuleiro cheio (o 28 só existe na cruz) |
| **Resta Um** | O tabuleiro completo: 32 peças na cruz ou 27 no triângulo |

Na cruz completa, o vazio inicial fica no centro. No triângulo, ele é sorteado entre as 18 casas que têm solução; nas outras 10, incluindo o centro, é impossível vencer.

Nos modos de treino, as posições são sorteadas e sempre têm solução. A cada 3 vitórias, o jogo sugere passar para o modo seguinte.

## Ajuda

- **Desfazer e Refazer:** sem limite.
- **Dica:** mostra uma jogada que ainda leva à vitória.
- **Ver solução:** joga sozinho a partir da posição atual. Você pode parar no meio e continuar dali.
- **Aviso automático:** se você errar e já não der para vencer, o jogo avisa três jogadas depois e oferece voltar até antes do erro.

## Pontuação

- Nos modos de treino, o placar conta as vitórias.
- No Resta Um, ele guarda o recorde: o menor número de peças que sobrou.
- Cada tabuleiro tem o seu próprio placar.

Partidas com **Dica** ou **Ver solução** não pontuam. Desfazer e voltar pelo aviso automático são permitidos. Os resultados ficam salvos no próprio navegador.

## Para quem quer mexer no código

Tudo está em um único arquivo, [restaUm.html](restaUm.html), sem dependências nem instalação: basta abrir no navegador.

Para mudar os modos ou os vazios iniciais de cada tabuleiro, edite `FORMAS`. As constantes logo abaixo definem quantas vitórias são necessárias para subir de modo e quando o aviso automático aparece.
