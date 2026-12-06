# Registro delle modifiche del Gestionale

Cosa abbiamo cambiato, in ordine di tempo, e perché.
Legenda: **+** aggiunta · **~** modifica · **−** eliminazione

Le voci fino al 5 dicembre sono ricostruite dalla cronologia di GitHub e dalle note della chat. Da qui in avanti ogni modifica va aggiunta in fondo a questo file.

---

## 29 novembre — Nascita dell'app

- **+ App base in un solo file (index.html).** Voci di entrata e spesa con categoria, data e nota. Riepilogo del mese (entrate, spese, quanto resta), spese in rosso ed entrate in verde, ricerca e grafici a torta e a barre.
  *Perché:* serviva un gestionale semplice, solo sul telefono, con i dati salvati sul telefono.
- **+ Pagina Categorie** (aggiungi, rinomina, colore, elimina).
  *Perché:* volevi modificare le categorie dall'app, senza toccare il codice.
- **+ Installazione come app** (manifest.json, sw.js, icona nera e verde).
  *Perché:* aprirla dalla schermata Home del Pixel come un'app vera, anche offline.

## 30 novembre — Sicurezza e abitudini

- **+ Spese fisse** nel menu, sotto Home, inserite da sole ogni mese.
  *Perché:* non riscrivere ogni mese affitto, bollette e abbonamenti.
- **+ Blocco all'apertura** con impronta o PIN del telefono.
  *Perché:* proteggere i dati se presti il telefono.
- **+ Tema chiaro/scuro e Backup** (esporta e importa un file).
  *Perché:* comodità di lettura e nessun rischio di perdere i dati.

## 1 dicembre — Crescita

- **+ Investimenti e pensione (Accumulo)**, con riquadri in Home.
  *Perché:* vedere a parte i soldi messi da parte, senza confonderli con le spese.
- **+ Trascina per riordinare** categorie e spese fisse. **+ Icone per categoria** (cibo, viaggi, casa, salute, abbigliamento, banca).
  *Perché:* le richieste di ordine e riconoscimento a colpo d'occhio.
- **+ Esporta tabella per Excel**, divisa per mese.
  *Perché:* farti i tuoi grafici su Excel o Fogli Google.
- **− Password del backup**.
  *Perché:* non la volevi, era una complicazione.
- **+ Saldo del conto** modificabile. **+ Modifica e duplica una voce**.
  *Perché:* correggere senza dover cancellare e rifare.
- **~ App divisa in più file** (index.html, app.js, style.css) e **+ Guida dell'app**.
  *Perché:* il file unico era troppo grande da gestire; la guida spiega ogni funzione.
- **+ Colori del tema personalizzabili**, **+ Allegati alle voci** (foto o PDF), **+ Confronto tra anni**.
  *Perché:* richieste tue per personalizzare l'app, conservare scontrini e confrontare gli anni.
- **~ Ordine del menu**: Investimenti e pensione prima di Per categoria.
  *Perché:* è la sezione che usi di più.

## 2–3 dicembre — Azioni e fondi

- **+ Sezione Azioni** (azioni.js), poi rifatta per i fondi: un riquadro per ogni fondo (es. Morgan Stanley, BlackRock), con movimenti modificabili (data, versamento, commissioni, valore quota, quote).
  *Perché:* seguire i tuoi investimenti e vederli collegati alle uscite del gestionale.
- **+ Righe automatiche**: un'uscita in Investimenti crea una riga da completare in Azioni.
  *Perché:* non dimenticare di registrare l'acquisto delle quote.
- **~ Tutto in euro** nella sezione Azioni.
  *Perché:* l'hai chiesto tu: niente dollari e niente cambio.
- **− I 22 movimenti storici** scritti nel codice.
  *Perché:* preferisci inserirli a mano tu.
- **+ Riepilogo e confronto** in schede (Mese, Anno, Confronto, Spese fisse).
  *Perché:* raccogliere i grafici in un'unica pagina ordinata.

## 4–5 dicembre — Pensione, Home nuova, comodità

