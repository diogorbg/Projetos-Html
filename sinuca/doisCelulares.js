// Sinuca em dois celulares: a partida em comum. A sala e a ligação entre os aparelhos vêm de
// ../comum/conexao.js; quem cria a sala é o jogador 1, e quem entra, o jogador 2.
//
// A física é determinística: a mesma tacada, saindo das mesmas posições, termina igual em
// qualquer navegador. Por isso, a cada tacada, vai só a mesa de antes e a tacada, e o outro
// celular roda a mesma física e vê as bolas andarem. Junto vai a mesa de depois, que quem tacou
// calcula na hora: ela é a que vale, e corrige o outro se algum dia as contas não baterem.
//
// Cada mudança (partida nova ou tacada) tem um número de versão, como no Jogo do Pontinho:
// quem tem a menor aceita a maior, e num empate vale a do jogador 1. Ao se ligarem de novo,
// os dois mandam a mesa que têm, e assim quem ficou para trás se atualiza.
//
// A sala guarda a mesa que vale (partida e bolas), separada da partida do aparelho: ao sair da
// sala, volta a partida que estava antes.
//
// Numa sala, cada lado do placar fica com a cor do jogador na sala, de ../comum/cores.js, a
// mesma da página inicial e dos outros jogos.
//
// Começar outra partida no meio da de agora precisa do "sim" do outro: o pedido e o aceite são
// de ../comum/pedidos.js, e o que fazer quando o outro aceita fica no jogo.
//
// É carregado depois de conexao.js e cores.js e antes do script de sinuca.html, e divide com eles
// as mesmas variáveis. Por isso, fora das funções, este arquivo não pode usar nada do jogo.

const INTERVALO_MIRA = 80;  // ms: de quanto em quanto tempo a mira de quem joga vai para o outro

let tacadaDeFora = false;   // a tacada que está rolando veio do outro celular
let ultimaMira = '';
let relogioMira = 0;

// A versão 0 é a da sala em que o segundo jogador ainda não chegou
const emSala = () => sala !== null && sala.versao > 0;
const conectado = () => juntos();

let saiuOAdversario = false; // quem criou a sala espera outro adversário, porque o de antes saiu

// O adversário da partida da sala saiu dela, e o lugar dele (o 1) ficou livre para outra pessoa
const trocouDeAdversario = () => sala?.lugar === 0 && emSala() && (sala.adversario ?? 0) !== saidasDe(1);
const minhaVez = () => !emSala() || partida.vez === sala.lugar;

// O que conexao.js precisa saber deste jogo
const JOGO_DOIS_CELULARES = {
  nome: 'sinuca',
  vagas: 2,
  aparelhos: 'celulares',
  novaSala: () => ({ versao: 0 }),
  emPartida: () => emSala(),
  texto: textoDaSala,
  textoSair: () => emSala() || salaTrazida ? 'Sair' : 'Cancelar',
  convidando: () => !emSala(),
  // Se a Sinuca já foi jogada nessa sala, a mesa está guardada nela
  aoVoltar() {
    if (!emSala()) return;
    $('janelaSala').close();
    usarMesaDaSala();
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
    else if (recebido.tipo === 'tacada') receberTacada(recebido);
    else if (recebido.tipo === 'mira') receberMira(recebido);
  },
  depoisDeSair(antiga) {
    pararMira();
    esquecerPedidos();
    if (antiga.versao > 0) abrirPartidaLocal();
    else desenharCabecalho();
  },
  aoDesenhar() {
    pintarJogadores();
    desenharCabecalho();
    if (partida) desenharPlacar(); // "Reconectando…" no lugar do adversário
  },
};

function celularesLigados() {
  vigiarMira();
  // Quem chegou está no lugar de quem saiu: a partida dele acabou, e começa outra
  if (trocouDeAdversario()) sala.versao = 0;
  if (emSala()) {
    enviarEstado();
  } else if (sala.lugar === 0) {
    // O jogador 1 começa a partida, no modo que está escolhido, e dá a saída
    sala.versao = 1;
    sala.adversario = saidasDe(1);
    saiuOAdversario = false;
    esquecerPedidos();
    novaPartida(0);
    $('janelaSala').close();
  }
}

