// Futebol de Botão em dois celulares: a partida em comum. A sala e a ligação entre os aparelhos
// vêm de ../comum/conexao.js; quem cria a sala joga com o Azul, e quem entra, com o Vermelho.
//
// A física é determinística: o mesmo peteleco, saindo das mesmas posições, termina igual em
// qualquer navegador. Por isso, a cada jogada, vai só o campo de antes e o peteleco, e o outro
// celular roda a mesma física e vê as peças andarem. Junto vai o campo de depois, que quem jogou
// calcula na hora: ele é o que vale, e corrige o outro se algum dia as contas não baterem.
//
// Cada mudança (partida nova ou jogada) tem um número de versão, como na Sinuca: quem tem a
// menor aceita a maior, e num empate vale a do jogador 1. Ao se ligarem de novo, os dois mandam
// o campo que têm, e assim quem ficou para trás se atualiza.
//
// A sala guarda o campo que vale (partida e peças), separado da partida do aparelho: ao sair da
// sala, volta a partida que estava antes.
//
// Os times continuam Azul e Vermelho; as cores de cada um na sala (../comum/cores.js) servem ao
// botão "Jogar junto" da barra, igual em todos os jogos. O uniforme dos botões é outra coisa:
// cada um escolhe o do próprio time, e ele vai para o outro ao se ligarem e a cada mudança
// (mensagem 'uniforme'). O do adversário fica guardado em sala.uniformes.
//
// Começar outra partida no meio da de agora precisa do "sim" do outro: o pedido e o aceite são
// de ../comum/pedidos.js, e o que fazer quando o outro aceita fica no jogo.
//
// É carregado depois de conexao.js e cores.js e antes do script de futebolBotao.html, e divide
// com eles as mesmas variáveis. Por isso, fora das funções, este arquivo não pode usar nada do jogo.

const INTERVALO_MIRA = 80;  // ms: de quanto em quanto tempo a mira de quem joga vai para o outro

let jogadaDeFora = false;   // a jogada que está rolando veio do outro celular
let miraDeFora = null;      // o elástico do outro, desenhado como o do computador
let marcadaDeFora = null;   // o botão que o outro marcou (só para mostrar o anel)
let ultimaMira = '';
let relogioMira = 0;

// A versão 0 é a da sala em que o segundo jogador ainda não chegou
const emSala = () => sala !== null && sala.versao > 0;
const conectado = () => juntos();

let saiuOAdversario = false; // quem criou a sala espera outro adversário, porque o de antes saiu

// O adversário da partida da sala saiu dela, e o lugar dele (o 1) ficou livre para outra pessoa
const trocouDeAdversario = () => sala?.lugar === 0 && emSala() && (sala.adversario ?? 0) !== saidasDe(1);
const minhaVez = () => !emSala() || partida.vez === sala.lugar;
const euSou = t => emSala() && t === sala.lugar;

// O que conexao.js precisa saber deste jogo
const JOGO_DOIS_CELULARES = {
  nome: 'futebolBotao',
  vagas: 2,
  aparelhos: 'celulares',
  novaSala: () => ({ versao: 0 }),
  emPartida: () => emSala(),
  texto: textoDaSala,
  textoSair: () => emSala() || salaTrazida ? 'Sair' : 'Cancelar',
  convidando: () => !emSala(),
  // Se o Futebol de Botão já foi jogado nessa sala, o campo está guardado nela
  aoVoltar() {
    if (!emSala()) return;
    $('janelaSala').close();
    usarCampoDaSala();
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
    else if (recebido.tipo === 'jogada') receberJogada(recebido);
    else if (recebido.tipo === 'mira') receberMira(recebido);
    else if (recebido.tipo === 'uniforme') receberUniforme(recebido);
  },
  depoisDeSair(antiga) {
    pararMira();
    esquecerPedidos();
    if (antiga.versao > 0) abrirPartidaLocal();
    else desenharCabecalho();
  },
  aoDesenhar() {
    desenharCabecalho();
    if (partida) atualizarPlacar(); // "Reconectando…" no lugar do adversário
  },
};

function celularesLigados() {
  vigiarMira();
  enviarUniforme();
  // Quem chegou está no lugar de quem saiu: a partida dele acabou, e começa outra
  if (trocouDeAdversario()) sala.versao = 0;
  if (emSala()) {
    enviarEstado();
  } else if (sala.lugar === 0) {
    // Quem criou a sala começa a partida, com a meta escolhida, e dá a saída
    sala.versao = 1;
    sala.adversario = saidasDe(1);
    saiuOAdversario = false;
    esquecerPedidos();
    novaPartida(0);
    $('janelaSala').close();
  }
}

// ---------------------------------------------------------------- O campo que vale
const posicoes = lista => lista.map(p => [p.x, p.y]);

