// Servidor de salas dos jogos em vários aparelhos (Cloudflare Workers).
//
// Só apresenta os aparelhos uns aos outros: entrega a cada um os dados de conexão que o outro
// enviou. Depois disso eles conversam direto, por WebRTC, e o servidor não participa da partida.
//
//   wss://.../nova?segredo=S&vagas=6   cria uma sala e devolve o código (vagas: de 2 a 6; sem ela, 2)
//   wss://.../sala/K7P4?segredo=S      entra na sala, ou volta para ela
//
// O segredo é sorteado por cada aparelho e marca o lugar dele. Com ele, quem perdeu a conexão
// volta para o mesmo lugar, e um aparelho a mais não entra.
//
// As ligações são em estrela: quem criou a sala fica no lugar 0, o anfitrião, e cada um que
// entra é apresentado só a ele. Com duas vagas, como no Jogo do Pontinho, dá no mesmo que antes.
//
// Mensagens que o servidor manda:
//   { tipo: 'entrou', codigo, lugar, vagas }   ao entrar
//   { tipo: 'par', tentativa, com }            o aparelho do lugar "com" está pronto para ligar
// Os dados de conexão que um aparelho manda levam "para" (o lugar de destino) e chegam ao outro
// com "de". Sem "para", vão do anfitrião ao lugar 1, ou de qualquer outro ao anfitrião.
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

export default {
  async fetch(pedido, env) {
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

    const entrar = (codigo, nova, vagas = '') => env.SALAS.get(env.SALAS.idFromName(codigo))
      .fetch(`https://sala/?${new URLSearchParams({ codigo, segredo, nova, vagas })}`, { headers: pedido.headers });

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
    return sala ? entrar(sala[1], false) : new Response('Não encontrado.', { status: 404 });
  }
};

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
    const { codigo, segredo, nova, vagas: pedidas } = Object.fromEntries(new URL(pedido.url).searchParams);
    const guardado = await this.ctx.storage.get(['lugares', 'vagas', 'tentativa']);
    const lugares = guardado.get('lugares') || []; // o segredo de cada jogador
    if (nova === 'true' && lugares.length) return new Response('Código em uso.', { status: 409 });
    if (nova !== 'true' && !lugares.length) return this.recusar(NAO_EXISTE, 'A sala não existe.');
    // As salas criadas antes de haver vagas não as guardaram, e eram de dois
    const vagas = nova === 'true' ? Number(pedidas) : guardado.get('vagas') || VAGAS_PADRAO;

    let lugar = lugares.indexOf(segredo);
    if (lugar < 0) {
      if (lugares.length >= vagas) return this.recusar(CHEIA, 'A sala está cheia.');
      lugar = lugares.push(segredo) - 1;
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
    const lados = lugar === 0 ? lugares.map((_, outro) => outro).slice(1) : [0];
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

  recusar(numero, motivo) {
    const { 0: cliente, 1: servidor } = new WebSocketPair();
    servidor.accept();
    servidor.close(numero, motivo);
    return new Response(null, { status: 101, webSocket: cliente });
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
    const para = recebido.para ?? (de === 0 ? 1 : 0);
    if (!Number.isInteger(para) || para === de) return;
    const repasse = JSON.stringify({ ...recebido, para, de });
    for (const outro of this.conexoes(para)) outro.send(repasse);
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
