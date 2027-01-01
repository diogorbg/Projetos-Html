# Caça-Vaga

Um quebra-cabeça de estacionamento: mande os carros das filas para a rotatória, na ordem certa, até cada rua juntar 4 carros da mesma cor. Funciona direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/cacaVaga/cacaVaga.html)**

![Caça-Vaga na fase 5, com as ruas cheias e quatro carros na rotatória](cacaVaga.png)

## Como jogar

Os carros esperam em **três filas**, embaixo. Toque numa fila (ou aperte 1, 2 ou 3 no teclado) e o primeiro carro dela vai para o portão e entra na **rotatória**, que gira sem parar no sentido do relógio. Só cabe um carro no portão: se houver um esperando, o toque não vale.

No miolo da rotatória há **6 ruas** de mão única, com **4 vagas** cada. Elas entram pelo lado esquerdo e saem pelo direito.

### A rua da cor

Cada carro na rotatória procura a **rua da sua cor**: a rua em que o último carro que entrou é da mesma cor dele. Se nenhuma rua termina com a cor dele, ele entra na primeira **rua vazia** que encontrar. Se não houver nenhuma das duas, ele fica dando voltas. A bolinha na entrada de cada rua mostra a cor que ela aceita; tracejada, a rua está vazia.

Quem entra fica no fim da rua. Se a rua já está cheia, quem entra **empurra o carro da frente** para fora, pela saída, de volta para a rotatória, onde ele procura a rua da cor dele. Um carro só entra numa rua cheia se a saída dela estiver livre naquele momento; se não estiver, ele passa direto e tenta na próxima volta.

Quando uma rua fica com **4 carros da mesma cor**, eles estacionam de vez e a rua se esvazia. Vence quem estacionar todos os carros.

### Lotação

A placa azul mostra quantos carros estão na rotatória e quantos cabem nela (8, ou 6 nas fases mais difíceis). Lotada, ela fica vermelha e o portão não abre.

**Engarrafou** quando a rotatória dá uma volta inteira sem nenhum carro entrar numa rua nem nela, e não dá para mandar outro carro (as filas acabaram, a rotatória está lotada ou já tem um carro esperando no portão). Aí o jogo oferece desfazer.

## Fases

Cada fase é um nível de dificuldade, como no CORreria Express, e todas ficam abertas no seletor do título. **Novo jogo** sorteia outra partida na mesma fase. A cada 3 vitórias numa fase, o jogo oferece a próxima. As vitórias de cada fase ficam salvas.

São 7 fases, e cada uma muda uma coisa só em relação à anterior. Cada cor tem sempre 8 carros (o bastante para encher duas ruas).

| Fase | Novidade | Cores | Carros nas ruas no começo | Lotação |
| --- | --- | --- | --- | --- |
| 1 | | 3 | 6 | 8 |
| 2 | Amarelo; ruas já começam com carros | 4 | 12 | 8 |
| 3 | Roxo; ruas começam cheias | 5 | 24 | 8 |
| 4 | Laranja | 6 | 24 | 8 |
| 5 | Ciano: mais cores que ruas | 7 | 24 | 8 |
| 6 | Rotatória menor | 7 | 24 | 6 |
| 7 | Rosa | 8 | 24 | 6 |

O aviso acima dos botões conta a novidade da fase.

- **Desfazer:** volta para antes do último toque, sem limite. No teclado, Ctrl+Z.
- **Reiniciar:** começa a mesma partida de novo.

## Como o código funciona

Tudo está em um único arquivo, [cacaVaga.html](cacaVaga.html), sem dependências.

### Regras

As regras ficam separadas da tela, no começo do script, e não tocam no SVG. É o mesmo código que o gerador usa para testar as partidas, e ele roda no Node.

