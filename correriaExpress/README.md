# CORreria Express

Um quebra-cabeça de entregas: tire os veículos do pátio na ordem certa e carregue cada um com as caixas da sua cor, que rodam numa esteira. Funciona direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/correriaExpress/correriaExpress.html)**

![CORreria Express na fase 9, com dois veículos nas vagas e a esteira cheia](correriaExpress.png)

## Como jogar

As caixas coloridas chegam por **uma rampa**, que mostra as próximas **6 caixas**, e rodam numa esteira em volta, com **29 lugares**. Todo lugar vazio que passa na frente da rampa recebe uma caixa na hora. A esteira já começa cheia e nunca para. Nenhuma caixa se perde: a que não for pega dá a volta e passa de novo.

O pátio é uma grade de **7 colunas por 8 linhas**. Toque num veículo do pátio e ele sai na direção da seta, até a beira, e vai pela estrada até uma **vaga** livre ao lado da esteira. Se tiver outro veículo no caminho, ele bate e volta para o lugar, sem custar nada.

| Veículo | Tamanho | Caixas |
| --- | --- | --- |
| Carro | 1 casa | 8 |
| Van | 2 casas | 12 |
| Caminhão | 3 casas | 20 |

Há sempre **4 vagas**. Quando passa na frente da vaga uma caixa da cor do veículo, ela entra nele. Cheio, ele vai embora e libera a vaga. Vence quem esvaziar o pátio.

As caixas chegam em pares da mesma cor, e os pares vêm embaralhados: é normal um veículo esperar na vaga com só um terço ou metade da carga, enquanto as outras vagas também vão enchendo. O jogo é cuidar de várias vagas ao mesmo tempo.

**Travou** quando todas as vagas estão ocupadas por cores que não estão na esteira e a esteira está cheia de outras cores: a rampa não tem onde pôr caixas, e nada mais muda. O jogo percebe isso depois de uma volta inteira da esteira sem nenhuma novidade e oferece desfazer.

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

Cada fase é um nível de dificuldade, como os tamanhos do Block Puzzle ou as cores do Ball Sort, e todas ficam abertas no seletor do título. **Novo jogo** sorteia outra partida na mesma fase, sempre com solução. A cada 3 vitórias numa fase, o jogo oferece a próxima. As vitórias de cada fase ficam salvas.

São 13 fases. Cada uma acrescenta **uma cor nova ou um especial novo** à anterior, e nada mais muda: as 4 vagas, a esteira de 29 lugares e o jeito de embaralhar as caixas são os mesmos em todas. Os veículos aumentam junto com as cores, de 2 a 3 por cor.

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

- **Esteira:** um array de `POSICOES` lugares (`esteira`, hoje 29), com a cor da caixa ou -1. A esteira não move as caixas no array: `giro` diz quanto ela já andou, e o lugar que está na frente de uma vaga ou da rampa é `slotEm(estado, ponto)`.
- **Tick:** `passo` anda a esteira um lugar (a cada 260 ms), faz os veículos chegarem e partirem, deixa cada vaga pegar uma caixa da sua cor e a rampa pôr uma caixa no lugar da `ENTRADA`, se ele estiver vazio. A rampa nunca espera: as caixas entram na ordem em que foram sorteadas, uma em cada lugar vazio que passa.
- **Caminho:** `caminho` anda casa por casa da frente do veículo até a beira do pátio. O carro na diagonal anda uma casa para o lado e uma para cima ou para baixo de cada vez, e antes de cada passo confere também as duas casas que dividem a quina com ele.
- **Garagem:** fica em `garagens`, com a fila dos carros que ainda estão dentro, e a casa dela entra em `ocupadas` como se fosse um veículo. Os carros guardados têm `local: 'garagem'`. `soltarGaragens` roda depois de cada saída do pátio e põe o próximo carro na frente da porta, se ela estiver livre.
- **Misterioso:** `revelarMisteriosos` roda no fim de `expressos`, que vem depois de toda saída do pátio e de todo giro, e marca `revelado` em quem ficou com o caminho livre. Assim a cor sempre aparece antes de dar para tocar nele.
- **Cadeado e chave:** cada veículo tem `cadeado` e `chave`, com o número do par ou -1, e o estado guarda `trancado`. `sair` abre o cadeado do par quando quem leva a chave deixa o pátio, e `jogar` recusa o trancado antes mesmo de conferir o caminho.
- **Jogada:** `jogar` confere o caminho até a beira do pátio e se há vaga, manda o veículo e depois vira os especiais e solta os expressos que ficaram livres.
- **Trava:** depois de uma volta da esteira (`POSICOES` ticks) sem nada acontecer, nenhum veículo a caminho e nenhuma jogada possível, nada mais vai mudar.

### Geração das fases

Cada partida vem de uma semente: a mesma semente dá sempre a mesma partida.

**As partidas são calculadas antes.** Dentro do HTML fica `SEMENTES`: 100 sementes por fase, todas com solução provada. Novo jogo escolhe uma delas, sem repetir a da partida anterior. A lista é gerada por [gerarSementes.js](gerarSementes.js), que usa as próprias regras da página:

```
node gerarSementes.js        # todas as fases, uns 40 segundos
node gerarSementes.js 13     # só a fase 13
```

A chave de cada lista é a linha da fase em `FASES`. **Quem mudar uma linha de `FASES` ou as regras do jogo precisa rodar o script de novo.** Enquanto isso, a fase mudada não acha a chave e sorteia na hora: até `SORTEIOS` (200) partidas, até uma ter solução.

