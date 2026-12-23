# Servidor de salas

Apresenta os aparelhos uns aos outros, para jogar em mais de um: o Jogo do Pontinho em dois celulares e o Quebra-Cabeça montado em grupo. Depois que eles se ligam, a conversa é direta, pela rede local, e o servidor não participa da partida. Ele guarda só o código da sala e a marca de cada jogador, por até 4 horas.

Uma sala tem de 2 a 6 vagas, escolhidas por quem a cria; sem escolha, são 2, como no Pontinho. Quem cria a sala é o anfitrião, e cada um que entra é apresentado só a ele: as ligações formam uma estrela, com o anfitrião no meio.

## Publicar

Você precisa do [Node.js](https://nodejs.org) e de uma conta gratuita na [Cloudflare](https://dash.cloudflare.com/sign-up). Nesta pasta:

```
npx wrangler login
npx wrangler deploy
```

O primeiro comando abre o navegador para você autorizar. O segundo mostra o endereço do servidor, parecido com `https://pontinho.seu-nome.workers.dev`. Abrindo esse endereço no navegador, deve aparecer "Servidor de salas dos jogos em vários aparelhos."

O endereço continua com o nome `pontinho`, que vem do `wrangler.toml`. Trocar o nome muda o endereço, e os jogos teriam de ser atualizados.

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