- **+ Confronto tra anni delle spese fisse** (riepilogo.js).
  *Perché:* vedere se le spese fisse crescono di anno in anno.
- **+ Fondo pensione** (pensione.js), con TFR.
  *Perché:* gestire il fondo come le azioni, con quote e valore.
- **~ TFR spostato da Entrata ad Accumulo**.
  *Perché:* il TFR non è un'entrata da spendere, va nel fondo.
- **+ Schermata di sblocco** con onda di luce e saluto. **+ Nuova Home** con "Ti rimane questo mese" grande e grafico delle spese degli ultimi 7 giorni.
  *Perché:* le hai scelte tu tra le anteprime.
- **+ Grafico 7 giorni scorrevole**: tocca una barra per vedere la spesa del giorno.
  *Perché:* guardare anche le settimane passate.
- **~ Per categoria**: scelta del periodo dal giorno al giorno.
  *Perché:* prima si vedeva solo l'anno intero.
- **+ Impostazioni**: tema chiaro/orario/scuro, vibrazione, profilo con nome e foto, ricerca per importo e date, previsione di fine mese.
  *Perché:* le hai scelte tu tra le novità proposte.
- **~ Backup** che salva anche profilo e impostazioni, e **~ Guida** aggiornata.
  *Perché:* con un ripristino non devi rifare le impostazioni a mano.
- **~ Foto profilo**: si tocca il cerchio per aggiungerla, modificarla o eliminarla.
  *Perché:* l'hai chiesto tu, era più naturale.

## 6 dicembre (notte) — Più conti

- **+ Più conti** (conti.js): selettore Tutti / Principale / Cointestato, giroconto, saldo per conto.
  *Perché:* hai un conto principale e uno cointestato.
- **+ Scelta del conto nelle spese fisse**.
  *Perché:* non tutte le spese fisse escono dal Principale.
- **~ Correzione del saldo per conto**: ora si scrive il saldo di oggi.
  *Perché:* il saldo del secondo conto restava su un valore sbagliato.
- **+ Giroconti fissi mensili** (es. Principale → Cointestato), visti come spesa del conto di partenza.
  *Perché:* il versamento mensile sul cointestato per te è una spesa del Principale.
- **~ Saldo grande in Home, poi tolto**: in Home è tornato "Ti rimane questo mese" e il saldo compare solo nell'animazione di sblocco.
  *Perché:* l'hai chiesto tu, volevi vedere subito quanto ti resta del mese.

## 6 dicembre (mattina) — Controlli e correzioni

- **~ Riquadri Investimenti, Fondo pensione e Inv. assicurativi** solo per Principale e Tutti.
  *Perché:* negli altri conti mostravano per errore i totali del Principale.
- **~ Uso offline**: il telefono salva anche impostazioni.js e conti.js.
  *Perché:* senza rete quelle parti non si caricavano.
- **~ Correzione importante**: guardando un altro conto non si perdono più i movimenti del Fondo pensione. La previsione conta anche i giroconti fissi.
  *Perché:* l'ha trovata la revisione del codice.
- **Prova con 10 utenti virtuali** (distratto, 4 conti, pensionato, 1500 voci, backup vecchio…): nessun errore trovato, nessuna modifica.
  *Perché:* controllare l'app come la userebbero persone diverse.

## 6 dicembre — Grafica

- **~ Grafica pulita** (aspetto.css, aspetto.js):
  - sfondo e schede pieni e neutri;
  - un solo verde per le cose importanti, cioè il tasto principale, la selezione e la barra di oggi;
  - icone a linea al posto delle emoji nell'interfaccia;
  - **−** sfumature, bagliori, effetto vetro e ombre.

  *Perché:* l'aspetto "fatto in automatico" (skill unslop): troppi colori ed effetti stancano e distraggono dai numeri. Il tema chiaro aveva il numero grande quasi illeggibile.
- **~ Font Manrope**, più leggero, con le cifre allineate (aspetto2.css, aspetto2.js).
  *Perché:* l'hai chiesto tu, volevi un carattere più leggero.
