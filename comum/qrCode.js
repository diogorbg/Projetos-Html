// Gerador de QR code: criarQr(texto) devolve a matriz de quadradinhos. Não depende do jogo.
//
// Só o que um link pede: até 106 letras, nas versões 1 a 5 e na correção L, que têm um bloco
// só de dados. A máscara é sempre a 0.
const QR_DADOS = [19, 34, 55, 80, 108];   // bytes em cada versão
const QR_CORRECAO = [7, 10, 15, 20, 26];
const QR_FORMATO = '111011111000100';     // correção L e máscara 0

// Multiplicação no corpo GF(256), usada na correção de erros
function vezes(a, b) {
  let produto = 0;
  for (; b; b >>= 1) {
    if (b & 1) produto ^= a;
    a = a << 1 ^ (a & 128 ? 0x11d : 0);
  }
  return produto;
}

// Resto da divisão pelo polinômio gerador (Reed-Solomon)
function corrigir(dados, quantos) {
  let gerador = [1];
  for (let i = 0, raiz = 1; i < quantos; i++, raiz = vezes(raiz, 2)) {
    gerador = [...gerador, 0].map((c, j) => c ^ vezes(gerador[j - 1] || 0, raiz));
  }
  const resto = [...dados, ...Array(quantos).fill(0)];
  for (let i = 0; i < dados.length; i++) {
    const fator = resto[i];
    gerador.forEach((c, j) => resto[i + j] ^= vezes(c, fator));
  }
  return resto.slice(dados.length);
}

// Matriz de linhas, com true nos quadradinhos escuros; null se o texto não couber
function criarQr(texto) {
  const letras = [...new TextEncoder().encode(texto)];
  const versao = QR_DADOS.findIndex(total => letras.length + 2 <= total);
  if (versao < 0) return null;
  const binario = n => n.toString(2).padStart(8, '0');
  const dados = ['0100', binario(letras.length), ...letras.map(binario), '0000']
    .join('').match(/.{8}/g).map(b => parseInt(b, 2));
  for (let i = 0; dados.length < QR_DADOS[versao]; i++) dados.push(i % 2 ? 17 : 236);
  const bits = [...dados, ...corrigir(dados, QR_CORRECAO[versao])].map(binario).join('');

  const lado = 21 + 4 * versao;
  const qr = Array.from({ length: lado }, () => Array(lado).fill(null));
  // Quadrados um dentro do outro, em volta de um centro; os claros ficam nas distâncias dadas
  const alvo = (centroL, centroC, raio, claros) => {
    for (let l = Math.max(0, centroL - raio); l <= Math.min(lado - 1, centroL + raio); l++) {
      for (let c = Math.max(0, centroC - raio); c <= Math.min(lado - 1, centroC + raio); c++) {
        qr[l][c] = !claros.includes(Math.max(Math.abs(l - centroL), Math.abs(c - centroC)));
      }
    }
  };
  for (const [l, c] of [[3, 3], [3, lado - 4], [lado - 4, 3]]) alvo(l, c, 4, [2, 4]);
  if (versao > 0) alvo(lado - 7, lado - 7, 2, [1]);
  for (let i = 8; i < lado - 8; i++) qr[6][i] = qr[i][6] = i % 2 === 0;
  [...QR_FORMATO].forEach((bit, i) => {
    const escuro = bit === '1';
    if (i < 8) qr[8][i < 6 ? i : i + 1] = escuro;
    else qr[i === 8 ? 7 : 14 - i][8] = escuro;
    if (i < 7) qr[lado - 1 - i][8] = escuro;
    else qr[8][lado - 15 + i] = escuro;
  });
  qr[lado - 8][8] = true;

  // Os dados sobem e descem em colunas duplas, da direita para a esquerda
  let posicao = 0;
  let subindo = true;
  for (let coluna = lado - 1; coluna > 0; coluna -= 2) {
    if (coluna === 6) coluna--; // a coluna 6 é só de marcação
    for (let i = 0; i < lado; i++) {
      const l = subindo ? lado - 1 - i : i;
      for (const c of [coluna, coluna - 1]) {
        if (qr[l][c] === null) qr[l][c] = (bits[posicao++] === '1') !== ((l + c) % 2 === 0);
      }
    }
    subindo = !subindo;
  }
  return qr;
}
