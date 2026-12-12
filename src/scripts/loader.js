// The first-load mark. CSS draws the gold horizon at first paint; this module
// gathers grains of stone into the arch above it while the world loads,
// lowest first, so the sun builds up from the horizon to its crown at the
// pace of the download. A pointer or a finger scatters the grains and they
// settle back. motion.js then sets the logo solid and flies it to the header.

const MIN_GATHER = 1400; // ms: never formed so fast that it reads as a flash
const SETTLE = 450; // ms for the last grains to come to rest once all are called
const IVORY = '243,239,228';
const GOLD = '198,169,108';

export function grains(loader) {
  const canvas = loader.querySelector('.loader__ground');
  const svg = loader.querySelector('.loader__logo svg');
  const arch = svg.querySelector('path'); // the brand file's first shape
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const small = innerWidth < 700;
  const size = small ? 1.2 : 1.4;
  const reach = small ? 70 : 110; // the pointer's radius of disturbance
  let W = 0, H = 0;
  const fit = () => {
    W = innerWidth;
    H = innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  fit();
  addEventListener('resize', fit);

  const rand = (a, b) => a + Math.random() * (b - a);
  // Targets lie along the arch's outline in the logo's own units, mapped to
  // the screen every frame, so a resize needs nothing but the canvas.
  const len = arch.getTotalLength();
  const count = small ? 520 : 820;
  const targets = Array.from({ length: count }, (_, i) => arch.getPointAtLength((i / count) * len))
    .sort((a, b) => b.y - a.y);
  const all = targets.map((t, i) => ({
    tx: t.x, ty: t.y,
    x: rand(0, W), y: rand(H * 0.3, H), vx: 0, vy: 0,
    at: i / count + rand(-0.03, 0.03), // the progress that calls it in
    gold: Math.random() < 0.16,
  }));
  // and dust that never settles
  for (let i = 0; i < (small ? 140 : 260); i++) {
    all.push({ x: rand(0, W), y: rand(0, H), vx: 0, vy: 0, at: Infinity, gold: Math.random() < 0.5, dust: true });
  }

  const ptr = { x: -1e4, y: -1e4 };
  const point = (e) => { ptr.x = e.clientX; ptr.y = e.clientY; };
  const away = () => { ptr.x = ptr.y = -1e4; };
  loader.addEventListener('pointermove', point);
  loader.addEventListener('pointerdown', point);
  loader.addEventListener('pointerup', (e) => e.pointerType === 'touch' && away());
  loader.addEventListener('pointerleave', away);

  let loaded = 0, ready = false, shown = 0, calledAll = 0, fade = 1, fading = 0;
  let formedResolve;
  const formed = new Promise((r) => { formedResolve = r; });
  const t0 = performance.now();
  let last = t0;

  const frame = (now) => {
    const steps = Math.min(3, Math.max(1, Math.round((now - last) / 16.7)));
    last = now;
    // Real progress, with a slow creep while the download reports nothing,
    // and never ahead of the minimum gather time.
    const goal = ready ? 1 : Math.max(loaded * 0.94, Math.min(0.45, (now - t0) / 9000));
    shown += (Math.min(goal, (now - t0) / MIN_GATHER) - shown) * 0.12 * steps;
    if (ready && shown > 0.98) shown = 1;
    if (shown === 1 && !calledAll) calledAll = now;
    if (calledAll && now - calledAll > SETTLE) formedResolve();

    const m = svg.getScreenCTM();
    const r2 = reach * reach;
    for (const g of all) {
      const called = g.at <= shown;
      for (let s = 0; s < steps; s++) {
        if (called) {
          g.vx = (g.vx + (m.a * g.tx + m.c * g.ty + m.e - g.x) * 0.03) * 0.84;
          g.vy = (g.vy + (m.b * g.tx + m.d * g.ty + m.f - g.y) * 0.03) * 0.84;
        } else {
          // drifting: a slow rise, like dust in warm air, with a little wander
          g.vx = (g.vx + rand(-0.03, 0.03)) * 0.97;
          g.vy = (g.vy + rand(-0.032, 0.026)) * 0.97;
        }
        const dx = g.x - ptr.x, dy = g.y - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < r2 && d2 > 1) {
          const d = Math.sqrt(d2), f = ((1 - d / reach) * 1.6) / d;
          g.vx += dx * f;
          g.vy += dy * f;
        }
        g.x += g.vx;
        g.y += g.vy;
      }
      if (!called) {
        if (g.x < -8) g.x = W + 8; else if (g.x > W + 8) g.x = -8;
        if (g.y < -8) g.y = H + 8; else if (g.y > H + 8) g.y = -8;
      }
    }

    if (fading) fade = Math.max(0, 1 - (now - fading) / 450);
    ctx.clearRect(0, 0, W, H);
    // four fills a frame, not one per grain: settled grains bright, the rest dim
    for (const [gold, bright] of [[false, true], [false, false], [true, true], [true, false]]) {
      ctx.fillStyle = `rgba(${gold ? GOLD : IVORY},${(bright ? 0.95 : 0.4) * fade})`;
      for (const g of all) {
        if (g.gold === gold && (g.at <= shown) === bright) ctx.fillRect(g.x, g.y, size, size);
      }
    }
    if (fade > 0) requestAnimationFrame(frame);
    else removeEventListener('resize', fit);
  };
  requestAnimationFrame(frame);

  return {
    formed,
    set progress(p) { loaded = p; },
    ready() { ready = true; },
    // the grains give way to the solid mark
    dissolve() { fading = performance.now(); },
  };
}
