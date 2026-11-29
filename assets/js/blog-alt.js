// blog & writing: Cottage-only layout options (garden journal)
(function () {
  const sec = document.getElementById("blog");
  const posts = sec && sec.querySelector(".posts");
  if (!posts) return;
  const isCottage = () => document.documentElement.dataset.theme === "cottage";
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const data = () => [...posts.querySelectorAll(".post")].map((a) => ({
    href: a.getAttribute("href"),
    title: a.querySelector("h3").getAttribute("title") || a.querySelector("h3").textContent,
    date: a.querySelector(".tag").textContent,
  }));
  const out = document.createElement("div");
  out.className = "bz";
  posts.after(out);
  const J = () => window.JA_PLANTS;
  const plant = (i) => { const j = J(); return j ? j.draw(i) : ""; };
  const defs = () => { const j = J(); if (j && !document.getElementById("jpet")) document.body.insertAdjacentHTML("afterbegin", j.defs); };
  const PAL = ["#f0c9cf", "#cfdcb8", "#f5e2a0", "#d9ccf0", "#f4b3a3"];
  const PL = [0, 2, 7, 1, 5];

  const V = {
    journal(P) {
      const ent = (p, i) => `<a class="bj-e" href="${p.href}"><span class="bj-d">${esc(p.date)}</span><span class="bj-t">${esc(p.title)}</span><span class="bj-fl"><svg viewBox="20 40 90 135">${plant(PL[i % 5])}</svg></span></a>`;
      return `<div class="bj-book"><div class="bj-pg l"><h4>Notes from the garden</h4>${P.slice(0, 3).map(ent).join("")}</div><div class="bj-pg r">${P.slice(3).map((p, k) => ent(p, k + 3)).join("")}<span class="bj-more">more pages &rarr;</span></div></div>`;
    },
  };
  function set(k) {
    defs();
    out.innerHTML = V[k](data());
    out.dataset.v = k;
  }
  function sync() {
    const c = isCottage();
    sec.classList.toggle("bz-on", c);
    if (!c) { out.innerHTML = ""; return; }
    set(out.dataset.v || "journal");
  }
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.addEventListener("load", sync);
  sync();
})();
