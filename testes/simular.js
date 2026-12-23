/* Joga partidas automáticas para calibrar a dificuldade: node testes/simular.js */
'use strict';
const R = require('../regras.js');

// Cada estratégia é uma ordem de compras: [tipo, coluna, linha] ou ['+', índice da torre].
const ESTRATEGIAS = {
  'não constrói nada': [],
  'só salas de vacina': [['sala', 2, 3], ['sala', 2, 1], ['sala', 6, 3], ['sala', 6, 4], ['sala', 2, 6], ['sala', 2, 7], ['sala', 6, 7], ['sala', 6, 9], ['+', 0], ['+', 1], ['+', 2], ['+', 3], ['+', 0], ['+', 1], ['+', 2], ['+', 3]],
  'poucas torres': [['sala', 2, 3], ['sala', 6, 3], ['sala', 2, 6]],
  'equilibrada': [['sala', 2, 3], ['sala', 6, 3], ['familia', 2, 1], ['ubs', 3, 6], ['som', 5, 4], ['familia', 6, 4], ['lab', 4, 4], ['+', 2], ['+', 0], ['+', 5], ['som', 2, 6], ['lab', 4, 6], ['+', 6], ['+', 3], ['+', 1], ['+', 2], ['+', 5], ['+', 9], ['+', 6], ['familia', 6, 7], ['+', 11]],
  'sem carro de som': [['sala', 2, 3], ['sala', 6, 3], ['familia', 2, 1], ['ubs', 3, 6], ['familia', 6, 4], ['lab', 4, 4], ['+', 2], ['+', 0], ['+', 4], ['lab', 4, 6], ['+', 5], ['+', 3], ['+', 1], ['+', 2], ['+', 4], ['+', 5]]
};

function jogar(compras, heroina) {
  const j = R.novoJogo(), fila = compras.slice(), hist = [];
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
      if (heroina && j.inimigos.length >= 6) R.mutirao(j);
      if (heroina) { const f = j.inimigos.reduce((m, e) => Math.max(m, e.d), 0); if (f > 14) j.dona.alvo = Math.min(31, f + 0.5); }
      if (n > 30 * 400) throw new Error('onda sem fim');
      j.eventos.length = 0;
    }
    hist.push(`${j.criancas}/${j.cobertura}`);
  }
  return { fim: j.fim, onda: j.onda, estrelas: R.estrelas(j), doses: j.doses, hist };
}

for (const [nome, c] of Object.entries(ESTRATEGIAS)) for (const h of [false, true]) {
  const r = jogar(c, h);
  console.log(`${nome}${h ? ' + Dona Dose' : ''}: ${r.fim} (ondas ${r.onda}, estrelas ${r.estrelas}, sobra ${r.doses})\n   crianças/cobertura: ${r.hist.join(' ')}`);
}
