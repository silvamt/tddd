/* Todo o desenho do jogo, em canvas. Unidade: 40 px por casa do mapa. */
{
  const T = 40, R = window.Regras;
  const TINTA = '#2b1d3a';
  const COR = { sala: '#ff5a5f', familia: '#19a7a0', som: '#ffc233', lab: '#6c5ce0', ubs: '#2f86e0', dona: '#ff8a3d' };

  const forma = (g, cor, traco = 1.6) => { g.fillStyle = cor; g.fill(); if (traco) { g.lineWidth = traco; g.strokeStyle = TINTA; g.stroke(); } };
  const rr = (g, x, y, w, h, r, cor, traco) => { g.beginPath(); g.roundRect(x, y, w, h, r); forma(g, cor, traco); };
  const bola = (g, x, y, r, cor, traco) => { g.beginPath(); g.arc(x, y, r, 0, 7); forma(g, cor, traco); };
  const oval = (g, x, y, a, b, cor, traco, ang = 0) => { g.beginPath(); g.ellipse(x, y, a, b, ang, 0, 7); forma(g, cor, traco); };
  const poli = (g, pts, cor, traco) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); forma(g, cor, traco); };
  const cruz = (g, x, y, s, cor) => { g.fillStyle = cor; g.fillRect(x - s / 6, y - s / 2, s / 3, s); g.fillRect(x - s / 2, y - s / 6, s, s / 3); };
  const sombra = (g, x, y, a, b) => { g.fillStyle = 'rgba(43,29,58,.22)'; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
  // Sorteio fixo por casa, para o mapa ser sempre igual.
  const acaso = (x, y, n = 0) => { const s = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5; return s - Math.floor(s); };

  const FACHADAS = ['#ff8fa3', '#ffd166', '#7bdff2', '#f7a072', '#c8a2f0', '#fff1d6'];

  function casa(g, x, y, i) {
    sombra(g, x, y + 15, 17, 5);
    rr(g, x - 14, y - 4, 28, 18, 1, FACHADAS[i % FACHADAS.length]);
    poli(g, [[x - 18, y - 3], [x - 11, y - 15], [x + 11, y - 15], [x + 18, y - 3]], '#c8553d');
    g.strokeStyle = 'rgba(43,29,58,.35)'; g.lineWidth = 1;
    for (let k = -8; k <= 8; k += 5) { g.beginPath(); g.moveTo(x + k, y - 14); g.lineTo(x + k * 1.45, y - 4); g.stroke(); }
    rr(g, x - 9, y + 2, 7, 12, 1, '#3c6e71', 1.2);
    rr(g, x + 2, y + 2, 8, 6, 1, '#e8fbff', 1.2);
  }
  function arvore(g, x, y) {
    sombra(g, x, y + 14, 14, 5);
    rr(g, x - 2.5, y + 2, 5, 12, 1, '#8a5a3b');
    bola(g, x - 7, y - 1, 8, '#2f8f4e'); bola(g, x + 7, y - 1, 8, '#2f8f4e'); bola(g, x, y - 8, 10, '#3aa65c');
    for (const [a, b] of [[-6, -4], [4, -10], [7, 0], [-1, -1]]) bola(g, x + a, y + b, 1.9, '#ffb627', 0);
  }
  function escola(g, x, y) {
    sombra(g, x, y + 17, 56, 5);
    rr(g, x - 54, y - 6, 108, 23, 2, '#fff1d6');
    g.fillStyle = '#2f86e0'; g.fillRect(x - 53, y + 9, 106, 7);
    rr(g, x - 57, y - 11, 114, 6, 2, '#c8553d');
    for (const k of [-46, -31, 21, 36]) rr(g, x + k, y - 2, 10, 8, 1, '#7bdff2', 1.2);
    rr(g, x - 11, y - 1, 22, 18, [10, 10, 0, 0], '#3c2a4d', 1.4);
    rr(g, x - 27, y - 21, 54, 13, 3, '#ffc233');
    g.fillStyle = TINTA; g.font = '700 10px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('ESCOLA', x, y - 14);
  }

  function fundo(g) {
    const W = R.COLS * T, H = R.LINS * T;
    g.fillStyle = '#9bd36a'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < R.LINS; y++) for (let x = 0; x < R.COLS; x++) {
      if ((x + y) % 2) { g.fillStyle = '#93cc62'; g.fillRect(x * T, y * T, T, T); }
      for (let k = 0; k < 3; k++) {
        const a = x * T + acaso(x, y, k) * 36 + 2, b = y * T + acaso(y, x, k + 5) * 36 + 2;
        g.strokeStyle = '#74b04a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(a, b); g.lineTo(a + 1.5, b - 4); g.moveTo(a + 3, b); g.lineTo(a + 4.5, b - 3); g.stroke();
      }
    }
    const traca = () => { g.beginPath(); R.CAMINHO.forEach(([x, y], i) => { const a = (x + .5) * T, b = (y + .5) * T; i ? g.lineTo(a, b) : g.moveTo(a, b); }); };
    g.lineJoin = 'round'; g.lineCap = 'butt';
    for (const [w, c] of [[39, TINTA], [36, '#f6e3bd'], [28, '#7d7391']]) { traca(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
    // Paralelepípedos
    for (let d = -0.4; d < R.EXTENSAO; d += 0.25) {
      const p = R.ponto(Math.max(0, d));
      for (let k = -1; k <= 1; k++) if (acaso(Math.round(d * 4), k) > .55) {
        g.fillStyle = acaso(k, Math.round(d * 4)) > .5 ? '#8c82a0' : '#70668a';
        g.beginPath(); g.roundRect((p.x + .5) * T + p.dy * k * 8 - 3.5, (p.y + .5) * T + p.dx * k * 8 - 2.5, 7, 5, 1.5); g.fill();
      }
    }
    // Bandeirinhas na entrada do bairro
    const cores = ['#ff5a5f', '#ffc233', '#2f86e0', '#fff'];
    g.strokeStyle = TINTA; g.lineWidth = 1; g.beginPath(); g.moveTo(22, 40); g.quadraticCurveTo(60, 58, 98, 40); g.stroke();
    for (let i = 0; i < 7; i++) { const u = (i + .5) / 7, x = 22 + 76 * u, y = 40 + 36 * u * (1 - u); poli(g, [[x - 4, y], [x + 4, y], [x + 4, y + 9], [x, y + 6], [x - 4, y + 9]], cores[i % 4], 1); }
    let i = 0;
    for (const [k, tipo] of Object.entries(R.ENFEITES)) {
      const [x, y] = k.split(',').map(Number), a = (x + .5) * T, b = (y + .5) * T;
      if (tipo === 'casa') casa(g, a, b, i++); else if (tipo === 'arvore') arvore(g, a, b);
    }
    escola(g, 4.5 * T, 11.5 * T);
  }

  function torre(g, tipo, x, y, nivel, tempo, mira = -1.6) {
    sombra(g, x, y + 14, 16, 5);
    if (tipo === 'sala') {
      rr(g, x - 14, y - 3, 28, 17, 3, '#fff');
      rr(g, x - 16, y - 7, 32, 7, 3, COR.sala);
      cruz(g, x, y + 7, 10, COR.sala);
      g.save(); g.translate(x, y - 9); g.rotate(mira);
      rr(g, -6, -4, 15, 8, 2, '#d9f6ff'); g.fillStyle = COR.sala; g.fillRect(-1, -3, 6, 6);
      rr(g, -10, -5, 4, 10, 1, '#fff', 1.3);
      g.lineWidth = 2; g.strokeStyle = TINTA; g.beginPath(); g.moveTo(9, 0); g.lineTo(16, 0); g.stroke(); g.restore();
    } else if (tipo === 'familia') {
      const gente = [[-9, '#8d5a3a', '#2b1d3a'], [9, '#f0c49b', '#a8502a'], [0, '#c98a5e', '#2b1d3a']];
      gente.forEach(([dx, pele, cabelo], i) => {
        const b = y + (i === 2 ? 4 : 0) + Math.sin(tempo * 3 + i * 2) * .8;
        rr(g, x + dx - 6, b - 3, 12, 14, [5, 5, 2, 2], COR.familia);
        bola(g, x + dx, b - 8, 5.5, pele); g.fillStyle = cabelo; g.beginPath(); g.arc(x + dx, b - 9, 5.6, Math.PI, 0); g.fill();
        g.fillStyle = TINTA; g.fillRect(x + dx - 2.6, b - 7.5, 1.4, 1.8); g.fillRect(x + dx + 1.2, b - 7.5, 1.4, 1.8);
      });
      rr(g, x + 1, y + 8, 8, 6, 1.5, '#ffc233', 1.2);
    } else if (tipo === 'som') {
      rr(g, x - 16, y, 32, 11, 4, COR.som); rr(g, x - 3, y - 8, 14, 9, [4, 4, 0, 0], '#d9f6ff');
      bola(g, x - 9, y + 12, 4.5, '#4a3d5c'); bola(g, x + 9, y + 12, 4.5, '#4a3d5c');
      const p = Math.sin(tempo * 9) * .7;
      poli(g, [[x - 4, y - 12], [x - 13, y - 19 - p], [x - 13, y - 3 + p], [x - 4, y - 8]], '#ff5a5f');
      poli(g, [[x + 2, y - 13], [x + 13, y - 20 - p], [x + 13, y - 7 + p], [x + 2, y - 9]], '#ff5a5f');
    } else if (tipo === 'lab') {
      rr(g, x - 14, y - 1, 28, 15, 3, COR.lab); rr(g, x - 9, y + 4, 7, 6, 1, '#d9f6ff', 1.2); rr(g, x + 2, y + 4, 7, 6, 1, '#d9f6ff', 1.2);
      g.lineWidth = 3.5; g.strokeStyle = TINTA; g.beginPath(); g.moveTo(x + 6, y - 2); g.quadraticCurveTo(x + 14, y - 12, x + 4, y - 16); g.stroke();
      g.save(); g.translate(x + 1, y - 11); g.rotate(.6); rr(g, -3.5, -9, 7, 15, 2, '#fff'); rr(g, -2.5, 6, 5, 4, 1, '#ffc233', 1.2); g.restore();
      rr(g, x - 9, y - 4, 18, 4, 1, '#fff', 1.3);
    } else {
      rr(g, x - 16, y - 7, 32, 21, 2, '#fff'); rr(g, x - 18, y - 12, 36, 7, 2, COR.ubs);
      rr(g, x - 4, y + 3, 8, 11, 1, '#7bdff2', 1.3); rr(g, x - 13, y, 6, 6, 1, '#7bdff2', 1.2); rr(g, x + 7, y, 6, 6, 1, '#7bdff2', 1.2);
      bola(g, x, y - 13, 6.5, '#fff'); cruz(g, x, y - 13, 8, '#ff5a5f');
    }
    for (let i = 0; i < nivel; i++) bola(g, x - (nivel - 1) * 4 + i * 8, y + 17, 2.8, '#ffc233', 1.2);
  }

  // Dona Dose: capivara agente de saúde, com colete e caixa térmica.
  function dona(g, x, y, tempo, vira = 1, andando = false, esc = 1) {
    sombra(g, x, y + 14 * esc, 13 * esc, 4 * esc);
    g.save(); g.translate(x, y + (andando ? -Math.abs(Math.sin(tempo * 11)) * 3 * esc : Math.sin(tempo * 2.5) * .5)); g.scale(vira * esc, esc);
    const p = andando ? Math.sin(tempo * 11) * 3 : 0;
    rr(g, -7 + p, 8, 5, 7, 2, '#7a4a2b'); rr(g, 2 - p, 8, 5, 7, 2, '#7a4a2b');
    rr(g, -9, -6, 18, 17, 7, '#a9683c');
    rr(g, -9, -5, 18, 13, 5, COR.dona); g.fillStyle = '#fff1d6'; g.fillRect(-8.2, 1, 16.4, 2.6);
    rr(g, -17, -1, 11, 10, 2, '#e8fbff'); rr(g, -18, -4, 13, 4, 1.5, '#2f86e0'); cruz(g, -11.5, 4.5, 6, '#ff5a5f');
    bola(g, -5, -19, 2.8, '#7a4a2b'); bola(g, 3, -20, 2.8, '#7a4a2b');
    rr(g, -8, -19, 20, 15, [7, 6, 6, 6], '#b9774a');
    rr(g, 5, -15, 9, 11, [3, 5, 5, 3], '#8a5533', 1.3);
    g.fillStyle = TINTA; g.fillRect(10, -13, 1.6, 2.6); g.beginPath(); g.arc(2, -13, 1.7, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(2.6, -13.6, .6, 0, 7); g.fill();
    g.lineWidth = 1.2; g.strokeStyle = TINTA; g.beginPath(); g.arc(9, -8.5, 2.4, .2, 2.2); g.stroke();
    g.beginPath(); g.moveTo(-9, -17); g.quadraticCurveTo(0, -27, 9, -18); g.closePath(); forma(g, '#ffc233');
    g.restore();
  }

  function inimigo(g, tipo, x, y, tempo, id = 0, mutacao = null, dor = false) {
    const b = Math.sin(tempo * 7 + id) * 1.5;
    if (tipo !== 'boato') sombra(g, x, y + 13, tipo === 'polio' ? 13 : 9, 3.5);
    y += b;
    const olhos = (dx, dy, r, brava = true) => {
      for (const s of [-1, 1]) { bola(g, x + s * dx, y + dy, r, '#fff', 1); g.fillStyle = TINTA; g.beginPath(); g.arc(x + s * dx, y + dy + .5, r * .5, 0, 7); g.fill(); }
      if (brava) { g.lineWidth = 1.6; g.strokeStyle = TINTA; g.beginPath(); g.moveTo(x - dx - r, y + dy - r - 1); g.lineTo(x - 1, y + dy - 1); g.moveTo(x + dx + r, y + dy - r - 1); g.lineTo(x + 1, y + dy - 1); g.stroke(); }
    };
    if (tipo === 'sarampo') {
      g.lineWidth = 2.4; g.strokeStyle = TINTA; g.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * .785 + tempo * 2; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 11.5, y + Math.sin(a) * 11.5); } g.stroke();
      bola(g, x, y, 8, dor ? '#fff' : '#ff4d6d');
      for (const [a, c] of [[-4, 4], [3, 5], [5, -4]]) bola(g, x + a, y + c, 1.2, '#a80f35', 0);
      olhos(3, -1.5, 2.3);
    } else if (tipo === 'gripe') {
      const cor = mutacao === 'sala' ? '#f77f00' : mutacao === 'familia' ? '#d63af9' : '#4cc93f';
      for (let i = 0; i < 9; i++) {
        const a = i * .698 + tempo, c = Math.cos(a), s = Math.sin(a);
        g.lineWidth = 2; g.strokeStyle = TINTA; g.beginPath(); g.moveTo(x + c * 9, y + s * 9); g.lineTo(x + c * 13, y + s * 13); g.stroke();
        bola(g, x + c * 13.5, y + s * 13.5, 2, i % 2 ? '#ffc233' : '#fff', 1);
      }
      bola(g, x, y, 10, dor ? '#fff' : cor); olhos(3.8, -2, 2.8);
      g.lineWidth = 1.4; g.strokeStyle = TINTA; g.beginPath(); g.arc(x, y + 6.5, 3, 3.5, 5.9); g.stroke();
    } else if (tipo === 'polio') {
      const h = []; for (let i = 0; i < 6; i++) h.push([x + Math.cos(i * 1.047 + .52) * 15, y + Math.sin(i * 1.047 + .52) * 15]);
      poli(g, h, dor ? '#fff' : '#5b7db1', 2.2);
      g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath();
      for (const [a, c] of h) { g.moveTo(x, y); g.lineTo(a, c); } g.stroke();
      poli(g, h.map(([a, c]) => [x + (a - x) * .62, y + (c - y) * .62]), '#8fb0de', 1.4);
      olhos(4, -1, 2.8); g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - 4, y + 5); g.lineTo(x + 4, y + 5); g.stroke();
    } else {
      y -= 3; sombra(g, x, y + 19 - b, 9, 3);
      poli(g, [[x - 6, y + 7], [x - 9, y + 15], [x + 3, y + 8]], dor ? '#fff' : '#3c2a4d');
      rr(g, x - 13, y - 10, 26, 19, 7, dor ? '#fff' : '#3c2a4d');
      olhos(5, -2, 3); g.lineWidth = 1.6; g.strokeStyle = '#ffc233'; g.beginPath(); g.moveTo(x - 5, y + 5);
      for (let i = 1; i < 6; i++) g.lineTo(x - 5 + i * 2, y + (i % 2 ? 3 : 5.5)); g.stroke();
    }
  }

  window.Desenho = { T, TINTA, COR, fundo, torre, dona, inimigo, bola, rr, cruz };
}
