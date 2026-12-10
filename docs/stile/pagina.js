// IA alla mano — piccoli aiuti interattivi. Senza JavaScript le pagine restano leggibili:
// il tema segue il sistema, i link del menu sono sempre visibili, i pulsanti "Copia" non compaiono
// e le risposte del quiz sono già scritte.
document.documentElement.classList.add('js');

// ---------- Tema chiaro / scuro ----------
// Senza scelta dell'utente segue il sistema. Se l'utente sceglie lo stesso tema del sistema,
// la scelta si cancella e si torna a "automatico".
(function () {
  var radice = document.documentElement;
  var scuroDiSistema = window.matchMedia('(prefers-color-scheme: dark)');
  var pulsante = document.querySelector('.tema');

  function temaAttuale() {
    return radice.dataset.tema || (scuroDiSistema.matches ? 'scuro' : 'chiaro');
  }
  function aggiornaEtichetta() {
    if (!pulsante) return;
    var prossimo = temaAttuale() === 'scuro' ? 'chiaro' : 'scuro';
    pulsante.setAttribute('aria-label', 'Passa al tema ' + prossimo);
    pulsante.title = 'Tema ' + prossimo;
  }
  function applica(nuovo) {
    var diSistema = scuroDiSistema.matches ? 'scuro' : 'chiaro';
    try {
      if (nuovo === diSistema) { delete radice.dataset.tema; localStorage.removeItem('tema'); }
      else { radice.dataset.tema = nuovo; localStorage.setItem('tema', nuovo); }
    } catch (e) { radice.dataset.tema = nuovo; }
    aggiornaEtichetta();
  }

  if (pulsante) {
    pulsante.addEventListener('click', function () {
      var nuovo = temaAttuale() === 'scuro' ? 'chiaro' : 'scuro';
      var fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (document.startViewTransition && !fermo) {
        document.startViewTransition(function () { applica(nuovo); });
      } else {
        applica(nuovo);
      }
    });
  }
  scuroDiSistema.addEventListener('change', aggiornaEtichetta);
  aggiornaEtichetta();
})();