- **Rotatória:** um array de `POSICOES` lugares (`pista`, hoje 28), com o número do carro ou -1. A rotatória não move os carros no array: `giro` diz quanto ela já andou, e o lugar que está na frente de uma rua ou do portão é `slotEm(estado, ponto)`, como a esteira do CORreria.
- **Geometria:** a rotatória é um retângulo de cantos redondos. O espaço entre dois lugares é a distância entre duas ruas, e a altura se ajusta para cada rua cair exatamente num lugar do lado esquerdo (`ENTRADAS`) e num do lado direito (`SAIDAS`).
- **Ruas:** `faixas` guarda cada rua como uma fila, do carro da frente (perto da saída) ao último. `aceita` decide se um carro entra: a rua termina com a cor dele, ou está vazia e nenhuma outra termina com a cor dele.
- **Tick:** `passo` anda a rotatória um lugar (a cada 200 ms), põe nas ruas os carros que estão nas entradas (empurrando o da frente se a rua estiver cheia), esvazia as ruas com 4 da mesma cor e põe o carro do portão na rotatória, se o lugar estiver livre e ela não estiver lotada.
- **Jogada:** `jogar` manda o primeiro carro de uma fila para o portão.
- **Engarrafou:** depois de uma volta da rotatória (`POSICOES` ticks) sem nenhum carro entrar numa rua nem na rotatória, e sem como mandar outro carro, nada mais vai mudar.

### Por que o carro prefere a rua da cor à vazia

Na primeira versão, o carro entrava na primeira rua que o aceitasse, vazia ou da cor dele. Assim, uma cor acabava dividida em duas ruas (por exemplo, 2 carros verdes numa e 2 noutra) e nunca completava 4: quase nenhuma partida tinha solução. Com a preferência pela rua da cor, a vazia só é usada para abrir uma cor nova.

### Geração das partidas

Cada partida vem de uma semente: a mesma semente dá sempre a mesma partida, e Novo jogo sorteia uma semente nova.

`sortear` embaralha os carros (8 de cada cor), põe os primeiros em ruas sorteadas, misturados, e divide o resto entre as três filas. Nenhuma rua pode começar já pronta.

Nem toda partida sorteada assim tem solução: quando duas ruas terminam com a mesma cor, por exemplo, os carros dela podem se dividir no fim. Por isso `medir` joga cada partida várias vezes com um robô que toca numa fila qualquer a cada 3 ticks. `gerarFase` só aceita partida que o robô venceu pelo menos uma vez, o que prova que ela tem solução.

### Dificuldade

Cada fase tem uma `meta`: quantas vezes, em 100, o robô ao acaso venceria. `gerarFase` mede até 10 partidas com solução (24 jogos do robô cada) e fica com a primeira que chegar a 8 pontos da meta, ou com a mais perto. A meta vai de 100, nas três primeiras fases, a 20 na fase 7.

O que mais pesa é ter **mais cores que ruas**: as cores que não têm rua ficam rodando e ocupam a lotação, então é preciso escolher bem a fila. Medindo com um robô que simula as opções antes de cada toque, ele vence 83% das partidas de 8 cores, contra uns 36% do robô ao acaso; com 4 cores, os dois empatam. Por isso as fases fáceis são curtas e servem para aprender.

Sorteando 15 partidas por fase e medindo cada uma de novo com 80 jogos, a média ficou a até 6 pontos da meta. No Node, num computador, o sorteio leva uns 2 a 5 ms.

### O que dá para ajustar

| Onde | O que muda |
| --- | --- |
| `POSICOES` | Lugares da rotatória. A geometria se recalcula para as ruas continuarem caindo nos lugares |
| `FAIXAS`, `CAPACIDADE` | Número de ruas e vagas de cada rua (a tela foi desenhada para 6 ruas de 4 vagas) |
| `TICK_MS` | Velocidade da rotatória |
| `FASES` | Uma linha por fase: cores, carros por cor, carros que começam nas ruas, lotação e meta |
| `CANDIDATAS`, `TOLERANCIA`, `PARTIDAS_MEDIDAS` | Quanto o sorteio se esforça para chegar perto da meta |
| `NOVIDADES` | O aviso de cada fase |
