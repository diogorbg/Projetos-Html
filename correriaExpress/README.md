# CORreria Express

Um quebra-cabeça de entregas: tire os veículos do pátio na ordem certa e carregue cada um com as caixas da sua cor, que rodam numa esteira. Funciona direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/correriaExpress/correriaExpress.html)**

![CORreria Express na fase 9, com dois veículos nas vagas e a esteira cheia](correriaExpress.png)

## Como jogar

As caixas coloridas chegam por **duas rampas** e rodam numa esteira em volta, com **29 lugares**. A esteira já começa cheia e nunca para. Nenhuma caixa se perde: a que não for pega dá a volta e passa de novo.

O pátio é uma grade de **7 colunas por 8 linhas**. Toque num veículo do pátio e ele sai na direção da seta, até a beira, e vai pela estrada até uma **vaga** livre ao lado da esteira. Se tiver outro veículo no caminho, ele bate e volta para o lugar, sem custar nada.

| Veículo | Tamanho | Caixas |
| --- | --- | --- |
| Carro | 1 casa | 8 |
| Van | 2 casas | 12 |
| Caminhão | 3 casas | 20 |

Há sempre **4 vagas**. Quando passa na frente da vaga uma caixa da cor do veículo, ela entra nele. Cheio, ele vai embora e libera a vaga. Vence quem esvaziar o pátio.

As caixas chegam bem misturadas: é normal um veículo esperar na vaga com só um terço ou metade da carga, enquanto as outras vagas também vão enchendo. O jogo é cuidar de várias vagas ao mesmo tempo.

**Travou** quando todas as vagas estão ocupadas por cores que não estão na esteira e a esteira está cheia de outras cores: as rampas não têm onde pôr caixas, e nada mais muda. O jogo percebe isso depois de uma volta inteira da esteira sem nenhuma novidade e oferece desfazer.

### Veículos especiais

| Veículo | Como reconhecer | O que faz |
| --- | --- | --- |
| **Inverte** | Selo branco com duas setas | A cada jogada, a seta vira para o lado contrário |
| **Gira** | Carro sobre a plataforma amarela | A cada jogada, gira um quarto de volta, no sentido do relógio |
| **Expresso** | Selo amarelo com raio | Sai sozinho assim que o caminho fica livre e há vaga, sem contar jogada |
| **Garagem** | Prédio cinza com porta amarela | Guarda de 2 a 4 carros. O primeiro já começa na frente da porta; sempre que essa casa fica livre, sai o próximo, virado para fora. Os quadradinhos em cima mostram as cores lá dentro, a do próximo primeiro. A garagem bloqueia a casa dela para sempre |
| **Misterioso** | Cinza, com "?" | Esconde a cor enquanto está bloqueado. A cor aparece assim que o caminho dele fica livre e não some mais, mesmo que ele gire e fique bloqueado de novo. Só é sorteado entre os veículos que começam bloqueados |
| **Trancado** | Cadeado no meio, dourado ou prateado | Só sai depois que deixar o pátio o veículo com a chave da mesma cor. Aí a chave voa até o cadeado e ele abre. Tocar nele trancado não custa nada e não conta jogada |
| **Na diagonal** | Carro virado 45° | Sai na diagonal, passando pelas quinas das casas. Em cada quina, raspa nas duas casas do lado, então um veículo em qualquer uma delas também o bloqueia |

Os especiais se combinam: um carro na diagonal também pode estar na plataforma que gira, por exemplo.

Só conta como jogada o veículo que você toca e que sai do pátio. Bater não conta, e a saída do expresso também não.

## Fases

Cada fase é um nível de dificuldade, como os tamanhos do Block Puzzle ou as cores do Ball Sort, e todas ficam abertas no seletor do título. **Novo jogo** sorteia outra partida na mesma fase. A cada 3 vitórias numa fase, o jogo oferece a próxima. As vitórias de cada fase ficam salvas.

São 13 fases. Cada uma acrescenta **uma cor nova ou um especial novo** à anterior, e nada mais muda: as 4 vagas, a esteira de 29 lugares e a mistura das caixas são as mesmas em todas. Os veículos aumentam junto com as cores, de 2 a 3 por cor.

