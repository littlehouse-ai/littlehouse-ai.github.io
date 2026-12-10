#!/bin/bash
# Monta le lezioni di una sezione da frammenti dentro la cornice comune. Le pagine prodotte sono HTML statico normale.
#
#   bash bozze/genera-lezioni.sh come-chiedere
#
# Frammenti: bozze/<sezione>/<lezione>.html — righe 1-4 metadati (titolo, descrizione, og:title, og:description),
# riga 5 "---", poi il contenuto dell'articolo (dall'occhiello alla checklist).
# Escono in docs/<sezione>/<lezione>.html, SOVRASCRIVENDO le pagine che ci sono già.
# L'indice della sezione (docs/<sezione>/index.html) si scrive a mano.
#
# Sezione nuova: aggiungi un caso qui sotto. Il menu in alto (tendina "Sezioni") lo scrive aggiorna-menu.sh, che
# questo script richiama alla fine su tutte le pagine del sito: le sezioni stanno elencate lì.
set -e
sez="$1"
PAROLA="Lezione"   # "Scheda" per le sezioni di consultazione
case "$sez" in
  al-lavoro)
    NOME="L'IA al lavoro"
    slugs=(email riassumere excel verbali tradurre correggere idee imparare)
    etichette=("Scrivere email" "Riassumere documenti" "Formule di Excel" "Verbali di riunione" "Tradurre e adattare" "Correggere un testo" "Trovare idee" "Imparare un programma")
    ;;
  come-chiedere)
    NOME="Come chiedere"
    slugs=(contesto forma conversare controllare ruoli)
    etichette=("Dare il contesto" "Chiedere la forma giusta" "Correggere il tiro" "Ragionare e controllare" "Ruoli e allenamenti")
    ;;
  cos-e-davvero)
    NOME="Cos'è, davvero"
    slugs=(prevede addestramento memoria errori persona)
    etichette=("Prevede, non sa" "Da dove viene quello che sa" "Cosa ricorda e cosa no" "Perché sbaglia con sicurezza" "Non è una persona")
    ;;
  privacy)
    NOME="Privacy e sicurezza"
    slugs=(non-incollare impostazioni azienda truffe app)
    etichette=("Cosa non incollare mai" "Le impostazioni da guardare" "In azienda" "Truffe con l'IA" "App ed estensioni")
    ;;
  verificare)
    NOME="Il kit di verifica"
    slugs=(quanto fonti numeri notizie cose-serie)
    etichette=("Quanto controllare" "Risalire alla fonte" "Numeri e date" "Notizie, foto e screenshot" "Salute, soldi e leggi")
    ;;
  costruire)
    NOME="Costruire con l'IA"
    slugs=(perche progetti app script metodo sicurezza)
    etichette=("Perché è brava a programmare" "Progetti e artefatti" "Una piccola app in un file" "Script per i tuoi programmi" "Come si lavora su un programma" "Sicurezza e responsabilità")
    ;;
  sul-tuo-pc)
    NOME="L'IA sul tuo PC e nei programmi"
    slugs=(salto agenti perche-locale cosa-serve testo-immagini-voce permessi)
    etichette=("Il salto dal browser al PC" "L'IA collegata ai programmi" "Perché un'IA in locale" "Cosa serve: scheda video e memoria" "Testo, immagini e voce in locale" "Permessi, sicurezza e aggiornamenti")
    ;;
  immagini)
    NOME="Immagini, voce, video"
    slugs=(creare modificare voce video riconoscere diritti)
    etichette=("Creare immagini" "Modificare le foto" "Parlare con l'IA" "Video con l'IA" "Riconoscere i contenuti generati" "Immagini, stili e voci di altri")
    ;;
  ragazzi)
    NOME="Ragazzi e scuola"
    slugs=(studiare compiti mi-capisce falsi genitori)
    etichette=("Un insegnante che non si stanca mai" "Compiti: scorciatoia o palestra?" "«L'IA mi capisce»" "Foto, compagni e falsi" "Per i genitori")
    ;;
  insieme)
    NOME="Insieme, passo passo"
    slugs=(accompagnare voce parole lettere truffe)
    etichette=("Accompagnare, non sostituire" "Parlarle a voce" "Le parole nuove" "Una lettera difficile" "Voci finte e truffe")
    ;;
  mondo)
    NOME="L'IA e il mondo"
    slugs=(promesse lavoro potere controllo notizie)
    etichette=("Promesse mantenute, e no" "Il lavoro che cambia" "Potere, guerra e regole" "«Ci sfuggirà di mano?»" "Leggere una notizia sull'IA")
    ;;
  in-tasca)
    NOME="L'IA in tasca"
    slugs=(spiegare riordinare registrare in-giro)
    etichette=("Fotografa e fatti spiegare" "Fotografa e riordina" "Registra, trascrivi, riassumi" "In giro e in casa")
    # Schede rapide, non lezioni: ogni trucco è un paragrafo con il suo titolo nella barra laterale
    PARAGRAFI_DAL_TESTO=1
    PAROLA="Scheda"
    ;;
  strumenti)
    NOME="Gli strumenti"
    slugs=(chat funzioni sul-pc)
    etichette=("Le chat più usate" "Le funzioni e i loro nomi" "Agenti e IA sul PC")
    # Schede di consultazione, non lezioni: paragrafi della barra laterale presi dal testo
    PARAGRAFI_DAL_TESTO=1
    PAROLA="Scheda"
    ;;
  *) echo "uso: $0 al-lavoro|in-tasca|come-chiedere|cos-e-davvero|privacy|verificare|immagini|costruire|sul-tuo-pc|strumenti|ragazzi|insieme|mondo"; exit 1 ;;
