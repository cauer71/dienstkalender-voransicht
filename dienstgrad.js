/* Dienstkalender Cloud – Dienstgradzeichen im Dienstplan.
   Kopie der Zeichenfunktion aus SSAweb App_Data/Vorlagen/Dienstplan/dienstplan.js (Stand 30.11.2026, Dienstplan-PDF), damit
   Cloud und PDF dieselben Zeichen zeigen: > / >> / >>> Winkel (FM, OFM, HFM), # / ## / ### Striche (BM, OBM, HBM, als Gruppe
   senkrecht mittig), * Sterne, § / §§ / §§§ Sterne mit Mauerkrone (BE, OBE, BD). Ändert sich die Vorlage, diese Datei angleichen.
   Abweichungen zur Vorlage: Farbe currentColor statt Schwarz; die Striche liegen auf ganzen Bildschirmpixeln (bei Windows-
   Skalierung 125 % wären Dicke 1 und Abstand 3 sonst 1,25 und 3,75 Gerätepixel, und ein Strich würde 2 Pixel dick).
   Stellt window.DienstgradZeichen(text) bereit: SVG-Element oder null für unbekannte Zeichen (dann als Text zeigen). */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", H = 10, FARBE = "currentColor";
  var WINKEL = { b: 10, h: 4, s: 0.9, a: 2.4 };
  var LINIE = { b: 11, d: 1, a: 2 };
  var STERN = { r: 3.4, i: 0.4, a: 0.6 };
  var PUNKT = 1.5;
  var KRONE = { b: 0.7 * 13.3, h: 0.7 * 7.6, a: 2.0 };

  function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) { e.setAttribute(k, a[k]); } return e; }
  function turm(x, yu, b, h, z, zh) {
    var p = "M" + x + "," + yu + " V" + (yu - h), s = b / (2 * z - 1);
    for (var i = 0; i < z; i++) { var xa = x + i * 2 * s; p += " H" + xa + " V" + (yu - h - zh) + " H" + (xa + s) + " V" + (yu - h); }
    return p + " H" + (x + b) + " V" + yu + " Z";
  }
  function krone(g, x, y, b, h) {
    var k = el("g", { transform: "translate(" + x + "," + y + ")" }), band = h * 0.28, t = b * 0.2, mt = b * 0.28;
    k.appendChild(el("path", { d: "M0," + (h - band - 0.6) + " Q" + (b / 2) + "," + (h - band + 0.9) + " " + b + "," + (h - band - 0.6) + " V" + (h - 0.6) + " Q" + (b / 2) + "," + (h + 0.9) + " 0," + (h - 0.6) + " Z", fill: FARBE }));
    k.appendChild(el("path", { d: turm(0.3, h - band - 0.45, t, h * 0.22, 2, h * 0.16), fill: FARBE, transform: "rotate(-12 " + (t / 2) + " " + (h - band) + ")" }));
    k.appendChild(el("path", { d: turm(b - t - 0.3, h - band - 0.45, t, h * 0.22, 2, h * 0.16), fill: FARBE, transform: "rotate(12 " + (b - t / 2) + " " + (h - band) + ")" }));
    k.appendChild(el("path", { d: turm((b - mt) / 2, h - band + 0.2, mt, h * 0.42, 3, h * 0.16), fill: FARBE }));
    k.appendChild(el("rect", { x: t * 0.8, y: h - band - h * 0.1, width: b - 1.6 * t, height: h * 0.14, fill: FARBE }));
    g.appendChild(k);
  }
  function sternPunkte(cx, cy, r, ri) {
    var p = [];
    for (var k = 0; k < 10; k++) {
      var w = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * ri : r;
      p.push((cx + rr * Math.cos(w)).toFixed(2) + "," + (cy + rr * Math.sin(w)).toFixed(2));
    }
    return p.join(" ");
  }

  function zeichen(text) {
    var kern = String(text || "").replace(/●/g, "").trim();
    var art = /^>{1,3}$/.test(kern) ? "w" : /^#{1,3}$/.test(kern) ? "l" : /^\*{1,3}$/.test(kern) ? "s" : /^§{1,3}$/.test(kern) ? "r" : null;
    if (!art) { return null; }
    var n = kern.length, g = el("svg", {}), x = 0, oben = 0, unten = H, breite = 0;
    if (art === "w") {
      var hoehe = WINKEL.h + (n - 1) * WINKEL.a, y0 = H - hoehe - WINKEL.s / 2 - 0.5;
      for (var k = 0; k < n; k++) {
        var y = y0 + k * WINKEL.a;
        g.appendChild(el("polyline", { points: [x + WINKEL.s / 2, y, x + WINKEL.s / 2 + WINKEL.b / 2, y + WINKEL.h, x + WINKEL.s / 2 + WINKEL.b, y].join(" "), fill: "none", stroke: FARBE, "stroke-width": WINKEL.s, "stroke-linejoin": "miter" }));
      }
      breite = x + WINKEL.b + WINKEL.s;
    } else if (art === "l") {
      // Dicke und Abstand auf ganze Gerätepixel gerundet, Gruppe um H/2 zentriert (wie die Vorlage)
      var dpr = window.devicePixelRatio || 1, dicke = Math.max(1, Math.round(dpr * LINIE.d)) / dpr, schritt = Math.round(dpr * (LINIE.d + LINIE.a)) / dpr;
      for (var m = 0; m < n; m++) {
        g.appendChild(el("rect", { x: x, y: (H / 2 + (m - (n - 1) / 2) * schritt - dicke / 2).toFixed(4), width: LINIE.b, height: dicke.toFixed(4), fill: FARBE, "shape-rendering": "crispEdges" }));
      }
      breite = x + LINIE.b;
    } else if (art === "s") {
      var d = 2 * STERN.r;
      for (var q = 0; q < n; q++) {
        g.appendChild(el("polygon", { points: sternPunkte(x + STERN.r + q * (d + STERN.a), H / 2 + STERN.r * 0.08, STERN.r, STERN.i), fill: FARBE }));
      }
      breite = x + n * d + (n - 1) * STERN.a;
    } else {
      var ds = 2 * STERN.r, sb = 3 * ds + 2 * STERN.a, gesamt = ds + KRONE.a + KRONE.h, top = H / 2 - gesamt / 2;
      var x0 = x + (sb - (n * ds + (n - 1) * STERN.a)) / 2;
      for (var u = 0; u < n; u++) {
        g.appendChild(el("polygon", { points: sternPunkte(x0 + STERN.r + u * (ds + STERN.a), top + STERN.r + STERN.r * 0.08, STERN.r, STERN.i), fill: FARBE }));
      }
      krone(g, x + (sb - KRONE.b) / 2, top + ds + KRONE.a, KRONE.b, KRONE.h);
      breite = x + sb;
      oben = Math.min(0, top); unten = Math.max(H, top + gesamt + 0.6);
    }
    g.setAttribute("viewBox", [-0.5, oben - 0.5, breite + 1, unten - oben + 1].join(" "));
    g.setAttribute("width", (breite + 1).toFixed(2));
    g.setAttribute("height", (unten - oben + 1).toFixed(2));
    g.setAttribute("class", "abz");
    g.setAttribute("aria-hidden", "true");
    return g;
  }

  window.DienstgradZeichen = zeichen;
})();
