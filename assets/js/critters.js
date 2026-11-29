(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;
  const SVG = {
    butterfly: (c1, c2) => `<svg viewBox="0 0 60 50" width="44" height="37"><g class="wl" style="transform-origin:30px 25px"><path d="M30 24C16 2 2 8 6 22C8 30 22 32 30 26z" fill="${c1}" stroke="#4a3524" stroke-width="2" stroke-linejoin="round"/><path d="M30 28C20 32 14 44 22 46C28 48 31 38 30 28z" fill="${c2}" stroke="#4a3524" stroke-width="2" stroke-linejoin="round"/><circle cx="16" cy="17" r="4" fill="#fbf3df"/></g><g class="wr" style="transform-origin:30px 25px"><path d="M30 24C44 2 58 8 54 22C52 30 38 32 30 26z" fill="${c1}" stroke="#4a3524" stroke-width="2" stroke-linejoin="round"/><path d="M30 28C40 32 46 44 38 46C32 48 29 38 30 28z" fill="${c2}" stroke="#4a3524" stroke-width="2" stroke-linejoin="round"/><circle cx="44" cy="17" r="4" fill="#fbf3df"/></g><path d="M30 14v22" stroke="#4a3524" stroke-width="4" stroke-linecap="round"/><path d="M29 14q-4-8-9-9M31 14q4-8 9-9" fill="none" stroke="#4a3524" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    bee: () => `<svg viewBox="0 0 50 40" width="38" height="30"><g class="wl" style="transform-origin:24px 16px"><ellipse cx="20" cy="9" rx="9" ry="6" fill="#e8f1f7" fill-opacity=".85" stroke="#4a3524" stroke-width="1.5" transform="rotate(-25 20 9)"/></g><g class="wr" style="transform-origin:28px 16px"><ellipse cx="30" cy="8" rx="9" ry="6" fill="#e8f1f7" fill-opacity=".85" stroke="#4a3524" stroke-width="1.5" transform="rotate(20 30 8)"/></g><ellipse cx="25" cy="23" rx="15" ry="10" fill="#f5c542" stroke="#4a3524" stroke-width="2"/><path d="M19 14.5v17M26 13.5v19" stroke="#4a3524" stroke-width="3.5"/><circle cx="40" cy="22" r="6" fill="#4a3524"/><path d="M10 23l-5 2" stroke="#4a3524" stroke-width="2" stroke-linecap="round"/></svg>`,
    dragonfly: () => `<svg viewBox="0 0 80 40" width="62" height="31"><g class="wl" style="transform-origin:34px 20px"><ellipse cx="28" cy="9" rx="14" ry="4.5" fill="#cfe8ee" fill-opacity=".8" stroke="#4a3524" stroke-width="1.3" transform="rotate(-12 28 9)"/><ellipse cx="20" cy="14" rx="14" ry="4" fill="#cfe8ee" fill-opacity=".8" stroke="#4a3524" stroke-width="1.3" transform="rotate(-4 20 14)"/></g><g class="wr" style="transform-origin:38px 20px"><ellipse cx="42" cy="31" rx="14" ry="4.5" fill="#cfe8ee" fill-opacity=".8" stroke="#4a3524" stroke-width="1.3" transform="rotate(12 42 31)"/><ellipse cx="50" cy="26" rx="14" ry="4" fill="#cfe8ee" fill-opacity=".8" stroke="#4a3524" stroke-width="1.3" transform="rotate(4 50 26)"/></g><path d="M12 20H62" stroke="#4a3524" stroke-width="7" stroke-linecap="round"/><path d="M12 20H62" stroke="#5aa6a0" stroke-width="3.5" stroke-linecap="round"/><circle cx="66" cy="20" r="6" fill="#8c2f4b" stroke="#4a3524" stroke-width="1.8"/><circle cx="68" cy="18" r="1.6" fill="#fbf3df"/></svg>`,
  };
  const SIDE = (c1 = "#d9ccf0", c2 = "#c9b6f0", c3 = "#f4b3a3") => `<svg viewBox="0 0 60 56" width="58" height="54"><g class="wb" style="transform-origin:30px 30px"><path d="M30 30C14 26 6 10 16 5C26 2 34 18 30 30z" fill="${c2}" stroke="#4a3524" stroke-width="2" stroke-linejoin="round"/><circle cx="19" cy="14" r="2.6" fill="#fbf3df"/></g><path d="M18 41Q24 33 31 31" fill="none" stroke="#4a3524" stroke-width="5.5" stroke-linecap="round"/><path d="M18 41Q24 33 31 31" fill="none" stroke="${c2}" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 3"/><circle cx="35" cy="28" r="4.6" fill="#4a3524"/><path d="M37 24Q41 14 49 13" fill="none" stroke="#4a3524" stroke-width="1.6" stroke-linecap="round"/><circle cx="49.5" cy="13" r="1.8" fill="#4a3524"/><path d="M29 33L26 47M33 33L35 47M36 32L42 45" stroke="#4a3524" stroke-width="1.6" stroke-linecap="round"/><g class="wf" style="transform-origin:31px 30px"><path d="M31 30C12 30 6 8 20 1C34 -3 44 16 31 30z" fill="${c1}" stroke="#4a3524" stroke-width="2" stroke-linejoin="round"/><path d="M31 30C24 24 22 14 24 7" fill="none" stroke="${c2}" stroke-width="2" stroke-linecap="round"/><circle cx="27" cy="12" r="3.4" fill="#fbf3df"/><circle cx="34" cy="17" r="2.2" fill="${c3}"/></g></svg>`;
  const KINDS = [
    { k: "bee", a: [], sp: 62, flap: .05, bob: 8 },
    { k: "dragonfly", a: [], sp: 95, flap: .04, bob: 4, dart: true },
    { k: "butterfly", a: ["#f8cfc4", "#f4b3a3", "#fbf3df"], sp: 38, flap: .26, bob: 30 },
    { k: "butterfly", a: ["#f8e9b0", "#f5d36a", "#f4b3a3"], sp: 34, flap: .2, bob: 24 },
  ];
  const layer = document.createElement("div");
  layer.id = "critters";
  layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);
  const W = () => innerWidth, H = () => innerHeight;
  const pick = () => ({ x: 40 + Math.random() * (W() - 80), y: 60 + Math.random() * (H() - 140) });
  const make = (d, extra) => {
    const el = document.createElement("div");
    el.className = "fly fly-" + d.k;
    el.innerHTML = d.k === "butterfly" ? SIDE(...d.a) : SVG[d.k](...d.a);
    layer.appendChild(el);
    const p = pick(), t = pick();
    return Object.assign({ d, el, x: p.x, y: p.y, vx: 0, vy: 0, tx: t.x, ty: t.y, ph: Math.random() * 9, rest: 0, face: 1, wl: el.querySelector(".wl,.wf"), wr: el.querySelector(".wr,.wb") }, extra);
  };
  const crowd = KINDS.map((d) => make(d, { op: 0 }));
  crowd.forEach((c) => (c.el.style.opacity = 0));
  const buddy = make({ k: "butterfly", a: ["#d9ccf0", "#c9b6f0"], sp: 0, flap: .22, bob: 14 }, { perched: false });
  buddy.x = W() / 2; buddy.y = 140;
  buddy.el.classList.add("buddy");
  buddy.el.innerHTML = SIDE();
  buddy.wl = buddy.el.querySelector(".wf");
  buddy.wr = buddy.el.querySelector(".wb");

  const secs = [["#top", ".hero h1", .3], ["#work", "h2", .1], ["#about", ".about-big", .62], ["#life", "h2,.otc-title,h1", .45], ["#blog", "h2", .12], ["#contact", "h2", .5]]
    .map(([s, a, f]) => ({ s: document.querySelector(s), a, f }))
    .filter((o) => o.s);
  const hasSecs = secs.length > 2;
  const contact = document.querySelector("#contact");

  const anchorFor = () => {
    const mid = H() * .45;
    let cur = secs[0];
    for (const o of secs) if (o.s.getBoundingClientRect().top <= mid) cur = o;
    const el = cur.s.querySelector(cur.a);
    if (el) {
      const rg = document.createRange();
      rg.selectNodeContents(el);
      const r = rg.getClientRects()[0];
      if (r && r.width && r.bottom > 70 && r.top < H() - 120) {
        return { x: r.left + r.width * cur.f - 29, y: Math.max(64, r.height > 60 ? r.top + r.height * .2 - 32 : r.top - 38), perch: true };
      }
    }
    return { x: W() - 110, y: H() * .38, perch: false };
  };

  let last = performance.now();
  const flap = (c, now, rate, amp) => {
    const f = .5 + .5 * Math.sin(now * rate + c.ph);
    const s = (1 - amp) + amp * f;
    c.wl.style.transform = c.wr.style.transform = `scaleX(${s.toFixed(2)})`;
  };
  const bflap = (c, a) => {
    c.wl.style.transform = `rotate(${a.toFixed(1)}deg)`;
    c.wr.style.transform = `rotate(${(a * .8 - 4).toFixed(1)}deg)`;
  };
  const place = (c, rot) => {
    c.el.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) scaleX(${c.face.toFixed(2)}) rotate(${rot.toFixed(1)}deg)`;
  };
  const frame = (now) => {
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    const on = root.dataset.theme === "cottage" && !document.hidden;
    layer.style.display = on ? "block" : "none";
    if (on) {
      if (hasSecs) {
        buddy.el.style.display = "";
        const a = anchorFor();
        const dx = a.x - buddy.x, dy = a.y - buddy.y, dist = Math.hypot(dx, dy);
        if (dist > 10 || !a.perch) {
          buddy.perched = false;
          const sp = Math.min(420, 60 + dist * 2.2);
          const k = Math.min(1, dt * 3);
          buddy.vx += (dx / (dist || 1) * sp - buddy.vx) * k;
          buddy.vy += (dy / (dist || 1) * sp - buddy.vy) * k;
          buddy.ph += dt;
          buddy.x += buddy.vx * dt;
          buddy.y += buddy.vy * dt + Math.sin(buddy.ph * 4) * 14 * dt * 2;
          if (Math.abs(buddy.vx) > 8) buddy.face += ((buddy.vx > 0 ? 1 : -1) - buddy.face) * Math.min(1, dt * 10);
          place(buddy, Math.max(-25, Math.min(25, buddy.vy * .06)) * buddy.face);
          bflap(buddy, -50 + 45 * Math.sin(now * .026));
        } else {
          buddy.perched = true;
          buddy.x += dx * Math.min(1, dt * 6);
          buddy.y += dy * Math.min(1, dt * 6);
          buddy.vx = buddy.vy = 0;
          place(buddy, 0);
          bflap(buddy, -6 - 24 * Math.pow(Math.max(0, Math.sin(now * .0015)), 3));
        }
      } else buddy.el.style.display = "none";

      const show = contact && contact.getBoundingClientRect().top < H() * .55;
      for (const c of crowd) {
        c.op += ((show ? 1 : 0) - c.op) * Math.min(1, dt * 2.5);
        c.el.style.opacity = c.op.toFixed(2);
        if (c.op < .02) continue;
        const dx = c.tx - c.x, dy = c.ty - c.y, dist = Math.hypot(dx, dy);
        if (c.rest > 0) { c.rest -= dt; c.vx *= .9; c.vy *= .9; }
        else if (dist < 30) {
          const t = pick(); c.tx = t.x; c.ty = t.y;
          if (c.d.dart) c.rest = .3 + Math.random() * 1.2;
        }
        const sp = c.d.sp * (c.d.dart ? 1 : .7 + .3 * Math.sin(now / 900 + c.ph));
        const k = Math.min(1, dt * (c.d.dart ? 4 : 1.6));
        c.vx += (dx / (dist || 1) * sp - c.vx) * k;
        c.vy += (dy / (dist || 1) * sp - c.vy) * k;
        c.ph += dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt + Math.sin(c.ph * (c.d.k === "bee" ? 9 : 3.2)) * c.d.bob * dt * 2;
        if (Math.abs(c.vx) > 6) c.face += ((c.vx > 0 ? 1 : -1) - c.face) * Math.min(1, dt * 10);
        place(c, Math.max(-25, Math.min(25, c.vy * .25)) * c.face);
        if (c.d.k === "butterfly") bflap(c, -48 + 42 * Math.sin(now * .014 + c.ph));
        else flap(c, now, c.d.flap ? 1 / (c.d.flap * 55) : .02, .75);
      }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
