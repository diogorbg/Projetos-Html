// Jogar em vários aparelhos: a sala, as ligações entre eles e a janela "sala" de cada jogo.
// Serve a qualquer jogo; o que vai pelas ligações (a partida, as jogadas) é com o jogo.
//
// O servidor (pasta servidor, na raiz) só apresenta os aparelhos uns aos outros. Quem cria a
// sala é o anfitrião, e cada um que entra se liga só a ele, direto, por WebRTC: as ligações
// formam uma estrela. O anfitrião continua falando com o servidor enquanto a sala existir, para
// receber quem chegar depois; os outros se desligam do servidor assim que se ligam a ele.
//
// A sala é a mesma para todos os jogos: quem está numa e abre outro jogo entra nela sozinho, sem
// digitar o código de novo. Ela fica guardada em CHAVE_SALA (código, segredo, lugar, as saídas e as
// cores de cada um, de cores.js, se a sala já as tiver), e cada
// jogo guarda à parte, em "<nome>.sala", o que é só dele, como a partida. Dois aparelhos da sala
// só ficam ligados quando estão no mesmo jogo: ao se ligarem, cada um conta em que jogo está, e
// a ligação com quem está em outro fica parada até ele abrir este (o servidor os apresenta de novo).
// A sala é criada com VAGAS_SALA, para caber em qualquer jogo; num jogo com menos vagas, quem tem
// um lugar além delas continua na sala, mas não joga aquele jogo.
//
// Quem sai de propósito avisa os outros (o "tchau"), e o anfitrião pede ao servidor que libere o
// lugar, para outra pessoa entrar nele. Cada vez que um lugar fica livre, sala.saidas conta, e
// assim um jogo sabe, com saidasDe(lugar), que quem está nele agora é outra pessoa.
//
// Como usar, num jogo:
//   1. Na página, a janela com os ids janelaSala, escolherSala, erroSala, criarSala, voltarSala,
//      codigo, salaAberta, codigoSala, qr, avisoSala, sairSala, okSala e fecharSala (veja um dos jogos),
//      e, na barra de cima, o botão "Jogar junto" de cores.js (<button id="conectar" hidden>),
//      que abre a janela.
//   2. Carregue ../comum/qrCode.js e este arquivo antes do script do jogo.
//   3. Chame prepararSala(jogo) uma vez, antes de carregar a partida salva (a sala pode ter
//      voltado sozinha ao recarregar a página), e iniciarSala() depois de carregá-la.
//
// "jogo" diz o nome do jogo, quantas vagas, e o que fazer a cada acontecimento (veja JOGO_PADRAO).
// Pelas ligações, enviar(l, mensagem) manda a um aparelho e enviarATodos() a todos; o que chega
// vai para jogo.aoReceber(l, mensagem). "l" é a ligação, e l.com, o lugar do outro aparelho.
//
// Este arquivo divide as variáveis com o jogo: o jogo lê "sala" e chama as funções daqui. Os
// nomes daqui não podem se repetir no jogo.

const SERVIDOR = 'wss://pontinho.diogorbg.workers.dev';   // vazio: o jogo esconde o botão da sala
const INTERVALO_VIGIA = 2000;          // em ms, como os próximos
const SILENCIO_MAXIMO = 7000;          // sem notícia do outro aparelho, a ligação é refeita
const TEMPO_LIGACAO = 15000;           // para dois aparelhos se ligarem depois de apresentados
const INTERVALO_PING = 30000;          // para a rede não derrubar quem espera
const INTERVALO_RENOVAR = 30 * 60000;  // a sala some 4 horas depois do último aviso do anfitrião
const VAGAS_SALA = 6;                  // o máximo do servidor
const CHAVE_SALA = 'play.sala';        // a sala de todos os jogos, na sessionStorage e na localStorage

