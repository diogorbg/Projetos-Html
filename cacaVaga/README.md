# Caça-Vaga

Um quebra-cabeça de estacionamento: mande os carros das filas para a rotatória, na ordem certa, até cada rua ficar só com carros da mesma cor. Funciona direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/cacaVaga/cacaVaga.html)**

![Caça-Vaga na fase 8, com 7 ruas cheias, carros cinza e a rotatória lotada](cacaVaga.png)

## Como jogar

Os carros esperam em **três filas**, embaixo, cada uma com o seu portão. Toque numa fila (ou aperte 1, 2 ou 3 no teclado) e o primeiro carro dela passa pelo portão e entra na **rotatória**, que anda no sentido do relógio.

Quem entra na rotatória tem a **preferência**: o carro da rotatória que chega naquele lugar espera ele entrar. Não há batida, e o toque nunca falha por causa de outro carro. Se a fila for tocada de novo antes do carro anterior entrar, o próximo espera a vez.

No miolo da rotatória há ruas de mão única: entram pelo lado esquerdo e saem pelo direito.

### Os números da fase

Tudo sai de três números: as **cores**, os **carros por cor** (4 ou 5) e quantas cores **sobram sem rua** (2, 3 ou 4):

- há tantas ruas quanto as cores menos as que sobram, e todas começam **cheias**;
- cada rua tem tantas **vagas** quanto os carros de cada cor;
- na rotatória cabem esse mesmo número de carros;
- o resto dos carros se divide entre as três filas de espera.

### A rua da cor

Cada carro na rotatória procura a **rua da sua cor**: a rua em que o último carro é da mesma cor dele. Se nenhuma rua termina com a cor dele, ele entra numa **rua vazia**. Se não houver nenhuma das duas, ele fica dando voltas.

Cada rua começa terminando numa cor diferente, então **uma cor nunca se divide entre duas ruas**: o último carro de uma rua só muda quando ela se esvazia, e a rua vazia só aceita uma cor que nenhuma outra rua tem.

Quem entra fica no fim da rua e **empurra o carro da frente** para fora. Ele espera na saída e volta para a rotatória, também com a preferência, e aí procura a rua da cor dele.

Quando uma rua fica só com carros da mesma cor, ela espera o último carro chegar na vaga e aí a linha inteira estaciona de vez e some. Vence quem estacionar todos os carros.

### Carro cinza

A partir da fase 6, cerca de metade dos carros começa cinza, com um "?". A cor dele só aparece quando ele é o **próximo a entrar na rotatória**: o primeiro da fila de espera ou o da frente da rua. O último carro de cada rua nunca é cinza, porque é ele que diz a cor que a rua aceita.

### Lotação

A placa azul mostra quantos carros estão na rotatória, contando os que esperam no portão e na saída das ruas, e quantos cabem nela. Lotada, ela fica vermelha e o portão não abre.

**Engarrafou** quando nenhum carro fora das ruas tem rua que o aceite e não dá para mandar outro (as filas acabaram ou a rotatória está lotada). O jogo espera uns 2 segundos para você ver os carros rodando e oferece **Voltar à solução**: ele volta até a última jogada a partir da qual ainda dá para vencer, que pode ser várias jogadas atrás. O Desfazer de baixo continua voltando uma jogada por vez.

Quando as filas acabam, não há mais jogada: o jogo anda 4 vezes mais rápido até a vitória ou o engarrafamento.

## Fases

Cada fase é um nível de dificuldade, como no CORreria Express, e todas ficam abertas no seletor do título. **Novo jogo** sorteia outra partida na mesma fase. A cada 3 vitórias numa fase, o jogo oferece a próxima. As vitórias de cada fase ficam salvas.

São 12 fases, e cada uma muda uma coisa só em relação à anterior (a última troca uma cor sem rua por um carro a mais em cada cor):

| Fase | Novidade | Cores | Carros por cor | Sobram | Ruas | Carro cinza |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | | 5 | 4 | 2 | 3 | |
| 2 | Laranja | 6 | 4 | 2 | 4 | |
| 3 | Ciano | 7 | 4 | 2 | 5 | |
| 4 | Uma rua a menos | 7 | 4 | 3 | 4 | |
| 5 | Rosa | 8 | 4 | 3 | 5 | |
| 6 | Carro cinza | 8 | 4 | 3 | 5 | sim |
| 7 | Branco | 9 | 4 | 3 | 6 | sim |
| 8 | Marrom | 10 | 4 | 3 | 7 | sim |
| 9 | Uma rua a menos | 10 | 4 | 4 | 6 | sim |
| 10 | Lima | 11 | 4 | 4 | 7 | sim |
| 11 | Marinho | 12 | 4 | 4 | 8 | sim |
| 12 | Um carro a mais por cor | 12 | 5 | 3 | 9 | sim |

O aviso acima dos botões conta a novidade da fase. A rotatória cresce na altura para caber as ruas da fase.

- **Desfazer:** volta para antes do último toque, sem limite. No teclado, Ctrl+Z.
- **Reiniciar:** começa a mesma partida de novo.

## Como o código funciona

Tudo está em um único arquivo, [cacaVaga.html](cacaVaga.html), sem dependências.

### Regras

As regras ficam separadas da tela, no começo do script, e não tocam no SVG. É o mesmo código que o gerador usa para testar as partidas, e ele roda no Node.

