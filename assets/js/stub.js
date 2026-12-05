// HIRE pay stub lookup. Before launch there is nothing to read, so the stub says so for any valid wallet.
(function () {
  'use strict';
  const M = window.HIRE, C = M.CONFIG, { $ } = M;
  const ok = s => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s);
  const short = a => a.slice(0, 4) + '…' + a.slice(-4);
  // the stub feeds out of the printer: once when it scrolls into view, again on every lookup
  const prn = $('#prn'), led = $('#prnLed');
  const print = () => {
    if (!prn || M.RM) return;
    prn.classList.remove('printing'); void prn.offsetWidth; prn.classList.add('printing');
    led.classList.add('on'); clearTimeout(print._t); print._t = setTimeout(() => led.classList.remove('on'), 1500);
  };
  if (prn) new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { ob.disconnect(); setTimeout(print, 350); } }, { threshold: .3 }).observe(prn);
  $('#sForm').addEventListener('submit', e => {
    e.preventDefault();
    const w = $('#sWallet').value.trim(), msg = $('#sMsg'), stub = $('#stub');
    if (!ok(w)) { msg.textContent = 'That is not a Solana address.'; msg.style.color = 'var(--red)'; return; }
    msg.style.color = ''; $('#stW').textContent = short(w);
    print();
    if (!C.launched) { msg.textContent = 'Pre-launch: payroll has not paid anyone yet.'; $('#stNote').textContent = 'PAYROLL STARTS AT LAUNCH'; return; }
    msg.textContent = 'Reading…';
  });
})();
