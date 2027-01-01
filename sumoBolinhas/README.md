# Sumô de Bolinhas

Um jogo de empurrar numa arena hexagonal: vence quem tirar 6 bolinhas do adversário. Dá para jogar a dois no mesmo aparelho, em dois celulares ou contra o computador. Funciona direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/sumoBolinhas/sumoBolinhas.html)**

![Sumô de Bolinhas: três verdes prestes a derrubar uma laranja](sumoBolinhas.png)

## Como jogar

A arena tem 5 casas em cada lado (61 no total), e cada jogador começa com 14 bolinhas. O verde começa.

Na sua vez, mova **1, 2 ou 3 bolinhas suas** em linha reta, sempre uma casa:

- **Em fila:** as bolinhas andam na direção da própria linha, uma empurrando a outra. No máximo 3 andam juntas.
- **De lado:** 2 ou 3 bolinhas alinhadas andam juntas para o lado. Todas as casas de destino precisam estar vazias, e esse movimento não empurra ninguém.

### Empurrar o adversário

Só em fila, e só com **mais bolinhas** do que ele na mesma linha:

| Suas | Dele | Empurra? |
| --- | --- | --- |
| 2 | 1 | Sim |
| 3 | 1 ou 2 | Sim |
| 1 | qualquer | Não: uma sozinha não empurra |
| 2 contra 2, 3 contra 3 | | Não: empate bloqueia |

Atrás das bolinhas empurradas precisa haver uma casa vazia ou a borda. Se for a borda, a última cai para fora da arena. Se houver uma bolinha sua logo atrás das dele, não dá para empurrar. Suas próprias bolinhas nunca podem sair da arena.

**Quem derrubar 6 bolinhas do adversário vence.**

### Na tela

- **Tocar:** toque nas suas bolinhas para escolher (até 3 em linha; tocar a duas casas completa o meio) e depois numa das setas.
- **Arrastar:** arraste uma bolinha numa direção. As suas que estiverem na frente dela vão junto. Com bolinhas já escolhidas, arrastar uma delas move o grupo inteiro, inclusive de lado.
- A seleção e as setas são brancas. Uma seta sobre a bolinha do adversário empurra; com um anel tracejado em volta, a bolinha cai para fora.
- Quando a jogada não vale, o aviso embaixo do tabuleiro explica o motivo.

As regras ficam no botão **Regras**.

## Modos de jogo

O modo é escolhido no título do jogo. São duas arrumações iniciais:

- **Clássico:** cada lado em fileiras de 5, 6 e 3.
- **Margarida:** cada jogador tem dois hexágonos de 7 bolinhas, em cantos opostos. O contato acontece logo no começo, e a partida fica mais agressiva.

Em cada uma, dá para jogar **a dois** no mesmo aparelho ou contra o computador:

| Nível | Como joga |
| --- | --- |
| **Fácil** | Olha só a própria jogada e escolhe com bastante sorteio |
| **Médio** | Olha a jogada dele e a sua resposta |
| **Difícil** | Olha 4 jogadas à frente |

Contra o computador, você joga com as verdes.

## Em dois celulares

Toque no ícone de jogar junto (as duas pessoas, no alto da tela) e em **Criar sala**. No outro celular, aponte a câmera para o QR code, ou abra o Sumô de Bolinhas, toque no mesmo ícone e digite o código. Funciona melhor no mesmo Wi-Fi.

- Quem cria a sala é o jogador 1: escolhe a arrumação e começa. A cada partida nova, começa quem não começou a anterior (se ela teve alguma jogada).
- As bolinhas de cada um ficam com a cor que ele tem na sala, a mesma do botão de jogar junto e dos outros jogos. Fora da sala, voltam o verde e o laranja.
- Cada um vê as próprias bolinhas embaixo: o jogador 2 vê a arena girada meia volta.
- Na vez do outro, as bolinhas que ele escolhe aparecem escolhidas, e a jogada dele desliza na tela como a sua.
- No título, só aparecem as arrumações.
- **Desfazer** volta só a sua última jogada, e só antes de o outro jogar.
- No meio de uma partida, **Desfazer**, **Nova partida** e trocar a arrumação precisa do "sim" do outro: quem toca no botão pede, o botão dele fica com um contorno amarelo tracejado ("Esperando…"), e o mesmo botão fica **amarelo** no celular do outro, que toca nele para aceitar. Para recusar, basta jogar: qualquer jogada desfaz o pedido. Tocar de novo no botão cancela o pedido. Com a partida terminada, a próxima começa sem pedir.
- Se a ligação cair, a partida continua de onde parou quando os celulares se acharem de novo. Ao sair da sala, volta a partida que estava neste aparelho.

