/* Campanha: mapa de fases, estrelas e melhorias permanentes, guardadas neste navegador. */
{
  const R = window.Regras, $ = (id) => document.getElementById(id), CHAVE = 'defesa-do-bairro-campanha';
  // Posição no mapa (viewBox 0 0 322 320). Fases sem regras ainda aparecem como "em breve".
  const PONTOS = [
    { id: 1, nome: 'Bairro', x: 284, y: 146, texto: 'Sarampo, gripe, pólio e boatos avançam até a escola. Comece por aqui.' },
    { id: 2, nome: 'Comunidade ribeirinha', x: 92, y: 80, texto: 'Mosquitos da febre amarela voam fora da rua, a energia cai, e a UBS fluvial navega vacinando e protegendo as margens.' },
    { id: 3, nome: 'Escola', x: 212, y: 172, texto: 'O HPV anda invisível até o laboratório achá-lo, e a meningite é rara, mas muito grave.' },
    { id: 4, nome: 'Fronteira', x: 138, y: 200, texto: 'Duas entradas, sarampo importado que gera surtos e uma torre nova: o bloqueio vacinal.' },
    { id: 5, nome: 'Metrópole', x: 224, y: 238, texto: 'Um vírus novo, sem vacina: resista até os laboratórios terminarem a pesquisa.' }
  ];
  let dados = { estrelas: {}, cobertura: {}, melhorias: {} }, atual = 1, acoes = {}, podeVoltar = false;
  try { dados = { ...dados, ...JSON.parse(localStorage.getItem(CHAVE)) }; } catch (e) { /* sem armazenamento */ }
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch (e) { /* sem armazenamento */ } };

  const ganhas = () => Object.values(dados.estrelas).reduce((a, b) => a + b, 0);
  const livres = () => ganhas() - Object.entries(R.MELHORIAS).reduce((s, [k, m]) => s + (dados.melhorias[k] ? m.custo : 0), 0);
  // Um quinto do que passou de 50% de cobertura segue para a fase seguinte.
  const heranca = (id) => Math.max(0, Math.round(((dados.cobertura[id - 1] || 50) - 50) / 5));
  const liberada = (id) => id === 1 || !!dados.estrelas[id - 1];
  const estrela = (cheia) => `<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l2.7 6 6.3.6-4.8 4.3 1.4 6.300L10 15l-5.6 3.2 1.4-6.300L1 7.6 7.3 7z" fill="${cheia ? '#ffc233' : '#fff'}" stroke="#2b1d3a" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
  const estrelas = (n) => `<span role="img" aria-label="${n} de 3 estrelas">${[0, 1, 2].map((i) => estrela(i < n)).join('')}</span>`;

  function desenhar() {
    $('pinos').innerHTML = PONTOS.map((p) => `<button data-f="${p.id}" aria-label="Fase ${p.id}: ${p.nome}" aria-pressed="${p.id === atual}" class="${!R.FASES[p.id] ? 'breve' : liberada(p.id) ? '' : 'fechada'}" style="left:${p.x / 3.22}%;top:${p.y / 3.2}%">${p.id}</button>`).join('');
    const p = PONTOS[atual - 1], existe = R.FASES[atual], n = dados.estrelas[atual] || 0, h = existe && atual > 1 ? heranca(atual) : 0;
    $('fDetalhe').innerHTML = `<h2>${atual}. ${p.nome} ${existe ? estrelas(n) : ''}</h2><p>${p.texto}${h ? ` <b>Cobertura inicial: +${h}%</b> pelo resultado anterior.` : ''}</p>` +
      (!existe ? '<button disabled>Em breve</button>' : `${liberada(atual) ? '' : '<p>Vença a fase anterior para chegar com mais cobertura e estrelas.</p>'}<button id="fJogar" class="forte">${liberada(atual) ? 'Jogar esta fase' : 'Jogar mesmo assim'}</button>`);
    const l = livres();
    $('fSaldo').innerHTML = `${estrela(true)} ${l} ${l === 1 ? 'livre' : 'livres'}`;
    $('fMelhorias').innerHTML = Object.entries(R.MELHORIAS).map(([k, m]) => { const tem = !!dados.melhorias[k]; return `<button data-m="${k}" aria-pressed="${tem}" ${!tem && l < m.custo ? 'disabled' : ''}><b>${m.nome}</b><span>${m.texto}</span><i>${tem ? 'Ativa' : estrela(true).repeat(m.custo)}</i></button>`; }).join('');
    $('fVoltar').hidden = !podeVoltar;
  }

  $('campanha').onclick = (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.f) atual = +b.dataset.f;
    else if (b.dataset.m) { dados.melhorias[b.dataset.m] = !dados.melhorias[b.dataset.m]; guardar(); }
    else if (b.id === 'fJogar') return acoes.jogar(atual);
    else if (b.id === 'fVoltar') return acoes.voltar();
    desenhar();
  };

  window.Campanha = {
    iniciar(a) { acoes = a; },
    abrir(id, voltar) { atual = id; podeVoltar = voltar; $('campanha').hidden = false; $('campanha').scrollTop = 0; desenhar(); },
    registrar(id, n, cob) { dados.estrelas[id] = Math.max(n, dados.estrelas[id] || 0); dados.cobertura[id] = Math.max(cob, dados.cobertura[id] || 0); guardar(); },
    extras: (id) => ({ melhorias: dados.melhorias, bonus: id > 1 ? heranca(id) : 0 }),
    comecou: () => ganhas() > 0
  };
}
