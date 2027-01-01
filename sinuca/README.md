# Sinuca

A sinuca de bar no modo par ou ímpar, com a bola 1 no final ou sem ela. É para jogar a dois no mesmo aparelho, em dois celulares ou contra o computador, em três níveis, e funciona direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/sinuca/sinuca.html)**

![Sinuca: a mesa em pé no celular, no meio de uma partida](sinuca.png)

## Como jogar

Um jogador fica com as bolas **ímpares** e o outro com as **pares**. Vence quem encaçapar todas as suas (e a 1, no modo 1 no final), seguindo as regras de falta abaixo.

| Modo | A bola 1 | Bolas de cada um |
| --- | --- | --- |
| **1 no final** | Não é de ninguém e começa colada na tabela do pé, atrás do triângulo (que vai da 2 à 15, sem a bola da ponta). Depois de encaçapar todas as suas, é preciso matar a 1 para vencer. Matar a 1 antes da hora é derrota | 7 e 7 (ímpares de 3 a 15, pares de 2 a 14) |
| **Sem a bola 1** | Não entra no jogo: o triângulo fica sem a bola da ponta | 7 e 7 (ímpares de 3 a 15, pares de 2 a 14) |

Os dois modos têm também uma versão com **bolas grandes**: a mesa encolhe para 120 × 60 cm, e a bola fica com 5% do comprimento, contra 3% na normal. O triângulo é perfeito, de 4 fileiras, com só 10 bolas: da 2 à 11, 5 pares e 5 ímpares. No modo 1 no final, a 1 começa fora da mesa e só entra quando alguém termina as suas: colada na tabela do lado oposto ao da branca, o mais perto do meio que estiver livre, sem tirar as bolas que já estão ali. As caçapas e as tabelas continuam do mesmo tamanho em relação à bola, e a força das tacadas cai na proporção de √(120/200), para a tacada mais forte cruzar a mesa o mesmo número de vezes. Para sobrar mais tela para as bolas, a mesa aparece recortada nas costas das tabelas, sem madeira nem capas, e as marcações viram riscos atravessando as tabelas.

