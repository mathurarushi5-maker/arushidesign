(() => {
  const S = window.__SEAL, form = document.getElementById('gate'), pw = document.getElementById('pw');
  const cs = document.getElementById('cs'), err = form.querySelector('.gate-err'), btn = form.querySelector('button');
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function unlock(pass) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: bytes(S.salt), iterations: S.iter, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(S.iv) }, key, bytes(S.ct)));
  }
  async function go(pass) {
    btn.disabled = true; btn.textContent = 'Unlocking…';
    try {
      cs.innerHTML = await unlock(pass);
      cs.hidden = false; form.hidden = true;
      const steps = cs.querySelector('.st-steps');
      if (steps && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        steps.classList.add('anim');
        new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { steps.classList.add('go'); o.disconnect(); } }, { threshold: .4 }).observe(steps);
      }
      sessionStorage.setItem('adobe-pw', pass);
    } catch (_) {
      err.hidden = false; sessionStorage.removeItem('adobe-pw'); pw.select();
    }
    btn.disabled = false; btn.textContent = 'Unlock';
  }
  form.addEventListener('submit', ev => { ev.preventDefault(); err.hidden = true; go(pw.value); });
  const saved = sessionStorage.getItem('adobe-pw');
  if (saved) go(saved);
})();
