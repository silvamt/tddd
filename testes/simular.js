/* Joga partidas automáticas para calibrar a dificuldade: node testes/simular.js */
'use strict';
const R = require('../regras.js');

// Cada estratégia é uma ordem de compras: [tipo, coluna, linha] ou ['+', índice da torre].
const ESTRATEGIAS = { 1: {
  'não constrói nada': [],
  'só salas de vacina': [['sala', 2, 2], ['sala', 6, 2], ['sala', 6, 3], ['sala', 2, 3], ['sala', 2, 5], ['sala', 6, 5], ['sala', 4, 5], ['sala', 4, 3], ...[0, 1, 2, 3, 0, 1, 2, 3].map((i) => ['+', i])],
  'poucas torres': [['sala', 2, 2], ['sala', 6, 2], ['sala', 2, 5]],
  'equilibrada': [['sala', 2, 2], ['sala', 6, 3], ['familia', 2, 0], ['ubs', 3, 7], ['som', 5, 3], ['familia', 6, 2], ['lab', 4, 3], ['+', 2], ['+', 0], ['+', 5], ['som', 2, 3], ['lab', 4, 5], ['+', 6], ['+', 3], ['+', 1], ['+', 2], ['+', 5], ['+', 9], ['+', 6], ['familia', 2, 5], ['+', 11]],
  'sem carro de som': [['sala', 2, 2], ['sala', 6, 3], ['familia', 2, 0], ['ubs', 3, 7], ['familia', 6, 2], ['lab', 4, 3], ['+', 2], ['+', 0], ['+', 4], ['lab', 4, 5], ['+', 5], ['+', 3], ['+', 1], ['+', 2], ['+', 4], ['+', 5]]
}, 2: {
  'só salas de vacina': [['sala', 6, 2], ['sala', 3, 2], ['sala', 2, 6], ['sala', 6, 6], ['sala', 5, 6], ['sala', 2, 2], ...[0, 1, 2, 3, 0, 1, 2, 3].map((i) => ['+', i])],
  'ignora os mosquitos': [['sala', 2, 2], ['familia', 0, 2], ['ubs', 0, 0], ['sala', 0, 6], ['som', 3, 2], ['lab', 1, 2], ['+', 1], ['+', 0], ['familia', 2, 6], ['+', 3], ['lab', 0, 7], ['+', 2], ['+', 0], ['+', 1]],
  'equilibrada': [['sala', 6, 2], ['familia', 3, 2], ['ubs', 0, 0], ['sala', 6, 6], ['som', 4, 2], ['familia', 5, 6], ['lab', 4, 6], ['+', 0], ['+', 3], ['+', 5], ['som', 7, 6], ['+', 6], ['lab', 3, 6], ['+', 2], ['+', 1], ['+', 0], ['+', 3], ['+', 5], ['+', 6], ['+', 8]]
}, 3: {
  'sem laboratório': [['sala', 3, 2], ['sala', 5, 2], ['familia', 5, 4], ['ubs', 1, 0], ['som', 3, 4], ['sala', 5, 6], ['familia', 3, 6], ['+', 0], ['+', 1], ['+', 2], ['+', 6], ['+', 5], ['+', 0], ['+', 1], ['+', 2]],
  'equilibrada': [['sala', 3, 2], ['lab', 4, 4], ['ubs', 1, 0], ['familia', 5, 2], ['som', 3, 4], ['familia', 5, 4], ['+', 0], ['+', 3], ['+', 1], ['sala', 5, 6], ['+', 5], ['lab', 3, 6], ['+', 1], ['+', 2], ['+', 9], ['som', 7, 6], ['+', 3], ['+', 5], ['+', 9]]
}, 4: {
  'sem bloqueio': [['sala', 2, 2], ['sala', 6, 2], ['familia', 4, 4], ['ubs', 0, 1], ['som', 3, 4], ['lab', 5, 4], ['+', 0], ['+', 1], ['+', 2], ['familia', 3, 6], ['+', 5], ['som', 5, 6], ['+', 3], ['lab', 5, 7], ['+', 2], ['+', 5], ['+', 7]],
  'equilibrada': [['sala', 2, 2], ['sala', 6, 2], ['familia', 4, 4], ['bloqueio', 3, 6], ['ubs', 0, 1], ['som', 5, 4], ['familia', 5, 6], ['+', 0], ['+', 1], ['+', 2], ['lab', 3, 4], ['+', 6], ['+', 3], ['+', 4], ['som', 3, 7], ['lab', 5, 7], ['+', 2], ['+', 6], ['+', 10]]
}, 5: {
  'sem pesquisa': [['sala', 6, 2], ['sala', 6, 4], ['familia', 5, 4], ['ubs', 0, 2], ['som', 5, 2], ['bloqueio', 6, 6], ['familia', 2, 6], ['+', 2], ['+', 0], ['+', 1], ['+', 5], ['+', 6], ['som', 3, 6], ['+', 2], ['+', 0], ['+', 1]],
  'equilibrada': [['sala', 6, 2], ['lab', 6, 4], ['familia', 5, 4], ['ubs', 0, 2], ['som', 5, 2], ['bloqueio', 6, 6], ['lab', 3, 6], ['+', 1], ['+', 2], ['+', 0], ['som', 2, 6], ['familia', 3, 4], ['+', 6], ['+', 1], ['+', 4], ['+', 10], ['+', 5], ['+', 6], ['familia', 5, 6]]
} };


