/* Tela, toques, sons e laço principal. */
{
  const R = window.Regras, D = window.Desenho, T = D.T;
  const $ = (id) => document.getElementById(id);
  const CHAVE = 'defesa-do-bairro-v1';
  const FATOS = {
    1: [
      'A meta de cobertura contra o sarampo é de 95%, porque ele é muito contagioso.',
      'O Programa Nacional de Imunizações foi criado em 1973.',
      'A vacina da gripe é atualizada todo ano porque o vírus muda.',
      'Conversar pessoalmente com as famílias pode ajudar a aumentar a vacinação infantil.',
      'O último caso de pólio por vírus selvagem no Brasil foi em 1989.',
      'A maioria das vacinas da rotina é guardada entre 2 °C e 8 °C.',
      'Uma pessoa com sarampo pode transmitir o vírus antes de as manchas aparecerem.',
      'Desde novembro de 2024, a vacinação de rotina contra a pólio no Brasil é só com a injetável.',
      'A varíola foi declarada erradicada em 1980, graças à vacinação.'
    ],
    2: [
      'UBS fluviais são barcos que levam equipes de Saúde da Família às comunidades ribeirinhas.',
      'Macacos não transmitem febre amarela. Eles também adoecem e servem de alerta.',
      'No Brasil de hoje, quem transmite a febre amarela são mosquitos de mata: Haemagogus e Sabethes.',
      'Os últimos casos de febre amarela urbana no Brasil foram registrados em 1942.',
      'A febre amarela não passa de pessoa para pessoa.',
      'Nunca se vacinou contra a febre amarela e vai a uma área de risco? Vacine-se pelo menos dez dias antes.',
      'A Operação Gota leva vacinas a lugares de difícil acesso na Amazônia Legal.',
      'As UBS fluviais funcionam 20 dias por mês, contando a viagem até as comunidades.',
      'A vacina contra a febre amarela gera proteção em 90% a 98% das pessoas.'
    ],
    3: [
      'A vacina contra o HPV é de dose única para meninas e meninos de 9 a 14 anos.',
      'Na maioria das vezes, o HPV não dá sintomas. Por isso ele é invisível nesta fase.',
      'A vacina contra o HPV protege mais quando é aplicada antes do contato com o vírus.',
      'Os tipos 16 e 18 do HPV causam cerca de 70% dos casos de câncer do colo do útero.',
      'Febre, dor de cabeça forte e pescoço rígido podem ser meningite: procure atendimento na hora.',
      'Meningites podem passar pela fala, pela tosse e pelo espirro, em contato próximo.',
      'A vacina meningocócica ACWY é oferecida a adolescentes de 11 a 14 anos.',
      'O Programa Saúde na Escola une os ministérios da Saúde e da Educação.',
      'Em 2026, a vacinação nas escolas buscou alcançar 27 milhões de estudantes.'
    ],
    4: [
      'O bloqueio vacinal do sarampo, com vacinação dos contatos, deve ser feito em até 72 horas.',
      'Todo caso suspeito de sarampo deve ser notificado em até 24 horas.',
      'Até 9 em cada 10 pessoas sem proteção adoecem após contato próximo com o sarampo.',
      'O Brasil recebeu o certificado de eliminação do sarampo em 2016 e o perdeu em 2019.',
      'O sarampo voltou a circular no Brasil em 2018, com a queda das coberturas vacinais.',
      'Febre e manchas na pele, com tosse, coriza ou conjuntivite: pode ser sarampo.',
      'O Brasil recuperou o certificado de eliminação do sarampo em novembro de 2024.',
      'Casos suspeitos de sarampo devem ser investigados em até 48 horas.',
      'Em 2026, os casos de sarampo no Brasil foram ligados à importação do vírus.'
    ],
    5: [
      'O genoma do coronavírus do primeiro caso no Brasil foi sequenciado em 48 horas, em 2020.',
      'Antes do registro, uma vacina passa por três fases de estudos com pessoas.',
      'Na fase 1, poucos voluntários participam, e o foco é a segurança.',
      'Na fase 3, milhares de participantes ajudam a confirmar a eficácia e a segurança.',
      'A Anvisa avalia os resultados dos estudos antes de autorizar uma vacina.',
      'Depois de aprovadas, as vacinas continuam monitoradas: é a farmacovigilância.',
      'Pelo caminho clássico, desenvolver uma vacina leva de 10 a 15 anos.',
      'As primeiras vacinas contra a covid-19 foram autorizadas no Brasil em 17 de janeiro de 2021.',
      'Um estudo estimou 14,4 milhões de mortes por covid-19 evitadas pelas vacinas no primeiro ano.'
    ]
  };

  let J = R.novoJogo(), F = R.fase(J);
  const usar = (j) => { J = j; F = R.fase(J); compra = foco = null; efeitos = []; montarLoja(); ajustar(); };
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

  // ---------- Tutorial ----------
  const CHAVE_TUT = 'defesa-do-bairro-tutorial';
  const jaViu = () => { try { return !!localStorage.getItem(CHAVE_TUT); } catch (e) { return false; } };
  const casaTut = [2, 2]; // terreno sugerido, na primeira curva
  let tut = null; // passo atual, ou null fora do tutorial
  let congelado = false; // o jogo espera enquanto um balão é lido no meio da onda
  const caixa = (sel) => () => document.querySelector(sel).getBoundingClientRect();
  const casa = (f) => () => { const [x, y] = f(), r = $('mapa').getBoundingClientRect(), b = $('mapa').clientLeft, l = $('mapa').clientWidth / R.COLS; return new DOMRect(r.left + b + x * l, r.top + b + y * l, l, l); };
  const perto = () => { const p = R.posDona(J); return J.inimigos.filter((e) => Math.hypot(e.x - p.x, e.y - p.y) <= R.REGRAS.mutiraoAlcance).length; };
  const melhorou = () => J.torres.some((t) => t.nivel > 0);
  // quando: hora de mostrar. feito: avança. desiste: não faz mais sentido. volta: a pessoa desfez o passo anterior.
  const PASSOS = [
    { txt: '<b>Defenda a escola.</b> Os inimigos entram pelo alto e seguem a rua. Se um deles chega à escola, crianças adoecem. Você não luta: constrói torres ao lado da rua, e elas atacam sozinhas.', alvo: caixa('#mapa'), rota: true },
    { txt: 'Comece pela torre mais simples: toque em <b>Sala de vacina</b>. O número embaixo é o preço em doses.', alvo: caixa('[data-t=sala]'), feito: () => compra === 'sala' || J.torres.length },
    { txt: 'Agora toque no <b>terreno iluminado</b>. Perto das curvas, a torre alcança os inimigos por mais tempo.', alvo: casa(() => casaTut), feito: () => J.torres.length, volta: () => compra !== 'sala' },
    { txt: 'Tudo pronto. <b>Chame a primeira onda</b>: a próxima só vem quando você quiser.', alvo: caixa('#onda'), feito: () => J.emOnda, onda: true },
    { txt: 'Cada inimigo vencido rende <b>doses</b>, a moeda do jogo. Use-as para construir e melhorar torres.', alvo: caixa('#placar div:nth-child(1)'), quando: () => !J.emOnda || J.fila.length + J.inimigos.length < 8 },
    { txt: 'Dona Dose ronda as ruas e está perto de um grupo. Aperte <b>Mutirão</b> para atingir todos dentro do círculo.', alvo: caixa('#mutirao'), quando: () => R.mutiraoPronto(J) && perto() >= 2, feito: () => J.mutirao > 0, desiste: () => !J.emOnda },
    { txt: 'Onda vencida! Entre as ondas, reforce a defesa. <b>Toque na sua torre.</b>', alvo: casa(() => [J.torres[0].x, J.torres[0].y]), quando: () => !J.emOnda, feito: () => foco, desiste: () => !J.torres.length },
    { txt: 'Toque em <b>Melhorar</b> para aumentar o dano e o alcance.', alvo: caixa('[data-a=melhorar]'), feito: melhorou, desiste: () => !J.torres.length || (foco && J.doses < R.custoMelhoria(J, foco)), volta: () => !foco },
    { txt: 'Esta é a <b>cobertura vacinal</b>. Ela sobe a cada onda vencida. A partir de 65%, as doenças chegam mais fracas. Abaixo de 45%, a pólio volta.', alvo: caixa('#cob') },
    { txt: 'Torres que guardam vacinas ocupam a <b>rede de frio</b>. Quando ela encher, construa uma UBS, que também produz doses.', alvo: caixa('#placar div:nth-child(3)') },
    { txt: 'Na onda 4 chegam os <b>boatos</b>, que calam as torres por alguns segundos. Tenha um <b>carro de som</b> até lá. Bom jogo!', alvo: caixa('[data-t=som]'), limpa: true, ok: 'Jogar' }
  ];
  function fecharTutorial() { tut = null; congelado = false; $('anel').hidden = $('balao').hidden = true; try { localStorage.setItem(CHAVE_TUT, '1'); } catch (e) { /* sem armazenamento */ } }
  function avancar() { tut++; if (tut >= PASSOS.length) fecharTutorial(); else if (PASSOS[tut].limpa) foco = null; painel(); }
  function tutorial() {
    if (tut === null || aberto) return;
    for (let p; (p = PASSOS[tut]) && ((p.feito && p.feito()) || (p.desiste && p.desiste()));) { avancar(); if (tut === null) return; }
    if (PASSOS[tut].volta && PASSOS[tut].volta()) tut--;
    const p = PASSOS[tut], mostra = !p.quando || p.quando() || (congelado && $('balao').dataset.p === String(tut));
    congelado = mostra && J.emOnda;
    const ba = $('balao'), an = $('anel');
    an.hidden = ba.hidden = !mostra; if (!mostra) return;
    if (ba.dataset.p !== String(tut)) { ba.dataset.p = tut; $('tTexto').innerHTML = p.txt; $('tConta').textContent = `${tut + 1} de ${PASSOS.length}`; $('tOk').hidden = !!p.feito; $('tOk').textContent = p.ok || 'Entendi'; }
    const r = p.alvo(), f = 5, h = ba.offsetHeight, w = ba.offsetWidth;
    Object.assign(an.style, { left: r.left - f + 'px', top: r.top - f + 'px', width: r.width + 2 * f + 'px', height: r.height + 2 * f + 'px' });
    const abaixo = r.bottom + 14 + h <= innerHeight - 6, acima = r.top - 14 - h >= 6;
    const topo = abaixo && r.top < innerHeight / 2 ? r.bottom + 14 : acima ? r.top - 14 - h : innerHeight - h - 8;
    ba.style.top = topo + 'px'; ba.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px';
  }
  const ensinar = () => { iniciar(1); tut = 0; vel = 1; $('vel').textContent = '1×'; $('balao').dataset.p = ''; };
  $('tOk').onclick = () => { avancar(); tutorial(); };
  $('tPular').onclick = () => { fecharTutorial(); painel(); };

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
    const b = base.getContext('2d'); b.setTransform(esc, 0, 0, esc, 0, 0); D.fundo(b, F);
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
    if (tut !== null && PASSOS[tut].rota) for (let d = (relogio * 1.6) % 1.5; d < F.extensao; d += 1.5) { // setas da entrada até a escola
      const p = F.ponto(d); g.save(); g.translate(px(p.x), px(p.y)); g.rotate(Math.atan2(p.dy, p.dx)); g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = '#ffc233'; g.beginPath(); g.moveTo(-4, -7); g.lineTo(4, 0); g.lineTo(-4, 7); g.stroke(); g.restore();
    }
    const h = J.dona, ph = R.posDona(J);
    if (R.mutiraoPronto(J)) { // Área que o mutirão alcança, quando está pronto
      g.setLineDash([3, 6]); g.lineWidth = 2; g.strokeStyle = '#ffc233'; g.beginPath(); g.arc(px(ph.x), px(ph.y), R.REGRAS.mutiraoAlcance * T, 0, 7); g.stroke(); g.setLineDash([]);
    }

    if (F.barco) {
      const bx = px(J.barco.x), by = px(F.barco.y);
      g.beginPath(); g.arc(bx, by, F.barco.alcance * T, 0, 7); g.fillStyle = 'rgba(123,223,242,.13)'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke();
      D.barco(g, bx, by, relogio, J.barco.vira);
    }
    if (!J.emOnda && !J.fim && F.rotas[1]) for (const o of new Set(R.composicao(J).map((c) => c[4] || 0))) for (let k = 0; k < 3; k++) { // por onde a próxima onda entra
      const p = F.rotas[o].ponto((relogio * 1.3 + k * .8) % 2.4 + .4); g.save(); g.translate(px(p.x), px(p.y)); g.rotate(Math.atan2(p.dy, p.dx)); g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = '#ffc233'; g.beginPath(); g.moveTo(-4, -7); g.lineTo(4, 0); g.lineTo(-4, 7); g.stroke(); g.restore();
    }
    if (!J.emOnda && !J.fim && F.voos) for (const o of new Set(R.composicao(J).filter((c) => c[0] === 'febre').map((c) => c[4] || 0))) { // por onde os mosquitos virão
      const [x, y] = F.voos[o], [fx, fy] = F.caminho[F.caminho.length - 1];
      g.setLineDash([2, 9]); g.lineDashOffset = -relogio * 14; g.lineCap = 'round'; g.lineWidth = 4; g.strokeStyle = '#ffd23f'; g.beginPath(); g.moveTo(px(x), px(y)); g.lineTo(px(fx), px(fy)); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; g.lineCap = 'butt';
    }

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
      if (e.oculto) g.globalAlpha = .16 + .07 * Math.sin(relogio * 4 + e.id);
      D.inimigo(g, e.tipo, x, y, relogio, e.id, e.tipo === 'novo' ? (J.pesquisa >= 100 ? 'vacina' : null) : J.resistencia, e.dor > 0); g.globalAlpha = 1;
      if (e.parado > 0) { g.setLineDash([4, 3]); g.lineWidth = 2.5; g.strokeStyle = D.COR.bloqueio; g.beginPath(); g.arc(x, y, 17, 0, 7); g.stroke(); g.setLineDash([]); }
      if (e.vida < e.max) { g.fillStyle = D.TINTA; g.fillRect(x - 12, y - 22, 24, 5); g.fillStyle = e.lento > 0 ? '#7bdff2' : '#ffc233'; g.fillRect(x - 11, y - 21, 22 * Math.max(0, e.vida / e.max), 3); }
    }]);
    itens.push([ph.y + .01, () => D.dona(g, px(ph.x), px(ph.y), relogio, h.vira, h.andando)]);
    itens.sort((a, b) => a[0] - b[0]).forEach((i) => i[1]());

    if (J.apagao > 0) { // sem energia: só o entorno da UBS fluvial fica claro
      const cx = J.barco.x, cy = F.barco.y; g.fillStyle = 'rgba(25,14,45,.5)'; g.beginPath(); g.rect(-20, -20, W + 40, H + 40); g.moveTo(px(cx) + F.barco.alcance * T, px(cy)); g.arc(px(cx), px(cy), F.barco.alcance * T, 0, Math.PI * 2, true); g.fill();
    }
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
      case 'revelou': novo(.8, { txt: 'Achou!', cor: '#ffb3da' }); bip('revelou', [880, 1175], 'sine', .04, .05); break;
      case 'surto': novo(.9, { txt: 'Surto!', cor: '#ffb3b5' }); bip('surto', [240, 190], 'square', .025); break;
      case 'vacina': faixa('A vacina ficou pronta!', 'Agora todas as torres têm efeito total contra o vírus novo. +5% de cobertura.', 6); bip('vacina', [523, 659, 784, 1047, 1319], 'triangle', .08, .1); break;
      case 'calou': novo(1, { txt: 'Boato!', cor: '#ffb3b5' }); bip('calou', [200, 150], 'square', .03); break;
      case 'escapou': tremor = .3; novo(1, { txt: ev.tipo === 'boato' ? '−4% cobertura' : '−' + R.INIMIGOS[ev.tipo].perda, cor: '#ffb3b5', y: ev.y - .6 }); bip('escapou', [220, 165, 110], 'square', .05); break;
      case 'mutirao': novo(.7); bip('mutirao', [523, 659, 784, 1047], 'triangle', .08); break;
      case 'apagao': faixa('Queda de energia!', 'A rede de frio caiu pela metade. Só as torres no círculo da UBS fluvial estão garantidas.', 4); bip('apagao', [300, 200, 120], 'sawtooth', .04, .12); break;
      case 'luz': bip('luz', [300, 450, 600], 'triangle', .05); break;
      case 'ondaVencida': {
        const mut = ev.mutou ? `A gripe mutou e resiste mais à ${R.TORRES[ev.mutou].nome.toLowerCase()}. ` : '';
        if (!J.fim && tut === null) faixa(ev.perfeita ? 'Onda perfeita!' : 'Onda vencida!', `+${ev.ganhoCob}% de cobertura, +${ev.ganhoDoses} doses. ${mut}<br><i>${FATOS[J.fase][(J.onda - 1) % 9]}</i>`, 7);
        bip('venceu', [523, 659, 784], 'triangle', .07, .1); guardar(); break;
      }
      case 'vitoria': case 'derrota': guardar(); fim(); break;
    }
  }

  // ---------- Painel ----------
  const loja = $('loja');
  function montarLoja() {
    loja.innerHTML = F.torres.map((k) => { const t = R.TORRES[k]; return `<button data-t="${k}" aria-pressed="false"><canvas width="132" height="132"></canvas>${t.curto || t.nome}<b>${t.custo}</b></button>`; }).join('');
    loja.style.setProperty('--n', F.torres.length); loja.classList.toggle('seis', F.torres.length > 5);
    for (const b of loja.children) {
      const c = b.querySelector('canvas').getContext('2d'); c.scale(3, 3); D.torre(c, b.dataset.t, 22, 25, 0, 0);
      b.onclick = () => { const k = b.dataset.t; compra = compra === k ? null : k; foco = null; painel(); };
    }
    $('pesquisa').hidden = !F.pesquisa;
  }
  montarLoja();

  const plural = { sarampo: 'sarampo', gripe: 'gripe', polio: 'pólio', boato: 'boatos', febre: 'febre amarela', hpv: 'HPV', meningite: 'meningite', importado: 'sarampo importado', novo: 'vírus novo' };
  function textoAcoes() {
    if (!foco) return '';
    const t = foco, def = R.TORRES[t.tipo], c = R.custoMelhoria(J, t);
    return (c ? `<button data-a="melhorar" class="forte" ${J.doses < c ? 'disabled' : ''}>Melhorar<br>${c} doses</button>` : '<button disabled>Nível máximo</button>') +
      (def.frio ? `<button data-a="alternar">${t.desligada ? 'Ligar' : 'Desligar'}</button>` : '') +
      `<button data-a="vender">Vender<br>+${R.valorVenda(J, t)} doses</button>`;
  }
  function textoInfo() {
    if (foco) {
      const t = foco, def = R.TORRES[t.tipo], n = t.nivel;
      const estado = t.desligada ? 'Desligada.' : !t.ativa ? '' + (J.apagao > 0 ? 'Sem energia: ela volta em alguns segundos.' : 'Sem refrigeração: construa uma UBS ou desligue outra torre.') : t.tipo === 'ubs' ? `Produz ${def.doses[n]} doses a cada ${def.cadencia} s e refrigera ${def.capacidade[n]} torres.` : def.texto;
      return `<div><b>${def.nome}, nível ${n + 1}.</b> ${estado}</div>`;
    }
    if (compra) {
      const t = R.TORRES[compra];
      return `<div><b>${t.nome}.</b> ${t.texto} ${J.doses < t.custo ? `<b>Faltam ${t.custo - J.doses} doses.</b>` : t.frio && J.frio.uso >= J.frio.cap ? '<b>A rede de frio está cheia: construa uma UBS antes.</b>' : 'Toque num terreno claro.'}</div>`;
    }
    if (J.fim) return '';
    if (J.emOnda) return `<div><b>Onda ${J.onda + 1} de ${F.ondas.length}.</b> Restam ${J.fila.length + J.inimigos.length} inimigos. Use o mutirão quando Dona Dose estiver perto de um grupo.</div>`;
    const soma = {}; for (const [t, n] of R.composicao(J)) soma[t] = (soma[t] || 0) + n;
    const im = R.imunidade(J.cobertura);
    return `<div><b>Próxima onda:</b> ${Object.entries(soma).map(([t, n]) => `${n} ${plural[t]}`).join(', ')}. ` +
      (R.haveraApagao(J) !== undefined ? '<b>Vai faltar energia:</b> reforce as margens do rio.' : F.pesquisa && J.pesquisa < 100 && !J.torres.some((t) => t.tipo === 'lab') ? '<b>Sem laboratório, não há vacina.</b>' : soma.hpv && !J.torres.some((t) => t.tipo === 'lab') ? '<b>O HPV é invisível:</b> construa um laboratório.' : R.reintroducao(J) ? '<b>Cobertura baixa: a pólio voltou.</b>' : im ? `Imunidade coletiva: doenças ${im * 100}% mais fracas.` : 'Com 65% de cobertura, as doenças enfraquecem.') + '</div>';
  }
  const podeChamar = () => tut === null || !!PASSOS[tut].onda;
  function painel() {
    R.atualizarFrio(J);
    $('doses').textContent = J.doses; $('criancas').textContent = J.criancas; $('criancas').parentNode.classList.toggle('alerta', J.criancas <= 6);
    $('frio').textContent = J.frio.uso + '/' + J.frio.cap; $('frio').parentNode.classList.toggle('alerta', J.apagao > 0); $('cobTxt').textContent = J.cobertura + '%';
    if (F.pesquisa) { const v = Math.floor(J.pesquisa); $('pesquisa').firstElementChild.style.width = v + '%'; $('pTxt').textContent = v >= 100 ? 'Vacina pronta' : `Pesquisa da vacina: ${v}%`; }
    $('cob').firstElementChild.style.width = J.cobertura + '%';
    for (const b of loja.children) { b.setAttribute('aria-pressed', b.dataset.t === compra); b.classList.toggle('caro', J.doses < R.TORRES[b.dataset.t].custo); }
    const txt = textoInfo(); if (txt !== infoAtual) { infoAtual = txt; $('info').innerHTML = txt; }
    const ac = textoAcoes(); if (ac !== acoesAtual) { acoesAtual = ac; $('acoes').innerHTML = ac; }
    $('acoes').classList.toggle('fora', !foco); loja.classList.toggle('fora', !!foco);
    const o = $('onda'), rot = J.emOnda ? `Onda ${J.onda + 1} em curso` : `Chamar onda ${Math.min(J.onda + 1, F.ondas.length)}`;
    if (o.textContent !== rot) o.textContent = rot; o.disabled = J.emOnda || !!J.fim || !podeChamar();
    const m = $('mutirao'), carga = Math.round(100 * (1 - J.mutirao / R.esperaMutirao(J)));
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
    } else { foco = null; compra = null; }
    painel();
  });

  const chamar = () => { if (podeChamar() && !pausado && !aberto && R.iniciarOnda(J)) { compra = null; $('faixa').classList.remove('on'); bip('onda', [392, 392, 523], 'square', .04, .12); painel(); } };
  const pausar = (v = !pausado) => { pausado = v; $('icoPausa').setAttribute('d', v ? 'M4 2l12 7-12 7z' : 'M3 2h4v14H3zM11 2h4v14h-4z'); $('pausa').setAttribute('aria-label', v ? 'Continuar' : 'Pausar'); if (v) faixa('Pausado', 'Você ainda pode construir.', 2); };
  $('onda').onclick = chamar;
  $('mutirao').onclick = () => R.mutirao(J);
  $('vel').onclick = () => { vel = vel % 3 + 1; $('vel').textContent = vel + '×'; };
  $('pausa').onclick = () => pausar();
  addEventListener('keydown', (ev) => {
    if (aberto || ev.repeat) return;
    const b = loja.children[+ev.key - 1], k = ev.key.toLowerCase();
    if (b) b.click(); else if (k === 'escape') { compra = foco = null; painel(); }
    else if (k === 'm') R.mutirao(J); else if (k === 'p') pausar();
    else if (k === ' ' && ev.target.tagName !== 'BUTTON') { ev.preventDefault(); chamar(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && J.emOnda) pausar(true); });

  // ---------- Cartaz de abertura e de fim ----------
  function capa(estrelas, id = J.fase) {
    const c = $('capa').getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0);
    if (id === 2) return capaRio(c, estrelas);
    if (id > 2) return capaFase(c, estrelas, id);
    c.fillStyle = '#7bdff2'; c.beginPath(); c.roundRect(0, 0, 360, 190, 14); c.fill(); c.save(); c.clip();
    D.bola(c, 296, 44, 24, '#ffc233', 0);
    c.fillStyle = '#c79be8'; c.beginPath(); c.ellipse(80, 170, 150, 70, 0, 0, 7); c.fill(); c.fillStyle = '#a97bd0'; c.beginPath(); c.ellipse(300, 175, 140, 60, 0, 0, 7); c.fill();
    c.fillStyle = '#9bd36a'; c.fillRect(0, 142, 360, 50); c.fillStyle = '#7d7391'; c.fillRect(0, 158, 360, 32);
    c.save(); c.scale(1.7, 1.7); D.torre(c, 'ubs', 30, 72, 0, 0); D.torre(c, 'sala', 182, 72, 0, 0, estrelas ? -1.6 : -2.6); c.restore();
    if (estrelas === undefined) [['sarampo', 250, 58], ['boato', 212, 40], ['gripe', 112, 48], ['polio', 62, 40]].forEach(([t, x, y], i) => D.inimigo(c, t, x, y, i));
    else medalhas(c, estrelas);
    D.dona(c, 180, 132, 0, 1, false, 2.7); c.restore();
  }
  function medalhas(c, estrelas) {
    for (let i = 0; i < 3; i++) {
      c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * .628 - 1.571, r = k % 2 ? 10 : 22; c.lineTo(110 + i * 70 + Math.cos(a) * r, 34 + Math.sin(a) * r); } c.closePath();
      c.fillStyle = i < estrelas ? '#ffc233' : '#ffffff99'; c.fill(); c.lineWidth = 2; c.strokeStyle = D.TINTA; c.stroke();
    }
  }
  function capaFase(c, estrelas, id) {
    const [ceu, longe, chao, faixaCor, sol] = { 3: ['#bfe9ff', '#8fd3a6', '#f3c9a0', '#e2725b', '#ffc233'], 4: ['#ffe2a8', '#c9a04a', '#d9c65f', '#c79a5b', '#ff8a3d'], 5: ['#3b2a66', '#5a4390', '#b9aed0', '#4a4260', '#fff1d6'] }[id];
    c.fillStyle = ceu; c.beginPath(); c.roundRect(0, 0, 360, 190, 14); c.fill(); c.save(); c.clip();
    D.bola(c, 304, 40, 22, sol, 0); c.fillStyle = longe; c.beginPath(); c.ellipse(90, 165, 170, 60, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(290, 170, 150, 50, 0, 0, 7); c.fill();
    c.fillStyle = chao; c.fillRect(0, 138, 360, 60); c.fillStyle = faixaCor; c.fillRect(0, 158, 360, 34);
    c.save(); c.scale(1.7, 1.7);
    if (id === 3) { D.escola(c, 58, 69); D.arvore(c, 146, 68); D.torre(c, 'lab', 186, 68, 0, 0); }
    if (id === 4) { D.ipe(c, 20, 68); D.posto(c, 58, 67); D.torre(c, 'bloqueio', 150, 67, 0, 0); D.ipe(c, 192, 68); }
    if (id === 5) { [14, 44, 74, 138, 168, 198].forEach((x, i) => D.predio(c, x, 66, i)); }
    c.restore();
    const bichos = { 3: [['hpv', 200, 40], ['meningite', 250, 62], ['hpv', 140, 34], ['boato', 84, 34]], 4: [['importado', 62, 44], ['importado', 236, 40], ['sarampo', 100, 62], ['polio', 270, 66]], 5: [['novo', 70, 40], ['novo', 128, 28], ['novo', 226, 34], ['boato', 270, 60]] }[id];
    if (estrelas === undefined) bichos.forEach(([t, x, y], i) => D.inimigo(c, t, x, y, i, i)); else medalhas(c, estrelas);
    D.dona(c, 178, 132, 0, 1, false, 2.5); c.restore();
  }
  function capaRio(c, estrelas) {
    c.fillStyle = '#ffd9a0'; c.beginPath(); c.roundRect(0, 0, 360, 190, 14); c.fill(); c.save(); c.clip();
    D.bola(c, 292, 52, 26, '#ff8a3d', 0);
    c.fillStyle = '#4c9a50'; for (let i = 0; i < 13; i++) { c.beginPath(); c.arc(i * 31, 104, 24 + (i * 7 % 11), 0, 7); c.fill(); }
    c.fillStyle = '#6fbf6a'; c.fillRect(0, 104, 360, 30); c.fillStyle = '#2f9fc4'; c.fillRect(0, 128, 360, 64);
    c.strokeStyle = '#7fd0e6'; c.lineWidth = 2; for (let i = 0; i < 14; i++) { const x = i * 67 % 350, y = 140 + i * 29 % 46; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 16, y); c.stroke(); }
    c.save(); c.scale(1.6, 1.6); D.palafita(c, 34, 72, 0); D.palmeira(c, 66, 64); D.palmeira(c, 206, 62); D.barco(c, 158, 88, 0); c.restore();
    if (estrelas === undefined) [['febre', 60, 42], ['febre', 128, 30], ['febre', 214, 48], ['boato', 250, 30]].forEach(([t, x, y], i) => D.inimigo(c, t, x, y, i, i)); else medalhas(c, estrelas);
    D.dona(c, 150, 134, 0, 1, false, 1.9); c.restore();
  }
  function cartaz(titulo, texto, principal, acao, segundo, acao2, estrelas, id) {
    $('campanha').hidden = true; $('cTerceiro').hidden = true;
    aberto = true; $('cartaz').hidden = false; $('cTitulo').textContent = titulo; if (texto) $('cTexto').textContent = texto;
    $('cPrincipal').textContent = principal; $('cSegundo').hidden = !segundo; $('cSegundo').textContent = segundo || '';
    const fechar = (f) => () => { aberto = false; $('cartaz').hidden = true; f && f(); painel(); tutorial(); };
    $('cPrincipal').onclick = fechar(acao); $('cSegundo').onclick = fechar(acao2); capa(estrelas, id);
  }
  const iniciar = (id) => { if (tut !== null) fecharTutorial(); usar(R.novoJogo(id, window.Campanha.extras(id))); pausar(false); guardar(); };
  const recomecar = () => iniciar(J.fase);
  const ABERTURA = $('cTexto').textContent;
  const emJogo = () => !J.fim && (J.emOnda || J.onda > 0 || J.torres.length > 0);
  const fases = (id) => { aberto = true; $('cartaz').hidden = true; window.Campanha.abrir(id || J.fase, emJogo()); };
  const abrir = () => jaViu() || window.Campanha.comecou() ? cartaz('Defesa do bairro', ABERTURA, 'Escolher fase', () => fases(), 'Ver tutorial', ensinar, undefined, 1)
    : cartaz('Defesa do bairro', ABERTURA, 'Aprender jogando', ensinar, 'Já sei jogar', () => iniciar(1), undefined, 1);
  const DICAS = {
    3: 'Um laboratório perto das primeiras curvas revela o HPV cedo. Guarde o mutirão para a meningite.',
    4: 'Ponha o bloqueio vacinal onde as duas ruas se encontram e ataques em grupo ao lado dele.',
    5: 'Construa o primeiro laboratório cedo e proteja-o dos boatos com um carro de som.'
  };
  const INTRO = {
    2: '<b>Mosquitos</b> da febre amarela voam direto para a escola: a linha amarela mostra por onde. Em algumas ondas falta <b>energia</b>, e a rede de frio cai pela metade. A <b>UBS fluvial</b> navega pelo rio, vacina quem passa perto, garante as torres dentro do círculo dela e as deixa mais rápidas: espalhe torres pelas duas margens.',
    3: 'O <b>HPV é invisível</b> e nenhuma torre o ataca até ser descoberto. O <b>laboratório</b> revela os que passam no alcance dele, e Dona Dose e o mutirão também. A <b>meningite</b> é rara, rápida e muito grave: cada uma que passa atinge seis crianças.',
    4: 'Há <b>duas entradas</b>: as setas mostram por onde vem a próxima onda. O <b>sarampo importado</b> gera novos casos enquanto anda. A nova torre, <b>bloqueio vacinal</b>, para o grupo por alguns segundos e interrompe o surto.',
    5: 'Contra o <b>vírus novo</b>, tudo tem metade do efeito até a vacina ficar pronta. Cada <b>laboratório</b> ligado acelera a pesquisa durante as ondas. Até lá, segure as duas entradas com bloqueios, e cuidado com os <b>boatos</b>.'
  };
  function apresentar(id) { // o que muda em cada fase
    iniciar(id);
    if (id === 1) return;
    cartaz(F.nome, '', 'Jogar', null, 'Voltar às fases', () => fases(id));
    $('cTexto').innerHTML = INTRO[id];
  }
  function fim() {
    const n = R.estrelas(J), id = J.fase, prox = R.FASES[id + 1];
    if (J.fim === 'vitoria') {
      window.Campanha.registrar(id, n, J.cobertura);
      bip('fim', [523, 659, 784, 1047, 1319], 'triangle', .08, .13);
      cartaz(id === 5 ? 'Brasil protegido!' : n === 3 ? 'Comunidade imunizada!' : 'Escola protegida!', (id === 5 ? 'Você completou a campanha. ' : '') + `Cobertura final de ${J.cobertura}% e ${J.criancas} de ${J.total} crianças protegidas. ` + (n === 3 ? 'Você passou da meta de 95%.' : `Alcance ${n === 2 ? 95 : 80}% de cobertura para ganhar mais uma estrela.`),
        prox ? 'Próxima fase' : 'Escolher fase', () => fases(prox ? id + 1 : id), 'Jogar de novo', recomecar, n);
    } else cartaz('A escola fechou', `O surto venceu na onda ${J.onda + 1}. ` + (id < 3 && !J.torres.some((t) => t.tipo === 'som') && J.onda >= 3 ? 'Tente um carro de som: ele derruba boatos e protege as outras torres.' : DICAS[id] ? DICAS[id] : id === 2 ? 'Mosquitos não seguem a passarela: ponha torres ao longo da linha amarela, perto da escola.' : 'Melhore as torres perto das curvas e guarde o mutirão para os grupos grandes.'), 'Tentar de novo', recomecar, 'Escolher fase', () => fases(), 0);
  }
  function menu() {
    if (aberto) return;
    const antes = pausado, t = $('cTerceiro');
    cartaz('Pausa', `${F.nome}, onda ${Math.min(J.onda + 1, F.ondas.length)} de ${F.ondas.length}. A partida é salva entre as ondas.`, 'Continuar', () => pausar(antes), 'Escolher fase', () => fases());
    const rotulo = () => { t.textContent = somLigado ? 'Desligar o som' : 'Ligar o som'; };
    t.hidden = false; rotulo(); t.onclick = () => { somLigado = !somLigado; rotulo(); };
  }
  $('menu').onclick = menu;
  const voltar = () => { $('campanha').hidden = true; aberto = false; painel(); };

  // ---------- Laço principal ----------
  let antes = 0, conta = 0;
  function quadro(agora) {
    const dt = Math.min(.1, (agora - antes) / 1000 || 0); antes = agora; relogio += dt;
    if (!pausado && !aberto && !congelado) { let resta = dt * vel; while (resta > 0) { const p = Math.min(resta, 1 / 60); R.passo(J, p); resta -= p; } }
    const evs = J.eventos; J.eventos = []; evs.forEach(tratar);
    if (!pausado) { efeitos.forEach((f) => { f.t += dt * Math.min(vel, 2); }); efeitos = efeitos.filter((f) => f.t < f.dur); }
    tremor = Math.max(0, tremor - dt);
    if (foco && !J.torres.includes(foco)) foco = null;
    if (conta++ % 6 === 0) { painel(); tutorial(); }
    desenhar(); requestAnimationFrame(quadro);
  }

  function comecar(dados) {
    if (dados && dados.J) { usar(R.converter(dados.J)); J.eventos = []; }
    const s = !dados?.J && salva();
    window.Campanha.iniciar({ jogar: (id) => { voltar(); apresentar(id); }, voltar });
    if (s) { usar(s); cartaz('Defesa do bairro', `Você parou em: ${F.nome}, onda ${s.onda + 1}.`, 'Continuar', null, 'Escolher fase', () => fases()); }
    else if (dados?.J && !J.fim) { aberto = false; $('cartaz').hidden = true; pausar(true); }
    else abrir();
    ajustar(); painel(); requestAnimationFrame(quadro);
  }
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ J: aberto ? null : { ...J, eventos: [] } }));
  if (hot?.ready) hot.ready(comecar); else comecar(hot?.data ?? {});
  window.Partida = { get J() { return J; }, usar };
}