| Fase | Novidade | Cores | Veículos |
| --- | --- | --- | --- |
| 1 | | 3 | 10 |
| 2 | Amarelo | 4 | 12 |
| 3 | Inverte | 4 | 12 |
| 4 | Roxo | 5 | 13 |
| 5 | Gira | 5 | 13 |
| 6 | Laranja | 6 | 15 |
| 7 | Expresso | 6 | 15 |
| 8 | Ciano | 7 | 17 |
| 9 | Na diagonal | 7 | 17 |
| 10 | Rosa | 8 | 18 |
| 11 | Garagem | 8 | 18 |
| 12 | Misterioso | 8 | 18 |
| 13 | Cadeado e chave | 8 | 18 |

Depois que aparece, cada especial continua nas fases seguintes, com a mesma chance. A garagem é uma só, e o par de cadeado e chave também. Os carros das garagens contam no total de veículos e nunca são misteriosos, porque a garagem já mostra as cores de dentro. Os carros da garagem, os expressos e os misteriosos nunca entram num par de cadeado e chave.

Na fase que apresenta um especial, ele aparece em toda partida. O aviso acima dos botões conta a novidade da fase: a cor nova ou o que o especial faz.

- **Desfazer:** volta para antes da última jogada, sem limite. No teclado, Ctrl+Z.
- **Reiniciar:** começa a mesma partida de novo.

## Como o código funciona

Tudo está em um único arquivo, [correriaExpress.html](correriaExpress.html), sem dependências.

### Regras

As regras ficam separadas da tela, no começo do script, e não tocam no SVG. É o mesmo código que o gerador usa para testar as fases.

- **Esteira:** um array de `POSICOES` lugares (`esteira`, hoje 29), com a cor da caixa ou -1. A esteira não move as caixas no array: `giro` diz quanto ela já andou, e o lugar que está na frente de uma vaga ou rampa é `slotEm(estado, ponto)`.
- **Tick:** `passo` anda a esteira um lugar (a cada 260 ms), faz os veículos chegarem e partirem, deixa cada vaga pegar uma caixa da sua cor e as rampas porem caixas nos lugares vazios. As rampas se revezam: com as duas filas cheias, as caixas entram na ordem em que foram sorteadas.
- **Caminho:** `caminho` anda casa por casa da frente do veículo até a beira do pátio. O carro na diagonal anda uma casa para o lado e uma para cima ou para baixo de cada vez, e antes de cada passo confere também as duas casas que dividem a quina com ele.
- **Garagem:** fica em `garagens`, com a fila dos carros que ainda estão dentro, e a casa dela entra em `ocupadas` como se fosse um veículo. Os carros guardados têm `local: 'garagem'`. `soltarGaragens` roda depois de cada saída do pátio e põe o próximo carro na frente da porta, se ela estiver livre.
- **Misterioso:** `revelarMisteriosos` roda no fim de `expressos`, que vem depois de toda saída do pátio e de todo giro, e marca `revelado` em quem ficou com o caminho livre. Assim a cor sempre aparece antes de dar para tocar nele.
- **Cadeado e chave:** cada veículo tem `cadeado` e `chave`, com o número do par ou -1, e o estado guarda `trancado`. `sair` abre o cadeado do par quando quem leva a chave deixa o pátio, e `jogar` recusa o trancado antes mesmo de conferir o caminho.
- **Jogada:** `jogar` confere o caminho até a beira do pátio e se há vaga, manda o veículo e depois vira os especiais e solta os expressos que ficaram livres.
- **Trava:** depois de uma volta da esteira (`POSICOES` ticks) sem nada acontecer, nenhum veículo a caminho e nenhuma jogada possível, nada mais vai mudar.

### Geração das fases

Cada partida vem de uma semente: a mesma semente dá sempre a mesma partida, e Novo jogo sorteia uma semente nova.

`montarPatio` monta o pátio de trás para a frente: cada veículo novo será o próximo a sair, então o caminho dele precisa estar livre dos que já estão no pátio. Entre alguns sorteios, fica o que mais tranca os outros. Assim, a ordem de montagem ao contrário é sempre uma ordem de saída possível.

