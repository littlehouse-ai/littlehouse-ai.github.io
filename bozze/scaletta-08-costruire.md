# Proposta: sezione 08 "L'IA sul tuo PC" e nuova sezione "Costruire con l'IA"

Stato: **proposta da approvare** (2026-12-08). Nasce dalla richiesta di aggiungere alla sezione 08 le integrazioni
dell'IA con altri programmi (Inkscape, Blender…) e un'infarinata su come usare l'IA per creare app e programmi.

## La raccomandazione: due sezioni, non una

- **08 L'IA sul tuo PC** resta sui modelli che girano in locale: perché (privacy, offline, nessun abbonamento), cosa
  serve (scheda video, memoria), testo, immagini e voce in locale, limiti. Il tema è l'hardware e i dati.
- **Nuova sezione "Costruire con l'IA"**: script, integrazioni con i programmi, piccole app, agenti. Il tema è far
  fare all'IA cose che vanno oltre la chat.

Perché separarle: hanno prerequisiti diversi (per la 08 serve un PC adatto; per costruire basta il browser) e pubblici
diversi. "Costruire" è anche il punto in cui l'IA dà di più, e merita lezioni con esercizi veri, non una pagina in
fondo a un'altra sezione. Integrazioni con Inkscape e Blender: **non troppo avanzate**, se le dividiamo in due
livelli (sotto, lezioni 2 e 5).

Posizione: "Costruire con l'IA" come **09**; il Glossario passa a **10** e resta l'ultima voce. Basta una riga in
`SEZIONI` di `aggiorna-menu.sh` e una scheda in home.

Alternativa: una sola sezione 08 "Oltre la chat" con dentro tutto (locale + costruire), circa 8 lezioni. Più compatta
nel menu, ma lunga e con due argomenti che c'entrano poco tra loro.

## Scaletta di "Costruire con l'IA" (6 lezioni)

1. **Perché l'IA è brava a programmare** (Medio). Il codice è testo con regole rigide, e si prova subito: se è
   sbagliato, lo vedi. Cosa si può fare senza saper programmare, cosa no. Esempio: una formula che diventa una macro.
2. **Script per i programmi che usi già** (Avanzato). L'IA scrive, tu incolli ed esegui. Esempi: rinominare 200
   foto per data; in un programma di grafica vettoriale (Inkscape) un'estensione che ridimensiona tutte le forme; in un
   programma 3D (Blender) cinquanta copie di un oggetto disposte in cerchio dalla console Python. Sempre su una copia
   dei file.
3. **Una piccola app in un file** (Avanzato). Una pagina HTML che si apre con il doppio clic, senza installare niente:
   calcolatore delle ferie, divisione delle spese del viaggio, timer per le riunioni. Esempio guidato completo, dalla
   richiesta al file funzionante. È la lezione che fa dire "l'ho fatto io".
4. **Come si lavora con l'IA su un programma** (Avanzato). Piccoli passi; descrivere cosa deve fare, non come;
   incollare il messaggio d'errore così com'è; tenere le versioni che funzionano; riepilogo e conversazione nuova tra
   una fase e l'altra (lega con "Correggere il tiro").
5. **L'IA collegata ai programmi** (Esperto). Connettori e agenti: l'IA che apre Blender, disegna in Inkscape, legge e
   scrive file sul PC da sola. Cosa vuol dire darle questi permessi, perché serve un backup, quando conviene e quando
   no. Più dimostrazione che esercizio; i nomi dei servizi stanno nella pagina "Strumenti".
6. **Limiti e sicurezza** (Medio). Mai eseguire su dati importanti uno script che non hai provato su una copia; niente
   password e chiavi nel codice; chi mantiene un programma quando cambia qualcosa; quando serve un programmatore vero.

Regole del sito che valgono anche qui: nessun marchio di prodotti di IA fuori da "Strumenti" (Inkscape, Blender, i
fogli di calcolo sono programmi d'esempio, stabili: si possono nominare); esempi e conversazioni scritti a mano.

## Scaletta di "L'IA sul tuo PC" (5 lezioni, livello Avanzato/Esperto)

1. Perché in locale: dati che non escono, offline, niente abbonamento. E cosa si perde.
2. Cosa serve: scheda video e memoria, spiegate senza sigle; come capire se il proprio PC basta.
3. Testo in locale: un'IA che risponde senza internet.
4. Immagini e voce in locale.
5. Limiti, aggiornamenti e sicurezza (modelli scaricati da fonti affidabili).

## Da decidere con l'Autore

- Due sezioni (raccomandato) o una sola "Oltre la chat"?
- Quale delle due fare prima? Suggerimento: "Costruire con l'IA", che non richiede hardware e interessa di più.
