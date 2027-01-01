# Caça-Vaga

Um quebra-cabeça de estacionamento: mande os carros das filas para a rotatória, na ordem certa, até cada rua ficar só com carros da mesma cor. Funciona direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/cacaVaga/cacaVaga.html)**

![Caça-Vaga na fase 6, com as ruas cheias, carros cinza e três carros na rotatória](cacaVaga.png)

## Como jogar

Os carros esperam em **duas filas**, embaixo, cada uma com o seu portão. Toque numa fila (ou aperte 1 ou 2 no teclado) e o primeiro carro dela passa pelo portão e entra na **rotatória**, que anda no sentido do relógio.

Quem entra na rotatória tem a **preferência**: o carro da rotatória que chega naquele lugar espera ele entrar. Não há batida, e o toque nunca falha por causa de outro carro. Se a fila for tocada de novo antes do carro anterior entrar, o próximo espera a vez.

No miolo da rotatória há ruas de mão única: entram pelo lado esquerdo e saem pelo direito.

### Os números da fase

Tudo sai de dois números, as **cores** e os **carros por cor**:

- há **duas ruas a menos que cores**;
- cada rua tem tantas **vagas** quanto os carros de cada cor, e todas começam **cheias**;
- cada fila de espera começa com esse mesmo número de carros (são os das duas cores que sobram);
- na rotatória cabem esse mesmo número de carros.

### A rua da cor

Cada carro na rotatória procura a **rua da sua cor**: a rua em que o último carro é da mesma cor dele. Se nenhuma rua termina com a cor dele, ele entra numa **rua vazia**. Se não houver nenhuma das duas, ele fica dando voltas.

Cada rua começa terminando numa cor diferente, então **uma cor nunca se divide entre duas ruas**: o último carro de uma rua só muda quando ela se esvazia, e a rua vazia só aceita uma cor que nenhuma outra rua tem.

Quem entra fica no fim da rua e **empurra o carro da frente** para fora. Ele espera na saída e volta para a rotatória, também com a preferência, e aí procura a rua da cor dele.

Quando uma rua fica só com carros da mesma cor, eles estacionam de vez e a rua se esvazia. Vence quem estacionar todos os carros.

### Carro cinza

A partir da fase 5, cerca de metade dos carros começa cinza, com um "?". A cor dele só aparece quando ele é o **próximo a entrar na rotatória**: o primeiro da fila de espera ou o da frente da rua. O último carro de cada rua nunca é cinza, porque é ele que diz a cor que a rua aceita.

### Lotação

A placa azul mostra quantos carros estão na rotatória, contando os que esperam no portão e na saída das ruas, e quantos cabem nela. Lotada, ela fica vermelha e o portão não abre.

**Engarrafou** quando nenhum carro fora das ruas tem rua que o aceite e não dá para mandar outro (as filas acabaram ou a rotatória está lotada). O jogo espera uns 2 segundos para você ver os carros rodando e oferece desfazer.

## Fases

Cada fase é um nível de dificuldade, como no CORreria Express, e todas ficam abertas no seletor do título. **Novo jogo** sorteia outra partida na mesma fase. A cada 3 vitórias numa fase, o jogo oferece a próxima. As vitórias de cada fase ficam salvas.

São 8 fases, e cada uma muda uma coisa só em relação à anterior:

| Fase | Novidade | Cores | Carros por cor | Ruas | Carro cinza |
| --- | --- | --- | --- | --- | --- |
| 1 | | 4 | 3 | 2 | |
| 2 | Roxo | 5 | 3 | 3 | |
| 3 | Um carro a mais por cor | 5 | 4 | 3 | |
| 4 | Laranja | 6 | 4 | 4 | |
| 5 | Carro cinza | 6 | 4 | 4 | sim |
| 6 | Ciano | 7 | 4 | 5 | sim |
| 7 | Um carro a mais por cor | 7 | 5 | 5 | sim |
| 8 | Rosa | 8 | 5 | 6 | sim |

O aviso acima dos botões conta a novidade da fase. Com menos de 6 ruas, elas ficam nas linhas do meio do miolo.

- **Desfazer:** volta para antes do último toque, sem limite. No teclado, Ctrl+Z.
- **Reiniciar:** começa a mesma partida de novo.

