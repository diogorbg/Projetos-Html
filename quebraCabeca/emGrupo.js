// Quebra-cabeça montado em grupo: a sala, as ligações entre os aparelhos e a partida em comum.
//
// O servidor (pasta dotsAndBoxes/servidor) só apresenta os aparelhos uns aos outros. Quem cria a
// sala é o anfitrião, e cada um que entra se liga só a ele, direto pela rede local, por WebRTC:
// as ligações formam uma estrela. O anfitrião continua falando com o servidor durante a partida,
// para receber quem chegar depois; os outros se desligam do servidor assim que se ligam a ele.
//
// Ao se ligar pela primeira vez, quem entrou recebe a partida do anfitrião e passa a montá-la. A
// montagem dele não se perde: enquanto ele estiver na sala, a partida do grupo é gravada na
// sessionStorage, e a dele continua na localStorage, intocada, até ele sair.
//
// Depois disso, só passa de um aparelho para outro o que foi montado (jogou(), daqui, e
// aplicarJogada(), do jogo). Ao voltar à mesma partida depois de uma queda, o jogo junta o que
// os dois lados montaram (juntarPartida()).
//
// É carregado antes do script de quebraCabeca.html e divide com ele as mesmas variáveis. O jogo
// chama daqui prepararSala(), iniciarSala(), convidado(), emGrupo(), anfitriao(), meuLugar(),
// juntos(), corDe(), partidaComecou() e jogou(); daqui se chamam do jogo aplicarJogada(),
// juntarPartida(), chegou() e jogadorSaiu(). Fora das funções, este arquivo não pode usar nada
// do jogo.

const SERVIDOR = 'wss://pontinho.diogorbg.workers.dev';   // vazio esconde o botão "Conectar"
const VAGAS = 6;
const INTERVALO_VIGIA = 2000;          // em ms, como os próximos
const SILENCIO_MAXIMO = 7000;          // sem notícia do outro aparelho, a ligação é refeita
const TEMPO_LIGACAO = 15000;           // para dois aparelhos se ligarem depois de apresentados
const INTERVALO_PING = 30000;          // para a rede não derrubar quem espera
const INTERVALO_RENOVAR = 30 * 60000;  // a sala some 4 horas depois do último aviso do anfitrião
const PEDACO_FOTO = 16 * 1024;         // o canal não aceita mensagens grandes em todo navegador
// Uma cor por lugar; o verde fica para quem monta sozinho
const CORES = ['#3d8bff', '#ff8a1e', '#ff4fa3', '#b46bff', '#ffd21e', '#19d3da'];
const RECUSAS = {                      // números que o servidor usa ao fechar a conexão
  4000: 'Esta sala foi aberta em outra aba.',
  4404: 'Essa sala não existe ou já acabou. Confira o código.',
  4409: 'Essa sala já está cheia.',
  4429: 'Muitas tentativas com códigos que não existem. Espere alguns minutos e tente de novo.'
};

let sala = null;        // { codigo, segredo, lugar, recebeu, presentes }
let conexao = null;     // { soquete, relogio, pingado, renovado, ligacoes }
let semServidor = false;
let redeBloqueada = false;
let travaDaTela = null;
let fotoChegando = [];  // os pedaços da foto do anfitrião, até a partida que a usa chegar
let partidaDeixada = null; // a do grupo, quando o anfitrião sai: dá para continuar sozinho

// Quem entrou na sala e já monta a partida do anfitrião. Ele não troca o quebra-cabeça
const convidado = () => sala !== null && sala.lugar !== 0 && sala.recebeu;
// Montando a partida da sala: o anfitrião desde que a cria, os outros desde que a recebem
const emGrupo = () => sala !== null && (sala.lugar === 0 || sala.recebeu);
// Quem criou a sala: na colmeia, é ele quem decide as trocas
const anfitriao = () => sala?.lugar === 0;
const meuLugar = () => sala?.lugar ?? null;
const ligadas = () => conexao ? [...conexao.ligacoes.values()].filter(l => l.canal.readyState === 'open') : [];
// Ligado agora a pelo menos mais um aparelho
const juntos = () => ligadas().length > 0;

