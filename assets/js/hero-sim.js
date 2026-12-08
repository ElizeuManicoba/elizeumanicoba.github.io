// Figura-assinatura da home: simulação de Monte Carlo de patrimônio.
// Premissas declaradas na própria página: R$ 100, 30 anos, retorno esperado 8% a.a., volatilidade 18% a.a.
// Retornos anuais log-normais com média aritmética e desvio padrão iguais às premissas.

const canvas = document.getElementById('sim');
if (canvas) {
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const YEARS = 30, N = 600, SHOWN = 140, V0 = 100, MU = 0.08, SIGMA = 0.18;
  const s2 = Math.log(1 + (SIGMA * SIGMA) / ((1 + MU) * (1 + MU)));
  const s = Math.sqrt(s2), m = Math.log(1 + MU) - s2 / 2;
  const fmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
  const pct = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 });

  let seed = 20261208;
  let paths, stats, raf = 0, startT = 0;

  function rng() { // mulberry32
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function gauss() { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function quantile(sorted, q) { const i = (sorted.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i); return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo); }

  function simulate() {
    paths = [];
    for (let p = 0; p < N; p++) {
      const row = new Float64Array(YEARS + 1); row[0] = V0;
      for (let t = 1; t <= YEARS; t++) row[t] = row[t - 1] * Math.exp(m + s * gauss());
      paths.push(row);
    }
    stats = [];
    for (let t = 0; t <= YEARS; t++) {
      const col = paths.map((r) => r[t]).sort((a, b) => a - b);
      const mean = col.reduce((a, b) => a + b, 0) / N;
      stats.push({ q05: quantile(col, 0.05), q25: quantile(col, 0.25), q50: quantile(col, 0.5), q75: quantile(col, 0.75), q95: quantile(col, 0.95), mean, col });
    }
    const fin = stats[YEARS];
    const below = fin.col.filter((v) => v < fin.mean).length / N;
    const set = (k, v) => { const el = document.querySelector(`[data-stat="${k}"]`); if (el) el.textContent = v; };
    set('mean', 'R$ ' + fmt.format(fin.mean));
    set('median', 'R$ ' + fmt.format(fin.q50));
    set('below', pct.format(below));
  }

  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

  function draw(progress) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const c = { ink: css('--ink'), ink3: css('--ink-3'), grid: css('--grid'), rule: css('--rule-strong'), s1: css('--series-1'), s2: css('--series-2'), band: css('--band'), band2: css('--band-2'), paper: css('--paper-2') };
    const narrow = W < 560;
    const pad = { l: narrow ? 44 : 56, r: narrow ? 64 : 150, t: 14, b: 28 };
    const histW = narrow ? 44 : 90;
    const plotR = W - pad.r;
    const yMax = stats[YEARS].q95 * 1.06;
    const x = (t) => pad.l + (t / YEARS) * (plotR - pad.l);
    const y = (v) => H - pad.b - (v / yMax) * (H - pad.t - pad.b);
    const tNow = progress * YEARS;
    const font = '11px Inter, system-ui, sans-serif';
    ctx.font = font;

    // grade e eixos
    const step = yMax > 2000 ? 1000 : yMax > 1000 ? 500 : 250;
    ctx.strokeStyle = c.grid; ctx.lineWidth = 1; ctx.fillStyle = c.ink3; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let v = 0; v <= yMax; v += step) {
      ctx.beginPath(); ctx.moveTo(pad.l, Math.round(y(v)) + 0.5); ctx.lineTo(plotR, Math.round(y(v)) + 0.5); ctx.stroke();
      ctx.fillText(v === 0 ? 'R$ 0' : fmt.format(v), pad.l - 8, y(v));
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    [0, 10, 20, 30].forEach((t) => ctx.fillText(t === 0 ? 'ano 0' : `${t}`, x(t), H - pad.b + 8));

    ctx.save(); ctx.beginPath(); ctx.rect(pad.l, pad.t - 2, plotR - pad.l + 1, H - pad.t - pad.b + 2); ctx.clip();
    // faixas de percentis (até o tempo atual)
    function interp(tt, key) { const a = Math.floor(tt), b = Math.min(YEARS, a + 1), f = tt - a; return stats[a][key] + (stats[b][key] - stats[a][key]) * f; }
    function band(lo, hi, color) {
      const pts = []; for (let t = 0; t <= Math.floor(tNow); t++) pts.push(t);
      if (tNow % 1 > 0) pts.push(tNow);
      if (pts.length < 2) return;
      ctx.beginPath();
      pts.forEach((tt, i) => { const X = x(tt), Y = y(interp(tt, lo)); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
      for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(x(pts[i]), y(interp(pts[i], hi)));
      ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    }
    band('q05', 'q95', c.band);
    band('q25', 'q75', c.band2);

    // trajetórias individuais
    ctx.lineWidth = 0.7; ctx.strokeStyle = c.ink3; ctx.globalAlpha = 0.16;
    for (let p = 0; p < SHOWN; p++) {
      const r = paths[p]; ctx.beginPath(); ctx.moveTo(x(0), y(r[0]));
      for (let t = 1; t <= YEARS; t++) {
        if (t > tNow) { const f = tNow - (t - 1); if (f > 0) ctx.lineTo(x(t - 1 + f), y(r[t - 1] + (r[t] - r[t - 1]) * f)); break; }
        ctx.lineTo(x(t), y(r[t]));
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // mediana e média
    function line(key, color) {
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineJoin = 'round';
      ctx.moveTo(x(0), y(stats[0][key]));
      for (let t = 1; t <= YEARS; t++) { if (t > tNow) { const tt = tNow; ctx.lineTo(x(tt), y(interp(tt, key))); break; } ctx.lineTo(x(t), y(stats[t][key])); }
      ctx.stroke();
    }
    line('q50', c.s1);
    line('mean', c.s2);
    ctx.restore();

    // histograma dos valores finais (aparece ao final)
    if (progress >= 1) {
      const fin = stats[YEARS].col, bins = 36, bw = yMax / bins, counts = new Array(bins).fill(0);
      fin.forEach((v) => { if (v < yMax) counts[Math.floor(v / bw)]++; });
      const maxC = Math.max(...counts), hx = plotR + 10;
      ctx.fillStyle = c.s1; ctx.globalAlpha = 0.55;
      counts.forEach((n, i) => {
        if (!n) return;
        const y0 = y(i * bw), y1 = y((i + 1) * bw), len = (n / maxC) * histW;
        ctx.fillRect(hx, y1 + 1, Math.max(1, len), Math.max(1, y0 - y1 - 2));
      });
      ctx.globalAlpha = 1;

      // rótulos diretos
      if (!narrow) {
        const lx = hx + histW + 2; // fora do histograma, se couber
        const labels = [
          { v: stats[YEARS].mean, t: 'Média', col: c.s2 },
          { v: stats[YEARS].q50, t: 'Mediana', col: c.s1 },
        ];
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        labels.forEach((L, i) => {
          let yy = y(L.v); if (i === 1 && Math.abs(yy - y(labels[0].v)) < 26) yy = y(labels[0].v) + 26;
          ctx.strokeStyle = L.col; ctx.lineWidth = 1; ctx.setLineDash([2, 3]);
          ctx.beginPath(); ctx.moveTo(plotR, y(L.v)); ctx.lineTo(Math.min(lx - 4, W - 60), yy); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = c.ink; ctx.font = '600 11px Inter, system-ui, sans-serif';
          const tx = Math.min(lx, W - 58);
          ctx.fillText(L.t, tx, yy - 7);
          ctx.font = '500 11px "JetBrains Mono", monospace'; ctx.fillStyle = c.ink3;
          ctx.fillText('R$ ' + fmt.format(L.v), tx, yy + 7);
          ctx.font = font;
        });
      }
      ctx.fillStyle = c.ink3; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(narrow ? 'final' : 'valores finais', hx, H - pad.b + 8);
    }
  }

  function animate(ts) {
    if (!startT) startT = ts;
    const p = Math.min(1, (ts - startT) / 2600);
    const eased = 1 - Math.pow(1 - p, 3);
    draw(eased);
    if (p < 1) raf = requestAnimationFrame(animate);
  }

  function run(animateIt) {
    cancelAnimationFrame(raf); startT = 0;
    simulate();
    if (animateIt && !reduce) raf = requestAnimationFrame(animate); else draw(1);
  }

  let started = false;
  const io = new IntersectionObserver((es) => { if (es[0].isIntersecting && !started) { started = true; run(true); io.disconnect(); } }, { threshold: 0.25 });
  io.observe(canvas);
  simulate(); // preenche as estatísticas mesmo antes da animação

  const replay = document.querySelector('[data-sim-replay]');
  if (replay) replay.addEventListener('click', () => { seed = (Math.random() * 2 ** 31) | 0; started = true; run(true); });
  let rT; window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => started && draw(1), 120); });
  window.addEventListener('themechange', () => requestAnimationFrame(() => started && draw(1)));
}