// Guarda na sala o campo de agora, que passa a ser o que vale
function guardarCampo(p = partida, lista = posicoes(pecas)) {
  sala.partida = JSON.parse(JSON.stringify(p));
  sala.pecas = lista.map(([x, y]) => [x, y]);
  guardarSala();
}

function enviarEstado() {
  if (!conectado() || !emSala()) return;
  const { versao, partida: p, pecas: lista } = sala;
  enviarATodos({ tipo: 'estado', versao, partida: p, pecas: lista });
  ultimaMira = ''; // a mira vai de novo, para o outro, que acaba de receber o campo
}

// Uma mudança do outro vale se a versão for maior; num empate, vale a do jogador 1
function vale(versao) {
  return Number.isInteger(versao) && (versao > sala.versao || versao === sala.versao && sala.lugar !== 0);
}

function campoValido(p, lista) {
  return p && typeof p === 'object' && [0, 1].includes(p.vez) && Number.isInteger(p.toques) &&
    Array.isArray(p.placar) && p.placar.length === 2 && p.placar.every(Number.isInteger) &&
    Number.isFinite(p.meta) && Array.isArray(lista) && lista.length === 13 &&
    lista.every(q => Array.isArray(q) && Number.isFinite(q[0]) && Number.isFinite(q[1]));
}

// Põe no campo a partida e as peças que vieram (ou que estavam guardadas na sala)
function porNoCampo(p, lista) {
  pararTudo();
  partida = { ...JSON.parse(JSON.stringify(p)), oponente: 'humano' };
  if (!Array.isArray(partida.marcadas)) partida.marcadas = [null, null];
  pecas = lista.map(([x, y], i) => novaPeca(i, x, y));
  // Recarregada no meio da comemoração do gol: os times já voltam para o meio
  if (partida.arrumar && !partida.fim) {
    arrumarSaida(partida.vez);
    partida.arrumar = false;
  }
  $('meta').value = String(partida.meta);
  fase = partida.fim ? 'fim' : 'mirando';
}

function usarCampoDaSala() {
  if (!emSala() || !campoValido(sala.partida, sala.pecas)) return;
  porNoCampo(sala.partida, sala.pecas);
  // Quem joga com o Vermelho vê o campo virado, com o gol dele embaixo: a vista recomeça na bola
  cam = { x: pecas[0].x, y: pecas[0].y };
  limitarCamera(cam);
  ultimaMira = '';
  atualizarTudo();
}

function receberEstado(recebido) {
  const chegando = !emSala();
  if (!chegando && !vale(recebido.versao) || !campoValido(recebido.partida, recebido.pecas)) return;
  sala.versao = recebido.versao;
  guardarCampo(recebido.partida, recebido.pecas);
  usarCampoDaSala();
  if (chegando) $('janelaSala').close();
}

// ---------------------------------------------------------------- Jogadas
// Quem joga manda o campo de antes, o peteleco e o campo de depois, que ele calcula na hora
function enviarJogada(j) {
  if (!emSala() || jogadaDeFora || partida.vez !== sala.lugar) return;
  const antes = { partida: JSON.parse(JSON.stringify(partida)), pecas: posicoes(pecas) };
  const depois = simularAteParar(j);
  sala.versao++;
  guardarCampo(depois.partida, posicoes(depois.pecas));
  const { versao, partida: p, pecas: lista } = sala;
  enviarATodos({ tipo: 'jogada', versao, antes, jogada: j, depois: { partida: p, pecas: lista } });
  redesenharPedidos(); // a versão mudou: o pedido que havia acabou
}

function jogadaValida(j, antes) {
  return j && Number.isInteger(j.i) && j.i >= 1 && j.i <= 12 && (j.i <= 6 ? 0 : 1) === antes.vez &&
    ['dx', 'dy', 'forca'].every(k => Number.isFinite(j[k])) &&
    Math.abs(j.dx * j.dx + j.dy * j.dy - 1) < 1e-6 && j.forca >= 0 && j.forca <= 1;
}

// A jogada do outro: guarda o campo de depois como o que vale e mostra as peças andando
function receberJogada(recebido) {
  const { versao, antes, jogada: j, depois } = recebido;
  if (!emSala() || !vale(versao) || !campoValido(antes?.partida, antes?.pecas) ||
    !campoValido(depois?.partida, depois?.pecas) || !jogadaValida(j, antes.partida)) return;
  sala.versao = versao;
  guardarCampo(depois.partida, depois.pecas);
  porNoCampo(antes.partida, antes.pecas);
  jogadaDeFora = true;
  petelecar(pecas[j.i], j.dx, j.dy, j.forca);
  redesenharPedidos(); // a versão mudou: o pedido que havia acabou
}

