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