- **~ Testi accorciati.** Esempi: "Hai speso il 21% di quello che hai incassato" ora è "Speso il 21% delle entrate"; "Attenzione: di questo passo finirai il mese in negativo" ora è "Di questo passo chiudi in negativo".
  *Perché:* togliere le frasi lunghe e spiegative; la Guida resta completa.
- **− Spiegazioni ripetute** in Backup, Impostazioni, Spese fisse e Per categoria. **− Data lunga in Home**.
  *Perché:* il mese è già scritto sotto; liberare spazio.
- **~ Spazi compatti**: saldo in una riga, voci più fitte, margini ridotti.
  *Perché:* vedere più cose senza scorrere.
- **+ Icone accanto alle scritte**: menu, Entrate/Spese/Accumulo, riquadri dei fondi, Saldo, Giroconto, frecce dei mesi.
  *Perché:* riconoscere le voci a colpo d'occhio.
- **~ Tasti "Elimina"** con scritta rossa su sfondo neutro.
  *Perché:* i blocchi rossi pieni erano troppo forti.

## 6 dicembre — Avvisi

- **~ Avvisi in una campanella**: i riquadri arancioni in Home (backup, fondo pensione, investimenti da assegnare) ora stanno dietro una campanella in alto, con un numerino. Tocchi la campanella per leggerli; tocchi un avviso per andare alla pagina giusta.
  *Perché:* lasciare la Home più pulita.

- **~ Previsione di fine mese con etichetta**: al posto della frase rossa c'è un'etichetta con icona, "In negativo" (rossa, con triangolo) o "In positivo" (verde, con spunta). La frase della media è più corta.
  *Perché:* capire l'esito a colpo d'occhio, con la scheda più pulita.
- **+ Avviso in campanella** quando la previsione è negativa: "Chiuderai il mese in negativo (≈ cifra)". Toccandolo torni alla scheda.
  *Perché:* l'hai chiesto tu, volevi un vero avviso.
- **~ "Ti rimane questo mese" in rosso quando è negativo**.
  *Perché:* sul Pixel restava bianco anche sotto zero (errore della nuova grafica).

## 6 dicembre — Pulizia scritte

- **− Titoli "Nuova voce", "Nuova spesa fissa", "Nuovo movimento"** nei riquadri di creazione. In modifica resta solo "Modifica", nella copia "Copia"; nei movimenti di investimenti e fondo pensione resta solo il nome del fondo.
- **− Etichette "Nota" e "Allegati"** nel riquadro della voce: bastano "Aggiungi nota" e il bottone "Aggiungi allegato".
  *Perché:* scritte inutili, si capisce già cosa si sta facendo.
- **− Graffetta doppia**: negli allegati resta una sola graffetta, quella del bottone (anche nel dettaglio della voce).
  *Perché:* l'etichetta "Allegati" e il bottone avevano la stessa icona ripetuta.

## 6 dicembre (sera) — Animazioni