**Disfarce.** Para a mesma semente não ser reconhecida, `disfarcar` muda a partida sem mudar nada no jogo:
- troca as cores entre si, porque só importa quais caixas e veículos têm a mesma cor;
- metade das vezes, gira o pátio de ponta-cabeça (180°). Sair é chegar a qualquer beira do pátio, e girar não troca o sentido em que o carro da plataforma gira. Espelhar trocaria, por isso o pátio não é espelhado.

Nos testes, um robô com os mesmos sorteios jogou igual, jogada por jogada, na partida original e na disfarçada, em 3.900 comparações.

`montarPatio` monta o pátio de trás para a frente: cada veículo novo será o próximo a sair, então o caminho dele precisa estar livre dos que já estão no pátio. Entre alguns sorteios, fica o que mais tranca os outros. Assim, a ordem de montagem ao contrário é sempre uma ordem de saída possível.

As garagens entram antes de tudo, porque ficam no pátio a partida inteira, e a casa na frente da porta fica reservada. De trás para a frente, o último carro da garagem é posto na frente da porta, e cada carro anterior toma o lugar dele mais tarde na montagem, se o caminho para fora estiver livre naquela hora. Na partida, isso é o mesmo que a garagem soltar um carro assim que o anterior sai.

`vestir` dá a cada veículo tipo e cor. Quem inverte ou gira é posto na direção em que, depois das jogadas que vêm antes dele nessa ordem, vai estar virado para a saída. O expresso só vale para quem começa trancado. Para cada cadeado, `vestir` escolhe um trancado, de preferência um que comece com o caminho livre (assim é só o cadeado que o segura), e dá a chave a alguém que sai antes dele nessa ordem. As caixas vêm em pares da mesma cor (todas as cargas são pares), e os pares são embaralhados sem olhar a ordem de saída. A esteira começa com 14 pares, um em cada dois lugares vizinhos, e sobra um lugar vazio. Os outros pares esperam na rampa, na mesma ordem.

Como as caixas não seguem a ordem de saída, jogar nessa ordem quase nunca vence a partir da fase 6. Por isso `temSolucao` tenta dois jeitos, com as mesmas regras e ticks do jogo:
- `jogarNaOrdem`: toca no próximo veículo da ordem de montagem assim que há vaga;
- `jogarOlhando`, até `PARTIDAS_PROVA` (20) jogos: a cada 4 ticks, entre os veículos que podem sair, toca no da cor com mais caixas na esteira e nas 6 que aparecem na rampa, descontando o que as vagas já pedem. Às vezes erra de propósito, e às vezes segura um veículo sem caixas à vista. Ele vê a cor dos misteriosos, mas só serve para provar.

Se algum dos dois vencer, a partida tem solução. Se nenhum vencer, a semente fica fora da lista.

### Dificuldade

A esteira só trava cheia, e uma esteira de 29 lugares cheia costuma ter quase todas as cores. As fases não mexem nas vagas nem na esteira: a dificuldade vem das cores e dos especiais que cada fase acrescenta.

Com os pares embaralhados, as caixas de um veículo chegam espalhadas pela partida inteira, e a dificuldade cresce sozinha com as cores e os especiais, sem precisar escolher partida. As partidas têm de 130 a 230 caixas.

Vitórias dos robôs nas partidas das sementes (25 por fase, 8 jogos de cada robô):

| Fases | Robô que olha as cores | Robô que toca ao acaso |
| --- | --- | --- |
| 1 | 100% | 96% |
| 2 a 5 | 79 a 92% | 43 a 72% |
| 6 e 7 | 61 a 67% | 21% |
| 8 e 9 | 55% | 6 a 7% |
| 10 a 13 | 26 a 38% | 1 a 3% |

Na geração das sementes, todas as partidas sorteadas das fases 1 a 5 tiveram solução, uns 78 a 95% nas fases 6 a 9 e uns 47 a 60% nas fases 10 a 13. Com as sementes, Novo jogo leva no máximo uns 2 ms no computador.

### O que dá para ajustar

| Onde | O que muda |
| --- | --- |
| `POSICOES` | Lugares da esteira. O desenho fica do mesmo tamanho e os lugares se espaçam; a rampa e as vagas se ajustam, e cabem no máximo `MAX_VAGAS` vagas na reta de baixo (5 com 29 lugares) |
| `COLUNAS`, `LINHAS` | Tamanho da grade do pátio. A casa encolhe para a grade caber na largura, e a tela cresce para baixo |
| `TICK_MS` | Velocidade da esteira |
| `VIAGEM`, `PARTIDA` | Ticks para chegar à vaga e para liberar a vaga |
| `CAPACIDADE` | Caixas de cada tamanho de veículo |
| `NA_RAMPA` | Quantas das próximas caixas aparecem na rampa |
| `FASES` | Uma linha por fase: cores, veículos, vagas, chance de cada especial, número de garagens, chance de misterioso e pares de cadeado e chave |
| `PARTIDAS_PROVA` | Jogos do robô que olha as cores para provar que uma partida sorteada na hora tem solução |
| `SORTEIOS` | Partidas sorteadas na hora, no máximo, numa fase sem sementes |
| `SEMENTES` | Gerada por `gerarSementes.js`; não edite à mão. Lá, `QUANTAS` e `PARTIDAS` dizem quantas sementes por fase e quantos jogos provam cada uma |
| `NOVIDADES` | O aviso de cada fase e, nas que apresentam um especial, qual é (para garantir que ele apareça) |