const JOGO_PADRAO = {
  nome: '',                 // o jogo guarda o que é dele na sala como "<nome>.sala"
  vagas: 2,                 // de 2 a 6, contando o anfitrião: quantos lugares da sala jogam este jogo
  aparelhos: 'aparelhos',   // como os textos chamam os aparelhos: "celulares", por exemplo
  novaSala: anfitriao => ({}),   // o que o jogo guarda na sala, além do que vem daqui
  emPartida: () => sala.lugar === 0, // já jogando a partida da sala; antes, fechar a janela é desistir
  texto: () => textoDaConexao() ?? textoPadrao(), // o texto da janela
  textoSair: () => sala.lugar === 0 ? 'Encerrar' : 'Sair',
  convidando: () => sala.lugar === 0,  // mostra o QR code
  aoEntrar() { },           // o servidor deu o código e o lugar
  aoVoltar() { },           // de volta a uma sala guardada, pelo botão "Voltar à sala"
  aoGuardar() { },          // antes de guardar a sala: o jogo pode pôr nela o que quiser guardar
  aoLigar(l) { },           // ligado a outro aparelho
  aoPerder(l) { },          // a ligação caiu, ou o outro saiu (o anfitrião espera; os outros tentam de novo)
  aoTchau(l) {              // o outro saiu da sala de propósito; sem o anfitrião, ela acaba
    if (sala.lugar !== 0) sairDaSala('Quem criou a sala saiu.');
  },
  aoReceber(l, mensagem) { },
  antesDeSair() { },        // com a sala ainda aberta
  depoisDeSair(antiga) { }, // com a sala já fechada
  aoDesenhar() { },         // a sala mudou: o jogo redesenha o que mostra dela
};

let jogoDaSala = JOGO_PADRAO;
let sala = null;        // { codigo, segredo, lugar, presentes, ... e o que o jogo puser }
let conexao = null;     // { soquete, relogio, pingado, renovado, ligacoes }
let semServidor = false;
let redeBloqueada = false;
let travaDaTela = null;
let salaTrazida = false; // a sala já estava aberta antes desta página (de outro jogo, de antes de recarregar ou do "Voltar à sala"), ou alguém já saiu dela

// As ligações com quem está neste jogo, abertas
const ligadas = () => conexao ? [...conexao.ligacoes.values()].filter(l => l.pronta && l.canal.readyState === 'open') : [];
// Ligado agora a pelo menos mais um aparelho
const juntos = () => ligadas().length > 0;
const temLink = () => location.protocol.startsWith('http');
// Ligado a quem está em outro jogo: ao lugar "com", ou a qualquer um
const emOutroJogo = (com = null) => conexao ? [...conexao.ligacoes.values()].some(l => l.outroJogo && (com === null || l.com === com)) : false;
// Quem este aparelho sabe que está em outro jogo, e em qual: [{ lugar, jogo }] ("jogo" é o nome dele)
const emOutrosJogos = () => conexao ? [...conexao.ligacoes.values()].filter(l => l.outroJogo).map(l => ({ lugar: l.com, jogo: l.jogo })) : [];
// Quantas vezes o lugar ficou livre porque alguém saiu dele
const saidasDe = lugar => sala?.saidas?.[lugar] ?? 0;
// O lugar deste aparelho na sala vai além das vagas deste jogo
const semVaga = () => Number.isInteger(sala?.lugar) && sala.lugar >= jogoDaSala.vagas;

function recusas() {          // números que o servidor usa ao fechar a conexão
  return {
    4000: 'Esta sala foi aberta em outra aba.',
    4404: 'Essa sala não existe ou já acabou. Confira o código.',
    4409: 'Essa sala já está cheia.',
    4429: 'Muitas tentativas com códigos que não existem. Espere alguns minutos e tente de novo.'
  };
}

// ---------------------------------------------------------------- Guardar
// A sessionStorage é só desta aba, e serve para entrar sozinho na sala ao abrir outro jogo ou
// recarregar a página. A localStorage continua depois de fechar a aba, e serve para oferecer a volta.
const chaveDoJogo = () => `${jogoDaSala.nome}.sala`;

function lerGuardado(chave, onde) {
  try {
    return JSON.parse(window[onde].getItem(chave));
  } catch (e) {
    return null;
  }
}

function escreverGuardado(chave, valor) {
  const texto = JSON.stringify(valor);
  try {
    sessionStorage.setItem(chave, texto);
    localStorage.setItem(chave, texto);
  } catch (e) { }
}

// A sala guardada em "onde", com o que este jogo guardou nela (se for a mesma sala), ou o que o
// jogo põe numa sala nova
function lerSala(onde) {
  const comum = lerGuardado(CHAVE_SALA, onde);
  if (!comum?.segredo || !comum.codigo) return null;
  const { codigo, segredo, lugar, cores, saidas } = comum;
  const doJogo = lerGuardado(chaveDoJogo(), onde);
  const lida = { ...jogoDaSala.novaSala(lugar === 0), ...(doJogo?.segredo === segredo ? doJogo : {}), codigo, segredo, lugar };
  // As cores e as saídas são da sala, e não do jogo: valem as da última página que as guardou
  if (cores) lida.cores = cores;
  if (saidas) lida.saidas = saidas;
  return lida;
}

