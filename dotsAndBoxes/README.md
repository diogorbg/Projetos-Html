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

É HTML, CSS e JavaScript puros, sem dependências nem instalação: basta abrir o `dotsAndBoxes.html` no navegador, com o `doisCelulares.js` na mesma pasta e a pasta [comum](../comum/) ao lado.

| Arquivo | O que tem |
| --- | --- |
| [dotsAndBoxes.html](dotsAndBoxes.html) | O jogo: regras, tabuleiro, toques e visual |
| [doisCelulares.js](doisCelulares.js) | A partida em comum nos dois celulares |
| [../comum/conexao.js](../comum/conexao.js) | A sala e a ligação entre os aparelhos, que o Quebra-Cabeça também usa |
| [../comum/cores.js](../comum/cores.js) e [sala.css](../comum/sala.css) | A cor de cada um na sala, que pinta os jogadores com dois celulares, e o botão "Jogar junto" da barra |
| [../comum/pedidos.js](../comum/pedidos.js) | O pedido ao outro celular para desfazer ou começar outra partida, e o aceite |
| [../comum/qrCode.js](../comum/qrCode.js) | Gerador de QR code, independente dos jogos |
| [../servidor/](../servidor/) | O servidor que apresenta um celular ao outro, comum a todos os jogos |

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
| `SERVIDOR` (em [conexao.js](../comum/conexao.js)) | O endereço do servidor de salas, para todos os jogos; vazio esconde o botão **Jogar junto** |

## Como funciona a conexão de dois celulares

### Para jogar

1. Os dois celulares precisam de internet. Funciona melhor com os dois no **mesmo Wi-Fi**, mas um no Wi-Fi e outro no 4G também costumam se achar.
2. Em um deles, escolha o tabuleiro e toque no ícone de jogar junto (duas pessoas), no alto da tela, e em **Criar sala**. A partida é no tabuleiro que está na tela.
3. No outro, aponte a câmera para o QR code. Também dá para abrir o jogo, tocar no mesmo ícone e digitar o código de 4 letras ou números.

Com o jogo aberto direto do arquivo, no computador, o QR code não aparece, porque o endereço não abriria no outro aparelho. Nesse caso, entre pelo código.

Na sala, cada jogador fica com a cor que tem nela, a mesma da página inicial e dos outros jogos: quem criou a sala é o jogador 1.

Cada um só desfaz a própria jogada. No meio de uma partida, **Desfazer**, **Nova partida** e trocar de tabuleiro precisa do "sim" do outro: quem toca no botão pede, o botão dele fica com um contorno amarelo tracejado ("Esperando…"), e o mesmo botão fica **amarelo** no celular do outro, que toca nele para aceitar. Para recusar, basta jogar: qualquer jogada desfaz o pedido. Tocar de novo no botão cancela o pedido. Com a partida terminada, a próxima começa sem pedir.
 Quem sai da sala avisa o outro, e volta para a partida e as cores que tinha antes. Se quem saiu foi quem criou a sala, ela acaba, e o outro também volta para a sua partida. Se foi o outro, quem criou a sala continua nela: volta para a sua partida, e a janela mostra o código de novo, esperando outro adversário.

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
    Note over A,B: O celular 2 sai do servidor, e os dois jogam
```

Depois de ligados, as jogadas vão direto de um celular para o outro, sem passar pelo servidor. O celular que criou a sala continua falando com o servidor, para o outro poder voltar depois de uma queda. O servidor guarda só o código da sala e a identificação sorteada de cada jogador, por até 4 horas, e o lugar de quem sai fica livre para outra pessoa.

A sala e a ligação ficam em [conexao.js](../comum/conexao.js), que o Quebra-Cabeça também usa; lá a sala tem até 6 vagas, e aqui, 2. O que é só do Pontinho, a troca da partida, fica em [doisCelulares.js](doisCelulares.js).

Para descobrir os endereços em que pode ser encontrado, cada celular também consulta um servidor STUN público da Cloudflare.

### Como as partidas ficam iguais

A cada mudança, vai a **partida inteira**, que é pequena, com um número de versão. Quem recebe uma versão maior que a sua troca a partida pela que chegou. Se os dois mexerem ao mesmo tempo, as versões empatam, e vale a do celular que criou a sala.

Com isso, não há jogada perdida para recuperar: depois de uma queda, basta os dois trocarem as partidas de novo.

### Quando a conexão cai

- A cada 2 segundos, um celular avisa ao outro que continua ali. Com 7 segundos de silêncio, o celular 2 volta ao servidor e refaz a ligação sozinho, na mesma sala e no mesmo lugar; o celular 1 espera por ele lá.
- Recarregar a página também volta para a partida. Quem fechou a aba encontra o botão **Voltar à sala**.
- Durante o jogo, a tela fica acesa nos navegadores que permitem, porque apagá-la derruba a conexão.

### Segurança

- **Códigos errados:** para ninguém achar a sala dos outros tentando códigos, cada endereço de internet pode errar 10 códigos a cada 10 minutos. Passado isso, o jogo avisa "Muitas tentativas" e pede para esperar. Quem já está na sala continua podendo voltar.
- **O que o outro celular vê:** o endereço de internet do seu aparelho, como em qualquer ligação direta. O endereço da rede da sua casa fica escondido pelo navegador. A conversa com o servidor e a ligação entre os celulares são criptografadas.

### Limites

- **Internet:** é necessária para os celulares se encontrarem e para voltarem de uma queda. Durante a partida, a conversa é só entre os dois.
- **Rede:** cada um pode estar numa rede, até longe, mas algumas redes, como os Wi-Fis de visitantes e de empresas e algumas operadoras de celular, não deixam um aparelho falar direto com o outro. Não há um servidor que repasse as jogadas nesse caso, então ponham os dois no mesmo Wi-Fi, ou usem o roteador pessoal de um dos celulares.

### Usar o seu próprio servidor

O servidor roda no plano gratuito do Cloudflare Workers, e as instruções para publicar estão em [servidor/README.md](../servidor/README.md), na raiz do projeto. O endereço fica em `SERVIDOR`, no começo de [conexao.js](../comum/conexao.js), e vale para todos os jogos. Se ele ficar vazio, o botão **Jogar junto** some, e o resto do jogo funciona normalmente, sem internet.
