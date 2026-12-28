// Quebra-cabeça montado em grupo: a partida em comum, a foto e as jogadas. A sala e as ligações
// entre os aparelhos vêm de ../comum/conexao.js: quem cria a sala é o anfitrião, e cada um que
// entra se liga só a ele.
//
// Ao se ligar pela primeira vez, quem entrou recebe a partida do anfitrião e passa a montá-la. A
// montagem dele não se perde: enquanto ele estiver na sala, a partida do grupo é gravada na
// sessionStorage, e a dele continua na localStorage, intocada, até ele sair.
//
// Depois disso, só passa de um aparelho para outro o que foi montado (jogou(), daqui, e
// aplicarJogada(), do jogo). Ao voltar à mesma partida depois de uma queda, o jogo junta o que
// os dois lados montaram (juntarPartida()).
//
// É carregado depois de conexao.js e antes do script de quebraCabeca.html, e divide com eles as
// mesmas variáveis. O jogo chama daqui prepararGrupo(), convidado(), emGrupo(), anfitriao(),
// meuLugar(), corDe(), nomeDe(), bolinha(), partidaComecou() e jogou(), e de conexao.js
// iniciarSala() e juntos(); daqui se chamam do jogo aplicarJogada(), juntarPartida(), chegou(),
// jogadorSaiu() e coresMudaram(). Fora das funções, este arquivo não pode usar nada do jogo.

const VAGAS = 6;
const PEDACO_FOTO = 16 * 1024;         // o canal não aceita mensagens grandes em todo navegador
// As cores que cada um pode escolher. Sem escolha, quem monta sozinho fica com o verde, e numa
// sala cada lugar tem a sua (CORES)
const PALETA = [
  { cor: '#22ff1e', nome: 'Verde' },
  { cor: '#3d8bff', nome: 'Azul' },
  { cor: '#ff8a1e', nome: 'Laranja' },
  { cor: '#ff4fa3', nome: 'Rosa' },
  { cor: '#b46bff', nome: 'Roxo' },
  { cor: '#ffd21e', nome: 'Amarelo' },
  { cor: '#19d3da', nome: 'Ciano' },
  { cor: '#ff4040', nome: 'Vermelho' },
];
const CORES = ['#3d8bff', '#ff8a1e', '#ff4fa3', '#b46bff', '#ffd21e', '#19d3da'];
const VERDE = PALETA[0].cor;

let fotoChegando = [];  // os pedaços da foto do anfitrião, até a partida que a usa chegar
let partidaDeixada = null; // a do grupo, quando o anfitrião sai: dá para continuar sozinho

// Quem entrou na sala e já monta a partida do anfitrião. Ele não troca o quebra-cabeça
const convidado = () => sala !== null && sala.lugar !== 0 && sala.recebeu;
// Montando a partida da sala: o anfitrião desde que a cria, os outros desde que a recebem
const emGrupo = () => sala !== null && (sala.lugar === 0 || sala.recebeu);
// Quem criou a sala: na colmeia, é ele quem decide as trocas
const anfitriao = () => sala?.lugar === 0;
const meuLugar = () => sala?.lugar ?? null;

