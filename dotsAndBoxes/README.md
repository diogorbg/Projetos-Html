# Jogo do Pontinho

O clássico jogo de ligar pontos e fechar quadrados, direto no navegador. Dá para jogar a dois no mesmo aparelho, com um celular para cada um ou sozinho, contra o computador.

**[Jogar agora](https://diogorbg.github.io/Projetos-Html/dotsAndBoxes/dotsAndBoxes.html)**

![Jogo do Pontinho no tabuleiro de quadrados 5 × 5, no meio da partida](dotsAndBoxes.png)

## Como jogar

Na sua vez, risque uma linha entre dois pontos. Quem risca a última linha de uma figura fica com ela, marca um ponto e **joga de novo**. A partida acaba quando não há mais linhas para riscar, e vence quem tiver mais figuras.

Há três jeitos de riscar:

- **Arrastar** de um ponto até o outro.
- **Tocar** em um ponto e depois no outro.
- **Tocar dentro da figura**, quando só falta uma linha para fechá-la.

Em telas de toque, o painel do jogador 2 fica de cabeça para baixo: deixe o celular na mesa, entre os dois.

## Modos de jogo

O botão que mostra o tamanho do tabuleiro (na imagem, **5 × 5**) abre as opções. Cada combinação guarda a própria partida no navegador, então dá para trocar de tabuleiro e voltar depois.

### Tabuleiro

| Tabuleiro | Como funciona |
| --- | --- |
| **Quadrados** | O tradicional. As linhas ligam pontos vizinhos. |
| **Triângulos** | Também só liga vizinhos, em um tabuleiro com formato de ampulheta, igual para os dois lados da mesa. |
| **Triângulos livres** | Liga quaisquer dois pontos, desde que não haja outro ponto ou linha no caminho. O triângulo só vale se não tiver nenhum ponto dentro. |

O tamanho vai de 3 a 8.

### Já riscado

No começo da partida, quase toda jogada é segura, e a disputa demora a esquentar. Para ir direto ao que interessa, o tabuleiro pode vir com linhas sorteadas, que não são de ninguém:

| Nível | Como começa |
| --- | --- |
| **Nada** | Tabuleiro vazio |
| **Metade** | Pula metade do começo da partida |
| **Desafio** | Restam poucas jogadas seguras antes de alguém ter que entregar a primeira figura |

### Contra o computador

Com esta opção ligada, o computador joga no lugar do jogador 2. Ele joga só no que vê na hora, sem pensar adiante:

1. Fecha todas as figuras que puder.
2. Depois, risca uma linha que não deixe nenhuma figura para o adversário, se houver.
3. Se não houver, entrega a sequência menor.

Ele nunca abre mão de figuras nem conta as jogadas seguras que restam para ficar com a vantagem no fim da partida. Essa chance fica com o jogador. **Desfazer** volta até a última jogada do jogador, com as do computador que vieram depois dela.

A opção fica guardada no navegador e não vale com dois celulares.

### Marcar em sequência

Com esta opção ligada, quem fecha uma figura fecha também, na mesma jogada, as vizinhas em que só falta uma linha, depois as vizinhas dessas, e assim por diante, em todas as direções. No fim da sequência, o jogador continua na vez. **Desfazer** volta a sequência inteira.

Ela começa desligada e vale para todos os tabuleiros. Com dois celulares, é uma regra da sala, igual para os dois: começa como estava no celular que criou a sala, e qualquer um pode mudá-la nas opções, sem perder a partida. Ao sair da sala, cada celular volta para a sua própria escolha.

## Como o código funciona

É HTML, CSS e JavaScript puros, sem dependências nem instalação: basta abrir o `dotsAndBoxes.html` no navegador, com os outros dois arquivos `.js` na mesma pasta.

| Arquivo | O que tem |
| --- | --- |
| [dotsAndBoxes.html](dotsAndBoxes.html) | O jogo: regras, tabuleiro, toques e visual |
| [doisCelulares.js](doisCelulares.js) | A sala e a conexão entre dois celulares |
| [qrCode.js](qrCode.js) | Gerador de QR code, independente do jogo |
| [servidor/](servidor/) | O servidor que apresenta um celular ao outro |

Os scripts são comuns, e não módulos, porque o navegador não carrega módulos em uma página aberta direto do disco.

### Tabuleiro

Cada forma tem uma função (`criarQuadrados`, `criarAmpulheta` e `criarLivre`) que informa só duas coisas:

- **Pontos:** a posição `[x, y]` de cada um.
- **Figuras:** as que valem ponto, cada uma como a lista dos pontos do seu contorno.

A partir disso, `criarGeometria` descobre as arestas, que são os lados das figuras, e quais figuras cada uma ajuda a fechar. As regras usam apenas essas listas. Por isso, são as mesmas em todos os tabuleiros, e criar um novo não mexe no resto.

Nos triângulos livres, é preciso achar todos os triângulos sem nenhum outro ponto, nem dentro nem nos lados. O **teorema de Pick** resolve isso com uma conta só: em uma grade quadrada, eles são exatamente os que têm a área de meio quadrado. Nesse tabuleiro as linhas também podem se cruzar, então riscar uma bloqueia as que passariam por cima dela.

### Partida

A partida é só uma lista das arestas riscadas, em ordem, mais as que já vieram riscadas e quem começou. O resto (placar, dono de cada figura e de quem é a vez) é recalculado por `calcular` a cada jogada. Isso simplifica várias coisas:

- **Desfazer** é tirar a última aresta da lista, com as automáticas que vieram dela.
- **Salvar** é guardar a lista no `localStorage`.
- **Jogar em dois celulares** é enviar a lista para o outro.

As arestas que o jogo risca sozinho, em `marcarEmSequencia`, entram na mesma lista. Uma segunda lista, `automaticas`, diz quais são elas, para o **Desfazer** saber onde a jogada começou.

Toda jogada segue o mesmo caminho: `jogar` põe a aresta na lista, `registrar` avisa o outro celular, se houver, e `atualizar` recalcula, salva e chama `desenhar`.

### Computador

`escolherJogada` olha cada linha livre e conta, com `pontosAoRiscar`, quantas figuras dá para fechar em seguida, sem passar a vez. Se há figura pronta, escolhe entre as linhas que fecham a que rende mais; senão, a que rende menos ao adversário, de preferência zero. Empates são sorteados. A contagem usa `fecharEmSequencia`, a mesma conta de **Marcar em sequência**.

Depois de cada `atualizar`, `chamarComputador` agenda a jogada dele. A espera é refeita a cada mudança, então desfazer ou trocar de partida nunca deixa uma jogada atrasada. Com uma janela aberta ou o **Confirmar?** na tela, ele espera.

### Toques

O tabuleiro é um SVG, e os gestos usam Pointer Events, que servem para dedo, caneta e mouse. Entre pontos vizinhos, vale a **direção** do movimento, e não o lugar onde o dedo parou, então ninguém precisa acertar o ponto em cheio. Nos triângulos livres, o risco gruda no ponto mais próximo do dedo.

Pelo teclado, as setas andam entre os pontos, e Enter ou Espaço os seleciona.

### Linhas já riscadas

`sortearIniciais` risca linhas ao acaso, sem nunca deixar uma figura a uma linha de ser fechada, até não caber mais nenhuma. Depois, apaga algumas, que são as últimas jogadas seguras. A quantidade apagada varia em uma unidade, para ninguém saber de antemão quem será obrigado a entregar a primeira figura. O nível **Metade** usa só metade das linhas que sobraram.

### O que dá para ajustar

| Onde | O que muda |
| --- | --- |
| `FORMAS` | Tabuleiros disponíveis, com nomes e regras |
| `TAMANHOS` | Tamanhos do tabuleiro |
| `NIVEIS` | Quanto já vem riscado em cada nível |
| `MODO_INICIAL` | Modo de quem abre o jogo pela primeira vez |
| `MOVIMENTO_MINIMO`, `ENCAIXE`, `RAIO_PONTO` e `RAIO_DESTINO` | Sensibilidade dos toques |
| `TEMPO_COMPUTADOR` e `TEMPO_FECHANDO` | Pausa antes de cada jogada do computador |

## Como funciona a conexão de dois celulares

### Para jogar

1. Os dois celulares precisam de internet. Funciona melhor com os dois no **mesmo Wi-Fi**, mas um no Wi-Fi e outro no 4G também costumam se achar.
2. Em um deles, abra as opções, escolha o tabuleiro e toque em **Dois celulares** e em **Criar sala**.
3. No outro, aponte a câmera para o QR code. Também dá para abrir o jogo, tocar em **Dois celulares** e digitar o código de 4 letras ou números.

### O que acontece por trás

Uma página da web não consegue procurar outros aparelhos na rede. Mas, se os dois trocarem seus dados de conexão, o navegador consegue ligar um direto ao outro, por **WebRTC**. O servidor existe só para essa apresentação:

```mermaid
sequenceDiagram
    participant A as Celular 1
    participant S as Servidor
    participant B as Celular 2
    A->>S: Quero criar uma sala
    S-->>A: Código K7P4
    Note over A,B: O celular 2 lê o QR code
    B->>S: Quero entrar na K7P4
    S-->>A: O outro chegou
    S-->>B: O outro chegou
    A->>S: Meus dados de conexão
    S->>B: Dados do celular 1
    B->>S: Meus dados de conexão
    S->>A: Dados do celular 2
    A->>B: Conexão direta
    Note over A,B: Os dois saem do servidor e jogam
```

Depois de ligados, as jogadas vão direto de um celular para o outro, sem passar pelo servidor. Ele guarda só o código da sala e a identificação sorteada de cada jogador, por até 4 horas, e recusa um terceiro aparelho.

Para descobrir os endereços em que pode ser encontrado, cada celular também consulta um servidor STUN público da Cloudflare.

### Como as partidas ficam iguais

A cada mudança, vai a **partida inteira**, que é pequena, com um número de versão. Quem recebe uma versão maior que a sua troca a partida pela que chegou. Se os dois mexerem ao mesmo tempo, as versões empatam, e vale a do celular que criou a sala.

Com isso, não há jogada perdida para recuperar: depois de uma queda, basta os dois trocarem as partidas de novo.

### Quando a conexão cai

- A cada 2 segundos, um celular avisa ao outro que continua ali. Com 7 segundos de silêncio, ele volta ao servidor e refaz a ligação sozinho, na mesma sala e no mesmo lugar.
- Recarregar a página também volta para a partida. Quem fechou a aba encontra o botão **Voltar à sala**.
- Durante o jogo, a tela fica acesa nos navegadores que permitem, porque apagá-la derruba a conexão.

### Limites

- **Internet:** é necessária para os celulares se encontrarem e para voltarem de uma queda. Durante a partida, a conversa é só entre os dois.
- **Rede:** algumas redes, como os Wi-Fis de visitantes e de empresas e algumas operadoras de celular, não deixam um aparelho falar com o outro. Nesse caso, ponham os dois no mesmo Wi-Fi, ou usem o roteador pessoal de um dos celulares.
- **Distância:** o modo foi feito para jogar lado a lado. Não há um servidor que repasse as jogadas quando a ligação direta não é possível, então, de redes diferentes, às vezes a ligação não acontece.

### Usar o seu próprio servidor

O servidor roda no plano gratuito do Cloudflare Workers, e as instruções para publicar estão em [servidor/README.md](servidor/README.md). O endereço fica em `SERVIDOR`, no começo de [doisCelulares.js](doisCelulares.js). Se ele ficar vazio, o botão **Dois celulares** some, e o resto do jogo funciona normalmente, sem internet.
