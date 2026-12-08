// Laboratório: visualizações interativas (SVG, sem dependências).
// Cada experimento declara premissas na página; simulações são rotuladas como tal.

const NS = 'http://www.w3.org/2000/svg';
const nf = (d) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const f0 = nf(0), f1 = nf(1), f2 = nf(2);
const pctf = (v, d = 1) => nf(d).format(v) + '%';
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function text(parent, x, y, str, attrs = {}) { const t = el('text', { x, y, ...attrs }, parent); t.textContent = str; return t; }
function scale(d0, d1, r0, r1) { const k = (r1 - r0) / (d1 - d0); const s = (v) => r0 + (v - d0) * k; s.inv = (p) => d0 + (p - r0) / k; return s; }
function pathD(pts) { return pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(''); }

function slider(container, { id, label, min, max, step, value, fmt, hint }) {
  const f = document.createElement('div'); f.className = 'field';
  const uid = 'lab-' + id + '-' + Math.random().toString(36).slice(2, 7);
  f.innerHTML = `<label for="${uid}"><span>${label}</span><output for="${uid}"></output></label><input id="${uid}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">${hint ? `<small>${hint}</small>` : ''}`;
  container.appendChild(f);
  const input = f.querySelector('input'), out = f.querySelector('output');
  const sync = () => { out.textContent = fmt(+input.value); input.setAttribute('aria-valuetext', fmt(+input.value)); };
  sync(); input.addEventListener('input', sync);
  return input;
}
function segmented(container, label, options, value) {
  const f = document.createElement('div'); f.className = 'field';
  f.innerHTML = `<span class="field__label">${label}</span><div class="seg" role="group" aria-label="${label}"></div>`;
  const seg = f.querySelector('.seg');
  options.forEach(([v, l]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = v; b.textContent = l; b.setAttribute('aria-pressed', String(v === value)); seg.appendChild(b); });
  container.appendChild(f);
  seg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); seg.dispatchEvent(new CustomEvent('change', { detail: b.dataset.v })); });
  return seg;
}
function readout(dl, items) { dl.innerHTML = items.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join(''); }
function table(box, head, rows) {
  box.innerHTML = `<table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function frame(plot, height) {
  plot.querySelectorAll('svg, .viz-tip').forEach((n) => n.remove());
  const W = Math.max(280, plot.clientWidth), H = height(W);
  const svg = el('svg', { class: 'viz', width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: 'img' });
  plot.appendChild(svg);
  const tip = document.createElement('div'); tip.className = 'viz-tip'; plot.appendChild(tip);
  return { svg, W, H, tip };
}
function axes(svg, x, y, { xTicks, yTicks, xFmt, yFmt, W, H, pad, xLabel, yLabel }) {
  const g = el('g', { class: 'grid' }, svg);
  yTicks.forEach((v) => { el('line', { x1: pad.l, x2: W - pad.r, y1: y(v), y2: y(v) }, g); text(svg, pad.l - 8, y(v) + 4, yFmt(v), { 'text-anchor': 'end' }); });
  const ax = el('g', { class: 'axis' }, svg);
  el('line', { x1: pad.l, x2: W - pad.r, y1: H - pad.b, y2: H - pad.b }, ax);
  xTicks.forEach((v) => text(svg, x(v), H - pad.b + 16, xFmt(v), { 'text-anchor': 'middle' }));
  if (xLabel) text(svg, W - pad.r, H - 4, xLabel, { 'text-anchor': 'end' });
  if (yLabel) text(svg, pad.l, pad.t - 6, yLabel, { 'text-anchor': 'start' });
}
function tipAt(tip, x, y, html) { tip.innerHTML = html; tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.classList.add('is-on'); }

// ---------------------------------------------------------------------------
// 1. Diversificação: volatilidade da carteira de dois ativos
// ---------------------------------------------------------------------------
function labDiversificacao(root) {
  const C = root.querySelector('[data-controls]'), P = root.querySelector('[data-plot]');
  const rho = slider(C, { id: 'rho', label: 'Correlação (ρ)', min: -1, max: 1, step: 0.01, value: 0.19, fmt: (v) => f2.format(v), hint: 'Gibson (2008): +0,19 entre ações e títulos.' });
  const sA = slider(C, { id: 'sa', label: 'Volatilidade de A (ações)', min: 2, max: 40, step: 0.1, value: 20.2, fmt: (v) => pctf(v) });
  const sB = slider(C, { id: 'sb', label: 'Volatilidade de B (títulos)', min: 2, max: 40, step: 0.1, value: 8.5, fmt: (v) => pctf(v) });
  const mA = slider(C, { id: 'ma', label: 'Retorno esperado de A', min: 0, max: 20, step: 0.1, value: 12.3, fmt: (v) => pctf(v) });
  const mB = slider(C, { id: 'mb', label: 'Retorno esperado de B', min: 0, max: 20, step: 0.1, value: 6.2, fmt: (v) => pctf(v) });
  const reset = document.createElement('button'); reset.className = 'lab-btn'; reset.type = 'button'; reset.textContent = 'Voltar aos dados de Gibson'; C.appendChild(reset);

  const vol = (w, r, a, b) => Math.sqrt(Math.max(0, w * w * a * a + (1 - w) * (1 - w) * b * b + 2 * w * (1 - w) * r * a * b));
  function render() {
    const r = +rho.value, a = +sA.value, b = +sB.value, ma = +mA.value, mb = +mB.value;
    const { svg, W, H, tip } = frame(P, (w) => Math.min(380, Math.max(260, w * 0.62)));
    const pad = { l: 48, r: 16, t: 22, b: 34 };
    const yMax = Math.ceil(Math.max(a, b) / 5) * 5 + 2;
    const x = scale(0, 100, pad.l, W - pad.r), y = scale(0, yMax, H - pad.b, pad.t);
    const yTicks = []; for (let v = 0; v <= yMax; v += 5) yTicks.push(v);
    axes(svg, x, y, { xTicks: [0, 25, 50, 75, 100], yTicks, xFmt: (v) => v + '%', yFmt: (v) => v + '%', W, H, pad, xLabel: 'peso em A →', yLabel: 'volatilidade da carteira' });
    svg.setAttribute('aria-label', `Volatilidade da carteira conforme o peso em A, para correlação ${f2.format(r)}.`);
    const curve = (rr) => { const pts = []; for (let i = 0; i <= 100; i++) pts.push([x(i), y(vol(i / 100, rr, a, b))]); return pts; };
    el('path', { d: pathD(curve(1)), fill: 'none', class: 'hair', 'stroke-width': 1.2 }, svg);
    el('path', { d: pathD(curve(-1)), fill: 'none', stroke: 'var(--rule-strong)', 'stroke-width': 1.2 }, svg);
    text(svg, x(100) - 4, y(a) - 8, 'ρ = +1', { 'text-anchor': 'end', class: 'lbl' });
    const wz = b / (a + b);
    text(svg, x(wz * 100), y(0) - 6, 'ρ = −1', { 'text-anchor': 'middle', class: 'lbl' });
    el('path', { d: pathD(curve(r)), fill: 'none', class: 's1', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, svg);

    const den = a * a + b * b - 2 * r * a * b;
    let w = den > 1e-9 ? (b * b - r * a * b) / den : 0.5; w = Math.min(1, Math.max(0, w));
    const vmin = vol(w, r, a, b), ret = w * ma + (1 - w) * mb;
    el('circle', { cx: x(w * 100), cy: y(vmin), r: 6, class: 'f1 ring' }, svg);
    const lx = x(w * 100), anchor = w > 0.6 ? 'end' : 'start', dx = w > 0.6 ? -10 : 10;
    text(svg, lx + dx, y(vmin) + 20, 'menor risco', { 'text-anchor': anchor, class: 'lbl-strong' });

    // camada de interação
    const hover = el('g', { opacity: 0 }, svg);
    const vline = el('line', { y1: pad.t, y2: H - pad.b, class: 'hair' }, hover);
    const dot = el('circle', { r: 4.5, class: 'f1 ring' }, hover);
    const hit = el('rect', { x: pad.l, y: pad.t, width: W - pad.l - pad.r, height: H - pad.t - pad.b, fill: 'transparent' }, svg);
    const move = (ev) => {
      const rect = svg.getBoundingClientRect(); const px = Math.min(W - pad.r, Math.max(pad.l, ev.clientX - rect.left));
      const wi = Math.round(x.inv(px)), v = vol(wi / 100, r, a, b), rt = (wi / 100) * ma + (1 - wi / 100) * mb;
      vline.setAttribute('x1', x(wi)); vline.setAttribute('x2', x(wi)); dot.setAttribute('cx', x(wi)); dot.setAttribute('cy', y(v)); hover.setAttribute('opacity', 1);
      tipAt(tip, x(wi), y(v), `${wi}% em A · ${100 - wi}% em B<br>Volatilidade ${pctf(v)} · Retorno ${pctf(rt)}`);
    };
    hit.addEventListener('pointermove', move); hit.addEventListener('pointerdown', move);
    hit.addEventListener('pointerleave', () => { hover.setAttribute('opacity', 0); tip.classList.remove('is-on'); });

    readout(root.querySelector('[data-readout]'), [
      ['Peso em A (menor risco)', pctf(w * 100)],
      ['Volatilidade mínima', pctf(vmin)],
      ['Retorno esperado', pctf(ret)],
      ['Redução vs. só B', (vmin <= b ? '−' : '+') + f1.format(Math.abs(b - vmin)) + ' p.p.'],
    ]);
    const rows = []; for (let i = 0; i <= 100; i += 10) rows.push([i + '%', pctf(vol(i / 100, r, a, b)), pctf((i / 100) * ma + (1 - i / 100) * mb)]);
    table(root.querySelector('[data-table]'), ['Peso em A', 'Volatilidade', 'Retorno esperado'], rows);
  }
  [rho, sA, sB, mA, mB].forEach((i) => i.addEventListener('input', render));
  reset.addEventListener('click', () => { [[rho, 0.19], [sA, 20.2], [sB, 8.5], [mA, 12.3], [mB, 6.2]].forEach(([i, v]) => { i.value = v; i.dispatchEvent(new Event('input')); }); });
  return render;
}

// ---------------------------------------------------------------------------
// 2. Arrasto da volatilidade
// ---------------------------------------------------------------------------
function labArrasto(root) {
  const C = root.querySelector('[data-controls]'), P = root.querySelector('[data-plot]');
  const mu = slider(C, { id: 'mu', label: 'Retorno médio anual', min: 0, max: 15, step: 0.5, value: 10, fmt: (v) => pctf(v, 1) });
  const amp = slider(C, { id: 'amp', label: 'Oscilação (±)', min: 0, max: 50, step: 1, value: 30, fmt: (v) => '± ' + f0.format(v) + ' p.p.', hint: 'Com ±30 p.p.: +40% e −20%, o exemplo de Gibson (2008).' });
  const YEARS = 20;
  function render() {
    const m = +mu.value / 100, a = +amp.value / 100;
    const up = 1 + m + a, dn = Math.max(0.01, 1 + m - a);
    const geo = Math.sqrt(up * dn) - 1;
    const steady = [], wild = [];
    let v1 = 1, v2 = 1;
    for (let t = 0; t <= YEARS; t++) { steady.push(v1); wild.push(v2); v1 *= 1 + m; v2 *= t % 2 === 0 ? up : dn; }
    const { svg, W, H, tip } = frame(P, (w) => Math.min(380, Math.max(260, w * 0.62)));
    const pad = { l: 48, r: 92, t: 22, b: 34 };
    const yMax = Math.max(...steady, ...wild) * 1.08;
    const x = scale(0, YEARS, pad.l, W - pad.r), y = scale(0, yMax, H - pad.b, pad.t);
    const st = yMax > 8 ? 2 : yMax > 4 ? 1 : 0.5; const yT = []; for (let v = 0; v <= yMax; v += st) yT.push(v);
    axes(svg, x, y, { xTicks: [0, 5, 10, 15, 20], yTicks: yT, xFmt: (v) => (v ? v : 'ano 0'), yFmt: (v) => 'R$ ' + f1.format(v), W, H, pad, yLabel: 'valor de R$ 1' });
    svg.setAttribute('aria-label', `Crescimento de R$ 1 em ${YEARS} anos: sem oscilação e com oscilação de ${f0.format(a * 100)} pontos.`);
    el('path', { d: pathD(steady.map((v, t) => [x(t), y(v)])), fill: 'none', class: 's2', 'stroke-width': 2.5 }, svg);
    el('path', { d: pathD(wild.map((v, t) => [x(t), y(v)])), fill: 'none', class: 's1', 'stroke-width': 2, 'stroke-linejoin': 'round' }, svg);
    const endY1 = y(steady[YEARS]), endY2 = y(wild[YEARS]);
    let l1 = endY1, l2 = endY2; if (Math.abs(l1 - l2) < 30) { if (l1 < l2) l2 = l1 + 30; else l1 = l2 + 30; }
    text(svg, W - pad.r + 8, l1 - 2, 'Sem oscilação', { class: 'lbl-strong' }); text(svg, W - pad.r + 8, l1 + 12, 'R$ ' + f2.format(steady[YEARS]));
    text(svg, W - pad.r + 8, l2 - 2, 'Com oscilação', { class: 'lbl-strong' }); text(svg, W - pad.r + 8, l2 + 12, 'R$ ' + f2.format(wild[YEARS]));

    const hover = el('g', { opacity: 0 }, svg);
    const vline = el('line', { y1: pad.t, y2: H - pad.b, class: 'hair' }, hover);
    const d1 = el('circle', { r: 4.5, class: 'f2 ring' }, hover), d2 = el('circle', { r: 4.5, class: 'f1 ring' }, hover);
    const hit = el('rect', { x: pad.l, y: pad.t, width: W - pad.l - pad.r, height: H - pad.t - pad.b, fill: 'transparent' }, svg);
    const move = (ev) => {
      const rect = svg.getBoundingClientRect(); const t = Math.round(x.inv(Math.min(W - pad.r, Math.max(pad.l, ev.clientX - rect.left))));
      vline.setAttribute('x1', x(t)); vline.setAttribute('x2', x(t)); d1.setAttribute('cx', x(t)); d1.setAttribute('cy', y(steady[t])); d2.setAttribute('cx', x(t)); d2.setAttribute('cy', y(wild[t])); hover.setAttribute('opacity', 1);
      tipAt(tip, x(t), Math.min(y(steady[t]), y(wild[t])), `Ano ${t}<br>Sem oscilação R$ ${f2.format(steady[t])} · Com oscilação R$ ${f2.format(wild[t])}`);
    };
    hit.addEventListener('pointermove', move); hit.addEventListener('pointerdown', move);
    hit.addEventListener('pointerleave', () => { hover.setAttribute('opacity', 0); tip.classList.remove('is-on'); });

    readout(root.querySelector('[data-readout]'), [
      ['Retorno médio', pctf(m * 100, 2)],
      ['Retorno composto', pctf(geo * 100, 2)],
      ['Aproximação μ − σ²/2', pctf((m - (a * a) / 2) * 100, 2)],
      ['Perda por ano', f2.format((m - geo) * 100) + ' p.p.'],
    ]);
    const rows = []; for (let t = 0; t <= YEARS; t += 2) rows.push([t, 'R$ ' + f2.format(steady[t]), 'R$ ' + f2.format(wild[t])]);
    table(root.querySelector('[data-table]'), ['Ano', 'Sem oscilação', 'Com oscilação'], rows);
  }
  [mu, amp].forEach((i) => i.addEventListener('input', render));
  return render;
}

// ---------------------------------------------------------------------------
// 3. Teorema Central do Limite (simulação)
// ---------------------------------------------------------------------------
function labTCL(root) {
  const C = root.querySelector('[data-controls]'), P = root.querySelector('[data-plot]');
  const pops = {
    uniforme: { label: 'Uniforme', mu: 5, sd: 10 / Math.sqrt(12), draw: () => Math.random() * 10, pdf: (v) => (v >= 0 && v <= 10 ? 0.1 : 0) },
    exponencial: { label: 'Exponencial', mu: 2, sd: 2, draw: () => -2 * Math.log(1 - Math.random()), pdf: (v) => (v < 0 ? 0 : 0.5 * Math.exp(-v / 2)) },
    bimodal: { label: 'Bimodal', mu: 5, sd: Math.sqrt(0.64 + 6.25), draw: () => (Math.random() < 0.5 ? 2.5 : 7.5) + 0.8 * gauss(), pdf: (v) => 0.5 * (npdf(v, 2.5, 0.8) + npdf(v, 7.5, 0.8)) },
  };
  function gauss() { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); }
  function npdf(v, m, s) { return Math.exp(-0.5 * ((v - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI)); }
  let pop = 'exponencial';
  const seg = segmented(C, 'População', Object.entries(pops).map(([k, p]) => [k, p.label]), pop);
  const nIn = slider(C, { id: 'n', label: 'Tamanho de cada amostra (n)', min: 1, max: 50, step: 1, value: 5, fmt: (v) => 'n = ' + v });
  const btn = document.createElement('button'); btn.className = 'lab-btn'; btn.type = 'button'; btn.textContent = 'Sortear de novo'; C.appendChild(btn);

  const TOTAL = 2000, BINS = 40;
  let means = [], raf = 0;
  function sampleMean(n) { let s = 0; const d = pops[pop].draw; for (let i = 0; i < n; i++) s += d(); return s / n; }
  function restart() {
    cancelAnimationFrame(raf); means = [];
    const n = +nIn.value;
    if (reduce) { for (let i = 0; i < TOTAL; i++) means.push(sampleMean(n)); render(); return; }
    const tick = () => { for (let i = 0; i < 40 && means.length < TOTAL; i++) means.push(sampleMean(n)); render(); if (means.length < TOTAL) raf = requestAnimationFrame(tick); };
    tick();
  }
  function render() {
    const p = pops[pop], n = +nIn.value;
    const { svg, W, H, tip } = frame(P, (w) => Math.min(400, Math.max(280, w * 0.66)));
    const pad = { l: 40, r: 16, t: 96, b: 34 };
    const x = scale(0, 10, pad.l, W - pad.r);
    // população (faixa superior)
    const popH = 40, popY = scale(0, Math.max(...Array.from({ length: 101 }, (_, i) => p.pdf(i / 10))) * 1.05, 14 + popH, 14);
    const popPts = []; for (let i = 0; i <= 200; i++) { const v = i / 20; popPts.push([x(v), popY(p.pdf(v))]); }
    el('path', { d: pathD([[x(0), popY(0)], ...popPts, [x(10), popY(0)]]) + 'Z', fill: 'var(--rule)', stroke: 'var(--ink-3)', 'stroke-width': 1 }, svg);
    text(svg, pad.l, 10, 'população: ' + p.label.toLowerCase(), { class: 'lbl' });
    // histograma das médias
    const bw = 10 / BINS, counts = new Array(BINS).fill(0);
    means.forEach((m) => { if (m >= 0 && m < 10) counts[Math.floor(m / bw)]++; });
    const sdm = p.sd / Math.sqrt(n), peak = 1 / (sdm * Math.sqrt(2 * Math.PI));
    const dens = counts.map((c) => (means.length ? c / (means.length * bw) : 0));
    const yMax = Math.max(peak, ...dens) * 1.1;
    const y = scale(0, yMax, H - pad.b, pad.t);
    axes(svg, x, y, { xTicks: [0, 2, 4, 6, 8, 10], yTicks: [], xFmt: (v) => f0.format(v), yFmt: () => '', W, H, pad, xLabel: 'média da amostra →' });
    text(svg, pad.l, pad.t - 8, `distribuição de ${f0.format(means.length)} médias (simulado)`, { class: 'lbl' });
    const g = el('g', {}, svg);
    counts.forEach((c, i) => {
      if (!c) return;
      const x0 = x(i * bw) + 1, x1 = x((i + 1) * bw) - 1, top = y(dens[i]);
      const r = el('rect', { x: x0, y: top, width: Math.max(1, x1 - x0), height: H - pad.b - top, class: 'f1', opacity: 0.75, rx: 1.5 }, g);
      r.addEventListener('pointerenter', () => tipAt(tip, (x0 + x1) / 2, top, `${f2.format(i * bw)} a ${f2.format((i + 1) * bw)}: ${c} médias`));
      r.addEventListener('pointerleave', () => tip.classList.remove('is-on'));
    });
    const npts = []; for (let i = 0; i <= 300; i++) { const v = i / 30; npts.push([x(v), y(npdf(v, p.mu, sdm))]); }
    el('path', { d: pathD(npts), fill: 'none', class: 's2', 'stroke-width': 2 }, svg);
    const lblX = Math.min(W - pad.r - 4, x(p.mu + sdm * 1.2) + 8);
    text(svg, lblX, y(npdf(p.mu + sdm * 1.2, p.mu, sdm)) - 6, 'normal prevista', { class: 'lbl-strong' });
    svg.setAttribute('aria-label', `Histograma de ${means.length} médias de amostras de tamanho ${n} de uma população ${p.label.toLowerCase()}, com a curva normal prevista.`);

    const mm = means.length ? means.reduce((a, b) => a + b, 0) / means.length : NaN;
    const sd = means.length > 1 ? Math.sqrt(means.reduce((a, b) => a + (b - mm) ** 2, 0) / (means.length - 1)) : NaN;
    readout(root.querySelector('[data-readout]'), [
      ['Média das médias', isNaN(mm) ? '—' : f2.format(mm)],
      ['Média da população', f2.format(p.mu)],
      ['DP das médias (simulado)', isNaN(sd) ? '—' : f2.format(sd)],
      ['σ/√n (teórico)', f2.format(sdm)],
    ]);
    table(root.querySelector('[data-table]'), ['Intervalo', 'Médias', 'Proporção'], counts.map((c, i) => [`${f2.format(i * bw)}–${f2.format((i + 1) * bw)}`, c, means.length ? pctf((100 * c) / means.length) : '—']).filter((r) => r[1] > 0));
  }
  seg.addEventListener('change', (e) => { pop = e.detail; restart(); });
  nIn.addEventListener('change', restart);
  nIn.addEventListener('input', () => { if (reduce) restart(); });
  btn.addEventListener('click', restart);
  return () => { if (!means.length) restart(); else render(); };
}

// ---------------------------------------------------------------------------
// 4. A média não basta
// ---------------------------------------------------------------------------
function labMedia(root) {
  const C = root.querySelector('[data-controls]'), P = root.querySelector('[data-plot]');
  const d = slider(C, { id: 'd', label: 'Separação da Turma B', min: 0, max: 2.8, step: 0.1, value: 2, fmt: (v) => '± ' + f1.format(v), hint: 'Metade da turma se afasta para baixo, metade para cima. A média continua 7,0.' });
  // 15 desvios simétricos (exemplo construído, não são dados reais)
  const base = [-0.6, -0.45, -0.35, -0.25, -0.15, -0.1, -0.05, 0, 0.05, 0.1, 0.15, 0.25, 0.35, 0.45, 0.6];
  const A = [...base.map((z) => 7 + z), ...base.map((z) => 7 - z * 0.8)];
  const stat = (arr) => { const s = [...arr].sort((a, b) => a - b), n = s.length, m = s.reduce((a, b) => a + b, 0) / n; return { m, med: (s[n / 2 - 1] + s[n / 2]) / 2, sd: Math.sqrt(s.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)), min: s[0], max: s[n - 1] }; };
  function render() {
    const dv = +d.value;
    const B = [...base.map((z) => 7 - dv + z * 0.9), ...base.map((z) => 7 + dv - z * 0.9)];
    const { svg, W, H } = frame(P, () => 340);
    const pad = { l: 16, r: 16, t: 20, b: 34 };
    const x = scale(0, 10, pad.l, W - pad.r);
    axes(svg, x, () => 0, { xTicks: [0, 2, 4, 6, 8, 10], yTicks: [], xFmt: (v) => f0.format(v), yFmt: () => '', W, H, pad, xLabel: 'nota →' });
    el('line', { x1: x(7), x2: x(7), y1: pad.t, y2: H - pad.b, class: 'hair' }, svg);
    text(svg, x(7) + 6, pad.t + 4, 'média 7,0', { class: 'lbl-strong' });
    const r = W < 480 ? 3.5 : 4.5, step = 2 * r + 1.5;
    const pxPerUnit = (W - pad.l - pad.r) / 10;
    const binW = Math.max(0.1, Math.ceil(((2 * r + 1) / pxPerUnit) / 0.05) * 0.05);
    const rows = [['Turma A', A, 'f1', 125], ['Turma B', B, 'f3', 245]];
    rows.forEach(([name, arr, fill, cy]) => {
      text(svg, pad.l, cy - 62, name, { class: 'lbl-strong' });
      const bins = {};
      [...arr].sort((a, b) => a - b).forEach((v) => {
        const k = Math.round(v / binW) * binW; const key = k.toFixed(2); bins[key] = (bins[key] || 0) + 1; const i = bins[key] - 1;
        const c = el('circle', { cx: x(k), cy: cy + 22 - i * step, r, class: fill + ' ring' }, svg);
        const t = el('title', {}, c); t.textContent = `${name}: nota ${f2.format(v)}`;
      });
      const s = stat(arr);
      el('line', { x1: x(s.min), x2: x(s.max), y1: cy + 36, y2: cy + 36, stroke: 'var(--ink-3)', 'stroke-width': 1 }, svg);
      [s.min, s.max].forEach((v) => el('line', { x1: x(v), x2: x(v), y1: cy + 32, y2: cy + 40, stroke: 'var(--ink-3)' }, svg));
    });
    svg.setAttribute('aria-label', 'Gráfico de pontos com as notas das turmas A e B, ambas com média 7,0.');
    const sa = stat(A), sb = stat(B);
    readout(root.querySelector('[data-readout]'), [
      ['Média A · B', `${f1.format(sa.m)} · ${f1.format(sb.m)}`],
      ['Mediana A · B', `${f1.format(sa.med)} · ${f1.format(sb.med)}`],
      ['Desvio padrão A · B', `${f2.format(sa.sd)} · ${f2.format(sb.sd)}`],
      ['Amplitude B', `${f1.format(sb.min)} a ${f1.format(sb.max)}`],
    ]);
    table(root.querySelector('[data-table]'), ['Aluno', 'Turma A', 'Turma B'], A.map((v, i) => [i + 1, f2.format(v), f2.format(B[i])]));
  }
  d.addEventListener('input', render);
  return render;
}

// ---------------------------------------------------------------------------
const registry = { diversificacao: labDiversificacao, arrasto: labArrasto, tcl: labTCL, media: labMedia };
document.querySelectorAll('[data-lab]').forEach((root) => {
  const make = registry[root.dataset.lab];
  if (!make) return;
  const render = make(root);
  let visible = false;
  const io = new IntersectionObserver((es) => { if (es[0].isIntersecting && !visible) { visible = true; render(); } }, { rootMargin: '200px' });
  io.observe(root);
  let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => visible && render(), 100); }).observe(root.querySelector('[data-plot]'));
});
