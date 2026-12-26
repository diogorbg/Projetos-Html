# Futebol de Botão

Futebol de botão para dois jogadores no mesmo aparelho, com 5 botões e um goleiro em cada time. Funciona direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/futebolBotao/futebolBotao.html)**

![Futebol de Botão: o atacante azul mira na bola, na entrada da área vermelha](futebolBotao.png)

## Como jogar

O Azul defende o gol de baixo (com o celular em pé) e o Vermelho, o de cima. Vence quem fizer primeiro o número de gols escolhido no seletor: 3, 5 ou 10. Também dá para jogar sem limite.

- **A jogada:** toque num botão do seu time, puxe para trás, como um estilingue, e solte. Quanto mais puxar, mais forte ele vai. A linha pontilhada mostra até onde ele iria sozinho e em quem bate primeiro. Se for um botão do adversário, o contorno fica vermelho, porque seria falta.
- **A vez:** se o botão jogado tocar na bola, você joga de novo, com qualquer botão, até **3 toques**. Depois do terceiro, ou se o botão não tocar na bola, passa a vez.
- **Falta:** se o botão bater primeiro num botão do adversário, antes da bola, passa a vez.
- **O goleiro** é uma caixinha que se joga como os botões, mas que não sai da pequena área.
- **O campo** é cercado por uma mureta: a bola não sai, bate e volta. Os botões não entram no gol.
- **Gol** é quando a bola passa inteira da linha. Gol contra vale para o adversário. Depois do gol, os times voltam para o meio, e a saída é de quem sofreu. A primeira saída alterna a cada partida.

### Na tela

O campo não cabe inteiro no celular com botões de um tamanho bom para o dedo, e uma jogada não vai muito longe. Por isso a tela mostra um pedaço do campo:

- **Arrastar** o campo, fora dos botões, mostra outra parte. Com **dois dedos**, dá para aproximar ou afastar. No computador, use a rodinha do mouse ou os botões − e +.
- O **minimapa**, no canto, mostra o campo todo, com a formação dos dois times, a bola e, em amarelo, o pedaço que está na tela. Tocar ou arrastar nele leva a vista até lá. Ele some quando o campo inteiro já cabe na tela.
- Durante a jogada, a vista acompanha a bola (ou o botão, se ele não tocou nela). Arrastar no meio da jogada desliga isso até a próxima.

Com a tela em pé, o campo também fica em pé. A partida e o zoom ficam salvos no navegador, e as regras aparecem sozinhas na primeira visita.

## A revisar

As regras foram escolhidas para começar simples. Podem mudar:

- **3 toques:** hoje, qualquer botão pode dar os 3 toques, até o mesmo botão 3 vezes seguidas. Em muitas regras de futebol de mesa, o terceiro toque tem que ser o chute a gol, ou cada botão só toca uma vez por vez.
- **Falta:** hoje ela só passa a vez. Poderia dar um tiro livre a quem sofreu.
- **Mureta:** não há lateral nem escanteio; a bola volta para o campo.
- **Goleiro:** hoje ele só se mexe quando o dono o joga. No jogo de verdade, quem defende pode ajeitar o goleiro antes do chute ("pode chutar?").
- **Chute a gol de qualquer lugar:** não há exigência de passar do meio-campo.

## Como o código funciona

O jogo está em [futebolBotao.html](futebolBotao.html), sem dependências: basta abrir no navegador.

### Física

É a física da [Sinuca](../sinuca/README.md), adaptada: passos fixos de 1/600 s, só com `+ - * /` e `Math.sqrt`, para a mesma jogada terminar sempre igual em qualquer navegador. Isso foi conferido no Chromium, no Firefox e no WebKit (Safari), com 60 petelecos sorteados seguidos. É o que vai permitir jogar em dois celulares mandando só a jogada, como na sinuca.

O que mudou em relação à sinuca:

- **Massas diferentes:** o botão pesa 3 vezes a bola, e o goleiro, 4. O choque usa a massa de cada um, e a sobreposição é desfeita na proporção inversa das massas.
- **Atrito por peça:** os botões só deslizam, e o atrito tira sempre a mesma velocidade por passo, até pararem. Como o atrito é constante, dá para calcular exatamente até onde um botão vai sozinho (`alcance()`), o que a linha da mira usa. A bola rola: tem velocidade e giro, como a bola de sinuca. Batida, ela sai escorregando, e o pano a faz rolar.
- **O goleiro é um segmento com raio** (uma cápsula), sempre atravessado na frente do gol. `aproximar()` acha os pontos mais próximos entre os "esqueletos" de duas peças (um ponto ou o segmento do goleiro), e o mesmo choque serve para tudo. Ele não gira e fica preso à pequena área.
- **Paredes por tipo de peça:** a mureta e a rede seguram a bola; a linha do gol, entre as traves, segura só os botões. As traves são as pontas dos segmentos, como as bocas das caçapas na sinuca.
- **Gol no lugar das caçapas:** a simulação anota o gol quando a bola passa inteira da linha, e também a primeira peça em que o botão jogado bateu e se ele tocou na bola. Com isso, `avaliarJogada()` decide o placar, a falta e de quem é a vez.

Com força máxima, um botão sozinho anda 64 cm (40% do campo, que tem 160 × 100 cm), e a bola, batida de cheio, cruza mais de 130 cm. Com metade da força, o botão anda 18 cm e a bola uns 60: a distância cresce com o quadrado da força, o que deixa os passes curtos fáceis de dosar.

### Desenho e vista

O campo é um `<canvas>` 2D, desenhado inteiro a cada quadro com a transformação da vista (são só retângulos, linhas e 13 peças). Assim, o zoom fica nítido em qualquer escala, e a pinça não precisa de nada especial. A vista é o centro `cam` e a escala `s`, em pixels por centímetro; em pé, o campo gira 90°. A escala padrão mostra 66 cm no lado menor da tela, o que deixa o botão com uns 30 px no celular. O minimapa é outro `<canvas>`, redesenhado junto. O jogo só pede quadros enquanto algo se mexe; parado, não gasta bateria.
