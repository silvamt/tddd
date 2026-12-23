/* Regras do jogo, sem nada de tela. Roda no navegador e no Node (testes/simular.js). */
(function (raiz) {
  'use strict';

  const COLS = 9, LINS = 9;
  // Trajeto dos inimigos, em casas do mapa (coluna, linha).
  const CAMINHO = [[1, -1], [1, 1], [7, 1], [7, 4], [1, 4], [1, 6], [7, 6], [7, 8]];
  // Casas ocupadas por moradias, árvores e pela escola: não dá para construir.
  const ENFEITES = {
    '3,0': 'casa', '5,0': 'arvore', '8,0': 'casa', '4,2': 'arvore', '0,3': 'casa', '8,3': 'arvore',
    '8,5': 'casa', '0,7': 'casa', '4,8': 'casa', '1,8': 'arvore', '6,8': 'escola', '7,8': 'escola', '8,8': 'escola'
  };

  const TORRES = {
    sala: {
      nome: 'Sala de vacina', custo: 50, melhorias: [45, 85], frio: 1,
      alcance: [2.2, 2.4, 2.7], dano: [10, 18, 31], cadencia: 0.6,
      texto: 'Tiro rápido em um alvo por vez.'
    },
    familia: {
      nome: 'Saúde da família', custo: 80, melhorias: [70, 120], frio: 1,
      alcance: [1.6, 1.75, 1.9], dano: [10, 17, 29], cadencia: 1,
      texto: 'Atinge todos em volta. Ótima contra grupos.'
    },
    som: {
      nome: 'Carro de som', custo: 70, melhorias: [55, 90], frio: 0,
      alcance: [1.9, 2.2, 2.5], dano: [30, 52, 90], cadencia: 1.1,
      texto: 'Derruba boatos, protege as torres por perto e atrasa os demais.'
    },
    lab: {
      nome: 'Laboratório', curto: 'Lab', custo: 130, melhorias: [110, 180], frio: 1,
      alcance: [3.2, 3.6, 4], dano: [48, 88, 155], cadencia: 2,
      texto: 'Longo alcance. Ignora resistência e mutação, e marca o alvo.'
    },
    ubs: {
      nome: 'UBS', custo: 90, melhorias: [80, 130], frio: 0,
      alcance: [0, 0, 0], dano: [0, 0, 0], cadencia: 5,
      doses: [6, 10, 15], capacidade: [2, 3, 4],
      texto: 'Produz doses durante a onda e amplia a rede de frio.'
    }
  };

  const INIMIGOS = {
    sarampo: { nome: 'Sarampo', vida: 30, vel: 1.7, premio: 4, perda: 1 },
    gripe: { nome: 'Gripe', vida: 68, vel: 1.05, premio: 7, perda: 1 },
    polio: { nome: 'Pólio', vida: 170, vel: 0.68, premio: 14, perda: 3, couraca: 6 },
    boato: { nome: 'Boato', vida: 80, vel: 1.2, premio: 8, perda: 0 }
  };

  // [tipo, quantidade, intervalo em segundos, atraso inicial]
  const ONDAS = [
    [['sarampo', 8, 0.9, 0]],
    [['sarampo', 14, 0.6, 0]],
    [['gripe', 8, 1.3, 0], ['sarampo', 6, 0.5, 6]],
    [['boato', 4, 2.2, 0], ['gripe', 9, 1.1, 2]],
    [['polio', 4, 2.5, 0], ['sarampo', 12, 0.45, 5]],
    [['gripe', 14, 0.9, 0], ['boato', 5, 2, 3]],
    [['sarampo', 34, 0.32, 0]],
    [['polio', 8, 1.8, 0], ['gripe', 12, 0.9, 3]],
    [['boato', 7, 1.5, 0], ['sarampo', 20, 0.35, 4], ['polio', 6, 1.8, 6]],
    [['gripe', 16, 0.7, 0], ['polio', 9, 1.6, 4], ['boato', 6, 2, 5], ['sarampo', 26, 0.3, 12]]
  ];

  const REGRAS = {
    doses: 170, criancas: 20, cobertura: 50, frioBase: 4,
    crescimento: 0.26, mutiraoEspera: 40, mutiraoAlcance: 2.2, torreCalada: 3
  };

  // Trechos retos do caminho, com distância acumulada.
  const TRECHOS = [];
  let total = 0;
  for (let i = 1; i < CAMINHO.length; i++) {
    const [ax, ay] = CAMINHO[i - 1], [bx, by] = CAMINHO[i];
    const c = Math.abs(bx - ax) + Math.abs(by - ay);
    TRECHOS.push({ ax, ay, dx: Math.sign(bx - ax), dy: Math.sign(by - ay), ini: total, c });
    total += c;
  }
  const EXTENSAO = total;
  const NA_RUA = {}; // "col,lin" -> distância no caminho
  for (let d = 0; d <= EXTENSAO; d++) { const p = ponto(d); NA_RUA[p.x + ',' + p.y] = d; }

  function ponto(d) {
    d = Math.max(0, Math.min(EXTENSAO, d));
    for (const t of TRECHOS) if (d <= t.ini + t.c) {
      const k = d - t.ini;
      return { x: t.ax + t.dx * k, y: t.ay + t.dy * k, dx: t.dx, dy: t.dy };
    }
  }

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function novoJogo() {
    return {
      doses: REGRAS.doses, criancas: REGRAS.criancas, cobertura: REGRAS.cobertura,
      onda: 0, emOnda: false, fim: null, tempo: 0, torres: [], inimigos: [], fila: [],
      resistencia: null, danoGripe: { sala: 0, familia: 0 }, escapou: 0, ondaPerfeita: true,
      mapa: 2, dona: { d: 21, alvo: 21, espera: 0, vira: 1 }, mutirao: 0, eventos: [], seq: 0
    };
  }

  // Imunidade coletiva: quanto maior a cobertura, mais fracos os inimigos chegam.
  function imunidade(cob) { return cob >= 90 ? 0.3 : cob >= 80 ? 0.2 : cob >= 65 ? 0.1 : 0; }
  const reintroducao = (j) => j.cobertura < 45 ? 3 : 0;

  function composicao(j) {
    const base = ONDAS[j.onda].map((g) => g.slice());
    const volta = reintroducao(j);
    if (volta) base.push(['polio', volta, 2, 3]);
    return base;
  }

  function capacidadeFrio(j) {
    return j.torres.reduce((s, t) => s + (t.tipo === 'ubs' ? TORRES.ubs.capacidade[t.nivel] : 0), REGRAS.frioBase);
  }
  // Marca quais torres têm refrigeração; as mais antigas têm prioridade.
  function atualizarFrio(j) {
    const cap = capacidadeFrio(j);
    let uso = 0;
    for (const t of j.torres) {
      const f = TORRES[t.tipo].frio;
      t.ativa = !t.desligada && uso + f <= cap;
      if (t.ativa) uso += f;
    }
    j.frio = { uso, cap };
  }

  function podeConstruir(j, x, y) {
    const k = x + ',' + y;
    return x >= 0 && y >= 0 && x < COLS && y < LINS && !(k in NA_RUA) && !(k in ENFEITES) &&
      !j.torres.some((t) => t.x === x && t.y === y);
  }
  function construir(j, tipo, x, y) {
    const def = TORRES[tipo];
    if (j.fim || j.doses < def.custo || !podeConstruir(j, x, y)) return null;
    j.doses -= def.custo;
    const t = { id: ++j.seq, tipo, x, y, nivel: 0, espera: tipo === 'ubs' ? def.cadencia : 0, gasto: def.custo, nova: !j.emOnda, calada: 0, folga: 0, desligada: false };
    j.torres.push(t);
    atualizarFrio(j);
    return t;
  }
  const custoMelhoria = (t) => TORRES[t.tipo].melhorias[t.nivel];
  function melhorar(j, t) {
    const c = custoMelhoria(t);
    if (!c || j.doses < c || j.fim) return false;
    j.doses -= c; t.gasto += c; t.nivel++;
    atualizarFrio(j);
    return true;
  }
  const valorVenda = (t) => t.nova ? t.gasto : Math.floor(t.gasto * 0.6);
  function vender(j, t) {
    j.doses += valorVenda(t);
    j.torres.splice(j.torres.indexOf(t), 1);
    atualizarFrio(j);
  }
  function alternar(j, t) { t.desligada = !t.desligada; atualizarFrio(j); }

  function iniciarOnda(j) {
    if (j.emOnda || j.fim) return false;
    j.fila = [];
    for (const [tipo, n, intervalo, atraso] of composicao(j))
      for (let i = 0; i < n; i++) j.fila.push({ t: j.tempo + atraso + i * intervalo, tipo });
    j.fila.sort((a, b) => a.t - b.t);
    j.emOnda = true; j.escapou = 0;
    j.danoGripe = { sala: 0, familia: 0 };
    for (const t of j.torres) t.nova = false;
    j.eventos.push({ e: 'onda' });
    return true;
  }

  function criarInimigo(j, tipo) {
    const def = INIMIGOS[tipo];
    // Boato não é doença: imunidade coletiva não o enfraquece.
    const fator = tipo === 'boato' ? 1 : 1 - imunidade(j.cobertura);
    const vida = def.vida * (1 + REGRAS.crescimento * j.onda) * fator;
    j.inimigos.push({ id: ++j.seq, tipo, vida, max: vida, d: 0, x: 1, y: -1, lento: 0, fator: 1, marca: 0, dor: 0 });
  }

  function ferir(j, e, qtd, fonte) {
    if (e.vida <= 0) return;
    if (e.marca > 0) qtd *= 1.3;
    if (e.tipo === 'boato' && fonte !== 'som' && fonte !== 'mutirao') qtd *= 0.4;
    if (e.tipo !== 'boato' && fonte === 'som') qtd *= 0.12;
    if (e.tipo === 'polio' && fonte !== 'lab') qtd = Math.max(qtd * 0.25, qtd - INIMIGOS.polio.couraca);
    if (e.tipo === 'gripe') {
      if (fonte in j.danoGripe) j.danoGripe[fonte] += qtd;
      if (j.resistencia === fonte) qtd *= 0.5;
    }
    e.vida -= qtd; e.dor = 0.12;
    if (e.vida <= 0) {
      j.doses += INIMIGOS[e.tipo].premio;
      j.eventos.push({ e: 'curado', x: e.x, y: e.y, tipo: e.tipo, v: INIMIGOS[e.tipo].premio });
    }
  }
  function atrasar(e, fator, tempo) {
    if (e.lento <= 0 || fator <= e.fator) e.fator = fator;
    e.lento = Math.max(e.lento, tempo);
  }

  const mutiraoPronto = (j) => j.emOnda && j.mutirao <= 0 && !j.fim;
  function mutirao(j) {
    if (!mutiraoPronto(j)) return false;
    j.mutirao = REGRAS.mutiraoEspera;
    // Só age em volta da Dona Dose: o momento de chamar decide o resultado.
    const c = ponto(j.dona.d), r = REGRAS.mutiraoAlcance;
    for (const e of j.inimigos) if (e.y >= -0.5 && dist(e, c) <= r) { ferir(j, e, 30 + 8 * j.onda, 'mutirao'); atrasar(e, 0.55, 3); }
    for (const t of j.torres) if (dist(t, c) <= r) t.calada = 0;
    j.eventos.push({ e: 'mutirao', x: c.x, y: c.y, r });
    return true;
  }

  // Dona Dose ronda o bairro sozinha: anda até um ponto sorteado da rua, para um pouco e segue.
  function rondar(j, dt) {
    const h = j.dona, falta = h.alvo - h.d;
    h.andando = Math.abs(falta) > 0.01;
    if (h.andando) h.d += Math.sign(falta) * Math.min(Math.abs(falta), 2.2 * dt);
    else if ((h.pausa = (h.pausa || 0) - dt) <= 0) {
      const passeio = (3 + Math.random() * 7) * (Math.random() < 0.5 ? -1 : 1);
      const fora = h.d + passeio < 2 || h.d + passeio > EXTENSAO - 1;
      h.alvo = Math.max(2, Math.min(EXTENSAO - 1, h.d + (fora ? -passeio : passeio)));
      h.pausa = 0.4 + Math.random() * 1.2;
    }
    const p = ponto(h.d); h.x = p.x; h.y = p.y;
    if (h.andando && p.dx) h.vira = p.dx * Math.sign(falta);
  }

  function passo(j, dt) {
    if (j.fim) return;
    j.tempo += dt;

    const h = j.dona;
    rondar(j, dt);
    h.espera -= dt;

    if (!j.emOnda) return;
    j.mutirao = Math.max(0, j.mutirao - dt);
    while (j.fila.length && j.fila[0].t <= j.tempo) criarInimigo(j, j.fila.shift().tipo);

    for (const e of j.inimigos) {
      e.lento -= dt; e.marca -= dt; e.dor -= dt;
      e.d += INIMIGOS[e.tipo].vel * (e.lento > 0 ? e.fator : 1) * dt;
      const p = ponto(e.d); e.x = p.x; e.y = p.y;
      if (e.d >= EXTENSAO) {
        e.vida = 0; e.saiu = true; j.escapou++;
        j.criancas = Math.max(0, j.criancas - INIMIGOS[e.tipo].perda);
        j.cobertura = Math.max(0, j.cobertura - (e.tipo === 'boato' ? 4 : 1));
        j.eventos.push({ e: 'escapou', tipo: e.tipo, x: e.x, y: e.y });
        if (j.criancas <= 0) { j.fim = 'derrota'; j.emOnda = false; j.eventos.push({ e: 'derrota' }); return; }
      }
      if (e.tipo === 'boato' && e.vida > 0) for (const t of j.torres) {
        if (t.tipo === 'som' || t.folga > 0 || t.calada > 0 || dist(t, e) > 1.3) continue;
        const protegida = j.torres.some((s) => s.tipo === 'som' && s.ativa && dist(s, t) <= TORRES.som.alcance[s.nivel]);
        if (!protegida) { t.calada = REGRAS.torreCalada; t.folga = REGRAS.torreCalada + 4; j.eventos.push({ e: 'calou', x: t.x, y: t.y }); }
      }
    }

    if (h.espera <= 0) {
      const perto = j.inimigos.filter((e) => e.vida > 0 && dist(e, h) <= 1.3).sort((a, b) => b.d - a.d)[0];
      if (perto) {
        ferir(j, perto, 11 + 3 * j.onda, 'dona'); h.espera = 0.7;
        j.eventos.push({ e: 'tiro', de: { x: h.x, y: h.y }, para: { x: perto.x, y: perto.y }, tipo: 'dona' });
      }
    }

    for (const t of j.torres) {
      t.calada -= dt; t.folga -= dt;
      if (!t.ativa || t.calada > 0) continue;
      t.espera -= dt;
      if (t.espera > 0) continue;
      const def = TORRES[t.tipo], n = t.nivel;
      if (t.tipo === 'ubs') {
        t.espera = def.cadencia; j.doses += def.doses[n];
        j.eventos.push({ e: 'doses', x: t.x, y: t.y, v: def.doses[n] });
        continue;
      }
      const alvos = j.inimigos.filter((e) => e.vida > 0 && e.y >= -0.5 && dist(e, t) <= def.alcance[n]);
      if (!alvos.length) { t.espera = 0; continue; }
      t.espera = def.cadencia;
      if (t.tipo === 'familia' || t.tipo === 'som') {
        for (const e of alvos) {
          ferir(j, e, def.dano[n], t.tipo);
          if (t.tipo === 'som' && e.tipo !== 'boato') atrasar(e, 0.7 - 0.07 * n, 1.2);
        }
        j.eventos.push({ e: 'pulso', x: t.x, y: t.y, r: def.alcance[n], tipo: t.tipo });
      } else {
        const alvo = t.tipo === 'lab' ? alvos.sort((a, b) => b.vida - a.vida)[0] : alvos.sort((a, b) => b.d - a.d)[0];
        ferir(j, alvo, def.dano[n], t.tipo);
        if (t.tipo === 'lab') alvo.marca = 3;
        t.mira = Math.atan2(alvo.y - t.y, alvo.x - t.x);
        j.eventos.push({ e: 'tiro', de: { x: t.x, y: t.y }, para: { x: alvo.x, y: alvo.y }, tipo: t.tipo });
      }
    }
    j.inimigos = j.inimigos.filter((e) => e.vida > 0);

    if (!j.fila.length && !j.inimigos.length) encerrarOnda(j);
  }

  function encerrarOnda(j) {
    j.emOnda = false;
    const perfeita = j.escapou === 0;
    const ganhoCob = 4 + (perfeita ? 2 : 0), ganhoDoses = 30 + 6 * j.onda;
    j.cobertura = Math.min(100, j.cobertura + ganhoCob);
    j.doses += ganhoDoses;
    // A gripe passa a resistir à torre que mais a atingiu nesta onda.
    let mutou = null;
    const { sala, familia } = j.danoGripe;
    if (sala + familia > 0) { mutou = sala >= familia ? 'sala' : 'familia'; j.resistencia = mutou; }
    j.onda++;
    j.eventos.push({ e: 'ondaVencida', perfeita, ganhoCob, ganhoDoses, mutou });
    if (j.onda >= ONDAS.length) { j.fim = 'vitoria'; j.eventos.push({ e: 'vitoria' }); }
  }

  // Partidas salvas no mapa antigo (9 x 12): devolve as doses das torres, que não cabem no novo.
  function converter(j) {
    if (j.mapa === 2) return j;
    j.doses += j.torres.reduce((s, t) => s + t.gasto, 0);
    Object.assign(j, { mapa: 2, torres: [], inimigos: [], fila: [], emOnda: false, dona: novoJogo().dona });
    atualizarFrio(j);
    return j;
  }

  const estrelas = (j) => j.fim !== 'vitoria' ? 0 : j.cobertura >= 95 ? 3 : j.cobertura >= 80 ? 2 : 1;

  const api = {
    COLS, LINS, CAMINHO, ENFEITES, NA_RUA, TORRES, INIMIGOS, ONDAS, REGRAS, EXTENSAO, ponto, novoJogo,
    imunidade, reintroducao, composicao, atualizarFrio, capacidadeFrio, podeConstruir, construir, custoMelhoria,
    melhorar, valorVenda, vender, alternar, iniciarOnda, mutirao, mutiraoPronto, passo, estrelas, converter
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Regras = api;
})(typeof window !== 'undefined' ? window : globalThis);
