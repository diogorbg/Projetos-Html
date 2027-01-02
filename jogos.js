// Lista de jogos do Play. É lida pela página inicial (index.html) e pelo service worker (sw.js).
//
// Para adicionar um jogo: inclua uma entrada aqui. O service worker guarda para uso offline
// a página, o icon.svg da pasta e os arquivos listados em "arquivos" (caminhos relativos à pasta do jogo).
//
// Ao publicar mudanças, troque a VERSAO: assim o service worker baixa tudo de novo de uma vez.
// Sem trocar, cada arquivo se atualiza sozinho, mas só na visita seguinte à que o baixou.

const VERSAO = '2027-01-01.6';

const JOGOS = [
  {
    nome: 'Bingo',
    pagina: 'bingo/bingo.html',
    descricao: 'Sorteio para exibir no telão, em tela cheia.',
    arquivos: [],
  },
  {
    nome: 'Resta Um',
    pagina: 'restaUm/restaUm.html',
    descricao: 'Coma as peças até sobrar só uma. Tem tabuleiro triangular também.',
    arquivos: [],
  },
  {
    nome: 'Jogo do Pontinho',
    pagina: 'dotsAndBoxes/dotsAndBoxes.html',
    descricao: 'Ligue os pontos e feche quadrados. A dois, em dois celulares ou contra o computador.',
    arquivos: ['../comum/qrCode.js', '../comum/conexao.js', '../comum/cores.js', '../comum/pedidos.js', '../comum/sala.css', 'doisCelulares.js'],
  },
  {
    nome: 'Adedonha',
    pagina: 'adedonha/adedonha.html',
    descricao: 'Ficha do apresentador: sorteie o tema e controle o tempo de cada um.',
    arquivos: ['dados_paises.js', 'dados_animais.js', 'dados_animais_novo.js'],
  },
  {
    nome: 'Velha Come-Come',
    pagina: 'velha/velha.html',
    descricao: 'Jogo da velha em que as peças maiores comem as menores.',
    arquivos: [],
  },
  {
    nome: 'Ball Sort',
    pagina: 'ballSort/ballSort.html',
    descricao: 'Separe as bolinhas coloridas, uma cor por tubo.',
    arquivos: [],
  },
  {
    nome: 'Quebra-Cabeça',
    pagina: 'quebraCabeca/quebraCabeca.html',
    descricao: 'Arraste as peças até encaixar. Com dentes, mosaico ou colmeia.',
    arquivos: [
      '../comum/qrCode.js', '../comum/conexao.js', '../comum/cores.js', '../comum/sala.css', 'emGrupo.js',
      'imagens/familiaPicnic.webp', 'imagens/cachorroFofo.webp', 'imagens/gatoFofo.webp',
      'imagens/praia.webp', 'imagens/elefante.webp', 'imagens/halloween.webp',
      'imagens/caminhada.webp', 'imagens/trilha.webp', 'imagens/fundoMar.webp', 'imagens/passaro.webp',
    ],
  },
  {
    nome: 'Torre de Hanói',
    pagina: 'torreHanoi/torreHanoi.html',
    descricao: 'Passe a torre de pino em pino, nunca um disco sobre um menor.',
    arquivos: [],
  },
  {
    nome: 'Block Puzzle',
    pagina: 'blockPuzzle/blockPuzzle.html',
    descricao: 'Encaixe todas as peças até não sobrar nenhuma casa vazia.',
    arquivos: [],
  },
  {
    nome: 'Sumô de Bolinhas',
    pagina: 'sumoBolinhas/sumoBolinhas.html',
    descricao: 'Empurre 6 bolinhas do adversário para fora da arena. A dois, em dois celulares ou contra o computador.',
    arquivos: ['../comum/qrCode.js', '../comum/conexao.js', '../comum/cores.js', '../comum/pedidos.js', '../comum/sala.css', 'doisCelulares.js'],
  },
  {
    nome: 'Sinuca',
    pagina: 'sinuca/sinuca.html',
    descricao: 'Par ou ímpar, com a bola 1 no final ou sem ela, e com bolas normais ou grandes. A dois, em dois celulares ou contra o computador.',
    arquivos: ['../comum/qrCode.js', '../comum/conexao.js', '../comum/cores.js', '../comum/pedidos.js', '../comum/sala.css', 'doisCelulares.js'],
  },
  {
    nome: 'Futebol de Botão',
    pagina: 'futebolBotao/futebolBotao.html',
    descricao: 'Puxe o botão como um estilingue e solte. 5 botões e um goleiro, a dois, em dois celulares ou contra o computador.',
    arquivos: ['../comum/qrCode.js', '../comum/conexao.js', '../comum/cores.js', '../comum/pedidos.js', '../comum/sala.css', 'doisCelulares.js'],
  },
  {
    nome: 'CORreria Express',
    pagina: 'correriaExpress/correriaExpress.html',
    descricao: 'Tire os veículos do pátio e carregue cada um com as caixas da sua cor, que rodam na esteira.',
    arquivos: [],
  },
  {
    nome: '2048',
    pagina: 'jogo2048/jogo2048.html',
    descricao: 'Deslize e junte os números iguais até chegar a 2048. De 3×3 a 6×6.',
    arquivos: [],
  },
  {
    nome: 'Caça-Vaga',
    pagina: 'cacaVaga/cacaVaga.html',
    descricao: 'Mande os carros para a rotatória e junte os da mesma cor em cada rua.',
    arquivos: [],
  },
];

// Todos os arquivos de um jogo, com o caminho a partir da raiz do Play
function arquivosDoJogo(jogo) {
  const pasta = jogo.pagina.slice(0, jogo.pagina.lastIndexOf('/') + 1);
  return [jogo.pagina, pasta + 'icon.svg', ...jogo.arquivos.map(arquivo => pasta + arquivo)];
}
