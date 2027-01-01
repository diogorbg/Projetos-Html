// Sumô de Bolinhas em dois celulares: a partida em comum. A sala e a ligação entre os aparelhos
// vêm de ../comum/conexao.js; quem cria a sala é o jogador 1, e quem entra, o jogador 2.
//
// A posição é pequena (61 casas), então a cada mudança vai a partida inteira, como no Jogo do
// Pontinho, com um número de versão: quem tem a menor aceita a maior, e num empate vale a do
// jogador 1. Ao se ligarem de novo, os dois mandam a partida que têm, e assim quem ficou para
// trás se atualiza.
//
// A sala guarda a partida que vale (a arrumação, quem começou, a posição e a de antes da última
// jogada, para desfazer), separada da partida do aparelho: ao sair da sala, volta a de antes.
//
// Numa sala, as bolinhas de cada jogador ficam com a cor dele na sala, de ../comum/cores.js, a
// mesma da página inicial e dos outros jogos. O jogador 2 vê a arena girada meia volta, com as
// bolinhas dele embaixo. Na vez do outro, as bolinhas que ele escolhe aparecem escolhidas.
//
// Desfazer e começar outra partida no meio da de agora precisam do "sim" do outro: o pedido e o
// aceite são de ../comum/pedidos.js, e o que fazer quando o outro aceita fica no jogo.
//
// É carregado depois de conexao.js e cores.js e antes do script de sumoBolinhas.html, e divide
// com eles as mesmas variáveis. Por isso, fora das funções, este arquivo não pode usar nada do jogo.

let selecaoDeFora = [];     // as bolinhas que o outro escolheu, na vez dele
let ultimaSelecao = '';     // a última seleção mandada ao outro

// A versão 0 é a da sala em que o segundo jogador ainda não chegou
const emSala = () => sala !== null && sala.versao > 0;
const conectado = () => juntos();

let saiuOAdversario = false; // quem criou a sala espera outro adversário, porque o de antes saiu

// O adversário da partida da sala saiu dela, e o lugar dele (o 1) ficou livre para outra pessoa
const trocouDeAdversario = () => sala?.lugar === 0 && emSala() && (sala.adversario ?? 0) !== saidasDe(1);
// O jogador (1 ou 2) deste celular, na sala
const meuJogador = () => emSala() ? sala.lugar + 1 : null;
const vezDoOutroCelular = () => emSala() && estado.vez !== meuJogador();

// O que conexao.js precisa saber deste jogo
const JOGO_DOIS_CELULARES = {
  nome: 'sumoBolinhas',
  vagas: 2,
  aparelhos: 'celulares',
  novaSala: () => ({ versao: 0 }),
  emPartida: () => emSala(),
  texto: textoDaSala,
  textoSair: () => emSala() || salaTrazida ? 'Sair' : 'Cancelar',
  convidando: () => !emSala(),
  // Se o Sumô já foi jogado nessa sala, a partida está guardada nela
  aoVoltar() {
    if (!emSala()) return;
    $('janelaSala').close();
    usarSala(true);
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
    else if (recebido.tipo === 'selecao') receberSelecao(recebido);
  },
  depoisDeSair(antiga) {
    selecaoDeFora = [];
    esquecerPedidos();
    pintarJogadores();
    if (antiga.versao > 0) abrirPartidaLocal();
  },
  aoDesenhar() {
    pintarJogadores();
    if (estado) desenhar(); // "Reconectando…" no lugar do adversário
  },
};

function celularesLigados() {
  // Quem chegou está no lugar de quem saiu: a partida dele acabou, e começa outra
  if (trocouDeAdversario()) sala.versao = 0;
  if (emSala()) {
    enviarEstado();
  } else if (sala.lugar === 0) {
    // Quem criou a sala começa a partida, na arrumação que está escolhida, e joga primeiro
    sala.adversario = saidasDe(1);
    saiuOAdversario = false;
    esquecerPedidos();
    comecarNaSala(modo.arrumacao, 1);
    $('janelaSala').close();
  }
}

// ---------------------------------------------------------------- A partida que vale
// "queda" diz onde a bolinha derrubada sumiu, para o outro ver ela cair; "nova", que a partida
// recomeçou, e as bolinhas aparecem no lugar sem deslizar
function enviarEstado(extra = {}) {
  ultimaSelecao = ''; // a seleção vai de novo, para o outro, que acaba de receber a partida
  if (!conectado() || !emSala()) return;
  const { versao, arrumacao, comeca, estado: e, anterior } = sala;
  enviarATodos({ tipo: 'estado', versao, arrumacao, comeca, estado: e, anterior, ...extra });
}