// A sessionStorage é só desta aba, e serve para voltar sozinho ao recarregar a página. A
// localStorage continua depois de fechar a aba, e serve para oferecer a volta.
function lerSala(onde) {
  try {
    return JSON.parse(window[onde].getItem('quebraCabeca.sala'));
  } catch (e) {
    return null;
  }
}

function guardarSala() {
  const { codigo, segredo, lugar, recebeu } = sala;
  const texto = JSON.stringify({ codigo, segredo, lugar, recebeu });
  try {
    sessionStorage.setItem('quebraCabeca.sala', texto);
    localStorage.setItem('quebraCabeca.sala', texto);
  } catch (e) { }
}

function esquecerSala(onde) {
  try {
    if (lerSala(onde)?.segredo === sala.segredo) window[onde].removeItem('quebraCabeca.sala');
  } catch (e) { }
}

// ---------------------------------------------------------------- Entrar e sair
function abrirSala(codigo = '') {
  const sorteio = crypto.getRandomValues(new Uint8Array(16));
  const segredo = Array.from(sorteio, n => n.toString(16).padStart(2, '0')).join('');
  sala = { codigo, segredo, lugar: codigo ? null : 0, recebeu: false, presentes: [] };
  $('erroSala').textContent = '';
  conectar();
}

function entrarNaSala(texto) {
  const codigo = texto.trim().toUpperCase();
  const recente = lerSala('localStorage');
  if (recente?.codigo === codigo) voltarParaSala(recente);
  else if (/^[A-Z2-9]{4}$/.test(codigo)) abrirSala(codigo);
  else $('erroSala').textContent = 'O código tem 4 letras ou números.';
}

// Quem fechou a aba volta para o mesmo lugar. A partida do grupo não ficou guardada (a
// sessionStorage foi junto com a aba), então o convidado a recebe de novo
function voltarParaSala(guardada) {
  sala = { ...guardada, recebeu: guardada.lugar === 0, presentes: [] };
  $('erroSala').textContent = '';
  conectar();
}