- **Rotatória:** um array de `POSICOES` lugares (`pista`, de 26 a 38 conforme as ruas), com o número do carro ou -1. Cada carro anda sozinho: num tick, ele avança um lugar se o da frente estiver livre. O laço começa num lugar vazio e vai para trás, para uma fila de carros andar junta.
- **Preferência:** antes de andar, `passo` reserva o lugar de cada portão com carro esperando e o da saída de cada rua com carro empurrado. Ninguém da rotatória entra num lugar reservado; quem espera entra assim que ele fica livre.
- **Geometria:** a rotatória é um retângulo de cantos redondos. O espaço entre dois lugares (`PASSO`) é o mesmo que entre duas ruas, para cada rua cair exatamente num lugar do lado esquerdo (`ENTRADAS`) e num do lado direito (`SAIDAS`). A largura é fixa, com um número par de lugares nas retas de cima e de baixo e nas curvas; a altura e o total de lugares dependem de quantas ruas a fase tem. `geometria(ruas)` calcula tudo e guarda o resultado.
- **Ruas:** `faixas` guarda cada rua como uma fila, do carro da frente (perto da saída) ao último. `aceita` decide se um carro entra: a rua termina com a cor dele, ou está vazia e nenhuma outra termina com a cor dele. O empurrado vai para `saindo`, a espera da saída.
- **Tick:** `passo` (a cada 200 ms) esvazia as ruas prontas que já esperaram, anda os carros, põe nas ruas os que chegaram nas entradas e põe na rotatória quem espera na saída e no portão.
- **Rua pronta:** fica `TICKS_LIMPEZA` ticks (1,2 s) parada antes de se esvaziar, sem aceitar ninguém, para a tela mostrar o último carro chegando na vaga antes da linha sumir. Isso faz parte das regras, então o robô que mede as partidas joga com a mesma espera.
- **Jogada:** `jogar` manda o primeiro carro de uma fila para a espera do portão (`portao`), se a rotatória não estiver lotada.
- **Carro cinza:** o carro sorteado cinza tem `cinza: true`, e `revelado` (no estado) diz se a cor já apareceu. `revelar` mostra o primeiro de cada fila e de cada rua. A cor do cinza não muda nada nas regras; só a tela a esconde.
- **Voltar à solução:** `temSolucao` joga a partir de um estado com os dois robôs, 15 vezes cada, e para na primeira vitória. A tela testa o histórico de trás para frente e volta ao primeiro estado em que um robô venceu; o começo da partida não precisa de teste, porque o gerador já provou. Um robô que não vence não prova que não há solução, então às vezes o jogo volta mais do que precisava. Nos testes, voltou de 1 a 5 jogadas, em 5 a 70 ms.
- **Engarrafou:** `passo` confere direto se algum carro fora das ruas tem rua que o aceite e se dá para mandar outro. Passados `ESPERA_TRAVOU` ticks sem nenhum dos dois, a partida acaba.

### Geração das partidas

Cada partida vem de uma semente: a mesma semente dá sempre a mesma partida, e Novo jogo sorteia uma semente nova.

`sortear` escolhe ao acaso as cores que terminam as ruas, uma diferente para cada rua, e enche o resto das ruas com os outros carros, misturados, e divide os que sobram entre as três filas. Nenhuma rua pode começar já pronta.

Mesmo assim, nem toda partida tem solução. Por isso `medir` joga cada partida com dois robôs, 12 vezes cada: um toca numa fila qualquer a cada 3 ticks; o outro prefere o carro que já tem rua, segura os sem rua quando a rotatória está quase lotada e às vezes erra de propósito. `gerarFase` só aceita partida que um deles venceu pelo menos uma vez, o que prova que ela tem solução.

Com 2 cores sobrando, mais da metade das partidas sorteadas passa; com 4, só umas 15 a 25%. Com 4 cores sobrando e 5 carros por cor, quase nenhuma passa (0 a 2 em 40), e por isso as fases com 4 sobrando têm 4 carros por cor.

### Dificuldade

A dificuldade vem das cores, dos carros por cor e das cores que sobram. O gerador não escolhe partida por dificuldade: qualquer uma com solução serve.

O que mais pesa é quantas cores sobram sem rua: os dois robôs juntos vencem em média uns 50 a 60% das partidas aceitas com 2 sobrando, uns 40% com 3 e uns 25% com 4. Mais cores, com as mesmas que sobram, pesam pouco para os robôs, mas dão mais carros para acompanhar.

No Node, num computador, o sorteio leva em média de 7 ms (fase 1) a 84 ms (fase 12), no máximo uns 230 ms.

### O que dá para ajustar

| Onde | O que muda |
| --- | --- |
| `PASSO` | Espaço entre dois lugares da rotatória e entre duas ruas. A geometria se recalcula a partir dele |
| `TICKS_LIMPEZA` | Quanto a rua pronta espera antes de sumir |
| `TICK_MS` | Velocidade da rotatória |
| `RAPIDEZ_SEM_JOGADAS` | Quantas vezes mais rápido o jogo anda quando as filas acabam |
| `TENTATIVAS_SOLUCAO` | Jogos de cada robô em cada ponto, no Voltar à solução |
| `FASES` | Uma linha por fase: cores, carros por cor, cores que sobram sem rua e, em 100, quantos carros começam cinza |
| `PARTIDAS_MEDIDAS` | Quantas vezes cada robô tenta vencer cada partida sorteada |
| `NOVIDADES` | O aviso de cada fase |
| `CORES`, `NOMES_CORES` | As 12 cores (na tela e nas regras) |
