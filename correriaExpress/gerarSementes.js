// Acha sementes de partidas com solução para cada fase do CORreria Express e grava a lista dentro de
// correriaExpress.html, entre "SEMENTES início" e "SEMENTES fim". Rode de novo sempre que mudar FASES
// ou as regras do jogo:
//
//   node gerarSementes.js          todas as fases
//   node gerarSementes.js 13       só a fase 13 (as outras ficam como estão)
//
// Usa as próprias regras do jogo, lidas do <script> da página. Uma semente vale se jogar na ordem
// de montagem ou o robô que olha as cores vencer a partida que ela dá: isso prova que ela tem solução.
const fs = require('fs');
const path = require('path');

const ARQUIVO = path.join(__dirname, 'correriaExpress.html');
const QUANTAS = 100;         // sementes por fase
const PARTIDAS = 20;         // jogos do robô que olha as cores para provar que a semente tem solução
const LIMITE = 20000;        // sementes testadas, no máximo, em cada fase

const html = fs.readFileSync(ARQUIVO, 'utf8');
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
const J = eval(script + ';({ FASES, SEMENTES, configFase, daSemente, temSolucao, aleatorio })');

const pedidas = process.argv.slice(2).map(Number);
const sementes = { ...J.SEMENTES };
// Tira as listas de linhas que não existem mais em FASES
const chaves = J.FASES.map(linha => linha.join(','));
for (const chave of Object.keys(sementes)) if (!chaves.includes(chave)) delete sementes[chave];

J.FASES.forEach((linha, i) => {
  const n = i + 1, chave = chaves[i];
  if (pedidas.length ? !pedidas.includes(n) : false) return;
  const cfg = J.configFase(n);
  const achadas = [];
  const inicio = Date.now();
  let testadas = 0;
  for (let s = 1; achadas.length < QUANTAS && s <= LIMITE; s++) {
    const fase = J.daSemente(cfg, s);
    if (!fase) continue;
    testadas++;
    if (J.temSolucao(fase, J.aleatorio(s * 977 + n), PARTIDAS)) achadas.push(s);
  }
  sementes[chave] = achadas;
  const taxa = (100 * achadas.length / testadas).toFixed(1);
  console.log(`fase ${n} [${chave}]: ${achadas.length} sementes, ${taxa}% das testadas, ${((Date.now() - inicio) / 1000).toFixed(1)} s`);
  if (achadas.length < QUANTAS) console.log(`  aviso: só achei ${achadas.length} em ${LIMITE} sementes`);
});

const linhas = chaves.filter(chave => sementes[chave]).map(chave => `      '${chave}': [${sementes[chave].join(', ')}],`);
const bloco = `    // SEMENTES início\n    const SEMENTES = {\n${linhas.join('\n')}\n    };\n    // SEMENTES fim`;
const novo = html.replace(/    \/\/ SEMENTES início[\s\S]*?\/\/ SEMENTES fim/, () => bloco);
if (novo === html) console.log('nada mudou');
else {
  fs.writeFileSync(ARQUIVO, novo);
  console.log('gravado em', ARQUIVO);
}
