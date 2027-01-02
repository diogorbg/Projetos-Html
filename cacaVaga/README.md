# Caça-Vaga

Um quebra-cabeça de estacionamento: mande os carros das filas para a rotatória, na ordem certa, até cada rua ficar só com carros da mesma cor. Funciona direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/cacaVaga/cacaVaga.html)**

![Caça-Vaga na fase 7, com 7 ruas cheias e a rotatória lotada](cacaVaga.png)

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

### Rua fechada

Nas fases 11 a 13 há ruas a mais, **fechadas**: uma tampa esconde os carros delas, e nenhum carro entra nelas. Elas começam cheias de carros misturados, e o último carro de cada uma também é de uma cor que nenhuma outra rua tem. A tampa diz quantas ruas ainda precisam ficar prontas: a primeira abre com 1 rua pronta, e cada uma das outras com mais 1. Aberta, vira uma rua como as outras.

A cor do último carro da rua fechada já conta: nenhuma rua vazia aceita essa cor enquanto ela está fechada, para a cor não se dividir entre duas ruas.

### Lotação

A placa azul mostra quantos carros estão na rotatória, contando os que esperam no portão e na saída das ruas, e quantos cabem nela. Lotada, ela fica vermelha e o portão não abre.

**Engarrafou** quando nenhum carro fora das ruas tem rua que o aceite e não dá para mandar outro (as filas acabaram ou a rotatória está lotada). O jogo espera uns 2 segundos para você ver os carros rodando e oferece **Voltar à solução**: ele volta até a última jogada a partir da qual ainda dá para vencer, que pode ser várias jogadas atrás. O Desfazer de baixo continua voltando uma jogada por vez.

Quando as filas acabam, não há mais jogada: o jogo anda 2 vezes mais rápido até a vitória ou o engarrafamento.

## Fases

Cada fase é um nível de dificuldade, como no CORreria Express, e todas ficam abertas no seletor do título. **Novo jogo** sorteia outra partida na mesma fase. A cada 3 vitórias numa fase, o jogo oferece a próxima. As vitórias de cada fase ficam salvas.

São 13 fases, e cada uma muda uma coisa só em relação à anterior. As exceções são a 11, que traz a rua fechada e um carro a mais por cor, e a 12 e a 13, que trocam uma rua aberta por uma fechada. Sobram são as cores sem rua aberta no começo:

| Fase | Novidade | Cores | Carros por cor | Sobram | Ruas | Fechadas |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | | 5 | 4 | 2 | 3 |
| 2 | Laranja | 6 | 4 | 2 | 4 |
| 3 | Ciano | 7 | 4 | 2 | 5 |
| 4 | Uma rua a menos | 7 | 4 | 3 | 4 |
| 5 | Rosa | 8 | 4 | 3 | 5 |
| 6 | Branco | 9 | 4 | 3 | 6 |
| 7 | Marrom | 10 | 4 | 3 | 7 |
| 8 | Uma rua a menos | 10 | 4 | 4 | 6 |
| 9 | Lima | 11 | 4 | 4 | 7 |
| 10 | Marinho | 12 | 4 | 4 | 8 |
| 11 | Rua fechada e 5 carros por cor | 12 | 5 | 4 | 9 | 1 |
| 12 | Duas ruas fechadas | 12 | 5 | 5 | 9 | 2 |
| 13 | Três ruas fechadas e uma rua aberta a menos | 12 | 5 | 6 | 9 | 3 |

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
- **Rua fechada:** `fechada` (no estado) diz, para cada rua, quantas ruas prontas faltam para ela abrir; 0 é aberta. `aceita` recusa a rua fechada, e cada rua que se esvazia desconta 1 das fechadas (evento `abre` quando chega a 0). Na tela, a tampa fica numa camada acima dos carros e some com uma transição.
- **Tick:** `passo` (a cada 200 ms dividido por `VELOCIDADE`, uns 167 ms) esvazia as ruas prontas que já esperaram, anda os carros, põe nas ruas os que chegaram nas entradas e põe na rotatória quem espera na saída e no portão.
- **Rua pronta:** fica `TICKS_LIMPEZA` ticks (1 s) parada antes de se esvaziar, sem aceitar ninguém, para a tela mostrar o último carro chegando na vaga antes da linha sumir. Isso faz parte das regras, então o robô que mede as partidas joga com a mesma espera.
- **Jogada:** `jogar` manda o primeiro carro de uma fila para a espera do portão (`portao`), se a rotatória não estiver lotada.
- **Voltar à solução:** `temSolucao` joga a partir de um estado com os dois robôs, 15 vezes cada, e para na primeira vitória. A tela testa o histórico de trás para frente e volta ao primeiro estado em que um robô venceu; o começo da partida não precisa de teste, porque o gerador já provou. Um robô que não vence não prova que não há solução, então às vezes o jogo volta mais do que precisava. Nos testes, voltou de 1 a 5 jogadas, em 5 a 70 ms.
- **Engarrafou:** `passo` confere direto se algum carro fora das ruas tem rua que o aceite e se dá para mandar outro. Passados `ESPERA_TRAVOU` ticks sem nenhum dos dois, a partida acaba.

### Geração das partidas

Cada partida vem de uma semente: a mesma semente dá sempre a mesma partida.

