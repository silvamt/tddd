/* Joga partidas automáticas para calibrar a dificuldade: node testes/simular.js */
'use strict';
const R = require('../regras.js');

// Cada estratégia é uma ordem de compras: [tipo, coluna, linha] ou ['+', índice da torre].
const ESTRATEGIAS = {
  'não constrói nada': [],
  'só salas de vacina': [['sala', 2, 2], ['sala', 6, 2], ['sala', 6, 3], ['sala', 2, 3], ['sala', 2, 5], ['sala', 6, 5], ['sala', 4, 5], ['sala', 4, 3], ...[0, 1, 2, 3, 0, 1, 2, 3].map((i) => ['+', i])],
  'poucas torres': [['sala', 2, 2], ['sala', 6, 2], ['sala', 2, 5]],
  'equilibrada': [['sala', 2, 2], ['sala', 6, 3], ['familia', 2, 0], ['ubs', 3, 7], ['som', 5, 3], ['familia', 6, 2], ['lab', 4, 3], ['+', 2], ['+', 0], ['+', 5], ['som', 2, 3], ['lab', 4, 5], ['+', 6], ['+', 3], ['+', 1], ['+', 2], ['+', 5], ['+', 9], ['+', 6], ['familia', 2, 5], ['+', 11]],
  'sem carro de som': [['sala', 2, 2], ['sala', 6, 3], ['familia', 2, 0], ['ubs', 3, 7], ['familia', 6, 2], ['lab', 4, 3], ['+', 2], ['+', 0], ['+', 4], ['lab', 4, 5], ['+', 5], ['+', 3], ['+', 1], ['+', 2], ['+', 4], ['+', 5]]
};

// Quantos inimigos o mutirão pegaria agora.
const alcancados = (j) => j.inimigos.filter((e) => Math.hypot(e.x - j.dona.x, e.y - j.dona.y) <= (R.REGRAS.mutiraoAlcance || 99)).length;

function jogar(compras, heroina, comMutirao) {
  const j = R.novoJogo(), fila = compras.slice();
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
const N = 60, media = (v) => (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1);
for (const [nome, c] of Object.entries(ESTRATEGIAS)) for (const [rotulo, h, m] of [['', false, false], [' + Dona Dose', true, false], [' + Dona Dose e mutirão', true, true]]) {
  const r = Array.from({ length: N }, () => jogar(c, h, m));
  console.log(`${nome}${rotulo}: vence ${Math.round(100 * r.filter((x) => x.fim === 'vitoria').length / N)}%, ondas ${media(r.map((x) => x.onda))}, estrelas ${media(r.map((x) => x.estrelas))}`);
}