// A parte de todos os jogos: só depois que o servidor deu o código e o lugar
function guardarSalaComum() {
  if (!sala.codigo || !Number.isInteger(sala.lugar)) return;
  const { codigo, segredo, lugar, cores, saidas } = sala;
  escreverGuardado(CHAVE_SALA, { codigo, segredo, lugar, cores, saidas });
}

function guardarSala() {
  jogoDaSala.aoGuardar();
  const { presentes, ...guardada } = sala;
  escreverGuardado(chaveDoJogo(), guardada);
  guardarSalaComum();
}

function esquecerSala(onde) {
  for (const chave of [CHAVE_SALA, chaveDoJogo()]) {
    try {
      if (lerGuardado(chave, onde)?.segredo === sala.segredo) window[onde].removeItem(chave);
    } catch (e) { }
  }
}

// ---------------------------------------------------------------- Entrar e sair
function abrirSalaNova(codigo = '') {
  const sorteio = crypto.getRandomValues(new Uint8Array(16));
  const segredo = Array.from(sorteio, n => n.toString(16).padStart(2, '0')).join('');
  const anfitriao = !codigo;
  sala = { codigo, segredo, lugar: anfitriao ? 0 : null, presentes: [], ...jogoDaSala.novaSala(anfitriao) };
  salaTrazida = false;
  $('erroSala').textContent = '';
  conectarSala();
}

function entrarNaSala(texto) {
  const codigo = texto.trim().toUpperCase();
  const recente = lerSala('localStorage');
  if (recente?.codigo === codigo) voltarParaSala(recente);
  else if (/^[A-Z2-9]{4}$/.test(codigo)) abrirSalaNova(codigo);
  else $('erroSala').textContent = 'O código tem 4 letras ou números.';
}

// Quem fechou a aba volta para o mesmo lugar. A sala pode ter sido deixada em outro jogo, e aí
// não tem nada deste: tem o que o jogo põe numa sala nova
function voltarParaSala(guardada) {
  sala = { ...guardada, presentes: [] };
  salaTrazida = true;
  $('erroSala').textContent = '';
  jogoDaSala.aoVoltar();
  conectarSala();
}

