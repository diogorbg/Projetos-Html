# Block Puzzle

Um tabuleiro quadrado e um punhado de peças de blocos, parecidas com as do Tetris. Arraste as peças até não sobrar nenhuma casa vazia. Direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/blockPuzzle/blockPuzzle.html)**

![Block Puzzle 8×8 no meio da partida, com blocos cinza já preenchidos e uma peça amarela sendo arrastada para o canto do tabuleiro](blockPuzzle.png)

## Como jogar

Arraste uma peça da bandeja até o tabuleiro. Enquanto ela estiver sobre um lugar onde cabe, uma sombra mostra onde vai encaixar. Ao soltar, ela encaixa ali. As regras são estas:

- As peças **não giram**: cada uma entra do jeito que aparece na bandeja.
- Os **blocos cinza** já vêm preenchidos e não saem do lugar. Eles diminuem o espaço livre e, com isso, os jeitos de encaixar as peças.
- Uma peça não fica sobre outra, sobre um bloco nem fora do tabuleiro.
- Você vence quando **todas as casas** estiverem cobertas, de **qualquer jeito**. O jogo sorteia as peças a partir de uma solução, mas não compara com ela: se as peças fecharem o tabuleiro em outra arrumação, vale do mesmo jeito.

É um jogo de tentativa e erro: o jogo não avisa quando um encaixe deixa o tabuleiro sem solução. Se travar, desfaça, mude as peças de lugar ou peça uma dica.

Uma peça que já está no tabuleiro pode ser arrastada para outro lugar. Para devolvê-la à bandeja, toque nela sem arrastar ou arraste-a para fora do tabuleiro. Na bandeja, a silhueta cinza mostra o lugar de cada peça.

No celular, a peça arrastada fica um pouco acima do dedo, para o dedo não esconder onde ela vai encaixar.

No teclado, **Tab** passa pelas peças, **Enter** ergue a peça escolhida, as **setas** a movem pelo tabuleiro, **Enter** solta e **Esc** cancela. **Delete** devolve à bandeja a peça que está no tabuleiro.

O botão ao lado do placar abre o jogo em tela cheia. Ele só aparece nos navegadores que permitem isso; no iPhone, por exemplo, não há essa opção.

## Tamanhos

O tamanho é escolhido no título do jogo. O 4×4 serve de treino; quanto maior o tabuleiro, mais peças e maiores. Cerca de 1 casa em cada 10 já começa preenchida.

| Tabuleiro | Blocos | Quadrados por peça | Peças |
| --- | --- | --- | --- |
| **4×4** | 2 | de 3 a 4 | 4 |
| **5×5** | 3 | de 3 a 5 | de 5 a 6 |
| **6×6** | 4 | de 3 a 5 | de 7 a 10 |
| **7×7** | 5 | de 3 a 5 | de 10 a 13 |
| **8×8** | 6 | de 3 a 5 | de 13 a 17 |
| **9×9** | 8 | de 3 a 6 | de 14 a 19 |
| **10×10** | 10 | de 4 a 6 | de 16 a 20 |
| **11×11** | 12 | de 4 a 6 | de 20 a 24 |
| **12×12** | 14 | de 4 a 6 | de 24 a 28 |

A cada 3 vitórias, o jogo sugere passar para o tabuleiro seguinte.

## Ajuda

- **Desfazer e Refazer:** sem limite. No teclado, também com Ctrl+Z e Ctrl+Y. Pôr, mover ou tirar uma peça conta como uma jogada.
- **Reiniciar:** devolve à bandeja todas as peças que você colocou, na mesma partida.
- **Dica:** sorteia uma peça qualquer e a **prega** no lugar dela na solução, marcada com um ponto em cada quadrado. Se alguma peça sua estiver no caminho, ela volta para a bandeja. A peça pregada não se mexe mais, nem com Desfazer ou Reiniciar; só some no Novo jogo.