esac

RADICE="$(cd "$(dirname "$0")/.." && pwd)"
SITO="$RADICE/docs/$sez"
FR="$RADICE/bozze/$sez"
# la sezione che viene dopo questa ("cartella|numero|nome"), letta dall'elenco SEZIONI di aggiorna-menu.sh
PROSSIMA=$(sed -n '/^SEZIONI=(/,/^)/p' "$RADICE/bozze/aggiorna-menu.sh" | grep -o '"[^"]*"' | tr -d '"' |
  grep -v "^-|" | grep -A1 "^$sez|" | sed -n 2p)
mkdir -p "$SITO"
n=${#slugs[@]}

for i in "${!slugs[@]}"; do
  s=${slugs[$i]}
  f="$FR/$s.html"
  [ -f "$f" ] || { echo "manca $f"; continue; }
  TITOLO=$(sed -n 1p "$f"); DESC=$(sed -n 2p "$f"); OGT=$(sed -n 3p "$f"); OGD=$(sed -n 4p "$f")
  out="$SITO/$s.html"
  {
cat <<'EOF'
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
EOF
printf '  <title>%s — IA alla mano</title>\n' "$TITOLO"
printf '  <meta name="description" content="%s">\n' "$DESC"
printf '  <link rel="canonical" href="https://littlehouse-ai.github.io/%s/%s.html">\n' "$sez" "$s"
cat <<'EOF'
  <link rel="icon" href="../immagini/favicon.svg" type="image/svg+xml">
  <script>try{var t=localStorage.getItem('tema');if(t==='chiaro'||t==='scuro')document.documentElement.dataset.tema=t}catch(e){}</script>
  <meta name="theme-color" content="#2f4f47" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#283a35" media="(prefers-color-scheme: dark)">
  <link rel="preload" href="../font/atkinson-hyperlegible-next-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>

  <meta property="og:type" content="article">
  <meta property="og:locale" content="it_IT">
  <meta property="og:site_name" content="IA alla mano">
EOF
printf '  <meta property="og:title" content="%s">\n' "$OGT"
printf '  <meta property="og:description" content="%s">\n' "$OGD"
printf '  <meta property="og:url" content="https://littlehouse-ai.github.io/%s/%s.html">\n' "$sez" "$s"
cat <<'EOF'
  <meta name="twitter:card" content="summary">

  <link rel="stylesheet" href="../stile/stile.css">
  <script src="../stile/pagina.js" defer></script>
</head>
<body>
  <a class="salta" href="#contenuto">Vai al contenuto</a>

  <header class="testata">
    <div class="dentro">
      <a class="marchio" href="../index.html">
        <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="currentColor"/><path d="M8 15.5 16 8l8 7.5V24a1 1 0 0 1-1 1h-4.5v-5.5h-5V25H9a1 1 0 0 1-1-1z" fill="var(--carta)"/></svg>
        IA alla mano
      </a>
      <nav class="menu" id="menu" aria-label="Pagine">
EOF
cat <<'EOF'
      </nav>
      <button class="tondo tema" type="button" aria-label="Cambia tema">
        <svg class="luna" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
        <svg class="sole" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
      </button>
      <button class="tondo apri-menu" type="button" aria-expanded="false" aria-controls="menu" aria-label="Apri il menu"><span class="righe"></span></button>
    </div>
  </header>

  <main id="contenuto" class="lezione">

    <aside class="laterale" aria-label="Lezioni della sezione">
      <details class="laterale-box" open>
        <summary>In questa pagina</summary>
        <div class="laterale-elenco">
EOF
printf '          <p class="laterale-titolo"><a href="index.html">%s</a></p>\n' "$NOME"
echo '          <ol class="lezioni">'
for j in "${!slugs[@]}"; do
  if [ "$j" -eq "$i" ]; then
    printf '            <li data-lezione="%s/%s">\n              <a href="%s.html" aria-current="page">%s</a>\n' "$sez" "${slugs[$j]}" "${slugs[$j]}" "${etichette[$j]}"
    if [ "$PARAGRAFI_DAL_TESTO" = 1 ]; then
      # Schede con paragrafi propri: l'elenco nasce dalle <section id="…"> del frammento e dal loro <h2>
      echo '              <ol class="paragrafi">'
      tail -n +6 "$f" | awk '
        /<section[^>]*id="/ { match($0, /id="[^"]+"/); id = substr($0, RSTART + 4, RLENGTH - 5)
          if (id == "in-breve") { print "                <li><a href=\"#in-breve\">In breve</a></li>"; id = "" }
          next }
        id != "" && /<h2>/ { t = $0; sub(/.*<h2>/, "", t); sub(/<\/h2>.*/, "", t)
          print "                <li><a href=\"#" id "\">" t "</a></li>"; id = "" }'
      echo '              </ol>'
      echo '            </li>'
    else
      # Lezioni: paragrafi fissi dello schema, ma con il titolo che il paragrafo ha nel frammento (il suo <h2>);
      # se il frammento non lo ha, resta il nome fisso
      echo '              <ol class="paragrafi">'
      tail -n +6 "$f" | awk '
        BEGIN { n = split("in-breve|In breve;esempio|Un esempio guidato;come-funziona|Perché funziona;varianti|Tre situazioni tipiche;esercizi|Esercizi per casa;attenzione|Attenzione;hai-capito|Hai capito se…", v, ";")
          for (k = 1; k <= n; k++) { split(v[k], c, "|"); ids[k] = c[1]; tit[c[1]] = c[2] } }
        /<section[^>]*id="/ { match($0, /id="[^"]+"/); id = substr($0, RSTART + 4, RLENGTH - 5); next }
        id != "" && /<h2/ { t = $0; sub(/.*<h2[^>]*>/, "", t); sub(/<\/h2>.*/, "", t); gsub(/<[^>]*>/, "", t)
          if ((id in tit) && t != "") tit[id] = t; id = "" }
        END { for (k = 1; k <= n; k++) print "                <li><a href=\"#" ids[k] "\">" tit[ids[k]] "</a></li>" }'
      echo '              </ol>'
      echo '            </li>'
    fi
  else
    printf '            <li data-lezione="%s/%s"><a href="%s.html">%s</a></li>\n' "$sez" "${slugs[$j]}" "${slugs[$j]}" "${etichette[$j]}"
  fi