// ---------------------------------------------------------------- A mesa que vale
// Guarda na sala a mesa de agora, que passa a ser a que vale
function guardarMesa(p = partida, lista = bolas) {
  sala.partida = JSON.parse(JSON.stringify(p));
  sala.bolas = lista.map(b => [b.x, b.y, b.fora ? 1 : 0]);
  guardarSala();
}

function enviarEstado() {
  if (!conectado() || !emSala()) return;
  const { versao, partida: p, bolas: lista } = sala;
  enviarATodos({ tipo: 'estado', versao, partida: p, bolas: lista });
  ultimaMira = ''; // a mira vai de novo, para o outro, que acaba de receber a mesa
}

// Uma mudança do outro vale se a versão for maior; num empate, vale a do jogador 1
function vale(versao) {
  return Number.isInteger(versao) && (versao > sala.versao || versao === sala.versao && sala.lugar !== 0);
}

function mesaValida(p, lista) {
  return p && typeof p === 'object' && MODOS.some(m => m.id === p.modo) && [0, 1].includes(p.vez) &&
    Array.isArray(p.grupos) && Array.isArray(lista) && lista.length === 16 &&
    lista.every(b => Array.isArray(b) && Number.isFinite(b[0]) && Number.isFinite(b[1]));
}

// Põe na mesa a partida e as bolas que vieram (ou que estavam guardadas na sala). Numa tacada do
// outro, as bolas estão onde já estavam, e a branca continua girada como parou.
function porNaMesa(p, lista, mesmasBolas = false) {
  pararTudo();
  if (!mesmasBolas) zerarGiros();
  definirMesa(p.modo);
  if (vista.L !== L || vista.recortada !== recortada) ajustarTela();
  partida = { ...JSON.parse(JSON.stringify(p)), oponente: 'humano' };
  bolas = lista.map(([x, y, fora], n) => Object.assign(novaBola(n, x, y), { fora: !!fora }));
  $('modo').value = partida.modo;
  fase = partida.fim ? 'fim' : 'mirando';
}

function usarMesaDaSala() {
  if (!emSala() || !mesaValida(sala.partida, sala.bolas)) return;
  porNaMesa(sala.partida, sala.bolas);
  mirarNaBolaQueVale();
  ultimaMira = '';
  atualizarTudo();
}

function receberEstado(recebido) {
  const chegando = !emSala();
  if (!chegando && !vale(recebido.versao) || !mesaValida(recebido.partida, recebido.bolas)) return;
  sala.versao = recebido.versao;
  guardarMesa(recebido.partida, recebido.bolas.map(([x, y, fora]) => ({ x, y, fora })));
  usarMesaDaSala();
  if (chegando) $('janelaSala').close();
}

// ---------------------------------------------------------------- Tacadas
// Quem taca manda a mesa de antes, a tacada e a mesa de depois, que ele calcula na hora
function enviarTacada(t) {
  if (!emSala() || partida.vez !== sala.lugar) return;
  const antes = { partida: JSON.parse(JSON.stringify(partida)), bolas: bolas.map(b => [b.x, b.y, b.fora ? 1 : 0]) };
  const depois = simularTacada(t, MAX_PASSOS);
  sala.versao++;
  guardarMesa(depois.p, depois.bolas);
  const { versao, partida: p, bolas: lista } = sala;
  enviarATodos({ tipo: 'tacada', versao, antes, tacada: t, depois: { partida: p, bolas: lista } });
  redesenharPedidos(); // a versão mudou: o pedido que havia acabou
}

function tacadaValida(t) {
  return t && ['dx', 'dy', 'forca', 'ex', 'ey'].every(k => Number.isFinite(t[k])) &&
    Math.abs(t.dx * t.dx + t.dy * t.dy - 1) < 1e-6 && t.forca >= 0 && t.forca <= 1 &&
    t.ex * t.ex + t.ey * t.ey <= 1 + 1e-9;
}

// A tacada do outro: guarda a mesa de depois como a que vale e mostra as bolas andando
function receberTacada(recebido) {
  const { versao, antes, tacada: t, depois } = recebido;
  if (!emSala() || !vale(versao) || !tacadaValida(t) || !mesaValida(antes?.partida, antes?.bolas) ||
    !mesaValida(depois?.partida, depois?.bolas)) return;
  sala.versao = versao;
  guardarMesa(depois.partida, depois.bolas.map(([x, y, fora]) => ({ x, y, fora })));
  porNaMesa(antes.partida, antes.bolas, true);
  mira = { x: t.dx, y: t.dy };
  potencia = t.forca;
  atualizarForca();
  tacadaDeFora = true;
  tacar(t);
  devolverEfeito();
  atualizarTudo();
}

