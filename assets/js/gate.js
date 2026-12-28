(() => {
  const S = window.__SEAL, form = document.getElementById('gate'), pw = document.getElementById('pw');
  const cs = document.getElementById('cs'), err = form.querySelector('.gate-err'), btn = form.querySelector('button');
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const cottageColors = ['#cfdcb8', '#f0c9cf', '#f5e2a0', '#fbf3e0', '#f0c9cf', '#cfdcb8'];
  const applyFeatureGrid = () => {
    const cottage = document.documentElement.dataset.theme === 'cottage';
    const narrow = matchMedia('(max-width: 760px)').matches;
    cs.querySelectorAll('.cs-grid').forEach(grid => {
      grid.style.setProperty('display', 'grid', 'important');
      grid.style.setProperty('grid-template-columns', narrow ? 'repeat(6, minmax(145px, 1fr))' : 'repeat(6, minmax(0, 1fr))', 'important');
      grid.style.setProperty('gap', '10px', 'important');
      grid.style.setProperty('overflow-x', narrow ? 'auto' : 'visible', 'important');
      grid.querySelectorAll(':scope > div').forEach((card, i) => {
        const heading = card.querySelector('b');
        const description = card.querySelector('span');
        if (cottage) {
          card.style.setProperty('min-width', '0', 'important');
          card.style.setProperty('padding', '12px 10px', 'important');
          card.style.setProperty('border', '2px solid #6a4528', 'important');
          card.style.setProperty('border-radius', '16px 12px 18px 10px', 'important');
          card.style.setProperty('box-shadow', '3px 4px 0 #6a4528', 'important');
          card.style.setProperty('color', '#3a2616', 'important');
          card.style.setProperty('background-color', cottageColors[i % cottageColors.length], 'important');
          if (heading) {
            heading.style.setProperty('color', '#8c2f4b', 'important');
            heading.style.setProperty('font', '700 10px/1.3 var(--mono)', 'important');
            heading.style.setProperty('letter-spacing', '.04em', 'important');
          }
          if (description) {
            description.style.setProperty('color', '#4a3524', 'important');
            description.style.setProperty('font-size', '13px', 'important');
            description.style.setProperty('line-height', '1.4', 'important');
          }
        } else {
          for (const property of ['min-width', 'padding', 'border', 'border-radius', 'box-shadow', 'color', 'background-color']) card.style.removeProperty(property);
          if (heading) for (const property of ['color', 'font', 'letter-spacing']) heading.style.removeProperty(property);
          if (description) for (const property of ['color', 'font-size', 'line-height']) description.style.removeProperty(property);
        }
      });
    });
  };
  new MutationObserver(applyFeatureGrid).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('resize', applyFeatureGrid, { passive: true });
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
      applyFeatureGrid();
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