// O QR code leva a ...pagina.html#sala=K7P4
function seguirLink() {
  const codigo = location.hash.match(/^#sala=(\w+)$/)?.[1];
  if (!codigo || !SERVIDOR) return false;
  history.replaceState(null, '', location.pathname + location.search);
  if (sala?.codigo === codigo) {
    if (!conexao) conectarSala();
    abrirJanelaSala();
    return true;
  }
  if (sala) sairDaSala();
  abrirJanelaSala();
  entrarNaSala(codigo);
  return true;
}

// "guardar" deixa a sala na localStorage, para oferecer a volta. Com ele, este aparelho não sai
// de verdade (a sala foi aberta em outra aba, que ficou com o lugar), e não há tchau
function sairDaSala(aviso = '', guardar = false) {
  if (!guardar) {
    // O tchau vai também a quem está em outro jogo, porque a sala é uma só
    for (const l of conexao?.ligacoes.values() ?? []) enviar(l, { tipo: 'tchau' });
    // Quem ainda fala com o servidor (antes de se ligar ao anfitrião) libera o lugar sozinho.
    // Com "para" igual ao próprio lugar, um servidor antigo, que não conhece "sair", só ignora
    const soquete = conexao?.soquete;
    if (sala?.lugar > 0 && soquete?.readyState === WebSocket.OPEN) soquete.send(JSON.stringify({ tipo: 'sair', para: sala.lugar }));
  }
  jogoDaSala.antesDeSair();
  desligarSala();
  esquecerSala('sessionStorage');
  if (!guardar) esquecerSala('localStorage');
  const antiga = sala;
  sala = null;
  semServidor = redeBloqueada = salaTrazida = false;
  travaDaTela?.release();
  travaDaTela = null;
  jogoDaSala.depoisDeSair(antiga);
  if (aviso) abrirJanelaSala();
  $('erroSala').textContent = aviso;
  desenharSala();
}

// ---------------------------------------------------------------- Servidor
// Conversa com o servidor: o anfitrião o tempo todo, os outros até se ligarem ao anfitrião
function conectarSala() {
  fecharSoquete();
  conexao ??= { ligacoes: new Map(), relogio: setInterval(vigiarSala, INTERVALO_VIGIA), renovado: Date.now() };
  const url = new URL(SERVIDOR + (sala.codigo ? `/sala/${sala.codigo}` : '/nova'));
  url.searchParams.set('segredo', sala.segredo);
  if (!sala.codigo) url.searchParams.set('vagas', VAGAS_SALA); // a sala serve a todos os jogos
  const soquete = new WebSocket(url);
  Object.assign(conexao, { soquete, pingado: Date.now() });
  soquete.onmessage = ({ data }) => {
    if (conexao?.soquete === soquete && data !== 'pong') receberDoServidor(JSON.parse(data));
  };
  soquete.onclose = ({ code }) => {
    if (conexao?.soquete !== soquete) return;
    const recusa = recusas()[code];
    if (recusa) {
      sairDaSala(recusa, code === 4000);
    } else {
      semServidor = true; // vigiarSala() tenta de novo
      desenharSala();
    }
  };
  desenharSala();
}

function fecharSoquete() {
  const soquete = conexao?.soquete;
  if (!soquete) return;
  conexao.soquete = null;
  soquete.close();
}

function desligarSala() {
  if (!conexao) return;
  fecharSoquete();
  const { relogio, ligacoes } = conexao;
  conexao = null;
  clearInterval(relogio);
  for (const { par } of ligacoes.values()) setTimeout(() => par.close(), 500); // dá tempo de a última mensagem sair
}

function vigiarSala() {
  if (!conexao) return;
  const agora = Date.now();
  for (const l of [...conexao.ligacoes.values()]) {
    if (l.outroJogo) continue; // parada até o outro abrir este jogo
    if (l.pronta) {
      if (agora - l.ouvido > SILENCIO_MAXIMO) perderLigacao(l);
      else enviar(l, { tipo: 'oi' });
    } else if (agora - l.apresentado > TEMPO_LIGACAO) {
      // Se os dados do outro chegaram, ele está lá, e é a rede que não deixa ligar
      redeBloqueada = l.ouvido > 0;
      perderLigacao(l);
    }
  }
  if (!conexao || sala.lugar !== 0 && juntos()) return;
  const { soquete } = conexao;
  if (!soquete || soquete.readyState === WebSocket.CLOSED) {
    conectarSala();
  } else if (soquete.readyState === WebSocket.OPEN) {
    if (agora - conexao.pingado > INTERVALO_PING) {
      conexao.pingado = agora;
      soquete.send('ping');
    }
    if (sala.lugar === 0 && agora - conexao.renovado > INTERVALO_RENOVAR) {
      conexao.renovado = agora;
      soquete.send(JSON.stringify({ tipo: 'renovar' }));
    }
  }
}

function receberDoServidor(recebido) {
  if (recebido.tipo === 'entrou') {
    semServidor = false;
    sala.codigo = recebido.codigo;
    sala.lugar = recebido.lugar;
    guardarSalaComum(); // daqui em diante, os outros jogos desta aba entram nela sozinhos
    jogoDaSala.aoEntrar();
    desenharSala();
  } else if (recebido.tipo === 'par') {
    // Quem não tem vaga neste jogo não se liga a ninguém nele
    if (semVaga() || recebido.com >= jogoDaSala.vagas) return;
    ligarAparelho(recebido.com, recebido.tentativa);
  } else if (recebido.tipo === 'sinal') {
    const l = conexao.ligacoes.get(recebido.de);
    if (l?.tentativa !== recebido.tentativa) return; // de uma tentativa anterior
    l.ouvido = Date.now();
    // Um de cada vez, na ordem de chegada
    l.fila = l.fila.then(() => receberSinal(l, recebido)).catch(() => { });
  }
}

function sinalizar(l, dados) {
  if (conexao?.ligacoes.get(l.com) !== l || conexao.soquete?.readyState !== WebSocket.OPEN) return;
  conexao.soquete.send(JSON.stringify({ tipo: 'sinal', para: l.com, tentativa: l.tentativa, ...dados }));
}

// ---------------------------------------------------------------- Ligações
// O servidor apresentou este aparelho ao do lugar "com". O anfitrião propõe a ligação e o
// outro responde; cada um também manda os endereços em que pode ser achado. O STUN só ajuda a
// descobrir esses endereços.
async function ligarAparelho(com, tentativa) {
  conexao.ligacoes.get(com)?.par.close();
  const par = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] });
  const canal = par.createDataChannel('jogo', { negotiated: true, id: 0 });
  // "pronta": os dois estão neste jogo; "outroJogo": o outro está em outro
  const l = { com, par, canal, tentativa, fila: Promise.resolve(), ouvido: 0, apresentado: Date.now(), pronta: false, outroJogo: false };
  const atual = () => conexao?.ligacoes.get(com) === l;
  conexao.ligacoes.set(com, l);
  par.onicecandidate = ({ candidate }) => {
    if (candidate) sinalizar(l, { endereco: candidate });
  };
  // Antes de tudo, cada um conta ao outro em que jogo está
  canal.onopen = () => {
    if (atual()) canal.send(JSON.stringify({ tipo: 'jogo', nome: jogoDaSala.nome }));
  };
  canal.onmessage = ({ data }) => {
    if (atual()) receberDoAparelho(l, JSON.parse(data));
  };
  canal.onclose = () => {
    if (!atual()) return;
    if (l.outroJogo) {
      conexao.ligacoes.delete(com); // o servidor apresenta os dois de novo quando o outro abrir outro jogo
      desenharSala();
    } else {
      perderLigacao(l);
    }
  };
  atualizarPresentes();
  if (sala.lugar !== 0) return;
  try {
    await par.setLocalDescription();
    sinalizar(l, { descricao: par.localDescription });
  } catch (e) { } // a ligação foi refeita no meio do caminho
}