- **Saída:** a branca fica atrás da linha da cabeceira, e vale bater em qualquer bola. Se a 1 cair na saída, ela volta para a mesa, colada na tabela do lado oposto ao da branca. Depois da saída, a branca **nunca** é movida com a mão: cada um joga de onde ela parou.
- **Mesa aberta:** até alguém encaçapar uma bola, vale mirar em qualquer uma (menos na 1, no modo 1 no final). A primeira que cair, já na saída, define o grupo de quem tacou, e ele continua jogando. Se na mesma tacada cair também uma do outro grupo, é falta.
- **A vez:** encaçapou uma bola sua sem falta, joga de novo. Senão, passa a vez.
- **Faltas:** a branca não tocar em nenhuma bola, tocar primeiro numa bola do adversário (ou na 1 antes da hora) ou cair na caçapa, e encaçapar uma bola do adversário (ela fica caída e conta para ele). **Toda falta** tira da mesa a **menor bola do adversário**, que conta para ele, e passa a vez para ele. Com a mesa aberta, como ninguém tem bolas ainda, só passa a vez. Se a branca caiu, ela volta para a marca da cabeceira.
- **Só falta a 1 para o adversário:** qualquer falta dá a vitória a ele, porque é a 1 que sairia.
- **A última bola com falta:** quem mata a última bola dele (no modo 1 no final, a 1) e faz falta na mesma tacada perde se o adversário ficar sem bolas: se ele só tinha uma, se a falta tirou a última dele ou se quem tacou a matou. Se ainda sobra bola para o adversário, o jogo segue, e ele precisa matar todas de uma vez, sem falta, para vencer. Se a vez voltar para quem já matou as suas, vence quem já matou as suas. Na prática, a 1 com falta só não é derrota se o adversário ainda tem 2 bolas ou mais, como no item 4.5 de um [regulamento municipal de par ou ímpar](https://s3.amazonaws.com/el.com.br/portal/uploads/2035/documentos/1735/8a667cf5dbb7e22dfb921ca9fb5e17a1.pdf).

### Contra o computador

Escolha o adversário no seletor ao lado do modo: **2 jogadores** ou o **computador**, nos níveis fácil, médio e difícil. O computador é o Jogador 2, e a saída alterna entre os dois a cada partida. Na vez dele, os controles ficam apagados e dá para ver o taco girando até a mira, a força subindo e o efeito escolhido.

| Nível | Como ele joga |
| --- | --- |
| **Fácil** | Só pensa em encaçapar, com uma força só, e erra bastante a mira. Faz faltas com frequência. |
| **Médio** | Testa três forças e o efeito para trás, pensa um pouco na próxima tacada e, sem boa jogada, só encosta numa bola dele. Erra menos. |
| **Difícil** | Testa sete forças e quatro efeitos, escolhe onde a branca para, joga na defesa e acha tacadas de tabela quando as bolas dele estão escondidas. Erra pouco. |

Jogando contra si mesmo, na mesa normal, o difícil venceu o médio em 7 de 8 partidas, e o médio venceu o fácil em 7 de 8.

### Em dois celulares

Toque no ícone de jogar junto (duas pessoas), no alto da tela, e em **Criar sala**. No outro celular, aponte a câmera para o QR code, ou abra a Sinuca, toque no mesmo ícone e digite o código de 4 letras. Quem cria a sala é o Jogador 1, dá a primeira saída e escolhe o modo (os dois podem trocá-lo depois, o que começa outra partida).

Cada um joga na sua vez. Na vez do outro, os controles ficam apagados, e dá para ver o taco dele mirando, a força e o efeito, e a branca sendo arrastada na saída. Cada celular escreve as mensagens do seu ponto de vista: "Você", "O adversário", "Saiu a sua 3". No placar, cada um aparece com a cor que tem na sala, a mesma da página inicial e dos outros jogos. Se a ligação cair, o adversário aparece como "Reconectando…", e a partida continua de onde parou quando os celulares se acharem de novo, mesmo com uma tacada no meio. Recarregar a página também volta para a sala. No meio de uma partida, começar outra partida (**Nova partida** ou trocar o modo) precisa do "sim" do outro: quem toca no botão pede, o botão dele fica com um contorno amarelo tracejado ("Esperando…"), e o mesmo botão fica **amarelo** no celular do outro, que toca nele para aceitar. Para recusar, basta jogar: qualquer jogada desfaz o pedido. Tocar de novo no botão cancela o pedido. Com a partida terminada, a próxima começa sem pedir. A partida que estava no aparelho antes de entrar na sala fica guardada e volta ao sair. Quando o adversário sai, quem criou a sala continua nela, com a sua partida de volta, e a janela mostra o código de novo, esperando outro adversário.

Funciona melhor no mesmo Wi-Fi. Fora dele, algumas redes de celular não deixam um aparelho falar direto com o outro, e a janela da sala avisa.

### Na tela

- **Mirar:** toque ou arraste na mesa, e o taco aponta para o dedo. Ou pegue o próprio taco e arraste: ele gira em volta da branca, e quanto mais longe dela você pegar, mais fino fica o ajuste. Os botões de girar ajustam a mira bem devagar e aceleram se ficarem apertados. No computador, servem também as setas do teclado (com Shift, mais devagar) e a rodinha do mouse.
- **Força:** puxe a barra para baixo, como quem recua o taco, e solte. Voltar até o topo cancela.
- **Efeito:** toque na bolinha branca onde o taco deve bater. Em cima, a branca segue depois do choque; embaixo, volta; dos lados, muda a saída da tabela.
- A linha pontilhada mostra onde a branca vai bater e para onde as duas bolas seguem. Com os grupos definidos, as bolas que valem ganham um anel claro, e um alvo vermelho avisa que a tacada seria falta.

No celular em pé, a mesa também fica em pé, para ficar a maior possível. A partida fica salva no navegador,.

## Como o código funciona

O jogo está em [sinuca.html](sinuca.html), sem dependências: basta abrir no navegador. Só o jogo em dois celulares usa outros arquivos: o [doisCelulares.js](doisCelulares.js), desta pasta, e o `conexao.js`, o `cores.js`, o `pedidos.js`, o `sala.css` e o `qrCode.js`, da pasta [comum](../comum).

### Desenho em Canvas, não SVG

Os outros jogos desenham em SVG, mas aqui 16 bolas se mexem a 60 quadros por segundo, e algumas animações SVG não rodam bem em todo celular. A mesa é um `<canvas>` 2D:

- a mesa parada (madeira, pano, tabelas, caçapas) é desenhada uma vez numa tela escondida, e cada quadro só a copia;
- cada bola também é desenhada uma vez, na resolução da tela, e depois só copiada. Enquanto rola, ela é redesenhada pixel a pixel, girando em 3D: a orientação acompanha o giro que a física calcula (escorregando sem giro ela não gira; com efeito para trás, gira ao contrário). Quando tudo para, as numeradas voltam juntas para o número de frente e em pé, e o sprite pronto volta a ser usado. A branca tem 8 pontinhos vermelhos, nos cantos de um cubo, para o giro dela aparecer também, e fica como parou. A orientação fica fora da simulação, só na tela;
- o jogo só pede quadros enquanto algo se mexe; parado, não gasta bateria.

As medidas são em centímetros, de uma mesa de bar: área de jogo de 200 × 100 e bolas de 6 cm (3% do comprimento, um pouco maiores que as de verdade, como nos jogos de sinuca para celular). As bocas das caçapas, medidas entre as pontas das tabelas, têm 1,8 bola no canto e 2 no meio. As quinas do meio fecham um pouco para trás, então o fundo da caçapa é mais estreito que a boca. Em volta de cada caçapa uma capa cobre o recorte na madeira, como nas mesas de bar, e o buraco desenhado não passa das costas das tabelas. O do canto fica bem para fora da quina, e o do meio, todo atrás da linha da tabela. `usarMundo()` monta a transformação de centímetros para pixels, deitada ou girada 90°.

### Física

Feita do zero, porque as bibliotecas de física genéricas lidam mal com o atrito e o giro de uma bola de sinuca. A simulação anda em **passos fixos de 1/600 s**, seja qual for a velocidade do aparelho.

- Cada bola tem a velocidade e o **giro**, guardado como a velocidade que ela teria se rolasse sem escorregar. Quando os dois diferem, a bola escorrega, e o atrito do pano tira velocidade e acerta o giro até ela rolar. Rolando, só o atrito de rolagem a freia.
- Na tacada, a altura do ponto de efeito define o giro inicial: no meio, a branca sai escorregando; em cima, sai com giro para a frente; embaixo, para trás.
- O choque entre bolas é elástico, entre massas iguais e só na linha dos centros. O giro não muda, e é por isso que a branca para, segue ou volta depois do choque, sozinha.
- As tabelas são linhas quebradas, com as bocas das caçapas em ângulo. A bola rebate no ponto mais próximo do segmento, o que trata as quinas das bocas sem caso especial. O efeito lateral só muda a velocidade ao longo da tabela.
- A bola cai quando o centro passa da boca da caçapa.

### Determinismo

A simulação só usa `+ - * /` e `Math.sqrt`, que dão o mesmo resultado em qualquer navegador (seno, cosseno e afins podem variar de um motor para outro e ficam fora dela). O triângulo é sorteado a partir de uma semente. Assim, a mesma mesa e a mesma tacada terminam sempre exatamente iguais. Isso foi conferido no Chromium, no WebKit (Safari) e no Firefox. É o que permite jogar em dois celulares mandando só a tacada, e não a posição das bolas quadro a quadro.

### Regras

`avaliarTacada(sim)` roda quando todas as bolas param. A simulação anota a primeira bola que a branca tocou e as que caíram, em ordem. A partir disso e de `alvoDe(jogador)` (mesa aberta, ímpares, pares ou só a 1), a função decide a falta, os grupos, a bola que a falta tira do adversário, quem joga e se a partida acabou.

### Computador

Como a física é dele mesmo, o computador sabe o que cada tacada faria: ele a roda numa cópia da mesa, com as mesmas regras (`avaliarTacada` com a partida e as bolas trocadas por cópias), e dá uma nota para como a mesa ficaria.

1. **Encaçapar:** para cada bola que vale e cada caçapa, a mira da bola fantasma, se o caminho estiver livre e o corte não for fino demais. A física anda em passos, então a bola atingida sai um pouco torta, mais nas tacadas fortes. O médio e o difícil corrigem a mira pelo método da secante, simulando só até o primeiro choque. Se a bola cai, ele testa as outras forças e efeitos.
2. **Defesa:** só encostar numa bola que vale, devagar, de cheio ou de raspão.
3. **Varredura:** se nada disso escapa da falta, ele testa todas as direções, o que acha as tacadas de tabela.
4. **Robustez:** as melhores são testadas de novo, mirando um pouco para cada lado, como ele vai errar, e fica a que perdoa mais.

A nota soma as bolas dele que caíram, tira as do adversário que saíram e a falta, e soma a facilidade da próxima tacada se ele continua, ou tira a do adversário se a vez passa. Depois, ele erra de propósito ao tacar, com um desvio de mira sorteado que depende do nível. Na mesa menor das bolas grandes, o desvio cresce na proporção do comprimento, para cada nível continuar igual. Uma tacada simulada custa uns 1,5 ms no computador, e ele pensa aos pouquinhos, entre um quadro e outro, para a tela não travar. Com a CPU 4 vezes mais lenta, o maior travamento medido foi de 92 ms.

Seno, cosseno e o sorteio do erro são usados à vontade: ficam fora de `passo()`, e o que vai para a mesa é só a tacada escolhida, como a de um jogador.

### Dois celulares

A sala e a ligação entre os aparelhos são as mesmas do Jogo do Pontinho: o [conexao.js](../comum/conexao.js), na pasta `comum`, conversa com o [servidor de salas](../servidor), que só apresenta um celular ao outro. Depois, as mensagens vão direto de um ao outro, por WebRTC. O que é da sinuca está em [doisCelulares.js](doisCelulares.js).

- **Tacada:** como a física é determinística, quem taca manda a mesa de antes e a tacada (direção, força e efeito), e o outro roda a mesma física e vê as bolas andarem. Junto vai a mesa de depois, que quem tacou calcula na hora, numa cópia, como o computador faz. Ela é a que vale: quando as bolas param no outro celular, a mesa fica igual a ela, o que corrigiria uma diferença se algum dia as contas não batessem. Nos testes entre Chromium e WebKit, em partidas inteiras, as duas mesas terminaram iguais em todas as tacadas, sem precisar de correção.
- **Mira:** a cada 80 ms, se algo mudou, vai a mira, a força, o efeito e, na saída, a posição da branca.
- **Versões:** cada mudança (partida nova ou tacada) aumenta um número de versão. Quem recebe uma versão menor que a sua a ignora; num empate, vale a do jogador 1. Ao se ligarem, de novo ou pela primeira vez, os dois mandam a mesa que têm, e quem ficou para trás se atualiza. Uma tacada que chega com a anterior ainda rolando (num aparelho lento, por exemplo) larga a anterior e começa da mesa que veio.
- **Mensagens:** a nota da tacada e o motivo do fim ficam na partida com marcas no lugar dos jogadores (`{q1}` para "quem é o jogador 2", por exemplo), e `escrever()` as completa na hora de mostrar. Assim a partida que vai de um celular ao outro serve aos dois, e cada um lê "Você" e "O adversário" do seu lado.
- **Guardar:** na sala, `salvarPartida()` guarda a mesa na própria sala (na sessionStorage e na localStorage, pelo `conexao.js`), e a partida do aparelho fica intocada até sair da sala.
