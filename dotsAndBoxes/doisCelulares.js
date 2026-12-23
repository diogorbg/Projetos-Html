// Jogo do Pontinho em dois celulares: a sala, a ligação entre os aparelhos e a partida em comum.
//
// O servidor só apresenta um aparelho ao outro (veja a pasta servidor). Depois, os dois
// conversam direto pela rede local, por WebRTC, e o servidor é desligado.
// A cada mudança, vai a partida inteira, que é pequena, com um número de versão: quem tem a
// menor aceita a maior. Assim, voltar de uma queda é só trocar as partidas de novo.
//
// É carregado antes do script de dotsAndBoxes.html e divide com ele as mesmas variáveis. O jogo
// chama daqui prepararSala(), emSala(), conectado(), guardarSala(), enviarEstado() e comecarNaSala(),
// e lê "sala". Por isso, fora das funções, este arquivo não pode usar nada do jogo.

const SERVIDOR = 'wss://pontinho.diogorbg.workers.dev';   // vazio esconde o botão "Dois celulares"
const INTERVALO_VIGIA = 2000;     // em ms, como os próximos
const SILENCIO_MAXIMO = 7000;     // sem notícia do outro celular, refaz a conexão
const TEMPO_LIGACAO = 15000;      // para os dois se ligarem depois de apresentados
const INTERVALO_PING = 30000;     // para a rede não derrubar quem espera
const RECUSAS = {                 // números que o servidor usa ao fechar a conexão
  4000: 'Esta sala foi aberta em outra aba.',
  4404: 'Essa sala não existe ou já acabou. Confira o código.',
  4409: 'Essa sala já tem dois jogadores.',
  4429: 'Muitas tentativas com códigos que não existem. Espere alguns minutos e tente de novo.'
};

let sala = null;        // { codigo, segredo, lugar, versao, modo, automatico, comeca, iniciais, jogadas, automaticas }
let conexao = null;     // { soquete, par, canal, ... }, refeita a cada queda
let semServidor = false;
let redeBloqueada = false;
let travaDaTela = null;
let modoDoConvite;      // o que estava marcado na janela de opções

// A versão 0 é a da sala em que o segundo jogador ainda não chegou
const emSala = () => sala !== null && sala.versao > 0;
const conectado = () => conexao?.canal?.readyState === 'open';

// A sessionStorage é só desta aba, e serve para voltar sozinho ao recarregar a página. A
// localStorage continua depois de fechar a aba, e serve para oferecer a volta.
function lerSala(onde) {
  try {
    return JSON.parse(window[onde].getItem('dotsAndBoxes.sala'));
  } catch (e) {
    return null;
  }
}

function guardarSala() {
  Object.assign(sala, { modo: modo.id, automatico, comeca, iniciais, jogadas, automaticas });
  try {
    sessionStorage.setItem('dotsAndBoxes.sala', JSON.stringify(sala));
    localStorage.setItem('dotsAndBoxes.sala', JSON.stringify(sala));
  } catch (e) { }
}

function esquecerSala(onde) {
  if (lerSala(onde)?.segredo === sala.segredo) window[onde].removeItem('dotsAndBoxes.sala');
}

function abrirConvite(dados) {
  const sorteio = crypto.getRandomValues(new Uint8Array(16));
  const segredo = Array.from(sorteio, n => n.toString(16).padStart(2, '0')).join('');
  sala = { codigo: '', segredo, lugar: 0, versao: 0, ...dados };
  $('erroSala').textContent = '';
  conectar();
}

const criarSala = () => abrirConvite({ modo: modoDoConvite.id });

function entrarNaSala(texto) {
  const codigo = texto.trim().toUpperCase();
  const recente = lerSala('localStorage');
  if (recente?.codigo === codigo) voltarParaSala(recente);
  else if (/^[A-Z2-9]{4}$/.test(codigo)) abrirConvite({ codigo, lugar: 1 });
  else $('erroSala').textContent = 'O código tem 4 letras ou números.';
}

function voltarParaSala(guardada) {
  sala = guardada;
  $('janelaSala').close();
  usarPartida(sala);
  conectar();
}