// Quando as peças do outro param: o campo fica como o que ele mandou, que é o que vale
function depoisDaJogada() {
  if (!jogadaDeFora) return;
  jogadaDeFora = false;
  if (!emSala() || !campoValido(sala.partida, sala.pecas)) return;
  partida = { ...JSON.parse(JSON.stringify(sala.partida)), oponente: 'humano' };
  sala.pecas.forEach(([x, y], i) => Object.assign(pecas[i], { x, y }));
}

// ---------------------------------------------------------------- Mira
// Enquanto um puxa o elástico, o outro vê o elástico dele, e o anel do botão que ele marcou
function vigiarMira() {
  if (!relogioMira) relogioMira = setInterval(mandarMira, INTERVALO_MIRA);
}

function pararMira() {
  clearInterval(relogioMira);
  relogioMira = 0;
  ultimaMira = '';
}

function mandarMira() {
  if (!emSala() || !conectado() || !minhaVez() || partida.fim) return;
  const mensagem = { tipo: 'mira', versao: sala.versao, m: partida.marcadas[partida.vez] };
  const g = fase === 'mirando' && gesto && gesto.tipo === 'puxar' && gesto.dir ? gesto : null;
  // direcao: se eu escolhi ver na mira para onde vai a peça atingida; o outro vê o mesmo que eu
  if (g) Object.assign(mensagem, { i: g.peca.i, dx: g.dir.x, dy: g.dir.y, forca: g.forca, direcao: mostrarDirecao });
  const texto = JSON.stringify(mensagem);
  if (texto === ultimaMira) return;
  ultimaMira = texto;
  enviarATodos(mensagem);
}

const botaoDaVez = i => Number.isInteger(i) && i >= 1 && i <= 12 && pecas[i].time === partida.vez;

function receberMira(m) {
  if (!emSala() || m.versao !== sala.versao || minhaVez() || partida.fim) return;
  marcadaDeFora = botaoDaVez(m.m) ? m.m : null;
  const antes = miraDeFora?.peca;
  miraDeFora = null;
  if (botaoDaVez(m.i) && [m.dx, m.dy, m.forca].every(Number.isFinite)) {
    const d = Math.sqrt(m.dx * m.dx + m.dy * m.dy);
    if (d > 0.5) {
      const peca = pecas[m.i], forca = Math.min(1, Math.max(0, m.forca)), max = puxadaMaxima(), morto = 8;
      miraDeFora = { peca, tocou: peca, dir: { x: m.dx / d, y: m.dy / d }, forca, puxado: (morto + forca * (max - morto)) / s,
        direcao: m.direcao === true };
      // A vista vai até o botão que ele começou a puxar
      if (peca !== antes && fase === 'mirando') enquadrar(peca.x, peca.y, 0.5);
    }
  }
  pedirQuadro();
}

// ---------------------------------------------------------------- Uniformes
// O meu vai com o lugar: quem cria a sala veste o Azul que escolheu, e quem entra, o Vermelho
function enviarUniforme() {
  if (!conectado() || sala.lugar == null) return;
  enviarATodos({ tipo: 'uniforme', time: sala.lugar, uniforme: uniformes[sala.lugar] });
}

function receberUniforme(m) {
  const u = uniformeValido(m.uniforme);
  if (!u || ![0, 1].includes(m.time) || m.time === sala.lugar) return;
  sala.uniformes = { ...sala.uniformes, [m.time]: u };
  guardarSala();
  mostrarUniformes();
  if (partida) atualizarTudo();
}

// ---------------------------------------------------------------- Janela e cabeçalho
// A partida da sala acabou porque o adversário saiu: volta a deste celular, como ao sair da
// sala, e a janela mostra o convite de novo
function esperarOutroAdversario() {
  pararMira();
  sala.versao = 0;
  saiuOAdversario = true;
  esquecerPedidos();
  guardarSala();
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
    (temLink() ? 'Aponte a câmera do outro celular para o QR code, ou abra o Futebol de Botão nele, toque no ícone de jogar junto e digite o código.'
    : 'No outro celular, abra o Futebol de Botão, toque no ícone de jogar junto e digite este código.') +
    ' Quem cria a sala joga com o Azul. Funciona melhor no mesmo Wi-Fi.';
}

// Na sala, o adversário é o outro celular: o seletor some
function desenharCabecalho() {
  $('oponente').hidden = sala !== null;
}

// O jogo chama uma vez, antes de carregar a partida: se a página foi recarregada com a sala
// aberta, devolve true e a partida da sala já está no campo
function prepararDoisCelulares() {
  prepararBotaoSala();
  prepararCores();
  prepararSala(JOGO_DOIS_CELULARES);
  // O adversário saiu enquanto este celular estava em outro jogo (ou antes de recarregar)
  if (trocouDeAdversario()) {
    sala.versao = 0;
    saiuOAdversario = true;
  }
  if (!emSala()) return false;
  usarCampoDaSala();
  vigiarMira();
  return true;
}
