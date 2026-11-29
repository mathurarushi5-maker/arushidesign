// Cottage potting bench for "Beyond the portfolio": mirrors the parent theme and adds pots
(function () {
  var root = document.documentElement, sec = document.getElementById("trSec");
  if (!sec) return;
  function theme() {
    try { if (parent !== window) return parent.document.documentElement.dataset.theme || ""; } catch (e) {}
    try { return localStorage.getItem("theme") || ""; } catch (e) { return ""; }
  }
  function sync() { var t = theme(); if (t) root.dataset.theme = t; else delete root.dataset.theme; }
  sync();
  try { new MutationObserver(sync).observe(parent.document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); } catch (e) {}
  addEventListener("storage", sync);

  var S = "#4a3524";
  function flower(cx, cy, r, col) {
    var p = "";
    for (var a = 0; a < 360; a += 72) p += '<ellipse cx="' + cx + '" cy="' + (cy - r * .9) + '" rx="' + r * .55 + '" ry="' + r * .85 + '" fill="' + col + '" stroke="' + S + '" stroke-width="1.2" transform="rotate(' + a + " " + cx + " " + cy + ')"/>';
    return p + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r * .5 + '" fill="#f6c945" stroke="' + S + '" stroke-width="1.2"/>';
  }
  function leaf(x, y, a) { return '<path d="M0 0Q8 -10 22 -6Q10 4 0 0Z" fill="#7ea85a" stroke="#4a6b30" stroke-width="1" transform="translate(' + x + " " + y + ") rotate(" + a + ')"/>'; }

  var G = "#7ea85a", GS = "#4a6b30";
  function lf(x, y, a, L) { L = L || 22; return '<path d="M0 0Q' + L * .35 + " " + -L * .5 + " " + L + " " + -L * .28 + "Q" + L * .45 + " " + L * .18 + ' 0 0Z" fill="' + G + '" stroke="' + GS + '" stroke-width="1" transform="translate(' + x + " " + y + ") rotate(" + a + ')"/>'; }
  function fl(cx, cy, r, col, n) {
    var p = "", k = n || 5;
    for (var i = 0; i < k; i++) p += '<ellipse cx="' + cx + '" cy="' + (cy - r * .9) + '" rx="' + r * .55 + '" ry="' + r * .85 + '" fill="' + col + '" stroke="' + S + '" stroke-width="1.1" transform="rotate(' + i * 360 / k + " " + cx + " " + cy + ')"/>';
    return p + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r * .45 + '" fill="#f6c945" stroke="' + S + '" stroke-width="1.1"/>';
  }
  function pot(x, y, w, h, col) { return '<path d="M' + (x + w * .1) + " " + (y + h * .2) + "h" + w * .8 + "l" + -w * .09 + " " + h * .8 + "h" + -w * .62 + 'z" fill="' + col + '" stroke="' + S + '" stroke-width="2" stroke-linejoin="round"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h * .26 + '" rx="3" fill="#d4764f" stroke="' + S + '" stroke-width="2"/>'; }
  var CP = ["#f0c9cf", "#fbf3e0", "#f5e2a0", "#f4a6bd", "#c9b6f0"];
  var ST = 'stroke="' + S + '" stroke-width="1.3" stroke-linejoin="round"';
  function lf2(x, y, a, L) {
    return '<g transform="translate(' + x + " " + y + ") rotate(" + a + ')"><path d="M0 0Q' + L * .3 + " " + -L * .42 + " " + L + " 0Q" + L * .3 + " " + L * .42 + ' 0 0Z" fill="#7fae55" ' + ST + '/><path d="M0 0Q' + L * .3 + " " + -L * .42 + " " + L + ' 0Q' + L * .5 + ' -2 0 0Z" fill="#a5cc78"/><path d="M1 0L' + L * .9 + ' 0" stroke="#3f5f28" stroke-width="1"/></g>';
  }
  function daisy(cx, cy, r, col) {
    var o = "";
    for (var i = 0; i < 12; i++) o += '<ellipse cx="' + cx + '" cy="' + (cy - r * .78) + '" rx="' + r * .2 + '" ry="' + r * .52 + '" fill="' + col + '" ' + ST + ' transform="rotate(' + i * 30 + " " + cx + " " + cy + ')"/>';
    return o + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r * .34 + '" fill="#f2b632" ' + ST + '/><circle cx="' + (cx - r * .08) + '" cy="' + (cy - r * .08) + '" r="' + r * .12 + '" fill="#fbe08a"/>';
  }
  function tulip(cx, cy, w, col) {
    return '<path d="M' + (cx - w) + " " + (cy - w * 1.6) + "L" + (cx - w * .5) + " " + (cy - w * .6) + "L" + cx + " " + (cy - w * 1.7) + "L" + (cx + w * .5) + " " + (cy - w * .6) + "L" + (cx + w) + " " + (cy - w * 1.6) + "Q" + (cx + w * 1.1) + " " + (cy + w * .3) + " " + cx + " " + (cy + w * .55) + "Q" + (cx - w * 1.1) + " " + (cy + w * .3) + " " + (cx - w) + " " + (cy - w * 1.6) + 'Z" fill="' + col + '" ' + ST + '/><path d="M' + cx + " " + (cy - w * 1.7) + "L" + (cx - w * .5) + " " + (cy - w * .6) + "Q" + (cx - w * .1) + " " + (cy + w * .4) + " " + cx + " " + (cy + w * .55) + 'Z" fill="#fff" opacity=".28"/>';
  }
  function pot(x, y, w, h, col) {
    var r = h * .26;
    return '<path d="M' + (x + w * .08) + " " + (y + r - 2) + "h" + w * .84 + "l" + -w * .1 + " " + (h - r) + "q0 3 -3 3h" + -w * .58 + "q-3 0 -3 -3z" + '" fill="' + col + '" stroke="' + S + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M' + (x + w * .16) + " " + (y + r + 3) + "l" + w * .05 + " " + (h - r - 8) + "h" + w * .09 + "l" + -w * .04 + " " + -(h - r - 8) + 'z" fill="#fff" opacity=".22"/>' +
      '<path d="M' + (x + w * .72) + " " + (y + r + 2) + "l" + w * .06 + " " + (h - r - 6) + "l" + -w * .1 + " 0z" + '" fill="#000" opacity=".16"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + r + '" rx="3.5" fill="#d9825a" stroke="' + S + '" stroke-width="2"/><rect x="' + (x + 3) + '" y="' + (y + 2) + '" width="' + (w - 6) + '" height="3" rx="1.5" fill="#fff" opacity=".3"/>';
  }
  var plants = [
    function () {
      var o = "";
      [[-150, 34], [-30, 34], [-120, 30], [-60, 30], [-100, 24], [-80, 24]].forEach(function (q) { o += lf2(40, 68, q[0], q[1]); });
      [[40, 26, 40], [24, 36, 28], [56, 36, 28]].forEach(function (q) { o += '<path d="M40 68Q' + (q[0] < 40 ? 28 : q[0] > 40 ? 52 : 40) + " 50 " + q[0] + " " + q[1] + '" stroke="#4a6b30" stroke-width="2.2" fill="none"/>'; });
      return o + daisy(40, 26, 13, "#fffaf0") + daisy(24, 38, 9.5, "#fbe3ea") + daisy(57, 38, 9.5, "#fffaf0");
    },
    function () {
      var o = lf2(40, 68, -160, 36) + lf2(40, 68, -20, 36) + lf2(40, 68, -125, 30) + lf2(40, 68, -55, 30);
      o += '<path d="M40 68V40M40 68Q30 52 24 34M40 68Q50 52 58 36" stroke="#4a6b30" stroke-width="2.4" fill="none"/>';
      return o + tulip(24, 34, 7, "#f4a6bd") + tulip(58, 36, 7, "#f5c24a") + tulip(40, 38, 9, "#e8708f");
    },
    function () {
      var o = "";
      for (var i = 0; i < 7; i++) o += lf2(40, 68, -170 + i * 22, 30);
      [[40, 22], [28, 30], [52, 30], [18, 42], [62, 42]].forEach(function (q) {
        o += '<path d="M' + (q[0] + (40 - q[0]) * .4) + " 68L" + q[0] + " " + (q[1] + 8) + '" stroke="#4a6b30" stroke-width="2" fill="none"/>';
        for (var j = 0; j < 5; j++) o += '<ellipse cx="' + (q[0] + (j % 2 ? 2.2 : -2.2)) + '" cy="' + (q[1] + j * 4.2) + '" rx="3.2" ry="3.4" fill="' + (j % 2 ? "#a58be0" : "#c2aef2") + '" ' + ST + '/>';
      });
      return o;
    },
    function () { return lf2(40, 68, -160, 34) + lf2(40, 68, -20, 34) + daisy(40, 38, 12, "#f5e2a0"); }
  ];
  var cells = sec.querySelectorAll(".tr-cell");
  cells.forEach(function (c, i) {
    var o = "";
    if (c.id !== "trSlot") o += '<svg class="cv-pot" viewBox="0 0 130 236" aria-hidden="true"><g class="cv-plant" data-i="' + [0, 2, 7][i % 3] + '"></g><ellipse cx="65" cy="166" rx="34" ry="5" fill="#5b3a22"/>' + pot(28, 162, 74, 72, "#c0623f") + "</svg>";
    else {
      o += '<svg class="cv-can" viewBox="0 0 120 90" aria-hidden="true">' +
        '<ellipse cx="62" cy="86" rx="46" ry="4" fill="#000" opacity=".15"/>' +
        '<path d="M30 40L8 14Q6 10 10 9L16 8Q20 8 22 12L40 34z" fill="#6f95ab" stroke="' + S + '" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M2 14Q6 4 16 6L18 14Q10 12 2 14z" fill="#8bb2c6" stroke="' + S + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<circle cx="6" cy="9" r="1.1" fill="' + S + '"/><circle cx="10" cy="7" r="1.1" fill="' + S + '"/><circle cx="12" cy="11" r="1.1" fill="' + S + '"/>' +
        '<path d="M32 32h50l6 50Q88 86 84 86H34Q30 86 30 82z" fill="#7aa8be" stroke="' + S + '" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M60 32h22l6 50Q88 86 84 86H66z" fill="#5d8aa3" opacity=".55"/>' +
        '<path d="M38 40h6l-2 40h-6z" fill="#fff" opacity=".35"/>' +
        '<rect x="30" y="50" width="58" height="6" fill="#5d8aa3" stroke="' + S + '" stroke-width="1.6"/><rect x="31" y="72" width="56" height="5" fill="#5d8aa3" stroke="' + S + '" stroke-width="1.6"/>' +
        '<path d="M86 40Q112 36 112 60Q112 78 88 74" fill="none" stroke="' + S + '" stroke-width="5.5" stroke-linecap="round"/><path d="M86 40Q112 36 112 60Q112 78 88 74" fill="none" stroke="#7aa8be" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M38 32Q58 4 78 32" fill="none" stroke="' + S + '" stroke-width="5.5" stroke-linecap="round"/><path d="M38 32Q58 4 78 32" fill="none" stroke="#7aa8be" stroke-width="2.2" stroke-linecap="round"/>' +
        '<ellipse cx="57" cy="32" rx="25" ry="3.5" fill="#4b7188" stroke="' + S + '" stroke-width="2"/>' +
        "</svg>" +
        '<svg class="cv-trowel" viewBox="0 0 44 110" aria-hidden="true"><ellipse cx="22" cy="108" rx="10" ry="2.5" fill="#000" opacity=".15"/>' +
        '<rect x="15" y="2" width="14" height="44" rx="7" fill="#b9854c" stroke="' + S + '" stroke-width="2.2"/><path d="M19 8v32" stroke="#e2b87e" stroke-width="2.6" stroke-linecap="round"/><path d="M26 10v28" stroke="#8a5a2d" stroke-width="1.6" stroke-linecap="round"/><circle cx="22" cy="10" r="2" fill="' + S + '"/>' +
        '<rect x="17" y="44" width="10" height="8" fill="#9aa0a6" stroke="' + S + '" stroke-width="2"/><path d="M22 52v10" stroke="' + S + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M8 62Q22 54 36 62Q36 98 22 106Q8 98 8 62Z" fill="#c9ced3" stroke="' + S + '" stroke-width="2.2" stroke-linejoin="round"/><path d="M22 60V102" stroke="#8d949b" stroke-width="1.6"/><path d="M12 66Q13 88 20 100" stroke="#fff" stroke-width="2.4" fill="none" opacity=".6" stroke-linecap="round"/></svg>';
    }
    c.insertAdjacentHTML("beforeend", o + '<i class="cv-br l"></i><i class="cv-br r"></i>');
  });

  function vy(x) { return 14 + 13 * Math.sin(x / 120) + 6 * Math.sin(x / 47); }
  function hang(J, cls, len, k) {
    var r = len + 38, o = '<svg class="cv-hang ' + cls + '" viewBox="0 0 100 ' + (len + 130) + '" aria-hidden="true">';
    o += '<path d="M50 0V' + (len - 22) + 'M50 ' + (len - 22) + "L24 " + r + "M50 " + (len - 22) + "L76 " + r + "M50 " + (len - 22) + 'L50 ' + r + '" stroke="' + S + '" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="50" cy="' + (len - 22) + '" r="3.5" fill="#a8743f" stroke="' + S + '" stroke-width="1.6"/>';
    o += '<ellipse cx="50" cy="' + (r - 2) + '" rx="22" ry="4" fill="#5b3a22"/>' + pot(26, r - 6, 48, 46, "#c0623f");
    // trailing stems with leaves
    o += '<path d="M32 ' + (r + 10) + "Q16 " + (r + 34) + " 22 " + (r + 70) + "M68 " + (r + 10) + "Q86 " + (r + 30) + " 78 " + (r + 60) + '" stroke="#4c7a34" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    [[.3, 100, 19, 11], [.6, 70, 18, 10], [.4, 100, 78, 11], [.75, 70, 79, 10]].forEach(function (q, j) { o += J.lf(j < 2 ? 20 + j * 2 : 80 - (j - 2), r + 24 + (j % 2) * 24, j < 2 ? 120 : 60, 17, 5); });
    for (var i = 0; i < 7; i++) o += J.lf(50, r + 2, -168 + i * 26, 34 - (i % 2) * 6, 9);
    o += J.daisy(50, r - 22, 10) + J.cosmos(30, r - 10, 8) + (k ? J.daisy(70, r - 10, 8) : J.cosmos(70, r - 10, 8)) + J.daisy(22, r + 74, 6) + J.cosmos(78, r + 64, 6.5);
    return o + "</svg>";
  }
  function buildDecor(J) {
    var d = "M0 " + vy(0).toFixed(1);
    for (var x = 8; x <= 1440; x += 8) d += "L" + x + " " + vy(x).toFixed(1);
    var vine = '<svg class="cv-vine" viewBox="0 0 1440 90" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="' + d + '" fill="none" stroke="#4c7a34" stroke-width="3.6" stroke-linecap="round"/>', n = 0, fls = [];
    for (var x = 22; x < 1440; x += 34, n++) {
      var y = vy(x), up = n % 2;
      vine += J.lf(x, y, up ? -48 : 48, 24 + (n % 3) * 3, 7);
      if (n % 2 === 0) vine += J.lf(x + 6, y, up ? 130 : -130, 18, 5.5);
      if (n % 4 === 1) fls.push([x, y + 20, n]);
    }
    fls.forEach(function (f) { vine += '<path d="M' + f[0] + " " + (f[1] - 20) + 'v14" stroke="#4c7a34" stroke-width="1.8" fill="none"/>' + (f[2] % 8 === 1 ? J.daisy(f[0], f[1], 8.5) : J.cosmos(f[0], f[1], 9)); });
    vine += "</svg>";
    sec.insertAdjacentHTML("beforeend", vine + hang(J, "a", 62, 0) + hang(J, "b", 120, 1));
  }
  function fillPlants() {
    var J = parent && parent.JA_PLANTS;
    if (!J) return false;
    if (!document.getElementById("jpet")) document.body.insertAdjacentHTML("afterbegin", J.defs);
    sec.querySelectorAll(".cv-plant").forEach(function (g) { g.innerHTML = J.draw(+g.getAttribute("data-i")); });
    buildDecor(J);
    return true;
  }
  var tries = 0;
  (function wait() { if (!fillPlants() && tries++ < 40) setTimeout(wait, 250); })();
})();