**As partidas são calculadas antes.** Dentro do HTML fica `SEMENTES`: 100 sementes por fase, todas com solução provada. Novo jogo escolhe uma delas, sem repetir a da partida anterior. A lista é gerada por [gerarSementes.js](gerarSementes.js), que usa as próprias regras da página:

```
node gerarSementes.js        # todas as fases, uns 3 minutos
node gerarSementes.js 13     # só a fase 13
```

A chave de cada lista é a linha da fase em `FASES`, por exemplo `'12,5,6,3,1'`. **Quem mudar uma linha de `FASES` ou as regras do jogo precisa rodar o script de novo.** Enquanto isso, a fase mudada não acha a chave e volta a sortear na hora, como está descrito mais abaixo, o que pode demorar ou não achar solução.

**Disfarce.** Para a mesma semente não ser reconhecida, `disfarcar` troca as cores entre si e a ordem das ruas e das filas:
- Trocar as cores não muda nada no jogo, porque só importa quais carros têm a mesma cor. Então a troca sempre vale.
- Trocar as ruas e as filas muda quando cada carro chega na rua dele, e a mesma sequência de toques deixa de funcionar. Por isso a troca só vale se um robô vencer a partida trocada (`PARTIDAS_DISFARCE`, 20 jogos de cada robô). O jogo tenta até `DISFARCES` (6) ordens e, se nenhuma passar, fica com as ruas e as filas na ordem original, que já tem solução, só com as cores trocadas.
- Nos testes, as ruas e as filas saíram trocadas em 57 a 60 de cada 60 partidas, em todas as fases.

**Sorteio na hora**, para uma fase sem sementes: `sortear` escolhe ao acaso as cores que terminam as ruas, uma diferente para cada rua, e enche o resto das ruas com os outros carros, misturados, e divide os que sobram entre as três filas. Nenhuma rua pode começar já pronta.

Nem toda partida sorteada tem solução. Por isso `gerarFase` joga cada partida sorteada com dois robôs, `PARTIDAS_MEDIDAS` (3) vezes cada, e para na primeira vitória: um toca numa fila qualquer a cada 3 ticks; o outro prefere o carro que já tem rua, segura os sem rua quando a rotatória está quase lotada e às vezes erra de propósito. Só vale partida que um deles venceu, o que prova que ela tem solução. Se em `SORTEIOS` (3000) partidas nenhuma tiver solução, a fase está difícil demais: o jogo avisa "Não achei partida com solução nesta fase".

Com 2 cores sobrando, mais da metade das partidas sorteadas passa; com 4, só umas 15 a 25%. Com 4 cores sobrando e 5 carros por cor, quase nenhuma passa (0 a 2 em 40), e por isso as fases com 4 sobrando têm 4 carros por cor.

### Dificuldade

A dificuldade vem das cores, dos carros por cor e das cores que sobram. O gerador não escolhe partida por dificuldade: qualquer uma com solução serve.

Com ruas fechadas, poucas partidas sorteadas têm solução: na geração das sementes, 13% na fase 11, 4% na 12 e 1% na 13. Na fase 13, sortear na hora levaria segundos no celular ou não acharia nenhuma, e foi esse o motivo das sementes.

O que mais pesa é quantas cores sobram sem rua: os dois robôs juntos vencem em média uns 50 a 60% das partidas aceitas com 2 sobrando, uns 40% com 3 e uns 25% com 4. Mais cores, com as mesmas que sobram, pesam pouco para os robôs, mas dão mais carros para acompanhar.

Com as sementes, Novo jogo leva no computador em média de 1 ms (fase 1) a 18 ms (fase 12), no máximo uns 150 ms. Quase todo esse tempo é o robô provando o disfarce.

### O que dá para ajustar

| Onde | O que muda |
| --- | --- |
| `PASSO` | Espaço entre dois lugares da rotatória e entre duas ruas. A geometria se recalcula a partir dele |
| `TICKS_LIMPEZA` | Quanto a rua pronta espera antes de sumir |
| `TICK_MS` | Duração do tick, antes de aplicar a `VELOCIDADE` |
| `VELOCIDADE` | Quantas vezes mais rápido que o `TICK_MS` os carros andam (1,2) |
| `RAPIDEZ_SEM_JOGADAS` | Quantas vezes mais rápido o jogo anda quando as filas acabam |
| `TENTATIVAS_SOLUCAO` | Jogos de cada robô em cada ponto, no Voltar à solução |
| `FASES` | Uma linha por fase: cores, carros por cor, cores que sobram sem rua e, se houver, ruas fechadas e quantas ruas prontas abrem cada uma |
| `PARTIDAS_MEDIDAS` | Quantas vezes cada robô tenta vencer cada partida sorteada na hora |
| `PARTIDAS_DISFARCE`, `DISFARCES` | Jogos de cada robô para aceitar ruas e filas trocadas, e quantas ordens tentar |
| `SEMENTES` | Gerada por `gerarSementes.js`; não edite à mão. Lá, `QUANTAS` e `PARTIDAS` dizem quantas sementes por fase e quantos jogos provam cada uma |
| `SORTEIOS` | Quantas partidas o gerador sorteia, no máximo, antes de desistir |
| `NOVIDADES` | O aviso de cada fase |
| `CORES`, `NOMES_CORES` | As 12 cores (na tela e nas regras) |
