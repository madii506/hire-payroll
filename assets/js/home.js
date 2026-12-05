// HIRE home: marquee, the 4-step job loop, the payroll pipeline, the career ladder, the pay calculator,
// the employee badge teaser and the pre-launch ledger.
(function () {
  'use strict';
  const M = window.HIRE, C = M.CONFIG, { $, $$, esc, RM } = M;
  const MARKW = M.MARK.replace('fill="currentColor"', 'fill="#fff"');

  // hero clock label
  if (C.launched) { $('#cwLabel').textContent = 'Next payroll run'; $('#cwState').hidden = true; }

  // ---------- open positions marquee ----------
  const JOBS = ['Senior Bag Holder', 'Head of Not Selling', 'Chart Watcher, night shift', 'Chief Diamond Hands Officer', 'Intern, paid in USDC', 'VP of Holding', 'Associate Floor Defender', 'Director of Patience', 'Payroll Enjoyer', 'Junior Dip Buyer'];
  const items = JOBS.map(j => `<span><b>${esc(j)}</b><em>Hiring</em></span>`).join('');
  $('#marq').innerHTML = items + items;

  // ---------- 01: the job, step by step ----------
  const steps = $$('#steps .step'), bar = $('#trackBar');
  let si = 0;
  const showStep = () => {
    steps.forEach((s, i) => s.classList.toggle('on', i === si));
    if (bar) { bar.style.transition = si === 0 ? 'none' : 'width .6s cubic-bezier(.2,.8,.2,1)'; bar.style.width = ((si + 1) / steps.length * 100) + '%'; }
    si = (si + 1) % steps.length;
  };
  if (steps.length) { showStep(); if (!RM) setInterval(showStep, 2300); }

  // ---------- 02: the payroll pipeline ----------
  const flow = $('#flow'), svg = $('#paths');
  $('#payNode').innerHTML = MARKW;
  const NS = 'http://www.w3.org/2000/svg';
  let paths = {}, dots = [], burstAt = 0, flowOn = false;
  const center = n => { const r = $(`[data-n="${n}"] .nb`, flow).getBoundingClientRect(), f = flow.getBoundingClientRect(); return [r.left + r.width / 2 - f.left, r.top + r.height / 2 - f.top, r.width / 2]; };
  function layout() {
    const f = flow.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${f.width} ${f.height}`); svg.innerHTML = '';
    const pay = center('pay'), mk = (id, a, b) => {
      const p = document.createElementNS(NS, 'path'), sx = a[0] + a[2] * (b[0] > a[0] ? 1 : -1), ex = b[0] - b[2] * (b[0] > a[0] ? 1 : -1), mx = (sx + ex) / 2;
      p.setAttribute('d', `M${sx} ${a[1]} C${mx} ${a[1]} ${mx} ${b[1]} ${ex} ${b[1]}`);
      p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#2A3142'); p.setAttribute('stroke-width', '2'); p.setAttribute('stroke-dasharray', '4 6');
      svg.appendChild(p); paths[id] = { el: p, len: p.getTotalLength() };
    };
    mk('buy', center('buy'), pay); mk('sell', center('sell'), pay);
    mk('w1', pay, center('w1')); mk('w2', pay, center('w2')); mk('w3', pay, center('w3'));
    dots.forEach(d => d.el.remove()); dots = [];
  }
  const dot = (path, r, fill, dur, delay) => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', r); c.setAttribute('fill', fill); c.setAttribute('opacity', 0); svg.appendChild(c); dots.push({ el: c, path, dur, t0: performance.now() + delay }); };
  const rcpt = $$('#rcpt .ln');
  function burst() {
    burstAt = performance.now();
    $('[data-n="pay"]', flow).classList.add('hot'); setTimeout(() => $('[data-n="pay"]', flow).classList.remove('hot'), 700);
    [['w1', 4], ['w2', 5.5], ['w3', 8]].forEach(([w, r], i) => { for (let k = 0; k < 3; k++) dot(w, r, '#5FDB97', 1100, i * 90 + k * 160); });
    setTimeout(() => ['w1', 'w2', 'w3'].forEach(w => { const n = $(`[data-n="${w}"]`, flow); n.classList.add('hot'); setTimeout(() => n.classList.remove('hot'), 600); }), 1000);
    rcpt.forEach(l => l.classList.remove('vis'));
    rcpt.forEach((l, i) => setTimeout(() => l.classList.add('vis'), 250 + i * 330));
  }
  let lastFee = 0;
  function flowLoop(now) {
    requestAnimationFrame(flowLoop);
    if (!flowOn || document.hidden) return;
    if (now - lastFee > 420) { lastFee = now; dot(Math.random() < .5 ? 'buy' : 'sell', 3.2, '#9DB4FF', 1300, 0); }
    if (now - burstAt > 4200) burst();
    for (let i = dots.length - 1; i >= 0; i--) {
      const d = dots[i], p = paths[d.path], k = (now - d.t0) / d.dur;
      if (!p) continue;
      if (k < 0) continue;
      if (k >= 1) { d.el.remove(); dots.splice(i, 1); continue; }
      const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, pt = p.el.getPointAtLength(e * p.len);
      d.el.setAttribute('cx', pt.x); d.el.setAttribute('cy', pt.y); d.el.setAttribute('opacity', Math.min(1, k * 6, (1 - k) * 6));
    }
  }
  if (flow) {
    layout(); addEventListener('resize', () => { clearTimeout(layout._t); layout._t = setTimeout(layout, 120); });
    new IntersectionObserver(es => { flowOn = es[0].isIntersecting; }, { threshold: .15 }).observe(flow);
    if (RM) rcpt.forEach(l => l.classList.add('vis')); else requestAnimationFrame(flowLoop);
  }

  // ---------- 03: career ladder ----------
  const hrs = h => h === 0 ? 'from day one' : h < 24 ? `after ${h} hours` : `after ${h / 24} day${h === 24 ? '' : 's'}`;
  const WHO = '<svg viewBox="0 0 30 30"><circle cx="15" cy="9" r="5" fill="#4C77FF"/><path d="M6 27c0-6 4-10 9-10s9 4 9 10" fill="#4C77FF"/><path d="M15 17l-1.6 4 1.6 5 1.6-5z" fill="#fff"/></svg>';
  const lad = $('#ladderRow');
  if (lad) {
    lad.innerHTML = C.ranks.map((r, i) => `<div class="rung rv" style="--k:${i};--w:${(r.x / 2.5 * 100).toFixed(0)}%;--d:${i}"><div class="who">${WHO}</div><div class="x">${Number.isInteger(r.x) ? r.x.toFixed(1) : String(+r.x.toFixed(2))}<small>×</small></div><b>${esc(r.t)}</b><span>${hrs(r.h)}</span><div class="bar"><i></i></div></div>`).join('');
    M.reveal(lad);
    const rungs = $$('.rung', lad); let ri = 0;
    if (!RM) setInterval(() => { rungs.forEach((r, i) => r.classList.toggle('on', i === ri)); ri = (ri + 1) % rungs.length; }, 1100);
  }

  // ---------- 04: pay calculator ----------
  const sel = $('#cRank');
  if (sel) {
    sel.innerHTML = C.ranks.map((r, i) => `<option value="${i}"${i === 2 ? ' selected' : ''}>${esc(r.t)} · ${r.x}×</option>`).join('');
    const vol = s => Math.pow(10, 4 + s / 100 * (Math.log10(5e7) - 4));
    const hold = s => Math.pow(10, -2 + s / 100 * (Math.log10(5) + 2));
    const calc = () => {
      const v = vol(+$('#cVol').value), fee = +$('#cFee').value / 100, h = hold(+$('#cHold').value), r = C.ranks[+sel.value];
      $('#oVol').textContent = M.usd(v); $('#oFee').textContent = fee.toFixed(2) + '%'; $('#oHold').textContent = (h < .1 ? h.toFixed(3) : h.toFixed(2)) + '%';
      const day = v * fee / 100 * (1 - C.opsCut), run = day / 288, share = (h / 100 * r.x) / (0.7 * 1.25), mine = day * share;
      $('#oDay').innerHTML = M.usd(mine).replace('$', '$') + '<small>USDC</small>';
      $('#oRun').textContent = M.usd(mine / 288); $('#oWeek').textContent = M.usd(mine * 7); $('#oMonth').textContent = M.usd(mine * 30);
      $('#oPool').textContent = M.usd(run) + ' USDC'; $('#oWeight').textContent = `${r.x}× on ${(h < .1 ? h.toFixed(3) : h.toFixed(2))}%`;
    };
    const fillR = () => $$('.calc .range').forEach(r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'));
    ['#cVol', '#cFee', '#cHold', '#cRank'].forEach(s => $(s).addEventListener('input', () => { fillR(); calc(); })); fillR(); calc();
  }

  // ---------- 05: the badge teaser ----------
  const idc = $('#idc');
  if (idc) {
    $('#idcMark').innerHTML = MARKW;
    const bc = $('#idcBc'), bars = seed => { let x = seed, out = ''; for (let i = 0; i < 34; i++) { x = (x * 1103515245 + 12345) & 0x7fffffff; out += `<i style="width:${1 + (x % 3)}px;margin-right:${1 + ((x >> 3) % 3)}px"></i>`; } bc.innerHTML = out; };
    const PEOPLE = [['@you', 'Senior Bag Holder', 'Intern'], ['@anon', 'Head of Not Selling', 'Manager'], ['@degen', 'Chief Diamond Hands Officer', 'VP'], ['@ser', 'Chart Watcher, night shift', 'Analyst']];
    let pi = 0;
    const st = $('#idcSt'), nm = $('#idcNm');
    const show = () => {
      const [h, t, r] = PEOPLE[pi % PEOPLE.length]; pi++;
      st.classList.remove('on'); $('#idcTi').textContent = t; $('#idcRk').textContent = r; $('#idcPh').textContent = h[1].toUpperCase();
      bars(h.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
      if (RM) { nm.textContent = h; st.classList.add('on'); return; }
      let k = 1; nm.textContent = '@';
      const ty = setInterval(() => { k++; nm.textContent = h.slice(0, k); if (k >= h.length) { clearInterval(ty); setTimeout(() => st.classList.add('on'), 250); } }, 90);
    };
    show(); if (!RM) setInterval(show, 3600);
    if (!RM && matchMedia('(pointer: fine)').matches) {
      idc.addEventListener('pointermove', e => { const r = idc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; idc.style.setProperty('--ry', (x * 18) + 'deg'); idc.style.setProperty('--rx', (-y * 14) + 'deg'); });
      idc.addEventListener('pointerleave', () => { idc.style.removeProperty('--ry'); idc.style.removeProperty('--rx'); });
    }
  }
  const pl = $('#postLine');
  if (pl) pl.href = 'https://x.com/intent/post?text=' + encodeURIComponent('Crypto is cooked. I got hired.\n\n$HIRE pays its holders in USDC every 5 minutes.');

  // ---------- 06: the payroll board. Real 5-minute slots on split-flap tiles; before launch every slot passes with no run ----------
  const brd = $('#brd');
  if (brd && !C.launched) {
    const CAD = C.cadenceMs, narrow = () => innerWidth < 560, padR = (s, n) => (s + ' '.repeat(n)).slice(0, n);
    brd.innerHTML = '<div class="br hd"><span>UTC</span><span class="sl">SLOT</span><span>STATUS</span></div>' + '<div class="br"><span class="f tm"></span><span class="f sl"></span><span class="f st"></span></div>'.repeat(6);
    const rows = $$('.br:not(.hd)', brd);
    const setF = (el, str, flip) => {
      const tiles = el.children;
      if (tiles.length !== str.length) { el.innerHTML = [...str].map(c => { const v = c === ' ' ? '' : esc(c); return `<i data-v="${v}">${v}</i>`; }).join(''); return; }
      [...str].forEach((c, j) => {
        const t = tiles[j], v = c === ' ' ? '' : c;
        if (t.dataset.v === v) return; t.dataset.v = v;
        if (!flip || RM) { t.textContent = v; return; }
        t.classList.remove('fl'); void t.offsetWidth; t.style.animationDelay = (j * 22) + 'ms'; t.classList.add('fl'); t.addEventListener('animationend', () => t.classList.remove('fl'), { once: true });
        setTimeout(() => { if (t.dataset.v === v) t.textContent = v; }, j * 22 + 160);
      });
    };
    let mode = '';
    const render = flip => {
      const now = Date.now(), nx = M.nextSlot(now), n = narrow(), left = Math.max(0, nx - now);
      const cd = M.pad(Math.floor(left / 60000)) + ':' + M.pad(Math.floor(left / 1000) % 60);
      if (mode !== (n ? 'n' : 'w')) { mode = n ? 'n' : 'w'; $$('.f', brd).forEach(f => { f.innerHTML = ''; }); flip = false; }
      rows.forEach((r, i) => {
        const t = nx + (i - 2) * CAD, d = new Date(t), kind = i < 2 ? 'past' : i === 2 ? 'next' : 'fut';
        r.className = 'br ' + kind;
        const idx = Math.floor((d.getUTCHours() * 60 + d.getUTCMinutes()) / 5) + 1;
        const st = kind === 'past' ? (n ? 'NO RUN' : 'NO RUN · PRE-LAUNCH') : kind === 'next' ? (n ? 'IN ' + cd : 'NEXT · IN ' + cd) : 'SCHEDULED';
        setF($('.tm', r), M.utc(t), flip);
        setF($('.sl', r), String(idx).padStart(3, '0') + '/288', flip);
        setF($('.st', r), padR(st, n ? 9 : 19), flip);
      });
    };
    // boot: blank tiles first, they flip in when the board scrolls into view
    rows.forEach(r => { $('.tm', r).innerHTML = '<i></i>'.repeat(5); $('.sl', r).innerHTML = '<i></i>'.repeat(7); $('.st', r).innerHTML = '<i></i>'.repeat(narrow() ? 9 : 19); });
    mode = narrow() ? 'n' : 'w';
    let on = false, booted = false;
    new IntersectionObserver(es => { on = es[0].isIntersecting; if (on && !booted) { booted = true; render(true); } }, { threshold: .2 }).observe(brd);
    setInterval(() => { if (booted && on && !document.hidden) render(true); }, 1000);
    addEventListener('resize', () => { if (booted) render(false); });
  }

  // ---------- end: the punch clock. Clock in stamps your real time on your own time card ----------
  const punch = $('#punch');
  if (punch) {
    const KEY = 'hire:tc', load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }, save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
    let st = load();
    if (!st || !Array.isArray(st.p) || !/^\d{5}$/.test(st.no || '')) st = { no: String(10000 + Math.floor(Math.random() * 90000)), p: [] };
    const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'], MON3 = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const hm = ts => { const d = new Date(ts); return M.pad(d.getHours()) + ':' + M.pad(d.getMinutes()); };
    const dk = ts => { const d = new Date(ts); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    const open = () => { const l = st.p[st.p.length - 1]; return l && l[1] == null ? l : null; };
    const btn = $('#clockBtn'), card = $('#tcard'), pc = $('.pc', punch), stamp = $('#tcSt'), shift = $('#shift'), shiftT = $('#shiftT'), rowsEl = $('#tcRows');
    $('#tcMark').innerHTML = MARKW; $('#tcNo').textContent = 'No. ' + st.no;
    const drawCard = pr => {
      const now = new Date(), wd = (now.getDay() + 6) % 7;
      let h = '<div class="tc-r hd"><span>DAY</span><span>IN</span><span>OUT</span></div>';
      for (let i = 0; i < 7; i++) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - wd + i), k = dk(d), today = i === wd;
        const ps = st.p.filter(p => dk(p[0]) === k), l = ps[ps.length - 1];
        const a = l ? hm(l[0]) : '', b = l && l[1] ? hm(l[1]) : '';
        h += `<div class="tc-r${today ? ' today' : ''}"><span>${DAYS[d.getDay()]} ${M.pad(d.getDate())}</span><span class="in">${today && pr === 'in' ? `<i class="pr">${a}</i>` : a}</span><span class="out">${today && pr === 'out' ? `<i class="pr">${b}</i>` : b}</span></div>`;
      }
      rowsEl.innerHTML = h;
    };
    const sync = () => { const o = open(); btn.textContent = o ? 'Clock out' : 'Clock in'; shift.hidden = !o; tick(); };
    // the machine: an analog face and a readout, both on your local time
    const tk = $('#pcTicks'); tk.innerHTML = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, r0 = i % 3 ? 46 : 41; return `<line x1="${(60 + Math.sin(a) * r0).toFixed(1)}" y1="${(60 - Math.cos(a) * r0).toFixed(1)}" x2="${(60 + Math.sin(a) * 52).toFixed(1)}" y2="${(60 - Math.cos(a) * 52).toFixed(1)}" stroke="#0B0D12" stroke-width="${i % 3 ? 2 : 4}"/>`; }).join('');
    const hand = (el, deg) => el.setAttribute('transform', `rotate(${deg.toFixed(2)} 60 60)`);
    const tick = () => {
      const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = d.getHours() % 12 + m / 60;
      hand($('#pcH'), h * 30); hand($('#pcM'), m * 6); hand($('#pcS'), s * 6);
      $('#pcTime').textContent = M.pad(d.getHours()) + ':' + M.pad(d.getMinutes()) + ':' + M.pad(s);
      $('#pcDate').textContent = `${DAYS[d.getDay()]} ${M.pad(d.getDate())} ${MON3[d.getMonth()]}`;
      const o = open(); if (o) { const e = Math.max(0, Math.floor((Date.now() - o[0]) / 1000)); shiftT.textContent = M.pad(Math.floor(e / 3600)) + ':' + M.pad(Math.floor(e / 60) % 60) + ':' + M.pad(e % 60); }
    };
    setInterval(tick, 1000);
    drawCard(); sync();
    if (st.p.length) { stamp.style.transition = 'none'; stamp.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => { stamp.style.transition = ''; })); }
    let busy = false;
    btn.addEventListener('click', () => {
      if (busy) return; busy = true;
      const o = open(), first = st.p.length === 0, now = Date.now();
      if (o) o[1] = now; else st.p.push([now, null]);
      st.p = st.p.slice(-60); save(st);
      const kind = o ? 'out' : 'in', done = () => { drawCard(kind); sync(); busy = false; };
      if (RM) { done(); if (first) stamp.classList.add('on'); return; }
      card.animate([{ transform: 'rotate(-2.5deg)' }, { transform: 'translateY(48px) rotate(0deg)', offset: .42 }, { transform: 'translateY(48px) rotate(0deg)', offset: .56 }, { transform: 'rotate(-2.5deg)' }], { duration: 980, easing: 'cubic-bezier(.2,.8,.2,1)' });
      setTimeout(() => pc.animate([{ transform: 'none' }, { transform: 'translateY(5px)' }, { transform: 'translateY(-2px)' }, { transform: 'none' }], { duration: 280, easing: 'ease-out' }), 390);
      setTimeout(done, 600);
      if (first) setTimeout(() => { stamp.classList.add('on'); setTimeout(() => card.animate([{ transform: 'rotate(-2.5deg)' }, { transform: 'translateY(4px) rotate(-2.5deg)' }, { transform: 'rotate(-2.5deg)' }], { duration: 200, easing: 'ease-out' }), 240); }, 1050);
    });
  }
})();
