// HIRE badge maker: an employee ID drawn on a 1200×750 canvas, all in the browser. Download or post it.
(function () {
  'use strict';
  const M = window.HIRE, C = M.CONFIG, { $, $$, esc } = M;
  const cv = $('#badge'), g = cv.getContext('2d');
  const TITLES = ['Senior Bag Holder', 'Head of Not Selling', 'Chart Watcher, night shift', 'Chief Diamond Hands Officer', 'Junior Dip Buyer', 'Director of Patience', 'VP of Holding', 'Associate Floor Defender', 'Payroll Enjoyer'];
  const q = new URLSearchParams(location.search).get('t');
  if (q && !TITLES.includes(q) && q.length < 40) TITLES.unshift(q);
  $('#bTitle').innerHTML = TITLES.map(t => `<option${t === q ? ' selected' : ''}>${esc(t)}</option>`).join('');
  let rank = 0, photo = null;
  $('#bRank').innerHTML = C.ranks.map((r, i) => `<button type="button" data-i="${i}"${i === 0 ? ' class="on"' : ''}>${esc(r.t)}</button>`).join('');
  $$('#bRank button').forEach(b => b.addEventListener('click', () => { rank = +b.dataset.i; $$('#bRank button').forEach(x => x.classList.toggle('on', x === b)); draw(); }));

  const handle = () => { const h = $('#bHandle').value.trim().replace(/^@+/, '').replace(/[^A-Za-z0-9_]/g, '').slice(0, 15); return h; };
  const hash = s => { let x = 2166136261; for (const c of s) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; } return x; };
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const today = (() => { const d = new Date(); return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`; })();
  const mark = (x, y, s, col) => {
    g.save(); g.translate(x, y); g.scale(s / 600, s / 600); g.translate(-200, -200); g.fillStyle = col;
    g.fillRect(300, 240, 110, 520);
    g.beginPath(); g.moveTo(300, 560); g.arc(500, 560, 200, Math.PI, 0); g.lineTo(700, 760); g.lineTo(590, 760); g.lineTo(590, 560); g.arc(500, 560, 90, 0, Math.PI, true); g.closePath(); g.fill();
    g.beginPath(); g.arc(645, 296, 56, 0, Math.PI * 2); g.fill(); g.restore();
  };
  const fit = (text, font, max) => { let size = parseInt(font.match(/(\d+)px/)[1], 10); g.font = font; while (g.measureText(text).width > max && size > 14) { size -= 2; g.font = font.replace(/\d+px/, size + 'px'); } };

  function draw() {
    const h = handle(), name = $('#bName').value.trim() || (h ? '@' + h : 'Your name'), title = $('#bTitle').value, r = C.ranks[rank];
    const id = String(hash(h || 'you') % 100000).padStart(5, '0');
    g.clearRect(0, 0, 1200, 750);
    // card
    g.save(); rr(0, 0, 1200, 750, 44); g.clip();
    g.fillStyle = '#F5F6F9'; g.fillRect(0, 0, 1200, 750);
    // band
    g.fillStyle = '#2A5BFF'; g.fillRect(0, 0, 1200, 190);
    g.fillStyle = '#1F45C9'; rr(540, 34, 120, 24, 12); g.fill();
    mark(66, 52, 96, '#FFFFFF');
    g.fillStyle = '#fff'; g.font = '700 66px Inter, sans-serif'; g.textBaseline = 'alphabetic'; g.fillText('hire', 170, 124);
    g.textAlign = 'right'; g.font = '600 22px Plex, ui-monospace, monospace'; g.fillStyle = 'rgba(255,255,255,.82)'; g.fillText('EMPLOYEE ID', 1130, 98);
    g.font = '600 34px Plex, ui-monospace, monospace'; g.fillStyle = '#fff'; g.fillText('No. ' + id, 1130, 140); g.textAlign = 'left';
    // photo
    g.save(); rr(70, 250, 300, 300, 30); g.clip();
    if (photo) { const s = Math.max(300 / photo.width, 300 / photo.height), w = photo.width * s, hh = photo.height * s; g.drawImage(photo, 70 + (300 - w) / 2, 250 + (300 - hh) / 2, w, hh); }
    else { g.fillStyle = '#E3E7EF'; g.fillRect(70, 250, 300, 300); g.fillStyle = '#2A5BFF'; g.font = '700 150px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((h || name.replace(/^@/, '') || 'Y')[0].toUpperCase(), 220, 410); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
    g.restore();
    // text
    g.fillStyle = '#0B0D12'; fit(name, '700 66px Inter, sans-serif', 700); g.fillText(name, 420, 312);
    g.fillStyle = '#5C6578'; g.font = '600 30px Plex, ui-monospace, monospace'; g.fillText(h ? '@' + h : '@yourname', 420, 360);
    g.fillStyle = '#2A3142'; fit(title, '650 38px Inter, sans-serif', 700); g.fillText(title, 420, 430);
    const meta = [['RANK', r.t], ['PAID IN', 'USDC'], ['EVERY', '5 MIN'], ['HIRED', today]];
    let mx = 420; meta.forEach(([k, v]) => { g.fillStyle = '#8A93A6'; g.font = '600 18px Plex, ui-monospace, monospace'; g.fillText(k, mx, 494); g.fillStyle = '#0B0D12'; g.font = '650 27px Inter, sans-serif'; g.fillText(v, mx, 530); mx += Math.max(130, g.measureText(v).width + 44); });
    // barcode
    let x = 70, s = hash((h || 'you') + id); g.fillStyle = '#0B0D12';
    while (x < 560) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; const w = 2 + (s % 4); g.fillRect(x, 615, w, 74); x += w + 3 + ((s >> 5) % 4); }
    // stamp
    g.save(); g.translate(990, 625); g.rotate(-0.17); g.strokeStyle = '#E0383E'; g.fillStyle = '#E0383E'; g.globalAlpha = .92;
    g.lineWidth = 7; rr(-150, -52, 300, 104, 12); g.stroke(); g.lineWidth = 3; rr(-136, -38, 272, 76, 6); g.stroke();
    g.font = '900 64px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HIRED', 0, 4); g.restore();
    g.restore();
    // post link
    $('#bPost').href = 'https://x.com/intent/post?text=' + encodeURIComponent(`I got hired.\n\n${title}, ${r.t} rank at $HIRE. Paid in USDC every 5 minutes.`);
  }

  ['#bHandle', '#bName', '#bTitle'].forEach(s => $(s).addEventListener('input', draw));
  $('#bPhoto').addEventListener('change', e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const img = new Image(); img.onload = () => { photo = img; $('#bNoPhoto').hidden = false; $('#bPhotoName').textContent = f.name.slice(0, 28); draw(); }; img.src = URL.createObjectURL(f);
  });
  $('#bNoPhoto').addEventListener('click', () => { photo = null; $('#bPhoto').value = ''; $('#bNoPhoto').hidden = true; $('#bPhotoName').textContent = 'initials if empty'; draw(); });
  $('#bDl').addEventListener('click', () => cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `hire-badge-${handle() || 'you'}.png`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); M.toast('Badge saved'); }, 'image/png'));
  Promise.race([Promise.all([document.fonts.load('700 66px Inter'), document.fonts.load('600 30px Plex')]), new Promise(r => setTimeout(r, 1500))]).then(draw, draw);
})();