- **+ Animazioni con Anime.js** (animazioni.js, libreria gratuita caricata da internet e salvata dal telefono per l'uso offline):
  - le cifre di "Ti rimane questo mese", Entrate, Spese e Accumulo scorrono fino al valore nuovo, e ripartono da zero dopo lo sblocco;
  - nella schermata di sblocco il saldo conta da zero alla cifra;
  - una voce appena aggiunta entra da sinistra con una riga verde per un attimo;
  - i riquadri (nuova voce, dettaglio…) si aprono salendo;
  - nel Riepilogo e in Per categoria le barre crescono dal basso e le fette della torta si aprono.

  *Perché:* l'hai chiesto tu, per rendere l'app più viva. Se il telefono ha "riduci animazioni" attivo, non si muove niente; durante la ricerca le voci non si animano. Senza internet al primo avvio l'app funziona uguale, solo senza animazioni.

## 6 dicembre (sera) — Sicurezza, primo passo

- **~ Anime.js con impronta di controllo**: ora arriva dalla copia ufficiale dell'autore (v4.5.0) e il telefono la usa solo se l'impronta corrisponde. Una versione alterata viene rifiutata e l'app resta senza animazioni ma sicura.
  *Perché:* primo passo prima di portare i dati online; il codice preso da altri siti non deve poter leggere i tuoi dati.

## 6 dicembre (sera) — Dati online cifrati (Supabase)

- **+ Progetto Supabase "gestionale"** (piano gratuito, server a Francoforte) con la tabella `dati`: una riga per ogni pacchetto (voci, categorie, conti…), contenuto **cifrato dal telefono**.
  *Perché:* usare i dati su più dispositivi e averne una copia fuori dal telefono, senza che nessuno possa leggerli.
- **+ Regole di sicurezza sul database**: ognuno legge e scrive solo le proprie righe; chi non ha fatto l'accesso non vede nulla; limiti di dimensione; data di modifica messa dal server.
  *Perché:* anche con la chiave pubblica nel codice, senza il tuo accesso i dati restano chiusi.
- **+ Accesso con email e password**, con **email di conferma** obbligatoria (arriva solo agli indirizzi del tuo account Supabase).
  *Perché:* dimostrare che l'email è davvero tua e impedire account falsi.
- **+ Codice a 6 cifre (Google Authenticator)** facoltativo: se attivo, il database rifiuta chi ha solo la password.
  *Perché:* chi ruba email e password non entra senza il tuo telefono.
- **+ Frase segreta e cifratura AES-256** (sync.js): la frase diventa una chiave sul telefono (600.000 passaggi, lenti apposta contro chi prova a indovinare); sul server arriva solo testo illeggibile. La chiave resta salvata sul dispositivo, la frase no.
  *Perché:* nemmeno Supabase o chi rubasse il database può leggere i tuoi conti. Se perdi la frase, i dati online non si recuperano: resta il backup sul telefono.
- **+ Sincronizzazione automatica**: ogni modifica parte da sola dopo circa 5 secondi; senza rete riprova quando torna internet; all'apertura scarica le novità degli altri dispositivi. Prima della prima sincronizzazione salva una copia di sicurezza sul telefono.
  *Perché:* non doverci pensare.
- **+ Scheda "Online e sincronizzazione"** in Impostazioni, con avvisi nella campanella (codice o frase da inserire, nessuna connessione, sessione scaduta).
- **Test eseguiti** (con due account di prova poi cancellati): accesso, frase giusta e sbagliata, dati illeggibili sul server, nuovo dispositivo che riceve tutto, invio automatico, assenza di rete, sessione chiusa dal server, codice a 6 cifre (giusto, sbagliato, obbligatorio), intruso con un altro account (non legge, non scrive, non modifica, non cancella), nessun account (tutto rifiutato), dato manomesso (scoperto), unione dei dati di due dispositivi, codice QR. **5 errori trovati e corretti** prima di consegnarla (campi letti vuoti, regola del codice che bloccava tutti, stato "pronto" falso, sessione chiusa senza via d'uscita, QR non visibile). Controllo di sicurezza di Supabase (Security Advisor): 0 errori, 0 avvisi, dopo aver chiuso una funzione creata da Supabase che era chiamabile da internet.
- **Limiti noti**: gli allegati (foto e PDF) restano solo sul telefono; se due dispositivi modificano la stessa cosa senza rete, gli elenchi si uniscono (una voce cancellata su uno può ricomparire), per il resto vince la modifica più recente.

---

## Come tornare indietro

- Grafica: togliendo la riga che carica aspetto.js in riepilogo.js si torna alla grafica di prima del 6 dicembre.
- Ogni versione precedente resta nella cronologia di GitHub (Commits).
- Pulizia scritte: togliendo la riga di aspetto.js che carica pulizia.js tornano i titoli di prima.
- Animazioni: togliendo la riga di aspetto.js che carica animazioni.js l'app torna ferma come prima.
- Dati online: togliendo la riga di aspetto.js che carica sync.js la scheda sparisce e l'app torna solo sul telefono (i dati sul telefono restano).
