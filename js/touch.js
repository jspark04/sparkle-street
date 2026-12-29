// Buttons for small hands. A browser drops a tap when another finger or a palm is on the screen, or when the
// finger wobbles, so presses are recognised here from the raw touches instead.
const down = new Map(); let fired = -1e9;
const near = (b, e, m) => { const r = b.getBoundingClientRect(); return e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m; };
addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse') return; if (e.isPrimary) down.clear(); const b = e.target.closest?.('button'); if (b && !e.target.closest('[data-native]')) down.set(e.pointerId, b);
}, true);
addEventListener('pointercancel', e => down.delete(e.pointerId), true); // the finger was scrolling
addEventListener('pointerup', e => {
  const b = down.get(e.pointerId); down.delete(e.pointerId); if (!b || b.disabled || !b.isConnected || !near(b, e, 26)) return; fired = performance.now(); b.click(); fired = performance.now();
}, true);
addEventListener('click', e => { if (e.isTrusted && performance.now() - fired < 500) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); // the browser's own copy of the same tap
