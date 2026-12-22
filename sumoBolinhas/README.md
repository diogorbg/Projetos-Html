# Sumô de Bolinhas

Um jogo de empurrar numa arena hexagonal: vence quem tirar 6 bolinhas do adversário. Funciona direto no navegador, sem propagandas nem microtransações.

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

As regras aparecem sozinhas na primeira visita e ficam no botão **Regras**.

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

## Ajuda

- **Desfazer:** sem limite. Contra o computador, volta até a sua última jogada.
- **Dica:** escolhe as bolinhas e marca com borda verde a seta da jogada sugerida.
- A partida fica salva no navegador. Ao fechar e abrir de novo, ela continua de onde parou.

## Como o código funciona

Tudo está em um único arquivo, [sumoBolinhas.html](sumoBolinhas.html), sem dependências nem instalação: basta abrir no navegador.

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
