// petal page transition: one continuous gust of petals sweeps from the top-right to the bottom-left.
// Progress is driven by wall-clock time and a seeded field, so the next page picks the same sweep up mid-air.
(function () {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const COLS = ["#f7d9de", "#f2a7b8", "#f0c9cf", "#f4b3a3", "#fbf3df", "#e8a3b4", "#d9ccf0", "#f5e2a0", "#f8cfc4"];
  const KEY = "petalT0";
  const V = 2300, BW = 2600, TAIL = 320, CELL = 54, DX = -.8, DY = .6;
  let veil, cv, ctx, raf = 0, W = 0, H = 0, dpr = 1, field = [], t0 = 0, tEnd = 0, tNav = 0, navCb = null;

  const rng = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  const build = () => {
    if (veil) return;
    veil = document.createElement("div");
    veil.setAttribute("aria-hidden", "true");
    veil.style.cssText = "position:fixed;inset:0;z-index:99999;pointer-events:none";
    cv = document.createElement("canvas");
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
    veil.appendChild(cv);
    root.appendChild(veil);
    dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx = cv.getContext("2d");
    ctx.scale(dpr, dpr);
  };

  const petalPath = (s, w, tip) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(s * w, -s * .25, s * w, -s * .85, 0, -s * (1 + tip));
    ctx.bezierCurveTo(-s * w, -s * .85, -s * w, -s * .25, 0, 0);
  };

  const draw = (p) => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r);
    ctx.scale(1, .7 + .3 * Math.abs(Math.cos(p.f)));
    ctx.fillStyle = p.c;
    ctx.strokeStyle = "rgba(122,90,64,.4)";
    ctx.lineWidth = 1;
    const s = p.s;
    if (p.k === 0) { // single rounded petal
      ctx.translate(0, s * .4);
      petalPath(s, .8, 0); ctx.fill(); ctx.stroke();
    } else if (p.k === 1) { // slim pointed petal
      ctx.translate(0, s * .5);
      petalPath(s, .38, .15); ctx.fill(); ctx.stroke();
    } else if (p.k === 2) { // five-petal blossom
      for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate(i * 1.2566); petalPath(s * .6, .75, 0); ctx.fill(); ctx.stroke(); ctx.restore(); }
      ctx.fillStyle = "#f5e2a0"; ctx.beginPath(); ctx.arc(0, 0, s * .14, 0, 6.3); ctx.fill();
    } else if (p.k === 3) { // daisy
      for (let i = 0; i < 10; i++) { ctx.save(); ctx.rotate(i * .6283); petalPath(s * .62, .26, .1); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = "#e9a93b"; ctx.beginPath(); ctx.arc(0, 0, s * .17, 0, 6.3); ctx.fill();
    } else if (p.k === 4) { // tulip-like cup of three petals
      ctx.fillStyle = p.c2;
      for (const a of [-.5, .5]) { ctx.save(); ctx.rotate(a); petalPath(s * .8, .55, 0); ctx.fill(); ctx.stroke(); ctx.restore(); }
      ctx.fillStyle = p.c; petalPath(s * .85, .55, .05); ctx.fill(); ctx.stroke();
    } else { // leaf
      ctx.fillStyle = "#cfdcb8"; ctx.translate(0, s * .5);
      petalPath(s, .45, .1); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 1.05); ctx.stroke();
    }
    ctx.restore();
  };

  // the gust is a band moving along (DX,DY); petals ride with it, thinning out at both ends
  const makeField = () => {
    const r = rng(11), nx = -DY, ny = DX;
    const corner = Math.abs(DX) * W / 2 + Math.abs(DY) * H / 2;
    const per = (Math.abs(nx) * W + Math.abs(ny) * H) / 2 + 60;
    field = [];
    for (let layer = 0; layer < 3; layer++)
      for (let a = -TAIL; a < BW + TAIL; a += CELL)
        for (let b = -per; b < per; b += CELL) {
          const edge = a < 0 ? 1 + a / TAIL : a > BW ? 1 - (a - BW) / TAIL : 1;
          if (r() > .12 + .88 * edge * edge) continue;
          field.push({
            a: a + r() * CELL, b: b + r() * CELL, s: 30 + Math.pow(r(), 1.5) * 34, k: (r() * 6) | 0,
            c: COLS[(r() * COLS.length) | 0], c2: COLS[(r() * COLS.length) | 0],
            ph: r() * 6.28, sp: (r() - .5) * 5, amp: 6 + r() * 16, o: r(),
          });
        }
    field.sort((p, q) => p.o - q.o);
    const lead0 = -(corner + TAIL + 80);
    tNav = (BW / 2 - lead0) / V * 1000;
    tEnd = (BW + corner + TAIL + 120 - lead0) / V * 1000;
    return lead0;
  };

  let lead0 = 0;
  const frame = () => {
    const T = Date.now() - t0;
    ctx.clearRect(0, 0, W, H);
    const lead = lead0 + V * T / 1000, sec = T / 1000;
    for (const p of field) {
      const s = lead - p.a;
      const x = W / 2 + DX * s + -DY * p.b + Math.sin(sec * 3 + p.ph) * p.amp;
      const y = H / 2 + DY * s + DX * p.b + Math.cos(sec * 2.3 + p.ph) * p.amp * .6;
      if (x < -80 || x > W + 80 || y < -80 || y > H + 80) continue;
      p.x = x; p.y = y; p.r = p.ph + p.sp * sec; p.f = p.ph + sec * 5;
      draw(p);
    }
    if (navCb && T >= tNav) { const cb = navCb; navCb = null; cb(); }
    if (T >= tEnd) { stop(); return; }
    raf = requestAnimationFrame(frame);
  };

  const stop = () => { cancelAnimationFrame(raf); raf = 0; if (veil) { veil.remove(); veil = null; } };

  const begin = (start, cb) => {
    build(); lead0 = makeField(); t0 = start; navCb = cb || null;
    frame();
  };

  // starts the sweep; cb runs when the screen is fully covered
  const cover = (cb, samePage) => {
    if (reduce) { cb && cb(); return; }
    const now = Date.now();
    if (!samePage) try { sessionStorage.setItem(KEY, String(now)); } catch (e) {}
    begin(now, cb);
  };

  // the sweep carries on by itself, nothing to do
  const reveal = () => {};

  window.Petals = { cover, reveal };

  // arriving mid-sweep: rebuild the same field and continue from the elapsed time
  try {
    const st = +sessionStorage.getItem(KEY);
    if (st) {
      sessionStorage.removeItem(KEY);
      if (!reduce && Date.now() - st < 6000) begin(st, null);
    }
  } catch (e) {}

  addEventListener("pageshow", (e) => { if (e.persisted) stop(); });

  const special = (p) => /^\/(lab|writing)(\/|$)/.test(p);
  const go = (href) => {
    cover(() => { location.href = href; });
  };
  window.Petals.go = go;

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target || a.hasAttribute("download") || document.documentElement.classList.contains("embed")) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname === location.pathname) return;
    if (!special(u.pathname) && !special(location.pathname)) return;
    e.preventDefault();
    go(u.href);
  });

  // iframe asks (room entry / lab): cover, then tell it to switch, then reveal
  addEventListener("message", (e) => {
    const d = e.data;
    if (!d || typeof d !== "object") return;
    const f = document.querySelector(".otc");
    if (!f || e.source !== f.contentWindow) return;
    if (d.petalNav) go(new URL(d.petalNav, location.href).href);
    else if (d.petalCover) cover(() => f.contentWindow.postMessage({ petalCovered: 1 }, "*"));
    else if (d.petalReveal) reveal();
  });
})();
