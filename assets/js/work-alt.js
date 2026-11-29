// selected work: Cottage-only seed-packet layout (Adobe = big seed bag)
(function () {
  const sec = document.getElementById("work");
  const works = sec && sec.querySelector(".works");
  if (!works) return;
  const isCottage = () => document.documentElement.dataset.theme === "cottage";
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const out = document.createElement("div");
  out.className = "wz";
  works.after(out);
  const PL = [2, 7, 0, 5, 1, 6];
  const PAL = ["#f0c9cf", "#f5e2a0", "#d9ccf0", "#f4b3a3", "#cfdcb8", "#f0c9cf"];
  const plant = (i) => (window.JA_PLANTS ? window.JA_PLANTS.draw(i) : "");
  const defs = () => { const j = window.JA_PLANTS; if (j && !document.getElementById("jpet")) document.body.insertAdjacentHTML("afterbegin", j.defs); };
  function render() {
    defs();
    const a = works.querySelector(".work.private");
    const tiles = [...works.querySelectorAll(".tile")].map((t) => ({
      href: t.getAttribute("href"),
      title: t.querySelector("h3").textContent,
      kind: t.querySelector(".tile-info p").textContent,
    }));
    let big = "";
    if (a) {
      const tags = [...a.querySelectorAll(".tags li")].map((l) => `<li>${esc(l.textContent)}</li>`).join("");
      big = `<a class="wz-big" href="${a.getAttribute("href")}">
        <span class="wz-bpeg"></span><span class="wz-bflap"></span>
        <span class="wz-bwin"><svg viewBox="0 10 130 170">${plant(3)}</svg></span>
        <span class="wz-bt">${esc(a.querySelector("h3").textContent)}</span>
        <span class="wz-bs">${esc(a.querySelector("p").textContent)}</span>
        <ul class="wz-tags">${tags}</ul>
        <span class="bs-go">${esc(a.querySelector(".more").textContent.replace("→", "").trim())} <svg class="bs-ar" viewBox="0 0 16 10" width="16" height="10"><path d="M1 5h13M10 1l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>`;
    }
    const pks = tiles.map((p, i) => `<a class="bs-pk" href="${p.href}" style="--c:${PAL[i % 6]};--r:${[-2.5, 2, -1.5, 2.5, -2, 1.5][i % 6]}deg"><i class="bs-peg"></i><span class="bs-flap"></span>
      <span class="bs-win"><svg viewBox="0 20 130 160">${plant(PL[i % 6])}</svg></span>
      <span class="bs-t">${esc(p.title)}</span><span class="bs-d">${esc(p.kind)}</span><span class="bs-go">view <svg class="bs-ar" viewBox="0 0 16 10" width="16" height="10"><path d="M1 5h13M10 1l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>`);
    const row = (a) => `<div class="wz-row"><div class="bs-line"></div><div class="wz-grid">${a.join("")}</div></div>`;
    const pk = row(pks.slice(0, 3)) + row(pks.slice(3));
    out.innerHTML = `<div class="wz-in"><div class="wz-l"><div class="bs-line"></div>${big}</div><div class="wz-r">${pk}</div></div>`;
  }
  function sync() {
    const c = isCottage();
    sec.classList.toggle("wz-on", c);
    if (!c) out.innerHTML = ""; else render();
  }
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.addEventListener("load", sync);
  sync();
})();
