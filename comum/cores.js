// A cor de cada um numa sala, a fileira de cores da janela da sala e o botão "Jogar junto" da
// barra de cima (#conectar, com o estilo de sala.css). Serve à página inicial e a todos os jogos
// que jogam em vários aparelhos.
//
// A cor escolhida é deste aparelho, e vale para todos os jogos (CHAVE_COR, na localStorage).
// Numa sala, cada um pede a sua ao anfitrião, que decide, para não haver duas iguais entre os
// que estão na sala: se a pedida já é de outro, fica a que a pessoa tinha, ou a do lugar dela,
// ou a primeira livre. As cores de quem saiu continuam na sala (o placar do fim do
// Quebra-Cabeça ainda as mostra), mas ficam livres para quem pedir.
//
// O que se decide fica em sala.cores, guardado com o resto da sala pelo jogo. O jogo liga as
// cores à sala assim (veja emGrupo.js):
//   - prepararCores(aoMudar), uma vez: monta a fileira #cores (se a página tiver) e diz o que
//     fazer quando uma cor muda;
//   - em aoEntrar, coresAoEntrar(); em aoLigar(l), coresAoLigar(l);
//   - em aoReceber(l, mensagem), coresAoReceber(l, mensagem), que diz se a mensagem era das cores.
// As mensagens são { tipo: 'cor', cor } (o pedido) e { tipo: 'cores', cores } (a decisão).
//
// O botão: prepararBotaoSala(aoTocar), uma vez, põe nele o ícone e diz o que fazer ao tocar (sem
// dizer, abre a janela da sala). Depois, conexao.js o redesenha sempre que a sala muda.
//
// É carregado depois de conexao.js, e divide com ele e com o jogo as mesmas variáveis.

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
// Sem escolha, quem joga sozinho fica com o verde, e numa sala cada lugar tem a sua
const CORES = ['#3d8bff', '#ff8a1e', '#ff4fa3', '#b46bff', '#ffd21e', '#19d3da'];
const VERDE = PALETA[0].cor;
const CHAVE_COR = 'play.cor';
const CHAVE_COR_ANTIGA = 'quebraCabeca.cor'; // de quando só o Quebra-Cabeça tinha cores

let aoMudarCores = () => { };

const daPaleta = cor => PALETA.some(p => p.cor === cor) ? cor : null;

function corEscolhida() {
  try {
    return daPaleta(localStorage.getItem(CHAVE_COR)) ?? daPaleta(localStorage.getItem(CHAVE_COR_ANTIGA));
  } catch (e) {
    return null;
  }
}

function salvarCor(cor) {
  try {
    localStorage.setItem(CHAVE_COR, cor);
  } catch (e) { }
}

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
  aoMudarCores();
  desenharSala();
}

function receberCores(cores) {
  if (!cores || typeof cores !== 'object') return;
  sala.cores = {};
  for (const [lugar, cor] of Object.entries(cores)) {
    const n = Number(lugar);
    if (Number.isInteger(n) && n >= 0 && n < VAGAS_SALA && daPaleta(cor)) sala.cores[n] = cor;
  }
  guardarSala();
  aoMudarCores();
  desenharSala();
}

// Quem toca numa cor fica com ela também para depois. Na sala, quem não é o anfitrião já a usa
// enquanto espera a resposta dele, que só a troca se outro a tiver pegado antes
function escolherCor(cor) {
  salvarCor(cor);
  if (sala?.lugar === 0) {
    darCor(0, cor);
    return;
  }
  if (sala?.lugar != null) {
    coresDaSala()[sala.lugar] = cor;
    guardarSala();
    for (const l of ligadas()) enviar(l, { tipo: 'cor', cor });
    aoMudarCores();
  }
  desenharSala();
}

// ---------------------------------------------------------------- Ligação com a sala
// A cor que se pede numa sala é a que aparece marcada fora dela: sem escolha, o verde
const corPedida = () => corEscolhida() ?? VERDE;

// O anfitrião pega a cor que escolheu
function coresAoEntrar() {
  if (sala.lugar === 0) darCor(0, corPedida());
}

