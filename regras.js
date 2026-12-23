/* Regras do jogo, sem nada de tela. Roda no navegador e no Node (testes/simular.js). */
(function (raiz) {
  'use strict';

  const COLS = 9, LINS = 9;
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
    bloqueio: {
      nome: 'Bloqueio vacinal', curto: 'Blo\u00adqueio', custo: 80, melhorias: [65, 105], frio: 1,
      alcance: [1.7, 1.9, 2.1], dano: [16, 28, 46], cadencia: 4, para: [1.8, 2.3, 2.8],
      texto: 'Para o grupo todo por alguns segundos e interrompe surtos.'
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
    boato: { nome: 'Boato', vida: 80, vel: 1.2, premio: 8, perda: 0 },
    febre: { nome: 'Febre amarela', vida: 44, vel: 0.95, premio: 7, perda: 2, voa: true },
    hpv: { nome: 'HPV', vida: 72, vel: 0.95, premio: 8, perda: 2, oculto: true },
    meningite: { nome: 'Meningite', vida: 330, vel: 1.15, premio: 25, perda: 6 },
    importado: { nome: 'Sarampo importado', vida: 80, vel: 1.25, premio: 10, perda: 2, surto: 3.6 },
    novo: { nome: 'Vírus novo', vida: 46, vel: 0.95, premio: 6, perda: 1, novo: true }
  };

  /* Cada fase: caminho dos inimigos em casas (coluna, linha), enfeites que ocupam terreno e ondas.
     Grupo de onda: [tipo, quantidade, intervalo em segundos, atraso inicial, origem].
     A origem escolhe o ponto de voo do mosquito ou, em fases com duas entradas, o caminho. */
  const FASES = {
    1: {
      nome: 'Bairro', escola: 7,
      caminho: [[1, -1], [1, 1], [7, 1], [7, 4], [1, 4], [1, 6], [7, 6], [7, 8]],
      enfeites: {
        '3,0': 'casa', '5,0': 'arvore', '8,0': 'casa', '4,2': 'arvore', '0,3': 'casa', '8,3': 'arvore',
        '8,5': 'casa', '0,7': 'casa', '4,8': 'casa', '1,8': 'arvore', '6,8': 'escola', '7,8': 'escola', '8,8': 'escola'
      },
      ondas: [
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
      ]
    },
    2: {
      nome: 'Comunidade ribeirinha', escola: 7,
      caminho: [[4, -1], [4, 1], [7, 1], [7, 3], [1, 3], [1, 7], [7, 7], [7, 8]],
      rio: [4, 5], // linhas de água; a rua cruza por uma ponte
      barco: { y: 4.5, min: 2.5, max: 7.6, alcance: 2.4 },
      enfeites: {
        '1,0': 'palafita', '6,0': 'arvore', '8,1': 'palafita', '2,1': 'arvore', '0,3': 'arvore', '5,2': 'palafita',
        '8,6': 'arvore', '3,8': 'palafita', '0,8': 'arvore', '6,8': 'escola', '7,8': 'escola', '8,8': 'escola'
      },
      // Pontos de onde os mosquitos levantam voo, em linha reta até a escola.
      voos: [[0, -1], [8, -1], [-1, 5]],
      // Queda de energia: segundo da onda em que começa.
      apagoes: { 2: 7, 4: 8, 6: 6, 7: 10, 9: 9 }, apagaoDura: 10,
      ondas: [
        [['gripe', 9, 1.2, 0]],
        [['febre', 5, 1.8, 0, 0], ['sarampo', 6, 0.7, 5]],
        [['sarampo', 18, 0.5, 0], ['gripe', 6, 1.2, 4]],
        [['febre', 10, 1.2, 0, 1], ['boato', 4, 2, 3]],
        [['gripe', 14, 0.9, 0], ['febre', 6, 1.5, 6, 2]],
        [['febre', 8, 1, 0, 0], ['febre', 8, 1, 5, 1], ['boato', 4, 2, 2]],
        [['sarampo', 30, 0.32, 0], ['polio', 4, 2, 4]],
        [['febre', 14, 0.8, 0, 2], ['gripe', 14, 0.8, 3]],
        [['polio', 7, 1.6, 0], ['febre', 12, 0.8, 4, 1], ['boato', 5, 1.8, 3]],
        [['febre', 10, 0.8, 0, 0], ['febre', 10, 0.8, 4, 1], ['gripe', 14, 0.7, 2], ['polio', 7, 1.6, 6], ['sarampo', 20, 0.3, 14]]
      ]
    },
    3: {
      nome: 'Escola', escola: 3, placa: 'SALAS', cenario: 'patio',
      caminho: [[-1, 1], [6, 1], [6, 3], [2, 3], [2, 5], [6, 5], [6, 7], [3, 7], [3, 8]],
      enfeites: {
        '0,0': 'arvore', '3,0': 'banco', '8,0': 'arvore', '4,2': 'arvore', '7,3': 'quadra', '8,3': 'nada', '7,4': 'nada', '8,4': 'nada',
        '0,4': 'banco', '0,7': 'arvore', '7,8': 'arvore', '2,8': 'escola', '3,8': 'escola', '4,8': 'escola'
      },
      ondas: [
        [['gripe', 9, 1.2, 0]],
        [['hpv', 6, 1.5, 0], ['gripe', 5, 1.3, 4]],
        [['sarampo', 20, 0.45, 0]],
        [['hpv', 10, 1, 0], ['boato', 4, 2, 3]],
        [['gripe', 12, 0.9, 0], ['meningite', 1, 1, 8]],
        [['hpv', 14, 0.8, 0], ['sarampo', 12, 0.4, 6]],
        [['meningite', 2, 6, 3], ['boato', 5, 1.8, 0], ['gripe', 10, 0.9, 2]],
        [['hpv', 16, 0.7, 0], ['gripe', 12, 0.8, 4]],
        [['sarampo', 30, 0.3, 0], ['meningite', 2, 6, 6], ['boato', 5, 1.5, 3]],
        [['hpv', 18, 0.6, 0], ['gripe', 14, 0.7, 3], ['meningite', 3, 5, 6], ['boato', 5, 2, 4]]
      ]
    },
    4: {
      nome: 'Fronteira', escola: 4, cenario: 'fronteira', torres: ['sala', 'familia', 'bloqueio', 'som', 'lab', 'ubs'], ritmo: 0.7, doses: 230, crescimento: 0.3,
      caminho: [[1, -1], [1, 1], [3, 1], [3, 3], [1, 3], [1, 5], [4, 5], [4, 8]],
      caminho2: [[7, -1], [7, 1], [5, 1], [5, 3], [7, 3], [7, 5], [4, 5], [4, 8]],
      enfeites: {
        '0,0': 'ipe', '2,0': 'posto', '6,0': 'posto', '8,0': 'ipe', '0,4': 'casa', '8,4': 'casa', '4,2': 'ipe',
        '1,7': 'casa', '7,7': 'ipe', '0,8': 'ipe', '8,8': 'casa', '3,8': 'escola', '4,8': 'escola', '5,8': 'escola'
      },
      ondas: [
        [['sarampo', 6, 1, 0, 0], ['sarampo', 6, 1, 1, 1]],
        [['importado', 2, 4, 0, 0], ['gripe', 5, 1.3, 2, 1]],
        [['gripe', 8, 1, 0, 0], ['importado', 3, 3, 1, 1]],
        [['boato', 3, 2, 0, 0], ['boato', 3, 2, 1, 1], ['sarampo', 14, 0.6, 3, 0]],
        [['importado', 5, 2, 0, 0], ['importado', 5, 2, 1, 1]],
        [['polio', 4, 2.2, 0, 0], ['gripe', 10, 0.9, 2, 1]],
        [['sarampo', 16, 0.4, 0, 0], ['sarampo', 16, 0.4, 2, 1], ['importado', 4, 2, 4, 0]],
        [['polio', 4, 2, 0, 0], ['polio', 4, 2, 1, 1], ['boato', 5, 1.8, 3, 0]],
        [['importado', 8, 1.4, 0, 0], ['importado', 8, 1.4, 1, 1], ['gripe', 10, 0.8, 5, 1]],
        [['polio', 5, 1.8, 0, 0], ['polio', 5, 1.8, 1, 1], ['importado', 7, 1.5, 3, 0], ['importado', 7, 1.5, 4, 1], ['boato', 6, 1.6, 5, 1]]
      ]
    },
    5: {
      nome: 'Metrópole', escola: 5, cenario: 'cidade', torres: ['sala', 'familia', 'bloqueio', 'som', 'lab', 'ubs'], pesquisa: true, ritmo: 0.8, doses: 260,
      caminho: [[-1, 1], [3, 1], [3, 3], [7, 3], [7, 5], [1, 5], [1, 7], [5, 7], [5, 8]],
      caminho2: [[7, -1], [7, 3], [7, 5], [1, 5], [1, 7], [5, 7], [5, 8]],
      enfeites: {
        '0,0': 'predio', '5,1': 'predio', '4,0': 'arvore', '8,0': 'predio', '1,3': 'predio', '8,4': 'predio', '4,4': 'arvore',
        '0,6': 'predio', '4,6': 'arvore', '8,7': 'predio', '0,8': 'arvore', '2,8': 'predio', '4,8': 'escola', '5,8': 'escola', '6,8': 'escola'
      },
      ondas: [
        [['gripe', 8, 1.1, 0, 0]],
        [['novo', 6, 1.4, 0, 0]],
        [['novo', 6, 1.3, 0, 0], ['boato', 3, 2, 2, 1]],
        [['novo', 8, 1.1, 0, 1], ['gripe', 6, 1, 3, 0]],
        [['boato', 6, 1.4, 0, 0], ['novo', 8, 1, 2, 1]],
        [['novo', 14, 0.8, 0, 0], ['importado', 4, 2, 4, 1]],
        [['meningite', 2, 5, 3, 1], ['novo', 12, 0.8, 0, 0], ['boato', 6, 1.4, 2, 1]],
        [['novo', 14, 0.7, 0, 0], ['novo', 14, 0.7, 2, 1]],
        [['boato', 10, 1, 0, 0], ['novo', 16, 0.6, 2, 1], ['importado', 6, 1.6, 4, 0]],
        [['novo', 18, 0.5, 0, 0], ['novo', 18, 0.5, 2, 1], ['boato', 8, 1.3, 3, 0], ['meningite', 3, 4, 6, 1], ['gripe', 14, 0.6, 8, 0]]
      ]
    }
  };
  function montarRota(caminho) { // trechos retos, com distância acumulada
    const r = { caminho, trechos: [], extensao: 0 };
    for (let i = 1; i < caminho.length; i++) {
      const [ax, ay] = caminho[i - 1], [bx, by] = caminho[i], c = Math.abs(bx - ax) + Math.abs(by - ay);
      r.trechos.push({ ax, ay, dx: Math.sign(bx - ax), dy: Math.sign(by - ay), ini: r.extensao, c });
      r.extensao += c;
    }
    r.ponto = (d) => {
      d = Math.max(0, Math.min(r.extensao, d));
      for (const t of r.trechos) if (d <= t.ini + t.c) { const k = d - t.ini; return { x: t.ax + t.dx * k, y: t.ay + t.dy * k, dx: t.dx, dy: t.dy }; }
    };
    return r;
  }
  for (const [id, f] of Object.entries(FASES)) {
    f.id = +id;
    f.torres = f.torres || ['sala', 'familia', 'som', 'lab', 'ubs'];
    f.rotas = [f.caminho, f.caminho2].filter(Boolean).map(montarRota);
    Object.assign(f, { trechos: f.rotas[0].trechos, extensao: f.rotas[0].extensao, ponto: f.rotas[0].ponto });
    f.fim = f.caminho[f.caminho.length - 1];
    f.naRua = {};
    for (const r of f.rotas) for (let d = 0; d <= r.extensao; d++) { const p = r.ponto(d); f.naRua[p.x + ',' + p.y] = d; }
    // Trecho final comum às duas entradas, contado a partir da escola.
    f.comum = f.extensao;
    if (f.rotas[1]) { const [a, b] = f.rotas; f.comum = 0; for (let k = 1; k <= Math.min(a.extensao, b.extensao); k++) { const p = a.ponto(a.extensao - k), q = b.ponto(b.extensao - k); if (p.x !== q.x || p.y !== q.y) break; f.comum = k; } }
  }
  const fase = (j) => FASES[j.fase];

  // Melhorias permanentes, compradas com estrelas na tela de fases.
  const MELHORIAS = {
    estoque: { nome: 'Estoque inicial', texto: 'Comece com 40 doses a mais.', custo: 1 },
    radio: { nome: 'Rádio comunitária', texto: 'Boatos calam as torres por 1 segundo a menos.', custo: 1 },
    gerador: { nome: 'Gerador', texto: 'Uma vaga a mais na rede de frio.', custo: 2 },
    bicicleta: { nome: 'Bicicleta', texto: 'O mutirão recarrega 10 segundos mais rápido.', custo: 2 },
    oficina: { nome: 'Remanejamento', texto: 'Vender uma torre devolve 85% das doses, em vez de 60%.', custo: 1 },
    busca: { nome: 'Busca ativa', texto: 'Cada onda vencida rende 1 ponto a mais de cobertura.', custo: 2 },
    logistica: { nome: 'Logística', texto: 'Melhorar torres custa 15% menos.', custo: 3 },
    merenda: { nome: 'Escola segura', texto: 'Comece com 5 crianças protegidas a mais.', custo: 3 }
  };

  const REGRAS = {
    doses: 170, criancas: 20, cobertura: 50, frioBase: 4,
    crescimento: 0.26, mutiraoEspera: 40, mutiraoAlcance: 2.2, torreCalada: 3
  };

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // extras: { melhorias: { estoque: true... }, bonus: pontos de cobertura herdados da fase anterior }
  function novoJogo(id = 1, extras = {}) {
    const m = extras.melhorias || {}, f = FASES[id], ext = f.extensao, inicio = ext - Math.min(6, f.comum);
    return {
      fase: id, mods: { frio: m.gerador ? 1 : 0, espera: m.bicicleta ? 10 : 0, calada: m.radio ? 1 : 0, venda: m.oficina ? .85 : .6, cob: m.busca ? 1 : 0, desconto: m.logistica ? .85 : 1 },
      pesquisa: 0, total: REGRAS.criancas + (m.merenda ? 5 : 0),
      barco: { x: 5, alvo: 5, pausa: 1, vira: 1 }, apagao: 0, inicio: 0,
      doses: (f.doses || REGRAS.doses) + (m.estoque ? 40 : 0), criancas: REGRAS.criancas + (m.merenda ? 5 : 0), cobertura: REGRAS.cobertura + (extras.bonus || 0),
      onda: 0, emOnda: false, fim: null, tempo: 0, torres: [], inimigos: [], fila: [],
      resistencia: null, danoGripe: { sala: 0, familia: 0 }, escapou: 0, ondaPerfeita: true,
      mapa: 2, dona: { rota: 0, d: inicio, alvo: inicio, espera: 0, vira: 1 }, mutirao: 0, eventos: [], seq: 0
    };
  }

  // Imunidade coletiva: quanto maior a cobertura, mais fracos os inimigos chegam.
  function imunidade(cob) { return cob >= 90 ? 0.3 : cob >= 80 ? 0.2 : cob >= 65 ? 0.1 : 0; }
  const reintroducao = (j) => j.cobertura < 45 ? 3 : 0;

  function composicao(j) {
    const base = fase(j).ondas[j.onda].map((g) => g.slice());
    const volta = reintroducao(j);
    if (volta) base.push(['polio', volta, 2, 3]);
    return base;
  }

  function capacidadeFrio(j) {
    return j.torres.reduce((s, t) => s + (t.tipo === 'ubs' ? TORRES.ubs.capacidade[t.nivel] : 0), REGRAS.frioBase + j.mods.frio);
  }
  // A UBS fluvial protege as torres por perto das quedas de energia e as deixa mais rápidas.
  function pertoDoBarco(j, t) {
    const f = fase(j);
    return !!f.barco && Math.hypot(t.x - j.barco.x, t.y - f.barco.y) <= f.barco.alcance;
  }
  // A UBS fluvial navega sozinha pelo rio, parando de vez em quando.
  function navegar(j, dt) {
    const r = fase(j).barco, b = j.barco, falta = b.alvo - b.x;
    if (Math.abs(falta) > 0.01) { b.x += Math.sign(falta) * Math.min(Math.abs(falta), 0.6 * dt); b.vira = Math.sign(falta); }
    else if ((b.pausa -= dt) <= 0) { b.alvo = r.min + Math.random() * (r.max - r.min); b.pausa = 1 + Math.random() * 2; }
    if (j.apagao > 0) atualizarFrio(j); // as torres protegidas mudam enquanto ela se move
  }
  const haveraApagao = (j) => (fase(j).apagoes || {})[j.onda];

  // Marca quais torres têm refrigeração; as mais antigas têm prioridade.
  function atualizarFrio(j) {
    const cap = j.apagao > 0 ? Math.floor(capacidadeFrio(j) / 2) : capacidadeFrio(j);
    let uso = 0;
    for (const t of j.torres) {
      const f = TORRES[t.tipo].frio;
      const barco = j.apagao > 0 && f > 0 && pertoDoBarco(j, t);
      t.ativa = !t.desligada && (barco || uso + f <= cap);
      if (t.ativa && !barco) uso += f;
    }
    j.frio = { uso, cap };
  }

  function podeConstruir(j, x, y) {
    const k = x + ',' + y, f = fase(j);
    return x >= 0 && y >= 0 && x < COLS && y < LINS && !(k in f.naRua) && !(k in f.enfeites) && !(f.rio || []).includes(y) &&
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
  const custoMelhoria = (j, t) => { const c = TORRES[t.tipo].melhorias[t.nivel]; return c && Math.round(c * j.mods.desconto); };
  function melhorar(j, t) {
    const c = custoMelhoria(j, t);
    if (!c || j.doses < c || j.fim) return false;
    j.doses -= c; t.gasto += c; t.nivel++;
    atualizarFrio(j);
    return true;
  }
  const valorVenda = (j, t) => t.nova ? t.gasto : Math.floor(t.gasto * j.mods.venda);
  function vender(j, t) {
    j.doses += valorVenda(j, t);
    j.torres.splice(j.torres.indexOf(t), 1);
    atualizarFrio(j);
  }
  function alternar(j, t) { t.desligada = !t.desligada; atualizarFrio(j); }

  function iniciarOnda(j) {
    if (j.emOnda || j.fim) return false;
    j.fila = [];
    for (const [tipo, n, intervalo, atraso, origem] of composicao(j))
      for (let i = 0; i < n; i++) j.fila.push({ t: j.tempo + atraso + i * intervalo, tipo, origem });
    j.fila.sort((a, b) => a.t - b.t);
    j.emOnda = true; j.escapou = 0; j.inicio = j.tempo; j.apagao = 0;
    j.danoGripe = { sala: 0, familia: 0 };
    for (const t of j.torres) t.nova = false;
    j.eventos.push({ e: 'onda' });
    return true;
  }

  function criarInimigo(j, { tipo, origem }) {
    const f = fase(j), rota = f.rotas[1] ? origem || 0 : 0, ent = f.rotas[rota].caminho[0];
    const def = INIMIGOS[tipo];
    // Boato não é doença: imunidade coletiva não o enfraquece.
    const fator = tipo === 'boato' || (def.novo && j.pesquisa < 100) ? 1 : 1 - imunidade(j.cobertura);
    const vida = def.vida * (1 + (f.crescimento || REGRAS.crescimento) * j.onda) * fator;
    const e = { id: ++j.seq, tipo, rota, vida, max: vida, d: 0, resta: f.rotas[rota].extensao, parado: 0, folga: 0, oculto: !!def.oculto, surto: def.surto || 0, casos: 0, x: ent[0], y: ent[1], lento: 0, fator: 1, marca: 0, dor: 0 };
    if (def.voa) { const [x, y] = f.voos[origem || 0]; Object.assign(e, { x, y, x0: x, y0: y, voo: 0 }); }
    j.inimigos.push(e);
    return e;
  }

  function ferir(j, e, qtd, fonte) {
    if (e.vida <= 0) return;
    if (e.tipo === 'novo' && j.pesquisa < 100) qtd *= fonte === 'mutirao' ? 0.7 : 0.5;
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
      const premio = e.filho ? 1 : INIMIGOS[e.tipo].premio;
      j.doses += premio;
      j.eventos.push({ e: 'curado', x: e.x, y: e.y, tipo: e.tipo, v: premio });
    }
  }
  function atrasar(e, fator, tempo) {
    if (e.lento <= 0 || fator <= e.fator) e.fator = fator;
    e.lento = Math.max(e.lento, tempo);
  }

  const esperaMutirao = (j) => REGRAS.mutiraoEspera - j.mods.espera;
  const posDona = (j) => fase(j).rotas[j.dona.rota].ponto(j.dona.d);
  const mutiraoPronto = (j) => j.emOnda && j.mutirao <= 0 && !j.fim;
  function mutirao(j) {
    if (!mutiraoPronto(j)) return false;
    j.mutirao = esperaMutirao(j);
    // Só age em volta da Dona Dose: o momento de chamar decide o resultado.
    const c = posDona(j), r = REGRAS.mutiraoAlcance;
    for (const e of j.inimigos) if (dentro(e) && dist(e, c) <= r) { e.oculto = false; ferir(j, e, 30 + 8 * j.onda, 'mutirao'); atrasar(e, 0.55, 3); }
    for (const t of j.torres) if (dist(t, c) <= r) t.calada = 0;
    j.eventos.push({ e: 'mutirao', x: c.x, y: c.y, r });
    return true;
  }

  // Dona Dose ronda o bairro sozinha: anda até um ponto sorteado da rua, para um pouco e segue.
  function rondar(j, dt) {
    const h = j.dona, falta = h.alvo - h.d, f = fase(j);
    let r = f.rotas[h.rota];
    h.andando = Math.abs(falta) > 0.01;
    if (h.andando) h.d += Math.sign(falta) * Math.min(Math.abs(falta), 2.2 * dt);
    else if ((h.pausa = (h.pausa || 0) - dt) <= 0) {
      if (f.rotas[1] && r.extensao - h.d <= f.comum) { // no trecho comum, pode trocar de rua
        const resta = r.extensao - h.d; h.rota = Math.random() < 0.5 ? 0 : 1; r = f.rotas[h.rota]; h.d = r.extensao - resta;
      }
      const EXTENSAO = r.extensao, passeio = (3 + Math.random() * 7) * (Math.random() < 0.5 ? -1 : 1);
      const fora = h.d + passeio < 2 || h.d + passeio > EXTENSAO - 1;
      h.alvo = Math.max(2, Math.min(EXTENSAO - 1, h.d + (fora ? -passeio : passeio)));
      h.pausa = 0.4 + Math.random() * 1.2;
    }
    const p = r.ponto(h.d); h.x = p.x; h.y = p.y;
    if (h.andando && p.dx) h.vira = p.dx * Math.sign(falta);
  }

  const dentro = (e) => e.x >= -0.5 && e.y >= -0.5;
  const visivel = (e) => e.vida > 0 && !e.oculto && dentro(e);
  function revelar(j, e) { e.oculto = false; j.eventos.push({ e: 'revelou', x: e.x, y: e.y }); }

  function atacarPerto(j, quem, pos, alcance, tipo, dt) {
    quem.espera = (quem.espera || 0) - dt;
    if (quem.espera > 0) return;
    for (const e of j.inimigos) if (e.oculto && dentro(e) && dist(e, pos) <= alcance) revelar(j, e);
    const alvo = j.inimigos.filter((e) => visivel(e) && dist(e, pos) <= alcance).sort((a, b) => a.resta - b.resta)[0];
    if (!alvo) return;
    ferir(j, alvo, 6 + 1.5 * j.onda, 'dona'); quem.espera = 0.7;
    j.eventos.push({ e: 'tiro', de: { x: pos.x, y: pos.y }, para: { x: alvo.x, y: alvo.y }, tipo });
  }

  function passo(j, dt) {
    if (j.fim) return;
    j.tempo += dt;

    const h = j.dona, f = fase(j);
    rondar(j, dt);
    if (f.barco) navegar(j, dt);

    if (!j.emOnda) return;
    j.mutirao = Math.max(0, j.mutirao - dt);
    const queda = haveraApagao(j), agora = j.tempo - j.inicio;
    if (queda !== undefined && agora >= queda && agora - dt < queda) { j.apagao = f.apagaoDura; atualizarFrio(j); j.eventos.push({ e: 'apagao' }); }
    else if (j.apagao > 0 && (j.apagao -= dt) <= 0) { j.apagao = 0; atualizarFrio(j); j.eventos.push({ e: 'luz' }); }
    while (j.fila.length && j.fila[0].t <= j.tempo) criarInimigo(j, j.fila.shift());

    for (const e of j.inimigos) {
      e.lento -= dt; e.marca -= dt; e.dor -= dt;
      e.parado -= dt; e.folga -= dt;
      const rota = f.rotas[e.rota], anda = e.parado > 0 ? 0 : INIMIGOS[e.tipo].vel * (f.ritmo || 1) * (e.lento > 0 ? e.fator : 1) * dt;
      if (e.x0 !== undefined) { // voa em linha reta até a escola; d equivale à posição no caminho
        const L = Math.hypot(f.fim[0] - e.x0, f.fim[1] - e.y0);
        e.voo += anda; const k = Math.min(1, e.voo / L);
        e.x = e.x0 + (f.fim[0] - e.x0) * k; e.y = e.y0 + (f.fim[1] - e.y0) * k; e.d = k * rota.extensao;
      } else { e.d += anda; const p = rota.ponto(e.d); e.x = p.x; e.y = p.y; }
      e.resta = rota.extensao - e.d;
      if (e.surto > 0 && e.parado <= 0 && e.casos < 3 && (e.surto -= dt) <= 0) { // surto: um caso gera outro
        e.casos++; e.surto = INIMIGOS[e.tipo].surto;
        const n = criarInimigo(j, { tipo: 'sarampo', origem: e.rota });
        n.d = Math.max(0, e.d - 0.5); n.filho = true; n.vida = n.max = n.vida * 0.8;
        j.eventos.push({ e: 'surto', x: e.x, y: e.y });
      }
      if (e.resta <= 0) {
        e.vida = 0; e.saiu = true; j.escapou++;
        j.criancas = Math.max(0, j.criancas - INIMIGOS[e.tipo].perda);
        j.cobertura = Math.max(0, j.cobertura - (e.tipo === 'boato' ? 4 : 1));
        j.eventos.push({ e: 'escapou', tipo: e.tipo, x: e.x, y: e.y });
        if (j.criancas <= 0) { j.fim = 'derrota'; j.emOnda = false; j.eventos.push({ e: 'derrota' }); return; }
      }
      if (e.tipo === 'boato' && e.vida > 0) for (const t of j.torres) {
        if (t.tipo === 'som' || t.folga > 0 || t.calada > 0 || dist(t, e) > 1.3) continue;
        const protegida = j.torres.some((s) => s.tipo === 'som' && s.ativa && dist(s, t) <= TORRES.som.alcance[s.nivel]);
        if (!protegida) { t.calada = REGRAS.torreCalada - j.mods.calada; t.folga = REGRAS.torreCalada + 4; j.eventos.push({ e: 'calou', x: t.x, y: t.y }); }
      }
    }

    // Dona Dose e a UBS fluvial vacinam quem está perto, com o mesmo ataque fraco.
    atacarPerto(j, h, h, 1.3, 'dona', dt);
    if (f.barco) atacarPerto(j, j.barco, { x: j.barco.x, y: f.barco.y }, f.barco.alcance, 'ubs', dt);

    if (f.pesquisa && j.pesquisa < 100) { // laboratórios ligados desenvolvem a vacina durante as ondas
      for (const t of j.torres) if (t.tipo === 'lab' && t.ativa && t.calada <= 0) j.pesquisa += [0.3, 0.42, 0.56][t.nivel] * dt;
      if (j.pesquisa >= 100) { j.pesquisa = 100; j.cobertura = Math.min(100, j.cobertura + 5); j.eventos.push({ e: 'vacina' }); }
    }

    for (const t of j.torres) {
      t.calada -= dt; t.folga -= dt;
      if (!t.ativa || t.calada > 0) continue;
      t.espera -= dt * (pertoDoBarco(j, t) ? 1.2 : 1);
      if (t.espera > 0) continue;
      const def = TORRES[t.tipo], n = t.nivel;
      if (t.tipo === 'ubs') {
        t.espera = def.cadencia; j.doses += def.doses[n];
        j.eventos.push({ e: 'doses', x: t.x, y: t.y, v: def.doses[n] });
        continue;
      }
      if (t.tipo === 'lab') for (const e of j.inimigos) if (e.oculto && dentro(e) && dist(e, t) <= def.alcance[n]) revelar(j, e);
      const alvos = j.inimigos.filter((e) => visivel(e) && dist(e, t) <= def.alcance[n]);
      if (!alvos.length || (t.tipo === 'bloqueio' && !alvos.some((e) => e.folga <= 0))) { t.espera = 0; continue; }
      t.espera = def.cadencia;
      if (t.tipo === 'familia' || t.tipo === 'som' || t.tipo === 'bloqueio') {
        for (const e of alvos) {
          ferir(j, e, def.dano[n], t.tipo);
          if (t.tipo === 'bloqueio' && e.folga <= 0 && e.tipo !== 'boato') { e.parado = def.para[n]; e.folga = def.para[n] + 3; if (e.surto > 0) e.surto = INIMIGOS[e.tipo].surto; }
          if (t.tipo === 'som' && e.tipo !== 'boato') atrasar(e, 0.7 - 0.07 * n, 1.2);
        }
        j.eventos.push({ e: 'pulso', x: t.x, y: t.y, r: def.alcance[n], tipo: t.tipo });
      } else {
        const alvo = t.tipo === 'lab' ? alvos.sort((a, b) => b.vida - a.vida)[0] : alvos.sort((a, b) => a.resta - b.resta)[0];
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
    j.emOnda = false; j.apagao = 0; atualizarFrio(j);
    const perfeita = j.escapou === 0;
    const ganhoCob = 4 + (perfeita ? 2 : 0) + j.mods.cob, ganhoDoses = 30 + 6 * j.onda;
    j.cobertura = Math.min(100, j.cobertura + ganhoCob);
    j.doses += ganhoDoses;
    // A gripe passa a resistir à torre que mais a atingiu nesta onda.
    let mutou = null;
    const { sala, familia } = j.danoGripe;
    if (sala + familia > 0) { mutou = sala >= familia ? 'sala' : 'familia'; j.resistencia = mutou; }
    j.onda++;
    j.eventos.push({ e: 'ondaVencida', perfeita, ganhoCob, ganhoDoses, mutou });
    if (j.onda >= fase(j).ondas.length) { j.fim = 'vitoria'; j.eventos.push({ e: 'vitoria' }); }
  }

  // Partidas salvas no mapa antigo (9 x 12): devolve as doses das torres, que não cabem no novo.
  function converter(j) {
    j.fase = j.fase || 1; j.mods = { frio: 0, espera: 0, calada: 0, venda: .6, cob: 0, desconto: 1, ...j.mods }; j.pesquisa = j.pesquisa || 0; j.total = j.total || REGRAS.criancas; j.dona.rota = j.dona.rota || 0; j.barco = j.barco && j.barco.x ? j.barco : { x: 5, alvo: 5, pausa: 1, vira: 1 }; j.apagao = j.apagao || 0; j.inicio = j.inicio || 0;
    if (j.mapa === 2) return j;
    j.doses += j.torres.reduce((s, t) => s + t.gasto, 0);
    Object.assign(j, { mapa: 2, torres: [], inimigos: [], fila: [], emOnda: false, dona: novoJogo().dona });
    atualizarFrio(j);
    return j;
  }

  const estrelas = (j) => j.fim !== 'vitoria' ? 0 : j.cobertura >= 95 ? 3 : j.cobertura >= 80 ? 2 : 1;

  const api = {
    COLS, LINS, FASES, TORRES, INIMIGOS, REGRAS, MELHORIAS, fase, posDona, novoJogo, imunidade, reintroducao, composicao, atualizarFrio,
    podeConstruir, construir, custoMelhoria, melhorar, valorVenda, vender, alternar, iniciarOnda, mutirao, mutiraoPronto, esperaMutirao,
    pertoDoBarco, haveraApagao, passo, estrelas, converter
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Regras = api;
})(typeof window !== 'undefined' ? window : globalThis);
