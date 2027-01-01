# Comum

Arquivos que mais de um jogo usa.

| Arquivo | O que tem | Quem usa |
| --- | --- | --- |
| [conexao.js](conexao.js) | A sala e as ligações para jogar em vários aparelhos, e a janela da sala | Play, Jogo do Pontinho, Quebra-Cabeça, Sinuca, Futebol de Botão, Sumô de Bolinhas |
| [cores.js](cores.js) | A cor de cada um numa sala, a fileira de cores da janela, a lista de quem está na sala e o botão "Jogar junto" da barra | Play, Jogo do Pontinho, Quebra-Cabeça, Sinuca, Futebol de Botão, Sumô de Bolinhas |
| [pedidos.js](pedidos.js) | Nos jogos de dois, o pedido ao outro para desfazer ou começar outra partida, e o aceite | Jogo do Pontinho, Sinuca, Futebol de Botão, Sumô de Bolinhas |
| [sala.css](sala.css) | O estilo do botão "Jogar junto", das bolinhas de cor de cada um e dos botões de pedido | Play, Jogo do Pontinho, Quebra-Cabeça, Sinuca, Futebol de Botão, Sumô de Bolinhas |
| [qrCode.js](qrCode.js) | Gerador de QR code, independente dos jogos: `criarQr(texto)` devolve a matriz de quadradinhos | Play (janelas de compartilhar e da sala), Jogo do Pontinho, Quebra-Cabeça, Sinuca, Futebol de Botão, Sumô de Bolinhas |

