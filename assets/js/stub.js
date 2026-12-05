// HIRE pay stub lookup. Before launch there is nothing to read, so the stub says so for any valid wallet.
(function () {
  'use strict';
  const M = window.HIRE, C = M.CONFIG, { $ } = M;
  const ok = s => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s);
  const short = a => a.slice(0, 4) + '…' + a.slice(-4);
  $('#sForm').addEventListener('submit', e => {
    e.preventDefault();
    const w = $('#sWallet').value.trim(), msg = $('#sMsg'), stub = $('#stub');
    if (!ok(w)) { msg.textContent = 'That is not a Solana address.'; msg.style.color = 'var(--red)'; return; }
    msg.style.color = ''; $('#stW').textContent = short(w);
    stub.animate([{ transform: 'translateY(-10px)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (!C.launched) { msg.textContent = 'Pre-launch: payroll has not paid anyone yet.'; $('#stNote').textContent = 'PAYROLL STARTS AT LAUNCH'; return; }
    msg.textContent = 'Reading…';
  });
})();
