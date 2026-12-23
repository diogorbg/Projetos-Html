# Quebra-Cabeça

Quebra-cabeça de montar arrastando as peças, direto no navegador, sem propagandas nem microtransações. As peças são desenhadas na hora, então cada partida tem formatos novos.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/quebraCabeca/quebraCabeca.html)**

![Quebra-cabeça 5×5 da trilha na floresta, com 14 peças encaixadas e 3 soltas na mesa](quebraCabeca.png)

## Como jogar

As peças começam embaralhadas na **bandeja**, embaixo da tela. Deslize a bandeja para os lados para ver todas elas. Para pegar uma peça, arraste-a para fora da bandeja: ela cresce até o tamanho real e acompanha o dedo.

- Solte a peça **perto do lugar certo** no quadro, e ela encaixa sozinha. Depois de encaixada, ela não sai mais.
- Solte em **qualquer outro lugar**, e ela fica solta na mesa, em volta ou em cima do quadro, para você pegar de novo depois.
- Solte **sobre a bandeja**, e ela volta para lá, perto de onde foi solta.

O botão **Recolher** devolve para a bandeja todas as peças soltas na mesa. **Novo jogo** embaralha outra partida; se você já tiver começado a montar, ele pede confirmação antes.

Na tela deitada, a bandeja fica na lateral, à direita do quadro. O botão de tela cheia só aparece nos navegadores que permitem isso; no iPhone, por exemplo, não há essa opção.

## Modos

O modo é escolhido no título do jogo.

| Modo | Peças | Formato |
| --- | --- | --- |
| **3×3 a 6×6** | 9, 16, 25 ou 36 | As peças clássicas, com dentes para dentro ou para fora |
| **Mosaico** | 20 ou 40 | Polígonos irregulares, como um vitral |
| **Colmeia** | 23 | Hexágonos iguais; só a imagem diz onde cada um entra |
| **Livre** | 16, 36 ou 64 | As peças clássicas, sem quadro e com rotação |
| **Livre sem borda** | 64 ou 100 | Como o livre, mas nenhuma peça tem lado reto |

Na colmeia, a imagem é maior que o quadro. Logo em volta da grade, uma moldura mostra a imagem nas cores reais, para comparar com as peças; mais para fora, ela continua esmaecida, como uma pista do que falta montar.

### Montagem livre

É o mais parecido com um quebra-cabeça de verdade. Não há quadro, grade nem bandeja: as peças se unem umas às outras, em qualquer lugar da mesa, e a mesa ocupa a tela toda.

- O jogo começa **montado e explode**: as peças voam girando e caem espalhadas pela mesa.
- **Toque** numa peça para girá-la um quarto de volta. **Arraste** para levá-la até a vizinha: se estiver no mesmo giro e perto do lugar certo, as duas se unem e passam a andar e girar juntas.
- **Organizar** afasta as peças só o bastante para nenhuma ficar sobre outra e traz para perto as que ficaram muito longe. A arrumação do jogador fica como estava: as peças não trocam de lugar entre si, e os montes que ele separou continuam separados, só que mais próximos. Os grupos já montados ganham mais espaço em volta.
- A mesa não tem fim. Para andar, arraste com **dois dedos** (no computador, com o **botão direito** do mouse). Um dedo sozinho não move a mesa: quase sempre a intenção era pegar uma peça. Para aproximar e afastar, faça pinça com os dois dedos, use a roda do mouse ou os botões no canto: **+**, **−** e o que mostra todas as peças.

Quando tudo se une, o quebra-cabeça desvira sozinho e vira a imagem inteira.

No modo **sem borda**, a volta do quadro também tem dentes, todos para fora. Assim não dá para começar separando as peças de canto e de borda pelo lado reto: cada peça só se acha pela imagem. A borda fina aparece só no fim: quando tudo se une, a faixa da imagem que nenhuma peça cobre, nos vãos entre os dentes da volta, surge por baixo e completa a imagem inteira.

## Imagens

O botão com a miniatura da imagem, ao lado do título, abre a galeria. Ela mostra a imagem atual em tamanho grande, para servir de referência durante a montagem, e as opções para trocar:

- seis imagens que vêm com o jogo;
- **Do aparelho:** qualquer foto do celular ou do computador. O jogo usa o quadrado do meio dela e guarda a foto no navegador, para a partida continuar depois.

Trocar a imagem começa uma partida nova, no mesmo modo.

## Tempo e recorde

O relógio começa quando a primeira peça sai da bandeja (na montagem livre, no primeiro toque numa peça) e para quando a página sai da tela. Ao terminar, o jogo mostra quanto tempo a montagem levou e avisa se foi um novo recorde. Cada modo tem o seu recorde. O botão **Novo jogo** que aparece no fim abre a galeria, para escolher a próxima imagem.

A partida em andamento fica salva no navegador. Ao fechar e abrir a página, o quebra-cabeça continua do mesmo jeito: as mesmas peças, no mesmo lugar.

## Como o código funciona

O jogo está em um único arquivo, [quebraCabeca.html](quebraCabeca.html). As imagens ficam na pasta [imagens](imagens), em WebP. Não há dependências nem instalação: basta abrir no navegador.

A primeira versão deste jogo foi feita com o motor Godot e baixava 43 MB antes de começar, 38 MB só do motor. Esta, em HTML, CSS e SVG, baixa só a página (50 KB) e a imagem escolhida (de 25 a 330 KB).

### Peças

