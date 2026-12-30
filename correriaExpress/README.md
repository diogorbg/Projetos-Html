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

Só conta como jogada o veículo que você toca e que sai do pátio. Bater não conta, e a saída do expresso também não.

## Fases

As fases são numeradas e saem sempre iguais. Cada vitória libera a seguinte, e o seletor no título deixa voltar a qualquer fase já liberada.

| Fases | Vagas | Cores | Novidade |
| --- | --- | --- | --- |
| 1 e 2 | 5 | 3 | |
| 3 a 5 | 4 | 4 e 5 | Inverte (fase 3), gira (fase 5) |
| 6 a 14 | 3 | 5 a 7 | Expresso (fase 7) |
| 15 em diante | 2 | 7 | |

O pátio cresce de 7 veículos na fase 1 até 18 na fase 12.

- **Desfazer:** volta para antes da última jogada, sem limite. No teclado, Ctrl+Z.
- **Reiniciar:** começa a fase de novo.

## Como o código funciona

Tudo está em um único arquivo, [correriaExpress.html](correriaExpress.html), sem dependências.

### Regras

As regras ficam separadas da tela, no começo do script, e não tocam no SVG. É o mesmo código que o gerador usa para testar as fases.

- **Esteira:** um array de 29 lugares (`esteira`), com a cor da caixa ou -1. A esteira não move as caixas no array: `giro` diz quanto ela já andou, e o lugar que está na frente de uma vaga ou rampa é `slotEm(estado, ponto)`.
- **Tick:** `passo` anda a esteira um lugar (a cada 260 ms), faz os veículos chegarem e partirem, deixa cada vaga pegar uma caixa da sua cor e as rampas porem caixas nos lugares vazios. As rampas se revezam: com as duas filas cheias, as caixas entram na ordem em que foram sorteadas.
- **Jogada:** `jogar` confere o caminho até a beira do pátio e se há vaga, manda o veículo e depois vira os especiais e solta os expressos que ficaram livres.
- **Trava:** depois de 29 ticks sem nada acontecer, nenhum veículo a caminho e nenhuma jogada possível, nada mais vai mudar.

### Geração das fases

`montarPatio` monta o pátio de trás para a frente: cada veículo novo será o próximo a sair, então o caminho dele precisa estar livre dos que já estão no pátio. Entre alguns sorteios, fica o que mais tranca os outros. Assim, a ordem de montagem ao contrário é sempre uma ordem de saída possível.

`vestir` dá a cada veículo tipo e cor. Quem inverte ou gira é posto na direção em que, depois das jogadas que vêm antes dele nessa ordem, vai estar virado para a saída. O expresso só vale para quem começa trancado. As caixas são sorteadas mais ou menos na ordem de saída, com um pouco de mistura, e as 29 primeiras já começam na esteira.

`temSolucao` joga a fase nessa ordem, tocando no próximo veículo assim que há vaga, com as mesmas regras e ticks do jogo. Se não terminar, o gerador sorteia de novo. A semente vem do número da fase, então ela sai sempre igual.

### Dificuldade

A esteira só trava cheia, e uma esteira de 29 lugares cheia costuma ter quase todas as cores. Por isso a dificuldade vem de três coisas: poucas vagas, muitas cores e muitas caixas (são 10 por caminhão), para que a esteira guarde só uma parte delas. Nos testes, jogando ao acaso, até a fase 6 sempre dá certo. Da fase 7 em diante, vence de 25% a 90% das vezes, e escolher veículos com cores que estão na esteira ajuda bastante.

### O que dá para ajustar

| Onde | O que muda |
| --- | --- |
| `POSICOES` | Lugares da esteira (a esteira se ajusta ao tamanho) |
| `TICK_MS` | Velocidade da esteira |
| `VIAGEM`, `PARTIDA` | Ticks para chegar à vaga e para liberar a vaga |
| `CAPACIDADE` | Caixas de cada tamanho de veículo |
| `configFase` | Vagas, cores, veículos e especiais de cada fase |
| `NOVIDADES` | Em que fase cada especial aparece e o aviso dele |
