# Resta Um

O clássico jogo de tabuleiro, direto no navegador, sem propagandas nem microtransações.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/restaUm/restaUm.html)**

![Resta Um no tabuleiro triangular, modo Restam 12](restaUm.png)

## Como jogar

Uma peça pula sobre a vizinha e cai no espaço vazio logo depois dela. A peça pulada sai do tabuleiro. O jogo tem dois tabuleiros, e cada um tem suas direções de pulo:

- **Cruz:** o tradicional, com 33 casas. Os pulos são na horizontal e na vertical.
- **Triângulo:** 28 casas, em linhas de 1 a 7. Os pulos são na horizontal e nas duas diagonais.

Você vence quando sobra apenas uma peça.

Para mover, toque em uma peça e depois em um dos espaços destacados.

O botão ao lado do placar abre o jogo em tela cheia. Ele só aparece nos navegadores que permitem isso; no iPhone, por exemplo, não há essa opção.

## Modos de jogo

Fechar o tabuleiro completo é difícil. Por isso, dá para treinar o final da partida primeiro e aumentar o desafio aos poucos. O tabuleiro e o modo são escolhidos no título do jogo.

| Modo | Como começa |
| --- | --- |
| **Restam 6, 8, 10 ou 12** | Perto do final, ideal para aprender |
| **Restam 16, 20, 24 ou 28** | Cada vez mais perto do tabuleiro cheio (o 28 só existe na cruz) |
| **Resta Um** | O tabuleiro completo: 32 peças na cruz ou 27 no triângulo |

Na cruz completa, o vazio inicial fica no centro. No triângulo, ele é sorteado entre as 18 casas que têm solução; nas outras 10, incluindo o centro, é impossível vencer.

Nos modos de treino, as posições são sorteadas e sempre têm solução. A cada 3 vitórias, o jogo sugere passar para o modo seguinte.

## Ajuda

- **Desfazer e Refazer:** sem limite.
- **Dica:** mostra uma jogada que ainda leva à vitória.
- **Ver solução:** joga sozinho a partir da posição atual. Você pode parar no meio e continuar dali.
- **Aviso automático:** se você errar e já não der para vencer, o jogo avisa três jogadas depois e oferece voltar até antes do erro.

## Pontuação

- Nos modos de treino, o placar conta as vitórias.
- No Resta Um, ele guarda o recorde: o menor número de peças que sobrou.
- Cada tabuleiro tem o seu próprio placar.

Partidas com **Dica** ou **Ver solução** não pontuam. Desfazer e voltar pelo aviso automático são permitidos. Os resultados ficam salvos no próprio navegador.

## Como o código funciona

Tudo está em um único arquivo, [restaUm.html](restaUm.html), sem dependências nem instalação: basta abrir no navegador.

### Tabuleiro e saltos

As casas são numeradas a partir de 0, da esquerda para a direita e de cima para baixo. Com isso, o jogo inteiro usa só duas estruturas:

- **Posição:** um array com um número por casa, `1` para peça e `0` para vazio.
- **Salto:** um trio `[de, pulada, para]`. Ele é válido quando há peça nas duas primeiras casas e a terceira está vazia.

`criarGeometria` monta a lista de casas e a de todos os saltos possíveis de cada tabuleiro. Depois disso, as regras são as mesmas para a cruz e para o triângulo.

### Partida

- **Histórico:** `historico` guarda todas as posições da partida, e `posicao` diz qual delas está na tela. Desfazer e refazer só mudam esse número.
- **Tela:** `desenhar` atualiza as casas, o placar e os botões a partir da posição atual.
- **Animações:** são apenas visuais. A jogada já está valendo quando a animação começa, então o jogador nunca precisa esperar. Se ele agir no meio, `interromper` cancela o que falta.
- **Sorteio dos treinos:** `sortear` começa com uma única peça e desfaz saltos ao acaso até chegar à quantidade pedida. Por isso, todo desafio tem solução.

### Cálculo em segundo plano

A busca de solução roda em um Web Worker, para não travar a tela. O código dele é criado a partir do texto das próprias funções, o que mantém tudo em um arquivo só. Em troca, os solucionadores não podem usar variáveis de fora: precisam receber tudo por parâmetro.

