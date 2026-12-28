# Servidor de salas

Apresenta os aparelhos uns aos outros, para jogar em mais de um: o Jogo do Pontinho e a Sinuca em dois celulares, e o Quebra-Cabeça montado em grupo. Depois que eles se ligam, a conversa vai direto de um aparelho ao outro, por WebRTC, e o servidor não participa da partida.

Do lado dos jogos, quem conversa com o servidor é o [conexao.js](../comum/conexao.js), na pasta `comum`, que todos os jogos usam. O [README de lá](../comum/README.md) explica como um jogo novo pode usá-lo.

## Como funciona

Uma sala tem de 2 a 6 vagas, escolhidas por quem a cria; sem escolha, são 2. Os jogos pedem sempre 6, porque a sala é a mesma para todos eles (veja o [README do comum](../comum/README.md#uma-sala-para-todos-os-jogos)). Quem cria a sala é o anfitrião, e cada um que entra é apresentado só a ele: as ligações formam uma estrela, com o anfitrião no meio.

- **Código:** 4 letras ou números, sem os que se confundem (I, L, O, 0 e 1).
- **Lugar de cada um:** cada aparelho sorteia um segredo e o manda ao entrar. Com ele, quem perdeu a conexão ou recarregou a página volta para o mesmo lugar, e um aparelho a mais não entra. Quem sai da sala de propósito deixa o lugar livre (ele mesmo avisa, se ainda fala com o servidor, ou o anfitrião avisa por ele), e o próximo que entrar fica com o menor lugar livre. O lugar 0, do anfitrião, nunca fica livre.
- **O que fica guardado:** só os segredos de cada lugar e o número de vagas. Os dados de conexão passam direto de um aparelho ao outro, sem ficar gravados.
- **Validade:** a sala some 4 horas depois da última entrada. Durante a partida, o anfitrião continua ligado ao servidor, para receber quem chegar depois, e avisa a cada 30 minutos que a sala continua em uso.
- **Quem pode usar:** só páginas do site do projeto (`ORIGENS`, no `sala.js`), de `localhost` e abertas direto do arquivo no computador.

O protocolo, com as mensagens que vão e voltam, está no começo do [sala.js](sala.js).

## Códigos errados

Para ninguém achar a sala dos outros tentando códigos, cada endereço pode ter 10 entradas recusadas (sala que não existe ou cheia) a cada 10 minutos. Passado esse limite, o servidor responde "muitas tentativas" a qualquer código, exista a sala ou não, até as recusas antigas saírem da janela. Quem já tem lugar numa sala continua podendo voltar para ela, e criar sala continua livre. No IPv6, contam juntos os endereços do mesmo bloco /64, que costuma ser o de uma casa inteira.

Quem conta é o `Porteiro`, um Durable Object para cada endereço, que guarda só os horários das recusas e se apaga quando a janela passa. Os números ficam em `ERROS_PERMITIDOS` e `JANELA_ERROS`, no `sala.js`.

## Publicar

Você precisa do [Node.js](https://nodejs.org) e de uma conta gratuita na [Cloudflare](https://dash.cloudflare.com/sign-up). Nesta pasta, `servidor`, na raiz do projeto:

```
npx wrangler login
npx wrangler deploy
```

O primeiro comando abre o navegador para você autorizar. O segundo mostra o endereço do servidor, parecido com `https://pontinho.seu-nome.workers.dev`. Abrindo esse endereço no navegador, deve aparecer "Servidor de salas dos jogos em vários aparelhos."

O endereço continua com o nome `pontinho`, que vem do `wrangler.toml`, do tempo em que o servidor era só do Pontinho. Trocar o nome muda o endereço, e os jogos teriam de ser atualizados.

Em `comum/conexao.js`, na raiz do projeto, preencha o endereço, trocando `https` por `wss`. Ele vale para todos os jogos:

```js
const SERVIDOR = 'wss://pontinho.seu-nome.workers.dev';
```

Enquanto ele estiver vazio, os botões "Dois celulares" e "Conectar" não aparecem, e o resto dos jogos funciona normalmente.

Se o jogo for publicado em outro site, inclua o endereço em `ORIGENS`, no `sala.js`, e publique de novo.

Os jogos e o servidor precisam andar juntos: ao publicar uma mudança no servidor, publique também os jogos, e o contrário.

## Testar no computador

```
npx wrangler dev
```

Em `comum/conexao.js`, use `const SERVIDOR = 'ws://localhost:8787';` e abra o jogo em duas janelas, uma delas anônima, para cada uma ter o seu próprio armazenamento. A página pode estar aberta direto do arquivo ou servida em `localhost`. Antes de publicar os jogos, volte o endereço para o do servidor publicado.