// O QR code leva a ...dotsAndBoxes.html#sala=K7P4
function seguirLink() {
  const codigo = location.hash.match(/^#sala=(\w+)$/)?.[1];
  if (!codigo || !SERVIDOR) return false;
  history.replaceState(null, '', location.pathname + location.search);
  if (sala) sairDaSala();
  abrirSala();
  entrarNaSala(codigo);
  return true;
}

function sairDaSala(aviso = '', guardar = false) {
  if (conectado()) conexao.canal.send(JSON.stringify({ tipo: 'tchau' }));
  const estavaJogando = emSala();
  desligar();
  esquecerSala('sessionStorage');
  if (!guardar) esquecerSala('localStorage');
  sala = null;
  semServidor = redeBloqueada = false;
  travaDaTela?.release();
  travaDaTela = null;
  if (estavaJogando) {
    automatico = automaticoSalvo();
    mudarModo(modoSalvo());
  }
  if (aviso) abrirSala();
  $('erroSala').textContent = aviso;
  desenharSala();
}

// Conversa com o servidor, até os celulares se ligarem
function conectar() {
  desligar();
  const caminho = sala.codigo ? `/sala/${sala.codigo}` : '/nova';
  const soquete = new WebSocket(`${SERVIDOR}${caminho}?segredo=${sala.segredo}`);
  const esta = conexao = {
    soquete, par: null, canal: null, tentativa: 0, fila: Promise.resolve(),
    ouvido: 0, apresentado: 0, pingado: Date.now(), relogio: setInterval(vigiar, INTERVALO_VIGIA)
  };
  soquete.onmessage = ({ data }) => {
    if (conexao === esta && data !== 'pong') receberDoServidor(JSON.parse(data));
  };
  soquete.onclose = ({ code }) => {
    if (conexao !== esta || conectado()) return;
    if (code in RECUSAS) {
      sairDaSala(RECUSAS[code], code === 4000);
    } else {
      semServidor = true; // vigiar() tenta de novo
      desenharSala();
    }
  };
  desenhar();
  desenharSala();
}

function desligar() {
  if (!conexao) return;
  const { relogio, soquete, par } = conexao;
  conexao = null;
  clearInterval(relogio);
  soquete.close();
  setTimeout(() => par?.close(), 500); // dá tempo de a última mensagem sair
}

function vigiar() {
  const { soquete, canal, ouvido, apresentado, pingado } = conexao;
  const agora = Date.now();
  if (conectado()) {
    if (agora - ouvido > SILENCIO_MAXIMO) conectar();
    else canal.send(JSON.stringify({ tipo: 'oi' }));
  } else if (soquete.readyState === WebSocket.CLOSED) {
    conectar();
  } else if (apresentado && agora - apresentado > TEMPO_LIGACAO) {
    // Se os dados do outro chegaram, ele está lá, e é a rede que não deixa ligar
    redeBloqueada = ouvido > 0;
    conectar();
  } else if (soquete.readyState === WebSocket.OPEN && agora - pingado > INTERVALO_PING) {
    conexao.pingado = agora;
    soquete.send('ping');
  }
}

function receberDoServidor(recebido) {
  if (recebido.tipo === 'entrou') {
    semServidor = false;
    sala.codigo = recebido.codigo;
    sala.lugar = recebido.lugar;
    desenharSala();
  } else if (recebido.tipo === 'par') {
    ligarCelulares(recebido.tentativa);
  } else if (recebido.tentativa === conexao.tentativa) {
    // Um de cada vez, na ordem de chegada
    const esta = conexao;
    const { par } = esta;
    esta.ouvido = Date.now();
    esta.fila = esta.fila.then(() => receberSinal(par, recebido)).catch(() => { });
  }
}

function sinalizar(tentativa, dados) {
  if (conexao?.tentativa !== tentativa || conexao.soquete.readyState !== WebSocket.OPEN) return;
  conexao.soquete.send(JSON.stringify({ tipo: 'sinal', tentativa, ...dados }));
}

// Os dois estão na sala. O jogador 1 propõe a ligação e o outro responde; cada um também
// manda os endereços em que pode ser achado. O STUN só ajuda a descobrir esses endereços.
async function ligarCelulares(tentativa) {
  conexao.par?.close();
  const par = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] });
  const canal = par.createDataChannel('jogo', { negotiated: true, id: 0 });
  Object.assign(conexao, { par, canal, tentativa, ouvido: 0, apresentado: Date.now() });
  par.onicecandidate = ({ candidate }) => {
    if (candidate) sinalizar(tentativa, { endereco: candidate });
  };
  canal.onopen = () => {
    if (conexao?.canal === canal) celularesLigados();
  };
  canal.onmessage = ({ data }) => {
    if (conexao?.canal === canal) receberDoCelular(JSON.parse(data));
  };
  canal.onclose = () => {
    if (conexao?.canal === canal) conectar();
  };
  if (sala.lugar !== 0) return;
  try {
    await par.setLocalDescription();
    sinalizar(tentativa, { descricao: par.localDescription });
  } catch (e) { } // a conexão foi refeita no meio do caminho
}

async function receberSinal(par, { tentativa, descricao, endereco }) {
  if (endereco) {
    await par.addIceCandidate(endereco);
    return;
  }
  await par.setRemoteDescription(descricao);
  if (descricao.type === 'offer') {
    await par.setLocalDescription();
    sinalizar(tentativa, { descricao: par.localDescription });
  }
}