async function receberSinal(l, { descricao, endereco }) {
  if (endereco) {
    await l.par.addIceCandidate(endereco);
    return;
  }
  await l.par.setRemoteDescription(descricao);
  if (descricao.type === 'offer') {
    await l.par.setLocalDescription();
    sinalizar(l, { descricao: l.par.localDescription });
  }
}

// O outro contou em que jogo está. No mesmo, a ligação começa a valer; em outro, fica parada,
// e este aparelho continua falando com o servidor, para ser apresentado de novo quando ele vier
function receberJogo(l, nome) {
  redeBloqueada = semServidor = false;
  if (nome === jogoDaSala.nome) {
    l.pronta = true;
    aparelhoLigou(l);
  } else {
    l.outroJogo = true;
    l.jogo = String(nome);
    desenharSala();
  }
}

// Quem estava em outro jogo saiu da sala. Se foi quem a criou, ela acabou
function saiuDeOutroJogo(l) {
  liberarLugar(l.com);
  conexao.ligacoes.delete(l.com);
  setTimeout(() => l.par.close(), 500);
  if (l.com === 0 && sala.lugar !== 0) sairDaSala('Quem criou a sala saiu.');
  else desenharSala();
}

// O anfitrião pede ao servidor que libere o lugar de quem saiu de propósito, para outra pessoa
// entrar nele, e conta a saída. Com "para" igual ao próprio lugar, um servidor antigo, que não
// conhece "liberar", só ignora (e o lugar continua de quem saiu)
function liberarLugar(lugar) {
  if (sala.lugar !== 0 || !Number.isInteger(lugar) || lugar <= 0) return;
  const soquete = conexao?.soquete;
  if (soquete?.readyState === WebSocket.OPEN) soquete.send(JSON.stringify({ tipo: 'liberar', lugar, para: 0 }));
  sala.saidas = { ...sala.saidas, [lugar]: saidasDe(lugar) + 1 };
  salaTrazida = true; // já houve outra pessoa: fechar a janela não desiste mais da sala
  guardarSalaComum();
}

function aparelhoLigou(l) {
  l.ouvido = Date.now();
  if (sala.lugar !== 0) fecharSoquete(); // daqui em diante a conversa é só com o anfitrião
  jogoDaSala.aoLigar(l);
  if (!sala) return; // o jogo pode ter saído da sala
  atualizarPresentes();
  manterTelaAcesa();
  desenharSala();
}