Se o navegador não permitir o Worker, o cálculo é feito na própria página. Nesse caso, a verificação automática só funciona com até 20 peças.

### O que dá para ajustar

| Onde | O que muda |
| --- | --- |
| `FORMAS` | Modos de treino e vazios iniciais de cada tabuleiro |
| `VITORIAS_PARA_SUBIR` | Vitórias até o jogo sugerir o próximo modo |
| `PASSOS_PARA_AVISAR` | Jogadas entre o erro e o aviso automático |
| `DURACAO_SALTO` | Duração da animação de um salto |
| `DURACAO_PERCURSO` | Tempo máximo para rebobinar vários saltos |

## Como o jogo encontra a solução

A base é uma **busca em profundidade**: fazer um salto, depois outro, e assim por diante. Se a partida travar com mais de uma peça, a busca volta um salto e tenta o seguinte.

Sozinha, ela é lenta demais. As 33 casas da cruz permitem 2³³ combinações de peças e vazios, cerca de 8,6 bilhões, e a mesma posição pode ser alcançada por muitos caminhos. As técnicas abaixo evitam trabalho repetido ou inútil.

### Nos dois tabuleiros

**Memória de posições sem saída.** Quando todos os saltos de uma posição falham, ela é anotada. Se aparecer de novo por outro caminho, é descartada na hora.

**Tabela de finais.** Antes da primeira busca, o programa parte das posições com uma só peça e desfaz saltos, anotando todas as posições com poucas peças que ainda vencem. A tabela vai até 10 peças na cruz e até 8 no triângulo. Quando a busca chega a essa quantidade, basta consultar: se a posição não está na tabela, não há solução por ali.

### Só na cruz

**Simetria.** A cruz pode ser girada e espelhada de 8 maneiras, e todas são o mesmo problema. Cada posição vira um número, calculado nas 8 versões, e só o menor deles é guardado. Assim, resolver uma versão resolve todas.

**Funções pagoda.** São uma forma de provar que uma posição não tem solução sem testar nenhum salto. Cada casa recebe um peso, e a posição vale a soma dos pesos das casas ocupadas. Os pesos são escolhidos para que nenhum salto consiga aumentar essa soma:

```
peso(de) + peso(pulada) ≥ peso(para)
```

Em uma fileira isolada, por exemplo, os pesos `1 1 0 1 1 0 1` obedecem à regra em qualquer salto. Se as únicas peças estiverem nas casas de peso 0, a soma é 0 e nunca mais sobe, então é impossível terminar em uma casa de peso 1.

O jogo usa três conjuntos de pesos, em todas as suas versões giradas e espelhadas. Eles são comparados com os quatro pares de peças que podem formar o penúltimo tabuleiro de uma vitória. Se a soma atual for menor que a exigida por todos os pares, a posição é descartada.

**Reinício com ordem embaralhada.** Às vezes, a busca entra em um ramo ruim e demora a sair dele. Por isso, cada tentativa tem um limite de posições visitadas, que começa em 500. Ao atingi-lo, a busca recomeça com os saltos em outra ordem e um limite 10% maior. As posições sem saída já descobertas continuam valendo.

### Só no triângulo

**Um bit por casa.** Com 28 casas, a posição inteira cabe em um número inteiro. Testar ou fazer um salto vira uma única operação com bits.

**Mapa completo.** Existem 2²⁸ posições possíveis, cerca de 268 milhões. Com um bit para cada uma, o mapa de todas ocupa só 32 MB. Ele guarda a tabela de finais e a memória de posições sem saída, com consulta imediata. Isso já basta para a busca ser rápida, sem simetria nem funções pagoda.

### Do cálculo ao aviso de erro

Depois de cada jogada, o jogo verifica em silêncio se a posição atual ainda tem solução. Se não tiver, ele testa a anterior, depois a que veio antes dela, até achar uma que vença. A distância até lá é o número de passos que o aviso oferece voltar.

A solução encontrada fica guardada em `proximoSalto`, que liga cada posição ao próximo salto vencedor. Enquanto o jogador seguir esse caminho, a dica e a solução aparecem sem nenhum cálculo novo.
