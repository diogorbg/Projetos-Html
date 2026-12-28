// Servidor de salas dos jogos em vários aparelhos (Cloudflare Workers).
//
// Só apresenta os aparelhos uns aos outros: entrega a cada um os dados de conexão que o outro
// enviou. Depois disso eles conversam direto, por WebRTC, e o servidor não participa da partida.
//
//   wss://.../nova?segredo=S&vagas=6   cria uma sala e devolve o código (vagas: de 2 a 6; sem ela, 2)
//   wss://.../sala/K7P4?segredo=S      entra na sala, ou volta para ela
//
// O segredo é sorteado por cada aparelho e marca o lugar dele. Com ele, quem perdeu a conexão
// volta para o mesmo lugar, e um aparelho a mais não entra. Quem sai da sala de propósito deixa
// o lugar livre, e o próximo que entrar fica com ele (o menor livre); o lugar 0 nunca fica livre.
//
// Quem erra muitos códigos seguidos fica um tempo sem poder entrar em salas novas para ele
// (o Porteiro, no fim do arquivo), para ninguém achar a sala dos outros tentando códigos.
//
// As ligações são em estrela: quem criou a sala fica no lugar 0, o anfitrião, e cada um que
// entra é apresentado só a ele. Com duas vagas, como no Jogo do Pontinho, dá no mesmo que antes.
//
// Mensagens que o servidor manda:
//   { tipo: 'entrou', codigo, lugar, vagas }   ao entrar
//   { tipo: 'par', tentativa, com }            o aparelho do lugar "com" está pronto para ligar
// Os dados de conexão que um aparelho manda levam "para" (o lugar de destino) e chegam ao outro
// com "de". Sem "para", vão do anfitrião ao lugar 1, ou de qualquer outro ao anfitrião.
// Mensagens que o servidor recebe e não repassa:
//   { tipo: 'renovar' }                        adia a validade da sala
//   { tipo: 'sair' }                           quem manda saiu, e o lugar dele fica livre
//   { tipo: 'liberar', lugar }                 do anfitrião: quem estava no lugar saiu
// Os jogos mandam "sair" e "liberar" com "para" igual ao próprio lugar, que antes era ignorado.
import { DurableObject } from 'cloudflare:workers';

const ORIGENS = [
  'https://diogorbg.github.io',
  'null' // o arquivo aberto direto do computador
];
const ORIGEM_LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sem I, L, O, 0 e 1, que se confundem
const TAMANHO_CODIGO = 4;
const CODIGO = new RegExp(`^/sala/([${LETRAS}]{${TAMANHO_CODIGO}})$`);
const SEGREDO = /^[0-9a-f]{32}$/;
const VAGAS_PADRAO = 2;
const VAGAS_MAXIMO = 6;

const VALIDADE = 4 * 60 * 60 * 1000;  // em ms, desde a última vez que alguém entrou ou renovou
const TAMANHO_MAXIMO = 16 * 1024;     // os dados de conexão têm cerca de 1 KB

// O navegador não mostra à página o motivo de um WebSocket recusado. Por isso a conexão é
// aceita e fechada em seguida com um destes números, que o jogo sabe explicar.
const SUBSTITUIDA = 4000;
const NAO_EXISTE = 4404;
const CHEIA = 4409;
const MUITAS_TENTATIVAS = 4429;

// Entradas recusadas (sala que não existe ou cheia) que um endereço pode ter na janela de tempo.
// Passado o limite, ele só volta às salas onde já tem lugar, até as recusas antigas saírem da janela.
const ERROS_PERMITIDOS = 10;
const JANELA_ERROS = 10 * 60 * 1000;

