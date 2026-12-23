# Servidor de salas

Apresenta os aparelhos uns aos outros, para jogar em mais de um: o Jogo do Pontinho em dois celulares e o Quebra-Cabeça montado em grupo. Depois que eles se ligam, a conversa vai direto de um aparelho ao outro, e o servidor não participa da partida. Ele guarda só o código da sala e a marca de cada jogador, por até 4 horas.

Uma sala tem de 2 a 6 vagas, escolhidas por quem a cria; sem escolha, são 2, como no Pontinho. Quem cria a sala é o anfitrião, e cada um que entra é apresentado só a ele: as ligações formam uma estrela, com o anfitrião no meio.

## Códigos errados

Para ninguém achar a sala dos outros tentando códigos, cada endereço pode ter 10 entradas recusadas (sala que não existe ou cheia) a cada 10 minutos. Passado esse limite, o servidor responde "muitas tentativas" a qualquer código, exista a sala ou não, até as recusas antigas saírem da janela. Quem já tem lugar numa sala continua podendo voltar para ela, e criar sala continua livre. No IPv6, contam juntos os endereços do mesmo bloco /64, que costuma ser o de uma casa inteira.

Quem conta é o `Porteiro`, um Durable Object para cada endereço, que guarda só os horários das recusas e se apaga quando a janela passa. Os números ficam em `ERROS_PERMITIDOS` e `JANELA_ERROS`, no `sala.js`.

## Publicar

Você precisa do [Node.js](https://nodejs.org) e de uma conta gratuita na [Cloudflare](https://dash.cloudflare.com/sign-up). Nesta pasta:

```
npx wrangler login
npx wrangler deploy
```

O primeiro comando abre o navegador para você autorizar. O segundo mostra o endereço do servidor, parecido com `https://pontinho.seu-nome.workers.dev`. Abrindo esse endereço no navegador, deve aparecer "Servidor de salas dos jogos em vários aparelhos."

O endereço continua com o nome `pontinho`, que vem do `wrangler.toml`. Trocar o nome muda o endereço, e os jogos teriam de ser atualizados.

Em `comum/conexao.js`, na raiz do projeto, preencha o endereço, trocando `https` por `wss`. Ele vale para todos os jogos:

```js
const SERVIDOR = 'wss://pontinho.seu-nome.workers.dev';
```

Enquanto ele estiver vazio, os botões "Dois celulares" e "Conectar" não aparecem, e o resto dos jogos funciona normalmente.

Se o jogo for publicado em outro site, inclua o endereço em `ORIGENS`, no `sala.js`, e publique de novo.

## Testar no computador

```
npx wrangler dev
```

Use `const SERVIDOR = 'ws://localhost:8787';` e abra o jogo em duas abas.