Na versão Godot, as peças vinham de moldes desenhados à mão: um SVG em que cada peça tinha uma de quatro cores, lido por um shader que recortava a imagem pela cor. Aqui, cada peça é um **caminho SVG** usado como `clip-path` sobre a imagem inteira, e os caminhos são gerados por código:

- **Encaixe** (`gerarEncaixe`): a grade é cortada por linhas que atravessam o quadro de borda a borda. Cada lado interno ganha um dente, para um lado ou para o outro, com pequenas variações de posição e tamanho. O desenho do dente segue o [gerador de Draradech](https://draradech.github.io/jigsaw/jigsaw.html), o mesmo usado para os moldes da versão Godot. Dois lados seguidos da mesma linha continuam a curva um do outro, sem quebra na emenda. No modo sem borda, as quatro linhas da volta também viram dentes, sempre para fora, e a imagem passa um pouco do quadro (`areaDaImagem`) para cobri-los. Essas linhas são sorteadas depois das de dentro, então os outros modos continuam com as mesmas peças para a mesma semente.
- **Mosaico** (`gerarMosaico`): as células de um diagrama de Voronoi. Os centros são espalhados por igual, porque cada um é o mais distante dos outros entre 12 candidatos, e depois são puxados duas vezes para o centro da própria célula. Isso deixa as peças com tamanhos parecidos.
- **Colmeia** (`gerarColmeia`): 23 hexágonos em fileiras de 5, 4, 5, 4 e 5.

O sorteio usa um gerador com semente (`sorteador`): a mesma semente dá sempre as mesmas peças. Por isso a partida salva guarda só a semente e onde cada peça está, e não o desenho de cada uma.

### Desenho em SVG

O quadro é um `<svg>` que ocupa todo o espaço livre da tela. `calcularLayout` coloca o quadro no meio, o maior que couber, e o espaço que sobra em volta vira mesa para as peças soltas.

- **Peças encaixadas:** todas juntas são **uma imagem só**, recortada por um caminho só, que reúne os formatos de todas elas (`desenharEncaixadas`). Assim não aparece fresta entre duas peças vizinhas. Uma linha fina por cima mostra os cortes, e ela some quando o quebra-cabeça fica pronto.
- **Peças soltas:** cada uma é um grupo com a sombra, a imagem recortada, o contorno e uma área de toque com o formato exato da peça. Um toque no espaço vazio entre os dentes passa para o que estiver embaixo.
- **Peça arrastada:** sai do quadro e vai para um `<svg>` próprio, por cima da página, que só muda de posição enquanto o dedo se move. O navegador não precisa redesenhar o quadro a cada movimento.

### Arrastar

Tudo é feito com Pointer Events, então mouse, dedo e caneta funcionam do mesmo jeito.

- **Na bandeja:** com o dedo, quem rola a bandeja é o próprio navegador, com a inércia de sempre. Com o mouse, o jogo rola a bandeja e imita essa inércia. Em qualquer caso, a peça só sai (`erguer`) quando o ponteiro deixa a bandeja. O ponto da miniatura em que o dedo tocou continua embaixo do dedo quando a peça cresce.
- **Ao soltar:** se a peça estiver a menos de `ENCAIXE` unidades do lugar certo, ela desliza até lá (`encaixar`). Senão, fica na mesa, sempre inteira dentro da tela (`dentroDaMesa`).

### Montagem livre por dentro

Cada grupo de peças unidas guarda só um giro (`r`, em quartos de volta) e um deslocamento (`tx`, `ty`): as peças são desenhadas onde estariam no quadro montado, giradas e deslocadas juntas. Assim, dois grupos se encaixam quando têm o mesmo giro e quase o mesmo deslocamento, e ao menos uma peça vizinha de verdade (`juntar`). O grupo é uma imagem só, recortada pelo formato de todas as suas peças, então não aparece fresta nas emendas.

- **Explosão** (`explodir`): os lugares finais são sorteados e afastados uns dos outros antes da animação; um quadro de animação move todas as peças juntas, e as sombras somem enquanto isso, para não pesar.
- **Organizar** (`relaxar` e `aproximar`): primeiro, a cada rodada, cada par que se sobrepõe é empurrado pelo lado em que se sobrepõe menos, cada um para o lado em que já estava, e o grupo maior anda menos. Como ninguém é puxado para lugar nenhum, as peças só se mexem o necessário e nunca trocam de lado uma com a outra. Depois, `aproximar` projeta as caixas em cada eixo e encolhe as faixas vazias maiores que uma peça: tudo o que está depois de uma faixa anda junto, a mesma distância, então a ordem não muda e nenhuma peça cai sobre outra. A peça do meio fica parada.
- **Câmera:** o `viewBox` do SVG segue um centro e um zoom (`camera`). `ZOOM_MIN` e `ZOOM_MAX` limitam o zoom em relação ao que mostra o quadro inteiro.

### O que dá para ajustar

| Onde | O que muda |
| --- | --- |
| `MODOS` | Quais modos aparecem no título, e quantas peças cada um tem |
| `IMAGENS` | As imagens da galeria |
| `ENCAIXE` | A que distância do lugar certo a peça encaixa sozinha |
| `MARGEM` | Espaço mínimo em volta do quadro |
| `ALTURA_MINIATURA` | Tamanho das peças na bandeja |
| `LADO_DA_FOTO` | Resolução máxima da foto do aparelho |

O desenho do dente fica em `gerarEncaixe`: `DENTE` é o tamanho e `VARIACAO` é o quanto cada um pode fugir do padrão.