// O anfitrião espera o outro voltar; os outros voltam ao servidor para serem reapresentados
function perderLigacao(l) {
  conexao.ligacoes.delete(l.com);
  setTimeout(() => l.par.close(), 500);
  if (sala.lugar === 0) {
    atualizarPresentes();
  } else {
    sala.presentes = [];
    conectarSala();
  }
  jogoDaSala.aoPerder(l);
  desenharSala();
}

function enviar(l, mensagem) {
  if (l.canal.readyState === 'open') l.canal.send(JSON.stringify(mensagem));
}

function enviarATodos(mensagem, exceto = null) {
  for (const l of ligadas()) if (l !== exceto) enviar(l, mensagem);
}

function receberDoAparelho(l, recebido) {
  l.ouvido = Date.now();
  if (!l.pronta) {
    if (recebido.tipo === 'jogo' && !l.outroJogo) receberJogo(l, recebido.nome);
    else if (recebido.tipo === 'tchau') saiuDeOutroJogo(l);
    return;
  }
  if (recebido.tipo === 'oi') return;
  if (recebido.tipo === 'tchau') {
    if (sala.lugar === 0) {
      liberarLugar(l.com);
      perderLigacao(l);
    }
    jogoDaSala.aoTchau(l);
  } else if (recebido.tipo === 'jogadores') {
    if (sala.lugar === 0 || !Array.isArray(recebido.presentes)) return;
    sala.presentes = recebido.presentes.filter(Number.isInteger);
    desenharSala();
  } else {
    jogoDaSala.aoReceber(l, recebido);
  }
}

// O anfitrião conta a todos quem está na sala
function atualizarPresentes() {
  if (sala.lugar !== 0) return;
  sala.presentes = [0, ...ligadas().map(l => l.com)].sort((a, b) => a - b);
  enviarATodos({ tipo: 'jogadores', presentes: sala.presentes });
  desenharSala();
}

// Enquanto um joga, a tela dos outros não pode apagar, porque isso derruba a ligação
async function manterTelaAcesa() {
  if (!juntos() || travaDaTela && !travaDaTela.released) return;
  try {
    travaDaTela = await navigator.wakeLock.request('screen');
  } catch (e) { } // sem suporte ou sem bateria; o jogo segue
}

// ---------------------------------------------------------------- Janela
// O que a conexão tem a dizer, ou null quando está tudo andando
function textoDaConexao() {
  const { aparelhos } = jogoDaSala;
  if (redeBloqueada && !juntos()) {
    return `Os ${aparelhos} se acharam, mas a rede não deixa um falar com o outro. ` +
      'Entrem no mesmo Wi-Fi, ou usem o roteador de um dos celulares.';
  }
  if (semServidor) return 'Sem contato com o servidor. Confira a internet. Tentando de novo…';
  if (!sala.codigo) return sala.lugar === 0 ? 'Criando a sala…' : 'Entrando na sala…';
  if (semVaga()) {
    return `Este jogo é de ${jogoDaSala.vagas === 2 ? 'dois' : `até ${jogoDaSala.vagas}`}, e os lugares dele ` +
      'nesta sala são de outros aparelhos. Você continua na sala para os outros jogos.';
  }
  if (!juntos() && sala.lugar !== 0 && emOutroJogo(0)) {
    return 'Quem criou a sala está em outro jogo. Assim que abrir este, vocês se ligam.';
  }
  if (!juntos() && sala.lugar === 0 && emOutroJogo()) {
    return 'Quem está na sala ainda está em outro jogo. Assim que abrir este, vocês se ligam.';
  }
  return null;
}

// O convite, para o anfitrião; a espera, para os outros
function textoPadrao() {
  if (sala.lugar !== 0) return juntos() ? 'Ligado a quem criou a sala.' : 'Esperando o aparelho de quem criou a sala…';
  return (temLink() ? 'Para entrar, aponte a câmera do outro aparelho para o QR code, ou abra o jogo nele e digite o código.'
    : 'Para entrar, abra o jogo no outro aparelho e digite o código.') + ' Funciona melhor no mesmo Wi-Fi.';
}