// Uma mudança do outro vale se a versão for maior; num empate, vale a do jogador 1
function vale(versao) {
  return Number.isInteger(versao) && (versao > sala.versao || versao === sala.versao && sala.lugar !== 0);
}

function estadoValido(e) {
  if (!e || typeof e !== 'object' || ![1, 2].includes(e.vez)) return false;
  const { tab, ids, derrubadas } = e;
  if (!Array.isArray(tab) || !Array.isArray(ids) || tab.length !== CASAS.length || ids.length !== CASAS.length) return false;
  if (!Array.isArray(derrubadas) || derrubadas.length !== 3 ||
    !derrubadas.every(n => Number.isInteger(n) && n >= 0 && n <= VITORIA)) return false;
  const vistos = new Set();
  return tab.every((v, casa) => {
    const id = ids[casa];
    if (v === 0) return id === 0;
    if (![1, 2].includes(v) || !Number.isInteger(id) || id < 1 || id > TOTAL_BOLAS || dono(id) !== v || vistos.has(id)) return false;
    vistos.add(id);
    return true;
  });
}

const arrumacaoValida = a => MODOS.some(m => m.arrumacao === a);

// Guarda na sala a partida de agora, que passa a ser a que vale
function guardarNaSala(anterior) {
  sala.estado = clonar(estado);
  sala.anterior = anterior ? clonar(anterior) : null;
  sala.versao++;
  guardarSala();
}

// Põe na tela a partida da sala. "recomeca": as bolinhas aparecem no lugar, sem deslizar
function usarSala(recomeca, queda = null) {
  if (!emSala() || !arrumacaoValida(sala.arrumacao) || !estadoValido(sala.estado)) return;
  clearTimeout(pensando);
  pensando = null;
  const novoModo = modoDaArrumacao(sala.arrumacao);
  if (novoModo !== modo || !estado) recomeca = true;
  modo = novoModo;
  estado = clonar(sala.estado);
  historico = [];
  selecao = [];
  selecaoDeFora = [];
  dica = null;
  destaque = -1;
  toque = null;
  limparAviso();
  pintarJogadores();
  virarArena(sala.lugar === 1);
  desenharSeletor();
  if (recomeca) {
    prepararTela();
    return;
  }
  if (queda && Number.isInteger(queda.id) && Number.isFinite(queda.x) && Number.isFinite(queda.y)) {
    ondeCaiu[queda.id] = { x: queda.x, y: queda.y };
  }
  atualizar();
}

function receberEstado(recebido) {
  const chegando = !emSala();
  const { versao, arrumacao, comeca, estado: e, anterior } = recebido;
  if (!chegando && !vale(versao) || !Number.isInteger(versao) || versao < 1 || !arrumacaoValida(arrumacao) ||
    !estadoValido(e) || anterior != null && !estadoValido(anterior)) return;
  Object.assign(sala, { versao, arrumacao, comeca: comeca === 2 ? 2 : 1, estado: e, anterior: anterior ?? null });
  guardarSala();
  usarSala(chegando || recebido.nova === true, recebido.queda);
  if (chegando) $('janelaSala').close();
}

// ---------------------------------------------------------------- Jogadas
// O jogo chama depois de jogar, com a partida de antes da jogada
function jogadaNaSala(antes, queda) {
  guardarNaSala(antes);
  enviarEstado(queda ? { queda } : {});
}

// Cada um só desfaz a própria jogada, e só antes de o outro jogar. O outro precisa aceitar
// (pedidos.js): quando ele aceita, o jogo chama desfazerNaSala()
const podeDesfazerNaSala = () => sala.anterior?.vez === meuJogador();

function desfazerNaSala() {
  if (!podeDesfazerNaSala()) return;
  estado = clonar(sala.anterior);
  guardarNaSala(null);
  enviarEstado();
}

function comecarNaSala(arrumacao, comeca) {
  sala.arrumacao = arrumacao;
  sala.comeca = comeca;
  estado = novoEstado(arrumacao, comeca);
  guardarNaSala(null);
  usarSala(true);
  enviarEstado({ nova: true });
}