## Pontuação

O placar mostra quantas peças já estão no tabuleiro e as vitórias do tamanho escolhido. Cada tamanho tem o seu próprio placar.

Partidas com **Dica** não contam vitória. Desfazer e reiniciar são permitidos. Os resultados e o último tamanho escolhido ficam salvos no próprio navegador.

## Como o código funciona

Tudo está em um único arquivo, [blockPuzzle.html](blockPuzzle.html), sem dependências nem instalação: basta abrir no navegador. A interface segue a da [Torre de Hanói](../torreHanoi/README.md): o mesmo histórico de posições, o mesmo aviso e os mesmos botões.

### Regras

- **Peça:** uma lista de casas `[linha, coluna]`, contadas a partir do canto de cima à esquerda do retângulo da peça.
- **Posição:** um array com o lugar de cada peça: `null` se ela está na bandeja, ou `[linha, coluna]` do canto do retângulo dela no tabuleiro.
- **Jogada:** `mover(peça, lugar)` cria a nova posição. `cabe` diz se uma peça cabe num lugar.
- **Vitória:** todas as peças no tabuleiro. Como a soma das peças é exatamente o número de casas livres, isso só acontece com o tabuleiro coberto, seja qual for a arrumação.

### Como as peças são sorteadas

Primeiro os blocos são espalhados ao acaso. Depois o resto do tabuleiro é recortado em peças. Cada peça nasce na casa livre mais apertada (a que tem menos vizinhas livres) e cresce para os lados até o tamanho sorteado, preferindo também as casas apertadas. Isso evita deixar casas isoladas para trás. Se mesmo assim sobrar uma peça pequena demais, ela é colada a uma vizinha; se não houver como (por exemplo, uma casa cercada de blocos), o sorteio recomeça.

O recorte é a solução da partida, então toda partida tem solução. As cores são escolhidas para que peças vizinhas no recorte tenham cores diferentes: assim o tabuleiro pronto fica bonito.

### Dica e peças fixas

A dica sorteia um lugar do recorte que ainda não tem peça pregada, de preferência um que o jogador ainda não acertou, e prega ali uma peça daquela forma. Peças iguais podem trocar de lugar entre si, então, se o jogador já tiver posto ali uma peça igual, é ela que fica pregada.

As peças pregadas ficam fora do histórico. A posição na tela é a do histórico com as peças pregadas por cima, e qualquer peça do jogador que esbarre numa delas aparece na bandeja. Assim Desfazer e Refazer mexem só nas jogadas do jogador. Como as peças pregadas estão sempre em lugares do recorte, a partida continua tendo solução.

### Desenho em SVG

O jogo é um único `<svg>` do tamanho da área livre da tela, com o tabuleiro e a bandeja dentro. As peças são desenhadas em unidades de casa e só mudam de escala: grandes no tabuleiro e menores na bandeja. Por isso uma peça pode ser arrastada de um para o outro sem trocar de elemento, e o navegador anima o caminho.

`calcularLayout` experimenta vários jeitos de dividir a tela, com a bandeja embaixo ou ao lado do tabuleiro. Fica com o que deixa o tabuleiro maior sem as peças da bandeja ficarem miúdas demais, e roda de novo sempre que a tela muda de tamanho.

### O que dá para ajustar

| Onde | O que muda |
| --- | --- |
| `CORES` | O tom de cada cor |
| `MODOS` | Os tamanhos do título e quantos quadrados cada peça pode ter |
| `BLOCOS_POR_CASA` | Quantas casas já começam preenchidas |
| `VITORIAS_PARA_SUBIR` | Vitórias até o jogo sugerir o próximo tamanho |
| `CASA_MAXIMA` | Tamanho máximo das casas em telas grandes |
| `BANDEJA_IDEAL` e `BANDEJA_MAXIMA` | Tamanho das peças na bandeja, em relação ao tabuleiro |
