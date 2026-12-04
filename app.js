/* Dienstkalender Cloud – Oberfläche.
   Baut die beiden Ansichten des Dienstkalenders von SSAweb nach, nur aus JSON der Endpunkte api/ich und api/kalender
   (Dokumentation/Schnittstelle.md):
   - PC: Darstellung „Kalenderfarben“ wie SSAweb Kalender/Dienstkalender.aspx (Ansichten „Persönlich“ = ein Monat mit Ich und
     Aushilfe, „Jahr“ = alle Tage mit Monatsknöpfen),
   - Handy: wie SSAweb Kalender/DienstkalenderMobil.aspx (eigener Turnus, ein Monat, eine Zeile je Tag, Leiste unten, Wischen).
   Bis 700 px Breite automatisch die Handyansicht; die Auswahl „Gerät“ erzwingt zum Testen eine Ansicht (im Browser gespeichert).
   Sprachen Deutsch und Italienisch (Browsersprache, umschaltbar, im Browser gespeichert).
   Ohne Bibliotheken, ohne Inline-Skripte oder -Stile (Content-Security-Policy default-src 'self'); Texte nur über textContent. */
(function () {
  "use strict";

  var GRENZE = 700;
  var SPEICHER = { sprache: "dk.sprache", geraet: "dk.geraet", ansicht: "dk.ansicht", neu: "dk.neuAnmeldung", bereich: "dk.bereich", nurIch: "dk.nurIch" };

  // ---------------------------------------------------------------- Texte (Italienisch nach SSAweb App_Data/Uebersetzung*.it.txt)
  var TEXTE = {
    de: {
      titel: "Dienstkalender",
      erklaerung: "Wer wann Urlaub hat, wo noch Plätze frei sind und wann Sie Dienst haben. Daten der HR-Planung, nur Ansicht.",
      turnus: "Turnus", jahr: "Jahr", ansicht: "Ansicht", persoenlich: "Persönlich", geraet: "Gerät",
      automatisch: "Automatisch", pc: "PC", handy: "Handy", monat: "Monat",
      vorher: "Vorheriger Monat", nachher: "Nächster Monat", heute: "Heute", zumMonat: "Zum Monat springen",
      datum: "Datum", dienst: "Dienst", status: "Status Schicht", ich: "Mein Dienst", aushilfe: "Aushilfe",
      urlaub: "Urlaub", auslasser: "Auslasser", abwesend: "Abwesend",
      kachelAbwesend: "abwesend", kachelAuslasserWeg: "Auslasser (gestrichen)",
      tagdienst: "Tagdienst", nachtdienst: "Nachtdienst",
      freierPlatz: "freier Urlaubsplatz", eigenerEintrag: "eigener Eintrag", gestrichen: "gestrichen", name: "Name",
      legStatus: "Status Schicht: Personal (Anwesende/Minimum) und Funktionen nur, wenn sie fehlen (rot) oder genau erreicht sind (schwarz).",
      legAbwesend: "„Abwesend“ zeigt andere Abwesenheiten ohne Grund.",
      legIch: "„Mein Dienst“: eigene Dienste, Mehrstunden, Aushilfen, Fortbildungen, Brandsicherheitswachen und Abwesenheiten.",
      legAushilfe: "„Aushilfe“: Zahl der Personen, die im Dienst aushelfen.",
      aushilfeTitel: "Personen, die in diesem Dienst aushelfen (Mehrstunden und Aushilfe), ohne Namen",
      aushilfeEigen: "{0} eigener Turnus", aushilfeAndere: "{0} andere",
      anwesendMin: "Anwesend {0}, Minimum {1}", istSoll: " ({0} von mindestens {1})", fkZahl: "{0} von mindestens {1}",
      turnusX: "Turnus {0}", mehrstunden: "Mehrstunden", fortbildung: "Fortbildung",
      flughafendienst: "Flughafendienst", flughafen: "Flughafen", bsw: "Brandsicherheitswache", bswKurz: "BSW",
      eingeteiltAbwesend: "eingeteilt, aber abwesend", auslasserGestrichen: "Auslasser gestrichen", abZeit: "ab {0}",
      minimum: "Minimum", abwesenheit: "Abwesenheit",
      stand: "Stand: {0}", standTitel: "Erstellt in SSAweb: {0}. Empfangen: {1}.",
      abmelden: "Abmelden", sprache: "Sprache",
      laden: "Dienstkalender wird geladen …",
      nichtEingetragen: "Sie sind im Dienstkalender nicht eingetragen.",
      nichtEingetragenZusatz: "Eingetragen ist, wer in der HR-Planung einem Turnus zugeordnet ist.",
      nichtEingetragenJahr: "Für dieses Jahr sind Sie im Dienstkalender nicht eingetragen.",
      verboten: "Dieser Turnus kann nicht angezeigt werden.",
      keineTurnusDaten: "Für Turnus {0} gibt es in diesem Jahr keine Daten.",
      keineDaten: "Im Dienstkalender sind noch keine Daten vorhanden.",
      keineDatenZusatz: "Die Daten kommen aus SSAweb. Später erneut versuchen.",
      nichtErreichbar: "Der Dienstkalender ist im Moment nicht erreichbar.",
      anmeldungAbgelaufen: "Die Anmeldung ist abgelaufen.",
      neuLadenZusatz: "Die Seite neu laden, um sich wieder anzumelden.",
      neuLaden: "Neu laden",
      erneut: "Erneut versuchen",
      kontoWechseln: "Mit einem anderen Konto angemeldet? Abmelden und mit dem eigenen Konto neu anmelden.",
      // Dienstplan (seit 30.11.2026)
      dienstplan: "Dienstplan", kalenderKurz: "Kalender", bereiche: "Ansicht wählen", menue: "Menü",
      dpErklaerung: "Besetzung der Wache je Schicht, letzte 7 und nächste 14 Tage. Daten von SSAweb, nur Ansicht.",
      jetzt: "Jetzt", vorherSchicht: "‹ vorher", nachherSchicht: "nachher ›", tagKurz: "Tag", nachtKurz: "Nacht",
      bestaetigt: "bestätigt", nichtBestaetigt: "noch nicht bestätigt", keinPlanKurz: "noch kein Plan",
      keinPlan: "Noch kein Dienstplan", sondereinsaetze: "Weitere Ausrückeordnungen", du: "Das bist du",
      keinPlanZukunft: "Für diese Schicht hat der Turnusleiter in SSAweb noch keinen Dienstplan angelegt. Er erscheint hier, sobald er angelegt ist.",
      keinPlanVergangen: "Für diese Schicht wurde in SSAweb kein Dienstplan angelegt.",
      keineDienstplaene: "Es sind noch keine Dienstpläne übertragen.",
      vorgangX: "Vorgang {0}", diagnose: "Diagnose", diagErklaerung: "Zustand der Anwendung für die Fehlersuche, ohne Personendaten. Nur für die Turnusleitung.",
      diagAnwendung: "Anwendung", diagDaten: "Datenstand", diagTeile: "Teile", diagUebertragungen: "Letzte Übertragungen",
      diagFehler: "Letzte Fehler", diagAnfragen: "Letzte Anfragen", diagSuche: "Vorgang suchen", diagKeine: "Keine Einträge.",
      diagNeu: "Aktualisieren", diagZurueck: "Zurück", diagKopieren: "Als Text kopieren", diagKopiert: "Kopiert.",
      diagZeit: "Zeit", diagVorgang: "Vorgang", diagMethode: "Methode", diagPfad: "Pfad", diagStatus: "Status", diagMs: "ms",
      diagName: "Name", diagPruefsumme: "Prüfsumme", diagGroesse: "Größe", diagDatei: "Datei", diagFehlt: "fehlt",
      diagKeinRecht: "Die Diagnose ist nur für die Turnusleitung.",
      mensa: "Mensa", mensaPersonen: "{0} Personen", offiziere: "Offiziere", fremd: "Fremdschicht oder abwesend",
      nurIchAn: "Nur meine Karten zeigen", nurIchAus: "Alle Karten zeigen", nurIchKarten: "Du stehst in {0} Karten",
      nurIchKeine: "Du bist in dieser Schicht nicht eingeteilt.", alleZeigen: "Alle zeigen",
      dpLaden: "Dienstpläne werden geladen …"
    },
    it: {
      titel: "Calendario servizi",
      erklaerung: "Chi è in ferie e quando, dove ci sono ancora posti liberi e quando siete in servizio. Dati della pianificazione HR, solo visualizzazione.",
      turnus: "Turno", jahr: "Anno", ansicht: "Vista", persoenlich: "Di persona", geraet: "Dispositivo",
      automatisch: "Automatico", pc: "PC", handy: "Cellulare", monat: "Mese",
      vorher: "Mese precedente", nachher: "Mese successivo", heute: "Oggi", zumMonat: "Vai al mese",
      datum: "Data", dienst: "Servizio", status: "Stato turno", ich: "Il mio servizio", aushilfe: "Aiuto",
      urlaub: "Ferie", auslasser: "Saltaturno", abwesend: "Assenti",
      kachelAbwesend: "assente", kachelAuslasserWeg: "Saltaturno (cancellato)",
      tagdienst: "Servizio diurno", nachtdienst: "Servizio notturno",
      freierPlatz: "posto ferie libero", eigenerEintrag: "propria voce", gestrichen: "cancellato", name: "Nome",
      legStatus: "Stato turno: personale (presenti/minimo) e funzioni solo se mancano (rosso) o sono raggiunti esattamente (nero).",
      legAbwesend: "„Assenti“ mostra altre assenze senza motivo.",
      legIch: "„Il mio servizio“: propri servizi, ore aggiuntive, aiuti, formazioni, servizi di vigilanza antincendio e assenze.",
      legAushilfe: "„Aiuto“: numero di persone che aiutano nel servizio.",
      aushilfeTitel: "Persone che aiutano in questo servizio (ore aggiuntive e aiuto), senza nomi",
      aushilfeEigen: "{0} proprio turno", aushilfeAndere: "{0} altri",
      anwesendMin: "Presenti {0}, minimo {1}", istSoll: " ({0} su almeno {1})", fkZahl: "{0} su almeno {1}",
      turnusX: "Turno {0}", mehrstunden: "Ore straordinarie", fortbildung: "Formazione",
      flughafendienst: "Servizio aeroporto", flughafen: "Aeroporto", bsw: "Servizio di vigilanza antincendio", bswKurz: "BSW",
      eingeteiltAbwesend: "assegnato, ma assente", auslasserGestrichen: "saltaturno barrato", abZeit: "dalle {0}",
      minimum: "Minimo", abwesenheit: "Assenza",
      stand: "Aggiornato: {0}", standTitel: "Creato in SSAweb: {0}. Ricevuto: {1}.",
      abmelden: "Esci", sprache: "Lingua",
      laden: "Caricamento del calendario servizi …",
      nichtEingetragen: "Non risulta inserito nel calendario servizi.",
      nichtEingetragenZusatz: "Risulta inserito chi nella pianificazione HR è assegnato a un turno.",
      nichtEingetragenJahr: "Per quest'anno non risulta inserito nel calendario servizi.",
      verboten: "Questo turno non può essere visualizzato.",
      keineTurnusDaten: "Per il turno {0} non ci sono dati in quest'anno.",
      keineDaten: "Nel calendario servizi non sono ancora presenti dati.",
      keineDatenZusatz: "I dati provengono da SSAweb. Riprovare più tardi.",
      nichtErreichbar: "Il calendario servizi al momento non è raggiungibile.",
      anmeldungAbgelaufen: "L'accesso è scaduto.",
      neuLadenZusatz: "Ricaricare la pagina per accedere di nuovo.",
      neuLaden: "Ricarica",
      erneut: "Riprova",
      kontoWechseln: "Accesso con un altro account? Uscire e accedere di nuovo con il proprio account.",
      dienstplan: "Registro di servizio", kalenderKurz: "Calendario", bereiche: "Scegli la vista", menue: "Menu",
      dpErklaerung: "Composizione della caserma per turno, ultimi 7 e prossimi 14 giorni. Dati da SSAweb, solo visualizzazione.",
      jetzt: "Adesso", vorherSchicht: "‹ prima", nachherSchicht: "dopo ›", tagKurz: "Giorno", nachtKurz: "Notte",
      bestaetigt: "confermato", nichtBestaetigt: "non ancora confermato", keinPlanKurz: "ancora nessun registro",
      keinPlan: "Ancora nessun registro di servizio", sondereinsaetze: "Ulteriori ordini di uscita", du: "Sei tu",
      keinPlanZukunft: "Per questo turno il capoturno non ha ancora creato il registro di servizio in SSAweb. Apparirà qui appena creato.",
      keinPlanVergangen: "Per questo turno non è stato creato alcun registro di servizio in SSAweb.",
      keineDienstplaene: "Non sono ancora stati trasmessi registri di servizio.",
      vorgangX: "Operazione {0}", diagnose: "Diagnosi", diagErklaerung: "Stato dell'applicazione per la ricerca guasti, senza dati personali. Solo per i capiturno.",
      diagAnwendung: "Applicazione", diagDaten: "Stato dei dati", diagTeile: "Parti", diagUebertragungen: "Ultime trasmissioni",
      diagFehler: "Ultimi errori", diagAnfragen: "Ultime richieste", diagSuche: "Cerca operazione", diagKeine: "Nessuna voce.",
      diagNeu: "Aggiorna", diagZurueck: "Indietro", diagKopieren: "Copia come testo", diagKopiert: "Copiato.",
      diagZeit: "Ora", diagVorgang: "Operazione", diagMethode: "Metodo", diagPfad: "Percorso", diagStatus: "Stato", diagMs: "ms",
      diagName: "Nome", diagPruefsumme: "Checksum", diagGroesse: "Dimensione", diagDatei: "File", diagFehlt: "manca",
      diagKeinRecht: "La diagnosi è solo per i capiturno.",
      mensa: "Mensa", mensaPersonen: "{0} persone", offiziere: "Ufficiali", fremd: "Altro turno o assente",
      nurIchAn: "Mostra solo le mie schede", nurIchAus: "Mostra tutte le schede", nurIchKarten: "Sei in {0} schede",
      nurIchKeine: "In questo turno non sei assegnato.", alleZeigen: "Mostra tutto",
      dpLaden: "Caricamento dei registri di servizio …"
    }
  };
  // Monatsnamen und Wochentage wie SSAweb (de-DE bzw. it-IT, Wochentag italienisch auf zwei Buchstaben gekürzt)
  var MONATE = {
    de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
    it: ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"]
  };
  var MONATE_KURZ = {
    de: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"],
    it: ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"]
  };
  var WOCHENTAGE = { de: ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], it: ["do", "lu", "ma", "me", "gi", "ve", "sa"] };
  var LOGO = ["tag", "nacht", "frei", "nacht", "frei", "frei", "frei", "frei", "tag"];

  // ---------------------------------------------------------------- Zustand
  var Z = {
    sprache: "de", geraet: "auto", ansichtPc: "monat",
    ich: null, jahr: null, turnusWahl: null, monat: null,
    cache: {}, token: 0, gescrollt: {}, neuZeichnen: null,
    // Bereich der Titelleiste: "kalender" oder "dienstplan"; Dienstpläne: Abfrage (höchstens 60 s alt) und gewählte Schicht "yyyy-MM-ddT|N"
    bereich: "kalender", dp: null, dpZeit: 0, schicht: null, menueOffen: false
  };
  var mq = window.matchMedia("(max-width: " + GRENZE + "px)");

  function t(schluessel) {
    var s = (TEXTE[Z.sprache] && TEXTE[Z.sprache][schluessel]) || TEXTE.de[schluessel] || schluessel;
    for (var i = 1; i < arguments.length; i++) { s = s.split("{" + (i - 1) + "}").join(String(arguments[i])); }
    return s;
  }

  // Browserspeicher nur für Bequemlichkeit (Sprache, Gerät, Ansicht); kann fehlen oder Fehler werfen
  function lesen(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function schreiben(k, v) { try { if (v == null) { window.localStorage.removeItem(k); } else { window.localStorage.setItem(k, v); } } catch (e) { /* ohne Speicher weiter */ } }
  function sitzungLesen(k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } }
  function sitzungSchreiben(k, v) { try { window.sessionStorage.setItem(k, v); return window.sessionStorage.getItem(k) === v; } catch (e) { return false; } }

  // ---------------------------------------------------------------- DOM-Helfer
  function el(tag, klasse, kinder) {
    var e = document.createElement(tag);
    if (klasse) { e.className = klasse; }
    anhaengen(e, kinder);
    return e;
  }
  function anhaengen(e, k) {
    if (k == null || k === false) { return; }
    if (Array.isArray(k)) { for (var i = 0; i < k.length; i++) { anhaengen(e, k[i]); } return; }
    if (typeof k === "string" || typeof k === "number") { e.appendChild(document.createTextNode(String(k))); return; }
    e.appendChild(k);
  }
  function attr(e, o) {
    for (var n in o) { if (Object.prototype.hasOwnProperty.call(o, n) && o[n] != null && o[n] !== false) { e.setAttribute(n, o[n] === true ? "" : String(o[n])); } }
    return e;
  }
  function knopf(text, titel, aktion, aus) {
    var b = attr(el("button", "knopf", text), { type: "button", title: titel || null });
    if (aus) { b.disabled = true; } else { b.addEventListener("click", aktion); }
    return b;
  }
  function auswahl(optionen, wert, aendern, label) {
    var s = el("select");
    if (label) { s.setAttribute("aria-label", label); }
    optionen.forEach(function (o) {
      var op = el("option", null, o.text);
      op.value = String(o.wert);
      if (String(o.wert) === String(wert)) { op.selected = true; }
      s.appendChild(op);
    });
    s.addEventListener("change", function () { aendern(s.value); });
    return s;
  }
  function seiteErsetzen(klasse, kinder) {
    var b = document.body;
    while (b.firstChild) { b.removeChild(b.firstChild); }
    b.className = klasse;
    anhaengen(b, kinder);
  }

  // ---------------------------------------------------------------- Datum
  function zwei(n) { return (n < 10 ? "0" : "") + n; }
  function isoTag(d) { return d.getFullYear() + "-" + zwei(d.getMonth() + 1) + "-" + zwei(d.getDate()); }
  function heuteIso() { return isoTag(new Date()); }
  function heuteMonat() { return heuteIso().slice(0, 7); }
  function datumAus(iso) { return new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)); }
  function ddmm(iso) { return iso.slice(8, 10) + "." + iso.slice(5, 7) + "."; }
  function ddmmyyyy(iso) { return ddmm(iso) + iso.slice(0, 4); }
  function wochentag(iso) { return WOCHENTAGE[Z.sprache][datumAus(iso).getDay()]; }
  function monatName(m) { return MONATE[Z.sprache][+m.slice(5, 7) - 1] + " " + m.slice(0, 4); }
  function monatKnopf(m) { return MONATE_KURZ[Z.sprache][+m.slice(5, 7) - 1] + " " + m.slice(2, 4); }
  function monateZwischen(von, bis) {
    var l = [], j = +von.slice(0, 4), m = +von.slice(5, 7), ej = +bis.slice(0, 4), em = +bis.slice(5, 7);
    while (j < ej || (j === ej && m <= em)) { l.push(j + "-" + zwei(m)); m++; if (m > 12) { m = 1; j++; } }
    return l;
  }
  function monateJahr(j) { return monateZwischen(j + "-01-01", j + "-12-31"); }
  function zeitpunkt(iso) {
    if (!iso) { return ""; }
    var d = new Date(iso);
    if (isNaN(d.getTime())) { return String(iso); }
    return zwei(d.getDate()) + "." + zwei(d.getMonth() + 1) + "." + d.getFullYear() + " " + zwei(d.getHours()) + ":" + zwei(d.getMinutes());
  }

  // ---------------------------------------------------------------- Server
  function fehler(art, status) { var e = new Error(art); e.art = art; e.status = status || 0; return e; }

  /* Alle Abfragen relativ und mit Cookies derselben Herkunft. Eine Umleitung (Easy Auth leitet eine abgelaufene Sitzung zur
     Anmeldung um) wird nicht verfolgt, sondern als „anmeldung“ gemeldet: fetch kann die Anmeldung bei Entra nicht ausführen. */
  function holen(pfad) {
    return fetch(pfad, { credentials: "same-origin", redirect: "manual", cache: "no-store", headers: { "Accept": "application/json" } })
      .then(function (r) {
        // Vorgangskennung der Anfrage (wie SSAweb): steht in Fehlermeldungen und lässt sich in der Diagnose suchen
        var vg = r.headers && r.headers.get("X-Dienstkalender-Vorgang");
        if (vg) { Z.vorgang = vg; }
        if (r.type === "opaqueredirect" || r.status === 401) { throw fehler("anmeldung", r.status); }
        if (r.ok) { return r.json().catch(function () { throw fehler("server", r.status); }); }
        return r.json().catch(function () { return {}; }).then(function (j) {
          var f = j && j.fehler, e;
          if (r.status === 403 && f === "nicht-eingetragen") { e = fehler("nicht-eingetragen", 403); }
          else if (r.status === 403) { e = fehler("verboten", 403); }
          else if (r.status === 503 && f === "keine-daten") { e = fehler("keine-daten", 503); }
          else { e = fehler("server", r.status); }
          // Abmeldeadresse auch bei einem Fehler, damit ein falsch angemeldetes Konto gewechselt werden kann (Modus AppService)
          if (j && typeof j.abmelden === "string") { e.abmelden = j.abmelden; }
          throw e;
        });
      }, function () { Z.vorgang = null; throw fehler("netz"); });
  }

  function turnusParameter(jahr) {
    if (!Z.ich.alleTurnusse || !Z.turnusWahl) { return null; }
    return Z.turnusWahl === Z.ich.turnus[jahr] ? null : Z.turnusWahl;
  }
  function kalender(jahr, turnus) {
    var schluessel = jahr + "|" + (turnus || "");
    if (!Z.cache[schluessel]) {
      Z.cache[schluessel] = holen("api/kalender?jahr=" + encodeURIComponent(jahr) + (turnus ? "&turnus=" + encodeURIComponent(turnus) : ""))
        .catch(function (e) { delete Z.cache[schluessel]; throw e; });
    }
    return Z.cache[schluessel];
  }

  function istAppService() { return !Z.ich || Z.ich.herkunft === "AppService" || !!Z.ich.abmelden; }

  /* Nur 401 oder eine Umleitung (abgelaufene Anmeldung) lädt im Modus AppService die ganze Seite neu, damit Easy Auth zur Anmeldung
     umleitet (höchstens einmal je Minute, damit keine Schleife entsteht). Ein Netzfehler lädt nie neu: Mit redirect "manual" kommt
     die Umleitung von Easy Auth nie als Netzfehler an, und ohne Netz zeigte der Browser nur seine eigene Fehlerseite. Netzfehler
     beim Laden eines Kalenders zeigen zeigePc/zeigeMobil als Hinweis in der Seite; hier landen nur Fehler vor /api/ich. */
  function fehlerBehandeln(e) {
    var art = e && e.art;
    if (!Z.ich && e && typeof e.abmelden === "string") { Z.abmeldenFehler = e.abmelden; }
    if (art === "nicht-eingetragen") { meldungsSeite("nichtEingetragen", "nichtEingetragenZusatz", false); return; }
    if (art === "keine-daten") { meldungsSeite("keineDaten", "keineDatenZusatz", true); return; }
    if (art === "anmeldung" && istAppService()) {
      var jetzt = Date.now(), letzte = +(sitzungLesen(SPEICHER.neu) || 0);
      if (jetzt - letzte > 60000 && sitzungSchreiben(SPEICHER.neu, String(jetzt))) { window.location.reload(); return; }
      meldungsSeite("anmeldungAbgelaufen", "neuLadenZusatz", true);
      return;
    }
    meldungsSeite(art === "anmeldung" ? "anmeldungAbgelaufen" : "nichtErreichbar", null, true);
  }
  // Netz- oder Serverfehler beim Laden eines Kalenders: Hinweis in der Seite, Leiste und zwischengespeicherte Monate bleiben erreichbar
  function istVoruebergehend(e) { return e && (e.art === "netz" || e.art === "server"); }
  function hinweisNichtErreichbar() {
    return [el("span", null, t("nichtErreichbar")), " ", Z.vorgang ? el("span", "vorgang", t("vorgangX", Z.vorgang)) : null, " ",
      knopf(t("erneut"), null, function () { zeigen(); })];
  }

  // ---------------------------------------------------------------- gemeinsame Teile
  function marke() {
    var logo = attr(el("span", "kopf-logo"), { "aria-hidden": "true" });
    LOGO.forEach(function (f) { logo.appendChild(el("i", f)); });
    return el("span", "marke", [logo, el("b", null, t("titel"))]);
  }
  function sprachwahl() {
    var g = attr(el("span", "sprachwahl"), { role: "group", "aria-label": t("sprache") });
    [["de", "DE", "Deutsch"], ["it", "IT", "Italiano"]].forEach(function (s) {
      var b = attr(el("button", null, s[1]), { type: "button", lang: s[0], title: s[2], "aria-pressed": Z.sprache === s[0] ? "true" : "false" });
      b.addEventListener("click", function () {
        if (Z.sprache === s[0]) { return; }
        Z.sprache = s[0];
        schreiben(SPEICHER.sprache, s[0]);
        if (Z.neuZeichnen) { Z.neuZeichnen(); } else if (Z.ich) { zeigen(); }
      });
      g.appendChild(b);
    });
    return g;
  }
  // Abmeldeadresse aus /api/ich, sonst aus der Fehlerantwort von /api/ich (nicht eingetragen, keine Daten)
  function abmeldeAdresse() {
    var a = (Z.ich && Z.ich.abmelden) || Z.abmeldenFehler;
    // nur eine Adresse derselben Herkunft (beginnt mit einem Schrägstrich), keine fremden Ziele
    if (typeof a !== "string" || a.charAt(0) !== "/" || a.charAt(1) === "/" || a.charAt(1) === "\\") { return null; }
    return a;
  }
  function abmelden(klasse) {
    var a = abmeldeAdresse();
    return a ? attr(el("a", klasse || "tl-abmelden", t("abmelden")), { href: a }) : null;
  }
  function standText() {
    var s = Z.ich && Z.ich.stand;
    if (!s || !(s.erstellt || s.empfangen)) { return null; }
    return { text: t("stand", zeitpunkt(s.erstellt || s.empfangen)), titel: t("standTitel", zeitpunkt(s.erstellt) || "–", zeitpunkt(s.empfangen) || "–") };
  }
  function geraetWahl() {
    return auswahl([{ wert: "auto", text: t("automatisch") }, { wert: "pc", text: t("pc") }, { wert: "mobil", text: t("handy") }], Z.geraet, function (v) {
      Z.geraet = v === "pc" || v === "mobil" ? v : "auto";
      schreiben(SPEICHER.geraet, Z.geraet === "auto" ? null : Z.geraet);
      zeigen();
    }, t("geraet"));
  }
  function logoAllein() {
    var logo = attr(el("span", "kopf-logo"), { "aria-hidden": "true" });
    LOGO.forEach(function (f) { logo.appendChild(el("i", f)); });
    return el("span", "marke", logo);
  }
  // Umschalter Dienstkalender | Dienstplan (wie das Hauptmenü von SSAweb); am Handy kurz „Kalender | Dienstplan“
  function bereichWechseln(b) {
    if (Z.bereich === b) { return; }
    Z.bereich = b === "dienstplan" ? "dienstplan" : "kalender";
    Z.menueOffen = false;
    schreiben(SPEICHER.bereich, Z.bereich);
    adresseSetzen();
    zeigen();
  }
  function bereichsMenue(klasse, kurz) {
    var nav = attr(el("nav", klasse), { "aria-label": t("bereiche") });
    [["kalender", kurz ? t("kalenderKurz") : t("titel")], ["dienstplan", t("dienstplan")]].forEach(function (x) {
      var b = attr(el("button", null, x[1]), { type: "button", "aria-current": Z.bereich === x[0] ? "page" : null });
      b.addEventListener("click", function () { bereichWechseln(x[0]); });
      nav.appendChild(b);
    });
    return nav;
  }
  function titelleistePc() {
    var st = standText(), rechts = el("div", "tl-rechts");
    if (Z.ich && Z.ich.name) { rechts.appendChild(el("span", "tl-name", Z.ich.name)); }
    if (st) { rechts.appendChild(attr(el("span", "tl-stand", st.text), { title: st.titel })); }
    if (Z.ich && Z.ich.diagnose) { rechts.appendChild(attr(el("a", "tl-diagnose", t("diagnose")), { href: "#diagnose" })); }
    rechts.appendChild(sprachwahl());
    anhaengen(rechts, abmelden());
    // ohne Anmeldung/Eintrag (Meldungsseiten) nur Logo und Name, sonst Logo und Umschalter
    var links = Z.ich ? el("div", "tl-links", [logoAllein(), bereichsMenue("tl-menue", false)]) : marke();
    return el("header", "titelleiste", [links, rechts]);
  }
  // Handy: Logo, Umschalter, (erzwungenes Gerät), Sprache und ein Menü mit Stand und Abmelden
  function titelMobil() {
    var geraet = el("span", "dk-geraet", geraetWahl());
    geraet.hidden = Z.geraet === "auto";
    var rechts = el("span", "tl-rechts", [geraet, sprachwahl()]);
    var ab = abmelden("dk-menue-eintrag"), st = standText();
    if (ab || st) {
      var k = attr(el("button", "dk-menue-knopf", "⋮"), { type: "button", title: t("menue"), "aria-label": t("menue"), "aria-expanded": Z.menueOffen ? "true" : "false" });
      k.addEventListener("click", function () { Z.menueOffen = !Z.menueOffen; zeigen(); });
      rechts.appendChild(k);
      if (Z.menueOffen) {
        rechts.appendChild(el("div", "dk-menue", [st ? attr(el("span", "dk-menue-stand", st.text), { title: st.titel }) : null,
          Z.ich && Z.ich.diagnose ? attr(el("a", "dk-menue-eintrag", t("diagnose")), { href: "#diagnose" }) : null, ab]));
      }
    }
    return el("div", "dk-titel", [el("span", "marke", [logoAllein().firstChild, bereichsMenue("mob-menue", true)]), rechts]);
  }
  // Meldung statt des Kalenders; Texte als Schlüssel, damit die Sprachwahl die Meldung neu zeichnen kann
  function meldungsSeite(textSchluessel, zusatzSchluessel, mitNeuLaden) {
    Z.token++;
    Z.neuZeichnen = function () { meldungsSeite(textSchluessel, zusatzSchluessel, mitNeuLaden); };
    document.documentElement.lang = Z.sprache;
    document.title = t("titel");
    var karte = el("div", "meldung-karte", [el("h2", null, t(textSchluessel)), zusatzSchluessel ? el("p", null, t(zusatzSchluessel)) : null,
      Z.vorgang ? el("p", "vorgang", t("vorgangX", Z.vorgang)) : null]);
    // Ohne /api/ich steht die Abmeldung zusätzlich auf der Karte, damit ein falsch angemeldetes Konto gewechselt werden kann
    var abm = Z.ich ? null : abmelden("knopf");
    if (abm && textSchluessel === "nichtEingetragen") { karte.appendChild(el("p", null, t("kontoWechseln"))); }
    if (mitNeuLaden || abm) {
      karte.appendChild(el("div", "knoepfe", [abm, mitNeuLaden ? knopf(t("neuLaden"), null, function () { window.location.reload(); }) : null]));
    }
    seiteErsetzen("ansicht-meldung", [titelleistePc(), el("main", "meldung-seite", karte)]);
  }
  // Scrollstand des bisherigen Rahmens, wenn er denselben Inhalt zeigt, sonst null
  function gleicheStelle(selektor, schluessel) {
    var alt = document.querySelector(selektor);
    return alt && alt.getAttribute("data-inhalt") === schluessel ? alt.scrollTop : null;
  }
  function scrollenZu(rahmen, ziel, versatz) {
    if (!rahmen || !ziel) { return; }
    rahmen.scrollTop += ziel.getBoundingClientRect().top - rahmen.getBoundingClientRect().top - (versatz || 0);
  }

  // ---------------------------------------------------------------- fachliche Darstellung
  function eigen(x) { return Z.ich && Z.ich.p != null && x && x.p === Z.ich.p; }
  function kachel(x, titel) {
    var k = el("span", "uk-k" + (eigen(x) ? " eigen" : "") + (x.weg ? " weg" : ""), x.n || "");
    if (titel) { k.title = titel; }
    return k;
  }
  /* Tooltip einer Kachel wie SSAweb (Zeitraum): Art und, wenn vorhanden, der ganze Zeitraum „07.12.–11.12.2026“; nie ein Grund */
  var ISO_DATUM = /^\d{4}-\d{2}-\d{2}$/;
  function mitZeitraum(was, x) {
    return was + (ISO_DATUM.test(x.von || "") && ISO_DATUM.test(x.bis || "") ? " " + ddmm(x.von) + "–" + ddmmyyyy(x.bis) : "");
  }
  function urlaubKacheln(tag) {
    var l = (tag.u || []).map(function (u) { return kachel(u, mitZeitraum(t("urlaub"), u)); });
    for (var i = (tag.u || []).length; i < (tag.maxU || 0); i++) { l.push(attr(el("span", "uk-k frei"), { title: t("freierPlatz") })); }
    return l;
  }
  function auslasserKacheln(tag) { return (tag.a || []).map(function (a) { return kachel(a, mitZeitraum(a.weg ? t("kachelAuslasserWeg") : t("auslasser"), a)); }); }
  function abwesendKacheln(tag) { return (tag.ab || []).map(function (o) { return kachel(o, mitZeitraum(t("kachelAbwesend"), o)); }); }

  function dienstFeld(s) {
    if (!s) { return null; }
    return attr(el("span", "uk-d " + (s === "T" ? "t" : "n"), s), { title: s === "T" ? t("tagdienst") : t("nachtdienst") });
  }
  /* Status: Personal nur bei Unterbesetzung (rot) oder genau erreicht (schwarz); Funktionen als Chip nur mit Bezeichnung,
     rot nicht erfüllt, schwarz genau erfüllt, sonst nicht gezeigt. */
  function personal(tag) {
    var st = tag.st;
    if (!tag.s || !st || typeof st.anw !== "number" || typeof st.min !== "number" || st.anw > st.min) { return null; }
    return attr(el("span", "uk-st" + (st.anw < st.min ? " rot" : ""), st.anw + "/" + st.min), { title: t("anwesendMin", st.anw, st.min) });
  }
  function funktionArt(f) {
    var zahlen = typeof f.ist === "number" && typeof f.min === "number";
    var fehlt = !!f.unter || (zahlen && f.ist < f.min);
    return { fehlt: fehlt, genau: !fehlt && zahlen && f.ist === f.min, zahlen: zahlen };
  }
  function funktionen(tag, nurFehlende, mitZahl) {
    if (!tag.s) { return []; }
    var l = [];
    (tag.fk || []).forEach(function (f) {
      var a = funktionArt(f);
      if (nurFehlende === true ? !a.fehlt : nurFehlende === false ? !a.genau : !(a.fehlt || a.genau)) { return; }
      // f.text kommt deutsch aus SSAweb; italienisch daher aus Kürzel und Zahlen („Maschinist 3 su almeno 4“)
      var titel = Z.sprache === "it"
        ? (f.k || "") + (a.zahlen ? " " + t("fkZahl", f.ist, f.min) : "")
        : (f.text || f.k || "") + (mitZahl && a.zahlen ? t("istSoll", f.ist, f.min) : "");
      l.push(attr(el("span", "uk-fk" + (a.fehlt ? " rot" : ""), f.k || ""), { title: titel }));
    });
    return l;
  }
  function aushilfeText(tag) {
    if (!tag.s) { return ""; }
    var teile = [];
    if (tag.hE > 0) { teile.push(t("aushilfeEigen", tag.hE)); }
    if (tag.hA > 0) { teile.push(t("aushilfeAndere", tag.hA)); }
    return teile.join(" · ");
  }

  function schichtText(s) { return s === "T" ? t("tagdienst") : s === "N" ? t("nachtdienst") : (s || ""); }
  function zusatzText(z) {
    if (!z) { return null; }
    if (z === "Auslasser gestrichen") { return t("auslasserGestrichen"); }
    var ab = /^ab (\d{1,2}:\d{2})$/.exec(z);
    return ab ? t("abZeit", ab[1]) : z;
  }
  function bezeichnung(e) {
    var b = e.bez || {};
    return b[Z.sprache] || b.de || b.it || e.kz || t("abwesenheit");
  }
  function turnusZusatz(e) { return e.turnus ? t("turnusX", e.turnus) : null; }

  // Text der Spalte „Mein Dienst“ (PC, wie Urlaubsplan.cs Eigenes.Text, Abwesenheit mit offizieller Bezeichnung)
  function ichText(e) {
    var z = zusatzText(e.zusatz), tu = turnusZusatz(e);
    switch (e.art) {
      case "abwesend": return bezeichnung(e);
      case "dienst": return schichtText(e.s) + (z ? " (" + z + ")" : "") + (tu ? " · " + tu : "");
      case "mehrstunden": return t("mehrstunden") + " " + schichtText(e.s) + (tu ? " · " + tu : "");
      case "aushilfe": return t("aushilfe") + " " + schichtText(e.s) + (tu ? " · " + tu : "");
      case "fortbildung": return (e.titel || t("fortbildung")) + (z ? " " + z : "");
      case "flughafen": return t("flughafen") + (z ? " " + z : "");
      case "flughafen-abwesend": return t("flughafen") + (z ? " " + z : "") + " (" + t("eingeteiltAbwesend") + ")";
      case "bsw": return t("bswKurz") + (z ? " " + z : "");
      default: return e.titel || z || "";
    }
  }

  // Gründe der Handyansicht (wie DienstkalenderMobil.aspx.cs Gruende): Kürzel, Bezeichnung oben, Zusatz darunter
  function gruende(eigene) {
    return (eigene || []).map(function (e) {
      var z = zusatzText(e.zusatz), tu = turnusZusatz(e), g = { art: e.art };
      switch (e.art) {
        case "abwesend": g.titel = bezeichnung(e); g.kuerzel = e.kz || null; break;
        case "dienst": g.schicht = e.s; g.titel = t("dienst"); g.zusatz = (tu || "") + (tu && z ? " · " : "") + (z || "") || null; break;
        case "mehrstunden": g.schicht = e.s; g.titel = t("mehrstunden"); g.zusatz = tu; break;
        case "aushilfe": g.schicht = e.s; g.titel = t("aushilfe"); g.zusatz = tu; break;
        case "fortbildung":
          g.kz = e.kz || "F"; g.kzKlasse = /^(m|a|az)$/.test(e.kzKlasse || "") ? e.kzKlasse : "az";
          g.titel = e.titel || t("fortbildung"); g.zusatz = z; break;
        case "flughafen": g.kz = "✈"; g.kzKlasse = "fl"; g.titel = t("flughafendienst"); g.zusatz = z; break;
        case "flughafen-abwesend": g.kz = "✈!"; g.kzKlasse = "fl-ab"; g.titel = t("flughafendienst"); g.zusatz = (z ? z + ", " : "") + t("eingeteiltAbwesend"); break;
        case "bsw": g.kz = "BSW"; g.kzKlasse = "bsw"; g.titel = t("bsw"); g.zusatz = z; break;
        default: g.titel = e.titel || z || ""; break;
      }
      g.anwesend = e.art !== "abwesend" && e.art !== "flughafen-abwesend";
      return g;
    });
  }

  // ---------------------------------------------------------------- Ansicht wählen
  function ansicht() {
    if (Z.geraet === "pc" || Z.geraet === "mobil") { return Z.geraet; }
    return mq.matches ? "mobil" : "pc";
  }
  function zeigen() {
    var token = ++Z.token;
    Z.neuZeichnen = null;
    document.documentElement.lang = Z.sprache;
    if (Z.bereich === "diagnose") { zeigeDiagnose(token); return; }
    if (Z.bereich === "dienstplan") { zeigeDienstplan(token); return; }
    if (ansicht() === "mobil") { zeigeMobil(token); } else { zeigePc(token); }
  }
  // #dienstplan bzw. #dienstplan/2026-11-30N → Treffer (Schicht in Z.schicht übernommen), sonst null
  function adresseLesen() {
    var h = /^#dienstplan(?:\/(\d{4}-\d{2}-\d{2}[TN]))?$/.exec(window.location.hash || "");
    if (h && h[1]) { Z.schicht = h[1]; }
    return h;
  }
  // Adresse: #dienstplan bzw. #dienstplan/2026-11-30N (Lesezeichen, Neu laden); der Kalender ohne Zusatz
  function adresseSetzen() {
    var h = Z.bereich === "diagnose" ? "#diagnose" : Z.bereich === "dienstplan" ? "#dienstplan" + (Z.schicht ? "/" + Z.schicht : "") : "";
    try { history.replaceState(null, "", window.location.pathname + window.location.search + h); } catch (e) { /* ohne History weiter */ }
  }

  // ---------------------------------------------------------------- PC: „Kalenderfarben“
  function zeigePc(token) {
    var jahr = Z.jahr, turnus = turnusParameter(jahr);
    kalender(jahr, turnus).then(function (d) {
      if (token === Z.token) { bauePc(d, null); }
    }, function (e) {
      if (token !== Z.token) { return; }
      if (e.art === "verboten") { bauePc(null, t("verboten")); }
      else if (e.art === "nicht-eingetragen") { bauePc(null, turnus ? t("keineTurnusDaten", turnus) : t("nichtEingetragenJahr")); }
      else if (istVoruebergehend(e)) { bauePc(null, hinweisNichtErreichbar()); }
      else { fehlerBehandeln(e); }
    });
  }

  function jahrWechseln(j) {
    j = +j;
    var m = Z.monat ? j + "-" + Z.monat.slice(5, 7) : j + "-01";
    Z.jahr = j; Z.monat = m; Z.gescrollt = {};
    zeigen();
  }
  function monatWechseln(m) {
    var j = +m.slice(0, 4);
    if (j !== Z.jahr && Z.ich.jahre.indexOf(j) >= 0) { Z.jahr = j; }
    Z.monat = m;
    zeigen();
  }
  // Nachbarmonat über alle Jahre des Pakets (am Rand null)
  function nachbarMonat(m, schritt, monateAlle) {
    var i = monateAlle.indexOf(m) + schritt;
    return i >= 0 && i < monateAlle.length ? monateAlle[i] : null;
  }
  function alleMonate(jahre) {
    var l = [];
    jahre.forEach(function (j) { l = l.concat(monateJahr(j)); });
    return l;
  }

  function bauePc(d, hinweis) {
    var ich = Z.ich, jahrAnsicht = Z.ansichtPc === "jahr";
    var monate = d && d.von && d.bis ? monateZwischen(d.von, d.bis) : monateJahr(Z.jahr);
    if (!Z.monat || monate.indexOf(Z.monat) < 0) { Z.monat = monate.indexOf(heuteMonat()) >= 0 ? heuteMonat() : monate[0]; }
    var turnus = d ? d.turnus : (Z.turnusWahl || ich.turnus[Z.jahr] || "");
    document.title = t("titel") + (turnus ? " " + t("turnusX", turnus) : "") + (jahrAnsicht ? " " + Z.jahr : " " + monatName(Z.monat));

    // Leiste wie SSAweb: Turnus (nur mit Recht auf alle Turnusse), Jahr, Ansicht, Gerät, Monat
    var leiste = attr(el("div", "werkzeug uk-leiste"), { id: "filter" });
    if (ich.alleTurnusse && ich.turnusse.length) {
      leiste.appendChild(el("label", null, [t("turnus") + " ", auswahl(ich.turnusse.map(function (k) { return { wert: k, text: k }; }), turnus, function (v) {
        Z.turnusWahl = v; Z.gescrollt = {}; zeigen();
      })]));
    }
    if (ich.jahre.length > 1) {
      leiste.appendChild(el("label", null, [t("jahr") + " ", auswahl(ich.jahre.map(function (j) { return { wert: j, text: j }; }), Z.jahr, jahrWechseln)]));
    }
    leiste.appendChild(el("label", null, [t("ansicht") + " ", auswahl([{ wert: "jahr", text: t("jahr") }, { wert: "monat", text: t("persoenlich") }], Z.ansichtPc, function (v) {
      Z.ansichtPc = v === "jahr" ? "jahr" : "monat"; schreiben(SPEICHER.ansicht, Z.ansichtPc); Z.gescrollt = {}; zeigen();
    })]));
    leiste.appendChild(el("label", null, [t("geraet") + " ", geraetWahl()]));

    var rahmen = null;
    if (!jahrAnsicht) {
      var monateAlle = alleMonate(ich.jahre), vor = nachbarMonat(Z.monat, -1, monateAlle), nach = nachbarMonat(Z.monat, 1, monateAlle);
      leiste.appendChild(el("span", "uk-monatwahl", [t("monat") + " ",
        knopf("‹", t("vorher"), function () { monatWechseln(vor); }, !vor), " ",
        auswahl(monate.map(function (m) { return { wert: m, text: monatName(m) }; }), Z.monat, monatWechseln, t("monat")), " ",
        knopf("›", t("nachher"), function () { monatWechseln(nach); }, !nach)]));
      var hm = heuteMonat();
      if (monateAlle.indexOf(hm) >= 0 && hm !== Z.monat) { leiste.appendChild(knopf(t("heute"), null, function () { monatWechseln(hm); })); }
    } else if (d) {
      // Ausnahme wie SSAweb: in der Jahresansicht alle Monate als Knöpfe, die in der Tabelle zum Monat springen
      var knoepfe = attr(el("span", "uk-monatknoepfe", t("monat") + " "), { "aria-label": t("zumMonat") });
      monate.forEach(function (m) {
        knoepfe.appendChild(knopf(monatKnopf(m), monatName(m), function () { scrollenZu(rahmen, document.getElementById("m-" + m), 33); }));
      });
      leiste.appendChild(knoepfe);
    }

    var seite = el("div", "seite mit-rahmen dienstkalender", [
      el("div", "seiten-kopf", [el("h2", null, t("titel")), el("p", null, t("erklaerung"))]),
      leiste
    ]);
    if (hinweis) { seite.appendChild(attr(el("div", "ah ah-warn", hinweis), { id: "hinweis" })); }

    var schluessel = "pc|" + (jahrAnsicht ? Z.jahr : Z.monat) + "|" + turnus;
    if (d) {
      var tage = (d.tage || []).filter(function (tag) { return jahrAnsicht || tag.d.slice(0, 7) === Z.monat; });
      rahmen = attr(el("div", "kalender-rahmen uk-rahmen", tabellePc(tage, jahrAnsicht)), { "data-inhalt": schluessel });
      seite.appendChild(rahmen);
      seite.appendChild(legende(jahrAnsicht));
    }

    var altPos = gleicheStelle(".uk-rahmen", schluessel);
    seiteErsetzen("ansicht-pc", [titelleistePc(), el("main", null, seite)]);

    // gleicher Inhalt neu gezeichnet (Sprache, Gerät): Stelle behalten; sonst beim ersten Zeigen Jahresansicht zum laufenden
    // Monat, persönliche Ansicht den heutigen Tag in den sichtbaren Bereich
    if (d && altPos !== null) { rahmen.scrollTop = altPos; }
    else if (d) {
      if (!Z.gescrollt[schluessel]) {
        Z.gescrollt[schluessel] = true;
        if (jahrAnsicht) { scrollenZu(rahmen, document.getElementById("m-" + heuteMonat()), 33); }
        else {
          var hz = document.getElementById("d-" + heuteIso());
          if (hz && hz.getBoundingClientRect().bottom > rahmen.getBoundingClientRect().bottom) { scrollenZu(rahmen, hz, rahmen.clientHeight / 2); }
        }
      }
    }
  }

  function tabellePc(tage, jahrAnsicht) {
    var spalten = jahrAnsicht ? 6 : 8, heute = heuteIso();
    var kopf = el("tr", null, [el("th", "g", t("datum")), el("th", "g", t("dienst")), el("th", "g", t("status")),
      jahrAnsicht ? null : [el("th", "g", t("ich")), el("th", "g", t("aushilfe"))],
      el("th", "s-url", t("urlaub")), el("th", "s-aus", t("auslasser")), el("th", "s-abw", t("abwesend"))]);
    var koerper = el("tbody"), monatVorher = null;
    tage.forEach(function (tag) {
      var m = tag.d.slice(0, 7);
      if (m !== monatVorher) {
        monatVorher = m;
        koerper.appendChild(attr(el("tr", "uk-mon", attr(el("th", null, monatName(m)), { colspan: spalten })), { id: "m-" + m }));
      }
      var rot = datumAus(tag.d).getDay() === 0 || !!tag.f;
      var zeile = attr(el("tr", (tag.s ? (tag.s === "T" ? "d-t" : "d-n") : "aus") + (tag.d === heute ? " heute" : "")), { id: "d-" + tag.d });
      zeile.appendChild(el("td", "g datum", [el("span", "uk-wt" + (rot ? " rot" : ""), wochentag(tag.d)), " ", el("span", "uk-dm" + (rot ? " rot" : ""), ddmm(tag.d))]));
      zeile.appendChild(el("td", "g", dienstFeld(tag.s)));
      zeile.appendChild(el("td", "g status", [personal(tag), funktionen(tag, null, true)]));
      if (!jahrAnsicht) {
        zeile.appendChild(el("td", "g ich", (tag.eigene || []).map(function (e) { return el("span", "uk-ich ich-" + String(e.art || "").replace(/[^a-z-]/g, ""), ichText(e)); })));
        zeile.appendChild(attr(el("td", "g aushilfe", aushilfeText(tag)), { title: t("aushilfeTitel") }));
      }
      zeile.appendChild(el("td", "s-url urlaub", tag.s ? urlaubKacheln(tag) : null));
      zeile.appendChild(el("td", "s-aus kacheln", tag.s ? auslasserKacheln(tag) : null));
      zeile.appendChild(el("td", "s-abw kacheln", tag.s ? abwesendKacheln(tag) : null));
      koerper.appendChild(zeile);
    });
    return attr(el("table", "uk-tab" + (jahrAnsicht ? " jahr" : ""), [el("thead", null, kopf), koerper]), { id: "kalender" });
  }

  function legende(jahrAnsicht) {
    var teile = [
      el("span", "uk-k frei"), el("span", null, t("freierPlatz")),
      el("span", "uk-k eigen", t("name")), el("span", null, t("eigenerEintrag")),
      el("span", "uk-k weg", t("name")), el("span", null, t("gestrichen")), el("br"),
      el("span", null, t("legStatus")), el("span", null, t("legAbwesend"))
    ];
    if (!jahrAnsicht) { teile.push(el("span", null, t("legIch")), el("span", null, t("legAushilfe"))); }
    var p = attr(el("p", "legende-zeile klein"), { id: "legende" });
    teile.forEach(function (x, i) { if (i > 0) { p.appendChild(document.createTextNode(" ")); } p.appendChild(x); });
    return p;
  }

  // ---------------------------------------------------------------- Handy
  // Immer der eigene Turnus; Monate aller Jahre, in denen die Person einen Turnus hat
  function mobilJahre() {
    var j = Z.ich.jahre.filter(function (x) { return !!Z.ich.turnus[x]; });
    return j.length ? j : Z.ich.jahre.slice();
  }
  function zeigeMobil(token) {
    var monate = alleMonate(mobilJahre());
    if (!Z.monat || monate.indexOf(Z.monat) < 0) { Z.monat = monate.indexOf(heuteMonat()) >= 0 ? heuteMonat() : monate[0]; }
    var jahr = +Z.monat.slice(0, 4);
    if (Z.ich.jahre.indexOf(jahr) >= 0) { Z.jahr = jahr; }
    kalender(jahr, null).then(function (d) {
      if (token === Z.token) { baueMobil(d, null, monate); }
    }, function (e) {
      if (token !== Z.token) { return; }
      if (e.art === "nicht-eingetragen" || e.art === "verboten") { baueMobil(null, t("nichtEingetragenJahr"), monate); }
      else if (istVoruebergehend(e)) { baueMobil(null, hinweisNichtErreichbar(), monate); }
      else { fehlerBehandeln(e); }
    });
  }

  function baueMobil(d, hinweis, monate) {
    var m0 = Z.monat, vor = nachbarMonat(m0, -1, monate), nach = nachbarMonat(m0, 1, monate), hm = heuteMonat(), heute = heuteIso();
    document.title = t("titel") + " " + monatName(m0);

    // Titelleiste mit Umschalter (titelMobil); Kopf wie im Dienstplan: Monat, Stand und rechts „Heute“
    var titel = titelMobil();
    var st = standText();
    // Kopf je Monat; die Köpfe der Nachbarmonate wandern beim Wischen mit (kopfKarussell, Wunsch 04.12.2026)
    var kopf = kopfKarussell(function (r) {
      var m = r < 0 ? vor : r > 0 ? nach : m0;
      if (!m) { return null; }
      var k = el("div", "dk-monat mob-kopf", [
        el("span", null, [el("b", null, monatName(m)), st ? attr(el("span", "zeit", st.text), { title: st.titel }) : null]),
        knopf(t("heute"), null, function () { Z.monat = hm; zeigen(); }, m === hm || monate.indexOf(hm) < 0)]);
      k.lastChild.className = "knopf kopf-jetzt";
      return k;
    });

    // Bühne mit drei Tafeln wie im Dienstplan (Wunsch 04.12.2026): voriger Monat links, gezeigter, nächster rechts; beim Wischen
    // schiebt sich der Nachbarmonat schon während der Bewegung herein. Nachbarmonate eines anderen Jahres kommen aus dessen
    // Kalender, sobald er geladen ist.
    var mitte = attr(el("div", "tafel kal-tafel"), { "data-r": "0", "data-inhalt": "mobil|" + m0 + (d ? "" : "|leer") });
    if (hinweis) { mitte.appendChild(el("div", "hinweis-zeile", hinweis)); }
    var heuteZeile = monatZeilen(mitte, d, m0, heute);
    var links = attr(el("div", "tafel kal-tafel"), { "data-r": "-1" }), rechts = attr(el("div", "tafel kal-tafel"), { "data-r": "1" });
    [[links, vor], [rechts, nach]].forEach(function (x) { if (x[1]) { nachbarFuellen(x[0], x[1], d, heute); } });
    var spur = el("div", "spur", [links, mitte, rechts]);
    var liste = attr(el("div", "dk-liste buehne kal-buehne", spur), { id: "dkListe" });

    // Fußzeile: Monatsstreifen wie der Schichtstreifen des Dienstplans (waagrecht schiebbar, gewählter Monat in der Mitte)
    var streifen = attr(el("div", "streifen"), { role: "group", "aria-label": t("monat") });
    monate.forEach(function (m) {
      var b = attr(el("button", "st-chip mon" + (m === m0 ? " an" : ""), [el("small", null, m.slice(0, 4)), el("b", null, MONATE_KURZ[Z.sprache][+m.slice(5, 7) - 1])]),
        { type: "button", title: monatName(m), "aria-current": m === m0 ? "true" : null });
      b.addEventListener("click", function () { Z.monat = m; zeigen(); });
      streifen.appendChild(b);
    });
    var unten = el("div", "dk-unten dk-streifen", streifen);

    var seite = attr(el("div", "seite dk-mobil", [titel, kopf.el, liste, unten]), { "data-dk-ansicht": "mobil" });
    var altPos = gleicheStelle(".kal-tafel[data-r=\"0\"]", mitte.getAttribute("data-inhalt"));
    seiteErsetzen("ansicht-mobil", el("main", null, seite));
    streifenMitte(streifen);

    karussell(liste, [spur, kopf.spur], function (r) {
      var ziel = r > 0 ? nach : vor;
      return ziel ? function () { Z.monat = ziel; zeigen(); } : null;
    });
    // gleicher Monat neu gezeichnet: Stelle behalten; sonst den heutigen Tag beim ersten Zeigen des Monats in die Mitte holen
    if (altPos !== null) { mitte.scrollTop = altPos; }
    else if (heuteZeile && !Z.gescrollt["mobil|" + m0]) {
      Z.gescrollt["mobil|" + m0] = true;
      scrollenZu(mitte, heuteZeile, Math.max(0, mitte.clientHeight / 2 - 40));
    }
  }

  // Zeilen eines Monats in eine Tafel; gibt die Zeile von heute zurück (oder null)
  function monatZeilen(tafel, d, m, heute) {
    var heuteZeile = null;
    ((d && d.tage) || []).filter(function (tag) { return tag.d.slice(0, 7) === m; }).forEach(function (tag) {
      var z = zeileMobil(tag, tag.d === heute);
      if (tag.d === heute) { heuteZeile = z; }
      tafel.appendChild(z);
    });
    return heuteZeile;
  }
  // Nachbarmonat: im selben Jahr aus den gezeigten Daten, sonst aus dem (zwischengespeicherten oder nachgeladenen) Kalender des Jahres
  function nachbarFuellen(tafel, m, d, heute) {
    var j = +m.slice(0, 4);
    if (d && d.tage && d.tage.some(function (tag) { return tag.d.slice(0, 7) === m; })) { monatZeilen(tafel, d, m, heute); return; }
    if (Z.ich.jahre.indexOf(j) < 0) { return; }
    kalender(j, null).then(function (dd) { if (tafel.isConnected && !tafel.firstChild) { monatZeilen(tafel, dd, m, heute); } }, function () { /* Nachbar bleibt leer */ });
  }

  function zeileMobil(tag, istHeute) {
    var gs = gruende(tag.eigene), da = gs.some(function (g) { return g.anwesend; });
    var rot = datumAus(tag.d).getDay() === 0 || !!tag.f;
    var kl = (da ? "da" : "grau") + (gs.length ? " mit" : " ohne") + (istHeute ? " heute" : "");
    var inhalt = [
      el("b", "dk-dat" + (rot ? " rot" : ""), [el("span", "dk-wt", wochentag(tag.d)), el("span", "dk-dm", ddmm(tag.d))]),
      el("span", "dk-gruende", gs.map(grundMobil)),
      el("span", "dk-rechts", funktionen(tag, true, false))
    ];
    if (!tag.s) { return el("div", "dk-zeile " + kl, inhalt); }

    var auf = el("div", "dk-auf");
    var genau = funktionen(tag, false, false);
    if (genau.length) { auf.appendChild(zeileAuf(t("minimum"), "dk-min", genau)); }
    var url = urlaubKacheln(tag);
    auf.appendChild(zeileAuf(t("urlaub"), "s-url", url.length ? url : el("span", "leise", "–")));
    if ((tag.a || []).length) { auf.appendChild(zeileAuf(t("auslasser"), "s-aus", auslasserKacheln(tag))); }
    if ((tag.ab || []).length) { auf.appendChild(zeileAuf(t("abwesend"), "s-abw", abwesendKacheln(tag))); }
    var hilfe = aushilfeText(tag);
    if (hilfe) { auf.appendChild(zeileAuf(t("aushilfe"), "leise", hilfe)); }

    var det = el("details", kl, [el("summary", null, inhalt), auf]);
    if (istHeute) { det.open = true; }
    return det;
  }
  function zeileAuf(label, klasse, inhalt) { return el("div", "dk-z", [el("span", "dk-l", label), el("span", "dk-w " + klasse, inhalt)]); }

  function grundMobil(g) {
    var kz;
    if (g.schicht) { kz = el("span", "uk-d " + (g.schicht === "T" ? "t" : "n"), g.schicht); }
    else if (g.kz) { kz = el("span", "uk-d dk-kz kz-" + g.kzKlasse, g.kz); }
    else { kz = el("span", "uk-d leer"); }
    var text = el("span", "dk-gt", [el("span", "dk-g1", g.titel || ""), g.zusatz ? el("span", "dk-g2", g.zusatz) : null]);
    if (g.kuerzel) { text.title = g.kuerzel; }
    return el("span", "dk-grund g-" + String(g.art || "").replace(/[^a-z-]/g, ""), [kz, text]);
  }

  // ---------------------------------------------------------------- Dienstplan (seit 30.11.2026)
  // Daten aus api/dienstplaene (alle Turnusse, Fenster von–bis). Alle Schichten des Fensters erscheinen im Streifen, solche ohne
  // Plan grau mit „–“. PC: Streifen über dem Plan; Handy: Kopf mit „Jetzt“, Karten als Karussell, Streifen unten.
  var WT_LANG = {
    de: ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"],
    it: ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"]
  };
  function dienstplaene() {
    if (!Z.dp || Date.now() - Z.dpZeit > 60000) {
      Z.dpZeit = Date.now();
      Z.dp = holen("api/dienstplaene").catch(function (e) { Z.dp = null; throw e; });
    }
    return Z.dp;
  }
  function tagVersatz(iso, n) { var d = datumAus(iso); d.setDate(d.getDate() + n); return isoTag(d); }
  // laufende Schicht: 7–19 Uhr Tagdienst, sonst Nachtdienst (vor 7 Uhr der des Vortags)
  function laufendeSchicht() {
    var j = new Date(), h = j.getHours();
    return h < 7 ? tagVersatz(isoTag(j), -1) + "N" : isoTag(j) + (h >= 19 ? "N" : "T");
  }
  function schichtSchluessel(x) { return x.d + x.s; }
  function schichtenListe(d) {
    var je = {}, l = [];
    if (!d || !d.von || !d.bis) { return l; }
    (d.plaene || []).forEach(function (p) { je[p.d + p.s] = p; });
    for (var tag = d.von; tag <= d.bis; tag = tagVersatz(tag, 1)) {
      ["T", "N"].forEach(function (s) {
        l.push(je[tag + s] || { d: tag, s: s, fehlt: true, turnus: "", von: s === "T" ? "07:00" : "19:00", bis: s === "T" ? "19:00" : "07:00" });
      });
    }
    return l;
  }
  function schichtWaehlen(k) { Z.schicht = k; adresseSetzen(); zeigen(); }
  function planSchichtText(x) {
    return (x.s === "T" ? t("tagdienst") : t("nachtdienst")) + " " + x.von + "–" + x.bis + (x.fehlt ? "" : " · " + t("turnusX", x.turnus));
  }
  function statusPille(x) {
    if (x.fehlt) { return el("span", "dp-status fehlt", t("keinPlanKurz")); }
    return x.bestaetigt ? el("span", "dp-status ok", t("bestaetigt")) : el("span", "dp-status entwurf", t("nichtBestaetigt"));
  }
  // „Jetzt“ zur laufenden Schicht; aus, wenn die gezeigte Schicht x (Vorgabe: die gewählte) schon die laufende ist
  function jetztKnopf(liste, x) {
    var l = laufendeSchicht(), da = liste.some(function (y) { return schichtSchluessel(y) === l; });
    return knopf(t("jetzt"), null, function () { schichtWaehlen(l); }, !da || (x ? schichtSchluessel(x) : Z.schicht) === l);
  }
  // Kopf am Handy als eigene kleine Bühne: bau(r) liefert den Kopf für -1, 0, 1 (oder null); die Nachbarköpfe liegen links und
  // rechts außerhalb und werden vom Karussell zusammen mit den Tafeln verschoben
  function kopfKarussell(bau) {
    var spur = el("div", "kopf-spur");
    [-1, 0, 1].forEach(function (r) { var k = bau(r); if (k) { spur.appendChild(attr(k, { "data-r": String(r) })); } });
    return { el: el("div", "kopf-buehne", spur), spur: spur };
  }
  // Kachel des Streifens: Wochentag, Tag mit Monat klein, „Tag“/„Nacht“ klein und Pille mit dem Turnusbuchstaben (– ohne Plan)
  function schichtKachel(x, gewaehlt) {
    var b = attr(el("button", "st-chip" + (gewaehlt ? " an" : "") + (x.fehlt ? " leer" : ""), [
      el("small", null, wochentag(x.d)),
      el("b", null, [x.d.slice(8, 10), el("small", "mo", "." + x.d.slice(5, 7) + ".")]),
      el("span", "st-s", [el("small", null, x.s === "T" ? t("tagKurz") : t("nachtKurz")), el("span", "uk " + (x.s === "T" ? "t" : "n") + (x.fehlt ? " leer" : ""), x.fehlt ? "–" : x.turnus)])
    ]), { type: "button", "aria-current": gewaehlt ? "true" : null,
      title: ddmmyyyy(x.d) + " " + (x.s === "T" ? t("tagdienst") : t("nachtdienst")) + " – " + (x.fehlt ? t("keinPlanKurz") : x.bestaetigt ? t("bestaetigt") : t("nichtBestaetigt")) });
    b.addEventListener("click", function () { schichtWaehlen(schichtSchluessel(x)); });
    return b;
  }
  function schichtStreifen(liste, p, klasse) {
    var s = attr(el("div", klasse), { role: "group", "aria-label": t("dienstplan") });
    liste.forEach(function (x) { s.appendChild(schichtKachel(x, x === p)); });
    return s;
  }
  function streifenMitte(s) {
    var an = s && s.querySelector(".an");
    if (an) { s.scrollLeft = an.offsetLeft - s.clientWidth / 2 + an.offsetWidth / 2; }
  }

  // Inhalt einer Schicht: Karten der besetzten Abschnitte, Abwesende, Mensa; ohne Plan ein Hinweis
  function zeichenFeld(z) {
    var f = el("span", "marke-r");
    if (z.fremd) { f.appendChild(attr(el("span", "fr"), { title: t("fremd") })); }
    if (z.rang) {
      var svg = window.DienstgradZeichen ? window.DienstgradZeichen(z.rang) : null;
      f.appendChild(svg || el("span", "zt", z.rang));
    }
    return f;
  }
  // „Nur meine Karten“ (Wunsch 03.12.2026): runder Knopf unten rechts am Handy, Knopf in der Leiste am PC; bleibt im Gerät gespeichert
  // Rollen je Sprache (Wunsch 03.12.2026: MF deutsch, CP italienisch, überall gleich): SSA liefert in der direkten Planung
  // zweisprachige Beschriftungen („Mf/Cp“, „Fahrer/Aut“), der Sonderteil nur deutsche Kurzbezeichnungen („MF“, „Fa“)
  var ROLLEN = { "mf/cp": ["MF", "CP"], "mf": ["MF", "CP"], "fahrer/aut": ["Fa", "Aut"], "fa": ["Fa", "Aut"],
    "bootsf./c.gomm.": ["Bootsf.", "C.Gomm."] };
  function rolleText(r) {
    if (!r) { return r; }
    var w = ROLLEN[r.toLowerCase()], i = Z.sprache === "it" ? 1 : 0;
    if (w) { return w[i]; }
    var t2 = r.split("/");
    return t2.length === 2 && t2[0] && t2[1] ? t2[i] : r;
  }
  function meineKarten(x) { return !x || x.fehlt ? 0 : (x.abschnitte || []).filter(function (a) { return (a.zeilen || []).some(eigen); }).length; }
  function nurIchSetzen(an) { Z.nurIch = !!an; schreiben(SPEICHER.nurIch, an ? "1" : null); zeigen(); }
  function nurIchKnopf(p) {
    var n = meineKarten(p), titel = (Z.nurIch ? t("nurIchAus") : t("nurIchAn")) + (n ? " – " + t("nurIchKarten", n) : "");
    var b = attr(el("button", "nur-ich" + (Z.nurIch ? " an" : ""), [
      attr(el("span", "nur-ich-bild"), { "aria-hidden": "true" }), n ? el("span", "nur-ich-zahl", String(n)) : null]),
      { type: "button", title: titel, "aria-label": titel, "aria-pressed": Z.nurIch ? "true" : "false" });
    b.addEventListener("click", function () { nurIchSetzen(!Z.nurIch); });
    return b;
  }
  function planInhalt(x) {
    if (x.fehlt) {
      return el("div", "dp-leer", [el("b", null, t("keinPlan")), el("p", null, x.d >= heuteIso() ? t("keinPlanZukunft") : t("keinPlanVergangen"))]);
    }
    if (ansicht() !== "mobil") { return planPc(x); }
    // Handy: zuerst die direkte Planung in der Reihenfolge des PC (gedruckter Dienstplan, Wunsch 04.12.2026), dann die weiteren
    // Ausrückeordnungen (eingeklappt, je Einsatz mit Überschrift), danach wie am PC untererTeil (übrige Dienste mit Mensa, Linie, Abwesenheiten).
    // Eigene Zeilen markiert; mit „nur meine Karten“ (Z.nurIch) nur die Karten mit einer eigenen Zeile, ohne Abwesende und Mensa.
    var teil = aufteilen(x.abschnitte);
    var spalten = el("div", "cd-spalten"), sonder = null, einsatz = null;
    teil.direkt.forEach(function (e) { spalten.appendChild(karteBauen(e.a)); });
    teil.sonder.forEach(function (a) {
      if (!sonder) { sonder = el("div", "cd-spalten cd-sonder"); }
      if (a.einsatz !== einsatz) { einsatz = a.einsatz; sonder.appendChild(el("div", "cd-einsatz", a.einsatz)); }
      sonder.appendChild(karteBauen(a));
    });
    if (Z.nurIch && !teil.direkt.length && !teil.sonder.length && !teil.nach.length) { return nurIchLeer(); }
    var teile = [spalten.firstChild ? spalten : null, sonder ? sonderKlapp(sonder) : null];
    return el("div", "cd-plan", teile.concat(untererTeil(x, teil.nach)));
  }

  function nurIchLeer() {
    return el("div", "dp-leer", [el("b", null, t("nurIchKeine")),
      el("p", null, knopf(t("alleZeigen"), null, function () { nurIchSetzen(false); }))]);
  }

  function karteBauen(a) {
    var k = el("div", "cd-karte" + (a.einsatz ? " sonder" : ""), el("div", "cd-kopf", [el("span", null, a.titel), a.fz ? el("span", "fz", a.fz) : null]));
    (a.zeilen || []).forEach(function (z) {
      var ich = eigen(z);
      var zeile = el("div", "cd-zeile" + (ich ? " ich" : ""), [el("span", "rolle", rolleText(z.rolle)), zeichenFeld(z), el("span", "nm", z.name)]);
      if (ich) { k.classList.add("mit-ich"); attr(zeile, { title: t("du") }); }
      k.appendChild(zeile);
    });
    return k;
  }

  // Abwesenheiten als Karten
  function abwesendKarten(x) {
    return (x.abwesend || []).map(function (g) {
      var k = el("div", "cd-karte " + (g.art === "urlaub" ? "urlaub" : "abw"), el("div", "cd-kopf", [el("span", null, g.titel), el("span", "fz", String((g.namen || []).length))]));
      (g.namen || []).forEach(function (n) { k.appendChild(el("div", "cd-zeile nur", el("span", "nm", n))); });
      return k;
    });
  }
  function mensaKarte(x) {
    if (!x.mensa) { return null; }
    return el("div", "cd-karte mensa", [el("div", "cd-kopf", el("span", null, t("mensa"))),
      el("div", "cd-zeile", [el("span", "rolle", t("turnusX", x.turnus)), el("span"), el("span", "nm", t("mensaPersonen", x.mensa.personen))]),
      el("div", "cd-zeile", [el("span", "rolle", t("offiziere")), el("span"), el("span", "nm", String(x.mensa.offiziere))])]);
  }
  /* Unter den weiteren Ausrückeordnungen (Wunsch 04.12.2026): Linie, die übrigen Dienste (Tankstelle, Küche, Atemschutz,
     Aufenthaltsraum ...) und die Mensa, dann wieder eine Linie und die Abwesenheiten. Mit „nur meine Karten“ nur die Dienste
     mit eigener Zeile, ohne Mensa und Abwesenheiten. */
  function untererTeil(x, nach) {
    var teile = [], dienste = nach.map(karteBauen);
    if (!Z.nurIch && x.mensa) { dienste.push(mensaKarte(x)); }
    if (dienste.length) { teile.push(el("div", "cd-rest-trenner"), el("div", "cd-spalten cd-rest", dienste)); }
    var abw = Z.nurIch ? [] : abwesendKarten(x);
    if (abw.length) { teile.push(el("div", "cd-rest-trenner"), el("div", "cd-spalten cd-rest", abw)); }
    return teile;
  }

  // Reihenfolge des gedruckten Dienstplans (Wunsch 04.12.2026), davor Turnusleiter und Einsatzoffizier (1./2. in einer Karte):
  // Gruppe 1 Einsatzzentrale (EZ-Karten zusammen, Nr 1-4), ELW, 1. Mannschaft, RW 1, RW 2; Gruppe 2 SEG/Ventilator, Drehleiter,
  // Kran, Flussrettung; Gruppe 3 2./3. Mannschaft, Unterstützung DL FF, Flughafen. Andere Karten der direkten Planung und alles
  // nach der Flussrettung (Tankstelle, Küche ...) gehören zum Rest.
  var PC_KOLONNEN = [
    [/^Turnusleiter/i, /Einsatzoffizier/i, /^EZ\b|^Einsatzzentrale/i, /^ELW/i, /^1\.\s*MANNSCHAFT/i, /RW/i],
    // Drehleiter und Kran am Anfang verankert: „Unterstützung Drehleiter FF“ gehört zur dritten Gruppe
    [/SEG|Ventil/i, /^DREHLEITER/i, /^KRAN/i, /^FLUSSRETT/i],
    [/^[2-9]\.\s*MANNSCHAFT/i, /^Unterst/i, /^FLUGHAFEN/i]];
  var PC_ZUSAMMEN = [[/Einsatzoffizier/i, "Einsatzoffizier", function (n) { return n + "."; }],
    [/^EZ\b/i, "Einsatzzentrale", function (n) { return "Nr " + n; }]];

  // Weitere Ausrückeordnungen am PC und am Handy eingeklappt, bis man auf die Überschrift tippt (Wunsch 04.12.2026);
  // der Zustand bleibt beim Blättern zwischen den Schichten erhalten
  function sonderKlapp(sonder) {
    var klapp = attr(el("details", "cd-sonder-klapp", [el("summary", "cd-sonder-titel", t("sondereinsaetze")), sonder]), { open: !!Z.sonderOffen });
    klapp.addEventListener("toggle", function () { Z.sonderOffen = klapp.open; namenKuerzen(sonder); });
    return klapp;
  }

  // Mehrere Karten einer Gruppe (1./2. Einsatzoffizier, EZ 1/2 und 3/4) an der Stelle der ersten zu einer Karte mit fortlaufender Nummer
  function zusammenfassen(liste) {
    var aus = [], gruppen = {};
    (liste || []).forEach(function (a) {
      var zu = a.einsatz ? null : PC_ZUSAMMEN.filter(function (g) { return g[0].test(a.titel || ""); })[0];
      if (!zu) { aus.push(a); return; }
      var g = gruppen[zu[1]];
      if (!g) { g = gruppen[zu[1]] = { titel: zu[1], zeilen: [] }; aus.push(g); }
      (a.zeilen || []).forEach(function (z) {
        g.zeilen.push({ rolle: zu[2](g.zeilen.length + 1), rang: z.rang, fremd: z.fremd, name: z.name, p: z.p });
      });
    });
    return aus;
  }

  // Teilt die Abschnitte für PC und Handy gleich auf: direkt (Gruppe ki, Platz ri, nach der Druckreihenfolge sortiert),
  // sonder (weitere Ausrückeordnungen, wie geliefert) und nach (übrige Dienste); mit „nur meine Karten“ nur Karten mit eigener Zeile
  function aufteilen(abschnitte) {
    var direkt = [], sonder = [], nach = [], nachFluss = false;
    zusammenfassen(abschnitte).forEach(function (a, n) {
      var zeigen = !Z.nurIch || (a.zeilen || []).some(eigen);
      if (a.einsatz) { if (zeigen) { sonder.push(a); } return; }
      var ki = -1, ri = 0;
      if (!nachFluss) {
        PC_KOLONNEN.forEach(function (muster, i) {
          muster.forEach(function (m, j) { if (ki < 0 && m.test(a.titel || "")) { ki = i; ri = j; } });
        });
      }
      if (/^FLUSSRETT/i.test(a.titel || "")) { nachFluss = true; }
      if (!zeigen) { return; }
      if (ki < 0) { nach.push(a); } else { direkt.push({ a: a, ki: ki, ri: ri, n: n }); }
    });
    direkt.sort(function (u, v) { return u.ki - v.ki || u.ri - v.ri || u.n - v.n; });
    return { direkt: direkt, sonder: sonder, nach: nach };
  }

  // Höhe einer Karte geschätzt (für die ausgeglichene Aufteilung): Kopf 34 px, je Zeile 26 px, Abstand 14 px
  function kartenHoehe(a) { return 34 + 26 * Math.max(1, (a.zeilen || []).length) + 14; }

  // PC-Dienstplan „ausgeglichen“ (Konzept 4, gewählt 04.12.2026): die Karten in der Reihenfolge des gedruckten Dienstplans,
  // fortlaufend auf so viele Spalten verteilt, wie bei mindestens 270 px Platz haben, und zwar so, dass die Spalten etwa gleich
  // hoch werden. Ändert sich die Fensterbreite, wird neu verteilt. Darunter die weiteren Ausrückeordnungen (eingeklappt, je
  // Einsatzart eine Spalte), dann untererTeil: übrige Dienste mit Mensa, Linie, Abwesenheiten.
  function planPc(x) {
    var teil = aufteilen(x.abschnitte), sonder = null, einsatz = null;
    if (Z.nurIch && !teil.direkt.length && !teil.sonder.length && !teil.nach.length) { return nurIchLeer(); }
    teil.sonder.forEach(function (a) {
      // Je Einsatzart eine eigene Spalte (Wunsch 04.12.2026)
      if (!sonder) { sonder = el("div", "cd-kolonnen cd-sonder-kolonnen"); }
      if (a.einsatz !== einsatz) { einsatz = a.einsatz; sonder.appendChild(el("div", "cd-kolonne", attr(el("div", "cd-einsatz", a.einsatz), { title: a.einsatz }))); }
      sonder.lastChild.appendChild(karteBauen(a));
    });
    var folge = teil.direkt.map(function (e) { return e.a; }), teile = [];
    if (folge.length) {
      var breite = Math.max(300, (document.querySelector(".dp-pc") || document.body).clientWidth - 40);
      // Spaltenbreite immer nach der Fensterbreite, auch wenn weniger Karten als Spalten da sind (z. B. „nur meine Karten“)
      var nBreite = Math.max(1, Math.floor((breite + 14) / (270 + 14))), n = Math.min(folge.length, nBreite);
      var ziel = folge.reduce(function (s, a) { return s + kartenHoehe(a); }, 0) / n;
      var spalten = [[]], h = 0;
      folge.forEach(function (a, i) {
        var hk = kartenHoehe(a), uebrig = folge.length - i;
        // neue Spalte, wenn die halbe Karte über das Ziel ragt oder sonst nicht mehr jede Spalte eine Karte bekäme
        if (spalten[spalten.length - 1].length && spalten.length < n && (h + hk / 2 > ziel || uebrig <= n - spalten.length)) {
          spalten.push([]); h = 0;
        }
        spalten[spalten.length - 1].push(a); h += hk;
      });
      var raster = el("div", "cd-ausgeglichen", spalten.map(function (s) { return el("div", "cd-kolonne", s.map(karteBauen)); }));
      raster.style.gridTemplateColumns = "repeat(" + nBreite + ", minmax(0, 1fr))"; // über CSSOM, ein style-Attribut verbietet die CSP
      teile.push(raster);
    }
    if (sonder) { teile.push(sonderKlapp(sonder)); }
    return el("div", "cd-plan", teile.concat(untererTeil(x, teil.nach)));
  }

  // Namen am PC nie umbrechen (Wunsch 04.12.2026): passt ein Name nicht in die Zeile, werden die Vornamen von hinten her
  // abgekürzt („Innerebner Karl Walter“ → „Innerebner Karl W.“ → „Innerebner K. W.“); der volle Name steht im Tooltip.
  // Der Nachname (erstes Wort, bei „R Lochmann René“ die ersten beiden) bleibt; reicht auch das nicht, kürzt CSS mit „…“.
  function namenKuerzen(wurzel) {
    if (!wurzel) { return; }
    Array.prototype.forEach.call(wurzel.querySelectorAll(".cd-zeile .nm"), function (n) {
      var voll = n.getAttribute("data-voll");
      if (voll == null) { voll = n.textContent; n.setAttribute("data-voll", voll); }
      n.textContent = voll;
      n.removeAttribute("title");
      if (!n.clientWidth || n.scrollWidth <= n.clientWidth) { return; }
      var w = voll.split(" "), fest = /^[A-ZÄÖÜ]\.?$/.test(w[0]) && w.length > 2 ? 2 : 1;
      for (var i = w.length - 1; i >= fest && n.scrollWidth > n.clientWidth; i--) {
        if (w[i].length > 2) { w[i] = w[i].charAt(0) + "."; n.textContent = w.join(" "); }
      }
      attr(n, { title: voll });
    });
  }
  var kuerzenTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(kuerzenTimer);
    kuerzenTimer = setTimeout(function () {
      var inh = document.querySelector(".dp-pc .dp-inhalt");
      // Die ausgeglichene Aufteilung hängt von der Fensterbreite ab: neu aufbauen
      if (inh && Z.dpAktuell) { inh.innerHTML = ""; inh.appendChild(planInhalt(Z.dpAktuell)); }
      namenKuerzen(inh);
    }, 120);
  });

  // ---------------------------------------------------------------- Diagnose (#diagnose, nur Turnusleitung; Wunsch 04.12.2026)
  // Wie „Abläufe und Diagnose“ in SSAweb: Anwendung, Datenstand mit Teilen, letzte Übertragungen, Fehler und Anfragen mit
  // Vorgangskennung; die Suche filtert die Anfragen nach einer Kennung (z. B. aus einer Fehlermeldung). Keine Personendaten.
  function zeigeDiagnose(token) {
    document.title = t("diagnose");
    holen("api/diagnose").then(function (d) {
      if (token === Z.token) { baueDiagnose(d, null); }
    }, function (e) {
      if (token !== Z.token) { return; }
      baueDiagnose(null, e.art === "verboten" ? t("diagKeinRecht") : t("nichtErreichbar"));
    });
  }

  function baueDiagnose(d, hinweis) {
    var seite = el("div", "seite diag", el("div", "seiten-kopf", [el("h2", null, t("diagnose")), el("p", null, t("diagErklaerung"))]));
    var knoepfe = el("div", "diag-knoepfe", [
      knopf(t("diagNeu"), null, function () { zeigen(); }),
      knopf(t("diagZurueck"), null, function () { bereichWechseln(lesen(SPEICHER.bereich) === "dienstplan" ? "dienstplan" : "kalender"); })]);
    seite.appendChild(knoepfe);
    if (hinweis) {
      seite.appendChild(el("div", "ah ah-warn", [hinweis, Z.vorgang ? " · " + t("vorgangX", Z.vorgang) : ""]));
    }
    if (d) {
      var kopieren = knopf(t("diagKopieren"), null, function () {
        var text = JSON.stringify(d, null, 2);
        var fertig = function () { kopieren.textContent = t("diagKopiert"); };
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(fertig, function () { }); }
      });
      knoepfe.appendChild(kopieren);
      var a = d.anwendung || {}, s = d.datenstand || {};
      seite.appendChild(diagAbschnitt(t("diagAnwendung"), diagFelder([
        ["Version", a.version], ["Gebaut", a.gebaut], ["Umgebung", a.umgebung], ["Anmeldung", a.anmeldung], ["Import", a.import],
        [".NET", a.laufzeit], ["Maschine", a.maschine], ["Gestartet", a.gestartet], ["Jetzt", a.jetzt], ["Protokoll", a.protokoll],
        ["Datenordner lesbar", a.datenordnerLesbar ? "ja" : "NEIN"], [t("diagVorgang"), d.vorgang]])));
      var dp = s.dienstplaene;
      seite.appendChild(diagAbschnitt(t("diagDaten"), diagFelder([
        ["Folge", s.folge], ["Erstellt", s.erstellt], ["Empfangen", s.empfangen], ["Quelle", s.quelle],
        ["Jahre", (s.jahre || []).map(function (j) { return j.jahr + " (" + j.von + " – " + j.bis + ")"; }).join(", ")],
        ["Turnusse", (s.turnusse || []).join(" ")], ["Personen", s.personen],
        [t("dienstplan"), dp ? dp.anzahl + " (" + dp.von + " – " + dp.bis + ")" : "–"]])));
      seite.appendChild(diagAbschnitt(t("diagTeile"), diagTabelle([t("diagName"), t("diagPruefsumme"), t("diagDatei"), t("diagGroesse")],
        (s.teile || []).map(function (x) {
          return [x.name, x.pruefsumme ? x.pruefsumme.slice(0, 16) + "…" : "", x.vorhanden ? "ok" : t("diagFehlt"), x.bytes != null ? Math.round(x.bytes / 1024) + " KB" : ""];
        }), function (r) { return r[2] !== "ok"; })));
      var spalten = [t("diagZeit"), t("diagVorgang"), t("diagMethode"), t("diagPfad"), t("diagStatus"), t("diagMs")];
      var zeile = function (x) { return [String(x.zeit || "").replace("T", " ").slice(0, 23), x.vorgang, x.methode, x.pfad, x.status + (x.fehler ? " " + x.fehler : ""), x.ms]; };
      var schlecht = function (r) { return /^[45]\d\d/.test(String(r[4])); };
      seite.appendChild(diagAbschnitt(t("diagUebertragungen"), diagTabelle(spalten, (d.uebertragungen || []).map(zeile), schlecht)));
      seite.appendChild(diagAbschnitt(t("diagFehler"), diagTabelle(spalten, (d.fehler || []).map(zeile), schlecht)));
      // Anfragen mit Suche nach der Vorgangskennung (Spur eines Vorgangs)
      var suche = attr(el("input", "diag-suche"), { type: "search", placeholder: "K7M2-QX9P", "aria-label": t("diagSuche") });
      var liste = el("div");
      var filtern = function () {
        var q = suche.value.trim().toUpperCase();
        liste.innerHTML = "";
        liste.appendChild(diagTabelle(spalten, (d.anfragen || []).filter(function (x) { return !q || String(x.vorgang).indexOf(q) >= 0; }).map(zeile), schlecht));
      };
      suche.addEventListener("input", filtern);
      filtern();
      seite.appendChild(diagAbschnitt(t("diagAnfragen"), [el("label", "diag-suchzeile", [t("diagSuche") + " ", suche]), liste]));
    }
    seiteErsetzen("ansicht-pc", [titelleistePc(), el("main", null, seite)]);
  }
  function diagAbschnitt(titel, inhalt) { return el("section", "diag-abschnitt", [el("h3", null, titel), inhalt]); }
  function diagFelder(paare) {
    return el("dl", "diag-felder", paare.map(function (p) { return [el("dt", null, p[0]), el("dd", null, p[1] == null || p[1] === "" ? "–" : String(p[1]))]; }));
  }
  function diagTabelle(koepfe, zeilen, rot) {
    if (!zeilen.length) { return el("p", "diag-leer", t("diagKeine")); }
    return el("div", "diag-rahmen", el("table", "diag-tabelle", [el("thead", null, el("tr", null, koepfe.map(function (k) { return el("th", null, k); }))),
      el("tbody", null, zeilen.map(function (r) {
        return el("tr", rot && rot(r) ? "rot" : null, r.map(function (c) { return el("td", null, c == null ? "" : String(c)); }));
      }))]));
  }

  function zeigeDienstplan(token) {
    dienstplaene().then(function (d) {
      if (token === Z.token) { baueDienstplan(d, null); }
    }, function (e) {
      if (token !== Z.token) { return; }
      if (istVoruebergehend(e)) { baueDienstplan(null, hinweisNichtErreichbar()); } else { fehlerBehandeln(e); }
    });
  }

  function baueDienstplan(d, hinweis) {
    var liste = schichtenListe(d), mobil = ansicht() === "mobil";
    var schluessel = liste.map(schichtSchluessel);
    if (!Z.schicht || schluessel.indexOf(Z.schicht) < 0) {
      var l = laufendeSchicht();
      Z.schicht = schluessel.indexOf(l) >= 0 ? l : (schluessel[0] || null);
    }
    var i = schluessel.indexOf(Z.schicht), p = i >= 0 ? liste[i] : null;
    if (!hinweis && d && !liste.length) { hinweis = t("keineDienstplaene"); }
    document.title = t("dienstplan") + (p ? " " + ddmm(p.d) + " " + (p.s === "T" ? t("tagKurz") : t("nachtKurz")) : "");

    if (!mobil) {
      var seite = el("div", "seite dp-pc", el("div", "seiten-kopf", [el("h2", null, t("dienstplan")), el("p", null, t("dpErklaerung"))]));
      Z.dpAktuell = p;
      if (hinweis) { seite.appendChild(attr(el("div", "ah ah-warn", hinweis), { id: "hinweis" })); }
      var streifen = null;
      if (p) {
        streifen = schichtStreifen(liste, p, "pc-streifen");
        seite.appendChild(streifen);
        seite.appendChild(el("div", "dp-plankopf", [
          el("h3", null, WT_LANG[Z.sprache][datumAus(p.d).getDay()] + ", " + ddmmyyyy(p.d)),
          el("span", "zeit", planSchichtText(p)), statusPille(p),
          el("span", "nav", [Z.ich && Z.ich.p != null ? nurIchKnopf(p) : null,
            knopf(t("vorherSchicht"), null, function () { schichtWaehlen(schluessel[i - 1]); }, i <= 0), jetztKnopf(liste),
            knopf(t("nachherSchicht"), null, function () { schichtWaehlen(schluessel[i + 1]); }, i >= liste.length - 1)])]));
        seite.appendChild(attr(el("div", "dp-inhalt", planInhalt(p)), { "data-inhalt": "dp|" + Z.schicht }));
      }
      var altPos = gleicheStelle(".dp-inhalt", "dp|" + Z.schicht);
      seiteErsetzen("ansicht-pc", [titelleistePc(), el("main", null, seite)]);
      streifenMitte(streifen);
      var inh = document.querySelector(".dp-inhalt");
      namenKuerzen(inh);
      if (inh && altPos !== null) { inh.scrollTop = altPos; }
      return;
    }

    // Handy
    var teile = [titelMobil()];
    if (p) {
      // Kopf je Schicht; die Köpfe der Nachbarschichten wandern beim Wischen mit (kopfKarussell, Wunsch 04.12.2026)
      var kopf = kopfKarussell(function (r) {
        var x = liste[i + r];
        if (!x) { return null; }
        var k = el("div", "dk-monat mob-kopf", [el("span", null, [el("b", null, wochentag(x.d) + " " + ddmmyyyy(x.d)), el("span", "zeit", planSchichtText(x))]), jetztKnopf(liste, x)]);
        k.lastChild.className = "knopf kopf-jetzt";
        return k;
      });
      teile.push(kopf.el);
      // Bühne mit drei Tafeln: vorherige Schicht links, gewählte, nächste rechts; beim Wischen schiebt sich die Nachbarkarte herein
      var spur = el("div", "spur", [
        attr(el("div", "tafel", liste[i - 1] ? planInhalt(liste[i - 1]) : null), { "data-r": "-1" }),
        attr(el("div", "tafel", planInhalt(p)), { "data-r": "0" }),
        attr(el("div", "tafel", liste[i + 1] ? planInhalt(liste[i + 1]) : null), { "data-r": "1" })]);
      var buehne = el("div", "dk-liste buehne", spur);
      if (Z.ich && Z.ich.p != null) { buehne.appendChild(nurIchKnopf(p)); }
      teile.push(buehne);
      var st = schichtStreifen(liste, p, "streifen");
      teile.push(el("div", "dk-unten dk-streifen", st));
      seiteErsetzen("ansicht-mobil", el("main", null, attr(el("div", "seite dk-mobil", teile), { "data-dk-ansicht": "mobil" })));
      streifenMitte(st);
      karussell(buehne, [spur, kopf.spur], function (r) {
        var ziel = liste[i + r];
        return ziel ? function () { schichtWaehlen(schichtSchluessel(ziel)); } : null;
      });
    } else {
      teile.push(el("div", "dk-liste", hinweis ? el("div", "hinweis-zeile", hinweis) : null));
      seiteErsetzen("ansicht-mobil", el("main", null, attr(el("div", "seite dk-mobil", teile), { "data-dk-ansicht": "mobil" })));
    }
  }

  // Karussell (Dienstplan und Kalender am Handy): die Tafeln folgen dem Finger, sobald die Bewegung klar waagrecht ist (sonst
  // normales Scrollen). Loslassen nach mehr als einem Viertel der Breite oder mit Schwung: der Nachbar rastet ein; sonst federt
  // alles zurück. Ohne Nachbarn (Rand) lässt sich die Tafel nur ein Drittel so weit ziehen. nachbar(r) liefert für r = 1 (nächster)
  // bzw. -1 (voriger) die Funktion, die zum Nachbarn wechselt, oder null. spuren: alle Spuren, die gemeinsam verschoben werden
  // (Tafeln und Kopf).
  function karussell(buehne, spuren, nachbar) {
    var x0 = null, y0 = 0, t0 = 0, dx = 0, richtung = null, breite = 0;
    function setzen(px, weich) {
      spuren.forEach(function (s) {
        s.style.transition = weich ? "transform .22s cubic-bezier(.2,.7,.3,1)" : "none";
        s.style.transform = "translateX(" + px + "px)";
      });
    }
    buehne.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) { x0 = null; return; }
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); dx = 0; richtung = null; breite = buehne.clientWidth;
      setzen(0, false);
    }, { passive: true });
    buehne.addEventListener("touchmove", function (e) {
      if (x0 === null) { return; }
      var mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
      if (richtung === null && (Math.abs(mx) > 8 || Math.abs(my) > 8)) { richtung = Math.abs(mx) > 1.2 * Math.abs(my) ? "x" : "y"; }
      if (richtung !== "x") { return; }
      dx = nachbar(mx < 0 ? 1 : -1) ? mx : mx / 3;
      setzen(dx, false);
    }, { passive: true });
    buehne.addEventListener("touchend", function () {
      if (x0 === null) { return; }
      x0 = null;
      if (richtung !== "x") { return; }
      var r = dx < 0 ? 1 : -1, wechsel = nachbar(r), schwung = Math.abs(dx) / Math.max(1, Date.now() - t0) > 0.45;
      if (wechsel && (Math.abs(dx) > breite / 4 || (schwung && Math.abs(dx) > 30))) {
        setzen(-r * breite, true);
        window.setTimeout(wechsel, 230);
      } else {
        setzen(0, true);
      }
    }, { passive: true });
  }

  // ---------------------------------------------------------------- Start
  function vorbereiten(ich) {
    ich = ich || {};
    ich.jahre = (ich.jahre || []).map(Number).filter(function (j) { return j > 0; }).sort(function (a, b) { return a - b; });
    var tu = {};
    Object.keys(ich.turnus || {}).forEach(function (k) { tu[+k] = ich.turnus[k]; });
    ich.turnus = tu;
    ich.turnusse = Array.isArray(ich.turnusse) ? ich.turnusse : [];
    ich.alleTurnusse = ich.alleTurnusse === true;
    return ich;
  }

  function start() {
    var s = lesen(SPEICHER.sprache);
    if (s !== "de" && s !== "it") {
      var b = (navigator.languages && navigator.languages[0]) || navigator.language || "de";
      s = /^it\b/i.test(b) ? "it" : "de";
    }
    Z.sprache = s;
    var g = lesen(SPEICHER.geraet);
    Z.geraet = g === "pc" || g === "mobil" ? g : "auto";
    Z.ansichtPc = lesen(SPEICHER.ansicht) === "jahr" ? "jahr" : "monat";
    Z.nurIch = lesen(SPEICHER.nurIch) === "1";
    // Bereich: Adresse (#dienstplan, #dienstplan/2026-11-30N) vor dem gespeicherten Bereich
    var hash = adresseLesen();
    Z.bereich = window.location.hash === "#diagnose" ? "diagnose" : hash || lesen(SPEICHER.bereich) === "dienstplan" ? "dienstplan" : "kalender";
    document.documentElement.lang = Z.sprache;
    document.title = t("titel");
    var laden = document.getElementById("laden");
    if (laden) { laden.textContent = t("laden"); }

    holen("api/ich").then(function (ich) {
      Z.ich = vorbereiten(ich);
      if (!Z.ich.jahre.length) { throw fehler("keine-daten", 503); }
      var hj = +heuteIso().slice(0, 4);
      Z.jahr = Z.ich.jahre.indexOf(hj) >= 0 ? hj : (Z.ich.jahre.filter(function (j) { return j > hj; })[0] || Z.ich.jahre[Z.ich.jahre.length - 1]);
      Z.monat = Z.jahr === hj ? heuteMonat() : Z.jahr + "-01";
      zeigen();
      // Automatisch: beim Drehen oder Ändern der Fenstergröße die passende Ansicht
      var wechsel = function () { if (Z.geraet === "auto") { zeigen(); } };
      if (mq.addEventListener) { mq.addEventListener("change", wechsel); } else if (mq.addListener) { mq.addListener(wechsel); }
      // Adresse geändert ohne Neuladen (Lesezeichen, Link, Zurück): Bereich und Schicht daraus übernehmen
      window.addEventListener("hashchange", function () {
        var h = adresseLesen();
        Z.bereich = window.location.hash === "#diagnose" ? "diagnose" : h ? "dienstplan" : "kalender";
        Z.menueOffen = false;
        zeigen();
      });
    }).catch(fehlerBehandeln);
  }

  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", start); } else { start(); }
})();
