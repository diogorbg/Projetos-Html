// Jogo do Pontinho em dois celulares: a partida em comum. A sala e a ligação entre os aparelhos
// vêm de ../comum/conexao.js; quem cria a sala é o jogador 1, e quem entra, o jogador 2.
//
// A cada mudança, vai a partida inteira, que é pequena, com um número de versão: quem tem a
// menor aceita a maior. Assim, voltar de uma queda é só trocar as partidas de novo.
//
// É carregado depois de conexao.js e antes do script de dotsAndBoxes.html, e divide com eles as
// mesmas variáveis. O jogo chama daqui prepararDoisCelulares(), emSala(), conectado(),
// enviarEstado() e comecarNaSala(), e de conexao.js guardarSala(), e lê "sala". Por isso, fora das
// funções, este arquivo não pode usar nada do jogo.
//
// Numa sala, cada jogador fica com a cor que tem na sala, de ../comum/cores.js (carregado entre
// conexao.js e este arquivo), a mesma da página inicial e dos outros jogos.
//
// Desfazer e começar outra partida no meio da de agora precisam do "sim" do outro: o pedido e o
// aceite são de ../comum/pedidos.js, e o que fazer quando o outro aceita fica no jogo.

// A versão 0 é a da sala em que o segundo jogador ainda não chegou
const emSala = () => sala !== null && sala.versao > 0;
const conectado = () => juntos();

let saiuOAdversario = false; // quem criou a sala espera outro adversário, porque o de antes saiu

// O adversário da partida da sala saiu dela, e o lugar dele (o 1) ficou livre para outra pessoa
const trocouDeAdversario = () => sala?.lugar === 0 && emSala() && (sala.adversario ?? 0) !== saidasDe(1);

// O que conexao.js precisa saber deste jogo
const JOGO_DOIS_CELULARES = {
  nome: 'dotsAndBoxes',
  vagas: 2,
  aparelhos: 'celulares',
  novaSala: anfitriao => anfitriao ? { versao: 0, modo: modo.id } : { versao: 0 },
  emPartida: () => emSala(),
  texto: textoDaSala,
  textoSair: () => emSala() || salaTrazida ? 'Sair' : 'Cancelar',
  convidando: () => !emSala(),
  // Se o Pontinho já foi jogado nessa sala, a partida está guardada nela
  aoVoltar() {
    if (!emSala()) return;
    $('janelaSala').close();
    usarPartida(sala);
  },
  aoGuardar() {
    Object.assign(sala, { modo: modo.id, automatico, comeca, iniciais, jogadas, automaticas });
  },
  aoEntrar: coresAoEntrar,
  aoLigar(l) {
    coresAoLigar(l);
    celularesLigados();
    pedidosAoLigar(l);
  },
  // Sem quem criou a sala, ela acaba. Sem o adversário, quem a criou continua nela, esperando outro
  aoTchau() {
    if (sala.lugar !== 0) sairDaSala('O adversário saiu da sala.');
    else if (trocouDeAdversario()) esperarOutroAdversario();
  },
  aoReceber(l, recebido) {
    if (coresAoReceber(l, recebido) || pedidosAoReceber(recebido)) return;
    if (recebido.tipo === 'estado') receberEstado(recebido);
  },
  depoisDeSair(antiga) {
    esquecerPedidos();
    if (antiga.versao === 0) return;
    automatico = automaticoSalvo();
    mudarModo(modoSalvo());
  },
  aoDesenhar() {
    pintarJogadores();
    desenhar(); // "Reconectando…" no lugar do adversário
  },
};

// Na sala, o jogador 1 é quem a criou (lugar 0), e o 2, quem entrou depois (lugar 1). Fora
// dela, voltam as cores de sempre, do CSS
function pintarJogadores() {
  for (const j of [0, 1]) {
    if (sala) document.documentElement.style.setProperty(`--cor-j${j + 1}`, corDe(j));
    else document.documentElement.style.removeProperty(`--cor-j${j + 1}`);
  }
}

function celularesLigados() {
  // Quem chegou está no lugar de quem saiu: a partida dele acabou, e começa outra
  if (trocouDeAdversario()) sala.versao = 0;
  if (emSala()) {
    enviarEstado();
  } else if (sala.lugar === 0) {
    sala.versao = 1;
    sala.adversario = saidasDe(1);
    saiuOAdversario = false;
    esquecerPedidos();
    comecarNaSala(modoPorId(sala.modo), 0);
    $('janelaSala').close();
  }
}

function enviarEstado() {
  if (!conectado() || !emSala()) return;
  const { versao } = sala;
  enviarATodos({ tipo: 'estado', versao, modo: modo.id, automatico, comeca, iniciais, jogadas, automaticas });
}

// Se os dois mexeram ao mesmo tempo, as versões empatam, e vale a do jogador 1
function receberEstado(recebido) {
  if (!Number.isInteger(recebido.versao)) return;
  if (recebido.versao < sala.versao || recebido.versao === sala.versao && sala.lugar === 0) return;
  const novo = modoPorId(recebido.modo);
  if (!novo || !linhasValidas(novo === modo ? geo : criarGeometria(novo), recebido)) return;
  const chegando = !emSala();
  sala.versao = recebido.versao;
  usarPartida(recebido);
  if (chegando) $('janelaSala').close();
}

function usarPartida(nova) {
  const novo = modoPorId(nova.modo);
  if (novo !== modo) mostrarModo(novo);
  interromper();
  ({ automatico = false, comeca, iniciais, jogadas, automaticas = [] } = nova);
  atualizar();
}

function comecarNaSala(novo, quemComeca) {
  mostrarModo(novo);
  comeca = quemComeca;
  limparTabuleiro();
  registrar();
}

// A partida da sala acabou porque o adversário saiu: volta a deste celular, como ao sair da
// sala, e a janela mostra o convite de novo
function esperarOutroAdversario() {
  sala.versao = 0;
  saiuOAdversario = true;
  esquecerPedidos();
  automatico = automaticoSalvo();
  mudarModo(modoSalvo());
  guardarSala();
  abrirJanelaSala();
}

function textoDaSala() {
  if (conectado()) return 'Os dois celulares estão ligados.';
  const aviso = textoDaConexao();
  if (aviso) return aviso;
  if (emSala()) return 'Esperando o outro celular voltar…';
  if (sala.lugar !== 0) return 'Esperando o outro celular…';
  return (saiuOAdversario ? 'O adversário saiu da sala. ' : '') +
    (temLink() ? 'Aponte a câmera do outro celular para o QR code, ou abra o Jogo do Pontinho nele, toque no ícone de jogar junto e digite o código.'
      : 'No outro celular, abra o Jogo do Pontinho, toque no ícone de jogar junto e digite este código.') +
    ' A partida é no tabuleiro escolhido aqui. Funciona melhor no mesmo Wi-Fi.';
}

// O jogo chama uma vez, depois de montar o tabuleiro
function prepararDoisCelulares() {
  prepararBotaoSala();
  prepararCores(pintarJogadores);
  prepararSala(JOGO_DOIS_CELULARES);
  // O adversário saiu enquanto este celular estava em outro jogo (ou antes de recarregar)
  if (trocouDeAdversario()) {
    sala.versao = 0;
    saiuOAdversario = true;
  }
  // A aba está numa sala em que o Pontinho já foi jogado: a página foi recarregada, ou voltou de outro jogo
  if (emSala()) usarPartida(sala);
  iniciarSala();
}