// O QR code leva a ...quebraCabeca.html#sala=K7P4
function seguirLink() {
  const codigo = location.hash.match(/^#sala=(\w+)$/)?.[1];
  if (!codigo || !SERVIDOR) return false;
  history.replaceState(null, '', location.pathname + location.search);
  if (sala?.codigo === codigo) {
    abrirJanelaSala();
    return true;
  }
  if (sala) sairDaSala();
  abrirJanelaSala();
  entrarNaSala(codigo);
  return true;
}

function sairDaSala(aviso = '', guardar = false) {
  for (const l of ligadas()) l.canal.send(JSON.stringify({ tipo: 'tchau' }));
  const voltar = convidado();
  // A partida do grupo sai da sessionStorage enquanto ela ainda é a guarda da partida
  if (voltar) for (const nome of ['partida', 'modo', 'imagem', 'foto']) apagar(nome);
  desligar();
  esquecerSala('sessionStorage');
  if (!guardar) esquecerSala('localStorage');
  sala = null;
  pararRecebimento();
  semServidor = redeBloqueada = false;
  travaDaTela?.release();
  travaDaTela = null;
  if (voltar) continuarPartidaSalva();
  if (aviso) abrirJanelaSala();
  $('erroSala').textContent = aviso;
  desenharSala();
}

// Sem o anfitrião a sala acaba. Cada um volta para a sua montagem, mas pode ficar com a do grupo
function anfitriaoSaiu() {
  partidaDeixada = { partida: dadosDaPartida(), modo, imagem, foto: imagem.id === 'foto' ? fotoDados : null };
  sairDaSala();
  avisar('Quem criou a sala saiu, e você voltou para a sua montagem.', 'Continuar a do grupo', () => {
    if (!partidaDeixada) return;
    const { partida, modo: deixado, foto } = partidaDeixada;
    let { imagem: deixada } = partidaDeixada;
    partidaDeixada = null;
    if (foto) {
      usarFoto(foto);
      salvar('foto', foto);
      deixada = { id: 'foto', nome: 'Sua foto', arquivo: fotoUrl };
    }
    comecar(deixado, deixada, partida);
  });
}

// ---------------------------------------------------------------- Servidor
// Conversa com o servidor: o anfitrião o tempo todo, os outros até se ligarem ao anfitrião
function conectar() {
  fecharSoquete();
  conexao ??= { ligacoes: new Map(), relogio: setInterval(vigiar, INTERVALO_VIGIA), renovado: Date.now() };
  const url = new URL(SERVIDOR + (sala.codigo ? `/sala/${sala.codigo}` : '/nova'));
  url.searchParams.set('segredo', sala.segredo);
  if (!sala.codigo) url.searchParams.set('vagas', VAGAS);
  const soquete = new WebSocket(url);
  Object.assign(conexao, { soquete, pingado: Date.now() });
  soquete.onmessage = ({ data }) => {
    if (conexao?.soquete === soquete && data !== 'pong') receberDoServidor(JSON.parse(data));
  };
  soquete.onclose = ({ code }) => {
    if (conexao?.soquete !== soquete) return;
    if (code in RECUSAS) {
      sairDaSala(RECUSAS[code], code === 4000);
    } else {
      semServidor = true; // vigiar() tenta de novo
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

function desligar() {
  if (!conexao) return;
  fecharSoquete();
  const { relogio, ligacoes } = conexao;
  conexao = null;
  clearInterval(relogio);
  for (const { par } of ligacoes.values()) setTimeout(() => par.close(), 500); // dá tempo de a última mensagem sair
}

function vigiar() {
  if (!conexao) return;
  const agora = Date.now();
  for (const l of [...conexao.ligacoes.values()]) {
    if (l.canal.readyState === 'open') {
      if (agora - l.ouvido > SILENCIO_MAXIMO) perderLigacao(l);
      else l.canal.send(JSON.stringify({ tipo: 'oi' }));
    } else if (agora - l.apresentado > TEMPO_LIGACAO) {
      // Se os dados do outro chegaram, ele está lá, e é a rede que não deixa ligar
      redeBloqueada = l.ouvido > 0;
      perderLigacao(l);
    }
  }
  if (!conexao || sala.lugar !== 0 && juntos()) return;
  const { soquete } = conexao;
  if (!soquete || soquete.readyState === WebSocket.CLOSED) {
    conectar();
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
    if (sala.lugar === 0) sala.recebeu = true; // a partida da sala é a dele
    guardarSala();
    desenharSala();
  } else if (recebido.tipo === 'par') {
    ligar(recebido.com, recebido.tentativa);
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
async function ligar(com, tentativa) {
  conexao.ligacoes.get(com)?.par.close();
  const par = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] });
  const canal = par.createDataChannel('jogo', { negotiated: true, id: 0 });
  const l = { com, par, canal, tentativa, fila: Promise.resolve(), ouvido: 0, apresentado: Date.now() };
  const atual = () => conexao?.ligacoes.get(com) === l;
  conexao.ligacoes.set(com, l);
  par.onicecandidate = ({ candidate }) => {
    if (candidate) sinalizar(l, { endereco: candidate });
  };
  canal.onopen = () => {
    if (atual()) ligou(l);
  };
  canal.onmessage = ({ data }) => {
    if (atual()) receber(l, JSON.parse(data));
  };
  canal.onclose = () => {
    if (atual()) perderLigacao(l);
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

function ligou(l) {
  l.ouvido = Date.now();
  redeBloqueada = semServidor = false;
  if (sala.lugar === 0) {
    enviarPartida([l], false);
    const extra = chegou(l.com); // o que mais o jogo conta a quem chega, como as peças seguradas
    if (extra) enviar(l, { tipo: 'jogada', semente, por: 0, jogada: extra });
    atualizarPresentes();
  } else {
    fecharSoquete(); // daqui em diante a conversa é só com o anfitrião
  }
  manterTelaAcesa();
  desenharSala();
}

// O anfitrião espera o outro voltar; os outros voltam ao servidor para serem reapresentados
function perderLigacao(l) {
  conexao.ligacoes.delete(l.com);
  setTimeout(() => l.par.close(), 500);
  if (sala.lugar === 0) {
    jogadorSaiu(l.com);
    atualizarPresentes();
  } else {
    sala.presentes = [];
    pararRecebimento(); // o anfitrião manda a foto inteira de novo quando a ligação voltar
    conectar();
  }
  desenharSala();
}

function enviar(l, mensagem) {
  if (l.canal.readyState === 'open') l.canal.send(JSON.stringify(mensagem));
}

function receber(l, recebido) {
  l.ouvido = Date.now();
  if (recebido.tipo === 'tchau') {
    if (sala.lugar === 0) perderLigacao(l);
    else anfitriaoSaiu();
  } else if (recebido.tipo === 'jogada') {
    receberJogada(l, recebido);
  } else if (sala.lugar !== 0) {
    if (recebido.tipo === 'foto') receberPedacoDaFoto(recebido);
    else if (recebido.tipo === 'partida') receberPartida(recebido);
    else if (recebido.tipo === 'jogadores') {
      sala.presentes = recebido.presentes;
      desenharSala();
    }
  }
}

// O anfitrião conta a todos quem está na sala
function atualizarPresentes() {
  if (sala.lugar !== 0) return;
  sala.presentes = [0, ...ligadas().map(l => l.com)].sort((a, b) => a - b);
  for (const l of ligadas()) enviar(l, { tipo: 'jogadores', presentes: sala.presentes });
  desenharSala();
}

// ---------------------------------------------------------------- A partida
// O jogo chama ao começar uma partida. Numa nova, basta a semente: o resto sai dela, e a
// bandeja e a mesa de cada um são só dele
function partidaComecou(nova) {
  if (sala?.lugar === 0) enviarPartida(ligadas(), nova);
}

function enviarPartida(para, nova) {
  if (!para.length) return;
  const mensagens = [];
  if (imagem.id === 'foto' && fotoDados) {
    const total = Math.ceil(fotoDados.length / PEDACO_FOTO);
    for (let parte = 0; parte < total; parte++) {
      mensagens.push({ tipo: 'foto', parte, total, dados: fotoDados.slice(parte * PEDACO_FOTO, (parte + 1) * PEDACO_FOTO) });
    }
  }
  const partida = nova ? { modo: modo.id, imagem: imagem.id, semente } : dadosDaPartida();
  mensagens.push({ tipo: 'partida', nova, partida });
  for (const l of para) for (const mensagem of mensagens) enviar(l, mensagem);
}

function receberPedacoDaFoto({ parte, total, dados }) {
  if (!Number.isInteger(total) || total < 1) return;
  if (parte === 0) fotoChegando = [];
  // Um pedaço fora de ordem, como o resto de uma foto cuja ligação caiu, fica de fora
  if (parte !== fotoChegando.length || typeof dados !== 'string') return;
  fotoChegando.push(dados);
  fotoChegando.total = total;
  mostrarRecebimento();
}

// Quanto da foto já chegou, de 10 em 10 (para o leitor de tela não anunciar cada pedaço),
// ou null quando não há foto chegando
function fotoRecebida() {
  if (!fotoChegando.total) return null;
  return Math.floor(10 * fotoChegando.length / fotoChegando.total) * 10;
}

const RECEBENDO = 'Recebendo a imagem…';
const textoRecebendo = () => `${RECEBENDO} ${fotoRecebida()}%`;

// Na janela da sala, antes de entrar, o texto dela; com o jogo à vista, o aviso do jogo
function mostrarRecebimento() {
  if ($('janelaSala').open) desenharSala();
  else if ($('mensagem').textContent !== textoRecebendo()) avisar(textoRecebendo());
}

// A foto chegou, ficou pela metade ou a ligação caiu: o aviso sai
function pararRecebimento() {
  fotoChegando = [];
  if ($('mensagem').textContent.startsWith(RECEBENDO)) avisar('');
  if (sala) desenharSala();
}

function receberPartida({ nova, partida }) {
  const pedacos = fotoChegando;
  pararRecebimento();
  const recebido = MODOS.find(m => m.id === partida?.modo);
  if (!recebido || !Number.isInteger(partida.semente)) return;
  if (!nova && !partidaValida(recebido, partida)) return;
  let foto = null;
  if (partida.imagem === 'foto') {
    if (pedacos.length !== pedacos.total) return; // a foto não chegou inteira
    foto = pedacos.join('');
  } else if (!IMAGENS.some(i => i.id === partida.imagem)) {
    return;
  }

  if (!sala.recebeu) {
    // A montagem dele fica guardada como estava, e a partir daqui a guarda é a sessionStorage
    salvarPartida();
    sala.recebeu = true;
    guardarSala();
    $('janelaSala').close();
  } else if (!nova && partida.semente === semente && partida.modo === modo.id && partida.imagem === imagem.id) {
    juntarPartida(partida); // é a mesma: soma o que cada lado montou enquanto estavam separados
    return;
  }
  if (foto) {
    usarFoto(foto);
    if (!salvar('foto', foto)) apagar('foto');
  }
  const escolhida = foto ? { id: 'foto', nome: 'Foto do grupo', arquivo: fotoUrl } : IMAGENS.find(i => i.id === partida.imagem);
  comecar(recebido, escolhida, nova ? null : partida, nova ? partida.semente : null);
  desenharSala();
}

// O jogo chama quando monta algo que vale para todos. Quem entrou conta ao anfitrião, e o
// anfitrião conta a todos. Longe do anfitrião, a jogada não vai a lugar nenhum: ao voltar,
// juntarPartida() a manda. A semente diz de que partida ela é.
// Diz se a jogada foi para algum aparelho.
function jogou(jogada) {
  if (!emGrupo()) return false;
  const mensagem = { tipo: 'jogada', semente, por: sala.lugar, jogada };
  const para = sala.lugar === 0 ? ligadas() : ligadas().filter(l => l.com === 0);
  for (const l of para) enviar(l, mensagem);
  return para.length > 0;
}

// O anfitrião confere quem jogou pela ligação por onde a jogada chegou, e a repassa aos outros
// só se ela mudou alguma coisa: se não mudou, eles já a receberam dele. Na colmeia o jogo
// não repassa: o anfitrião decide e conta a todos como a grade ficou
function receberJogada(l, { semente: dela, por, jogada }) {
  if (!emGrupo() || dela !== semente) return;
  if (sala.lugar === 0) por = l.com;
  else if (!Number.isInteger(por) || por < 0 || por >= VAGAS) return;
  if (!aplicarJogada(jogada, corDe(por), por) || sala.lugar !== 0) return;
  for (const outra of ligadas()) if (outra !== l) enviar(outra, { tipo: 'jogada', semente, por, jogada });
}

// Enquanto um monta, a tela dos outros não pode apagar, porque isso derruba a ligação
async function manterTelaAcesa() {
  if (!juntos() || travaDaTela && !travaDaTela.released) return;
  try {
    travaDaTela = await navigator.wakeLock.request('screen');
  } catch (e) { } // sem suporte ou sem bateria; o jogo segue
}

// ---------------------------------------------------------------- Tela
const temLink = () => location.protocol.startsWith('http');
const corDe = lugar => CORES[lugar % CORES.length];

function textoDaSala() {
  if (sala.lugar !== 0 && juntos() && fotoRecebida() !== null) return textoRecebendo();
  if (sala.lugar !== 0 && juntos()) return 'Vocês estão montando o mesmo quebra-cabeça.';
  if (redeBloqueada && !juntos()) {
    return 'Os aparelhos se acharam, mas a rede não deixa um falar com o outro. ' +
      'Entrem no mesmo Wi-Fi, ou usem o roteador de um dos celulares.';
  }
  if (semServidor) return 'Sem contato com o servidor. Confira a internet. Tentando de novo…';
  if (!sala.codigo) return sala.lugar === 0 ? 'Criando a sala…' : 'Entrando na sala…';
  if (sala.lugar === 0) {
    return (temLink() ? 'Para entrar, aponte a câmera do outro aparelho para o QR code, ou toque em "Conectar" nele e digite o código.'
      : 'Para entrar, toque em "Conectar" no outro aparelho e digite o código.') + ' Funciona melhor no mesmo Wi-Fi.';
  }
  return sala.recebeu ? 'Esperando o aparelho de quem criou a sala voltar…' : 'Esperando o aparelho de quem criou a sala…';
}

function bolinha(lugar) {
  const b = document.createElement('span');
  b.className = 'bolinha';
  b.style.setProperty('--cor', corDe(lugar));
  return b;
}

function nomeDe(lugar) {
  if (lugar === sala.lugar) return 'Você';
  return lugar === 0 ? 'Quem criou a sala' : `Jogador ${lugar + 1}`;
}

function desenharSala() {
  // Quem está na sala: o próprio aparelho sempre, mesmo antes de se ligar
  const presentes = !sala ? [] : sala.presentes.includes(sala.lugar) || sala.lugar === null ? sala.presentes
    : [...sala.presentes, sala.lugar].sort((a, b) => a - b);
  $('bolinhas').replaceChildren(...presentes.map(bolinha));
  $('textoConectar').hidden = sala !== null;
  $('conectar').title = sala ? `Sala ${sala.codigo || '…'}` : 'Montar junto com outros aparelhos';
  $('conectar').setAttribute('aria-label', sala ? `Sala ${sala.codigo}, ${presentes.length} na sala` : 'Conectar');
  document.body.style.setProperty('--cor', emGrupo() && sala.lugar !== null ? corDe(sala.lugar) : '');
  // Quem entrou na sala não troca o quebra-cabeça
  $('modo').disabled = convidado();
  $('novo').disabled = convidado();

  $('escolherSala').hidden = sala !== null;
  $('salaAberta').hidden = sala === null;
  if (sala === null) {
    const recente = lerSala('localStorage');
    $('voltarSala').hidden = recente === null;
    $('voltarSala').textContent = `Voltar à sala ${recente?.codigo}`;
    return;
  }
  $('codigoSala').textContent = sala.codigo || '····';
  $('avisoSala').textContent = textoDaSala();
  $('jogadoresSala').replaceChildren(...presentes.map(lugar => {
    const item = document.createElement('li');
    item.append(bolinha(lugar), nomeDe(lugar));
    return item;
  }));
  $('sairSala').textContent = sala.lugar === 0 ? 'Encerrar a sala' : sala.recebeu ? 'Sair da sala' : 'Cancelar';
  // A sala do anfitrião fica aberta para quem chegar depois, então o QR code também
  const convidando = sala.codigo !== '' && sala.lugar === 0 && temLink();
  const qr = convidando ? criarQr(`${location.origin}${location.pathname}#sala=${sala.codigo}`) : null;
  $('qr').toggleAttribute('hidden', qr === null);
  if (qr === null) return;
  $('qr').setAttribute('viewBox', `-4 -4 ${qr.length + 8} ${qr.length + 8}`);
  $('qr').firstElementChild.setAttribute('d', qr.flatMap((linha, l) =>
    linha.map((escuro, c) => escuro ? `M${c} ${l}h1v1h-1z` : '')).join(''));
}

function abrirJanelaSala() {
  $('codigo').value = '';
  $('erroSala').textContent = '';
  desenharSala();
  if (!$('janelaSala').open) $('janelaSala').showModal();
}

// O jogo chama antes de carregar a partida salva: se a página foi recarregada com a sala
// aberta, a partida a carregar é a do grupo
function prepararSala() {
  $('conectar').hidden = !SERVIDOR;
  $('conectar').addEventListener('click', () => {
    cancelarGesto();
    abrirJanelaSala();
  });
  $('criarSala').addEventListener('click', () => abrirSala());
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
  // Antes de receber a partida, fechar a janela é desistir de entrar
  $('janelaSala').addEventListener('close', () => {
    if (sala && !emGrupo()) sairDaSala();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !sala) return;
    vigiar();
    manterTelaAcesa();
  });
  window.addEventListener('hashchange', seguirLink);
  if (!SERVIDOR) return;
  const interrompida = lerSala('sessionStorage');
  if (interrompida) sala = { ...interrompida, presentes: [] };
}

// O jogo chama depois de carregar a partida
function iniciarSala() {
  if (SERVIDOR && !seguirLink() && sala) conectar();
  desenharSala();
}
