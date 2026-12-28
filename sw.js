// Service worker do Play. Fica na raiz, então cuida de todos os jogos das subpastas.
// A lista do que guardar para uso offline vem de jogos.js.

importScripts('jogos.js');

const CACHE = 'play-' + VERSAO;

const ARQUIVOS_DO_PLAY = ['./', 'index.html', 'jogos.js', 'comum/qrCode.js', 'comum/conexao.js', 'comum/cores.js', 'comum/sala.css',
  'manifest.webmanifest', 'icon.svg', 'icon192.png', 'icon512.png'];

// Ao instalar, baixa tudo da rede (ignorando o cache HTTP) para o jogo funcionar offline mesmo que nunca tenha sido aberto
self.addEventListener('install', evento => {
  evento.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const urls = [...ARQUIVOS_DO_PLAY, ...JOGOS.flatMap(arquivosDoJogo)];
    // Um arquivo que falhe não impede o resto; ele é baixado de novo quando for usado
    const resultados = await Promise.allSettled(urls.map(url => cache.add(new Request(url, { cache: 'reload' }))));
    resultados.forEach((resultado, i) => {
      if (resultado.status === 'rejected') console.warn('Play: não consegui guardar', urls[i], resultado.reason);
    });
    await self.skipWaiting();
  })());
});

// Ao ativar, apaga os caches de versões anteriores
self.addEventListener('activate', evento => {
  evento.waitUntil((async () => {
    const nomes = await caches.keys();
    await Promise.all(nomes.filter(nome => nome.startsWith('play-') && nome !== CACHE).map(nome => caches.delete(nome)));
    await self.clients.claim();
  })());
});

// Responde com o que está guardado (rápido e offline) e atualiza o guardado pela rede em segundo plano
self.addEventListener('fetch', evento => {
  const pedido = evento.request;
  const url = new URL(pedido.url);
  // Só arquivos deste site; o servidor do jogo em dois celulares, por exemplo, passa direto
  if (pedido.method !== 'GET' || url.origin !== location.origin) return;

  // Endereços com ?parâmetros (como o convite do jogo em dois celulares) usam o mesmo arquivo guardado
  url.search = '';
  url.hash = '';
  const chave = url.href;

  evento.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const guardado = await cache.match(chave);
    const daRede = fetch(pedido).then(resposta => {
      if (resposta.status === 200) cache.put(chave, resposta.clone());
      return resposta;
    });
    if (guardado) {
      evento.waitUntil(daRede.catch(() => {}));
      return guardado;
    }
    return daRede;
  })());
});
