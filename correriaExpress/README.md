# CORreria Express

Um quebra-cabeça de entregas: tire os veículos do pátio na ordem certa e carregue cada um com as caixas da sua cor, que rodam numa esteira. Funciona direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/correriaExpress/correriaExpress.html)**

![CORreria Express na fase 9, com dois veículos nas vagas e a esteira cheia](correriaExpress.png)

## Como jogar

As caixas coloridas chegam por **duas rampas** e rodam numa esteira em volta, com **29 lugares**. A esteira já começa cheia e nunca para. Nenhuma caixa se perde: a que não for pega dá a volta e passa de novo.

Toque num veículo do pátio e ele sai na direção da seta, até a beira, e vai pela estrada até uma **vaga** livre ao lado da esteira. Se tiver outro veículo no caminho, ele bate e volta para o lugar, sem custar nada.

| Veículo | Tamanho | Caixas |
| --- | --- | --- |
| Carro | 1 casa | 4 |
| Van | 2 casas | 6 |
| Caminhão | 3 casas | 10 |

Quando passa na frente da vaga uma caixa da cor do veículo, ela entra nele. Cheio, ele vai embora e libera a vaga. Vence quem esvaziar o pátio.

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

São 25 fases. Cada uma junta mais mecânicas ou aperta algum número: mais cores, mais veículos, menos vagas, mais especiais ou caixas mais misturadas.

| Fases | Vagas | Cores | Veículos | Novidade |
| --- | --- | --- | --- | --- |
| 1 e 2 | 5 | 3 | 7 e 8 | |
| 3 a 5 | 4 | 4 e 5 | 9 a 11 | Inverte (fase 3), gira (fase 5) |
| 6 a 18 | 3 | 5 a 7 | 12 a 18 | Expresso (fase 7), na diagonal (fase 9), garagem (fase 11), misterioso (fase 13), cadeado e chave (fase 15) |
| 19 a 25 | 2 | 6 a 8 | 14 a 18 | |

Da fase 11 em diante há uma garagem, e nas fases 18 e 22 a 25, duas. Os carros das garagens contam no total de veículos e nunca são misteriosos, porque a garagem já mostra as cores de dentro.

Da fase 15 em diante há um par de cadeado e chave, e da 22 em diante, dois. Os carros da garagem, os expressos e os misteriosos nunca entram num par.

Na fase que apresenta um especial, ele aparece em toda partida, e o aviso acima dos botões explica o que ele faz.

- **Desfazer:** volta para antes da última jogada, sem limite. No teclado, Ctrl+Z.
- **Reiniciar:** começa a mesma partida de novo.

## Como o código funciona

Tudo está em um único arquivo, [correriaExpress.html](correriaExpress.html), sem dependências.

### Regras

As regras ficam separadas da tela, no começo do script, e não tocam no SVG. É o mesmo código que o gerador usa para testar as fases.

- **Esteira:** um array de 29 lugares (`esteira`), com a cor da caixa ou -1. A esteira não move as caixas no array: `giro` diz quanto ela já andou, e o lugar que está na frente de uma vaga ou rampa é `slotEm(estado, ponto)`.
- **Tick:** `passo` anda a esteira um lugar (a cada 260 ms), faz os veículos chegarem e partirem, deixa cada vaga pegar uma caixa da sua cor e as rampas porem caixas nos lugares vazios. As rampas se revezam: com as duas filas cheias, as caixas entram na ordem em que foram sorteadas.
- **Caminho:** `caminho` anda casa por casa da frente do veículo até a beira do pátio. O carro na diagonal anda uma casa para o lado e uma para cima ou para baixo de cada vez, e antes de cada passo confere também as duas casas que dividem a quina com ele.
- **Garagem:** fica em `garagens`, com a fila dos carros que ainda estão dentro, e a casa dela entra em `ocupadas` como se fosse um veículo. Os carros guardados têm `local: 'garagem'`. `soltarGaragens` roda depois de cada saída do pátio e põe o próximo carro na frente da porta, se ela estiver livre.
- **Misterioso:** `revelarMisteriosos` roda no fim de `expressos`, que vem depois de toda saída do pátio e de todo giro, e marca `revelado` em quem ficou com o caminho livre. Assim a cor sempre aparece antes de dar para tocar nele.
- **Cadeado e chave:** cada veículo tem `cadeado` e `chave`, com o número do par ou -1, e o estado guarda `trancado`. `sair` abre o cadeado do par quando quem leva a chave deixa o pátio, e `jogar` recusa o trancado antes mesmo de conferir o caminho.
- **Jogada:** `jogar` confere o caminho até a beira do pátio e se há vaga, manda o veículo e depois vira os especiais e solta os expressos que ficaram livres.
- **Trava:** depois de 29 ticks sem nada acontecer, nenhum veículo a caminho e nenhuma jogada possível, nada mais vai mudar.