## Ajuda

- **Desfazer:** sem limite. Contra o computador, volta até a sua última jogada. Em dois celulares, só a sua última, e o outro precisa aceitar.
- **Dica:** escolhe as bolinhas e marca com borda verde a seta da jogada sugerida.
- A partida fica salva no navegador. Ao fechar e abrir de novo, ela continua de onde parou.

## Como o código funciona

O jogo está em [sumoBolinhas.html](sumoBolinhas.html), sem dependências nem instalação: basta abrir no navegador. A partida em dois celulares fica em [doisCelulares.js](doisCelulares.js), sobre a sala e as cores de [../comum](../comum/README.md).

### Tabuleiro

As casas usam coordenadas axiais `(q, r)`: `r` é a linha (de -4, no alto, a 4) e `q` anda para a direita. Uma casa existe quando `|q|`, `|r|` e `|q + r|` são no máximo 4. As 6 direções são `L, NE, NO, O, SO, SE`, e a direção oposta de `d` é `(d + 3) % 6`.

A posição é um array com um número por casa: `0` vazia, `1` verde, `2` laranja. A tabela `VIZINHA` guarda a casa ao lado em cada direção (ou `-1` fora da arena).

### Movimentos

Um movimento é `{ grupo, d, empurradas, derruba, lateral, livre }`. Duas funções cobrem todas as regras:

- `movimentoEmFila(tab, tras, d)` parte de uma bolinha e junta as do mesmo jogador à frente dela. Depois conta as do adversário e devolve o movimento ou `{ erro }` com o motivo que aparece na tela.
- `movimentoDeLado(tab, grupo, d)` confere se todas as casas de destino estão vazias.

`aplicar(arr, mov)` faz os valores "escorregarem" pelas casas afetadas. A mesma função move a posição e os ids das bolinhas na tela, e é assim que cada elemento desliza para o lugar certo.

### Setas

Para cada direção válida, a seta fica numa casa que só aquela direção usa. Em fila, é a casa logo à frente do grupo, onde pode haver uma bolinha do adversário. De lado, é a casa de destino que nenhuma outra direção lateral usa. Por isso, cada toque tem um só significado.

### Computador

Uma busca negamax com poda alfa-beta. As jogadas que derrubam ou empurram são testadas primeiro, para a poda cortar mais cedo. A avaliação soma, para cada lado:

- 120 pontos por bolinha derrubada;
- de 0 a 12 pontos por bolinha, conforme a distância do centro (na beirada vale 0);
- 1,5 ponto por par de bolinhas vizinhas da mesma cor.

No nível difícil, a busca vai a 4 jogadas de profundidade e leva no máximo uns 0,3 s por jogada. O nível fácil soma um sorteio grande ao valor de cada jogada. A dica usa a mesma busca, com profundidade 2.

### Dois celulares

A posição é pequena, então a cada mudança (jogada, desfazer ou partida nova) vai a partida inteira para o outro celular, com um número de versão: quem tem a menor aceita a maior, e num empate vale a do jogador 1, como no Jogo do Pontinho. A sala guarda a arrumação, quem começou, a posição e a de antes da última jogada (`sala.anterior`), que é o que **Desfazer** usa. Desfazer e partida nova no meio de outra passam antes pelo pedido ao outro, de [pedidos.js](../comum/pedidos.js): quem pediu é quem faz, quando o outro aceita. Junto com a jogada vai o ponto onde a bolinha derrubada some, para o outro ver ela cair.

As cores das bolinhas vêm de variáveis CSS (`--j1`, `--j1-claro`, `--j1-escuro` e as do jogador 2), usadas pelos gradientes do SVG e pelo placar. Numa sala, `pintarJogadores()` as calcula a partir da cor de cada lugar; fora dela, ficam os valores padrão do CSS. A arena fica dentro de `<g id="vista">`, que gira meia volta para o jogador 2; o toque é convertido para as coordenadas desse grupo, e o brilho das bolinhas muda de canto para continuar no alto.
