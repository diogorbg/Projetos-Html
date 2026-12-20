// Servidor de salas do Jogo do Pontinho (Cloudflare Workers).
//
// Só apresenta um celular ao outro: entrega a cada um os dados de conexão que o outro enviou.
// Depois disso os dois conversam direto, por WebRTC, e o servidor não participa da partida.
//
//   wss://.../nova?segredo=S         cria uma sala e devolve o código
//   wss://.../sala/K7P4?segredo=S    entra na sala, ou volta para ela
//
// O segredo é sorteado por cada celular e marca o lugar dele. Com ele, quem perdeu a conexão
// volta para o mesmo lugar, e um terceiro aparelho não entra.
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

const VALIDADE = 4 * 60 * 60 * 1000;  // em ms, desde a última vez que alguém entrou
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
      return new Response('Servidor de salas do Jogo do Pontinho.');
    }
    const origem = pedido.headers.get('Origin');
    if (!ORIGENS.includes(origem) && !ORIGEM_LOCAL.test(origem)) {
      return new Response('Origem não permitida.', { status: 403 });
    }
    const segredo = url.searchParams.get('segredo') || '';
    if (!SEGREDO.test(segredo)) return new Response('Pedido inválido.', { status: 400 });

    const entrar = (codigo, nova) => env.SALAS.get(env.SALAS.idFromName(codigo))
      .fetch(`https://sala/?${new URLSearchParams({ codigo, segredo, nova })}`, { headers: pedido.headers });

    if (url.pathname === '/nova') {
      for (let tentativa = 0; tentativa < 5; tentativa++) {
        const resposta = await entrar(sortearCodigo(), true);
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
    const { codigo, segredo, nova } = Object.fromEntries(new URL(pedido.url).searchParams);
    const lugares = await this.ctx.storage.get('lugares') || []; // o segredo de cada jogador
    if (nova === 'true' && lugares.length) return new Response('Código em uso.', { status: 409 });
    if (nova !== 'true' && !lugares.length) return this.recusar(NAO_EXISTE, 'A sala não existe.');

    let lugar = lugares.indexOf(segredo);
    if (lugar < 0) {
      if (lugares.length === 2) return this.recusar(CHEIA, 'A sala está cheia.');
      lugar = lugares.push(segredo) - 1;
      await this.ctx.storage.put('lugares', lugares);
    }
    await this.ctx.storage.setAlarm(Date.now() + VALIDADE);

    for (const antigo of this.conexoes(lugar)) antigo.close(SUBSTITUIDA, 'Aberta em outro lugar.');
    const { 0: cliente, 1: servidor } = new WebSocketPair();
    this.ctx.acceptWebSocket(servidor, [String(lugar)]);
    servidor.send(JSON.stringify({ tipo: 'entrou', codigo, lugar }));

    // Com os dois presentes, a apresentação começa do zero. O número da tentativa permite
    // ignorar dados atrasados de uma tentativa anterior.
    const [outro] = this.conexoes(1 - lugar);
    if (outro) {
      const tentativa = (await this.ctx.storage.get('tentativa') || 0) + 1;
      await this.ctx.storage.put('tentativa', tentativa);
      for (const conexao of [servidor, outro]) conexao.send(JSON.stringify({ tipo: 'par', tentativa }));
    }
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

  // Tudo o que um celular manda vai, sem mudar nada, para o outro
  webSocketMessage(conexao, mensagem) {
    if (typeof mensagem !== 'string' || mensagem.length > TAMANHO_MAXIMO) {
      conexao.close(1009, 'Mensagem inválida.');
      return;
    }
    const lugar = Number(this.ctx.getTags(conexao)[0]);
    for (const outro of this.conexoes(1 - lugar)) outro.send(mensagem);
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