### Geração das fases

Cada partida vem de uma semente: a mesma semente dá sempre a mesma partida, e Novo jogo sorteia uma semente nova.

`montarPatio` monta o pátio de trás para a frente: cada veículo novo será o próximo a sair, então o caminho dele precisa estar livre dos que já estão no pátio. Entre alguns sorteios, fica o que mais tranca os outros. Assim, a ordem de montagem ao contrário é sempre uma ordem de saída possível.

As garagens entram antes de tudo, porque ficam no pátio a partida inteira, e a casa na frente da porta fica reservada. De trás para a frente, o último carro da garagem é posto na frente da porta, e cada carro anterior toma o lugar dele mais tarde na montagem, se o caminho para fora estiver livre naquela hora. Na partida, isso é o mesmo que a garagem soltar um carro assim que o anterior sai.

`vestir` dá a cada veículo tipo e cor. Quem inverte ou gira é posto na direção em que, depois das jogadas que vêm antes dele nessa ordem, vai estar virado para a saída. O expresso só vale para quem começa trancado. Para cada cadeado, `vestir` escolhe um trancado, de preferência um que comece com o caminho livre (assim é só o cadeado que o segura), e dá a chave a alguém que sai antes dele nessa ordem. As caixas são sorteadas mais ou menos na ordem de saída, com um pouco de mistura, e as 29 primeiras já começam na esteira.

`temSolucao` joga a fase nessa ordem, tocando no próximo veículo assim que há vaga, com as mesmas regras e ticks do jogo. Se não terminar, o gerador sorteia de novo.

### Dificuldade

A esteira só trava cheia, e uma esteira de 29 lugares cheia costuma ter quase todas as cores. Por isso a dificuldade vem de poucas vagas, muitas cores e muitas caixas (são 10 por caminhão), para que a esteira guarde só uma parte delas. A tabela `FASES` aumenta essas coisas aos poucos, junto com a chance de aparecerem especiais e a mistura das caixas.

Mesmo com os números iguais, uma partida pode sair bem mais fácil que outra. Por isso cada fase tem uma `meta`: quantas vezes, em 100, venceria um robô que toca em veículos ao acaso (`medir`). `gerarFase` sorteia até 12 partidas com solução, mede cada uma com 30 jogos do robô e fica com a primeira que chegar a 8 pontos da meta, ou com a mais perto delas. A meta é 100 nas fases 1 a 3 e desce de 2 a 4 pontos por fase até 28 na fase 25.

Sorteando 15 partidas por fase, a média medida ficou a até 4 pontos da meta em todas as fases. Como cada partida é medida com só 30 jogos, uma partida sozinha pode ficar uns 10 pontos acima ou abaixo. Num computador, o sorteio leva no máximo uns 230 ms. Com o processador 4 vezes mais lento, para imitar um celular, levou de 160 a 920 ms na última fase.

Escolher veículos com cores que estão na esteira ajuda bastante. O misterioso não muda a meta, porque o robô joga sem olhar as cores, mas atrapalha quem olha. Por isso a fase 13, que o apresenta, tem os outros números mais leves.

### O que dá para ajustar

| Onde | O que muda |
| --- | --- |
| `POSICOES` | Lugares da esteira (a esteira se ajusta ao tamanho) |
| `TICK_MS` | Velocidade da esteira |
| `VIAGEM`, `PARTIDA` | Ticks para chegar à vaga e para liberar a vaga |
| `CAPACIDADE` | Caixas de cada tamanho de veículo |
| `FASES` | Uma linha por fase: cores, veículos, vagas, chance de cada especial, número de garagens, chance de misterioso, pares de cadeado e chave, mistura e meta |
| `CANDIDATAS`, `TOLERANCIA`, `PARTIDAS_MEDIDAS` | Quanto o sorteio se esforça para chegar perto da meta (mais esforço, sorteio mais lento) |
| `NOVIDADES` | Em que fase cada especial aparece e o aviso dele |