As garagens entram antes de tudo, porque ficam no pátio a partida inteira, e a casa na frente da porta fica reservada. De trás para a frente, o último carro da garagem é posto na frente da porta, e cada carro anterior toma o lugar dele mais tarde na montagem, se o caminho para fora estiver livre naquela hora. Na partida, isso é o mesmo que a garagem soltar um carro assim que o anterior sai.

`vestir` dá a cada veículo tipo e cor. Quem inverte ou gira é posto na direção em que, depois das jogadas que vêm antes dele nessa ordem, vai estar virado para a saída. O expresso só vale para quem começa trancado. Para cada cadeado, `vestir` escolhe um trancado, de preferência um que comece com o caminho livre (assim é só o cadeado que o segura), e dá a chave a alguém que sai antes dele nessa ordem. As caixas são sorteadas mais ou menos na ordem de saída: cada uma pode andar até `mistura` lugares na fila, e as 29 primeiras já começam na esteira.

`temSolucao` joga a fase nessa ordem, tocando no próximo veículo assim que há vaga, com as mesmas regras e ticks do jogo. Se não terminar, o gerador sorteia de novo.

### Dificuldade

A esteira só trava cheia, e uma esteira de 29 lugares cheia costuma ter quase todas as cores. As fases não mexem nas vagas nem na esteira: a dificuldade vem das cores e dos especiais que cada fase acrescenta.

A carga dobrada (8, 12 e 20 caixas) e a `mistura` de 30 fazem as caixas de cada veículo chegarem espalhadas, misturadas com as de outros dois ou três. Medindo com um robô que olha as cores, um veículo na vaga fica em média uns 40% cheio, e quase sempre há 2 ou 3 vagas enchendo ao mesmo tempo. As partidas têm de 130 a 230 caixas e duram uns 35 a 60 segundos para quem joga rápido.

Mesmo com os números iguais, uma partida pode sair bem mais fácil que outra. Por isso cada fase tem uma `meta`: quantas vezes, em 100, venceria um robô que toca em veículos ao acaso (`medir`). `gerarFase` sorteia até 12 partidas com solução, mede cada uma com 30 jogos do robô e fica com a primeira que chegar a 8 pontos da meta, ou com a mais perto delas. A meta começa em 100 e desce até 18 na fase 13. Ela não depende só da novidade da fase: o sorteio escolhe, entre as partidas candidatas, a mais perto da meta, e assim cada fase fica um pouco mais difícil que a anterior.

Sorteando 12 partidas por fase (e medindo cada uma de novo com 60 jogos), a média ficou a até 8 pontos da meta. Como cada partida é medida com só 30 jogos no sorteio, uma partida sozinha pode ficar uns 10 pontos acima ou abaixo. No Node, num computador, o sorteio levou no máximo uns 300 ms (fase 10).

Escolher veículos com cores que estão na esteira ajuda bastante: o robô que olha as cores vence de 75 a 100% das partidas (uns 60% na fase 9, porque ele trava com o carro que gira). O misterioso não muda a meta, porque o robô ao acaso joga sem olhar as cores, mas atrapalha quem olha.

### O que dá para ajustar

| Onde | O que muda |
| --- | --- |
| `POSICOES` | Lugares da esteira. O desenho fica do mesmo tamanho e os lugares se espaçam; rampas e vagas se ajustam, e cabem no máximo `MAX_VAGAS` vagas na reta de baixo (5 com 29 lugares) |
| `COLUNAS`, `LINHAS` | Tamanho da grade do pátio. A casa encolhe para a grade caber na largura, e a tela cresce para baixo |
| `TICK_MS` | Velocidade da esteira |
| `VIAGEM`, `PARTIDA` | Ticks para chegar à vaga e para liberar a vaga |
| `CAPACIDADE` | Caixas de cada tamanho de veículo |
| `FASES` | Uma linha por fase: cores, veículos, vagas, chance de cada especial, número de garagens, chance de misterioso, pares de cadeado e chave, mistura e meta |
| `CANDIDATAS`, `TOLERANCIA`, `PARTIDAS_MEDIDAS` | Quanto o sorteio se esforça para chegar perto da meta (mais esforço, sorteio mais lento) |
| `NOVIDADES` | O aviso de cada fase e, nas que apresentam um especial, qual é (para garantir que ele apareça) |