// Quando as bolas do outro param: a mesa fica como a que ele mandou, que é a que vale
function depoisDaTacada() {
  if (!tacadaDeFora) return;
  tacadaDeFora = false;
  if (!emSala() || !mesaValida(sala.partida, sala.bolas)) return;
  partida = { ...JSON.parse(JSON.stringify(sala.partida)), oponente: 'humano' };
  sala.bolas.forEach(([x, y, fora], n) => Object.assign(bolas[n], { x, y, fora: !!fora }));
  fase = partida.fim ? 'fim' : 'mirando';
}

// ---------------------------------------------------------------- Mira
// Enquanto um mira, o outro vê o taco, a força e o efeito dele, e a branca sendo arrastada na saída
function vigiarMira() {
  if (!relogioMira) relogioMira = setInterval(mandarMira, INTERVALO_MIRA);
}

function pararMira() {
  clearInterval(relogioMira);
  relogioMira = 0;
  ultimaMira = '';
}

function mandarMira() {
  if (!emSala() || !conectado() || fase !== 'mirando' || !minhaVez() || partida.fim) return;
  const b = bolas[0];
  const mensagem = { tipo: 'mira', versao: sala.versao, x: mira.x, y: mira.y, forca: potencia, ex: efeito.x, ey: efeito.y };
  if (partida.bolaNaMao) Object.assign(mensagem, { bx: b.x, by: b.y });
  const texto = JSON.stringify(mensagem);
  if (texto === ultimaMira) return;
  ultimaMira = texto;
  enviarATodos(mensagem);
}

function receberMira(m) {
  if (!emSala() || m.versao !== sala.versao || fase !== 'mirando' || minhaVez() || partida.fim) return;
  if (![m.x, m.y, m.forca, m.ex, m.ey].every(Number.isFinite)) return;
  const d = Math.sqrt(m.x * m.x + m.y * m.y);
  if (d < 0.5) return;
  mira = { x: m.x / d, y: m.y / d };
  potencia = Math.min(1, Math.max(0, m.forca));
  atualizarForca();
  efeitoGuardado ??= efeito;
  efeito = { x: Math.min(1, Math.max(-1, m.ex)), y: Math.min(1, Math.max(-1, m.ey)) };
  mostrarEfeito();
  if (partida.bolaNaMao && Number.isFinite(m.bx) && Number.isFinite(m.by)) moverBranca({ x: m.bx, y: m.by });
  pedirQuadro();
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
    (temLink() ? 'Aponte a câmera do outro celular para o QR code, ou abra a Sinuca nele, toque no ícone de jogar junto e digite o código.'
    : 'No outro celular, abra a Sinuca, toque no ícone de jogar junto e digite este código.') +
    ' A partida é no modo escolhido aqui. Funciona melhor no mesmo Wi-Fi.';
}

// Na sala, o adversário é o outro celular: o seletor some
function desenharCabecalho() {
  $('oponente').hidden = sala !== null;
}

// Na sala, o jogador 1 é quem a criou (lugar 0), e o 2, quem entrou depois (lugar 1). Fora
// dela, voltam as cores de sempre, do CSS
function pintarJogadores() {
  for (const j of [0, 1]) {
    if (sala) $('lado' + j).style.setProperty('--cor-jogador', corDe(j));
    else $('lado' + j).style.removeProperty('--cor-jogador');
  }
}

// O jogo chama uma vez, antes de carregar a partida: se a página foi recarregada com a sala
// aberta, devolve true e a partida da sala já está na mesa
function prepararDoisCelulares() {
  prepararBotaoSala();
  prepararCores(pintarJogadores);
  prepararSala(JOGO_DOIS_CELULARES);
  // O adversário saiu enquanto este celular estava em outro jogo (ou antes de recarregar)
  if (trocouDeAdversario()) {
    sala.versao = 0;
    saiuOAdversario = true;
  }
  if (!emSala()) return false;
  usarMesaDaSala();
  vigiarMira();
  return true;
}