// ---------------------------------------------------------------- A sala
// O que conexao.js precisa saber deste jogo
const JOGO_EM_GRUPO = {
  nome: 'quebraCabeca',
  vagas: VAGAS,
  novaSala: anfitriao => ({ recebeu: anfitriao, cores: {} }),
  emPartida: () => emGrupo(),
  texto: textoDaSala,
  textoSair: () => sala.lugar === 0 ? 'Encerrar a sala' : sala.recebeu || salaTrazida ? 'Sair da sala' : 'Cancelar',
  // A sala do anfitrião fica aberta para quem chegar depois, então o QR code também
  convidando: () => sala.lugar === 0,
  aoEntrar() {
    if (sala.lugar === 0) {
      sala.recebeu = true; // a partida da sala é a dele
      darCor(0, corEscolhida());
    }
    guardarSala();
  },
  // Quem fechou a aba volta para o mesmo lugar. A partida do grupo não ficou guardada (a
  // sessionStorage foi junto com a aba), então o convidado a recebe de novo
  aoVoltar() {
    sala.recebeu = sala.lugar === 0;
  },
  aoLigar(l) {
    // Quem chega pede a cor que escolheu; o anfitrião conta a ele as cores de todos
    if (sala.lugar !== 0) {
      enviar(l, { tipo: 'cor', cor: corEscolhida() });
      return;
    }
    enviar(l, { tipo: 'cores', cores: coresDaSala() });
    enviarPartida([l], false);
    const extra = chegou(l.com); // o que mais o jogo conta a quem chega, como as peças seguradas
    if (extra) enviar(l, { tipo: 'jogada', semente, por: 0, jogada: extra });
  },
  aoPerder(l) {
    if (sala.lugar === 0) jogadorSaiu(l.com);
    else pararRecebimento(); // o anfitrião manda a foto inteira de novo quando a ligação voltar
  },
  aoTchau() {
    if (sala.lugar !== 0) anfitriaoSaiu();
  },
  aoReceber(l, recebido) {
    if (recebido.tipo === 'jogada') receberJogada(l, recebido);
    else if (sala.lugar === 0) {
      if (recebido.tipo === 'cor') darCor(l.com, recebido.cor);
    }
    else if (recebido.tipo === 'cores') receberCores(recebido.cores);
    else if (recebido.tipo === 'foto') receberPedacoDaFoto(recebido);
    else if (recebido.tipo === 'partida') receberPartida(recebido);
  },
  // A partida do grupo sai da sessionStorage enquanto ela ainda é a guarda da partida
  antesDeSair() {
    if (convidado()) for (const nome of ['partida', 'modo', 'imagem', 'foto']) apagar(nome);
  },
  depoisDeSair(antiga) {
    pararRecebimento();
    if (antiga.lugar !== 0 && antiga.recebeu) continuarPartidaSalva();
  },
  aoDesenhar: desenharSalaDoGrupo,
};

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
  enviarATodos({ tipo: 'jogada', semente, por, jogada }, l);
}

// ---------------------------------------------------------------- Cores
// Cada aparelho guarda a cor que escolheu, e numa sala a pede ao anfitrião. Ele decide, para
// não haver duas iguais entre os que estão na sala: se a pedida já é de outro, fica a que a
// pessoa tinha, ou a do lugar dela, ou a primeira livre. As cores de quem saiu continuam na
// sala (o placar do fim ainda as mostra), mas ficam livres para quem pedir.
const daPaleta = cor => PALETA.some(p => p.cor === cor) ? cor : null;
const corEscolhida = () => daPaleta(ler('cor'));
// Sala guardada antes de as cores existirem não tem "cores"
const coresDaSala = () => sala.cores ??= {};
const corDe = lugar => sala?.cores?.[lugar] ?? CORES[lugar % CORES.length];
// As cores de quem está na sala, menos a do lugar dado
const coresDosOutros = lugar => [0, ...sala.presentes].filter(p => p !== lugar).map(corDe);

// A cor que este aparelho usa agora: a da sala, numa sala, ou a escolhida, sozinho
const minhaCor = () => sala?.lugar != null ? corDe(sala.lugar) : corEscolhida() ?? VERDE;

// O anfitrião dá a cor a um lugar e conta a todos
function darCor(lugar, pedida) {
  const ocupadas = coresDosOutros(lugar);
  const opcoes = [daPaleta(pedida), sala.cores?.[lugar], CORES[lugar % CORES.length], ...PALETA.map(p => p.cor)];
  coresDaSala()[lugar] = opcoes.find(cor => cor && !ocupadas.includes(cor));
  guardarSala();
  enviarATodos({ tipo: 'cores', cores: sala.cores });
  coresMudaram();
  desenharSala();
}

