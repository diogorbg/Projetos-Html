// Pedidos: nos jogos de dois, numa sala, desfazer e começar outra partida no meio da que está
// valendo precisam do "sim" do outro. Quem toca no botão manda um pedido; no outro celular, o
// botão da mesma ação fica amarelo, e tocar nele aceita. Quem pediu faz a ação, do mesmo jeito
// que sem o pedido, e a partida mudada vai para o outro como qualquer outra mudança.
//
// O pedido só vale na versão da partida em que foi feito (sala.versao): qualquer jogada ou
// mudança, de um ou de outro, acaba com ele, sem mensagem. Para recusar, basta jogar. Quem
// pediu cancela tocando de novo no botão. Se os dois pedem a mesma coisa ao mesmo tempo, vale
// a de quem criou a sala.
//
// É carregado depois de conexao.js e cores.js e antes do doisCelulares.js do jogo, que define
// emSala() (a sala tem uma partida dos dois). O jogo:
// - chama prepararPedidos(fazer, redesenhar) uma vez. fazer(acao, dados) faz neste celular a
//   ação que ele pediu, quando o outro aceita; redesenhar() põe os botões em dia;
// - chama tocarPedido(acao, dados) no toque do botão, numa sala, quando a ação precisa do outro.
//   Com "dados" (por exemplo, o tabuleiro escolhido), é sempre um pedido novo; sem eles, o
//   toque aceita o pedido do outro ou cancela o deste celular;
// - em aoReceber, chama pedidosAoReceber(mensagem), que diz se a mensagem era dos pedidos;
//   ao se ligar ao outro, pedidosAoLigar(l); ao sair da sala ou trocar de adversário, esquecerPedidos();
// - ao desenhar, usa pedi(acao) e pediram(acao), e desenharBotaoPedido(botao, acao).
//
// As ações são 'desfazer' e 'nova'. As mensagens são dos tipos "pedido" e "aceito".

const TITULOS_PEDIDO = {
  desfazer: 'O adversário pediu para desfazer a última jogada dele. Toque para aceitar.',
  nova: 'O adversário pediu para começar outra partida. Toque para aceitar.',
};
const TITULO_ESPERANDO = 'Esperando o adversário aceitar. Toque para cancelar.';

let pedidoFeito = null;    // { acao, versao, codigo, dados }: este celular pediu e espera o outro
let pedidoRecebido = null; // { acao, versao, codigo }: o outro pediu, e o botão da ação fica amarelo
let fazerPedido = () => { };
let redesenharPedidos = () => { };

const pedidoVale = p => p !== null && emSala() && p.versao === sala.versao && p.codigo === sala.codigo;
const pedi = acao => pedidoVale(pedidoFeito) && pedidoFeito.acao === acao;
const pediram = acao => !pedi(acao) && pedidoVale(pedidoRecebido) && pedidoRecebido.acao === acao;

function prepararPedidos(fazer, redesenhar) {
  fazerPedido = fazer;
  redesenharPedidos = redesenhar;
}

function esquecerPedidos() {
  pedidoFeito = pedidoRecebido = null;
}

function mandarPedido(acao) {
  if (conectado()) enviarATodos({ tipo: 'pedido', acao, versao: sala.versao });
}

function tocarPedido(acao, dados) {
  if (dados === undefined && pediram(acao)) {
    pedidoRecebido = null;
    if (conectado()) enviarATodos({ tipo: 'aceito', acao, versao: sala.versao });
  } else if (dados === undefined && pedi(acao)) {
    pedidoFeito = null;
    mandarPedido(null);
  } else {
    // Sem ligação, o pedido vai quando os celulares se acharem de novo (pedidosAoLigar)
    pedidoFeito = { acao, versao: sala.versao, codigo: sala.codigo, dados: dados ?? null };
    mandarPedido(acao);
  }
  redesenharPedidos();
}

// O outro pode ter recarregado a página e esquecido o pedido dele: se ainda valer, ele o manda de novo
function pedidosAoLigar(l) {
  pedidoRecebido = null;
  if (pedidoVale(pedidoFeito)) enviar(l, { tipo: 'pedido', acao: pedidoFeito.acao, versao: pedidoFeito.versao });
  redesenharPedidos();
}

function pedidosAoReceber(m) {
  if (m.tipo !== 'pedido' && m.tipo !== 'aceito') return false;
  if (!emSala() || m.acao !== null && !Object.hasOwn(TITULOS_PEDIDO, m.acao)) return true;
  if (m.tipo === 'aceito') {
    if (!pedi(m.acao) || m.versao !== sala.versao) return true;
    const { dados } = pedidoFeito;
    pedidoFeito = null;
    fazerPedido(m.acao, dados);
    redesenharPedidos();
    return true;
  }
  pedidoRecebido = m.acao === null || !Number.isInteger(m.versao) ? null
    : { acao: m.acao, versao: m.versao, codigo: sala.codigo };
  // Os dois pediram a mesma coisa ao mesmo tempo: quem criou a sala faz a dele
  if (sala.lugar === 0 && pedi(m.acao) && m.versao === sala.versao) {
    const { dados } = pedidoFeito;
    esquecerPedidos();
    fazerPedido(m.acao, dados);
  }
  redesenharPedidos();
  return true;
}

// Amarelo se o outro pediu, contornado se este celular pediu. O title (e o aria-label, nos
// botões só de ícone) explica o que o toque faz; fora disso, volta o de sempre
function desenharBotaoPedido(botao, acao) {
  const feito = pedi(acao);
  const recebido = pediram(acao);
  botao.classList.toggle('pedido', recebido);
  botao.classList.toggle('esperando', feito);
  for (const atributo of ['title', 'aria-label']) {
    const chave = atributo === 'title' ? 'tituloSemPedido' : 'rotuloSemPedido';
    if (!(chave in botao.dataset)) botao.dataset[chave] = botao.getAttribute(atributo) ?? '';
    const normal = botao.dataset[chave];
    const texto = recebido ? TITULOS_PEDIDO[acao] : feito ? TITULO_ESPERANDO : normal;
    if (atributo === 'aria-label' && !normal) continue; // o nome do botão é o texto dele
    if (texto) botao.setAttribute(atributo, texto);
    else botao.removeAttribute(atributo);
  }
}
