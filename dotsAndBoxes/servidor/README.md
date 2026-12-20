# Servidor de salas do Jogo do Pontinho

Apresenta um celular ao outro, para jogar em dois aparelhos. Depois que eles se ligam, a conversa é direta, pela rede local, e o servidor não participa da partida. Ele guarda só o código da sala e a marca de cada jogador, por até 4 horas.

## Publicar

Você precisa do [Node.js](https://nodejs.org) e de uma conta gratuita na [Cloudflare](https://dash.cloudflare.com/sign-up). Nesta pasta:

```
npx wrangler login
npx wrangler deploy
```

O primeiro comando abre o navegador para você autorizar. O segundo mostra o endereço do servidor, parecido com `https://pontinho.seu-nome.workers.dev`. Abrindo esse endereço no navegador, deve aparecer "Servidor de salas do Jogo do Pontinho."

Em `doisCelulares.js`, na pasta do jogo, preencha o endereço, trocando `https` por `wss`:

```js
const SERVIDOR = 'wss://pontinho.seu-nome.workers.dev';
```

Enquanto ele estiver vazio, o botão "Dois celulares" não aparece, e o resto do jogo funciona normalmente.

Se o jogo for publicado em outro site, inclua o endereço em `ORIGENS`, no `sala.js`, e publique de novo.

## Testar no computador

```
npx wrangler dev
```

Use `const SERVIDOR = 'ws://localhost:8787';` e abra o jogo em duas abas.
