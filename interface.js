/* Tela, toques, sons e laço principal. */
{
  const R = window.Regras, D = window.Desenho, T = D.T;
  const $ = (id) => document.getElementById(id);
  const CHAVE = 'defesa-do-bairro-v1';
  const FATOS = [
    'A meta de cobertura contra o sarampo é de 95%, porque ele é muito contagioso.',
    'O Programa Nacional de Imunizações foi criado em 1973.',
    'A vacina da gripe é atualizada todo ano porque o vírus muda.',
    'Boato se combate com informação clara e conversa perto de casa.',
    'O último caso de pólio no Brasil foi registrado em 1989.',
    'A maioria das vacinas da rotina é guardada entre 2 °C e 8 °C.',
    'Uma pessoa com sarampo pode transmitir o vírus antes de as manchas aparecerem.',
    'Desde novembro de 2024, o Brasil usa só a vacina injetável contra a pólio.',
    'A varíola foi declarada erradicada em 1980, graças à vacinação.'
  ];

  let J = R.novoJogo();
  let compra = null, foco = null, vel = 1, pausado = false, aberto = true, somLigado = true, relogio = 0;
  let efeitos = [], tremor = 0, infoAtual = '', acoesAtual = '';
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // ---------- Partida salva (entre ondas) ----------
  const guardar = () => { try { J.fim ? localStorage.removeItem(CHAVE) : localStorage.setItem(CHAVE, JSON.stringify({ ...J, eventos: [] })); } catch (e) { /* sem armazenamento */ } };
  const salva = () => { try { const s = JSON.parse(localStorage.getItem(CHAVE)); return s && s.torres && (s.onda > 0 || s.torres.length) ? R.converter(s) : null; } catch (e) { return null; } };

  // ---------- Sons ----------
  let audio = null;
  const ultimo = {};
  function bip(nome, notas, tipo = 'triangle', vol = .06, passo = .07) {
    if (!somLigado || !audio || relogio - (ultimo[nome] || -1) < .07) return;
    ultimo[nome] = relogio;
    notas.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * passo;
      o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + passo * 1.8);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + passo * 2);
    });
  }
  addEventListener('pointerdown', () => { try { audio = audio || new AudioContext(); audio.resume(); } catch (e) { /* sem áudio */ } });

  // ---------- Mapa ----------
  const tela = $('mapa'), g = tela.getContext('2d'), base = document.createElement('canvas');
  const W = R.COLS * T, H = R.LINS * T;
  let esc = 1;
  function ajustar() {
    const p = $('palco'), l = Math.min(p.clientWidth - 8, (p.clientHeight - 8) * W / H), dpr = Math.min(devicePixelRatio || 1, 3);
    if (l < 50) return;
    tela.style.width = l + 'px'; tela.style.height = l * H / W + 'px';
    esc = l * dpr / W;
    for (const c of [tela, base]) { c.width = Math.round(W * esc); c.height = Math.round(H * esc); }
    const b = base.getContext('2d'); b.setTransform(esc, 0, 0, esc, 0, 0); D.fundo(b);
    $('cob').style.setProperty('--larg', $('cob').clientWidth + 'px');
  }
  const olheiro = new ResizeObserver(ajustar); olheiro.observe($('palco'));
  document.fonts?.ready.then(ajustar);
  const px = (v) => (v + .5) * T;

  function desenhar() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0);
    const s = tremor > 0 && !calmo ? Math.sin(relogio * 70) * tremor * 6 : 0;
    g.setTransform(esc, 0, 0, esc, s * esc, 0);

    if (compra) for (let y = 0; y < R.LINS; y++) for (let x = 0; x < R.COLS; x++) if (R.podeConstruir(J, x, y)) {
      g.fillStyle = 'rgba(255,255,255,.38)'; g.beginPath(); g.roundRect(x * T + 4, y * T + 4, 32, 32, 7); g.fill();
    }
    if (foco) {
      const r = R.TORRES[foco.tipo].alcance[foco.nivel];
      if (r) { g.beginPath(); g.arc(px(foco.x), px(foco.y), r * T, 0, 7); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill(); g.setLineDash([6, 5]); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); g.setLineDash([]); }
      g.lineWidth = 3; g.strokeStyle = '#fff'; g.beginPath(); g.roundRect(foco.x * T + 1, foco.y * T + 1, 38, 38, 8); g.stroke();
    }
    const h = J.dona, ph = R.ponto(h.d);
    if (R.mutiraoPronto(J)) { // Área que o mutirão alcança, quando está pronto
      g.setLineDash([3, 6]); g.lineWidth = 2; g.strokeStyle = '#ffc233'; g.beginPath(); g.arc(px(ph.x), px(ph.y), R.REGRAS.mutiraoAlcance * T, 0, 7); g.stroke(); g.setLineDash([]);
    }
    if (Math.abs(h.alvo - h.d) > .05) { const a = R.ponto(h.alvo); g.lineWidth = 2.5; g.strokeStyle = '#ffc233'; g.beginPath(); g.ellipse(px(a.x), px(a.y) + 8, 11, 5, 0, 0, 7); g.stroke(); }

    // Quem está mais embaixo na tela aparece na frente.
    const itens = [];
    for (const t of J.torres) itens.push([t.y, () => {
      const x = px(t.x), y = px(t.y), parada = !t.ativa || t.calada > 0;
      g.globalAlpha = parada ? .5 : 1; D.torre(g, t.tipo, x, y, t.nivel, parada ? 0 : relogio, t.mira); g.globalAlpha = 1;
      if (parada) {
        D.bola(g, x + 13, y - 14, 7.5, t.calada > 0 ? '#3c2a4d' : '#7bdff2');
        g.lineWidth = 2; g.strokeStyle = t.calada > 0 ? '#ffc233' : D.TINTA; g.beginPath();
        if (t.calada > 0) { g.moveTo(x + 10, y - 17); g.lineTo(x + 16, y - 11); g.moveTo(x + 16, y - 17); g.lineTo(x + 10, y - 11); }
        else for (let i = 0; i < 3; i++) { const c = Math.cos(i * 1.047) * 5, q = Math.sin(i * 1.047) * 5; g.moveTo(x + 13 - c, y - 14 - q); g.lineTo(x + 13 + c, y - 14 + q); }
        g.stroke();
      }
    }]);
    for (const e of J.inimigos) itens.push([e.y, () => {
      const x = px(e.x), y = px(e.y);
      if (e.marca > 0) { g.lineWidth = 2; g.strokeStyle = D.COR.lab; g.beginPath(); g.arc(x, y, 18, 0, 7); g.stroke(); }
      D.inimigo(g, e.tipo, x, y, relogio, e.id, J.resistencia, e.dor > 0);
      if (e.vida < e.max) { g.fillStyle = D.TINTA; g.fillRect(x - 12, y - 22, 24, 5); g.fillStyle = e.lento > 0 ? '#7bdff2' : '#ffc233'; g.fillRect(x - 11, y - 21, 22 * Math.max(0, e.vida / e.max), 3); }
    }]);
    itens.push([ph.y + .01, () => D.dona(g, px(ph.x), px(ph.y), relogio, h.vira, h.andando)]);
    itens.sort((a, b) => a[0] - b[0]).forEach((i) => i[1]());

    for (const f of efeitos) {
      const k = f.t / f.dur;
      g.globalAlpha = 1 - k * k;
      if (f.e === 'tiro') {
        const u = Math.min(1, k * 1.5), x = px(f.de.x) + (px(f.para.x) - px(f.de.x)) * u, y = px(f.de.y) - 9 + (px(f.para.y) - px(f.de.y) + 9) * u;
        if (f.tipo === 'lab') { g.lineWidth = 4 * (1 - k) + 1; g.strokeStyle = D.COR.lab; g.beginPath(); g.moveTo(px(f.de.x), px(f.de.y) - 12); g.lineTo(px(f.para.x), px(f.para.y)); g.stroke(); }
        else D.bola(g, x, y, 3.4, D.COR[f.tipo], 1.2);
      } else if (f.e === 'pulso') {
        g.lineWidth = 5 * (1 - k) + 1; g.strokeStyle = D.COR[f.tipo]; g.beginPath(); g.arc(px(f.x), px(f.y), f.r * T * Math.min(1, .3 + k), 0, 7); g.stroke();
      } else if (f.e === 'mutirao') {
        g.beginPath(); g.arc(px(f.x), px(f.y), f.r * T * Math.min(1, .25 + k * 1.2), 0, 7); g.fillStyle = 'rgba(255,194,51,.4)'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke();
      } else if (f.e === 'curado') {
        for (let i = 0; i < 6; i++) { const a = i * 1.05 + f.x; D.bola(g, px(f.x) + Math.cos(a) * 22 * k, px(f.y) + Math.sin(a) * 22 * k, 3 * (1 - k) + .5, i % 2 ? '#ffc233' : '#fff', 0); }
      }
      if (f.txt) { g.font = '800 14px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.lineWidth = 3.5; g.lineJoin = 'round'; g.strokeStyle = D.TINTA; g.fillStyle = f.cor || '#fff'; const y = px(f.y) - 14 - 16 * k; g.strokeText(f.txt, px(f.x), y); g.fillText(f.txt, px(f.x), y); }
      g.globalAlpha = 1;
    }
  }

  // ---------- Avisos ----------
  let relFaixa = 0;
  function faixa(titulo, texto, seg = 3) { $('faixa').innerHTML = `<b>${titulo}</b>${texto || ''}`; $('faixa').classList.add('on'); clearTimeout(relFaixa); relFaixa = setTimeout(() => $('faixa').classList.remove('on'), seg * 1000); }

  function tratar(ev) {
    const novo = (dur, extra) => efeitos.length < 160 && efeitos.push({ ...ev, t: 0, dur, ...extra });
    switch (ev.e) {
      case 'tiro': novo(.25); if (ev.tipo === 'lab') bip('lab', [180, 120], 'sawtooth', .025); break;
      case 'pulso': novo(.4); break;
      case 'curado': novo(.6, { txt: '+' + ev.v, cor: '#ffc233' }); bip('curado', [660, 880], 'triangle', .035, .05); break;
      case 'doses': novo(.9, { txt: '+' + ev.v, cor: '#ffc233' }); break;
      case 'calou': novo(1, { txt: 'Boato!', cor: '#ffb3b5' }); bip('calou', [200, 150], 'square', .03); break;
      case 'escapou': tremor = .3; novo(1, { txt: ev.tipo === 'boato' ? '−4% cobertura' : '−' + R.INIMIGOS[ev.tipo].perda, cor: '#ffb3b5', y: ev.y - .6 }); bip('escapou', [220, 165, 110], 'square', .05); break;
      case 'mutirao': novo(.7); bip('mutirao', [523, 659, 784, 1047], 'triangle', .08); break;
      case 'ondaVencida': {
        const mut = ev.mutou ? `A gripe mutou e resiste mais à ${R.TORRES[ev.mutou].nome.toLowerCase()}. ` : '';
        if (!J.fim) faixa(ev.perfeita ? 'Onda perfeita!' : 'Onda vencida!', `+${ev.ganhoCob}% de cobertura, +${ev.ganhoDoses} doses. ${mut}<br><i>${FATOS[(J.onda - 1) % FATOS.length]}</i>`, 7);
        bip('venceu', [523, 659, 784], 'triangle', .07, .1); guardar(); break;
      }
      case 'vitoria': case 'derrota': guardar(); fim(); break;
    }
  }

  // ---------- Painel ----------
  const loja = $('loja');
  loja.innerHTML = Object.entries(R.TORRES).map(([k, t]) => `<button data-t="${k}" aria-pressed="false"><canvas width="132" height="132"></canvas>${t.curto || t.nome}<b>${t.custo}</b></button>`).join('');
  for (const b of loja.children) {
    const c = b.querySelector('canvas').getContext('2d'); c.scale(3, 3); D.torre(c, b.dataset.t, 22, 25, 0, 0);
    b.onclick = () => { const k = b.dataset.t; compra = compra === k ? null : k; foco = null; painel(); };
  }

  const plural = { sarampo: 'sarampo', gripe: 'gripe', polio: 'pólio', boato: 'boatos' };
  function textoAcoes() {
    if (!foco) return '';
    const t = foco, def = R.TORRES[t.tipo], c = R.custoMelhoria(t);
    return (c ? `<button data-a="melhorar" class="forte" ${J.doses < c ? 'disabled' : ''}>Melhorar<br>${c} doses</button>` : '<button disabled>Nível máximo</button>') +
      (def.frio ? `<button data-a="alternar">${t.desligada ? 'Ligar' : 'Desligar'}</button>` : '') +
      `<button data-a="vender">Vender<br>+${R.valorVenda(t)} doses</button>`;
  }
  function textoInfo() {
    if (foco) {
      const t = foco, def = R.TORRES[t.tipo], n = t.nivel;
      const estado = t.desligada ? 'Desligada.' : !t.ativa ? 'Sem refrigeração: construa uma UBS ou desligue outra torre.' : t.tipo === 'ubs' ? `Produz ${def.doses[n]} doses a cada ${def.cadencia} s e refrigera ${def.capacidade[n]} torres.` : def.texto;
      return `<div><b>${def.nome}, nível ${n + 1}.</b> ${estado}</div>`;
    }
    if (compra) {
      const t = R.TORRES[compra];
      return `<div><b>${t.nome}.</b> ${t.texto} ${J.doses < t.custo ? `<b>Faltam ${t.custo - J.doses} doses.</b>` : t.frio && J.frio.uso >= J.frio.cap ? '<b>A rede de frio está cheia: construa uma UBS antes.</b>' : 'Toque num terreno claro.'}</div>`;
    }
    if (J.fim) return '';
    if (J.emOnda) return `<div><b>Onda ${J.onda + 1} de ${R.ONDAS.length}.</b> Restam ${J.fila.length + J.inimigos.length} inimigos. Toque na rua para mover Dona Dose.</div>`;
    const soma = {}; for (const [t, n] of R.composicao(J)) soma[t] = (soma[t] || 0) + n;
    const im = R.imunidade(J.cobertura);
    return `<div><b>Próxima onda:</b> ${Object.entries(soma).map(([t, n]) => `${n} ${plural[t]}`).join(', ')}. ` +
      (R.reintroducao(J) ? '<b>Cobertura baixa: a pólio voltou.</b>' : im ? `Imunidade coletiva: doenças ${im * 100}% mais fracas.` : 'Com 65% de cobertura, as doenças enfraquecem.') + '</div>';
  }
  function painel() {
    R.atualizarFrio(J);
    $('doses').textContent = J.doses; $('criancas').textContent = J.criancas; $('criancas').parentNode.classList.toggle('alerta', J.criancas <= 6);
    $('frio').textContent = J.frio.uso + '/' + J.frio.cap; $('cobTxt').textContent = J.cobertura + '%';
    $('cob').firstElementChild.style.width = J.cobertura + '%';
    for (const b of loja.children) { b.setAttribute('aria-pressed', b.dataset.t === compra); b.classList.toggle('caro', J.doses < R.TORRES[b.dataset.t].custo); }
    const txt = textoInfo(); if (txt !== infoAtual) { infoAtual = txt; $('info').innerHTML = txt; }
    const ac = textoAcoes(); if (ac !== acoesAtual) { acoesAtual = ac; $('acoes').innerHTML = ac; }
    $('acoes').classList.toggle('fora', !foco); loja.classList.toggle('fora', !!foco);
    const o = $('onda'), rot = J.emOnda ? `Onda ${J.onda + 1} em curso` : `Chamar onda ${Math.min(J.onda + 1, R.ONDAS.length)}`;
    if (o.textContent !== rot) o.textContent = rot; o.disabled = J.emOnda || !!J.fim;
    const m = $('mutirao'), carga = Math.round(100 * (1 - J.mutirao / R.REGRAS.mutiraoEspera));
    m.style.setProperty('--c', carga + '%'); m.disabled = !R.mutiraoPronto(J) || pausado;
  }

  $('acoes').onclick = (ev) => {
    const a = ev.target.dataset.a; if (!a || !foco) return;
    if (a === 'melhorar') { if (R.melhorar(J, foco)) bip('melhorar', [440, 660, 880]); }
    else if (a === 'alternar') R.alternar(J, foco);
    else { R.vender(J, foco); foco = null; bip('vender', [440, 330]); }
    painel(); if (!J.emOnda) guardar();
  };

  tela.addEventListener('pointerdown', (ev) => {
    if (aberto) return;
    const r = tela.getBoundingClientRect(), b = tela.clientLeft;
    const x = Math.floor((ev.clientX - r.left - b) / tela.clientWidth * R.COLS), y = Math.floor((ev.clientY - r.top - b) / tela.clientHeight * R.LINS);
    const t = J.torres.find((q) => q.x === x && q.y === y);
    if (t) { foco = foco === t ? null : t; compra = null; }
    else if (compra && R.podeConstruir(J, x, y)) {
      if (R.construir(J, compra, x, y)) { bip('construir', [330, 494]); compra = null; if (!J.emOnda) guardar(); }
      else bip('nao', [160], 'square', .04);
    } else if (R.moverDona(J, x, y)) foco = null;
    else { foco = null; compra = null; }
    painel();
  });

  const chamar = () => { if (!pausado && !aberto && R.iniciarOnda(J)) { compra = null; $('faixa').classList.remove('on'); bip('onda', [392, 392, 523], 'square', .04, .12); painel(); } };
  const pausar = (v = !pausado) => { pausado = v; $('icoPausa').setAttribute('d', v ? 'M4 2l12 7-12 7z' : 'M3 2h4v14H3zM11 2h4v14h-4z'); $('pausa').setAttribute('aria-label', v ? 'Continuar' : 'Pausar'); if (v) faixa('Pausado', 'Você ainda pode construir.', 2); };
  $('onda').onclick = chamar;
  $('mutirao').onclick = () => R.mutirao(J);
  $('vel').onclick = () => { vel = vel % 3 + 1; $('vel').textContent = vel + '×'; };
  $('pausa').onclick = () => pausar();
  $('som').onclick = () => { somLigado = !somLigado; $('som').setAttribute('aria-pressed', somLigado); };
  addEventListener('keydown', (ev) => {
    if (aberto || ev.repeat) return;
    const b = loja.children[+ev.key - 1], k = ev.key.toLowerCase();
    if (b) b.click(); else if (k === 'escape') { compra = foco = null; painel(); }
    else if (k === 'm') R.mutirao(J); else if (k === 'p') pausar();
    else if (k === ' ' && ev.target.tagName !== 'BUTTON') { ev.preventDefault(); chamar(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && J.emOnda) pausar(true); });

  // ---------- Cartaz de abertura e de fim ----------
  function capa(estrelas) {
    const c = $('capa').getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0);
    c.fillStyle = '#7bdff2'; c.beginPath(); c.roundRect(0, 0, 360, 190, 14); c.fill(); c.save(); c.clip();
    D.bola(c, 296, 44, 24, '#ffc233', 0);
    c.fillStyle = '#c79be8'; c.beginPath(); c.ellipse(80, 170, 150, 70, 0, 0, 7); c.fill(); c.fillStyle = '#a97bd0'; c.beginPath(); c.ellipse(300, 175, 140, 60, 0, 0, 7); c.fill();
    c.fillStyle = '#9bd36a'; c.fillRect(0, 142, 360, 50); c.fillStyle = '#7d7391'; c.fillRect(0, 158, 360, 32);
    c.save(); c.scale(1.7, 1.7); D.torre(c, 'ubs', 30, 72, 0, 0); D.torre(c, 'sala', 182, 72, 0, 0, estrelas ? -1.6 : -2.6); c.restore();
    if (estrelas === undefined) [['sarampo', 250, 58], ['boato', 212, 40], ['gripe', 112, 48], ['polio', 62, 40]].forEach(([t, x, y], i) => D.inimigo(c, t, x, y, i));
    else for (let i = 0; i < 3; i++) {
      c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * .628 - 1.571, r = k % 2 ? 10 : 22; c.lineTo(110 + i * 70 + Math.cos(a) * r, 34 + Math.sin(a) * r); } c.closePath();
      c.fillStyle = i < estrelas ? '#ffc233' : '#ffffff99'; c.fill(); c.lineWidth = 2; c.strokeStyle = D.TINTA; c.stroke();
    }
    D.dona(c, 180, 132, 0, 1, false, 2.7); c.restore();
  }
  function cartaz(titulo, texto, principal, acao, segundo, acao2, estrelas) {
    aberto = true; $('cartaz').hidden = false; $('cTitulo').textContent = titulo; if (texto) $('cTexto').textContent = texto;
    $('cPrincipal').textContent = principal; $('cSegundo').hidden = !segundo; $('cSegundo').textContent = segundo || '';
    const fechar = (f) => () => { f && f(); aberto = false; $('cartaz').hidden = true; painel(); };
    $('cPrincipal').onclick = fechar(acao); $('cSegundo').onclick = fechar(acao2); capa(estrelas);
  }
  const recomecar = () => { J = R.novoJogo(); compra = foco = null; efeitos = []; pausar(false); guardar(); };
  function fim() {
    const n = R.estrelas(J);
    if (J.fim === 'vitoria') {
      bip('fim', [523, 659, 784, 1047, 1319], 'triangle', .08, .13);
      cartaz(n === 3 ? 'Bairro imunizado!' : 'Escola protegida!', `Cobertura final de ${J.cobertura}% e ${J.criancas} de ${R.REGRAS.criancas} crianças protegidas. ` + (n === 3 ? 'Você passou da meta de 95%.' : `Alcance ${n === 2 ? 95 : 80}% de cobertura para ganhar mais uma estrela.`), 'Jogar de novo', recomecar, null, null, n);
    } else cartaz('A escola fechou', `O surto venceu na onda ${J.onda + 1}. ` + (J.torres.some((t) => t.tipo === 'som') ? 'Melhore as torres perto das curvas e guarde o mutirão para os grupos grandes.' : 'Tente um carro de som: ele derruba boatos e protege as outras torres.'), 'Tentar de novo', recomecar, null, null, 0);
  }

  // ---------- Laço principal ----------
  let antes = 0, conta = 0;
  function quadro(agora) {
    const dt = Math.min(.1, (agora - antes) / 1000 || 0); antes = agora; relogio += dt;
    if (!pausado && !aberto) { let resta = dt * vel; while (resta > 0) { const p = Math.min(resta, 1 / 60); R.passo(J, p); resta -= p; } }
    const evs = J.eventos; J.eventos = []; evs.forEach(tratar);
    if (!pausado) { efeitos.forEach((f) => { f.t += dt * Math.min(vel, 2); }); efeitos = efeitos.filter((f) => f.t < f.dur); }
    tremor = Math.max(0, tremor - dt);
    if (foco && !J.torres.includes(foco)) foco = null;
    if (conta++ % 6 === 0) painel();
    desenhar(); requestAnimationFrame(quadro);
  }

  function comecar(dados) {
    if (dados && dados.J) { J = R.converter(dados.J); J.eventos = []; }
    const s = !dados?.J && salva();
    if (s) cartaz('Defesa do bairro', '', `Continuar na onda ${s.onda + 1}`, () => { J = s; }, 'Começar de novo', recomecar);
    else if (dados?.J && !J.fim) { aberto = false; $('cartaz').hidden = true; pausar(true); }
    else cartaz('Defesa do bairro', '', 'Jogar');
    ajustar(); painel(); requestAnimationFrame(quadro);
  }
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ J: aberto ? null : { ...J, eventos: [] } }));
  if (hot?.ready) hot.ready(comecar); else comecar(hot?.data ?? {});
  window.Partida = { get J() { return J; } };
}
