# Gestionale — istruzioni per Claude Code

Questo file viene letto da Claude Code all'inizio di ogni sessione in questa cartella. Contiene il contesto del progetto, che fino al 7 dicembre 2026 è stato sviluppato nelle chat dell'app Claude.

## Il progetto

App web (PWA) per gestire entrate e uscite personali, usata soprattutto su un Pixel 10 e installata dalla schermata Home. Pubblicata con GitHub Pages da questo repository (branch `main`).

- Nessun framework e nessuna fase di build: HTML, CSS e JavaScript puri, serviti così come sono.
- Dati salvati sul telefono; facoltativamente sincronizzati su Supabase (progetto "gestionale", Francoforte), **cifrati sul dispositivo** con AES-256 prima dell'invio.
- Lingua dell'interfaccia e dei testi: italiano.

## File principali

- `index.html` — pagina unica dell'app
- `app.js`, `style.css` — logica e stile di base
- `aspetto.css/.js`, `aspetto2.css/.js` — grafica pulita e font Manrope; `aspetto.js` carica i moduli aggiuntivi
- `conti.js` — più conti, giroconti, giroconti fissi
- `impostazioni.js` — impostazioni, profilo, tema, vibrazione
- `riepilogo.js` — riepilogo e confronti
- `azioni.js`, `pensione.js` — fondi di investimento e fondo pensione
- `sync.js` — account Supabase, cifratura, sincronizzazione, registrazione con codice
- `animazioni.js` — animazioni con Anime.js (v4.5.0, verificata con impronta SRI)
- `pulizia.js` — pulizia delle scritte
- `sw.js` — service worker per l'uso offline: **ogni nuovo file del sito va aggiunto alla sua lista**, e non deve mai intercettare le chiamate a Supabase
- `manifest.json`, `icona.png` — installazione come app
- `modifiche/README.md` — registro di tutte le modifiche

## Regole di lavoro

1. **Registro delle modifiche obbligatorio.** Ogni modifica va aggiunta in fondo a `modifiche/README.md` (prima della sezione "Come tornare indietro"), con lo stesso stile: data, **+** aggiunta / **~** modifica / **−** eliminazione, frase breve e *Perché:*. Linguaggio semplice, niente gergo tecnico.
2. **Prima le anteprime.** Per novità grafiche o funzioni nuove, mostrare esempi o anteprime e lasciar scegliere l'utente prima di scrivere il codice.
3. **Spiegare cosa si fa e perché.** L'utente vuole imparare: spiegare in modo semplice ogni passo e a cosa serve.
4. **Testi corti nell'app**, con icone accanto alle scritte; niente frasi lunghe o spiegative (la Guida resta completa).
5. **Sicurezza prima di tutto.** Test di sicurezza seri (anche tipo penetration test) a ogni novità, soprattutto su account, Supabase e dati di altri utenti. Mai salvare dati leggibili sul server.
6. **Provare prima di pubblicare.** Testare in locale (anche con i "10 utenti virtuali" già usati in passato) e solo dopo fare commit e push su `main`.
7. **Si deve poter tornare indietro.** Le funzioni grandi vanno in file separati caricati da `aspetto.js`, così basta togliere una riga per disattivarle; aggiornare la sezione "Come tornare indietro" del registro.
8. I dati e l'app dell'utente esistente non devono cambiare quando si aggiungono funzioni per utenti nuovi.

## Cose aperte

- **Su Supabase (dal pannello web):** modello email "Confirm signup" con `{{ .Token }}`; stesse regole della password anche lato server; chiudere le registrazioni dopo quella dell'utente.
- **Multiutente:** sezione Amici con ricerca per #tag, stato online, gestione amicizie; conti privati o cointestati con altri utenti (solo amici), modificabili da entrambi; i nuovi utenti partono con l'app vuota.
- **Decisione ancora da prendere:** tenere i dati nel browser di ciascuno (online solo lo scheletro) oppure salvarli in tabelle SQL sul database, una riga per voce. Requisito: proteggere i dati di tutti gli utenti.
- Icone delle categorie stilizzate (bianche o nere) invece delle emoji: stile ancora da scegliere.
