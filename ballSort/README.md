# Ball Sort

O quebra-cabeça de separar bolinhas coloridas em tubos de ensaio, direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/ballSort/ballSort.html)**

![Ball Sort com 5 cores, no meio da partida, com as bolas verdes erguidas](ballSort.png)

## Como jogar

As bolas começam misturadas. O objetivo é deixar cada tubo com uma cor só: você vence quando todos os tubos cheios tiverem quatro bolas da mesma cor.

Para mover, toque em um tubo e depois no tubo de destino. Ao tocar no primeiro, as bolas que vão sair ficam erguidas acima dele. As regras são estas:

- Uma bola só pode ir para um **tubo vazio** ou para cima de uma bola **da mesma cor**.
- Cada tubo comporta **quatro bolas**.
- Se houver várias bolas da mesma cor em cima, elas vão **todas juntas**, até onde couber no destino.

Se a jogada não valer, o tubo tocado passa a ser o escolhido. Para soltar o tubo sem jogar, toque nele de novo ou aperte **Esc**.

Ao lado do placar ficam três botões. O primeiro, com a paleta de pintor, escolhe as cores. Há uma paleta para cada tipo de visão, cada uma calculada para que as 10 cores fiquem o mais diferentes possível para quem enxerga daquele jeito:

| Paleta | Para quem |
| --- | --- |
| **Visão normal** | Enxerga todas as cores. É a paleta inicial: vermelho, azul, verde e assim por diante |
| **Protanopia** | Não enxerga o vermelho |
| **Deuteranopia** | Não enxerga o verde, o tipo mais comum de daltonismo |
| **Tritanopia** | Não enxerga o azul, um tipo raro |

Cada opção da lista mostra as suas 10 cores. Quem não sabe o próprio tipo pode escolher aquela em que as bolinhas parecem mais diferentes entre si. Nas paletas de daltonismo, os tons mudam bastante (lilás, ferrugem, verde-água...), porque o que importa é separar as cores. Mesmo assim, com 10 cores sempre sobram algumas parecidas, e para isso servem as formas.

O segundo botão põe um símbolo em cada cor: quadrado no vermelho, triângulo no azul, cruz no verde, anel no amarelo, losango no roxo, xis no laranja, lua no rosa, coração no ciano, estrela no branco e duas barras no marrom. Essa lista é da paleta de visão normal. Nas outras, as cores mudam, mas cada forma continua sendo de uma cor só. As cores mais parecidas entre si ficam com formas bem diferentes. A forma é branca nas bolas escuras e escura nas claras, para contrastar sempre com a bola. A paleta e as formas escolhidas ficam salvas para as próximas visitas.

O terceiro botão abre o jogo em tela cheia. Ele só aparece nos navegadores que permitem isso; no iPhone, por exemplo, não há essa opção.

## Níveis

O nível é escolhido no título do jogo e vai de **3 a 10 cores**. Em todos eles há dois tubos vazios a mais que o número de cores, e cada cor tem quatro bolas.

| Nível | Tubos |
| --- | --- |
| **3 cores** | 5, bom para aprender |
| **4 cores** | 6, o tamanho clássico |
| **5 a 7 cores** | de 7 a 9 |
| **8 a 10 cores** | de 10 a 12, para quem gosta de planejar |

Todo jogo sorteado tem solução, e nenhum começa com um tubo já pronto. A cada 3 vitórias, o jogo sugere passar para o nível seguinte.

Com muitos tubos, eles se dividem em duas ou três linhas, do jeito que ficarem maiores na tela.

## Ajuda

- **Desfazer e Refazer:** sem limite. No teclado, também com Ctrl+Z e Ctrl+Y.
- **Reiniciar:** volta ao começo da mesma partida.
- **Dica:** ergue as bolas que devem sair e destaca em amarelo o tubo para onde elas vão.
- **Aviso automático:** se você errar e já não der para vencer, o jogo avisa três jogadas depois e oferece voltar até antes do erro. Se as jogadas acabarem antes disso, o aviso aparece na hora.

## Pontuação

O placar mostra as jogadas da partida atual e as vitórias do nível escolhido. Cada nível tem o seu próprio placar.

Partidas com **Dica** não contam vitória. Desfazer, reiniciar e voltar pelo aviso automático são permitidos. Os resultados e o último nível escolhido ficam salvos no próprio navegador.

## Como o código funciona

Tudo está em um único arquivo, [ballSort.html](ballSort.html), sem dependências nem instalação: basta abrir no navegador.

