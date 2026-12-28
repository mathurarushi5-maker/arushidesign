// always land on the hero after a refresh
if (document.getElementById("jv")) {
  history.scrollRestoration = "manual";
  const nav = performance.getEntriesByType("navigation")[0];
  const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target && nav && nav.type !== "reload") {
    const go = () => target.scrollIntoView({ block: "start" });
    go(); addEventListener("load", () => { go(); setTimeout(go, 400); });
  } else {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    window.scrollTo(0, 0);
  }
}

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// scroll reveal
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// draggable stickers
document.querySelectorAll("[data-drag]").forEach((el) => {
  let sx, sy, ox = 0, oy = 0, base = getComputedStyle(el).transform;
  if (base === "none") base = "";
  el.addEventListener("pointerdown", (ev) => {
    el.setPointerCapture(ev.pointerId);
    el.classList.add("dragging");
    if (el.classList.contains("sticker") && !el._ghost) {
      const g = el.cloneNode(true);
      g.removeAttribute("data-drag"); g.classList.add("sticker-ghost");
      g.style.translate = `${ox}px ${oy}px`;
      el.parentNode.insertBefore(g, el); el._ghost = g;
      el.style.setProperty("--pr", "1");
    }
    sx = ev.clientX - ox; sy = ev.clientY - oy;
    cancelAnimationFrame(el._raf);
    let vx = 0, vy = 0, lx = ox, ly = oy;
    const move = (m) => {
      ox = m.clientX - sx; oy = m.clientY - sy;
      vx = ox - lx; vy = oy - ly; lx = ox; ly = oy;
      el.style.translate = `${ox}px ${oy}px`;
      el.style.setProperty("--px", Math.max(-28, Math.min(28, vx * 2.2)) + "deg");
      el.style.setProperty("--py", Math.max(-28, Math.min(28, -vy * 2.2)) + "deg");
    };
    const up = () => {
      el.classList.remove("dragging");
      el.style.setProperty("--px", "0deg"); el.style.setProperty("--py", "0deg");
      if (el.hasAttribute("data-pop") && Math.abs(vx) + Math.abs(vy) < 3) burst(ev.clientX, ev.clientY);
      if (!reduce) {
        const glide = () => {
          vx *= 0.93; vy *= 0.93;
          ox += vx; oy += vy;
          el.style.translate = `${ox}px ${oy}px`;
          if (Math.abs(vx) + Math.abs(vy) > 0.4) el._raf = requestAnimationFrame(glide);
        };
        glide();
      }
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
  });
});

// 3D tilt on project art
if (!reduce) {
  document.querySelectorAll(".lock[data-tilt]").forEach((el) => {
    el.addEventListener("pointermove", (ev) => {
      const r = el.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width - 0.5;
      const y = (ev.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) scale(1.02)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
}

// lightbox for case study images
// light/dark comparison: drag right for more dark, left for more light
document.querySelectorAll(".ld").forEach((f) => {
  const knob = f.querySelector(".ld-knob");
  const set = (v) => {
    v = Math.max(0, Math.min(100, v));
    f.style.setProperty("--x", v + "%");
    knob.setAttribute("aria-valuenow", Math.round(v));
    knob.setAttribute("aria-valuetext", `${Math.round(v)}% dark`);
  };
  const at = (e) => { const r = f.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
  f.addEventListener("pointerdown", (e) => {
    f.setPointerCapture(e.pointerId); f.classList.add("drag"); at(e);
  });
  f.addEventListener("pointermove", (e) => { if (f.classList.contains("drag")) at(e); });
  ["pointerup", "pointercancel"].forEach((t) => f.addEventListener(t, () => f.classList.remove("drag")));
  knob.addEventListener("keydown", (e) => {
    const v = parseFloat(knob.getAttribute("aria-valuenow"));
    const step = e.shiftKey ? 10 : 2;
    const next = { ArrowRight: v + step, ArrowUp: v + step, ArrowLeft: v - step, ArrowDown: v - step, Home: 0, End: 100 }[e.key];
    if (next === undefined) return;
    e.preventDefault(); set(next);
  });
});

const lb = document.querySelector(".lightbox");
if (lb) {
  const big = lb.querySelector("img");
  document.querySelectorAll(".shot img").forEach((img) => {
    img.addEventListener("click", () => { big.src = img.src; big.alt = img.alt; lb.hidden = false; });
  });
  lb.addEventListener("click", () => { lb.hidden = true; });
  addEventListener("keydown", (e) => { if (e.key === "Escape") lb.hidden = true; });
}

// confetti burst
function burst(x, y) {
  if (reduce) return;
  const cols = ["#cfdcb8", "#c0623f", "#f0c9cf", "#f5e2a0"];
  for (let i = 0; i < 24; i++) {
    const c = document.createElement("i");
    c.className = "confetti";
    c.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % 4]}`;
    document.body.appendChild(c);
    const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 120;
    c.animate([
      { transform: "translate(0,0) rotate(0)", opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 80}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 400, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => c.remove();
  }
}
document.querySelectorAll(".btn, .s2, .big-link").forEach((el) =>
  el.addEventListener("click", (e) => burst(e.clientX, e.clientY)));

// copy email
document.querySelectorAll("a[href^='mailto:']").forEach((a) => {
  if (!a.classList.contains("big-link")) return;
  a.addEventListener("click", (e) => {
    if (!navigator.clipboard) return;
    e.preventDefault();
    navigator.clipboard.writeText(a.getAttribute("href").slice(7).split("?")[0]).then(() => {
      const t = document.createElement("div");
      t.className = "toast"; t.textContent = "email copied ✓";
      document.body.appendChild(t); setTimeout(() => t.remove(), 1700);
    });
  });
});

// project filters
const chips = document.querySelectorAll(".chip[data-filter]");
const applyFilter = (f) => {
  chips.forEach((c) => c.classList.toggle("on", c.dataset.filter === f));
  let n = 0;
  document.querySelectorAll(".tile[data-cat]").forEach((el) => {
    const show = f === "all" || el.dataset.cat.split(" ").includes(f);
    el.hidden = !show;
    if (show) n++;
  });
  const em = document.querySelector(".empty");
  if (em) em.hidden = n > 0;
};
chips.forEach((c) => c.addEventListener("click", () => applyFilter(c.dataset.filter)));

const themer = document.querySelector("[data-themer]");
if (themer) {
  const root = document.documentElement;
  const btn = themer.querySelector("[data-toggle-theme]");
  const label = btn.querySelector(".themer-label");
  let busy = false;
  const sync = () => { label.textContent = (root.dataset.theme || "sunset") === "cottage" ? "Leave the garden" : "Enter the garden"; };
  btn.addEventListener("click", () => {
    const t = (root.dataset.theme || "sunset") === "cottage" ? "sunset" : "cottage";
    if (busy) return;
    const swap = () => { root.dataset.theme = t; sync(); try { localStorage.setItem("theme", t); } catch (e) {} };
    if (window.Petals) { busy = true; Petals.cover(() => { swap(); }, true); setTimeout(() => { busy = false; }, 1800); }
    else swap();
  });
  sync();
}

// off the clock iframe: auto height, fullscreen while inside a room
(function () {
  const f = document.querySelector(".otc");
  if (!f) return;
  addEventListener("message", (e) => {
    if (e.source !== f.contentWindow || !e.data || !e.data.otc) return;
    const was = f.classList.contains("full");
    f.classList.toggle("full", e.data.room);
    document.documentElement.style.overflow = e.data.room ? "hidden" : "";
    if (!e.data.room && e.data.h) f.style.height = e.data.h + "px";
    if (was && !e.data.room) document.getElementById("life").scrollIntoView({ block: "start" });
  });
})();

// pop library / poems up over the page
(function () {
  const f = document.querySelector(".otc");
  if (!f) return;
  addEventListener("message", (e) => {
    if (e.data && typeof e.data === "object" && "diaryOpen" in e.data) { const x = document.querySelector(".pop-x"); if (x) x.hidden = !!e.data.diaryOpen; return; }
    if (e.data && e.data.popClose) { const o = document.querySelector(".pop"); if (o) o.click(); return; }
    if (e.source !== f.contentWindow || !e.data || !e.data.otcOpen) return;
    if (document.querySelector(".pop")) return;
    const m = document.createElement("div");
    m.className = "pop";
    m.innerHTML = '<button class="pop-x" aria-label="Close">×</button><iframe title="Popup" src="' + e.data.otcOpen + '?embed&t=' + Date.now() + '"></iframe>';
    const fit = () => {
      try {
        const d = m.querySelector("iframe").contentDocument, c = d.querySelectorAll(".rl-card");
        const t = c.length ? c[c.length - 1] : d.querySelector(".es-canvas");
        if (!t) return;
        const x = m.querySelector(".pop-x"), es = d.querySelector(".es-stage");
        if (es) {
          const h = Math.min(innerHeight * 0.86, 860), w = Math.min(h * 2 / 3, innerWidth * 0.94);
          x.style.left = innerWidth / 2 + w / 2 + 4 + "px";
          x.style.top = Math.max(8, innerHeight / 2 - h / 2 + 8) + "px";
          return;
        }
        const r = t.getBoundingClientRect();
        x.style.left = r.right - 24 + "px"; x.style.top = Math.max(6, r.top - 20) + "px";
      } catch (_) {}
    };
    m.querySelector("iframe").addEventListener("load", () => { fit(); setTimeout(fit, 900); });
    addEventListener("resize", fit);
    const close = () => { m.remove(); document.documentElement.style.overflow = ""; removeEventListener("keydown", esc); };
    const esc = (k) => k.key === "Escape" && close();
    m.addEventListener("click", (k) => { if (k.target === m || k.target.classList.contains("pop-x")) close(); });
    addEventListener("keydown", esc);
    document.documentElement.style.overflow = "hidden";
    document.body.appendChild(m);
  });
})();

if (document.documentElement.classList.contains("embed"))
  addEventListener("click", (e) => { if (!e.target.closest(".rl-card,.pm-desk,.pop-x,.es-stage")) parent.postMessage({popClose: 1}, "*"); });

;(function(){
  // nav logo turns with scroll progress and leans toward the cursor
  var d=document.querySelector('.pill .dot');if(!d)return;
  var mx=0,my=0,t=0;
  function u(){var h=document.documentElement,p=h.scrollTop/Math.max(1,h.scrollHeight-innerHeight);
    d.style.setProperty('--lr',(p*360)+'deg');d.style.setProperty('--lx',mx+'px');d.style.setProperty('--ly',my+'px');t=0}
  addEventListener('scroll',function(){if(!t)t=requestAnimationFrame(u)},{passive:true});
  addEventListener('mousemove',function(e){var r=d.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),k=Math.min(1,Math.hypot(dx,dy)/300)||0.001,m=Math.hypot(dx,dy)||1;
    mx=dx/m*2.5*(1-k*.4);my=dy/m*2.5*(1-k*.4);if(!t)t=requestAnimationFrame(u)});
  u();
})();

// cottage: petals puff out where you click
addEventListener("pointerdown", (e) => {
  if (document.documentElement.dataset.theme !== "cottage" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const C = ["#fbf3e0", "#f4a6bd", "#f5e2a0", "#cfdcb8"];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.283 + Math.random() * .5, d = 26 + Math.random() * 22, p = document.createElement("i");
    p.className = "cpetal";
    p.style.cssText = `left:${e.clientX - 5}px;top:${e.clientY - 7}px;background:${C[i % 4]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d + 14}px;--r:${Math.random() * 360}deg`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 850);
  }
});

// cottage: a light trail of petals follows the flower cursor
{
  const C = ["#fbf3e0", "#f4a6bd", "#f5e2a0", "#cfdcb8"];
  let x = 0, y = 0, last = 0, active = false;
  addEventListener("pointermove", (e) => {
    if (document.documentElement.dataset.theme !== "cottage" || matchMedia("(prefers-reduced-motion: reduce)").matches || e.pointerType !== "mouse") {
      active = false;
      return;
    }
    const dx = e.clientX - x, dy = e.clientY - y, now = performance.now();
    const trailX = active ? dx : 0;
    const trailY = active ? dy : 0;
    x = e.clientX;
    y = e.clientY;
    if (active && (now - last < 38 || Math.hypot(dx, dy) < 9)) return;
    active = true;
    last = now;
    const p = document.createElement("i");
    p.className = "cpetal cpetal-trail";
    p.style.cssText = `left:${x - 5}px;top:${y - 7}px;background:${C[(Math.random() * C.length) | 0]};--x:${-trailX * .12 + (Math.random() - .5) * 10}px;--y:${8 + trailY * .05 + Math.random() * 14}px;--r:${(Math.random() - .5) * 180}deg`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1000);
  }, { passive: true });
}

document.querySelectorAll(".st-car").forEach(c => {
  const t = c.querySelector(".st-track");
  const go = d => t.scrollBy({ left: d * t.clientWidth * .8, behavior: "smooth" });
  c.querySelector(".st-prev").onclick = () => go(-1);
  c.querySelector(".st-next").onclick = () => go(1);
});
