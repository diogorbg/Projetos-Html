# Block Puzzle

Um tabuleiro quadrado e um punhado de peças de blocos, parecidas com as do Tetris. Arraste as peças até não sobrar nenhuma casa vazia. Direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/blockPuzzle/blockPuzzle.html)**

![Block Puzzle 8×8 no meio da partida, com uma peça marrom sendo arrastada para o canto do tabuleiro](blockPuzzle.png)

## Como jogar

Arraste uma peça da bandeja até o tabuleiro. Enquanto ela estiver sobre um lugar onde cabe, uma sombra mostra onde vai encaixar. Ao soltar, ela encaixa ali. As regras são estas:

- As peças **não giram**: cada uma entra do jeito que aparece na bandeja.
- Uma peça não fica sobre outra nem sai do tabuleiro.
- Você vence quando **todas as casas** estiverem cobertas. Como a soma das peças é exatamente o tamanho do tabuleiro, isso é o mesmo que usar todas elas.

Uma peça que já está no tabuleiro pode ser arrastada para outro lugar. Para devolvê-la à bandeja, toque nela sem arrastar ou arraste-a para fora do tabuleiro. Na bandeja, a silhueta cinza mostra o lugar de cada peça.

No celular, a peça arrastada fica um pouco acima do dedo, para o dedo não esconder onde ela vai encaixar.

No teclado, **Tab** passa pelas peças, **Enter** ergue a peça escolhida, as **setas** a movem pelo tabuleiro, **Enter** solta e **Esc** cancela. **Delete** devolve à bandeja a peça que está no tabuleiro.

O botão ao lado do placar abre o jogo em tela cheia. Ele só aparece nos navegadores que permitem isso; no iPhone, por exemplo, não há essa opção.

## Tamanhos

O tamanho é escolhido no título do jogo. Quanto maior o tabuleiro, mais peças e maiores.

| Tabuleiro | Quadrados por peça | Peças |
| --- | --- | --- |
| **6×6** | de 3 a 5 | de 8 a 11 |
| **7×7** | de 3 a 5 | de 11 a 15 |
| **8×8** | de 3 a 5 | de 14 a 18 |
| **9×9** | de 3 a 6 | de 15 a 20 |
| **10×10** | de 4 a 6 | de 18 a 22 |
| **11×11** | de 4 a 6 | de 23 a 26 |
| **12×12** | de 4 a 6 | de 27 a 31 |

A cada 3 vitórias, o jogo sugere passar para o tabuleiro seguinte.

## Ajuda

- **Desfazer e Refazer:** sem limite. No teclado, também com Ctrl+Z e Ctrl+Y. Pôr, mover ou tirar uma peça conta como uma jogada.
- **Reiniciar:** devolve todas as peças à bandeja, na mesma partida.
- **Dica:** destaca em amarelo uma peça e marca no tabuleiro o lugar dela. Se uma peça colocada estiver atrapalhando, a dica pede para tirá-la.

Nem todo jeito de encaixar as peças fecha o tabuleiro. Quando o jogo percebe que, do jeito que está, não dá mais para completar, ele avisa e oferece voltar até antes do erro. O caso mais comum é um buraco menor que todas as peças que sobraram.

## Pontuação

O placar mostra quantas peças já estão no tabuleiro e as vitórias do tamanho escolhido. Cada tamanho tem o seu próprio placar.

Partidas com **Dica** não contam vitória. Desfazer e reiniciar são permitidos. Os resultados e o último tamanho escolhido ficam salvos no próprio navegador.

## Como o código funciona

Tudo está em um único arquivo, [blockPuzzle.html](blockPuzzle.html), sem dependências nem instalação: basta abrir no navegador. A interface segue a da [Torre de Hanói](../torreHanoi/README.md): o mesmo histórico de posições, o mesmo aviso e os mesmos botões.

### Regras

- **Peça:** uma lista de casas `[linha, coluna]`, contadas a partir do canto de cima à esquerda do retângulo da peça.
- **Posição:** um array com o lugar de cada peça: `null` se ela está na bandeja, ou `[linha, coluna]` do canto do retângulo dela no tabuleiro.
- **Jogada:** `mover(peça, lugar)` cria a nova posição. `cabe` diz se uma peça cabe num lugar.

### Como as peças são sorteadas

O jogo recorta o tabuleiro em peças. Cada peça nasce na casa livre mais apertada (a que tem menos vizinhas livres) e cresce para os lados até o tamanho sorteado, preferindo também as casas apertadas. Isso evita deixar casas isoladas para trás. Se mesmo assim sobrar uma peça pequena demais, ela é colada a uma vizinha.

O recorte é a solução da partida, então toda partida tem solução. As cores são escolhidas para que peças vizinhas no recorte tenham cores diferentes: assim o tabuleiro pronto fica bonito.

### Desenho em SVG

O jogo é um único `<svg>` do tamanho da área livre da tela, com o tabuleiro e a bandeja dentro. As peças são desenhadas em unidades de casa e só mudam de escala: grandes no tabuleiro e menores na bandeja. Por isso uma peça pode ser arrastada de um para o outro sem trocar de elemento, e o navegador anima o caminho.

`calcularLayout` experimenta vários jeitos de dividir a tela, com a bandeja embaixo ou ao lado do tabuleiro. Fica com o que deixa o tabuleiro maior sem as peças da bandeja ficarem miúdas demais, e roda de novo sempre que a tela muda de tamanho.

### O que dá para ajustar

| Onde | O que muda |
| --- | --- |
| `CORES` | O tom de cada cor |
| `MODOS` | Os tamanhos do título e quantos quadrados cada peça pode ter |
| `VITORIAS_PARA_SUBIR` | Vitórias até o jogo sugerir o próximo tamanho |
| `CASA_MAXIMA` | Tamanho máximo das casas em telas grandes |
| `BANDEJA_IDEAL` e `BANDEJA_MAXIMA` | Tamanho das peças na bandeja, em relação ao tabuleiro |

## Como o jogo sabe se ainda dá para completar

Enquanto as peças colocadas estiverem nos lugares do recorte sorteado, a resposta é imediata: dá. Peças iguais podem trocar de lugar entre si. A dica, nesse caso, sai direto do recorte.

Quando o jogador encaixa uma peça em outro lugar (o que é perfeitamente válido, porque costuma haver várias soluções), entra o **solucionador**. Ele faz uma busca em profundidade:

1. Entre as casas vazias de canto (com duas ou mais vizinhas ocupadas ou fora do tabuleiro), escolhe a que tem **menos jeitos de ser coberta**. Se alguma não tem nenhum, o caminho acabou.
2. Tenta cada peça que cobre essa casa, e continua a partir dali.
3. A cada passo, confere cada **área vazia isolada**: o tamanho dela precisa ser exatamente a soma de algumas das peças que sobraram. Um buraco de 3 casas quando só sobram peças de 4 e 5 corta o caminho na hora.

Peças iguais contam como uma forma só, para a busca não repetir a mesma tentativa com peças trocadas.

A busca tem prazo: 60 milissegundos depois de cada jogada e quase um segundo na dica. Se o tempo acabar, o jogo não afirma nada. Uma busca que entra num caminho ruim pode demorar muito para sair dele, então ela recomeça de vez em quando, com as peças em outra ordem e um pouco mais de fôlego a cada vez. Só uma busca que termina sem recomeçar prova que não há solução, e só aí o jogo avisa que não dá mais.
