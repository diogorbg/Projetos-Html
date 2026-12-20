# Resta Um

O clássico jogo de tabuleiro, direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/restaUm/restaUm.html)**

![Resta Um no modo Restam 12](restaUm.png)

## Como jogar

Uma peça pula sobre a vizinha e cai no espaço vazio logo depois dela. A peça pulada sai do tabuleiro. Só valem pulos na horizontal e na vertical.

Você vence quando sobra apenas uma peça.

Para mover, toque em uma peça e depois em um dos espaços destacados.

## Modos de jogo

Fechar o tabuleiro completo é difícil. Por isso, dá para treinar o final da partida primeiro e aumentar o desafio aos poucos. O modo é escolhido no título do jogo.

| Modo | Como começa |
| --- | --- |
| **Restam 6, 8, 10 ou 12** | Perto do final, ideal para aprender |
| **Restam 16, 20, 24 ou 28** | Cada vez mais perto do tabuleiro cheio |
| **Resta Um** | O jogo clássico, com 32 peças e o centro vazio |

Nos modos de treino, as posições são sorteadas e sempre têm solução. A cada 3 vitórias, o jogo sugere passar para o modo seguinte.

## Ajuda

- **Desfazer e Refazer:** sem limite.
- **Dica:** mostra uma jogada que ainda leva à vitória.
- **Ver solução:** joga sozinho a partir da posição atual. Você pode parar no meio e continuar dali.
- **Aviso automático:** se você errar e já não der para vencer, o jogo avisa três jogadas depois e oferece voltar até antes do erro.

## Pontuação

- Nos modos de treino, o placar conta as vitórias.
- No Resta Um, ele guarda o recorde: o menor número de peças que sobrou.

Partidas com **Dica** ou **Ver solução** não pontuam. Desfazer e voltar pelo aviso automático são permitidos. Os resultados ficam salvos no próprio navegador.

## Para quem quer mexer no código

Tudo está em um único arquivo, [restaUm.html](restaUm.html), sem dependências nem instalação: basta abrir no navegador.

Para mudar os modos, edite a lista `MODOS`. As constantes logo abaixo dela definem quantas vitórias são necessárias para subir de modo e quando o aviso automático aparece.