## Como o código funciona

Tudo está em um único arquivo, [cacaVaga.html](cacaVaga.html), sem dependências.

### Regras

As regras ficam separadas da tela, no começo do script, e não tocam no SVG. É o mesmo código que o gerador usa para testar as partidas, e ele roda no Node.

- **Rotatória:** um array de `POSICOES` lugares (`pista`, hoje 28), com o número do carro ou -1. Cada carro anda sozinho: num tick, ele avança um lugar se o da frente estiver livre. O laço começa num lugar vazio e vai para trás, para uma fila de carros andar junta.
- **Preferência:** antes de andar, `passo` reserva o lugar de cada portão com carro esperando e o da saída de cada rua com carro empurrado. Ninguém da rotatória entra num lugar reservado; quem espera entra assim que ele fica livre.
- **Geometria:** a rotatória é um retângulo de cantos redondos com 6 linhas no miolo (`LINHAS`). O espaço entre dois lugares é a distância entre duas linhas, e a altura se ajusta para cada linha cair exatamente num lugar do lado esquerdo (`ENTRADAS`) e num do lado direito (`SAIDAS`). `linhasDasRuas` escolhe as linhas do meio quando a fase tem menos ruas.
- **Ruas:** `faixas` guarda cada rua como uma fila, do carro da frente (perto da saída) ao último. `aceita` decide se um carro entra: a rua termina com a cor dele, ou está vazia e nenhuma outra termina com a cor dele. O empurrado vai para `saindo`, a espera da saída.
- **Tick:** `passo` (a cada 200 ms) anda os carros, põe nas ruas os que chegaram nas entradas, esvazia as ruas prontas e põe na rotatória quem espera na saída e no portão.
- **Jogada:** `jogar` manda o primeiro carro de uma fila para a espera do portão (`portao`), se a rotatória não estiver lotada.
- **Carro cinza:** o carro sorteado cinza tem `cinza: true`, e `revelado` (no estado) diz se a cor já apareceu. `revelar` mostra o primeiro de cada fila e de cada rua. A cor do cinza não muda nada nas regras; só a tela a esconde.
- **Engarrafou:** `passo` confere direto se algum carro fora das ruas tem rua que o aceite e se dá para mandar outro. Passados `ESPERA_TRAVOU` ticks sem nenhum dos dois, a partida acaba.

### Geração das partidas

Cada partida vem de uma semente: a mesma semente dá sempre a mesma partida, e Novo jogo sorteia uma semente nova.

`sortear` escolhe ao acaso as cores que terminam as ruas, uma diferente para cada rua, e enche o resto das ruas e as duas filas com os outros carros, misturados. Nenhuma rua pode começar já pronta.

Mesmo assim, nem toda partida tem solução. Por isso `medir` joga cada partida 20 vezes com um robô que toca numa fila qualquer a cada 3 ticks, e `gerarFase` só aceita partida que o robô venceu pelo menos uma vez, o que prova que ela tem solução. Cerca de metade das partidas sorteadas passa.

### Dificuldade

A dificuldade vem só das cores e dos carros por cor. O gerador não escolhe partida por dificuldade: qualquer uma com solução serve.

O robô que toca ao acaso vence, em média, de 36% a 57% das partidas aceitas em cada fase, e isso quase não muda de uma fase para outra: ele não pensa, e o que pesa para ele é a sorte da partida. Para quem joga pensando, mais cores e mais carros por cor querem dizer mais carros para acompanhar e mais jogadas para planejar.

No Node, num computador, o sorteio leva em média de 4 ms (fase 1) a 22 ms (fase 8), no máximo uns 60 ms.

### O que dá para ajustar

| Onde | O que muda |
| --- | --- |
| `POSICOES` | Lugares da rotatória. A geometria se recalcula para as linhas continuarem caindo nos lugares |
| `LINHAS` | Linhas do miolo, e portanto o máximo de ruas (e de cores: ruas + 2) |
| `TICK_MS` | Velocidade da rotatória |
| `FASES` | Uma linha por fase: cores, carros por cor e, em 100, quantos carros começam cinza |
| `PARTIDAS_MEDIDAS` | Quantas vezes o robô tenta vencer cada partida sorteada |
| `NOVIDADES` | O aviso de cada fase |
