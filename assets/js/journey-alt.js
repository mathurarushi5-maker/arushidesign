// journey: Cottage-only layout switcher (tickets / trail / journal / stakes)
(function () {
  const box = document.getElementById("jv");
  if (!box) return;
  const roles = [...document.querySelectorAll(".exp li")].map((li) => ({
    when: li.querySelector(".when2").textContent,
    title: li.querySelector("h4").childNodes[0].textContent.trim(),
    org: (li.querySelector("h4 em") || {}).textContent.replace(/^·\s*/, ""),
    text: (li.querySelector("p") || {}).textContent || "",
  }));
  const esc = (t) => t.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const yr = (w) => (w.match(/\d{4}/g) || [""])[0];
  const FL = [
    '<svg viewBox="0 0 40 40"><g fill="#e8a0a0"><circle cx="20" cy="9" r="6"/><circle cx="31" cy="20" r="6"/><circle cx="20" cy="31" r="6"/><circle cx="9" cy="20" r="6"/></g><circle cx="20" cy="20" r="5" fill="#f2c94c"/></svg>',
    '<svg viewBox="0 0 40 40"><g fill="#b9a7e0"><ellipse cx="20" cy="9" rx="4" ry="8"/><ellipse cx="20" cy="31" rx="4" ry="8"/><ellipse cx="9" cy="20" rx="8" ry="4"/><ellipse cx="31" cy="20" rx="8" ry="4"/></g><circle cx="20" cy="20" r="4" fill="#fff3c4"/></svg>',
    '<svg viewBox="0 0 40 40"><g fill="#f4b3a3"><circle cx="20" cy="8" r="6"/><circle cx="31" cy="16" r="6"/><circle cx="27" cy="29" r="6"/><circle cx="13" cy="29" r="6"/><circle cx="9" cy="16" r="6"/></g><circle cx="20" cy="20" r="5" fill="#c0623f"/></svg>',
    '<svg viewBox="0 0 40 40"><g fill="#f6d98f"><circle cx="20" cy="8" r="5"/><circle cx="30" cy="14" r="5"/><circle cx="30" cy="26" r="5"/><circle cx="20" cy="32" r="5"/><circle cx="10" cy="26" r="5"/><circle cx="10" cy="14" r="5"/></g><circle cx="20" cy="20" r="6" fill="#8a5a33"/></svg>',
  ];
  const fl = (i) => FL[i % FL.length];
  const LEAF = '<svg viewBox="0 0 24 24"><path d="M3 21C3 9 11 3 21 3c0 10-6 18-18 18z" fill="#9db47a"/><path d="M3 21L15 9" stroke="#6f8a52" stroke-width="1.5" fill="none"/></svg>';



  const DEFS = '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="jpet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ece4d0"/></linearGradient><radialGradient id="jctr"><stop offset="0" stop-color="#ffd95a"/><stop offset="1" stop-color="#f0a92a"/></radialGradient><linearGradient id="jtp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6f8c"/><stop offset="1" stop-color="#c2284f"/></linearGradient><linearGradient id="jsp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#f2b01e"/></linearGradient><radialGradient id="jsc"><stop offset="0" stop-color="#8a5a2a"/><stop offset="1" stop-color="#4a2c14"/></radialGradient><linearGradient id="jlf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9dc060"/><stop offset="1" stop-color="#487a32"/></linearGradient><radialGradient id="jrs"><stop offset="0" stop-color="#f58aa5"/><stop offset="1" stop-color="#c0345a"/></radialGradient><linearGradient id="jl1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4aef5"/><stop offset="1" stop-color="#7a5fc0"/></linearGradient><linearGradient id="jl2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a98ae8"/><stop offset="1" stop-color="#6a4cb0"/></linearGradient><radialGradient id="jpo"><stop offset="0" stop-color="#ff8a5c"/><stop offset="1" stop-color="#d63a22"/></radialGradient><linearGradient id="jcn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb4ff"/><stop offset="1" stop-color="#3f63c9"/></linearGradient><linearGradient id="jcs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc1dc"/><stop offset="1" stop-color="#e8629a"/></linearGradient></defs></svg>';
  const f1 = (n) => n.toFixed(1);
  const lf = (x, y, a, L, W) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a})"><path d="M0 0Q${f1(L * .45)} ${-W} ${L} 0Q${f1(L * .45)} ${W} 0 0Z" fill="url(#jlf)" stroke="#3f6b2c" stroke-width="1.2"/><path d="M2 0L${f1(L * .88)} 0" stroke="#3f6b2c" stroke-width=".9" opacity=".55"/></g>`;
  const stem = (x0, y0, x1, y1, w) => `<path d="M${x0} ${y0}Q${f1((x0 + x1) / 2 + (x1 > x0 ? -6 : 6))} ${f1((y0 + y1) / 2)} ${x1} ${y1}" fill="none" stroke="#4c7a34" stroke-width="${w || 3.4}" stroke-linecap="round"/>`;
  const daisy = (x, y, r) => { let t = ""; for (let k = 0; k < 14; k++) t += `<ellipse cx="${x}" cy="${f1(y - r * .95)}" rx="${f1(r * .26)}" ry="${f1(r * .74)}" fill="url(#jpet)" stroke="#d8cdb0" stroke-width=".8" transform="rotate(${k * 360 / 14} ${x} ${y})"/>`; return t + `<circle cx="${x}" cy="${y}" r="${f1(r * .42)}" fill="url(#jctr)" stroke="#b9791b" stroke-width="1"/><circle cx="${f1(x - r * .1)}" cy="${f1(y - r * .12)}" r="${f1(r * .12)}" fill="#fff3b0" opacity=".7"/>`; };
  const tulip = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-17 -24Q-20 8 0 10Q20 8 17 -24L8 -10L0 -28L-8 -10Z" fill="url(#jtp)" stroke="#8a1f3d" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 -26Q-6 -6 0 9" stroke="#8a1f3d" stroke-width="1.2" fill="none" opacity=".6"/></g>`;
  const sunf = (x, y, r) => { let t = ""; for (let k = 0; k < 18; k++) t += `<ellipse cx="${x}" cy="${f1(y - r * 1.35)}" rx="${f1(r * .4)}" ry="${f1(r * .92)}" fill="url(#jsp)" stroke="#c98a12" stroke-width=".9" transform="rotate(${k * 20} ${x} ${y})"/>`; t += `<circle cx="${x}" cy="${y}" r="${f1(r)}" fill="url(#jsc)" stroke="#4a2c14" stroke-width="1.4"/>`; for (let k = 0; k < 9; k++) t += `<circle cx="${f1(x + Math.cos(k * 0.7) * r * .5)}" cy="${f1(y + Math.sin(k * 0.7) * r * .5)}" r="1.2" fill="#8a5a2a"/>`; return t; };
  const rose = (x, y, r) => { let t = `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#jrs)" stroke="#8f2446" stroke-width="1.3"/>`; [[.8, "#f7a3b8"], [.58, "#e8668a"], [.36, "#d4456d"]].forEach(([k, c]) => { t += `<path d="M${f1(x - r * k)} ${f1(y + r * .1)}Q${f1(x - r * k)} ${f1(y - r * k)} ${x} ${f1(y - r * k)}Q${f1(x + r * k)} ${f1(y - r * k)} ${f1(x + r * k)} ${f1(y + r * .1)}Q${x} ${f1(y + r * k * .8)} ${f1(x - r * k)} ${f1(y + r * .1)}Z" fill="${c}" stroke="#8f2446" stroke-width=".9" opacity=".85"/>`; }); return t + `<ellipse cx="${f1(x - r * .35)}" cy="${f1(y - r * .45)}" rx="${f1(r * .25)}" ry="${f1(r * .14)}" fill="#fff" opacity=".4"/>`; };
  const lav = (x, y, h, lean) => { let t = `<path d="M${x} ${y}Q${x + lean / 2} ${y - h / 2} ${x + lean} ${y - h}" stroke="#4e7a38" stroke-width="2.2" fill="none" stroke-linecap="round"/>`; for (let q = 0, f = .42; f < 1; q++, f += .07) { const bx = x + lean * f, by = y - h * f, z = 1.2 - (f - .4) * .9; [-1, 1].forEach((sd) => { t += `<ellipse cx="${f1(bx + sd * 3.4)}" cy="${f1(by)}" rx="${f1(3.4 * z)}" ry="${f1(6 * z)}" fill="url(#${q % 2 ? "jl1" : "jl2"})" stroke="#5b4796" stroke-width=".8" transform="rotate(${sd * 16} ${f1(bx + sd * 3.4)} ${f1(by)})"/>`; }); } return t; };
  // each plant sits in a 130x170 box, base centred at (65,170)
  const poppy = (x, y, r) => { let t = ""; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { t += `<ellipse cx="${f1(x + a * r * .5)}" cy="${f1(y + b * r * .45)}" rx="${f1(r * .62)}" ry="${f1(r * .58)}" fill="url(#jpo)" stroke="#a8261a" stroke-width="1.1"/><path d="M${f1(x + a * r * .5)} ${f1(y + b * r * .45)}l${f1(a * r * .35)} ${f1(b * r * .3)}" stroke="#a8261a" stroke-width=".7" opacity=".5"/>`; }); t += `<circle cx="${x}" cy="${y}" r="${f1(r * .26)}" fill="#2a1d1a" stroke="#000" stroke-width=".6"/>`; for (let k = 0; k < 10; k++) t += `<circle cx="${f1(x + Math.cos(k * .63) * r * .4)}" cy="${f1(y + Math.sin(k * .63) * r * .4)}" r="1.1" fill="#2a1d1a"/>`; return t; };
  const corn = (x, y, r) => { let t = ""; for (let k = 0; k < 12; k++) t += `<path d="M${x} ${y}L${f1(x - r * .2)} ${f1(y - r * .8)}L${f1(x - r * .08)} ${f1(y - r)}L${x} ${f1(y - r * .88)}L${f1(x + r * .08)} ${f1(y - r)}L${f1(x + r * .2)} ${f1(y - r * .8)}Z" fill="url(#jcn)" stroke="#2f4aa0" stroke-width=".8" transform="rotate(${k * 30} ${x} ${y})"/>`; t += `<circle cx="${x}" cy="${y}" r="${f1(r * .22)}" fill="#6a3fa0" stroke="#3d2268" stroke-width=".8"/>`; for (let k = 0; k < 6; k++) t += `<line x1="${x}" y1="${y}" x2="${f1(x + Math.cos(k * 1.05) * r * .3)}" y2="${f1(y + Math.sin(k * 1.05) * r * .3)}" stroke="#c9a6f0" stroke-width="1" stroke-linecap="round"/>`; return t; };
  const cosmos = (x, y, r) => { let t = ""; for (let k = 0; k < 8; k++) t += `<path d="M${x} ${y}Q${f1(x - r * .5)} ${f1(y - r * .7)} ${f1(x - r * .38)} ${f1(y - r)}L${x} ${f1(y - r * .88)}L${f1(x + r * .38)} ${f1(y - r)}Q${f1(x + r * .5)} ${f1(y - r * .7)} ${x} ${y}Z" fill="url(#jcs)" stroke="#b83a78" stroke-width=".9" stroke-linejoin="round" transform="rotate(${k * 45} ${x} ${y})"/>`; return t + `<circle cx="${x}" cy="${y}" r="${f1(r * .22)}" fill="url(#jctr)" stroke="#b9791b" stroke-width=".9"/>`; };
  const fine = (x, y, a, L) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a})"><path d="M0 0L${L} 0" stroke="#5d8a40" stroke-width="1.2" stroke-linecap="round"/>${[.3, .55, .8].map((f) => `<path d="M${f1(L * f)} 0l${f1(L * .14)} -7M${f1(L * f)} 0l${f1(L * .14)} 7" stroke="#5d8a40" stroke-width="1" stroke-linecap="round"/>`).join("")}</g>`;
  const FLW = (fn, S, lv) => { let t = ""; S.forEach(([x, y]) => { t += stem(65, 170, x, y + 8, 3); [.3, .5, .7].forEach((f, q) => { const px = 65 + (x - 65) * f, py = 170 + (y - 170) * f; t += lv(px, py, (q % 2 ? -25 : -155), 26); }); }); t += lv(65, 170, -150, 46) + lv(65, 170, -30, 46) + lv(65, 170, -100, 42); S.forEach(([x, y, r]) => { t += fn(x, y, r); }); return t; };
  const PLANTS = [
    () => { const S = [[44, 78, 12], [66, 52, 14], [88, 84, 11]]; let t = ""; S.forEach(([x, y, r]) => { t += stem(65, 170, x, y); [[.35, -1], [.55, 1], [.72, -1]].forEach(([f, sd]) => { t += lf(65 + (x - 65) * f, 170 + (y - 170) * f, sd > 0 ? -25 : -155, 24, 7); }); }); t += lf(65, 170, -165, 40, 10) + lf(65, 170, -15, 40, 10) + lf(65, 170, -125, 34, 9) + lf(65, 170, -55, 34, 9); S.forEach(([x, y, r]) => { t += daisy(x, y, r); }); return t + daisy(30, 112, 7) + stem(65, 170, 30, 120, 2.6); },
    () => { let t = lf(65, 170, -150, 50, 8) + lf(65, 170, -30, 50, 8) + lf(65, 170, -112, 46, 7) + lf(65, 170, -68, 46, 7); [[-30, 88, -26], [-14, 112, -10], [0, 128, 0], [16, 108, 12], [32, 82, 26], [-44, 66, -34], [46, 62, 36]].forEach(([dx, h, l]) => { t += lav(65 + dx * .5, 170, h, l); }); return t; },
    () => { let t = ""; [[40, 96, .85], [66, 64, 1.05], [92, 92, .9]].forEach(([x, y, s]) => { t += stem(65, 170, x, y + 10, 3.6); t += lf(65 + (x - 65) * .4, 140, x < 65 ? -150 : -30, 36, 8); }); t += lf(65, 170, -140, 60, 12) + lf(65, 170, -40, 60, 12) + lf(65, 170, -100, 56, 10); [[40, 96, .85], [66, 64, 1.05], [92, 92, .9]].forEach(([x, y, s]) => { t += tulip(x, y, s); }); return t; },
    () => { let t = stem(65, 170, 65, 62, 4.6) + stem(65, 170, 34, 100, 3.2) + stem(65, 170, 98, 92, 3.2); t += lf(65, 150, -150, 42, 13) + lf(65, 134, -30, 40, 12) + lf(65, 112, -150, 34, 11) + lf(65, 170, -165, 46, 12) + lf(65, 170, -15, 46, 12); t += sunf(34, 100, 9) + sunf(98, 92, 9) + sunf(65, 62, 16); return t; },
    () => { let t = ""; [[40, 84, 12], [68, 56, 15], [94, 96, 11]].forEach(([x, y]) => { t += stem(65, 170, x, y, 3.2); [[.3, -1], [.5, 1], [.68, -1], [.82, 1]].forEach(([f, sd]) => { t += lf(65 + (x - 65) * f, 170 + (y - 170) * f, sd > 0 ? -20 : -160, 22, 7); }); }); t += lf(65, 170, -160, 44, 10) + lf(65, 170, -20, 44, 10) + lf(65, 170, -90, 40, 9); [[40, 84, 12], [68, 56, 15], [94, 96, 11]].forEach(([x, y, r]) => { t += rose(x, y, r); }); return t + rose(24, 118, 7) + stem(65, 170, 24, 125, 2.4); },
    () => FLW(poppy, [[38, 96, 14], [66, 60, 17], [94, 90, 13]], (x, y, a, L) => lf(x, y, a, L, 5)) + poppy(26, 128, 8),
    () => FLW(corn, [[34, 100, 14], [62, 62, 16], [90, 96, 13], [76, 124, 10]], fine) + corn(48, 132, 8),
    () => FLW(cosmos, [[36, 98, 15], [66, 58, 18], [94, 92, 14]], fine) + cosmos(20, 130, 9),
  ];
  window.JA_PLANTS = { defs: DEFS, draw: (i) => PLANTS[i % PLANTS.length](), lf, daisy, cosmos, tulip };
  const cg = document.getElementById("contact");
  if (cg) {
    if (!document.getElementById("jpet")) document.body.insertAdjacentHTML("afterbegin", DEFS);
    const order = [3, 0, 5, 2, 7, 6, 1, 4, 0, 3, 7, 2, 5, 6, 4, 1, 3, 0, 7, 5, 2, 6];
    const grassBand = () => { let r = 7, o = ""; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; const C = ["#5d8a40", "#6c9a4a", "#7ea85a", "#8fb868", "#4c7a34"]; for (let x = -10; x < 1450; x += 7 + rnd() * 9) { const h = 16 + rnd() * 34, l = (rnd() - .5) * 26, w = 3 + rnd() * 2.5, c = C[(rnd() * C.length) | 0]; o += `<path d="M${x.toFixed(1)} 60Q${(x + l * .3).toFixed(1)} ${(60 - h * .55).toFixed(1)} ${(x + l).toFixed(1)} ${(60 - h).toFixed(1)}Q${(x + l * .5 + w).toFixed(1)} ${(60 - h * .5).toFixed(1)} ${(x + w).toFixed(1)} 60Z" fill="${c}" stroke="#3f6a2a" stroke-width=".5"/>`; } return `<svg class="cg-grass" viewBox="0 0 1440 60" preserveAspectRatio="none">${o}</svg>`; };
    const mk = (back) => order.map((k, n) => { const i = back ? order[(n + 5) % order.length] : k; const h = back ? 120 + ((n * 37) % 50) : 170 + ((n * 53) % 90); return `<svg viewBox="0 0 130 175" preserveAspectRatio="xMidYMax meet" style="height:${h}px;margin-left:${back ? -34 : -26}px">${PLANTS[i % PLANTS.length]()}</svg>`; }).join("");
    cg.insertAdjacentHTML("beforeend", `<div class="cg" aria-hidden="true"><div class="cg-row cg-back">${mk(true)}</div><div class="cg-row cg-front">${mk(false)}</div>${grassBand()}<i class="cg-soil"></i></div>`);
  }
  document.querySelectorAll(".ckflower").forEach((el) => {
    if (!document.getElementById("jpet")) document.body.insertAdjacentHTML("afterbegin", DEFS);
    el.setAttribute("viewBox", "10 0 110 175");
    ["stroke", "stroke-width", "stroke-linejoin", "stroke-linecap"].forEach((a) => el.removeAttribute(a));
    el.innerHTML = PLANTS[+el.dataset.plant || 7]();
  });
  const plant = (i) => `<svg viewBox="0 0 130 175" preserveAspectRatio="xMidYMax meet" style="height:${222 - i * 8}px">${PLANTS[i % PLANTS.length]()}</svg>`;
  const SOIL = '<svg class="ja-soilsvg" viewBox="0 0 190 44" preserveAspectRatio="none"><defs><linearGradient id="jsl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7b5535"/><stop offset=".55" stop-color="#5d3d25"/><stop offset="1" stop-color="#3f2916"/></linearGradient></defs><path d="M4 34Q2 20 22 14Q40 8 62 11Q80 4 100 8Q124 5 146 11Q172 12 184 22Q190 32 180 38Q150 44 95 44Q40 44 12 40Q5 38 4 34Z" fill="url(#jsl)" stroke="#33200f" stroke-width="1.5"/><path d="M20 17Q40 10 62 13Q80 7 100 10Q124 7 146 13Q170 14 180 22" fill="none" stroke="#9a7048" stroke-width="1.6" stroke-linecap="round" opacity=".7"/><g fill="#8a6540" opacity=".9"><ellipse cx="34" cy="22" rx="4" ry="2.4"/><ellipse cx="72" cy="19" rx="3" ry="2"/><ellipse cx="118" cy="20" rx="4.5" ry="2.5"/><ellipse cx="158" cy="24" rx="3.5" ry="2"/><ellipse cx="94" cy="30" rx="3" ry="1.8"/><ellipse cx="50" cy="32" rx="2.6" ry="1.6"/><ellipse cx="140" cy="33" rx="3" ry="1.8"/></g><g fill="#2e1d0e" opacity=".6"><ellipse cx="56" cy="26" rx="3.4" ry="2"/><ellipse cx="104" cy="27" rx="4" ry="2.2"/><ellipse cx="132" cy="28" rx="2.6" ry="1.6"/><ellipse cx="22" cy="30" rx="2.4" ry="1.5"/><ellipse cx="170" cy="30" rx="3" ry="1.7"/></g><g fill="#b8b0a0" stroke="#8a826f" stroke-width=".7"><ellipse cx="28" cy="26" rx="3.6" ry="2.4"/><ellipse cx="150" cy="18" rx="3" ry="2"/><ellipse cx="86" cy="24" rx="2.4" ry="1.6"/></g></svg>';
  const blade = (x, h, l, w, c) => `<path d="M${x} 0Q${x + l * .3} ${-h * .55} ${x + l} ${-h}Q${x + l * .5 + w} ${-h * .5} ${x + w} 0Z" fill="${c}" stroke="#4a6b30" stroke-width=".6"/>`;
  const tuft = (x, sc, mir) => { const B = [[0, 24, -8, 4, "#7ea85a"], [3, 30, 2, 4, "#6c9a4a"], [6, 20, 12, 4, "#8fb868"], [-3, 17, -14, 3.5, "#6c9a4a"], [9, 15, 18, 3, "#7ea85a"]]; return `<g transform="translate(${x} 0) scale(${mir ? -sc : sc} ${sc})">${B.map((b) => blade(...b)).join("")}</g>`; };
  const WF = [["#fff", "#f6d34a"], ["#f7a8c4", "#f6d34a"], ["#c9b6f0", "#fff3b0"]];
  const mini = (x, y, k) => `<g transform="translate(${x} ${y})"><path d="M0 0v${6}" stroke="#5a8a3a" stroke-width="1"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-2.6" rx="1.5" ry="2.6" fill="${WF[k][0]}" stroke="#00000022" stroke-width=".3" transform="rotate(${a})"/>`).join("")}<circle r="1.3" fill="${WF[k][1]}"/></g>`;
  const GRASS = '<svg class="ja-gr" viewBox="0 0 200 60" preserveAspectRatio="none" overflow="visible"><g transform="translate(0 56)">' + tuft(14, 1.05) + tuft(34, .75, 1) + tuft(150, .8) + tuft(176, 1.1, 1) + tuft(96, .55) + '</g>' + mini(24, 22, 0) + mini(164, 18, 1) + mini(104, 38, 2) + '</svg>';
  const stakes = () => '<div class="ja-row">' + roles.slice().reverse().map((r, j) => { const i = roles.length - 1 - j; return `<div class="ja-stk" style="--dy:${[0, -46, 18, -30, 30, -52, 8, -38][j % 8]}px;--sc:${[1, .93, 1.06, .95, 1.1, .91, 1, .94][j % 8]};z-index:${[3, 1, 4, 2, 5, 1, 3, 2][j % 8]}"><div class="ja-bloom">${plant(i)}</div>${/now\s*$/i.test(r.when) ? '<span class="ja-now"><i></i>now</span>' : ""}<div class="ja-wood"><i class="ja-hole"></i><small>${esc(yr(r.when))}</small><b>${esc(r.title)}</b><em>${esc(r.org)}</em></div><i class="ja-pole2"></i><div class="ja-mound">${SOIL}${GRASS}</div></div>`; }).join("") + "</div>";

  const V = { stakes: ["Plant stakes", stakes] };
  const out = document.createElement("div");
  out.className = "ja-out";
  box.parentNode.insertBefore(out, box);

  function fit() {
    const row = out.querySelector(".ja-row"); if (!row) return;
    row.style.zoom = "";
    if (innerWidth <= 900) return;
    const need = 1420, have = out.clientWidth;
    if (have < need) row.style.zoom = (have / need).toFixed(3);
  }
  addEventListener("resize", fit);
  function set(k) {
    const f = V[k][1];
    out.innerHTML = f ? DEFS + f() : "";
    out.dataset.v = k;
    fit();
    box.style.display = f ? "none" : "";
  }
  const isCottage = () => document.documentElement.dataset.theme === "cottage";
  function sync() { if (!isCottage()) { out.innerHTML = ""; box.style.display = ""; } else if (!out.dataset.v) set("stakes"); else set(out.dataset.v); }
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  sync();
})();
