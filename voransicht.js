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
})();