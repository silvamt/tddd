/* Todo o desenho do jogo, em canvas. Unidade: 40 px por casa do mapa. */
{
  const T = 40, R = window.Regras;
  const TINTA = '#2b1d3a';
  const COR = { sala: '#ff5a5f', familia: '#19a7a0', som: '#ffc233', lab: '#6c5ce0', ubs: '#2f86e0', dona: '#ff8a3d', bloqueio: '#e8871e' };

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
  function escola(g, x, y, placa = 'ESCOLA') {
    sombra(g, x, y + 17, 56, 5);
    rr(g, x - 54, y - 6, 108, 23, 2, '#fff1d6');
    g.fillStyle = '#2f86e0'; g.fillRect(x - 53, y + 9, 106, 7);
    rr(g, x - 57, y - 11, 114, 6, 2, '#c8553d');
    for (const k of [-46, -31, 21, 36]) rr(g, x + k, y - 2, 10, 8, 1, '#7bdff2', 1.2);
    rr(g, x - 11, y - 1, 22, 18, [10, 10, 0, 0], '#3c2a4d', 1.4);
    rr(g, x - 27, y - 21, 54, 13, 3, '#ffc233');
    g.fillStyle = TINTA; g.font = '700 10px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(placa, x, y - 14);
  }

  function ipe(g, x, y) {
    sombra(g, x, y + 14, 14, 5); rr(g, x - 2.5, y + 1, 5, 13, 1, '#6e4a35');
    for (const [a, b, q] of [[-8, 0, 8], [8, 0, 8], [0, -8, 10], [0, 1, 7]]) bola(g, x + a, y + b, q, '#ffcf33');
    for (const [a, b] of [[-9, 2], [4, -10], [8, -2], [-2, -5]]) bola(g, x + a, y + b, 2, '#f2a900', 0);
  }
  function banco(g, x, y) { sombra(g, x, y + 9, 15, 3); for (const k of [-11, 8]) rr(g, x + k, y, 3, 9, 1, '#4a3d5c', 1); rr(g, x - 15, y - 3, 30, 5, 1.5, '#c98f52'); rr(g, x - 15, y - 11, 30, 5, 1.5, '#c98f52'); }
  function quadra(g, x, y) { // ocupa 2 x 2 casas, a partir da casa dada
    rr(g, x - 17, y - 17, 74, 74, 3, '#3f8fd2'); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x - 12, y - 12, 64, 64);
    g.beginPath(); g.moveTo(x - 12, y + 20); g.lineTo(x + 52, y + 20); g.stroke(); g.beginPath(); g.arc(x + 20, y + 20, 10, 0, 7); g.stroke();
    for (const k of [-12, 52]) { g.beginPath(); g.arc(x + 20, y + k, 14, k < 0 ? 0 : Math.PI, k < 0 ? Math.PI : 0); g.stroke(); }
    bola(g, x + 33, y + 8, 4.5, '#ff8a3d', 1.3);
  }
  function posto(g, x, y) { // posto de fronteira com cancela
    sombra(g, x, y + 15, 17, 4); rr(g, x - 15, y - 5, 17, 19, 1, '#fff1d6'); rr(g, x - 17, y - 9, 21, 5, 1, '#2f9e5b'); rr(g, x - 11, y, 9, 6, 1, '#7bdff2', 1.2);
    rr(g, x + 5, y + 2, 4, 12, 1, '#4a3d5c', 1.2); g.save(); g.translate(x + 7, y + 3); g.rotate(-.5); rr(g, 0, -2, 14, 4, 1, '#fff', 1.2); g.fillStyle = '#ff5a5f'; g.fillRect(4, -1.4, 3, 2.8); g.fillRect(10, -1.4, 3, 2.8); g.restore();
  }
  function predio(g, x, y, i) {
    sombra(g, x, y + 16, 17, 4); const h = 27 + (i * 5 % 10), c = ['#ff8fa3', '#7bdff2', '#ffd166', '#c8a2f0', '#f7a072'][i % 5];
    rr(g, x - 13, y + 15 - h, 26, h, 1.5, c); g.fillStyle = 'rgba(43,29,58,.16)'; g.fillRect(x + 6, y + 16 - h, 6, h - 2);
    for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor((h - 9) / 7); b++) { g.fillStyle = (a + b + i) % 3 ? '#fffbe0' : '#4b3a63'; g.fillRect(x - 9 + a * 7, y + 19 - h + b * 7, 4.5, 4.5); }
    if (i % 2) { g.lineWidth = 1.6; g.strokeStyle = TINTA; g.beginPath(); g.moveTo(x - 5, y + 15 - h); g.lineTo(x - 5, y + 7 - h); g.stroke(); bola(g, x - 5, y + 6 - h, 1.8, '#ff5a5f', .8); } else rr(g, x - 6, y + 10 - h, 10, 5, 1, '#8a7da0', 1.2);
  }
  function palafita(g, x, y, i) {
    g.fillStyle = 'rgba(43,29,58,.22)'; g.beginPath(); g.ellipse(x, y + 16, 17, 4, 0, 0, 7); g.fill();
    for (const k of [-12, -4, 4, 12]) rr(g, x + k - 1.5, y + 6, 3, 11, 1, '#8a5a3b', 1);
    rr(g, x - 17, y + 4, 34, 4, 1, '#c98f52', 1.3);
    rr(g, x - 13, y - 7, 26, 12, 1, ['#ffd166', '#7bdff2', '#ff8fa3'][i % 3]);
    poli(g, [[x - 18, y - 6], [x, y - 18], [x + 18, y - 6]], '#b98a3e');
    g.strokeStyle = 'rgba(43,29,58,.35)'; g.lineWidth = 1;
    for (let k = -10; k <= 10; k += 5) { g.beginPath(); g.moveTo(x + k * .3, y - 16); g.lineTo(x + k, y - 7); g.stroke(); }
    rr(g, x - 9, y - 4, 6, 9, 1, '#3c6e71', 1.2); rr(g, x + 2, y - 3, 7, 5, 1, '#e8fbff', 1.2);
  }
  function palmeira(g, x, y) {
    sombra(g, x, y + 15, 12, 4);
    g.lineCap = 'round';
    for (const [w, c] of [[6.5, TINTA], [3.6, '#a8764a']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x + 1, y + 14); g.quadraticCurveTo(x - 4, y, x, y - 9); g.stroke(); }
    g.lineCap = 'butt';
    for (const a of [-2.9, -2.3, -1.55, -.8, -.2, .35, 2.8]) {
      g.save(); g.translate(x, y - 9); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(9, -6, 18, 1); g.quadraticCurveTo(9, 3, 0, 0); g.closePath(); forma(g, '#2f9e5b', 1.4); g.restore();
    }
    for (const [a, b] of [[-3, -5], [2, -4], [0, -1]]) bola(g, x + a, y + b, 2, '#5b2a6b', .8);
  }
  function rio(g, f) {
    const W = R.COLS * T, y0 = f.rio[0] * T, y1 = (f.rio[f.rio.length - 1] + 1) * T;
    const margem = (e) => { g.beginPath(); g.moveTo(-5, y0 + 5 - e); for (let x = 0; x <= W + 20; x += 20) g.quadraticCurveTo(x - 10, y0 + (x / 20 % 2 ? 9 : 1) - e, x, y0 + 5 - e); for (let x = W + 20; x >= -20; x -= 20) g.quadraticCurveTo(x + 10, y1 - (x / 20 % 2 ? 9 : 1) + e, x, y1 - 5 + e); g.closePath(); };
    for (const [e, c] of [[5, TINTA], [3.5, '#e8c98a'], [-1, '#2f9fc4']]) { margem(e); g.fillStyle = c; g.fill(); }
    g.lineWidth = 2; g.strokeStyle = '#7fd0e6'; g.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const x = acaso(i, 3) * W, y = y0 + 14 + acaso(i, 9) * (y1 - y0 - 28); g.beginPath(); g.moveTo(x - 7, y); g.quadraticCurveTo(x - 3, y - 3, x, y); g.quadraticCurveTo(x + 3, y + 3, x + 7, y); g.stroke(); }
    g.lineCap = 'butt';
  }

  function fundo(g, f) {
    const W = R.COLS * T, H = R.LINS * T, mata = !!f.rio;
    const [c1, c2, c3] = mata ? ['#6fbf6a', '#66b562', '#4c9a50'] : { patio: ['#f3c9a0', '#edc094', '#dba878'], fronteira: ['#d9c65f', '#d2be55', '#b59f3c'], cidade: ['#b9aed0', '#b1a5ca', '#9d90b8'] }[f.cenario] || ['#9bd36a', '#93cc62', '#74b04a'];
    g.fillStyle = c1; g.fillRect(0, 0, W, H);
    for (let y = 0; y < R.LINS; y++) for (let x = 0; x < R.COLS; x++) {
      if ((x + y) % 2) { g.fillStyle = c2; g.fillRect(x * T, y * T, T, T); }
      for (let k = 0; k < 3; k++) {
        const a = x * T + acaso(x, y, k) * 36 + 2, b = y * T + acaso(y, x, k + 5) * 36 + 2;
        if (f.cenario === 'patio' || f.cenario === 'cidade') { if (!k) { g.strokeStyle = c3; g.lineWidth = 1; g.globalAlpha = .5; g.strokeRect(x * T + .5, y * T + .5, T, T); g.globalAlpha = 1; } continue; }
        g.strokeStyle = c3; g.lineWidth = 1.4; g.beginPath(); g.moveTo(a, b); g.lineTo(a + 1.5, b - 4); g.moveTo(a + 3, b); g.lineTo(a + 4.5, b - 3); g.stroke();
      }
    }
    if (mata) rio(g, f);
    const traca = () => { g.beginPath(); for (const r of f.rotas) r.caminho.forEach(([x, y], i) => { const a = (x + .5) * T, b = (y + .5) * T; i ? g.lineTo(a, b) : g.moveTo(a, b); }); };
    const piso = { patio: ['#fff', '#e2725b'], fronteira: ['#8f6b3a', '#c79a5b'], cidade: ['#e9e2f5', '#4a4260'] }[f.cenario];
    g.lineJoin = mata ? 'miter' : 'round'; g.lineCap = 'butt';
    for (const [w, c] of mata ? [[36, TINTA], [33, '#a8743f'], [28, '#d9a566']] : [[39, TINTA], [36, piso ? piso[0] : '#f6e3bd'], [28, piso ? piso[1] : '#7d7391']]) { traca(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
    if (mata) { // Passarela de madeira: tábuas atravessadas
      g.strokeStyle = '#a8743f'; g.lineWidth = 1.5;
      for (const t of f.trechos) for (let k = 0; k <= t.c * 5; k++) {
        const d = k / 5, x = (t.ax + t.dx * d + .5) * T, y = (t.ay + t.dy * d + .5) * T;
        g.beginPath(); g.moveTo(x - t.dy * 14, y - t.dx * 14); g.lineTo(x + t.dy * 14, y + t.dx * 14); g.stroke();
      }
    } else if (f.cenario === 'cidade') { // faixa central
      traca(); g.lineWidth = 2; g.strokeStyle = '#ffc233'; g.setLineDash([8, 8]); g.stroke(); g.setLineDash([]);
    } else if (f.cenario === 'patio') { // amarelinha e piso
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.2; for (const t of f.trechos) for (let k = 0; k <= t.c * 3; k++) { const x = (t.ax + t.dx * k / 3 + .5) * T, y = (t.ay + t.dy * k / 3 + .5) * T; g.beginPath(); g.moveTo(x - t.dy * 14, y - t.dx * 14); g.lineTo(x + t.dy * 14, y + t.dx * 14); g.stroke(); }
    } else if (f.cenario === 'fronteira') { // estrada de terra
      for (const r of f.rotas) for (let k = 0; k < r.extensao * 5; k++) { const p = r.ponto(k / 5); g.fillStyle = k % 2 ? '#b58748' : '#d8b074'; g.beginPath(); g.arc((p.x + .5) * T + (acaso(k, 2) - .5) * 24, (p.y + .5) * T + (acaso(k, 7) - .5) * 24, 1.6, 0, 7); g.fill(); }
    } else for (let d = -0.4; d < f.extensao; d += 0.25) { // Paralelepípedos
      const p = f.ponto(Math.max(0, d));
      for (let k = -1; k <= 1; k++) if (acaso(Math.round(d * 4), k) > .55) {
        g.fillStyle = acaso(k, Math.round(d * 4)) > .5 ? '#8c82a0' : '#70668a';
        g.beginPath(); g.roundRect((p.x + .5) * T + p.dy * k * 8 - 3.5, (p.y + .5) * T + p.dx * k * 8 - 2.5, 7, 5, 1.5); g.fill();
      }
    }
    // Bandeirinhas nas entradas de cima
    const cores = ['#ff5a5f', '#ffc233', '#2f86e0', '#fff'];
    for (const r of f.rotas) if (r.caminho[0][1] < 0) {
    const bx = (r.caminho[0][0] + .5) * T - 36;
    g.strokeStyle = TINTA; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, 12); g.quadraticCurveTo(bx + 36, 30, bx + 72, 12); g.stroke();
    for (let i = 0; i < 7; i++) { const u = (i + .5) / 7, x = bx + 72 * u, y = 12 + 36 * u * (1 - u); poli(g, [[x - 4, y], [x + 4, y], [x + 4, y + 9], [x, y + 6], [x - 4, y + 9]], cores[i % 4], 1); }
    }
    let i = 0;
    for (const [k, tipo] of Object.entries(f.enfeites)) {
      const [x, y] = k.split(',').map(Number), a = (x + .5) * T, b = (y + .5) * T;
      if (tipo === 'casa') casa(g, a, b, i++); else if (tipo === 'palafita') palafita(g, a, b, i++); else if (tipo === 'arvore') (mata ? palmeira : arvore)(g, a, b);
      else if (tipo === 'predio') predio(g, a, b, i++); else if ({ ipe, banco, quadra, posto }[tipo]) ({ ipe, banco, quadra, posto })[tipo](g, a, b);
    }
    escola(g, (f.escola + .5) * T, 8.5 * T, f.placa);
  }

  // UBS fluvial
  function barco(g, x, y, tempo, vira = 1) {
    g.save(); g.translate(x, 0); g.scale(vira, 1); x = 0;
    y += Math.sin(tempo * 2) * 1.2;
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(x, y + 14, 31, 5, 0, 0, 7); g.fill();
    poli(g, [[x - 30, y + 2], [x + 32, y + 2], [x + 23, y + 14], [x - 24, y + 14]], '#fff');
    g.fillStyle = '#ff5a5f'; g.fillRect(x - 25, y + 6, 50, 3);
    rr(g, x - 22, y - 10, 38, 12, 2, '#fff'); rr(g, x - 25, y - 14, 44, 5, 2, '#2f86e0');
    for (const k of [-18, -8, 7]) rr(g, x + k, y - 7, 6, 5, 1, '#7bdff2', 1.1);
    rr(g, x - 16, y - 19, 20, 5, 1, '#3c4a8a', 1.2); // painel solar
    cruz(g, x + 1.5, y - 4, 7, '#ff5a5f');
    g.restore();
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
    } else if (tipo === 'bloqueio') {
      poli(g, [[x - 14, y + 13], [x - 11, y - 3], [x + 11, y - 3], [x + 14, y + 13]], '#fff'); poli(g, [[x - 15, y - 2], [x, y - 15], [x + 15, y - 2]], COR.bloqueio); cruz(g, x, y - 6.5, 7, '#fff');
      poli(g, [[x - 4, y + 13], [x, y], [x + 4, y + 13]], '#4a3d5c', 1.2);
      for (const k of [-13, 13]) { poli(g, [[x + k - 4, y + 15], [x + k, y + 5], [x + k + 4, y + 15]], '#ff5a5f', 1.2); g.fillStyle = '#fff'; g.fillRect(x + k - 2, y + 10, 4, 2); }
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
    if (tipo !== 'boato' && tipo !== 'febre') sombra(g, x, y + 13, tipo === 'polio' ? 13 : 9, 3.5);
    y += b;
    const olhos = (dx, dy, r, brava = true) => {
      for (const s of [-1, 1]) { bola(g, x + s * dx, y + dy, r, '#fff', 1); g.fillStyle = TINTA; g.beginPath(); g.arc(x + s * dx, y + dy + .5, r * .5, 0, 7); g.fill(); }
      if (brava) { g.lineWidth = 1.6; g.strokeStyle = TINTA; g.beginPath(); g.moveTo(x - dx - r, y + dy - r - 1); g.lineTo(x - 1, y + dy - 1); g.moveTo(x + dx + r, y + dy - r - 1); g.lineTo(x + 1, y + dy - 1); g.stroke(); }
    };
    if (tipo === 'febre') { // mosquito: voa acima da própria sombra
      sombra(g, x, y + 17 - b, 8, 3); y -= 4;
      const bate = Math.sin(tempo * 45 + id) * .35;
      for (const s of [-1, 1]) oval(g, x + s * 8, y - 7, 9, 4, dor ? '#fff' : 'rgba(225,245,255,.85)', 1.2, s * (-.5 + bate));
      g.lineWidth = 1.5; g.strokeStyle = TINTA; g.beginPath();
      for (const s of [-1, 1]) for (const k of [2, 6]) { g.moveTo(x + s * 3, y + k); g.lineTo(x + s * 9, y + k + 2); g.lineTo(x + s * 10, y + k + 8); } g.stroke();
      oval(g, x, y + 5, 4.5, 9, dor ? '#fff' : '#ffd23f'); g.fillStyle = TINTA; for (const k of [4, 8]) g.fillRect(x - 4, y + k, 8, 1.8);
      g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, y - 1); g.stroke();
      bola(g, x, y - 5, 5.5, dor ? '#fff' : '#6b4b8a'); olhos(2.6, -6, 2.2);
      g.lineWidth = 1.6; g.strokeStyle = TINTA; g.beginPath(); g.moveTo(x, y - 1); g.lineTo(x, y + 4); g.stroke();
    } else if (tipo === 'hpv') {
      for (let i = 0; i < 10; i++) { const a = i * .628 + tempo * .6; bola(g, x + Math.cos(a) * 10, y + Math.sin(a) * 10, 3.3, i % 2 ? '#ffb3da' : '#ff7ac0', 1.2); }
      bola(g, x, y, 9.5, dor ? '#fff' : '#f04fa3'); for (const [a, c] of [[-5, 4], [0, 6.5], [5, 4]]) bola(g, x + a, y + c, 1.6, '#ffb3da', .6); olhos(3.6, -1.5, 2.7, false);
      g.lineWidth = 1.4; g.strokeStyle = TINTA; g.beginPath(); g.moveTo(x - 7, y - 5); g.lineTo(x - 1.5, y - 4.5); g.moveTo(x + 7, y - 5); g.lineTo(x + 1.5, y - 4.5); g.stroke();
    } else if (tipo === 'meningite') { // diplococo: duas metades que pulsam
      const k = 1 + Math.sin(tempo * 9 + id) * .05;
      for (const s of [-1, 1]) oval(g, x + s * 8, y, 9 * k, 14 * k, dor ? '#fff' : s < 0 ? '#e23b2e' : '#ff6a3d', 2.2);
      for (const s of [-1, 1]) { bola(g, x + s * 7, y - 3, 3.4, '#fff', 1.2); g.fillStyle = TINTA; g.beginPath(); g.arc(x + s * 6.4, y - 2.4, 1.7, 0, 7); g.fill(); }
      g.lineWidth = 2; g.strokeStyle = TINTA; g.beginPath(); g.moveTo(x - 12, y - 9); g.lineTo(x - 3, y - 5); g.moveTo(x + 12, y - 9); g.lineTo(x + 3, y - 5); g.moveTo(x - 5, y + 6); g.lineTo(x - 2, y + 4); g.lineTo(x + 1, y + 6.5); g.lineTo(x + 5, y + 4); g.stroke();
    } else if (tipo === 'importado') { // sarampo de viagem: maior e com mala
      g.lineWidth = 2.8; g.strokeStyle = TINTA; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .628 + tempo * 1.5; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 14.5, y + Math.sin(a) * 14.5); } g.stroke();
      bola(g, x, y, 10.5, dor ? '#fff' : '#d81e4a'); for (const [a, c] of [[-6, 4], [2, 7], [7, -3], [-3, -7]]) bola(g, x + a, y + c, 1.5, '#7d0a28', 0); olhos(3.8, -2, 2.8);
      g.lineWidth = 1.5; g.strokeStyle = TINTA; g.strokeRect(x + 9, y + 1, 5, 4); rr(g, x + 5, y + 4, 13, 9, 2, '#c98f52', 1.4); g.fillStyle = '#ffc233'; g.fillRect(x + 7.5, y + 7, 3.5, 3);
    } else if (tipo === 'novo') {
      for (let i = 0; i < 8; i++) { const a = i * .785 - tempo * .8, c = Math.cos(a), q = Math.sin(a); g.lineWidth = 2.6; g.strokeStyle = TINTA; g.beginPath(); g.moveTo(x + c * 8, y + q * 8); g.lineTo(x + c * 13, y + q * 13); g.stroke(); rr(g, x + c * 13.5 - 2.4, y + q * 13.5 - 2.4, 4.8, 4.8, 1.5, '#3de0c8', 1.1); }
      bola(g, x, y, 10, dor ? '#fff' : mutacao === 'vacina' ? '#8a93ad' : '#2d3e73'); olhos(3.8, -2, 2.8);
      if (mutacao !== 'vacina') { g.fillStyle = '#3de0c8'; g.font = '800 9px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', x, y + 5.5); } else { g.lineWidth = 1.4; g.strokeStyle = TINTA; g.beginPath(); g.arc(x, y + 7, 3, 3.5, 5.9); g.stroke(); }
    } else if (tipo === 'sarampo') {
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

  window.Desenho = { T, TINTA, COR, fundo, barco, palafita, palmeira, predio, ipe, posto, casa, arvore, quadra, escola, torre, dona, inimigo, bola, rr, cruz };
}