export default {
  async fetch(pedido, env, ctx) {
    const url = new URL(pedido.url);
    if (pedido.headers.get('Upgrade') !== 'websocket') {
      return new Response('Servidor de salas dos jogos em vários aparelhos.');
    }
    const origem = pedido.headers.get('Origin');
    if (!ORIGENS.includes(origem) && !ORIGEM_LOCAL.test(origem)) {
      return new Response('Origem não permitida.', { status: 403 });
    }
    const segredo = url.searchParams.get('segredo') || '';
    if (!SEGREDO.test(segredo)) return new Response('Pedido inválido.', { status: 400 });

    const entrar = (codigo, nova, vagas = '', bloqueado = false) => env.SALAS.get(env.SALAS.idFromName(codigo))
      .fetch(`https://sala/?${new URLSearchParams({ codigo, segredo, nova, vagas, bloqueado })}`, { headers: pedido.headers });

    if (url.pathname === '/nova') {
      const pedidas = Number(url.searchParams.get('vagas') || VAGAS_PADRAO);
      if (!Number.isInteger(pedidas) || pedidas < 2 || pedidas > VAGAS_MAXIMO) {
        return new Response('Pedido inválido.', { status: 400 });
      }
      for (let tentativa = 0; tentativa < 5; tentativa++) {
        const resposta = await entrar(sortearCodigo(), true, pedidas);
        if (resposta.status !== 409) return resposta;
      }
      return new Response('Nenhum código livre.', { status: 503 });
    }
    const sala = url.pathname.match(CODIGO);
    if (!sala) return new Response('Não encontrado.', { status: 404 });

    const porteiro = env.PORTEIROS.get(env.PORTEIROS.idFromName(endereco(pedido)));
    const resposta = await entrar(sala[1], false, '', await porteiro.bloqueado());
    const recusa = Number(resposta.headers.get('X-Recusa'));
    if (recusa === NAO_EXISTE || recusa === CHEIA) ctx.waitUntil(porteiro.errou());
    return new Response(null, { status: 101, webSocket: resposta.webSocket });
  }
};

// Quem pede: o endereço IPv4 inteiro, ou os primeiros 64 bits do IPv6, porque uma casa costuma
// receber um bloco inteiro deles e poderia trocar de endereço a cada tentativa
function endereco(pedido) {
  const ip = pedido.headers.get('CF-Connecting-IP') || 'local';
  if (!ip.includes(':')) return ip;
  const [inicio, fim = ''] = ip.split('::');
  const partes = inicio.split(':').filter(Boolean);
  const resto = fim.split(':').filter(Boolean);
  const cheio = [...partes, ...Array(Math.max(0, 8 - partes.length - resto.length)).fill('0'), ...resto];
  return cheio.slice(0, 4).map(p => p.toLowerCase().replace(/^0+(?=.)/, '')).join(':') + '::/64';
}

function sortearCodigo() {
  const sorteio = crypto.getRandomValues(new Uint32Array(TAMANHO_CODIGO));
  return Array.from(sorteio, n => LETRAS[n % LETRAS.length]).join('');
}

