/* Demo ohne Server (GitHub Pages): beantwortet die Abfragen der Oberfläche (api/...) aus den Dateien in daten/ mit
   erfundenen Daten (keine echten Personen). Die Dienstpläne werden in ganzen Turnuszyklen (4 Tage) auf heute verschoben,
   damit die Demo nicht veraltet; der Turnus je Tag bleibt dabei gleich wie im Kalender. */
(function () {
  "use strict";
  var echt = window.fetch.bind(window);
  var TAG = 86400000;
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function datum(s) { return new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)); }
  function plus(s, n) { var d = datum(s); d.setDate(d.getDate() + n); return iso(d); }
  function antwort(obj, status) {
    return new Response(JSON.stringify(obj), { status: status || 200, headers: { "Content-Type": "application/json", "X-Dienstkalender-Vorgang": "DEMO-0000" } });
  }
  function dienstplaene() {
    return echt("daten/dienstplaene.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
      var heute = iso(new Date()), mitte = plus(j.von, 7);
      var tage = Math.round((datum(heute) - datum(mitte)) / TAG), n = Math.floor(tage / 4) * 4;
      if (n) {
        j.von = plus(j.von, n); j.bis = plus(j.bis, n);
        (j.plaene || []).forEach(function (p) { p.d = plus(p.d, n); });
      }
      (j.plaene || []).forEach(function (p) { p.bestaetigt = p.d < heute; });
      return antwort(j);
    });
  }
  window.fetch = function (pfad, opt) {
    var p = String(pfad), m;
    if (/^api\/ich/.test(p)) { return echt("daten/ich.json", { cache: "no-store" }); }
    if (/^api\/dienstplaene/.test(p)) { return dienstplaene(); }
    if ((m = /^api\/kalender\?jahr=(\d{4})/.exec(p))) {
      if (m[1] === "2026" || m[1] === "2027") { return echt("daten/kalender-" + m[1] + ".json", { cache: "no-store" }); }
      return Promise.resolve(antwort({ fehler: "nicht-eingetragen" }, 403));
    }
    if (/^api\//.test(p)) { return Promise.resolve(antwort({ fehler: "demo" }, 404)); }
    return echt(pfad, opt);
  };
  // beim ersten Öffnen gleich den Dienstplan zeigen
  try { if (!window.localStorage.getItem("dk.bereich")) { window.localStorage.setItem("dk.bereich", "dienstplan"); } } catch (e) { /* ohne Speicher */ }
})();