// ---------- Menu a tendina sul telefono ----------
(function () {
  var apri = document.querySelector('.apri-menu');
  var menu = document.getElementById('menu');
  if (!apri || !menu) return;
  function imposta(aperto) {
    apri.setAttribute('aria-expanded', aperto ? 'true' : 'false');
    apri.setAttribute('aria-label', aperto ? 'Chiudi il menu' : 'Apri il menu');
    menu.classList.toggle('aperto', aperto);
  }
  apri.addEventListener('click', function () { imposta(apri.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) imposta(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') imposta(false); });
  document.addEventListener('click', function (e) {
    if (!menu.contains(e.target) && !apri.contains(e.target)) imposta(false);
  });
})();

// ---------- Tendina "Sezioni" ----------
// Sul telefono l'elenco è sempre aperto dentro il menu a hamburger; sullo schermo largo si chiude
// cliccando fuori, scegliendo una voce o con Esc.
(function () {
  var tendina = document.querySelector('.sezioni');
  if (!tendina) return;
  var telefono = window.matchMedia('(max-width: 559px)');
  function adatta() { tendina.open = telefono.matches; }
  adatta();
  telefono.addEventListener('change', adatta);
  document.addEventListener('click', function (e) {
    if (!telefono.matches && tendina.open && !tendina.contains(e.target)) tendina.open = false;
  });
  tendina.addEventListener('click', function (e) {
    if (!telefono.matches && e.target.closest('a')) tendina.open = false;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !telefono.matches && tendina.open) {
      tendina.open = false;
      tendina.querySelector('summary').focus();
    }
  });
})();

// ---------- Barra laterale delle lezioni ----------
// Sullo schermo largo è sempre aperta; sul telefono è un menu "In questa pagina" chiuso.
(function () {
  var box = document.querySelector('.laterale-box');
  if (!box) return;
  var largo = window.matchMedia('(min-width: 960px)');
  function adatta() { box.open = largo.matches; }
  adatta();
  largo.addEventListener('change', adatta);
  box.addEventListener('click', function (e) {
    if (!largo.matches && e.target.closest('a')) box.open = false;
  });
})();

// Evidenzia nella barra laterale il paragrafo che si sta leggendo
(function () {
  var voci = [];
  document.querySelectorAll('.paragrafi a[href^="#"]').forEach(function (a) {
    var sezione = document.getElementById(a.getAttribute('href').slice(1));
    if (sezione) voci.push({ link: a, sezione: sezione });
  });
  if (!voci.length) return;
  var inAttesa = false;
  function aggiorna() {
    inAttesa = false;
    var attiva = voci[0];
    var soglia = window.innerHeight * 0.3;
    voci.forEach(function (v) { if (v.sezione.getBoundingClientRect().top < soglia) attiva = v; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) attiva = voci[voci.length - 1];
    voci.forEach(function (v) { v.link.classList.toggle('attivo', v === attiva); });
  }
  window.addEventListener('scroll', function () {
    if (!inAttesa) { inAttesa = true; requestAnimationFrame(aggiorna); }
  }, { passive: true });
  aggiorna();
})();

// ---------- Progressi: spunte di "Hai capito se…" ----------
// Salvate solo nel browser (localStorage), per lezione: { "al-lavoro/email": { s: [0, 2], t: 5 } }.
// Il pallino della lezione nella barra laterale e la scheda nell'indice mostrano a che punto sei.
(function () {
  var CHIAVE = 'ia-alla-mano-progressi';
  function leggi() { try { return JSON.parse(localStorage.getItem(CHIAVE)) || {}; } catch (e) { return {}; } }
  function scrivi(dati) { try { localStorage.setItem(CHIAVE, JSON.stringify(dati)); } catch (e) {} }

  function aggiornaIndicatori() {
    var dati = leggi();
    document.querySelectorAll('[data-lezione]:not(.checklist)').forEach(function (el) {
      var p = dati[el.dataset.lezione];
      var fatte = p && p.s ? p.s.length : 0;
      var totale = p && p.t ? p.t : 0;
      var stato = !fatte ? 'vuoto' : (fatte >= totale ? 'fatto' : 'corso');
      el.dataset.stato = stato;
      el.style.setProperty('--avanz', totale ? Math.round(fatte / totale * 100) : 0);
      if (el.classList.contains('progresso')) {
        el.textContent = stato === 'fatto' ? '✓ Completata'
          : stato === 'corso' ? 'Hai spuntato ' + fatte + ' su ' + totale : '';
      }
    });
  }

  var lista = document.querySelector('.checklist[data-lezione]');
  if (lista) {
    var id = lista.dataset.lezione;
    var caselle = lista.querySelectorAll('input[type="checkbox"]');
    var conteggio = document.querySelector('.esito-checklist .conteggio');
    var azzera = document.querySelector('.esito-checklist .azzera');
    var salvate = (leggi()[id] || {}).s || [];
    caselle.forEach(function (c, i) { c.checked = salvate.indexOf(i) !== -1; });

    var salva = function () {
      var dati = leggi();
      var s = [];
      caselle.forEach(function (c, i) { if (c.checked) s.push(i); });
      if (s.length) dati[id] = { s: s, t: caselle.length }; else delete dati[id];
      scrivi(dati);
      if (conteggio) {
        conteggio.textContent = s.length === caselle.length ? 'Lezione completata ✓'
          : s.length ? s.length + ' su ' + caselle.length + '.' : '';
      }
      if (azzera) azzera.hidden = !s.length;
      aggiornaIndicatori();
    };
    caselle.forEach(function (c) { c.addEventListener('change', salva); });
    if (azzera) azzera.addEventListener('click', function () {
      caselle.forEach(function (c) { c.checked = false; });
      salva();
    });
    salva();
  }
  aggiornaIndicatori();
  // Se le spunte cambiano in un'altra scheda del browser, aggiorna anche qui
  window.addEventListener('storage', function (e) { if (e.key === CHIAVE) aggiornaIndicatori(); });
})();

// ---------- Pulsanti "Copia la richiesta" ----------
function seleziona(elemento) {
  var intervallo = document.createRange();
  intervallo.selectNodeContents(elemento);
  var selezione = window.getSelection();
  selezione.removeAllRanges();
  selezione.addRange(intervallo);
}

document.querySelectorAll('.copia').forEach(function (pulsante) {
  var testoOriginale = pulsante.textContent;
  pulsante.addEventListener('click', function () {
    var blocco = pulsante.previousElementSibling;
    if (!blocco || !blocco.classList.contains('richiesta')) blocco = pulsante.parentElement.querySelector('.richiesta');
    if (!blocco) return;
    var testo = blocco.innerText.trim();
    var fatto = function (messaggio) {
      pulsante.textContent = messaggio;
      setTimeout(function () { pulsante.textContent = testoOriginale; }, 2500);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(testo).then(
        function () { fatto('Copiata ✓'); },
        function () { seleziona(blocco); fatto('Selezionata: premi Ctrl+C'); }
      );
    } else {
      seleziona(blocco);
      fatto('Selezionata: premi Ctrl+C');
    }
  });
});

// ---------- Gioco "indovina la parola successiva" ----------
// Ogni turno si apre dopo aver risposto al precedente; scegliendo una parola compaiono le probabilità.
document.querySelectorAll('.gioco').forEach(function (gioco) {
  var turni = gioco.querySelectorAll('.turno');
  if (turni.length) turni[0].classList.add('aperto');
  turni.forEach(function (turno, i) {
    var opzioni = turno.querySelectorAll('.opzione');
    opzioni.forEach(function (opzione) {
      opzione.addEventListener('click', function () {
        opzioni.forEach(function (o) { o.disabled = true; });
        opzione.classList.add('scelta');
        turno.classList.add('svelato');
        if (turni[i + 1]) turni[i + 1].classList.add('aperto');
      });
    });
  });
});

// ---------- Quiz vero/falso ----------
document.querySelectorAll('.domanda').forEach(function (domanda) {
  var giusta = domanda.dataset.giusta; // "vero" oppure "falso"
  var pulsanti = domanda.querySelectorAll('.scelte button');
  var verdetto = domanda.querySelector('.verdetto');
  pulsanti.forEach(function (pulsante) {
    pulsante.addEventListener('click', function () {
      var scelta = pulsante.dataset.risposta;
      pulsanti.forEach(function (p) {
        p.disabled = true;
        if (p.dataset.risposta === giusta) p.classList.add('giusto');
      });
      pulsante.classList.add('scelta');
      if (scelta !== giusta) pulsante.classList.add('sbagliato');
      if (verdetto) verdetto.textContent = scelta === giusta ? 'Esatto. ' : 'Non proprio. ';
      domanda.classList.add('risposta');
    });
  });
});

// ---------- Glossario: filtra le voci mentre si scrive ----------
(function () {
  var campo = document.getElementById('cerca-voce');
  if (!campo) return;
  var voci = Array.prototype.slice.call(document.querySelectorAll('.termine'));
  var lettere = Array.prototype.slice.call(document.querySelectorAll('.lettera'));
  var vuoto = document.getElementById('nessuna-voce');
  function semplice(s) {
    s = s.toLowerCase();
    return s.normalize ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s;
  }
  voci.forEach(function (v) { v.dataset.parola = semplice(v.querySelector('dt').textContent); });
  campo.addEventListener('input', function () {
    var cerca = semplice(campo.value.trim());
    var trovate = 0;
    voci.forEach(function (v) {
      var si = !cerca || v.dataset.parola.indexOf(cerca) !== -1;
      v.hidden = !si;
      if (si) trovate++;
    });
    lettere.forEach(function (l) { l.hidden = !l.querySelector('.termine:not([hidden])'); });
    if (vuoto) vuoto.hidden = trovate > 0;
  });
})();

// ---------- Lezioni: la prima volta che compare una parola tecnica, link al glossario ----------
// [voce del glossario, forme da cercare, maiuscole esatte, solo in queste sezioni]
// Solo parole tecniche: niente parole comuni (richiesta, modello, codice, progetto, versione…).
// Le forme più lunghe vengono prima, così "memoria della scheda video" vince su "scheda video".
(function () {
  var lista = document.querySelector('.checklist[data-lezione]');
  var testo = document.querySelector('main.lezione article');
  if (!lista || !testo || !document.createTreeWalker) return;
  var sezione = (lista.getAttribute('data-lezione') || '').split('/')[0];
  var PAROLE = [
    ['memoria-scheda-video', 'memoria della scheda video'],
    ['finestra-contesto', 'finestr[ae] di contesto'],
    ['istruzioni-nascoste', 'istruzioni nascoste'],
    ['prompt-injection', 'prompt injection'],
    ['modello-linguistico', 'modell[oi] linguistic[oi]'],
    ['modello-locale', 'modell[oi] local[ei]'],
    ['ia-generativa', 'IA generativ[ae]'],
    ['chat-temporanea', 'chat temporane[ae]'],
    ['chiave-accesso', "chiav[ei] d'accesso|chiav[ei] di accesso|API key"],
    ['clonazione-voce', 'clonazione della voce'],
    ['condizioni-uso', "condizioni d'uso"],
    ['credenziali', 'credenziali di contenuto'],
    ['data-limite', 'data limite'],
    ['diritto-autore', "diritto d'autore"],
    ['filigrana', 'filigran[ae] invisibil[ei]'],
    ['generatore-immagini', 'generator[ei] di immagini'],
    ['istruzioni-fisse', 'istruzioni fisse'],
    ['lettura-laterale', 'lettura laterale'],
    ['memoria-unificata', 'memoria unificata'],
    ['parola-ordine', "parol[ae] d'ordine"],
    ['passaggio-consegne', 'passaggio di consegne'],
    ['prova-a-vuoto', 'prov[ae] a vuoto'],
    ['punto-percentuale', 'punt[oi] percentual[ei]'],
    ['ricerca-approfondita', 'ricerca approfondita'],
    ['ricerca-immagine', 'ricerca per immagine'],
    ['ricerca-web', 'ricerca sul web'],
    ['scala-fonti', 'scala delle fonti'],
    ['scheda-video', 'sched[ae] video'],
    ['sintesi-vocale', 'sintesi vocale'],
    ['sottotitoli', 'sottotitoli automatici'],
    ['stima-spanne', 'stim[ae] a spanne'],
    ['verifica-due-passaggi', 'verifica in due passaggi'],
    ['versione-compressa', 'version[ei] compress[ae]'],
    ['vram', 'VRAM', 1],
    ['gpu', 'GPU', 1],
    ['c2pa', 'C2PA', 1],
    ['html', 'HTML', 1],
    ['llm', 'LLM', 1],
    ['addestramento', 'addestramento'],
    ['agente', 'agent[ei]', 0, ['sul-tuo-pc', 'strumenti']],
    ['allucinazione', 'allucinazion[ei]'],
    ['artefatto', 'artefatt[oi]'],
    ['avatar', 'avatar'],
    ['backup', 'backup'],
    ['chatbot', 'chatbot'],
    ['compiacenza', 'compiacenza'],
    ['connettore', 'connettor[ei]'],
    ['console', 'console'],
    ['deepfake', 'deepfake'],
    ['dettatura', 'dettatura'],
    ['estensione', 'estension[ei]', 0, ['privacy', 'sul-tuo-pc', 'strumenti']],
    ['macro', 'macro'],
    ['marchio', 'marchio|marchi'],
    ['parametri', 'parametri', 0, ['sul-tuo-pc', 'strumenti']],
    ['prompt', 'prompt'],
    ['ricettario', 'ricettario'],
    ['rilevatore', 'rilevator[ei]'],
    ['segnaposto', 'segnaposto', 0, ['al-lavoro', 'in-tasca', 'come-chiedere', 'cos-e-davvero', 'verificare', 'privacy', 'immagini', 'strumenti']], // in Costruire e in Sul tuo PC sono i cartellini a tavola
    ['seme', 'seme', 0, ['sul-tuo-pc', 'immagini']],
    ['script', 'script'],
    ['token', 'token'],
    ['trascrizione', 'trascrizion[ei]']
  ];
  // dove non si mette il link: titoli, chat d'esempio, richieste da copiare, quiz, note
  var FUORI = 'a, pre, code, button, label, summary, h1, h2, h3, h4, figcaption, .chat, .anteprima, ' +
    '.quiz, .occhiello, .meta, .nota, .avanti, .richiesta, .formula, .segnaposto';
  var lettera = 'A-Za-z0-9_' + String.fromCharCode(192) + '-' + String.fromCharCode(255);
  PAROLE.forEach(function (p) {
    if (p[3] && p[3].indexOf(sezione) < 0) return;
    var re = new RegExp('(^|[^' + lettera + '])(' + p[1] + ')(?![' + lettera + '])', p[2] ? '' : 'i');
    var giro = document.createTreeWalker(testo, NodeFilter.SHOW_TEXT, null, false);
    var n, m;
    while ((n = giro.nextNode())) {
      if (!n.parentElement || n.parentElement.closest(FUORI)) continue;
      m = re.exec(n.nodeValue);
      if (!m) continue;
      var parola = n.splitText(m.index + m[1].length);
      parola.splitText(m[2].length);
      var a = document.createElement('a');
      a.className = 'parola';
      a.href = '../glossario/index.html#' + p[0];
      a.title = 'Vai alla voce del glossario';
      parola.parentNode.replaceChild(a, parola);
      a.appendChild(parola);
      break;
    }
  });
})();