// Entre uma mensagem e outra, a Cloudflare pode tirar a sala da memória sem derrubar as
// conexões. Por isso nada fica em variáveis: os lugares estão no armazenamento, e cada conexão
// leva uma etiqueta com o número do seu lugar.
export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // Responde sem acordar a sala; serve para a rede não derrubar quem está esperando
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(pedido) {
    const { codigo, segredo, nova, vagas: pedidas, bloqueado } = Object.fromEntries(new URL(pedido.url).searchParams);
    const guardado = await this.ctx.storage.get(['lugares', 'vagas', 'tentativa']);
    const lugares = guardado.get('lugares') || []; // o segredo de cada jogador, ou null num lugar livre
    // Bloqueado, só volta quem já tem lugar. A resposta é a mesma exista a sala ou não
    if (bloqueado === 'true' && !lugares.includes(segredo)) {
      return this.recusar(MUITAS_TENTATIVAS, 'Muitas tentativas.');
    }
    if (nova === 'true' && lugares.length) return new Response('Código em uso.', { status: 409 });
    if (nova !== 'true' && !lugares.length) return this.recusar(NAO_EXISTE, 'A sala não existe.');
    // As salas criadas antes de haver vagas não as guardaram, e eram de dois
    const vagas = nova === 'true' ? Number(pedidas) : guardado.get('vagas') || VAGAS_PADRAO;

    let lugar = lugares.indexOf(segredo);
    if (lugar < 0) {
      if (lugares.filter(Boolean).length >= vagas) return this.recusar(CHEIA, 'A sala está cheia.');
      lugar = lugares.indexOf(null);
      if (lugar < 0) lugar = lugares.length;
      lugares[lugar] = segredo;
      await this.ctx.storage.put({ lugares, vagas });
    }
    await this.ctx.storage.setAlarm(Date.now() + VALIDADE);

    for (const antigo of this.conexoes(lugar)) antigo.close(SUBSTITUIDA, 'Aberta em outro lugar.');
    const { 0: cliente, 1: servidor } = new WebSocketPair();
    this.ctx.acceptWebSocket(servidor, [String(lugar)]);
    servidor.send(JSON.stringify({ tipo: 'entrou', codigo, lugar, vagas }));

    // Quem chega é apresentado a quem está do outro lado da estrela: o anfitrião a todos os
    // presentes, os outros só ao anfitrião. Cada apresentação começa do zero, e o número da
    // tentativa permite ignorar dados atrasados de uma anterior.
    const lados = lugar === 0 ? lugares.flatMap((ocupado, outro) => ocupado && outro > 0 ? [outro] : []) : [0];
    let tentativa = guardado.get('tentativa') || 0;
    for (const com of lados) {
      const [outro] = this.conexoes(com);
      if (!outro) continue;
      tentativa++;
      servidor.send(JSON.stringify({ tipo: 'par', tentativa, com }));
      outro.send(JSON.stringify({ tipo: 'par', tentativa, com: lugar }));
    }
    if (tentativa !== guardado.get('tentativa')) await this.ctx.storage.put('tentativa', tentativa);
    return new Response(null, { status: 101, webSocket: cliente });
  }

  conexoes(lugar) {
    return this.ctx.getWebSockets(String(lugar)).filter(c => c.readyState === WebSocket.OPEN);
  }

  // O número vai também num cabeçalho, para a entrada saber que foi recusada e contar ao Porteiro
  recusar(numero, motivo) {
    const { 0: cliente, 1: servidor } = new WebSocketPair();
    servidor.accept();
    servidor.close(numero, motivo);
    return new Response(null, { status: 101, webSocket: cliente, headers: { 'X-Recusa': String(numero) } });
  }

  // O que um aparelho manda vai, com "de" acrescentado, para o lugar em "para". O aviso
  // { tipo: 'renovar' } não vai a ninguém: só adia a validade da sala, para ela não sumir com
  // a partida em andamento (o 'ping' não serve, porque é respondido sem acordar a sala)
  async webSocketMessage(conexao, mensagem) {
    let recebido = null;
    try {
      if (typeof mensagem === 'string' && mensagem.length <= TAMANHO_MAXIMO) recebido = JSON.parse(mensagem);
    } catch (e) { }
    if (typeof recebido !== 'object' || recebido === null || Array.isArray(recebido)) {
      conexao.close(1009, 'Mensagem inválida.');
      return;
    }
    if (recebido.tipo === 'renovar') {
      await this.ctx.storage.setAlarm(Date.now() + VALIDADE);
      return;
    }
    const de = Number(this.ctx.getTags(conexao)[0]);
    if (recebido.tipo === 'sair') {
      await this.liberar(de);
      return;
    }
    if (recebido.tipo === 'liberar') {
      if (de === 0) await this.liberar(recebido.lugar);
      return;
    }
    const para = recebido.para ?? (de === 0 ? 1 : 0);
    if (!Number.isInteger(para) || para === de) return;
    const repasse = JSON.stringify({ ...recebido, para, de });
    for (const outro of this.conexoes(para)) outro.send(repasse);
  }

  // O lugar fica livre para o próximo que entrar, e quem ainda estiver nele é desligado
  async liberar(lugar) {
    if (!Number.isInteger(lugar) || lugar <= 0) return;
    const lugares = (await this.ctx.storage.get('lugares')) || [];
    if (!lugares[lugar]) return;
    lugares[lugar] = null;
    await this.ctx.storage.put('lugares', lugares);
    for (const conexao of this.conexoes(lugar)) conexao.close(1000, 'Saiu da sala.');
  }

  webSocketClose(conexao) {
    try {
      conexao.close(1000);
    } catch (e) { } // já estava fechada
  }

  // Passada a validade, a sala some e o código volta a ficar livre
  async alarm() {
    for (const conexao of this.ctx.getWebSockets()) conexao.close(NAO_EXISTE, 'A sala expirou.');
    await this.ctx.storage.deleteAll();
  }
}

// Um Porteiro para cada endereço: guarda quando ele teve uma entrada recusada
export class Porteiro extends DurableObject {
  async recentes() {
    const desde = Date.now() - JANELA_ERROS;
    return ((await this.ctx.storage.get('erros')) || []).filter(quando => quando > desde);
  }

  async bloqueado() {
    return (await this.recentes()).length >= ERROS_PERMITIDOS;
  }

  async errou() {
    const erros = [...(await this.recentes()), Date.now()].slice(-ERROS_PERMITIDOS);
    await this.ctx.storage.put('erros', erros);
    await this.ctx.storage.setAlarm(Date.now() + JANELA_ERROS);
  }

  // Sem erros na janela, o Porteiro esquece o endereço
  async alarm() {
    await this.ctx.storage.deleteAll();
  }
}