done
cat <<'EOF'
          </ol>
        </div>
      </details>
    </aside>

    <article>
EOF
tail -n +6 "$f"
echo
echo '      <nav class="avanti" aria-label="Lezioni vicine">'
if [ "$i" -gt 0 ]; then
  printf '        <a href="%s.html">← %s %d: %s</a>\n' "${slugs[$((i-1))]}" "$PAROLA" "$i" "${etichette[$((i-1))]}"
else
  if [ "$PAROLA" = Scheda ]; then echo '        <a href="index.html">← Tutte le schede della sezione</a>'; else echo '        <a href="index.html">← Tutte le lezioni della sezione</a>'; fi
fi
if [ "$i" -lt $((n-1)) ]; then
  printf '        <a href="%s.html">%s %d: %s →</a>\n' "${slugs[$((i+1))]}" "$PAROLA" "$((i+2))" "${etichette[$((i+1))]}"
elif [ -n "$PROSSIMA" ]; then
  # ultima lezione: rimanda alla sezione successiva (dall'elenco unico di aggiorna-menu.sh)
  printf '        <a href="../%s/index.html">Fine della sezione. Prossima: %s · %s →</a>\n' \
    "${PROSSIMA%%|*}" "$(echo "$PROSSIMA" | cut -d'|' -f2)" "${PROSSIMA##*|}"
else
  echo '        <a href="index.html">Fine della sezione: torna all'"'"'indice →</a>'
fi
cat <<'EOF'
      </nav>
    </article>
  </main>

  <footer class="piede">
    <div class="dentro">
      <p><strong>IA alla mano</strong> · aggiornato a dicembre 2026</p>
      <p>Nessun tracciamento, nessun cookie, nessuna pubblicità. Il sito è aperto:
        <a href="https://github.com/littlehouse-ai/littlehouse-ai.github.io">i testi sono su GitHub</a>.</p>
    </div>
  </footer>
</body>
</html>
EOF
  } > "$out"
  echo "scritta $sez/$s.html"
done

# Menu in alto: lo scrive aggiorna-menu.sh, da un unico elenco, in tutte le pagine del sito
bash "$RADICE/bozze/aggiorna-menu.sh"
