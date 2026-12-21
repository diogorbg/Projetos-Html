# Torre de Hanói

O clássico quebra-cabeça de passar a torre de um pino para outro, e uma versão com cores, em que os discos começam misturados e é preciso separá-los. Direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/torreHanoi/torreHanoi.html)**

![Torre de Hanói com 2 cores e 8 discos, no meio da partida, com um disco azul erguido](torreHanoi.png)

## Como jogar

Para mover, toque em um pino e depois no pino de destino. Ao tocar no primeiro, o disco de cima fica erguido acima dele. As regras são estas:

- Só o **disco de cima** de cada pino se move, um por vez.
- Um disco **nunca fica sobre um menor**. Sobre um do mesmo tamanho, pode.

Se a jogada não valer, o pino tocado passa a ser o escolhido. Para soltar o pino sem jogar, toque nele de novo ou aperte **Esc**. No teclado, as teclas **1**, **2** e **3** escolhem os pinos.

O botão ao lado do placar abre o jogo em tela cheia. Ele só aparece nos navegadores que permitem isso; no iPhone, por exemplo, não há essa opção.

## Modos

O modo é escolhido no título do jogo.

**Normal.** A torre de sempre: todos os discos começam no primeiro pino, do maior para o menor, e você vence ao levar a torre inteira para qualquer outro pino. Cada tamanho tem uma cor, só para ficar mais fácil de acompanhar.

**Cores.** Há dois ou três discos de cada tamanho, um de cada cor, empilhados em uma torre só, com as cores em ordem sorteada. Você vence quando cada cor tiver a sua própria torre, em qualquer pino. Aqui a regra do mesmo tamanho faz toda a diferença: sem ela, o maior disco nunca conseguiria sair do lugar.

| Modo | Discos | Mínimo de jogadas |
| --- | --- | --- |
| **Normal** | de 3 a 8 | de 7 a 255 (dobra a cada disco a mais) |
| **2 cores** | 6 | de 14 a 15 |
| **3 cores** | 6 | de 10 a 11 |
| **2 cores** | 8 | de 34 a 38 |
| **3 cores** | 9 | de 30 a 37 |
| **2 cores** | 10 | de 75 a 84 |

No modo de cores, o mínimo varia um pouco conforme a ordem em que as cores foram sorteadas. A cada 3 vitórias, o jogo sugere passar para o modo seguinte.

## Ajuda

- **Desfazer e Refazer:** sem limite. No teclado, também com Ctrl+Z e Ctrl+Y.
- **Reiniciar:** volta ao começo da mesma partida.
- **Dica:** ergue o disco que deve sair e destaca em amarelo o pino para onde ele vai. A dica sempre segue o caminho mais curto a partir de onde você está, mesmo depois de jogadas erradas.

Não há como ficar sem saída: toda jogada pode ser desfeita com a jogada contrária, então qualquer posição ainda tem solução.

## Pontuação

O placar mostra as jogadas da partida atual, o mínimo possível para ela e as vitórias do modo escolhido. Cada modo tem o seu próprio placar. Quem vence no mínimo de jogadas ganha um "Perfeito!".

Partidas com **Dica** não contam vitória. Desfazer e reiniciar são permitidos. Os resultados e o último modo escolhido ficam salvos no próprio navegador.

## Como o código funciona

Tudo está em um único arquivo, [torreHanoi.html](torreHanoi.html), sem dependências nem instalação: basta abrir no navegador. A interface segue a do [Ball Sort](../ballSort/README.md): o mesmo histórico de posições, as mesmas animações só visuais e o mesmo desenho em SVG.

### Regras

- **Posição:** um array de pinos. Cada pino é um array de discos, de baixo para cima.
- **Disco:** um número, `cor * tamanhos + tamanho`, em que o tamanho 0 é o menor. No modo normal há uma cor só.
- **Jogada:** um par `[de, para]`. `vale` diz se a jogada é permitida, e `aplicar` devolve a nova posição.

### Desenho em SVG

O jogo é um único `<svg>` com duas camadas: os pinos atrás e os discos na frente. Os discos não recebem cliques, então o toque chega ao pino, que ocupa a coluna inteira.

Cada disco tem o seu próprio elemento, que muda de pino a cada jogada. Por isso o navegador consegue animar o caminho: subir, atravessar por cima dos pinos e descer no destino.

`calcularLayout` mede o espaço disponível e ajusta a altura dos discos e a largura das colunas ao formato da tela. No celular em pé, os discos ficam mais altos e as colunas mais estreitas. Ele roda de novo sempre que a tela muda de tamanho.

### O que dá para ajustar

| Onde | O que muda |
| --- | --- |
| `CORES` | Nome e tom de cada cor |
| `CORES_DO_MODO_CORES` | Quais cores o modo de cores usa |
| `MODOS` | Quais modos aparecem no título |
| `VITORIAS_PARA_SUBIR` | Vitórias até o jogo sugerir o próximo modo |
| `DISCO_MINIMO` e `DISCO_MAXIMO` | Limites da altura dos discos |
| `ESCALA_MAXIMA` | Tamanho máximo do jogo em telas grandes |

## Como o jogo encontra o mínimo

Em vez de procurar a solução a partir do começo, o jogo faz o caminho contrário: parte de **todas as posições finais** e visita todas as posições possíveis, em camadas, com uma **busca em largura**. A primeira camada está a uma jogada do fim, a segunda a duas, e assim por diante. No fim, cada posição tem anotado quantas jogadas faltam, no mínimo, para vencer.

Com essa tabela, tudo fica simples:

- **Mínimo da partida:** é o número anotado na posição inicial.
- **Dica:** basta escolher uma jogada que leve a uma posição com um número menor.
- **Vitória:** é qualquer posição com zero.

### Uma posição vira um número

Para a tabela caber na memória, cada posição vira um número. O truque é que discos de tamanhos diferentes nunca se atrapalham na ordem: num pino, os maiores estão sempre embaixo. Então, para cada tamanho, basta saber em que pino está cada cor e, se houver dois discos iguais no mesmo pino, qual está em cima. Isso é uma **configuração**.

Com 2 cores e 3 pinos, cada tamanho tem 12 configurações possíveis. A posição inteira é um número em base 12, com um dígito por tamanho. Com 10 discos (5 tamanhos), são 12⁵ = 248.832 posições. No modo de 3 cores com 9 discos, são 60³ = 216.000. O jogo guarda a distância de cada uma em um `Uint16Array` e visita todas em algumas dezenas de milissegundos, uma vez por modo.

Foi assim também que os modos foram escolhidos. Com 2 cores e 12 discos, seriam quase 3 milhões de posições, e a partida mínima passaria de 150 jogadas.