function celularesLigados() {
  conexao.soquete.close();
  conexao.ouvido = Date.now();
  redeBloqueada = false;
  if (emSala()) {
    enviarEstado();
  } else if (sala.lugar === 0) {
    sala.versao = 1;
    comecarNaSala(modoPorId(sala.modo), 0);
    $('janelaSala').close();
  }
  manterTelaAcesa();
  desenhar();
  desenharSala();
}

function receberDoCelular(recebido) {
  conexao.ouvido = Date.now();
  if (recebido.tipo === 'tchau') sairDaSala('O adversário saiu da sala.');
  else if (recebido.tipo === 'estado') receberEstado(recebido);
}

function enviarEstado() {
  if (!conectado() || !emSala()) return;
  const { versao } = sala;
  const estado = { versao, modo: modo.id, automatico, comeca, iniciais, jogadas, automaticas };
  conexao.canal.send(JSON.stringify({ tipo: 'estado', ...estado }));
}

// Se os dois mexeram ao mesmo tempo, as versões empatam, e vale a do jogador 1
function receberEstado(recebido) {
  if (recebido.versao < sala.versao || recebido.versao === sala.versao && sala.lugar === 0) return;
  const novo = modoPorId(recebido.modo);
  if (!novo || !linhasValidas(novo === modo ? geo : criarGeometria(novo), recebido)) return;
  const chegando = !emSala();
  sala.versao = recebido.versao;
  usarPartida(recebido);
  if (chegando) {
    $('janelaSala').close();
    manterTelaAcesa();
  }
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

// Enquanto um pensa, a tela do outro não pode apagar, porque isso derruba a conexão
async function manterTelaAcesa() {
  if (!emSala() || travaDaTela && !travaDaTela.released) return;
  try {
    travaDaTela = await navigator.wakeLock.request('screen');
  } catch (e) { } // sem suporte ou sem bateria; o jogo segue
}

function textoDaSala() {
  if (conectado()) return 'Os dois celulares estão ligados.';
  if (redeBloqueada) {
    return 'Os celulares se acharam, mas a rede não deixa um falar com o outro. ' +
      'Entrem no mesmo Wi-Fi, ou um use o roteador pessoal do outro.';
  }
  if (semServidor) return 'Sem contato com o servidor. Confira a internet. Tentando de novo…';
  if (!sala.codigo) return 'Criando a sala…';
  if (emSala()) return 'Esperando o outro celular voltar…';
  if (sala.lugar === 1) return 'Esperando o outro celular…';
  return temLink() ? 'Aponte a câmera do outro celular para o QR code ou digite o código nele. Funciona melhor no mesmo Wi-Fi.'
    : 'No outro celular, toque em "Dois celulares" e digite este código. Funciona melhor no mesmo Wi-Fi.';
}

const temLink = () => location.protocol.startsWith('http');

function abrirSala(escolhido = modo) {
  modoDoConvite = escolhido;
  $('codigo').value = '';
  $('erroSala').textContent = '';
  desenharSala();
  if (!$('janelaSala').open) $('janelaSala').showModal();
}

function desenharSala() {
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
  $('sairSala').textContent = emSala() ? 'Sair da sala' : 'Cancelar';
  const convidando = sala.codigo !== '' && sala.lugar === 0 && !emSala() && temLink();
  const qr = convidando ? criarQr(`${location.origin}${location.pathname}#sala=${sala.codigo}`) : null;
  $('qr').toggleAttribute('hidden', qr === null);
  if (qr === null) return;
  $('qr').setAttribute('viewBox', `-4 -4 ${qr.length + 8} ${qr.length + 8}`);
  $('qr').firstElementChild.setAttribute('d', qr.flatMap((linha, l) =>
    linha.map((escuro, c) => escuro ? `M${c} ${l}h1v1h-1z` : '')).join(''));
}

// O jogo chama uma vez, depois de montar o tabuleiro
function prepararSala() {
  $('doisCelulares').hidden = !SERVIDOR;
  $('doisCelulares').addEventListener('click', () => {
    $('opcoes').close();
    if (!sala) confirmarAutomatico();
    abrirSala(modoEscolhido());
  });
  $('criarSala').addEventListener('click', criarSala);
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
  // Antes de a partida começar, fechar a janela é desistir da sala
  $('janelaSala').addEventListener('close', () => {
    if (sala && !emSala()) sairDaSala();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !sala) return;
    vigiar();
    manterTelaAcesa();
  });
  window.addEventListener('hashchange', seguirLink);

  if (!SERVIDOR || seguirLink()) return;
  const interrompida = lerSala('sessionStorage'); // a página foi recarregada no meio da partida
  if (interrompida) voltarParaSala(interrompida);
}