A primeira versão deste jogo foi feita com o motor Phaser e tinha 1,2 MB. Esta, em HTML, CSS e SVG, tem cerca de 35 KB. Para um jogo de toques e turnos, sem física nem nada se mexendo o tempo todo, o motor não fazia falta.

### Regras

- **Posição:** um array de tubos. Cada tubo é um array de cores (números), de baixo para cima.
- **Jogada:** um par `[de, para]`. `quantasMove` diz quantas bolas ela leva, ou 0 se não valer, e `aplicar` devolve a nova posição.

### Partida

- **Histórico:** `historico` guarda todas as posições da partida, e `posicao` diz qual delas está na tela. `movimentos` guarda cada jogada feita e quantas bolas ela levou, para Desfazer e Refazer animarem o caminho de volta.
- **Tela:** `desenhar` atualiza os tubos, o placar e os botões a partir da posição atual.
- **Animações:** são apenas visuais. A jogada já está valendo quando a animação começa, então o jogador nunca precisa esperar e pode tocar no próximo tubo na mesma hora.

### Desenho em SVG

O jogo é um único `<svg>` com três camadas: os tubos atrás, as bolas no meio e o brilho do vidro na frente. Assim, as bolas parecem estar dentro dos tubos, mas os toques chegam aos tubos, porque as bolas e o brilho não recebem cliques.

Cada bola é um elemento que acompanha a cor dela na posição (`bolasSvg`). Quando uma jogada leva bolas de um tubo para outro, os mesmos elementos mudam de tubo. Assim, o navegador anima o caminho de cada um: subir, atravessar por cima dos tubos e descer no destino. Em saltos maiores, como reiniciar, as bolas são recriadas.

`calcularLayout` mede o espaço disponível e escolhe entre uma, duas ou três linhas de tubos. Ele roda de novo sempre que a tela muda de tamanho.

### O que dá para ajustar

| Onde | O que muda |
| --- | --- |
| `PALETAS` | Tom e nome de cada cor, em cada paleta |
| `CORES` | Forma de cada cor |
| `MODOS` | Quais níveis aparecem no título |
| `CAPACIDADE` | Bolas por tubo; a altura do tubo acompanha |
| `TUBOS_VAZIOS` | Tubos vazios além dos de cada cor |
| `VITORIAS_PARA_SUBIR` | Vitórias até o jogo sugerir o próximo nível |
| `PASSOS_PARA_AVISAR` | Jogadas entre o erro e o aviso automático |
| `ESCALA_MAXIMA` | Tamanho máximo dos tubos em telas grandes |

## Como o jogo encontra a solução

A base é uma **busca em profundidade**: fazer uma jogada, depois outra, e assim por diante. Se a partida travar, a busca volta uma jogada e tenta a seguinte. Três cuidados tornam essa busca rápida.

**Memória de posições já vistas.** Cada posição visitada é anotada, com os tubos colocados em ordem. A ordem dos tubos não muda nada no jogo, então duas posições que só trocam tubos de lugar contam como uma só.

**Jogadas inúteis ficam de fora.** A busca não mexe em tubo completo e não despeja num tubo vazio um tubo que já tem uma cor só, porque isso só troca as bolas de lugar. Também não escolhe entre dois tubos vazios: tanto faz qual deles recebe as bolas.

**Melhores jogadas primeiro.** Primeiro vêm as jogadas que levam a sequência inteira para cima da mesma cor. Depois, as que levam só parte dela. Por último, as que usam um tubo vazio, que é o recurso mais precioso da partida.

Com isso, mesmo com 10 cores, a busca decide em poucos milissegundos se uma posição tem solução, inclusive quando a resposta é "não". Por isso, ao contrário do [Resta Um](../restaUm/README.md), o cálculo roda na própria página, sem Web Worker. Por segurança, a busca desiste depois de 200 mil posições (`LIMITE_DE_POSICOES`); nesse caso, o jogo apenas não oferece a dica.

### Sorteio

`sortear` embaralha as bolas e as distribui pelos tubos. Se algum tubo já começar completo ou se a busca não achar solução, ele embaralha de novo. Na prática, quase todo embaralhamento tem solução, então isso raramente acontece.

### Do cálculo ao aviso de erro

Depois de cada jogada, o jogo verifica em silêncio se a posição atual ainda tem solução. Se não tiver, ele testa a anterior, depois a que veio antes dela, até achar uma que vença. A distância até lá é o número de jogadas que o aviso oferece voltar.

As soluções encontradas ficam em `proximaJogada`, que liga cada posição à próxima jogada vencedora. As posições sem saída ficam em `semSaida`. Enquanto o jogador seguir o caminho já calculado, a dica e a verificação não precisam de nenhuma busca nova.
