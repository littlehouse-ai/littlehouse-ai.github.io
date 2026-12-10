#!/bin/bash
# Riscrive il menu in alto (da <nav class="menu"> a </nav>) in tutte le pagine di docs/, da un unico elenco.
#
#   bash bozze/aggiorna-menu.sh
#
# Una sezione è "pronta" (link cliccabile) se esiste docs/<cartella>/index.html; altrimenti compare come "in arrivo".
# Sezione nuova o rinominata: si cambia solo SEZIONI qui sotto, poi si rilancia lo script.
# genera-lezioni.sh lo richiama da solo alla fine.
set -e
RADICE="$(cd "$(dirname "$0")/.." && pwd)"
DOCS="$RADICE/docs"

# cartella|numero|nome, nell'ordine della home. Una riga "-|Titolo" apre un gruppo (titoletto nel menu).
SEZIONI=(
  "-|Il percorso"
  "al-lavoro|01|L'IA al lavoro"
  "in-tasca|02|L'IA in tasca"
  "come-chiedere|03|Come chiedere"
  "cos-e-davvero|04|Cos'è, davvero"
  "verificare|05|Il kit di verifica"
  "privacy|06|Privacy e sicurezza"
  "immagini|07|Immagini, voce, video"
  "mondo|08|L'IA e il mondo"
  "-|Per andare oltre"
  "costruire|09|Costruire con l'IA"
  "sul-tuo-pc|10|L'IA sul tuo PC e nei programmi"
  "-|Per qualcuno in particolare"
  "ragazzi|11|Ragazzi e scuola"
  "insieme|12|Insieme, passo passo"
  "-|Da consultare"
  "strumenti|13|Gli strumenti"
  "glossario|14|Glossario"
)

# $1 prefisso dei link ("" nella home, "../" nelle sezioni), $2 sezione corrente ("" nella home),
# $3 = 1 se la pagina è l'indice della sezione
menu() {
  local p=$1 cor=$2 idx=$3 att="" c n nome href ac
  if [ -z "$cor" ]; then
    echo '        <a href="index.html" aria-current="page">Home</a>'
  else
    echo "        <a href=\"${p}index.html\">Home</a>"
    att=' class="attuale"'
  fi
  echo '        <details class="sezioni">'
  echo "          <summary$att>Sezioni</summary>"
  echo '          <ul class="sezioni-elenco">'
  for voce in "${SEZIONI[@]}"; do
    IFS='|' read -r c n nome <<< "$voce"
    if [ "$c" = - ]; then echo "            <li class=\"gruppo\">$n</li>"; continue; fi
    if [ -f "$DOCS/$c/index.html" ]; then
      ac=""; href="${p}$c/index.html"
      if [ "$c" = "$cor" ]; then
        href="index.html"
        if [ "$idx" = 1 ]; then ac=' aria-current="page"'; else ac=' aria-current="true"'; fi
      fi
      echo "            <li><a href=\"$href\"$ac><span class=\"sez-num\">$n</span>$nome</a></li>"
    else
      echo "            <li class=\"arrivo\"><span class=\"voce\"><span class=\"sez-num\">$n</span>$nome<span class=\"sez-stato\">in arrivo</span></span></li>"
    fi
  done
  echo "            <li class=\"tutte\"><a href=\"${p}index.html#pagine\">Tutte le pagine →</a></li>"
  echo '          </ul>'
  echo '        </details>'
}

blocco="$(mktemp)"
trap 'rm -f "$blocco"' EXIT
for f in "$DOCS"/index.html "$DOCS"/*/*.html; do
  rel=${f#"$DOCS"/}
  if [ "$rel" = index.html ]; then
    menu "" "" 1 > "$blocco"
  else
    sez=${rel%%/*}; nomefile=${rel##*/}
    if [ "$nomefile" = index.html ]; then menu "../" "$sez" 1 > "$blocco"; else menu "../" "$sez" 0 > "$blocco"; fi
  fi
  grep -q '<nav class="menu"' "$f" || { echo "senza menu: $rel"; continue; }
  awk -v B="$blocco" '
    /<nav class="menu"/ && !fatto { print; while ((getline riga < B) > 0) print riga; salta = 1; next }
    salta && /<\/nav>/ { print; salta = 0; fatto = 1; next }
    salta { next }
    { print }' "$f" > "$f.nuovo"
  mv "$f.nuovo" "$f"
done
echo "menu aggiornato in $(ls "$DOCS"/index.html "$DOCS"/*/*.html | wc -l) pagine"