function desenharSala() {
  $('escolherSala').hidden = sala !== null;
  $('salaAberta').hidden = sala === null;
  if (sala === null) {
    const recente = lerGuardado(CHAVE_SALA, 'localStorage');
    $('voltarSala').hidden = !recente?.codigo;
    $('voltarSala').textContent = `Voltar à sala ${recente?.codigo}`;
  } else {
    $('codigoSala').textContent = sala.codigo || '····';
    $('avisoSala').textContent = jogoDaSala.texto();
    $('sairSala').textContent = jogoDaSala.textoSair();
    // "Cancelar" é desistir da sala que ainda não começou, e fechar a janela também é: o Ok
    // faria o mesmo, então some, e o Cancelar fica sozinho, em vermelho
    const cancelando = jogoDaSala.textoSair() === 'Cancelar';
    $('sairSala').classList.toggle('cancelar', cancelando);
    $('okSala')?.toggleAttribute('hidden', cancelando);
    const convidando = sala.codigo !== '' && temLink() && jogoDaSala.convidando();
    const qr = convidando ? criarQr(`${location.origin}${location.pathname}#sala=${sala.codigo}`) : null;
    $('qr').toggleAttribute('hidden', qr === null);
    if (qr !== null) {
      $('qr').setAttribute('viewBox', `-4 -4 ${qr.length + 8} ${qr.length + 8}`);
      $('qr').firstElementChild.setAttribute('d', qr.flatMap((linha, l) =>
        linha.map((escuro, c) => escuro ? `M${c} ${l}h1v1h-1z` : '')).join(''));
    }
  }
  jogoDaSala.aoDesenhar();
  // O botão "Jogar junto" da barra, se a página carrega cores.js
  if (typeof desenharBotaoSala === 'function') desenharBotaoSala();
}

function abrirJanelaSala() {
  $('codigo').value = '';
  $('erroSala').textContent = '';
  desenharSala();
  if (!$('janelaSala').open) $('janelaSala').showModal();
}

// ---------------------------------------------------------------- Começo
// O jogo chama uma vez, antes de carregar a partida salva. Se esta aba está numa sala (aberta
// em outro jogo, ou antes de recarregar a página), "sala" já volta preenchida: com o que este
// jogo guardou nela, se ele já esteve nessa sala, e senão com o que ele põe numa sala nova
function prepararSala(jogo) {
  jogoDaSala = { ...JOGO_PADRAO, ...jogo };
  $('criarSala').addEventListener('click', () => abrirSalaNova());
  $('voltarSala').addEventListener('click', () => voltarParaSala(lerSala('localStorage')));
  $('janelaSala').querySelector('form').addEventListener('submit', evento => {
    evento.preventDefault();
    entrarNaSala($('codigo').value);
  });
  $('sairSala').addEventListener('click', () => {
    sairDaSala();
    $('janelaSala').close();
  });
  $('fecharSala').addEventListener('click', () => $('janelaSala').close());
  $('okSala')?.addEventListener('click', () => $('janelaSala').close());
  // Antes de a partida da sala começar, fechar a janela é desistir da sala que acabou de ser
  // criada ou em que se acabou de entrar. Uma sala que já estava aberta continua: quem fecha a
  // janela fica nela, esperando os outros chegarem a este jogo
  $('janelaSala').addEventListener('close', () => {
    if (sala && !salaTrazida && !jogoDaSala.emPartida()) sairDaSala();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !sala) return;
    vigiarSala();
    manterTelaAcesa();
  });
  window.addEventListener('hashchange', seguirLink);
  // Ao sair da página, as ligações se desfazem sem mexer na sala guardada, que o próximo jogo usa.
  // Se o navegador guardou a página e a mostra de novo (o botão de voltar), outro jogo pode ter
  // mudado a sala nesse meio-tempo: a página recomeça, com a sala como está agora
  window.addEventListener('pagehide', desligarSala);
  window.addEventListener('pageshow', evento => {
    if (evento.persisted && (sala || lerGuardado(CHAVE_SALA, 'sessionStorage'))) location.reload();
  });
  if (!SERVIDOR) return;
  const aberta = lerSala('sessionStorage');
  if (aberta) {
    sala = { ...aberta, presentes: [] };
    salaTrazida = true;
  }
}

// O jogo chama depois de carregar a partida: segue o link do QR code, ou entra na sala que esta
// aba já tinha. Se este aparelho ainda não joga a partida da sala neste jogo, a janela mostra
// que ele está esperando os outros
function iniciarSala() {
  if (SERVIDOR && !seguirLink() && sala) {
    conectarSala();
    if (!jogoDaSala.emPartida()) abrirJanelaSala();
  }
  desenharSala();
}
