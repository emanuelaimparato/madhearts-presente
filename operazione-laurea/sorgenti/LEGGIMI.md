# Sorgenti di Operazione Laurea

Questi file servono a rigenerare `../index.html`. Non servono per giocare.

- `levels.js`: persone, piantine (stanze, oggetti, arredi) dei tre livelli.
- `core.js`: motore (risolutore, deduzione passo passo, testo dei suggerimenti).
- `gen2.js`: cerca un set di indizi con soluzione unica.
  Esempio: `node gen2.js 2 100 > best2.json` (livello 3, 100 tentativi).
- `best0/1/2.json`: soluzione e indizi scelti per ogni livello.
- `build2.js` + `template2.html` (gioco e finale con la mappa):
  `node build2.js ../index.html`
- `e2e2.js`: prova con Playwright su 390x700, salva screenshot in `shots/`.

Dopo ogni modifica: `node ../solver.js` deve dire che tutti i livelli hanno soluzione unica.

## Sito (GitHub Pages)

`node sito.js <cartella>` prepara il sito a partire da `../index.html`: aggiunge manifest,
icone (`icone/`) e service worker, così il gioco si installa sul telefono e funziona offline.
Il contenuto della cartella va copiato nel repository `emanuelaimparato.github.io`.

## Lettera per Martina

Il foglietto è sul tavolino della sala verde, nel livello 2. Il testo si scrive nella variabile `LETTERA`
in `template2.html` (cerca "lettera per Martina"); poi `node build2.js ../index.html`.
Se si arriva al finale senza averlo aperto, compare un avviso.