// Quantos inimigos o mutirão pegaria agora.
const alcancados = (j) => j.inimigos.filter((e) => Math.hypot(e.x - R.posDona(j).x, e.y - R.posDona(j).y) <= R.REGRAS.mutiraoAlcance).length;

function jogar(fase, compras, heroina, comMutirao, extras) {
  const j = R.novoJogo(fase, extras), fila = compras.slice();
  const comprar = () => {
    while (fila.length) {
      const [a, x, y] = fila[0];
      const ok = a === '+' ? (j.torres[x] && R.melhorar(j, j.torres[x])) : R.construir(j, a, x, y);
      if (!ok) {
        if (a !== '+' && !R.podeConstruir(j, x, y)) throw new Error('casa inválida ' + fila[0]);
        return;
      }
      fila.shift();
    }
  };
  while (!j.fim) {
    comprar();
    R.iniciarOnda(j);
    let n = 0;
    while (j.emOnda) {
      R.passo(j, 1 / 30);
      if (n++ % 15 === 0) comprar();
      if (comMutirao && alcancados(j) >= 5) R.mutirao(j);
      if (!heroina) j.dona.espera = 9;
      if (n > 30 * 400) throw new Error('onda sem fim');
      j.eventos.length = 0;
    }
  }
  return { fim: j.fim, onda: j.onda, estrelas: R.estrelas(j), doses: j.doses };
}

// Dona Dose anda ao acaso, então cada estratégia joga várias partidas.
// EXTRAS=1 simula quem chega com melhorias e cobertura herdada.
const EXTRAS = process.env.EXTRAS ? { bonus: 10, melhorias: { estoque: true, gerador: true } } : {};
const N = +process.env.N || 40, media = (v) => (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1);
// node testes/simular.js 3 4  simula só essas fases
for (const fase of process.argv.length > 2 ? process.argv.slice(2).map(Number) : [1, 2, 3, 4, 5]) for (const [nome, c] of Object.entries(ESTRATEGIAS[fase])) for (const [rotulo, h, m] of [['', false, false], [' + Dona Dose', true, false], [' + Dona Dose e mutirão', true, true]]) {
  const r = Array.from({ length: N }, () => jogar(fase, c, h, m, EXTRAS));
  console.log(`Fase ${fase}, ${nome}${rotulo}: vence ${Math.round(100 * r.filter((x) => x.fim === 'vitoria').length / N)}%, ondas ${media(r.map((x) => x.onda))}, estrelas ${media(r.map((x) => x.estrelas))}`);
}
