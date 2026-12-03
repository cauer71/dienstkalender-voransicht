// Voransicht ohne Server: die Abfragen der App kommen aus festen Dateien mit erfundenen Daten (keine echten Personen).
(function () {
  "use strict";
  var echt = window.fetch.bind(window);
  window.fetch = function (pfad, o) {
    var p = String(pfad), m;
    if (/^api\/ich/.test(p)) { return echt("daten/ich.json", { cache: "no-store" }); }
    if (/^api\/dienstplaene/.test(p)) { return echt("daten/dienstplaene.json", { cache: "no-store" }); }
    if ((m = /^api\/kalender\?jahr=(\d{4})(?:&turnus=([A-Z]))?/.exec(p))) {
      return echt("daten/kalender-" + m[1] + (m[2] === "B" ? "-B" : "") + ".json", { cache: "no-store" });
    }
    return Promise.resolve(new Response(JSON.stringify({ fehler: "voransicht" }), { status: 404, headers: { "Content-Type": "application/json" } }));
  };
  // beim ersten Öffnen gleich den Dienstplan zeigen
  try { if (!window.localStorage.getItem("dk.bereich")) { window.localStorage.setItem("dk.bereich", "dienstplan"); } } catch (e) { }
})();// Schriftgröße der Voransicht: ?v=1 … ?v=5 (ohne = heutige Größe); Wahlleiste links unten
(function () {
  var m = /[?&]v=([1-5])/.exec(window.location.search), v = m ? m[1] : "";
  if (v) { document.documentElement.classList.add("v" + v); }
  document.addEventListener("DOMContentLoaded", function () {
    var d = document.createElement("nav"); d.className = "v-wahl"; d.setAttribute("aria-label", "Schriftgröße");
    [["", "Heute"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"]].forEach(function (x) {
      var a = document.createElement("a"); a.textContent = x[1]; a.href = (x[0] ? "?v=" + x[0] : "./") + "#dienstplan";
      if (x[0] === v) { a.className = "an"; } d.appendChild(a);
    });
    document.documentElement.appendChild(d);   // ausserhalb von body: die App ersetzt den Inhalt von body
  });
})();