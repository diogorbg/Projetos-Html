# Comum

Arquivos que mais de um jogo usa.

| Arquivo | O que tem | Quem usa |
| --- | --- | --- |
| [conexao.js](conexao.js) | A sala e as ligações para jogar em vários aparelhos, e a janela da sala | Jogo do Pontinho, Quebra-Cabeça |
| [qrCode.js](qrCode.js) | Gerador de QR code, independente dos jogos | Jogo do Pontinho, Quebra-Cabeça |

## Jogar em vários aparelhos

O `conexao.js` cuida de tudo o que não depende do jogo:
- criar a sala, entrar pelo código ou pelo QR code e voltar depois de recarregar a página;
- ligar os aparelhos por WebRTC, em estrela, com quem criou a sala (o anfitrião) no meio;
- perceber quando uma ligação cai e refazê-la;
- a janela da sala: o código, o QR code, os avisos e os botões.

O jogo decide o que vai pelas ligações: a partida, as jogadas, uma foto. Para isso, ele passa ao `prepararSala()` um objeto com o nome do jogo, o número de vagas e o que fazer a cada acontecimento: um aparelho se ligou, uma mensagem chegou, alguém saiu. A lista completa, com o que cada item faz, está em `JOGO_PADRAO`, no começo do arquivo. Os exemplos são o [doisCelulares.js](../dotsAndBoxes/doisCelulares.js), do Pontinho, com 2 vagas, e o [emGrupo.js](../quebraCabeca/emGrupo.js), do Quebra-Cabeça, com 6.

Para um jogo novo:
1. Copie a janela `janelaSala` de um dos jogos para a página, com os mesmos ids, e crie um botão que chame `abrirJanelaSala()`.
2. Carregue `../comum/qrCode.js` e `../comum/conexao.js` antes do script do jogo, e inclua os dois na lista de arquivos do jogo em [jogos.js](../jogos.js).
3. Chame `prepararSala({ ... })` antes de carregar a partida salva, e `iniciarSala()` depois.
4. Mande mensagens com `enviar(l, mensagem)` ou `enviarATodos(mensagem)`, e receba-as em `aoReceber(l, mensagem)`.

Os scripts são comuns, e não módulos, para funcionarem com a página aberta direto do disco. Por isso eles dividem as variáveis com o jogo, e os nomes do `conexao.js` não podem se repetir no jogo.

O servidor que apresenta os aparelhos uns aos outros está na pasta [servidor](../servidor), na raiz, e o endereço dele fica em `SERVIDOR`, no começo do `conexao.js`.