// Quem chega pede a cor que escolheu; o anfitrião conta a ele as cores de todos
function coresAoLigar(l) {
  if (sala.lugar !== 0) enviar(l, { tipo: 'cor', cor: corPedida() });
  else enviar(l, { tipo: 'cores', cores: coresDaSala() });
}

function coresAoReceber(l, recebido) {
  if (recebido.tipo === 'cor') {
    if (sala.lugar === 0) darCor(l.com, recebido.cor);
    return true;
  }
  if (recebido.tipo === 'cores') {
    if (sala.lugar !== 0) receberCores(recebido.cores);
    return true;
  }
  return false;
}

// ---------------------------------------------------------------- Tela
// Sem a fileira na página (uma página antiga, ainda no cache, com este arquivo já novo), segue
// sem escolha de cor
function prepararCores(aoMudar = () => { }) {
  aoMudarCores = aoMudar;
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
  desenharCores();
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

function bolinha(lugar) {
  const b = document.createElement('span');
  b.className = 'pessoa';
  b.style.setProperty('--cor', corDe(lugar));
  return b;
}

function nomeDe(lugar) {
  if (lugar === sala.lugar) return 'Você';
  return lugar === 0 ? 'Quem criou a sala' : `Jogador ${lugar + 1}`;
}

// Quem está na sala, contando este aparelho mesmo antes de ele se ligar
function presentesNaSala() {
  if (!sala) return [];
  if (sala.lugar === null || sala.presentes.includes(sala.lugar)) return sala.presentes;
  return [...sala.presentes, sala.lugar].sort((a, b) => a - b);
}

// A lista de quem está na sala, com as cores e os nomes, em #jogadoresSala
function desenharPresentes() {
  const presentes = presentesNaSala();
  $('jogadoresSala')?.replaceChildren(...presentes.map(lugar => {
    const item = document.createElement('li');
    item.append(bolinha(lugar), nomeDe(lugar));
    return item;
  }));
  desenharCores();
  return presentes;
}

// ---------------------------------------------------------------- Botão "Jogar junto"
const ICONE_SALA = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="7" cy="6.5" r="3" />' +
  '<path d="M1.5 17.5c0-3.2 2.5-5.5 5.5-5.5s5.5 2.3 5.5 5.5M13.5 3.8a3 3 0 0 1 0 5.4M15.5 12.3c1.8.8 3 2.7 3 5.2" /></svg>';

// Sem servidor, o botão continua escondido
function prepararBotaoSala(aoTocar = abrirJanelaSala) {
  const botao = $('conectar');
  if (!botao) return;
  botao.type = 'button';
  botao.innerHTML = ICONE_SALA + '<span class="pessoas"></span>';
  botao.hidden = !SERVIDOR;
  botao.addEventListener('click', () => aoTocar());
  desenharBotaoSala();
}

// O ícone, com a cor deste aparelho numa sala, e uma bolinha para cada um dos outros que este
// aparelho conhece: cheia para quem está nesta página, vazada para quem está em outro jogo
function desenharBotaoSala() {
  const botao = $('conectar');
  const pessoas = botao?.querySelector('.pessoas');
  if (!pessoas) return;
  const naSala = sala !== null;
  botao.classList.toggle('naSala', naSala);
  if (naSala) botao.style.setProperty('--cor-sala', minhaCor());
  else botao.style.removeProperty('--cor-sala');
  const aqui = naSala ? presentesNaSala().filter(lugar => lugar !== sala.lugar) : [];
  const longe = naSala ? emOutrosJogos().map(o => o.lugar).filter(lugar => !aqui.includes(lugar)) : [];
  pessoas.replaceChildren(...aqui.map(bolinha), ...longe.map(lugar => {
    const b = bolinha(lugar);
    b.classList.add('longe');
    return b;
  }));
  const contas = [];
  if (aqui.length) contas.push(`${aqui.length} ${aqui.length === 1 ? 'pessoa' : 'pessoas'} aqui`);
  if (longe.length) contas.push(`${longe.length} em outro jogo`);
  const texto = !naSala ? 'Jogar junto' : `Jogar junto: sala ${sala.codigo || '…'}${contas.length ? `, ${contas.join(' e ')}` : ''}`;
  botao.title = texto;
  botao.setAttribute('aria-label', texto);
}