function receberCores(cores) {
  if (!cores || typeof cores !== 'object') return;
  sala.cores = {};
  for (const [lugar, cor] of Object.entries(cores)) {
    const n = Number(lugar);
    if (Number.isInteger(n) && n >= 0 && n < VAGAS && daPaleta(cor)) sala.cores[n] = cor;
  }
  guardarSala();
  coresMudaram();
  desenharSala();
}

// Quem toca numa cor fica com ela também para depois. Na sala, quem não é o anfitrião já a usa
// enquanto espera a resposta dele, que só a troca se outro a tiver pegado antes
function escolherCor(cor) {
  salvar('cor', cor);
  if (sala?.lugar === 0) {
    darCor(0, cor);
    return;
  }
  if (sala?.lugar != null) {
    coresDaSala()[sala.lugar] = cor;
    guardarSala();
    for (const l of ligadas()) enviar(l, { tipo: 'cor', cor });
    coresMudaram();
  }
  desenharSala();
}

// Sem a fileira na página (um quebraCabeca.html antigo, ainda no cache, com este arquivo já
// novo), o jogo segue sem escolha de cor
function prepararCores() {
  $('cores')?.replaceChildren(...PALETA.map(({ cor, nome }) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'amostra';
    b.dataset.cor = cor;
    b.dataset.nome = nome;
    b.style.setProperty('--cor', cor);
    b.addEventListener('click', () => escolherCor(cor));
    return b;
  }));
}

// A cor deste aparelho marcada, e as dos outros da sala, que não dá para pegar
function desenharCores() {
  const minha = minhaCor();
  const ocupadas = sala?.lugar != null ? coresDosOutros(sala.lugar) : [];
  for (const b of $('cores')?.children ?? []) {
    const { cor, nome } = b.dataset, deOutro = ocupadas.includes(cor);
    b.setAttribute('aria-pressed', String(cor === minha));
    b.disabled = deOutro;
    b.title = deOutro ? `${nome} (de outra pessoa da sala)` : nome;
    b.setAttribute('aria-label', b.title);
  }
}

// ---------------------------------------------------------------- Tela

function textoDaSala() {
  if (sala.lugar !== 0 && juntos() && fotoRecebida() !== null) return textoRecebendo();
  if (sala.lugar !== 0 && juntos()) return 'Vocês estão montando o mesmo quebra-cabeça.';
  const aviso = textoDaConexao();
  if (aviso) return aviso;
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

// O botão "Conectar", a cor deste aparelho e a lista de quem está na sala
function desenharSalaDoGrupo() {
  // Quem está na sala: o próprio aparelho sempre, mesmo antes de se ligar
  const presentes = !sala ? [] : sala.presentes.includes(sala.lugar) || sala.lugar === null ? sala.presentes
    : [...sala.presentes, sala.lugar].sort((a, b) => a - b);
  $('bolinhas').replaceChildren(...presentes.map(bolinha));
  $('textoConectar').hidden = sala !== null;
  $('conectar').title = sala ? `Sala ${sala.codigo || '…'}` : 'Montar junto com outros aparelhos';
  $('conectar').setAttribute('aria-label', sala ? `Sala ${sala.codigo}, ${presentes.length} na sala` : 'Conectar');
  document.body.style.setProperty('--cor', emGrupo() && sala.lugar !== null ? corDe(sala.lugar) : corEscolhida() ?? '');
  desenharCores();
  // Quem entrou na sala não troca o quebra-cabeça
  $('modo').disabled = convidado();
  $('novo').disabled = convidado();
  if (!sala) return;
  $('jogadoresSala').replaceChildren(...presentes.map(lugar => {
    const item = document.createElement('li');
    item.append(bolinha(lugar), nomeDe(lugar));
    return item;
  }));
}

// O jogo chama antes de carregar a partida salva: se a página foi recarregada com a sala
// aberta, a partida a carregar é a do grupo
function prepararGrupo() {
  $('conectar').hidden = !SERVIDOR;
  prepararCores();
  $('conectar').addEventListener('click', () => {
    cancelarGesto();
    abrirJanelaSala();
  });
  prepararSala(JOGO_EM_GRUPO);
}