// Na partida seguinte, começa quem não começou esta (se ela chegou a ter alguma jogada)
function novaPartidaNaSala(arrumacao) {
  const comeca = sala.comeca === 2 ? 2 : 1;
  comecarNaSala(arrumacao, vencedor() || emAndamento() ? 3 - comeca : comeca);
}

// ---------------------------------------------------------------- Seleção
// Na sua vez, as bolinhas que você escolhe aparecem escolhidas no outro celular
function mandarSelecao() {
  if (!emSala() || !conectado() || vezDoOutroCelular() || vencedor()) return;
  const texto = selecao.join(',');
  if (texto === ultimaSelecao) return;
  ultimaSelecao = texto;
  enviarATodos({ tipo: 'selecao', versao: sala.versao, casas: selecao });
}

function receberSelecao(m) {
  if (!emSala() || m.versao !== sala.versao || !vezDoOutroCelular() || !Array.isArray(m.casas) || m.casas.length > 3) return;
  if (!m.casas.every(c => Number.isInteger(c) && c >= 0 && c < CASAS.length && estado.tab[c] === estado.vez)) return;
  selecaoDeFora = m.casas.slice();
  desenhar();
}

// ---------------------------------------------------------------- Cores
// Na sala, o jogador 1 é quem a criou (lugar 0), e o 2, quem entrou depois (lugar 1). Fora
// dela, voltam o verde e o laranja de sempre, do CSS
function pintarJogadores() {
  const raiz = document.documentElement.style;
  for (const j of [1, 2]) {
    const cor = emSala() ? corDe(j - 1) : null;
    for (const [sufixo, mistura] of [['-claro', ['#ffffff', 0.6]], ['', null], ['-escuro', ['#000000', 0.45]]]) {
      const nomeVar = `--j${j}${sufixo}`;
      if (cor) raiz.setProperty(nomeVar, mistura ? misturar(cor, ...mistura) : cor);
      else raiz.removeProperty(nomeVar);
    }
  }
}

// A cor "a" com uma parte "p" (de 0 a 1) da cor "b"
function misturar(a, b, p) {
  const canais = cor => [1, 3, 5].map(i => parseInt(cor.slice(i, i + 2), 16));
  const [ca, cb] = [canais(a), canais(b)];
  return '#' + ca.map((v, i) => Math.round(v + (cb[i] - v) * p).toString(16).padStart(2, '0')).join('');
}

// ---------------------------------------------------------------- Janela
// A partida da sala acabou porque o adversário saiu: volta a deste celular, como ao sair da
// sala, e a janela mostra o convite de novo
function esperarOutroAdversario() {
  sala.versao = 0;
  saiuOAdversario = true;
  selecaoDeFora = [];
  esquecerPedidos();
  guardarSala();
  pintarJogadores();
  abrirPartidaLocal();
  abrirJanelaSala();
}

function textoDaSala() {
  if (conectado()) return 'Os dois celulares estão ligados.';
  const aviso = textoDaConexao();
  if (aviso) return aviso;
  if (emSala()) return 'Esperando o outro celular voltar…';
  if (sala.lugar !== 0) return 'Esperando o outro celular…';
  return (saiuOAdversario ? 'O adversário saiu da sala. ' : '') +
    (temLink() ? 'Aponte a câmera do outro celular para o QR code, ou abra o Sumô de Bolinhas nele, toque no ícone de jogar junto e digite o código.'
      : 'No outro celular, abra o Sumô de Bolinhas, toque no ícone de jogar junto e digite este código.') +
    ' A partida é na arrumação escolhida aqui, e quem cria a sala começa. Funciona melhor no mesmo Wi-Fi.';
}

// O jogo chama uma vez, antes de carregar a partida: se a página foi recarregada com a sala
// aberta, devolve true e a partida da sala já está na tela
function prepararDoisCelulares() {
  prepararBotaoSala();
  prepararCores(pintarJogadores);
  prepararSala(JOGO_DOIS_CELULARES);
  pintarJogadores();
  // O adversário saiu enquanto este celular estava em outro jogo (ou antes de recarregar)
  if (trocouDeAdversario()) {
    sala.versao = 0;
    saiuOAdversario = true;
  }
  if (!emSala()) return false;
  usarSala(true);
  return emSala() && !!estado;
}
