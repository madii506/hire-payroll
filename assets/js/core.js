// HIRE core: config, top bar, the 5-minute payroll clock, reveals, count-ups, toasts, living background.
(function () {
  'use strict';
  const CONFIG = {
    ca: '',            // $HIRE mint, set at launch
    x: '',             // X profile URL, set at launch
    launched: false,   // payroll engine on
    cadenceMs: 300000, // a payroll run every 5 minutes
    minHold: 100000,   // smallest balance that gets paid (0.01% of supply)
    opsCut: 0.10,      // share of creator fees kept for gas + USDC account rent
    ranks: [
      { t: 'Intern', h: 0, x: 1.0 },
      { t: 'Associate', h: 6, x: 1.1 },
      { t: 'Analyst', h: 24, x: 1.25 },
      { t: 'Manager', h: 72, x: 1.5 },
      { t: 'Director', h: 168, x: 1.75 },
      { t: 'VP', h: 336, x: 2.0 },
      { t: 'CEO', h: 720, x: 2.5 },
    ],
  };
  const MARK = '<svg viewBox="200 200 600 600" fill="currentColor" aria-hidden="true"><rect x="300" y="240" width="110" height="520"/><path d="M300 560A200 200 0 0 1 700 560L700 760L590 760L590 560A90 90 0 0 0 410 560Z"/><circle cx="645" cy="296" r="56"/></svg>';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const M = window.HIRE = { CONFIG, MARK, $, $$, esc, pad, RM };

  // ---------- top bar ----------
  const page = document.body.dataset.page || '';
  const LINKS = [['/payroll', 'Payroll', 'payroll'], ['/careers', 'Careers', 'careers'], ['/badge', 'Get hired', 'badge'], ['/stub', 'Pay stub', 'stub'], ['/docs', 'Docs', 'docs']];
  const buy = CONFIG.ca ? `<a class="btn pri sm" href="https://pump.fun/coin/${CONFIG.ca}" target="_blank" rel="noopener">Buy $HIRE</a>` : `<a class="btn pri sm" href="/badge">Get hired</a>`;
  const ring = r => `<svg class="ring" viewBox="0 0 20 20"><circle cx="10" cy="10" r="${r}" fill="none" stroke="#2A3142" stroke-width="2.4"/><circle data-ring cx="10" cy="10" r="${r}" fill="none" stroke="#4C77FF" stroke-width="2.4" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>`;
  if (!document.body.hasAttribute('data-bare')) {
    const top = document.createElement('header'); top.className = 'top';
    top.innerHTML = `<a class="brand" href="/" aria-label="hire home"><span class="chipmark">${MARK.replace('fill="currentColor"', 'fill="#fff"')}</span>hire</a>
      <nav class="links" aria-label="Main">${LINKS.map(([h, t, k]) => `<a href="${h}"${k === page ? ' class="on" aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
      <div class="right"><span class="slot" title="Payroll runs every 5 minutes, on the clock">${ring(7.5)}<span data-slotlabel>${CONFIG.launched ? 'Next run' : 'Next slot'}</span><b data-left>--:--</b></span>${buy}
      <button class="navbtn" type="button" aria-label="Menu" aria-expanded="false"><i></i></button></div>`;
    document.body.prepend(top);
    const sheet = document.createElement('nav'); sheet.className = 'sheet'; sheet.setAttribute('aria-label', 'Menu');
    sheet.innerHTML = `<a href="/">Home</a>${LINKS.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}${buy.replace('btn pri sm', 'btn pri')}`;
    document.body.appendChild(sheet);
    const nb = $('.navbtn', top);
    nb.addEventListener('click', () => { const o = sheet.classList.toggle('open'); nb.setAttribute('aria-expanded', o); });
    sheet.addEventListener('click', e => { if (e.target.closest('a')) sheet.classList.remove('open'); });
  }

  // ---------- the payroll clock: a run every 5 minutes, on :00 :05 :10 … UTC ----------
  const CAD = CONFIG.cadenceMs;
  M.nextSlot = (t = Date.now()) => Math.floor(t / CAD) * CAD + CAD;
  M.utc = t => { const d = new Date(t); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); };
  const slotFns = []; M.onSlot = fn => slotFns.push(fn);
  let lastSlot = M.nextSlot();
  const clock = () => {
    const now = Date.now(), nx = M.nextSlot(now), left = nx - now, k = 1 - left / CAD;
    const txt = pad(Math.floor(left / 60000)) + ':' + pad(Math.floor(left / 1000) % 60);
    $$('[data-left]').forEach(e => { if (e.textContent !== txt) e.textContent = txt; });
    $$('[data-at]').forEach(e => { const v = M.utc(nx) + ' UTC'; if (e.textContent !== v) e.textContent = v; });
    $$('[data-ring]').forEach(e => e.setAttribute('stroke-dashoffset', (100 - k * 100).toFixed(2)));
    if (nx !== lastSlot) { const slot = lastSlot; lastSlot = nx; slotFns.forEach(f => { try { f(slot); } catch (e) {} }); }
  };
  clock(); setInterval(clock, 250);

  // ---------- reveals and count-ups ----------
  const fmtN = (n, d = 0) => (+n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  M.fmtN = fmtN;
  M.usd = n => !isFinite(n) ? '—' : n >= 1e6 ? '$' + fmtN(n / 1e6, 2) + 'M' : n >= 1000 ? '$' + fmtN(n, 0) : n >= 1 ? '$' + fmtN(n, 2) : n > 0 ? '$' + fmtN(n, n < .01 ? 4 : 3) : '$0';
  const countUp = el => {
    const to = +el.dataset.count, d = +(el.dataset.dec || 0), pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    if (RM) { el.textContent = pre + fmtN(to, d) + suf; return; }
    const t0 = performance.now(), dur = 1200;
    const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = pre + fmtN(to * e, d) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; e.target.classList.add('vis'); io.unobserve(e.target);
    if (e.target.dataset.count != null) countUp(e.target);
  }), { rootMargin: '0px 0px -8% 0px' }) : null;
  M.reveal = (root = document) => $$('.rv, [data-count]', root).forEach(el => io ? io.observe(el) : el.classList.add('vis'));
  M.reveal();

  // ---------- toast + copy ----------
  M.toast = msg => {
    let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2200);
  };
  M.copy = async (text, label = 'Copied') => { try { await navigator.clipboard.writeText(text); M.toast(label); } catch (e) { M.toast('Copy failed'); } };
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => M.copy(b.dataset.copy)));

  // contract address slots (rendered only once CONFIG.ca is set)
  $$('[data-ca]').forEach(el => {
    if (!CONFIG.ca) { el.hidden = true; return; }
    el.innerHTML = `<code>${esc(CONFIG.ca)}</code><button type="button">Copy</button>`;
    $('button', el).addEventListener('click', () => M.copy(CONFIG.ca, 'Contract address copied'));
  });

  // FAQ accordions
  $$('.qa button').forEach(b => b.addEventListener('click', () => { const q = b.closest('.qa'); const o = q.classList.toggle('open'); b.setAttribute('aria-expanded', o); }));

  // ---------- living background: payroll pulses running along a grid ----------
  if (!RM && !document.body.hasAttribute('data-nobg')) {
    const cv = document.createElement('canvas'); cv.className = 'bgfx'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
    const g = cv.getContext('2d'), G = 64; let W = 0, H = 0, dpr = 1, pulses = [], last = 0, grid = null;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      grid = document.createElement('canvas'); grid.width = cv.width; grid.height = cv.height; const gg = grid.getContext('2d'); gg.setTransform(dpr, 0, 0, dpr, 0, 0);
      gg.strokeStyle = 'rgba(120,135,170,.055)'; gg.lineWidth = 1; gg.beginPath();
      for (let x = .5; x < W; x += G) { gg.moveTo(x, 0); gg.lineTo(x, H); } for (let y = .5; y < H; y += G) { gg.moveTo(0, y); gg.lineTo(W, y); } gg.stroke();
    };
    size(); addEventListener('resize', size);
    const spawn = () => { const h = Math.random() < .5, dir = Math.random() < .5 ? 1 : -1; pulses.push({ h, dir, p: h ? Math.floor(Math.random() * (H / G)) * G + .5 : Math.floor(Math.random() * (W / G)) * G + .5, s: dir > 0 ? -40 : (h ? W : H) + 40, v: 70 + Math.random() * 110, len: 40 + Math.random() * 70, life: 1 }); };
    const frame = now => {
      requestAnimationFrame(frame);
      if (document.hidden || now - last < 33) return; const dt = Math.min(.1, (now - last) / 1000); last = now;
      g.clearRect(0, 0, W, H); g.drawImage(grid, 0, 0, W, H);
      if (pulses.length < Math.min(16, W / 90) && Math.random() < .08) spawn();
      pulses = pulses.filter(p => p.s > -200 && p.s < (p.h ? W : H) + 200);
      for (const p of pulses) {
        p.s += p.v * dt * p.dir;
        const a = p.s, b = p.s - p.len * p.dir;
        const grad = p.h ? g.createLinearGradient(b, 0, a, 0) : g.createLinearGradient(0, b, 0, a);
        grad.addColorStop(0, 'rgba(76,119,255,0)'); grad.addColorStop(1, 'rgba(76,119,255,.55)');
        g.strokeStyle = grad; g.lineWidth = 1.5; g.beginPath();
        if (p.h) { g.moveTo(b, p.p); g.lineTo(a, p.p); } else { g.moveTo(p.p, b); g.lineTo(p.p, a); } g.stroke();
        g.fillStyle = 'rgba(157,180,255,.9)'; g.fillRect((p.h ? a : p.p) - 1.5, (p.h ? p.p : a) - 1.5, 3, 3);
      }
    };
    requestAnimationFrame(frame);
  }
})();