Os scripts são comuns, e não módulos, para funcionarem com a página aberta direto do disco. Por isso eles dividem as variáveis com o jogo (veja [Nomes reservados](#nomes-reservados)).

## Jogar em vários aparelhos

O `conexao.js` cuida de tudo o que não depende do jogo:
- criar a sala, entrar pelo código ou pelo QR code e voltar depois de recarregar a página ou de fechar a aba;
- levar a sala de um jogo para outro: ela é a mesma para todos os jogos (veja [Uma sala para todos os jogos](#uma-sala-para-todos-os-jogos));
- ligar os aparelhos por WebRTC, em estrela, com quem criou a sala (o anfitrião) no meio;
- perceber quando uma ligação cai e refazê-la;
- manter a tela acesa enquanto há aparelhos ligados;
- a janela da sala: o código, o QR code, os avisos e os botões.

O jogo decide o que vai pelas ligações: a partida, as jogadas, uma foto. Os exemplos são o [doisCelulares.js](../dotsAndBoxes/doisCelulares.js), do Pontinho, com 2 vagas, o [doisCelulares.js](../sinuca/doisCelulares.js), da Sinuca, o [doisCelulares.js](../futebolBotao/doisCelulares.js), do Futebol de Botão, e o [doisCelulares.js](../sumoBolinhas/doisCelulares.js), do Sumô de Bolinhas, também com 2, e o [emGrupo.js](../quebraCabeca/emGrupo.js), do Quebra-Cabeça, com 6.

O servidor que apresenta os aparelhos uns aos outros está na pasta [servidor](../servidor), na raiz, e o endereço dele fica em `SERVIDOR`, no começo do `conexao.js`. Vazio, o botão "Jogar junto" fica escondido.

### Uma sala para todos os jogos

Quem está numa sala e abre outro jogo na mesma aba entra nela sozinho, sem tocar no ícone de jogar junto nem digitar o código. Quem deixou a aba fechada vê o botão **Voltar à sala** em qualquer jogo.

- **O que fica guardado:** a sala de todos os jogos (código, segredo, lugar, as saídas e as cores de cada um) fica em `play.sala`, na sessionStorage e na localStorage. Cada jogo guarda à parte, em `<nome>.sala`, o que é só dele, como a partida; isso só vale enquanto o segredo for o da sala de agora. Assim, ao voltar a um jogo que já foi jogado na sala, a partida dele continua.
- **Quem se liga a quem:** o servidor apresenta os aparelhos da sala sem saber em que jogo estão. Ao se ligarem, cada um conta ao outro em que jogo está (mensagem `jogo`). No mesmo jogo, a ligação vale; em jogos diferentes, ela fica parada, e quem não é o anfitrião continua falando com o servidor, para os dois serem apresentados de novo quando o outro abrir este jogo. A janela avisa que o outro está em outro jogo.
- **Vagas:** a sala é criada com 6 vagas (`VAGAS_SALA`), para caber em qualquer jogo. As `vagas` do jogo dizem quantos lugares dele jogam aquele jogo: no Pontinho, na Sinuca, no Futebol de Botão e no Sumô de Bolinhas, só o anfitrião e o lugar 1. Quem tem um lugar além disso continua na sala, para os outros jogos, e a janela explica por que não joga aquele.
- **A janela:** ao abrir um jogo já numa sala, se este aparelho ainda não joga a partida da sala nele, a janela da sala abre sozinha, mostrando que espera os outros. Fechá-la não tira ninguém da sala: só fechar a janela de uma sala criada ou em que se entrou naquela página, antes de a partida começar, é desistir dela.
- **Sair:** **Sair** (ou **Encerrar**, para quem criou a sala), em qualquer jogo, sai da sala de todos os jogos, e o tchau vai também a quem está em outro jogo. Sem o anfitrião, a sala acaba. Quando sai outra pessoa, o anfitrião pede ao servidor que libere o lugar dela (mensagem `liberar`; quem ainda fala com o servidor manda `sair` sozinho), e o próximo a entrar fica com ele. `sala.saidas` conta quantas vezes cada lugar ficou livre, e `saidasDe(lugar)` diz a um jogo se quem está num lugar agora é outra pessoa. Nos jogos de dois, quem criou a sala continua nela quando o adversário sai: a partida da sala acaba, volta a do aparelho, e a janela convida outro adversário. Se o adversário saiu enquanto o anfitrião estava em outro jogo, a partida antiga acaba quando ele volta ao jogo. Quando a sala foi aberta em outra aba, a aba antiga sai sem tchau, porque o lugar continua dela na outra aba.
- **Página inicial:** o Play tem o mesmo botão **Jogar junto** dos jogos, que cria a sala, entra nela e escolhe a cor. Para o `conexao.js`, a página inicial é um jogo a mais, de nome `inicio` e 6 vagas, em que fechar a janela nunca tira da sala. Numa sala, um aviso acima dos jogos diz em que sala a aba está e quais jogos dá para jogar junto (os que têm `../comum/conexao.js` nos arquivos, em [jogos.js](../jogos.js)), e esses jogos sobem para o topo da lista, na mesma ordem entre si (dentro ou fora de uma sala, eles têm o ícone de jogar junto ao lado do nome, com a cor deste aparelho numa sala); ao sair da sala, a lista volta à ordem de sempre. Quando alguém da sala está num jogo, um aviso embaixo da tela mostra o jogo, quem espera nele e o botão **Ir**, que abre o jogo já na sala. Ele vem de `emOutrosJogos()`, do `conexao.js`: o anfitrião conhece o jogo de todos, e os outros, só o do anfitrião.

### O botão "Jogar junto"

Todas as páginas que jogam em vários aparelhos têm o mesmo botão na barra de cima: só o ícone de duas pessoas, sem texto. Fora de uma sala, ele fica com a cor dos outros ícones da barra. Numa sala, o ícone fica com a cor deste aparelho, e ao lado vem uma bolinha para cada um dos outros que ele conhece: cheia para quem está na mesma página, vazada para quem está em outro jogo. O código da sala e as contas ficam no `title` e no `aria-label`.

A página põe `<button id="conectar" hidden></button>` na barra, carrega o [sala.css](sala.css) antes do próprio estilo e chama `prepararBotaoSala(aoTocar)` uma vez (sem `aoTocar`, o toque abre a janela da sala). O `conexao.js` redesenha o botão sempre que a sala muda. Para o botão ficar do tamanho dos outros da barra, a página muda `--tamanho-botao-sala` (40px sem mudar) e, se quiser, `--fundo-botao-sala`.

### Cores

O [cores.js](cores.js) dá a cada um da sala uma cor, sem repetir entre os que estão nela: cada um pede a sua ao anfitrião, que decide. A cor escolhida fica no aparelho, em `play.cor` na localStorage, e vale para todos os jogos; sem escolha, o pedido é o verde. Todos os jogos com sala o carregam depois do `conexao.js` e ligam as cores à sala, como o Quebra-Cabeça faz no [emGrupo.js](../quebraCabeca/emGrupo.js), porque o botão "Jogar junto" mostra as cores. O Jogo do Pontinho, a Sinuca e o Sumô de Bolinhas, nos `doisCelulares.js`, também pintam os jogadores 1 e 2 com as cores dos lugares 0 e 1 (no Sumô, as próprias bolinhas); o Futebol de Botão continua com o Azul e o Vermelho dos times. Só a página inicial e o Quebra-Cabeça têm a fileira de cores:

- `prepararCores(aoMudar)`, uma vez, monta a fileira `#cores` da janela, se a página tiver uma;
- em `aoEntrar`, `coresAoEntrar()`; em `aoLigar(l)`, `coresAoLigar(l)`; em `aoReceber(l, mensagem)`, `coresAoReceber(l, mensagem)`, que diz se a mensagem era das cores;
- em `aoDesenhar`, `desenharPresentes()` põe as bolinhas e os nomes em `#jogadoresSala`, se a página tiver.

Para usar: `corDe(lugar)`, `minhaCor()`, `bolinha(lugar)` e `nomeDe(lugar)`. As cores ficam em `sala.cores`, e o `conexao.js` as guarda também em `play.sala`: são da sala, e não do jogo, e ao abrir outro jogo valem as da última página que as guardou.

### Pedidos

Nos jogos de dois, numa sala, **Desfazer** e **Nova partida** no meio de uma partida (e trocar o tabuleiro, a arrumação, o modo ou a meta, que começa outra) precisam do "sim" do outro. O [pedidos.js](pedidos.js) cuida disso, carregado depois do `cores.js` e antes do `doisCelulares.js`:

- quem toca no botão manda um pedido (mensagem `pedido`); o botão dele ganha a classe `esperando` (contorno amarelo tracejado), e o mesmo botão, no outro celular, a classe `pedido` (amarelo), as duas do [sala.css](sala.css). O `title` explica o que o toque faz;
- tocar no botão amarelo aceita (mensagem `aceito`), e quem pediu faz a ação, do mesmo jeito que faria sem sala: a mudança vai para o outro como qualquer outra;
- o pedido só vale na versão da partida em que foi feito (`sala.versao`). Qualquer jogada acaba com ele, e é assim que se recusa. Tocar de novo no próprio botão cancela. Se os dois pedem a mesma coisa ao mesmo tempo, vale a de quem criou a sala. Sem ligação, o pedido vai quando os dois se acharem de novo;
- com a partida terminada, ou antes da primeira jogada, não há o que perder, e o jogo não pede.

O jogo chama `prepararPedidos(fazer, redesenhar)` uma vez: `fazer(acao, dados)` faz neste celular o que ele pediu, quando o outro aceita, e `redesenhar()` põe os botões em dia. No toque do botão, numa sala, chama `tocarPedido(acao, dados)`: com `dados` (por exemplo, o tabuleiro escolhido), é sempre um pedido novo; sem eles, o toque aceita o pedido do outro ou cancela o deste. Em `aoReceber`, `pedidosAoReceber(mensagem)` diz se a mensagem era dos pedidos; em `aoLigar(l)`, `pedidosAoLigar(l)`; ao sair da sala ou trocar de adversário, `esquecerPedidos()`. Para desenhar: `pedi(acao)`, `pediram(acao)` e `desenharBotaoPedido(botao, acao)`. As ações são `desfazer` e `nova`.

O Quebra-Cabeça não usa: nele, só quem criou a sala começa outro.

### Para um jogo novo

1. Copie a janela `janelaSala` de um dos jogos para a página, com os mesmos ids, e crie um botão que chame `abrirJanelaSala()`. Esconda o botão quando `SERVIDOR` estiver vazio.
2. Carregue `../comum/qrCode.js` e `../comum/conexao.js` antes do script do jogo, e inclua os dois na lista de arquivos do jogo em [jogos.js](../jogos.js), para funcionarem sem internet.
3. Chame `prepararSala({ ... })` antes de carregar a partida salva, e `iniciarSala()` depois. Se a página foi recarregada no meio de uma sala, `sala` já volta preenchida em `prepararSala`, e o jogo pode carregar a partida da sala em vez da dele.
4. Mande mensagens com `enviar(l, mensagem)` ou `enviarATodos(mensagem)`, e receba-as em `aoReceber(l, mensagem)`.

```js
prepararSala({
  nome: 'meuJogo',
  vagas: 4,
  // Quem chega recebe a partida do anfitrião
  aoLigar(l) {
    if (sala.lugar === 0) enviar(l, { tipo: 'partida', partida });
  },
  aoReceber(l, mensagem) {
    if (mensagem.tipo === 'partida') usarPartida(mensagem.partida);
  },
});
carregarPartidaSalva();
iniciarSala();
```

Toda mensagem é um objeto com `tipo`, enviado como JSON. Os tipos `jogo`, `oi`, `tchau` e `jogadores` são do `conexao.js`, `cor` e `cores`, do `cores.js`, e `pedido` e `aceito`, do `pedidos.js`. O canal não aceita mensagens muito grandes em todos os navegadores: acima de uns 16 KB, divida em pedaços, como o Quebra-Cabeça faz com a foto.

### O objeto do jogo

Tudo é opcional, menos `nome`. O que faltar fica como em `JOGO_PADRAO`, no começo do `conexao.js`.

| Item | Para que serve | Sem ele |
| --- | --- | --- |
| `nome` | Diz em que jogo o aparelho está, e o jogo guarda o que é dele na sala como `<nome>.sala`, na sessionStorage e na localStorage | — |
| `vagas` | De 2 a 6, contando o anfitrião: quantos lugares da sala jogam este jogo | 2 |
| `aparelhos` | Como os avisos chamam os aparelhos | "aparelhos" |
| `novaSala(anfitriao)` | O que o jogo quer guardar na sala desde o começo. Vale também para uma sala que veio de outro jogo, em que este ainda não foi jogado | nada |
| `emPartida()` | Se este aparelho já joga a partida da sala. Antes disso, fechar a janela é desistir de entrar | só o anfitrião |
| `texto()` | O aviso da janela. Pode usar `textoDaConexao()`, que diz o que há de errado com a conexão, ou `null` | um texto genérico |
| `textoSair()` | O texto do botão de sair | "Encerrar" ou "Sair" (ao lado do **Ok**, que só fecha a janela) |
| `convidando()` | Se o QR code aparece | só para o anfitrião |
| `aoEntrar()` | O servidor deu o código e o lugar (`sala.codigo`, `sala.lugar`) | nada |
| `aoVoltar()` | Voltou a uma sala guardada, pelo botão **Voltar à sala**. A sala pode ter sido deixada em outro jogo e não ter nada deste | nada |
| `aoGuardar()` | Antes de `guardarSala()`: o jogo pode pôr na sala o que quiser guardar | nada |
| `aoLigar(l)` | Ligou a outro aparelho, pela primeira vez ou de novo | nada |
| `aoPerder(l)` | A ligação caiu, ou o outro saiu. O anfitrião espera; os outros tentam de novo sozinhos | nada |
| `aoTchau(l)` | O outro saiu da sala de propósito; no anfitrião, o lugar dele já foi liberado | sem o anfitrião, a sala acaba |
| `aoReceber(l, mensagem)` | Chegou uma mensagem do jogo | nada |
| `antesDeSair()` | Vai sair da sala, que ainda está aberta | nada |
| `depoisDeSair(antiga)` | Saiu da sala; `antiga` é a sala que acabou | nada |
| `aoDesenhar()` | A sala mudou: o jogo redesenha o que mostra dela, como a lista de jogadores | nada |

### O que o jogo pode usar

- **`sala`:** `null` fora de uma sala. Dentro, tem `codigo`, `lugar` (0 é o anfitrião; `null` até o servidor responder), `presentes` (os lugares ligados agora), `saidas` (quantas vezes cada lugar ficou livre; leia com `saidasDe(lugar)`) e o que o jogo puser nela.
- **`salaTrazida`:** a sala já estava aberta antes desta página (veio de outro jogo, de antes de recarregar ou do **Voltar à sala**), ou alguém já saiu dela. Serve, por exemplo, para o botão dizer "Sair" em vez de "Cancelar".
- **Ligações:** `ligadas()` devolve as ligações abertas com quem está neste jogo, e `juntos()` diz se há alguma. `emOutroJogo(com)` diz se há ligação parada com quem está em outro jogo, e `semVaga()`, se o lugar deste aparelho vai além das vagas do jogo. Em cada ligação `l`, `l.com` é o lugar do outro aparelho. Quem não é o anfitrião só tem ligação com ele.
- **Envio:** `enviar(l, mensagem)` e `enviarATodos(mensagem, exceto)`. O anfitrião repassa aos outros o que precisar; o `conexao.js` não repassa nada sozinho.
- **Sala:** `abrirJanelaSala()`, `sairDaSala(aviso)`, `guardarSala()` e `desenharSala()`.
- **Textos:** `textoDaConexao()` e `temLink()`, que diz se a página tem um endereço que outro aparelho consegue abrir (aberta direto do arquivo, não tem, e o QR code não aparece).

### Nomes reservados

Como os scripts dividem as variáveis, um jogo não pode declarar no nível de cima um nome que já esteja aqui. Se declarar uma função com o mesmo nome, ela substitui a daqui sem aviso; com `const` ou `let`, a página não carrega.

- **conexao.js:** `SERVIDOR`, `INTERVALO_VIGIA`, `SILENCIO_MAXIMO`, `TEMPO_LIGACAO`, `INTERVALO_PING`, `INTERVALO_RENOVAR`, `VAGAS_SALA`, `CHAVE_SALA`, `JOGO_PADRAO`, `jogoDaSala`, `sala`, `conexao`, `semServidor`, `redeBloqueada`, `travaDaTela`, `salaTrazida`, `ligadas`, `juntos`, `temLink`, `emOutroJogo`, `emOutrosJogos`, `saidasDe`, `semVaga`, `recusas`, `chaveDoJogo`, `lerGuardado`, `escreverGuardado`, `lerSala`, `guardarSalaComum`, `guardarSala`, `esquecerSala`, `abrirSalaNova`, `entrarNaSala`, `voltarParaSala`, `seguirLink`, `sairDaSala`, `conectarSala`, `fecharSoquete`, `desligarSala`, `vigiarSala`, `receberDoServidor`, `sinalizar`, `ligarAparelho`, `receberSinal`, `receberJogo`, `saiuDeOutroJogo`, `liberarLugar`, `aparelhoLigou`, `perderLigacao`, `enviar`, `enviarATodos`, `receberDoAparelho`, `atualizarPresentes`, `manterTelaAcesa`, `textoDaConexao`, `textoPadrao`, `desenharSala`, `abrirJanelaSala`, `prepararSala` e `iniciarSala`.
- **cores.js:** `PALETA`, `CORES`, `VERDE`, `CHAVE_COR`, `CHAVE_COR_ANTIGA`, `aoMudarCores`, `daPaleta`, `corEscolhida`, `salvarCor`, `coresDaSala`, `corDe`, `coresDosOutros`, `minhaCor`, `darCor`, `receberCores`, `escolherCor`, `corPedida`, `coresAoEntrar`, `coresAoLigar`, `coresAoReceber`, `prepararCores`, `desenharCores`, `bolinha`, `nomeDe`, `presentesNaSala`, `desenharPresentes`, `ICONE_SALA`, `prepararBotaoSala` e `desenharBotaoSala`. O `sala.css` usa os ids `conectar` e as classes `naSala`, `pessoas`, `pessoa` e `longe`.
- **pedidos.js:** `TITULOS_PEDIDO`, `TITULO_ESPERANDO`, `pedidoFeito`, `pedidoRecebido`, `fazerPedido`, `redesenharPedidos`, `pedidoVale`, `pedi`, `pediram`, `prepararPedidos`, `esquecerPedidos`, `mandarPedido`, `tocarPedido`, `pedidosAoLigar`, `pedidosAoReceber` e `desenharBotaoPedido`. O `sala.css` usa as classes `pedido` e `esperando`.
- **qrCode.js:** `QR_DADOS`, `QR_CORRECAO`, `QR_FORMATO`, `vezes`, `corrigir` e `criarQr`.

### Testar

As instruções para rodar o servidor no computador estão no [README do servidor](../servidor/README.md#testar-no-computador).
