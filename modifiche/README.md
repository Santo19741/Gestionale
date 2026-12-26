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

## 7 dicembre — Account, profilo e utenti nuovi

- **+ Primo avvio "Hai un account?"** (sync.js): chi apre l'app per la prima volta su un telefono vuoto vede subito Accedi / Crea account / Continua senza account. Dopo l'accesso propone l'impronta per le volte successive. Chi ha già dati (come te) non lo vede.
  *Perché:* l'account è la prima scelta, e l'impronta evita di riscrivere la password.
- **+ Registrazione con codice di 6 cifre** al posto del solo link. Il codice resta richiesto anche se chiudi l'app per leggere l'email; c'è "Rimanda il codice". Il link continua a funzionare.
  *Perché:* più comodo dal telefono e conferma che l'email è tua.
- **+ Regole della password** (almeno 8 caratteri, una maiuscola, un numero, un segno speciale): l'elenco compare quando tocchi il campo e ogni regola diventa verde quando è rispettata. Con una password debole non parte nulla verso il server. In "Accedi" le regole non si applicano, così le password già esistenti funzionano.
- **+ Occhio nei campi password e frase segreta**: mostra o nasconde quello che scrivi.
- **~ Account compatto**: quando sei collegato la scheda diventa una riga (pallino, email, ultima sincronizzazione); i comandi si aprono toccandola. Niente più richiesta di accesso visibile.
- **+ Pallino di stato** sulla foto profilo (Impostazioni e Home), come Teams e Discord: Online, Assente, Non disturbare, Invisibile. Diventa grigio se non sei collegato all'account o sei senza rete. Lo vedranno gli amici quando arriverà la sezione Amici.
- **~ Foto profilo**: primo tocco mostra "modifica" dentro il cerchio, tocco fuori annulla, tocco su "modifica" apre la galleria; cestino piccolo per togliere la foto; senza foto compare l'iniziale del nome (anche in Home).
  *Perché:* niente più menu con tre bottoni.
- **~ App pulita per chi parte da zero**: niente fondi di esempio, niente nome "Andrea" nel saluto, riquadri Investimenti / Fondo pensione / Inv. assicurativi nascosti finché sono vuoti. I tuoi dati e la tua app restano come prima.
- **Sicurezza (controlli e correzioni):**
  - Il link di conferma ti fa entrare in automatico **solo** se la registrazione è partita da quel telefono con la stessa email. Così nessuno può farti entrare nel *suo* account con un link preparato e farsi mandare i tuoi dati.
  - Il service worker (sw.js) non tocca più le chiamate verso Supabase: solo i file del sito, i font e Anime.js.
  - Foto e stato del profilo accettati solo se validi (una "foto" deve essere davvero un'immagine): preparazione per quando vedrai le foto degli amici.
- **Test eseguiti** (browser desktop automatico, server Supabase simulato, nessun account vero creato): 51 controlli superati, tra cui password debole bloccata, occhio, codice giusto e sbagliato, ricarica a metà registrazione, frase segreta, dati solo cifrati sul server, profilo, stato, Home, utente esistente invariato, link truccato rifiutato, nome e foto truccati innocui. Rilanciati anche i test dei 10 utenti virtuali: nessun errore. **2 errori trovati e corretti** (iniziale che non si aggiornava scrivendo il nome; spunte delle regole colorate su tutta la riga).
- **Da fare su Supabase** (dal computer): modello email "Confirm signup" con il codice `{{ .Token }}`; stesse regole della password anche lato server (altrimenti si aggirano chiamando il server a mano); chiudere le registrazioni dopo la tua.

## 7 dicembre (mattina) — Account in alto e riquadro del codice

- **~ Account in cima alle Impostazioni**: è la prima scheda, prima del Profilo (prima stava in fondo, sotto Tema e Vibrazione).
  *Perché:* l'hai chiesto tu, deve essere la prima cosa che si vede.
- **~ Codice di conferma in un riquadro in primo piano**, con titolo "Codice di conferma email" e **6 caselle, una per cifra**: il cursore passa da solo alla casella dopo, "cancella" torna indietro, incollare il codice (anche con lo spazio in mezzo) o il suggerimento della tastiera riempie tutto, alla sesta cifra parte da solo. Codice sbagliato: caselle rosse che si svuotano. Si chiude con la X o toccando fuori; nella scheda Account resta "Inserisci il codice" per riaprirlo, e se riapri l'app (es. dopo aver letto la mail) ricompare da solo.
  *Perché:* l'hai chiesto tu, il campo unico in fondo era scomodo e brutto.
- **Test**: 63 controlli superati (tra cui digitazione, cancella, codice incompleto, sbagliato, incollato, chiusura e riapertura, ricarica), più i 10 utenti virtuali senza errori. **1 errore trovato e corretto**: il messaggio di errore nel riquadro usciva grigio invece che rosso (nome di classe già usato dall'app per i bottoni).

## 7 dicembre (sera) — Controllo plugin, Supabase più sicuro e test di sicurezza

- **Controllo dei plugin installati** (7): letto il codice di ognuno. Nessuno manda dati in rete da solo. Consigliato di togliere gia-chief-of-staff, il plugin github (doppione del connettore) e i tutor doppi; scollegare i connettori non usati.
- **+ CLAUDE.md** aggiornato nella cartella sul Desktop: regole di lavoro, com'è fatta l'app e cose da fare, letto da Claude Code a ogni avvio. Su GitHub resta la versione di stamattina; quella nuova, che elenca i punti deboli, sta solo sul Desktop.
- **Email che non arrivava**: l'account era già confermato dal 6 dicembre alle 21:06. Rifacendo "Crea account" con la stessa email Supabase risponde "ok" ma non manda niente, per non svelare chi è iscritto.
  - **~ L'app ora lo riconosce** e dice "Questa email ha già un account: usa Accedi", passando ad Accedi con l'email già scritta.
- **Supabase, impostazioni:**
  - password minimo 8 caratteri con maiuscola, minuscola, numero e segno speciale, controllate anche dal server;
  - codice email di 6 cifre (era 8), valido 15 minuti (era 1 ora);
  - accesso con link magico spento (l'app non lo usa, era una porta in più);
  - per cambiare password servono un accesso recente e la password attuale;
  - **registrazioni chiuse** (Andrea è già registrato): si riaprono quando ci sarà un servizio di posta per tutti.
  *Perché:* le regole solo nell'app si aggirano chiamando il server a mano.
- **+ Regola "una lettera minuscola"** nell'elenco della password, come richiede ora il server.
- **Non ancora fatto**: il testo dell'email (codice al posto del link) si cambia solo con un servizio di posta proprio (SMTP, es. Brevo o Resend). Serve un account di Andrea.
- **Test di sicurezza** (37 attacchi al server, tutti respinti):
  - senza login: leggere, scrivere, modificare, cancellare, SQL injection, tabelle interne, elenco utenti;
  - token falsi (firma inventata, "amministratore" senza firma);
  - registrazione e accesso: password deboli inviate al server, link magico, accesso anonimo, scoperta di chi è iscritto, SQL injection nell'email (bloccata dal firewall di Supabase);
  - un utente contro un altro (prova annullata alla fine, database verificato pulito): non legge, non modifica, non cancella, non scrive a nome dell'altro, non spegne la sicurezza, non cancella la tabella, non crea funzioni, niente dati oltre 5 MB, niente date false.
  - Security Advisor: 0 errori; 1 avviso (protezione password rubate, solo piano a pagamento).
- **Falle trovate e corrette nell'app** (app.js): con un **file di backup truccato** si poteva eseguire codice nascosto e leggere i dati in chiaro. I dati online invece sono cifrati, quindi non erano un rischio.
  - Icone personalizzate e colori delle categorie non venivano ripuliti. Ora lo sono sempre; il colore è accettato solo se è un vero codice colore; il ripulitore neutralizza anche l'apostrofo.
  - Un test con **ogni campo avvelenato uno per uno** (128 prove) ha trovato altri **17 campi numerici** pericolosi: importi, giorni, versamenti, valore quota, numero quote e identificativi di investimenti e fondo pensione.
  - **+ Controllo all'ingresso del backup**: i numeri devono essere numeri, codici e date solo caratteri normali, gli allegati solo immagini/file incorporati. Un file manomesso viene rifiutato e l'app dice quale campo non va. Gli importi scritti come testo ("12,50") vengono convertiti.
  - Verifica: 40 backup truccati su 40 rifiutati, nessun codice eseguito, dati esistenti intatti; backup normali, uno esportato dall'app e reimportato e uno vecchio funzionano.
- **+ Protezione contro le cornici** (clickjacking): se un altro sito apre il Gestionale dentro una sua pagina, l'app diventa invisibile e non cliccabile.
- **Cancello "senza account non si entra"**: pronto e testato (78 controlli), **non pubblicato** su richiesta di Andrea. Resta "Continua senza account" finché le email non arrivano a tutti. Il file pronto è sul Desktop in `_pronto/`.
- **Test**: 67 controlli, 10 utenti virtuali, 128 prove con campi avvelenati, 40 backup truccati, pagina pirata: nessun errore.

## 7 dicembre (notte) — Guida per l'account

- **+ Guida, sezione 20 "Account, codice di conferma e frase segreta"** (impostazioni.js): differenza tra Accedi e Crea account, regole della password, codice di 6 caselle, frase segreta, scheda da collegato.
  - Spiega anche cosa fare se compare "Codice di conferma inviato" ma l'email non arriva: di solito l'account è già confermato, quindi X → Cambia email → Accedi.
  *Perché:* ad Andrea è successo proprio questo; il telefono ricordava una registrazione rifatta su un account già confermato dal 6 dicembre.
- **Provato e scartato**: un tasto "Ho già un account · Accedi" dentro la schermata del codice (funzionava, 14 controlli superati). Non pubblicato: Andrea ha risolto da solo e ha preferito la spiegazione nella Guida.
- **Test**: sezione 20 visibile e leggibile, sezioni precedenti intatte, 67 controlli generali superati, nessun errore.

## 8 dicembre (notte) — Email per tutti con Brevo, verifica in due passaggi

- **+ Servizio di posta Brevo** (piano gratuito, 300 email al giorno) collegato a Supabase via SMTP (smtp-relay.brevo.com, porta 587). La chiave SMTP l'ha creata e incollata Andrea: non è nell'app né su GitHub, Supabase la tiene cifrata.
  *Perché:* il servizio di prova di Supabase mandava email solo all'indirizzo di Andrea; ora la conferma arriva a chiunque si registri.
- **+ Mittente dedicato "Gestionale" <gestionale.app.26@gmail.com>**, verificato in Brevo.
  *Perché:* chi si registra non vede l'email personale di Andrea. Senza un dominio proprio le email possono finire nello spam: con un dominio si risolve.
- **~ Email di conferma in italiano** con il **codice a 6 cifre** grande al centro (e il link come seconda possibilità). Oggetto: "Il tuo codice di conferma per Gestionale".
- **~ Brevo: blocco degli IP non autorizzati spento per le chiavi SMTP.** Bloccava Supabase ("Unauthorized IP address"). Scelto da Andrea: Supabase può cambiare server, la chiave sta solo in Supabase cifrata e gli account sono protetti con la verifica in due passaggi.
- **+ Verifica in due passaggi** su GitHub (app di autenticazione e GitHub Mobile, codici di recupero), Supabase (Google Authenticator, 10 codici di recupero) e Brevo (SMS, codici di backup).
  *Perché:* GitHub è la porta d'ingresso sia di Supabase sia del codice dell'app.
- **~ Registrazioni riaperte** su Supabase: chiunque può creare un account.
- **~ Scritta del mittente** aggiornata nel riquadro del codice (sync.js) e nella Guida, sezione 20 (impostazioni.js).
- **Prova reale**: registrazione con gestionale.app.26, email arrivata, codice accettato. Poi i due account di prova cancellati (resta solo l'account di Andrea). I 67 controlli automatici e quelli della Guida sono stati rilanciati: nessun errore.

## 8 dicembre (notte, dopo) — Senza account non si entra

- **− "Continua senza account"** (sync.js): per usare l'app serve un account. Chi apre l'app senza accesso vede la schermata "Accedi al Gestionale" con Accedi o Crea account.
  *Perché:* Andrea aveva chiesto di toglierlo appena le email di conferma arrivassero a tutti; ora arrivano tramite Brevo.
- I dati già sul telefono **non si perdono**: dopo l'accesso vengono caricati sul proprio account, cifrati.
- Chi è già entrato su quel telefono apre l'app **anche senza internet**, perché la chiave è salvata sul telefono.
- Dopo "Esci" la schermata d'accesso ritorna.
- **Test**: 78 controlli superati (utente nuovo, utente con dati, accesso, registrazione con codice, frase segreta, senza internet, Esci, email già registrata, link truccato, nome e foto truccati). I vecchi test basati su "Continua senza account" ora si fermano alla schermata d'accesso, come previsto.

## 8 dicembre (notte) — Amici, parte 1: tag e richieste

- **+ Database su Supabase** (file `supabase/parte1_amici.sql` sul Desktop):
  - tabella **profili**: un #tag unico per persona, nome e stato. Ognuno legge e modifica solo il proprio; l'ora dell'ultima presenza la mette il server;
  - tabella **amicizie**: richiesta e accettazione. Le vedono solo i due interessati; accetta solo chi riceve; chi manda può ritirare;
  - due funzioni controllate: **ricerca per tag esatto** (niente elenchi di iscritti) ed **elenco dei propri amici e richieste** (lo stato si vede solo tra amici accettati; Invisibile o assente da più di 5 minuti = non in linea);
  - limite di 20 richieste in attesa, tag e nome senza simboli < >.
  *Perché:* la prima metà della richiesta di Andrea (amici con #tag e pallino di stato), fatta in modo che nessuno veda chi non è suo amico.
- **+ Schermata Amici** (amici.js, voce "Amici" nel menu): scelta del #tag, Cerca, Invia richiesta, **Annulla richiesta**, Accetta, Rifiuta, elenco con pallino colorato, Togli. Ogni 2 minuti, ad app aperta, manda un "ci sono" per il pallino verde.
- **+ Guida, sezione 21 "Amici"**.
- **~ sw.js**: amici.js salvato per l'uso offline (cache v16).
- **Test**:
  - database di prova (stesso motore di Supabase): 48 controlli, tra cui profili altrui intoccabili, ricerca parziale o con % senza risultati, nessuno accetta al posto di un altro, chi non ha fatto l'accesso respinto;
  - schermata con tre utenti finti sul database di prova: 27 controlli (tag sbagliato o già usato, nome truccato innocuo, richiesta e annullamento, accetta, rifiuta, stati Non disturbare e Invisibile, togli amico, guida);
  - su Supabase dopo l'installazione: 6 accessi senza login tutti respinti; Security Advisor 0 errori (2 avvisi voluti sulle due funzioni, 1 sulla protezione password del piano a pagamento);
  - rilanciati i 78 controlli dell'account: nessun errore.
- **Prossimo**: parte 2 (chiavi per condividere in modo cifrato) e parte 3 (conto condiviso con invito da accettare, annullabile; chi crea il conto può allontanare l'altro; se l'amicizia finisce il conto resta al creatore).

## 8 dicembre (notte) — Amici: tag nel profilo e grafica ripulita

- **~ Il #tag si sceglie in Impostazioni**, nel Profilo sotto il nome, con la nota "Visibile solo agli amici". Si può anche cambiare: la spunta verde compare solo quando il tag scritto è diverso da quello salvato.
  *Perché:* l'ha chiesto Andrea, il tag fa parte del profilo.
- **~ Pagina Amici ripulita** (metodo unslop, modalità rifinitura: stessi colori, carattere e tema dell'app):
  - in alto solo il campo di ricerca con la lente; la ricerca parte da sola quando il tag è completo (o con Invio);
  - **−** titolo "Amici" ripetuto dentro la scheda, frase sul tag, scritta dello stato accanto al pallino (resta per chi usa il lettore dello schermo e tenendo premuto), "in attesa" ripetuto;
  - sezioni brevi: **Richieste**, **In attesa**, **Amici**; elenco vuoto: "Nessuno, per ora";
  - icone a linea al posto dei bottoni di testo: ✓ accetta (verde), ✕ rifiuta, icona per togliere un amico (grigia, non più "Togli" rosso su ogni riga); l'unico bottone pieno è **Aggiungi**;
  - **−** emoji 👥 nella voce di menu;
  - righe tutte alte uguali, spazi sulla griglia di 4px, messaggi senza punto finale.
  *Perché:* l'ha chiesto Andrea: meno scritte, grafica migliore.
- **~ Guida, sezione 21** aggiornata.
- **Test**: 30 controlli sulla schermata Amici e sul tag nel profilo (con tre utenti sul database di prova), 78 dell'account: nessun errore.

## 8 dicembre (notte, dopo) — Amici: confronto grafico e ritocchi

Ho confrontato la pagina Amici e il tag con la Home e le Impostazioni, nei temi scuro e chiaro, e li ho controllati con la skill unslop in modalità rifinitura.

- **~ Campo di ricerca senza doppia cornice**: prima era un riquadro dentro un'altra scheda; ora sta da solo in cima, come una barra di ricerca.
- **~ X per svuotare** grigia, in tema con l'app. Prima era la X blu del browser, fuori dai colori dell'app. Compare solo quando hai scritto qualcosa.
- **~ Campo attivo con bordo verde** al posto del contorno bianco spesso del browser.
- **~ Messaggi non di errore in grigio**: "È già tuo amico", "Richiesta già presente" ed "È il tuo tag" non sono più rossi. Il rosso resta solo per gli errori veri.
- **+ Numerino accanto alle sezioni** (Richieste 1, In attesa 1, Amici 3), piccolo e grigio.
- **~ "Salvato"** sotto il tag dopo 2,5 secondi torna "Visibile solo agli amici".
  *Perché:* l'ha chiesto Andrea: confronto della grafica e correzione con la skill più adatta.
- **Test**: 30 controlli Amici, 78 dell'account, più le prove della X e di "Salvato": nessun errore.
- **+ Icona "due persone" accanto ad Amici nel menu**, nello stesso stile a linea delle altre voci.
  *Perché:* l'ha notato Andrea, era l'unica voce senza icona.

## 8 dicembre (mattina) — Amici, parti 2 e 3: conti condivisi

- **+ Chiavi personali** (parte 2): ogni utente ha una coppia di chiavi. La pubblica sta nel profilo e la vedono solo gli amici; la privata resta sul telefono e, cifrata con la frase segreta, sul proprio account.
  *Perché:* serve per consegnare a un amico la chiave di un conto senza che il server possa leggerla.
- **+ Conti condivisi** (parte 3, file `condivisi.js` e `supabase/parte2_3_conti.sql` sul Desktop):
  - in **Impostazioni → Conti** c'è un'icona accanto a ogni conto: si apre "Condividi", si sceglie l'amico e si tocca **Invita**;
  - l'invito si vede **In attesa**, con **Annulla invito**;
  - l'amico lo trova in **Amici → Inviti ai conti** e nella campanella: con ✓ il conto compare anche a lui, **con tutte le voci, anche quelle passate**;
  - tutti e due vedono, aggiungono, modificano e cancellano le voci (scelta di Andrea); l'**iniziale** accanto alla voce dice chi l'ha scritta; nel selettore in Home il conto ha l'icona delle persone;
  - chi ha creato il conto può **Allontanare** l'altro: la chiave del conto viene rinnovata e tutte le voci ricifrate, così l'altro non legge più niente;
  - se **l'amicizia finisce**, l'amico esce da solo dal conto e il conto resta a chi l'ha creato (anche qui chiave rinnovata);
  - l'amico può uscire con **Esci dal conto**; quando non c'è più nessuno, il creatore può **Smettere di condividere**;
  - l'amico non può rinominare né eliminare il conto di Andrea.
  *Perché:* richiesta di Andrea: Cointestato condiviso con un amico, solo con invito accettato, annullabile, e il creatore decide chi resta.
- **Sicurezza:**
  - le voci viaggiano cifrate: il server non legge importi, categorie o note;
  - sul database: legge le voci solo chi ha accettato; invita solo il creatore e solo un amico; accetta solo l'invitato; l'autore e l'ora di ogni voce li mette il server; voci con chiave vecchia rifiutate; massimo 10 persone per conto e 20 conti condivisi a testa;
  - le voci che arrivano da un altro telefono passano lo stesso controllo dei backup (niente codice nascosto nei campi);
  - gli allegati (foto, PDF) non vengono condivisi: restano sul telefono di chi li ha messi.
- **~ sync.js, conti.js, amici.js, sw.js**: piccole aggiunte per collegare i conti condivisi (cache v17).
- **+ Guida, sezione 22 "Conti condivisi"**.
- **Test** (browser desktop, database di prova uguale a Supabase):
  - database: 59 controlli (inviti, accetta, annulla, allontana, amicizia finita, chiave rinnovata, intrusi e chi non ha fatto l'accesso respinti);
  - app con due utenti veri: 37 controlli (invito, annullamento, accettazione, voci e saldo che arrivano, modifica e cancellazione da entrambi i lati, nota con codice innocua, importo finto scartato, allontana, amicizia finita, smetti di condividere);
  - rilanciati 30 controlli Amici e 78 dell'account: nessun errore;
  - su Supabase dopo l'installazione: protezione righe attiva sulle 3 tabelle, nessuna funzione usabile senza accesso.

## 8 dicembre (pomeriggio) — Pen test, stress test e correzioni

- **Pen test** (nessun account creato, nessun dato toccato):
  - Supabase vero senza login: 47 attacchi (leggere, scrivere, modificare, cancellare su tutte le tabelle, funzioni, schemi interni, SQL injection, token falsi, elenco utenti), **tutti respinti**;
  - app in locale con finto Supabase: 38 campi di testo avvelenati, amico malintenzionato (nome, tag, stato, id truccati), 260 backup truccati un campo alla volta più 4 attacchi su 72 campi insieme, dato manomesso sul server, pagina pirata con cornice, link di conferma truccato: **nessun codice eseguito, nessun dato perso**.
- **Stress test** fino a 30.000 voci (circa 10 anni d'uso intenso) e 200 voci inserite di fila: tutto corretto, ma sono usciti tre punti deboli, ora corretti:
  - **~ Memoria dell'app piena** (app.js): prima la voce nuova compariva ma non veniva salvata, senza avvisi, e si perdeva chiudendo l'app. Ora compare l'avviso "Memoria dell'app piena: l'ultima modifica NON è stata salvata", l'elenco torna com'è davvero nel telefono e il riquadro resta aperto con quello che hai scritto.
    *Perché:* non perdere dati senza accorgersene (su Chrome il limite è di circa 5 milioni di caratteri, cioè circa 40.000 voci).
  - **~ Pacchetti grandi compressi** (sync.js): oltre 1,5 MB il pacchetto viene compresso prima di essere cifrato (circa 10 volte più piccolo).
    *Perché:* verso le 30.000 voci il pacchetto cifrato toccava il limite di 5 MB del server e la sincronizzazione si sarebbe bloccata. Sotto la soglia non cambia niente: un dispositivo non aggiornato continua a leggere i dati.
  - **~ Ricerca più veloce** (app.js): parte quando smetti di scrivere per un attimo e l'elenco mostra 200 risultati alla volta, con "Mostra altri" (i totali contano sempre tutto).
    *Perché:* con 30.000 voci ogni lettera bloccava l'app per alcuni secondi.
- **~ Messaggio chiaro** al posto di "OperationError" quando un dato online non si apre (frase cambiata su un altro dispositivo o dato danneggiato).
- **~ Versioni**: app.js v8, riepilogo.js v8, aspetto.js v2, sync.js v2, cache del telefono gestionale-v18.

---

## 8 dicembre (sera) — Backup automatico ogni 7 giorni

- **Cosa fa:** quando apri l'app (o ci torni) e l'ultimo backup ha 7 giorni o più, il file di backup si salva da solo nella cartella Download. Compare la scritta "Backup settimanale salvato nella cartella Download."
- **Quando aspetta:** se c'è la schermata d'accesso o il blocco con impronta, aspetta che tu entri.
- **Interruttore:** Backup → "Backup automatico" → Disattiva / Attiva. Accanto dice tra quanti giorni c'è il prossimo.
- **Avviso:** con il backup automatico acceso, l'avviso in Home compare dopo 8 giorni senza backup (cioè se quello automatico non è riuscito). Con il backup automatico spento resta dopo 30 giorni.
- **Limite:** un'app web non può lavorare a telefono spento o ad app chiusa: il backup parte alla prima apertura dopo i 7 giorni.
- File: `app.js` (v=9), `index.html`, `sw.js` (cache `gestionale-v19`).
- Provato sul computer: parte dopo 7 giorni, non parte se il backup è recente o se è spento, aspetta l'accesso, il file contiene tutto (voci, conti, impostazioni).

## 8 dicembre (sera, dopo) — Sottocategorie

- **+** Ogni categoria può avere delle sottocategorie, che sono facoltative (esempio: Casa → Affitto, Bollette).
- **Dove si creano:** in Categorie, sotto ogni categoria c'è "+ Sottocategoria". Tocca il nome per rinominarla, la × per eliminarla.
- **Nel modulo della voce:** se la categoria ha sottocategorie, sotto compare la scelta "Sottocategoria". Si può lasciare "Nessuna".
- **Dove si vedono:**
  - in Home e nel dettaglio ("Casa · Affitto");
  - nella ricerca;
  - in Per categoria, nel riquadro nuovo "Per sottocategoria", con il totale e la percentuale;
  - nella tabella Excel, nella colonna nuova "Sottocategoria".
- **Restano per categoria:** le torte e i grafici del Riepilogo.
- **Se rinomini una sottocategoria**, le voci si aggiornano. **Se la elimini**, le voci restano nella categoria, senza sottocategoria.
- Le spese fisse non hanno sottocategoria.
- File: `app.js` (v=10), `riepilogo.js` (v=9), `style.css` (v=8), `index.html`, `sw.js` (cache `gestionale-v20`).
- Provato sul computer: creare, rinominare ed eliminare; nomi doppi rifiutati; voce nuova, modifica e dettaglio; Home; ricerca; Per categoria; backup.

## 8 dicembre (sera) — Grafica nuova: le 6 migliorie scelte dalle anteprime

Andrea ha visto le anteprime Prima/Dopo e ha scelto tutte e 6. Sono tutte in un solo file nuovo, `grafica.js`, così si possono togliere in un colpo.
1. **Categorie:**
   - righe pulite con icona, nome intero (non va più a capo a metà parola), le sottocategorie in piccolo e il pallino colore;
   - toccando una categoria si apre un foglio dal basso con Rinomina, Cambia icona, Cambia colore, le sottocategorie ed Elimina (in rosso);
   - **perché:** prima ogni riga aveva Rinomina ed Elimina sempre visibili ed era facile toccarli per sbaglio;
   - tenendo premuta l'icona si riordina, come prima.
2. **Schede del Riepilogo** (Mese, Anno, Confronto, Spese fisse) su una riga sola. **Perché:** prima occupavano un terzo dello schermo.
3. **Home raggruppata per giorno:**
   - intestazioni "Oggi", "Ieri", "Sabato 5 dicembre" con il totale speso del giorno;
   - ogni voce mostra icona, categoria e sottocategoria, nota e conto;
   - la ricerca resta come prima.
4. **Grafici:**
   - la torta delle categorie diventa una classifica a barre con cifra e percentuale;
   - entrate e spese diventano una barra unica con "Rimasti" in grande;
   - nel grafico dell'anno tocchi un mese e vedi le sue cifre.
   - **Perché:** le fette piccole della torta non si leggevano.
5. **Schermata d'accesso:**
   - logo al centro, bottoni in basso e una riga che ricorda che i dati sono cifrati;
   - il modulo di accesso resta com'era.
6. **Leggibilità:**
   - i grigi piccoli (date, etichette) sono più scuri in chiaro e più chiari in scuro: contrasto da 3,4 a 5,1 in chiaro e da 3,9 a 5,6 in scuro (il minimo consigliato è 4,5);
   - il bottone "Scegli il tag" in Amici in tema chiaro passa da 2,0 a 5,0.
7. **Logo nuovo, il portafoglio:** Andrea l'ha scelto tra 5 proposte (freccia, barre, portafoglio, anello, lettera G).
   - È nella schermata d'accesso e nell'icona dell'app: `icona2.png`, portafoglio bianco su verde, a tutto riquadro, così Android lo ritaglia bene in tondo o a goccia.
   - **Perché un nome nuovo:** così il telefono si accorge del cambio e aggiorna l'icona. Il vecchio `icona.png` resta nella cartella, non viene più usato.
   - L'icona sulla schermata Home del telefono può metterci qualche ora a cambiare: lo decide Chrome.
- La guida (sezione Categorie) spiega il foglio nuovo.
- File: `grafica.js` (nuovo, v=1), `icona2.png` (nuovo), `index.html` (riga di grafica.js, icona, guida), `manifest.json` (icona), `sw.js` (cache `gestionale-v21`).
- Provato sul computer, non sul Pixel:
  - Home, filtro per conto e ricerca;
  - Categorie: foglio, tocco sull'icona, aggiungere ed eliminare una sottocategoria;
  - Riepilogo Mese e Anno, tocco sul mese;
  - schermata d'accesso nella scelta e nel modulo;
  - contrasto misurato nei due temi.

## 8 dicembre (sera) — Sblocco con volto o impronta

Andrea ha chiesto il "Face ID". Il blocco esisteva già ("Blocco all'apertura", nel menu Backup): ora è più visibile e più completo.
- **Impostazioni → Sicurezza:** interruttore "Sblocco con volto o impronta". Per accenderlo o spegnerlo il telefono chiede volto, impronta o PIN, così nessun altro può spegnerlo.
- **"Richiedi di nuovo quando torni nell'app dopo":** Subito, 1 minuto, 5 minuti o Mai.
  - **Perché:** prima il blocco scattava solo quando l'app si apriva da zero. Se restava aperta in sottofondo, chi prendeva il telefono entrava senza sblocco.
  - Chi accende lo sblocco da ora parte con 1 minuto.
  - Chi lo aveva già acceso resta su "Mai", cioè solo all'apertura, come prima.
- **Schermata di blocco:**
  - il portafoglio al posto dell'impronta;
  - il bottone ora dice "Sblocca con volto o impronta";
  - sotto c'è scritto che, se non ti riconosce, il telefono chiede il PIN.
- **In Backup**, al posto del bottone, c'è il rimando a Sicurezza.
- **Guida:** la sezione 12 è aggiornata.
- **Il volto funziona** se sul Pixel è attivo lo "Sblocco con il volto": la finestra è quella di Android, l'app non vede né il volto né l'impronta.
- **La scelta del tempo resta su questo telefono**, non va online. I dati online restano protetti dalla frase segreta, come prima.
- **File:**
  - `sicurezza.js` (nuovo, v=1): non tocca app.js, si appoggia alle sue funzioni di blocco;
  - `index.html`;
  - `sw.js` (cache `gestionale-v22`).
- **Provato sul computer con volto e impronta simulati, non sul Pixel:**
  - accendere e spegnere;
  - spegnimento annullato: il blocco resta;
  - Subito, 1 minuto (prima e dopo 60 secondi) e Mai;
  - nessun blocco ripetuto mentre si apre la finestra di Android.

## 8 dicembre (sera) — Frecce sul Giroconto

- La categoria "Giroconto", che l'app crea da sola al primo giroconto, ha come icona le frecce 🔄 al posto dell'etichetta generica 🏷️.
- 🔄 è anche tra le icone che si possono scegliere. Se avevi già scelto un'icona per Giroconto, resta la tua.
- File: `grafica.js` (v=2), `index.html`, `sw.js` (cache `gestionale-v23`). Provato sul computer.

## 13 dicembre — Messaggi fra amici

Andrea ha chiesto una chat fra utenti, dentro gli Amici.

- **Dove si trova:** nella pagina **Amici**, accanto a ogni amico, c'è l'icona del **fumetto**. Toccandola si apre la conversazione: messaggi a fumetti (i tuoi a destra), giorno e ora, in basso il campo per scrivere e la freccia per inviare.
- **Cifrata da capo a fondo:** la chiave nasce dalle **stesse chiavi ECDH dei conti condivisi** (le crea e le custodisce `condivisi.js`; `chat.js` le rilegge soltanto dal telefono), ma con un'altra *info* nella derivazione HKDF: `'chat'` invece di `'conto-condiviso'`.
  *Perché:* così la chiave della chat è diversa da quella dei conti condivisi. Chi avesse l'una non ha l'altra.
  Sul server restano solo testo illeggibile, chi scrive a chi e quando.
- **Serve la frase segreta a tutti e due:** senza, la chiave pubblica dell'altro non c'è ancora e l'app lo dice invece di fallire in silenzio.
- **Pallini:** il numero sul fumetto dice quanti messaggi nuovi ci sono da quell'amico; il totale finisce nella **campanella** in alto (un `.avviso` in Home, come fanno gli inviti ai conti condivisi). Si contano con `rpc/chat_nuovi`, che restituisce solo i numeri: i messaggi non vengono scaricati per far comparire un pallino.
- **Letto / inviato:** sotto ogni tuo messaggio. Chi riceve segna i messaggi come letti aprendo la conversazione (`letto` lo può scrivere solo chi riceve, e una volta sola).
- **Aggiornamento:** ogni 5 secondi mentre la conversazione è aperta, ogni 60 secondi il conteggio dei nuovi, e subito quando torni nell'app.
  *Perché a tempo e non istantaneo:* l'aggiornamento istantaneo (Realtime di Supabase) va acceso sulla tabella ed è un pezzo in più da mantenere; con il controllo a tempo non serve niente di nuovo. Si può cambiare dopo.
- **Niente notifiche ad app chiusa:** i messaggi si vedono all'apertura. Per le notifiche vere servirebbe un pezzo di server (Web Push); è un lavoro a parte.
- **I messaggi non restano sul telefono:** si rileggono dal server ogni volta (ultimi 200 della conversazione). *Perché:* niente spazio occupato in `localStorage` e niente copie in chiaro sul telefono. Di conseguenza senza connessione la chat non si vede.
- **Limiti e pulizia automatica** (decisi con Andrea per non far crescere il piano gratuito):
  - i messaggi più vecchi di **90 giorni** spariscono da soli;
  - di ogni conversazione restano gli **ultimi 2000**;
  - al massimo 2000 caratteri per messaggio e 120 messaggi al minuto a testa;
  - il **cestino** in alto svuota la conversazione **per tutti e due**, con conferma.
- **Se l'amicizia finisce**, i messaggi fra i due vengono cancellati dal server.
  *Perché:* senza la chiave pubblica dell'altro (che `amici_elenco` dà solo agli amici accettati) resterebbero comunque illeggibili: meglio toglierli.
- **Sul database** (`supabase/parte4_chat.sql`, da eseguire una volta sola): tabella `messaggi` con RLS attiva e forzata — la legge solo chi l'ha scritta o chi la riceve, la scrive solo chi la manda e solo a un amico (`ch_amico()`), `letto` solo chi riceve, cancella ognuno dei due. Mittente e ora li mette il server (trigger `ms_controllo`). Aggiunta la funzione `chat_nuovi()`. La funzione `amicizia_finita()` è stata riscritta: fa quello che faceva prima sui conti condivisi, più la cancellazione dei messaggi.
- **File:** `chat.js` (nuovo, v=1), `amici.js` (v=2: carica anche chat.js), `aspetto.js` (carica amici.js?v=2), `sw.js` (cache `gestionale-v24`, elenco con chat.js). Guida: nuova sezione **23. Messaggi**.
- **Non provato.** Su questo computer non c'è un modo per far girare l'app (niente Node né Python, e il browser di Claude non apre i server locali), e la chat richiede comunque **due account amici** per essere provata davvero. Controllato a mano: parentesi e stringhe di `chat.js` in pari, elenco di `sw.js` allineato ai file, SQL scritto sullo stesso schema della parte 2-3 già in funzione. Il primo giro va fatto sul telefono, in due.
- **Correzione subito dopo la pubblicazione:** i due file caricati da `amici.js` partivano in ordine sparso (gli script aggiunti da codice sono *async*): si vedeva dalla guida, dove la sezione 23 finiva prima della 22, e alla prima apertura di una conversazione le chiavi potevano non essere ancora pronte. Aggiunto `s.async=false`: ora parte prima `condivisi.js`, che crea le chiavi, e poi `chat.js`. File: `amici.js` (v=3), `aspetto.js`, `sw.js` (cache `gestionale-v25`).
- **Per tornare indietro:** togliere `'chat.js?v=1'` dalla riga in fondo ad `amici.js`. La pagina Messaggi sparisce e il resto non cambia; la tabella `messaggi` resta su Supabase, inutilizzata.

## 13 dicembre — Via la chiamata rotta del cambio euro/dollaro

Controllando l'app è venuto fuori che a ogni avvio il telefono provava a chiedere il cambio euro/dollaro a
`api.frankfurter.app`, e il browser bloccava la richiesta (CORS): nella console compariva un errore rosso,
sempre, e il cambio non arrivava mai.

- **Tolta la funzione `cambioAggiorna()`** e la sua chiamata all'avvio della sezione Azioni.
  *Perché:* non ha mai funzionato (l'errore c'era da sempre), e così sparisce anche l'unica chiamata
  dell'app a un sito che non sia Supabase.
- **Il cambio si scrive a mano**, come già si poteva fare: nel riquadro di un fondo in dollari, accanto a
  "cambio 1 € = …", c'è **cambia**. Nulla è cambiato nel funzionamento: prima o poi il valore andava
  messo a mano comunque.
- File: `azioni.js` (v=8), `index.html`, `sw.js`. Provato sul computer: nessun errore in console all'avvio.

## 13 dicembre — Guida rinumerata, e i file partono in ordine

Guardando la guida sono saltati fuori **tre numeri doppi**: due sezioni «16», due «17» e due «20».
C'erano da prima, nascosti: le sezioni le scrivono file diversi, e nessuno vedeva l'elenco tutto insieme.

- **Numerazione in fila da 1 a 26.** Cambiati solo i numeri, non i titoli e non i testi:
  18 Home (riquadro verde, previsione, grafico 7 giorni), 19 Impostazioni e profilo, 20 Azioni e valuta,
  21 Fondo pensione TFR ed Extra, 22 Account, 23 Più conti e giroconto, 24 Amici, 25 Conti condivisi, 26 Messaggi.
- **Il motivo vero era un altro, ed è più importante:** gli script che l'app si aggiunge da sola sono *async*,
  cioè partono appena arrivano, non nell'ordine in cui vengono messi. Per questo un numero poteva finire prima
  dell'altro. Ma l'app conta su quell'ordine anche per funzionare: i file caricati dopo **avvolgono** le funzioni
  di quelli caricati prima (`disegna`, `vai`, `salvaTutto`…). Finora è andata bene per fortuna, non per costruzione.
  - Messo **`s.async=false`** su tutti i caricamenti: `riepilogo.js` (impostazioni e aspetto), `impostazioni.js` (conti),
    `aspetto.js` (aspetto2, pulizia, animazioni, sync, amici), `amici.js` (condivisi, chat).
  - *Perché:* così l'ordine è garantito dal browser invece che sperato. È una riga per caricamento e non cambia niente di visibile.
- File: `impostazioni.js` (v=10), `conti.js` (v=2), `amici.js` (v=4), `condivisi.js` (v=2), `chat.js` (v=2),
  `riepilogo.js` (v=10), `aspetto.js` (v=3), `index.html`, `sw.js` (cache `gestionale-v26`).
  Controllato che ogni `?v=` nei caricamenti corrisponda all'elenco di `sw.js`, e che ogni file risponda sul sito.
- Provato sul computer, non sul Pixel: guida nell'ordine 1→26 senza doppioni, console pulita, i tre moduli
  (`__amici`, `__condivisi`, `__chat`) tutti caricati.

## 13 dicembre — Perché i messaggi non partivano

Andrea non riusciva a scrivere nelle conversazioni. Provando il server dall'esterno (solo con la chiave
pubblica, senza accesso) viene fuori la risposta che spiega tutto:

- `/rest/v1/messaggi` → **404 PGRST205**, «Could not find the table 'public.messaggi' in the schema cache»;
- `/rest/v1/rpc/chat_nuovi` → **404 PGRST202**, stessa storia per la funzione.

Vuol dire una di due cose: o l'SQL della parte 4 non è passato davvero, oppure è passato ma **Supabase
non ha ancora ricaricato l'elenco delle tabelle** (PostgREST tiene in memoria una copia dello schema).
Dal di fuori le due cose si somigliano; si distinguono solo dall'editor SQL, dove si vede se la tabella c'è.
Rimedio: `notify pgrst, 'reload schema';` — e se la tabella non c'è, rieseguire `supabase/parte4_chat.sql`.

Nel frattempo, una correzione in `chat.js` trovata rileggendo il codice:

- **Il fumetto accanto agli amici poteva non comparire mai.** `osserva()` (che sorveglia la lista degli amici
  e rimette il bottone ogni volta che `amici.js` la ridisegna) partiva solo da `parti()`, che riprova per
  due minuti e poi si arrende. Se la frase segreta veniva messa più tardi, l'osservatore non partiva più:
  il bottone compariva e spariva al primo ridisegno.
  - Adesso `osserva()` parte anche all'evento `statoSync`, cioè appena l'accesso è pronto, ed è protetto
    contro il doppio avvio (`osservato`).
- File: `chat.js` (contenuto, stesso `?v=2`), `sw.js` (cache `gestionale-v27`).
  *Perché non ho alzato il `?v`:* `sw.js` chiede ogni file alla rete con `cache: 'reload'`, quindi la copia
  nuova arriva comunque, e il nome nuovo della cache butta via quella vecchia. Alzare il numero avrebbe
  voluto dire toccare a catena `amici.js`, `aspetto.js`, `riepilogo.js` e `index.html` per una riga sola.

## 13 dicembre (sera) — Barra in basso e sezione "Numeri"

**Cosa è cambiato**

1. **Barra di navigazione in basso** (file nuovo `barra.js`). Una barra che galleggia sopra il
   contenuto con cinque posti: **Home**, **Numeri**, il **+** grosso al centro, **Amici** e **Altro**.
   *Altro* apre lo stesso menu ☰ di prima, che resta intatto con tutte le altre voci dentro.
2. **Sezione "Numeri"** (file nuovo `numeri.js`), raggiungibile dalla barra e anche dal menu.
   Tre schede: i quattro **numeri chiave** del mese (media al giorno, spesa più alta, giorno della
   settimana più caro, quanti movimenti), **le cinque spese più grandi** (si toccano e si aprono) e
   **le barre per categoria**. Le frecce in alto cambiano mese, come in Home.
3. **La Home non è stata toccata.** Nessuna riga sua è cambiata.

**Perché**

Andrea ha visto una app di spese su iPhone e voleva due cose di quelle: la barra in basso, che si
raggiunge col pollice senza arrivare al menu ☰ in alto a sinistra, e i numeri chiave a quadrotti.
Ha chiesto esplicitamente che i numeri stessero **in una sezione nuova** e che la Home restasse
com'era. Fra tre disegni di barra ha scelto quella staccata dal bordo con il + al centro.

**Scelte e conti che tornano**

- Il **+** è entrato nella barra, quindi il vecchio pulsante tondo in basso a destra (`.fab`) viene
  nascosto: faceva la stessa cosa e si sovrapponeva. Si riaccende da solo se si toglie `barra.js`.
- La barra ruba spazio in fondo, perciò `barra.js` aggiunge al `body` uno spazio sotto
  (`padding-bottom`) grande quanto la barra più il bordo del telefono (`env(safe-area-inset-bottom)`).
- **Nella chat la barra sparisce**: lì la casella per scrivere è incollata in fondo e la barra la
  copriva. Succede da sola quando si apre una conversazione.
- `barra.js` è caricato **per ultimo** da `amici.js` (con `s.async=false`): così tutte le pagine
  esistono già e il suo avvolgimento di `vai()` è l'ultimo della catena, quindi vede ogni cambio pagina.
- Il **pallino rosso** sopra *Amici* si accende quando ci sono messaggi nuovi: `barra.js` lo chiede a
  `window.__chat.stato()` ogni 4 secondi e a ogni `statoSync`.
- **Più conti**: i numeri sono quelli del conto scelto in Home. `conti.js` scambia `voci` solo
  *dentro* `disegna`, e quando la sezione Numeri si disegna il cambio è già rientrato: perciò
  `numeri.js` rifà da sé lo stesso filtro leggendo `localStorage.conti`, come fa già `grafica.js`.
  Così non si è dovuto toccare `conti.js`.
- Le barre per categoria **non sono nuove**: la sezione chiama `torta('nuCat', …)`, che da
  `grafica.js` (8 dicembre) disegna barre. Stessi colori e stesse icone del Riepilogo.
- Guida: aggiunta la sezione **27. Numeri**.

**Una cosa che Andrea credeva diversa**

Aveva chiesto «le barre al posto delle torte»: le torte erano già sparite l'8 dicembre con
`grafica.js`, anche sul sito pubblicato (verificato). Se sul telefono si vedono ancora, è la copia
vecchia in memoria: va svuotata **solo la cache** del sito. Resta a torta la **iconcina** accanto a
"Per categoria" nel menu, che non è stata cambiata.

**File toccati**

- Nuovi: `numeri.js`, `barra.js`.
- `amici.js`: in fondo, la riga che carica i file ora carica anche `numeri.js` e `barra.js`.
- `sw.js`: cache `gestionale-v28`, i due file nuovi nell'elenco.
- Come il 13 dicembre, **niente catena di `?v`**: `sw.js` chiede tutto alla rete con `cache: 'reload'`
  e il nome nuovo della cache butta via la vecchia.

## 14 dicembre — File vuoti sul sito, e l'app ora se ne difende

**Cosa è successo**

Dopo la pubblicazione del 13 dicembre sera, GitHub Pages ha cominciato a rispondere **"200 OK" con
zero byte** su una parte dei file, cambiando ogni volta: a volte `index.html`, a volte `amici.js`,
`grafica.js`, `sync.js`. Nel repository i file erano tutti integri (controllato su
`raw.githubusercontent.com`), quindi non era un problema del codice.

Si vedeva dall'etichetta della risposta (ETag): i file buoni avevano `W/"6b1ee56f-…"` con la
lunghezza giusta, quelli rotti `"6b1ee443-0"`, cioè **lunghezza zero all'origine**. Due pubblicazioni
diverse che convivevano dietro la rete di distribuzione: a seconda del nodo che rispondeva arrivava
l'una o l'altra. Con `app.js` vuoto l'app non parte: in console si vedeva
`Uncaught ReferenceError: voci is not defined`.

**Cosa ho fatto**

1. Rilanciata la pubblicazione, così la copia guasta viene buttata via.
2. **`sw.js` ora rifiuta le risposte vuote** (cache `gestionale-v29`):
   - in `install` i file si scaricano uno per uno e si salvano solo se non sono vuoti (prima c'era
     `addAll`, che salvava tutto e bastava un file irraggiungibile per far fallire l'installazione);
   - in `fetch`, se la rete risponde con zero byte e in memoria c'è la copia buona, **si usa quella**.

**Perché conta**

Il service worker si fidava di qualunque risposta con esito 200: una copia vuota sarebbe finita in
memoria al posto di quella buona, e l'app si sarebbe rotta anche da spenta, senza connessione. Ora
una giornata storta del sito non può più sporcare la copia sul telefono.

**Come accorgersene un'altra volta**

Dal computer, se un file del sito risponde `200` con `0 byte` mentre su
`raw.githubusercontent.com` è intero, è la pubblicazione: si rilancia con un commit qualsiasi.

## 14 dicembre — Via la messaggistica fra utenti

**Cosa è stato tolto**

Andrea ha detto che i messaggi fra utenti non gli servono. Tolto tutto:

- il file `chat.js` (cancellato: resta nella cronologia di GitHub, commit `d84fd18` e precedenti);
- la riga di `amici.js` che lo caricava e la voce nell'elenco di `sw.js`;
- il **fumetto** accanto a ogni amico e il **pallino dei messaggi** sulla barra in basso;
- la sezione **26. Messaggi** della guida; la sezione Numeri, che era la 27, è diventata la **26**;
- il file `supabase/parte4_chat.sql`, cancellato dal computer su richiesta di Andrea
  («cancella tutto tranquillo»). Non era su GitHub, quindi non si recupera da lì.

**Sul server non c'era niente da cancellare**

La tabella `messaggi` non è mai stata creata: l'SQL della parte 4 non è mai stato eseguito.
Verificato il 14 dicembre interrogando Supabase con la sola chiave pubblica:
`PGRST205 — Could not find the table 'public.messaggi'`. Quindi nessun messaggio è mai esistito e
non c'è niente da ripulire su Supabase.

**Numeri di versione di tutti i file alzati di uno**

Approfittando della ripubblicazione, ogni file ha preso un `?v=` nuovo (`app.js?v=11`,
`style.css?v=9`, `amici.js?v=5`, `numeri.js?v=2`, `barra.js?v=2`…) e la cache è `gestionale-v30`.

*Perché, visto che il 13 dicembre avevo deciso il contrario:* per via dei 200 vuoti di GitHub Pages,
browser e telefoni possono avere in memoria una copia **vuota** di un file con il vecchio indirizzo,
e la riusano finché non scade. Con un indirizzo nuovo il file viene per forza richiesto di nuovo.
Così non serve chiedere ad Andrea di svuotare la cache: si sistema da solo.

## Come tornare indietro

- Grafica: togliendo la riga che carica aspetto.js in riepilogo.js si torna alla grafica di prima del 6 dicembre.
- Ogni versione precedente resta nella cronologia di GitHub (Commits).
- Pulizia scritte: togliendo la riga di aspetto.js che carica pulizia.js tornano i titoli di prima.
- Animazioni: togliendo la riga di aspetto.js che carica animazioni.js l'app torna ferma come prima.
- Dati online: togliendo la riga di aspetto.js che carica sync.js la scheda sparisce e l'app torna solo sul telefono (i dati sul telefono restano).
- Account obbligatorio: la versione di sync.js con "Continua senza account" è nella cronologia di GitHub (commit del mittente Gestionale, 8 dicembre).
- Amici: togliendo la riga di aspetto.js che carica amici.js la voce Amici sparisce (le tabelle su Supabase restano, vuote o inutilizzate).
- Account e profilo del 7 dicembre: nella cronologia di GitHub c'è il commit precedente (f861199) da cui ripartire.
- Conti condivisi: togliendo da amici.js la riga che carica condivisi.js tutto torna come prima (le tabelle su Supabase restano, inutilizzate).
- Grafica nuova del 8 dicembre sera: togliendo da index.html la riga che carica grafica.js la grafica torna com'era (le sottocategorie restano).
- Sblocco con volto o impronta: togliendo da index.html la riga che carica sicurezza.js sparisce la card Sicurezza e il blocco al ritorno; il blocco all'apertura resta (in Backup va tolto anche `style="display:none"` dal bottone).
- Messaggi fra amici: la funzione è stata tolta il 14 dicembre. Per riaverla servirebbe ripescare `chat.js` dalla cronologia di GitHub e rifare l'SQL della parte 4 (cancellato).
- Barra in basso: togliendo da `amici.js` la riga che carica `barra.js` la barra sparisce e torna il pulsante tondo + in basso a destra.
- Sezione Numeri: togliendo da `amici.js` la riga che carica `numeri.js` sparisce la pagina e la sua voce nel menu (niente altro cambia).
- Regola unica del conto (15 dicembre): è una modifica interna, non si vede. Per tornare indietro basta il commit precedente nella cronologia di GitHub.

## 14 dicembre (sera) — Provato sul Pixel

Barra in basso e sezione **Numeri** aperte da Andrea sul suo telefono, con i suoi dati veri: la
barra c'è e i quattro riquadri dei numeri chiave tornano. Fino a quel momento erano stati visti solo
sul browser del computer, a mese vuoto e senza entrare nell'account.

Restano da provare sul telefono: il funzionamento **offline** (aprire l'app, chiuderla, modalità
aereo, riaprirla) dopo la modifica di `sw.js` che rifiuta le risposte vuote.

## 15 dicembre — I numeri del grafico dei 7 giorni non tornavano

Andrea: «premo su un giorno e mi dice una cifra più alta di quella che ho speso davvero».

**Cosa non andava.** Il grafico *Spese ultimi 7 giorni* in Home si ridisegna da solo quando lo
tocchi o lo trascini, cioè **fuori** dal momento in cui l'app disegna la pagina. Proprio in quel
momento, però, il filtro del conto non c'è più: `conti.js` scambia l'elenco delle voci solo per il
tempo del disegno, e poi lo rimette com'era. Risultato: al tocco la somma del giorno comprendeva
anche le voci **degli altri conti** e i **giroconti** (soldi spostati fra conti tuoi, che non sono
una spesa), mentre la lista lì sotto giustamente non li conta. Da qui le cifre più alte del vero.
Si vedeva anche in un altro modo: dopo il primo tocco le barre cambiavano altezza.

**Perché era successo.** La regola «quali voci devo guardare, secondo il conto scelto» era scritta
in tre posti diversi: in `conti.js`, ricopiata in `numeri.js`, e nel grafico dei 7 giorni non c'era
proprio. Tre copie della stessa regola vogliono dire, prima o poi, tre risultati diversi.

**Cosa è cambiato.**
- La regola ora sta **in un posto solo**, in `conti.js`, e si chiama `window.vociConto()`. La usano
  la Home, la sezione Numeri e il grafico dei 7 giorni. `numeri.js` non ha più la sua copia.
- Dentro `conti.js` anche il disegno della pagina usa la stessa funzione (`filtraConto`), così non
  esistono più due strade che devono dare lo stesso risultato.
- Ogni riga della lista porta ora scritto l'id della voce (`data-id="123"`). Prima chi doveva
  ritrovare la voce di una riga andava a leggerlo **dentro il testo** `onclick="mostra(123)"` con
  una ricerca a tentoni: lo facevano `grafica.js`, `animazioni.js` e `condivisi.js`. Bastava
  cambiare una virgola in quella scritta e la Home si sarebbe svuotata. Ora l'id si legge
  dall'attributo, e la vecchia strada resta solo come riserva.

**Cosa NON è cambiato.** Nella somma del giorno restano dentro le **spese fisse** datate quel
giorno (affitto, bollette: l'app le inserisce ogni mese con il giorno scelto) e gli **accumuli**
(investimenti, pensione). Non è un errore, è una scelta da fare: Andrea deve ancora decidere se il
grafico debba mostrare solo le spese vive della giornata o tutto con il dettaglio di cosa c'è
dentro.

Alzate tutte le versioni dei file (`?v=`) e la cache a `gestionale-v31`, come il 14 dicembre: dopo
quella volta la regola è che si alzano tutte, anche quelle dei file non toccati.

**Come è stata provata** (browser del computer, **non ancora sul Pixel**). Sul sito pubblicato, con
due conti finti e quattro voci finte tutte datate 12 dicembre: una spesa da 10 € e una da 15 € sul
Principale, un giroconto da 500 € e una spesa da 70 € sul Cointestato.

| Conto scelto | Barra del 12/12 al tocco | Totale del giorno nella lista |
|---|---|---|
| Tutti | 95,00 € | 95,00 € |
| Principale | 525,00 € | 525,00 € |

Prima della correzione, con *Tutti*, la barra avrebbe detto **595 €**: ci metteva dentro anche il
giroconto da 500 €. Provata anche la regola da sola: in *Tutti* restano fuori i giroconti normali e
l'entrata del giroconto fisso, dentro un conto si vede tutto quel conto, con un conto solo non
filtra niente, e rifiltrare una lista già filtrata non cambia il risultato. I dati finti sono stati
tolti subito dopo: niente è stato salvato.

---

## 19 dicembre 2026 — Il tasto «Altro» non apriva il menu

**Il difetto.** Sul telefono, premendo **Altro** nella barra in basso, non succedeva niente.

**Perché.** Due pezzi di codice si pestavano i piedi. `barra.js` apriva il menu al click; ma in
`app.js` c'è, da sempre, questa regola: *ogni click che non sia sul menu o sull'hamburger chiude il
menu*. Serve per far sparire il menu quando si tocca altrove. Il problema è che **lo stesso click**
che apriva il menu dal tasto Altro arrivava subito dopo anche a quella regola, che lo richiudeva
nello stesso istante. Il menu si apriva e si chiudeva in un battito: sembrava rotto. Dall'hamburger
in alto funzionava, perché quello è riconosciuto come eccezione.

**La correzione** (`barra.js`). Il tasto Altro ora guarda com'era il menu **prima** del click, e
decide **dopo**, quando il click ha finito il suo giro per la pagina:

```js
var era = m.classList.contains('on');
setTimeout(function(){ m.classList.toggle('on', !era); }, 0);
```

Così la regola di `app.js` resta intatta (il menu continua a chiudersi toccando altrove) e il tasto
Altro apre e chiude come deve. Nessun altro file toccato.

**Provato** nel browser del computer, **non sul Pixel**: prima pressione → menu aperto e visibile,
seconda → chiuso, terza → aperto.

## 19 dicembre 2026 — «Controlla i numeri» in Impostazioni

**Perché.** Dopo il difetto del grafico dei 7 giorni (15 dicembre) serviva un modo per accorgersi da
soli di quel genere di errori, senza aspettare che Andrea li noti. I test veri girano solo su Linux;
questa invece è una verifica che l'app fa **su di sé**, con i dati veri del telefono.

**Cosa fa** (`controllo.js`, card in fondo a Impostazioni, tasto *Controlla*). Due famiglie di
controlli, e **non cambia niente**: legge e basta.

1. *I numeri scritti sullo schermo*, rifatti a mano dalle voci vere: saldo, entrate, spese,
   accumulo, «ti rimane questo mese», la somma delle intestazioni dei giorni, ogni intestazione
   contro le righe che le stanno sotto, ogni barra degli ultimi 7 giorni contro il giorno nella
   lista, il numero di righe contro il numero di voci del mese.
2. *I dati*: id doppi, date storte, importi strani, tipi sconosciuti, voci su un conto cancellato.

Per collegare l'intestazione di un giorno al giorno giusto, `grafica.js` ora scrive la data in cifre
nell'attributo `data-g`: così il controllo non deve interpretare la scritta («Sabato 12 dicembre»).

Aggiunta la sezione **27** della Guida. Cache a `gestionale-v33`.

## 19 dicembre 2026 — Investimenti e pensione: pagina nuova

**Perché.** Richiesta di Andrea: *«voglio che visibili ci siano meno dati possibili, ma che per ogni
cosa io debba premere e si aprono nuove finestre»*. La pagina vecchia metteva tutto insieme —
tre riquadri, barre dei dodici mesi, riepilogo dell'anno, trenta versamenti di seguito — e andava
letta tutta in una volta.

**Com'è adesso** (file nuovo `investimenti.js`). In vista restano **cinque righe**:

- Investimenti, Fondo pensione, Investimenti assicurativi, ognuno col totale;
- *Come sono divisi*;
- *Andamento*.

Ogni riga apre una finestra che copre lo schermo, con la freccia per tornare.

- **Una categoria**: totale di sempre, il suo andamento, i versamenti divisi per **anno** (2026,
  2025…) e *Modifica il totale*. Aprendo un anno si vedono i suoi versamenti, uno per riga.
- **Come sono divisi**: una ciambella con tutti i soldi messi da parte, **di tutti gli anni
  insieme** (richiesta di Andrea: non divisi per anno). Il dito su una fetta accende quella fetta e
  al centro — dove sta il totale — compaiono il nome e la percentuale. Prima i dati comparivano in
  un riquadro di fianco: Andrea l'ha visto in anteprima e l'ha scartato.
- **Andamento**: quanto sono cresciuti mese per mese, dal primo versamento a oggi, una linea per
  categoria. Il dito mostra il mese e quanto c'era in ognuna.

**Scelte tecniche.**

- `app.js` non è stato toccato. I blocchi vecchi di `#accumulo` vengono **nascosti** dal CSS del
  modulo, così `disegnaPaginaAccu()` continua a girare senza errori (gli elementi esistono ancora) e
  `investimenti.js` ci mette sopra la vista nuova. Se un giorno il modulo non partisse, basta
  togliere il file: la pagina vecchia è ancora tutta lì sotto.
- Le voci si prendono sempre da `window.vociConto()` di conti.js: qui si disegna anche al tocco,
  cioè fuori da `disegna()`, dove lo scambio di `voci` di conti.js è già rientrato.
- Le chiavi (inv, pen, ass) arrivano da `ACCU_CHIAVI` di app.js: se un giorno ne aggiunge una,
  compare qui da sola.
- **Quale fetta sta sotto il dito**: si calcola l'angolo dal centro, non si chiede al browser «cosa
  c'è sotto». Durante le prove il browser rispondeva sempre con la schermata d'accesso, che sta
  davanti alla pagina; con l'angolo funziona comunque, e il dito non deve essere preciso.
- Nei grafici SVG i colori del tema sono scritti nello **stile** (`style="fill:var(--muto)"`), non
  negli attributi (`fill="var(--muto)"`): negli attributi di presentazione le variabili CSS non
  vengono lette.
- Il tasto **Indietro** del telefono chiude la finestra invece di uscire dall'app: aprendola si
  aggiunge un passo alla cronologia, chiudendola lo si toglie. L'app non usava `history` da
  nessun'altra parte.
- L'anno sotto l'asse del grafico, al primo e all'ultimo punto, si appoggia al bordo: centrato
  usciva a metà dal disegno e si leggeva «025».

Aggiornata la sezione **3** della Guida. Cache a `gestionale-v34`.

**Come è stata provata** (browser del computer, **non sul Pixel**). Il file è stato pubblicato prima
da solo, non collegato, e provato sul sito vero con sette versamenti finti su due anni: le cinque
righe e i totali (4.500, 1.500, 500 €), la finestra della categoria (2026: 2.300 €, 2025: 2.200 €),
la finestra dell'anno con le righe giuste e il `data-id`, la ciambella (69% / 23% / 8%) col dito su
due fette e nel buco centrale, l'andamento (22 mesi, tre linee) col dito all'inizio e alla fine, il
tasto Indietro, e tutte le finestre **senza nessun dato**. I dati finti sono stati tolti subito
dopo: niente è stato salvato.

---

## 24 dicembre 2026 — Grafica nuova: sfondo sfumato e fogli che galleggiano

**+ `tema.css`, `+ tema.js`** · ~ `amici.js`, `aspetto.js`, `riepilogo.js`, `index.html`, `sw.js`

### Perché
Andrea voleva rifare la grafica: «voglio tutto meno ammucchiato… voglio che sia per
bene». Le prime tre proposte (pulita / carta / elenco) non gli sono piaciute. Allora
ci ha mandato nove foto di un'altra app di conti che gli piace, dicendo: «non ti dico
che voglio la grafica in quel modo, però quella è carina. Poi sembra che ci manchi
qualcosa ancora».

Guardando le foto, quel «qualcosa» sono due cose precise:

1. **lo sfondo non è bianco**: è una sfumatura che copre tutta la pagina;
2. **le schede galleggiano** su quella sfumatura: bianche, molto arrotondate, con
   un'ombra appena accennata, e le voci di uno stesso gruppo stanno **dentro un
   foglio solo**, divise da una linea sottile, invece di essere riquadri staccati.

Dal lavoro del 6 dicembre (aspetto.css) l'app aveva `--ombra:none` e lo sfondo pieno:
tutto era corretto ma piatto, ed è per questo che sembrava «ammucchiato».
Andrea ha visto l'anteprima nuova e ha detto di applicarla a tutta l'app.

### Cosa è cambiato
- **Sfondo**: una sfumatura fissa su tutta la pagina (chiaro: azzurro → verde acqua;
  scuro: blu notte → verde scuro). Sta sull'`html`, non si muove con lo scorrimento.
- **Fogli**: card, conto, scheda della Home, righe, categorie, spese fisse, finestre e
  menu hanno sfondo chiaro semitrasparente con sfocatura, angoli a 20–22 px, nessun
  bordo e un'ombra morbida.
- **Home per giorno**: le voci dello stesso giorno formano **un foglio solo**, divise da
  una linea. Gli angoli arrotondati li prendono solo la prima e l'ultima riga del
  gruppo (`.apG + .apR` e `.apR:has(+ .apG)`).
- **Barra in basso**: resta dov'era, ma senza bordo, con vetro e ombra morbida; il
  tasto **+** ora usa il verde dell'app invece della vecchia sfumatura.
- **Testata**: vetro semitrasparente.
- Il verde è lo stesso di prima (`#13804a` chiaro, `#3ccf7e` scuro): Andrea l'ha
  chiesto esplicitamente. La scelta chiaro/scuro resta in Impostazioni, com'era.

### Scelte tecniche
- Tutto in un **file nuovo** (`tema.css`), caricato per ultimo da `tema.js`, che
  `amici.js` chiama in fondo alla sua lista (dopo `investimenti.js`, con
  `s.async=false`). Così le sue regole arrivano dopo `aspetto.css`, `aspetto2.css` e
  gli stili scritti dai moduli, e vincono senza dover inventare selettori contorti.
- **Nessun file di logica è stato toccato**: niente JavaScript dell'app, nessuna
  funzione rinominata. Per tornare indietro basta togliere `tema.js` dalla lista di
  `amici.js`.
- Schermata di sblocco e schermata d'accesso restano col loro fondo pieno: sono
  pensate apposta così.
- Cache del funzionamento offline alzata a `gestionale-v35`, con i due file nuovi
  nell'elenco.

### Come è stata provata
Nel **browser del computer**, non sul Pixel: sfondo, fogli, righe raggruppate e barra
in basso, sia in chiaro sia in scuro. Dopo la pubblicazione, sul telefono va svuotata
**solo la cache** del sito (mai i dati).

### Correzione dello stesso giorno
Alla prima prova lo sfondo restava bianco: `aspetto.js` e `aspetto2.js` rimettono il
proprio foglio **in fondo** alla testa della pagina al caricamento e dopo 1,5 secondi
(la loro funzione `ultimo`), quindi finivano dopo `tema.css` e vincevano loro. Ora
`tema.js` fa la stessa cosa, ma più tardi (a 2 e a 3 secondi, e dopo ogni cambio di
tema). Aggiunte nella stessa correzione: la linea fra due voci rientra e parte dopo
l'icona, e le righe di **Investimenti e pensione** sono raggruppate in due fogli come
nella Home. Cache alzata a `gestionale-v36`.

Il funzionamento **offline non è stato provato**: il pannello del browser usato per le
prove non permette di registrare il service worker (fallisce con qualsiasi file). Va
controllato sul Pixel.

## 24 dicembre 2026 — Movimenti a fisarmonica, via il tasto del menu in alto

Andrea, guardando l'app dopo la grafica nuova: «in azioni vedo ancora quella
cosa che ti dicevo, non c'è ancora il coso fisarmonica» e poi «e neanche in
fondo pensione». Più tardi: «leva i 3 puntini in alto, tanto non servono, c'è
nella barra in basso».

**Fisarmonica per anno (`azioni.js`, `pensione.js`)**
In Azioni e in Fondo pensione i movimenti erano un elenco unico che non
finiva più: per arrivare a quelli vecchi si scorreva all'infinito. Adesso sono
divisi per anno. Ogni anno è una riga con l'anno, quanti movimenti sono e il
totale versato; si preme e si apre, si ripreme e si chiude, con la freccia che
gira. All'apertura della pagina è aperto solo l'anno più recente.

È la stessa idea già usata in Investimenti e pensione il 19 dicembre: Andrea
vuole vedere poco e premere per aprire, non avere tutto davanti insieme.

Scelte tecniche: la funzione `fisa()` sta in `azioni.js` ed è esposta come
`window.__fisa`, così `pensione.js` (caricato dopo) usa la stessa e le due
pagine non possono divergere. Se per qualche motivo non ci fosse, pensione
torna da sola alla lista semplice. Quali anni sono aperti sta in memoria, non
in `localStorage`: deve durare finché l'app è aperta, non per sempre.
L'apertura è animata con `grid-template-rows` da `0fr` a `1fr`, che è il modo
di far scorrere un'altezza che non si conosce in anticipo.

**Via il tasto del menu in alto (`tema.css`)**
Il tasto con le tre righe in alto a sinistra apriva lo stesso identico menu del
tasto **Altro** della barra in basso. Due tasti per la stessa cosa. Tolto
quello in alto; il titolo della pagina prende il posto rimasto libero.
È nascosto con il CSS, non cancellato dalla pagina: `app.js` lo cerca per
decidere quando chiudere il menu, e così quel pezzo continua a funzionare e per
rimetterlo bastano due righe in meno in `tema.css`.

**Testo lungo in Numeri (`numeri.js`)**
Nelle cinque spese più grandi la riga sotto il nome (categoria e giorno) non
era tagliata: con una categoria dal nome lungo poteva uscire dal riquadro. Ora
si taglia con i puntini come il nome sopra. Era proprio quella la riga che usciva fuori
nella spesa del meccanico: Andrea l'ha confermato dopo la correzione.

**Tolta la pagina di anteprima**
`anteprima-grafica.html` è uscita dal sito: serviva a far vedere la grafica
prima di applicarla, e ora la grafica è nell'app. Resta nella storia di GitHub e
una copia sta in `_pronto/`, che non si pubblica.

Cache `gestionale-v39`.

**Come è stata provata**
Nel browser del computer (finestra da telefono, 375×812), **non sul Pixel**, con
movimenti finti inventati lì dentro e poi cancellati: Azioni con tre anni
(2026 aperto, 2025 e 2024 chiusi), premuto 2025 e si è aperto; Fondo pensione
con due anni; tema chiaro e tema scuro; controllato che il tasto del menu sia
davvero sparito e che `tema.css` resti l'ultimo foglio di stile caricato.
Il **funzionamento offline non è stato provato**: il browser di prova non
permette di registrare il service worker.

## 26 dicembre 2026 — Il grafico dell'andamento in Azioni

Andrea: «mi fai un grafico andamento per le azioni», e subito dopo «mostrami
prima dei modelli». Cosi' si e' fatto: prima tre modelli da guardare, poi uno
solo, quello scelto, dentro l'applicazione.

**I tre modelli.** Erano in una pagina a parte, `anteprima-grafico.html`, con
dentro dei numeri finti per far vedere la forma del disegno:

1. **Versato e valore** — una linea verde per quanto vale, una tratteggiata
   grigia per quanto ci hai messo, e lo spazio verde fra le due e' il guadagno.
2. **Versamenti e valore** — le colonnine di ogni versamento piu' la linea del
   valore.
3. **Solo il guadagno** — una linea sola che sale sopra lo zero quando guadagni
   e scende sotto quando perdi.

Andrea ha scelto il **numero 1**. La pagina dei modelli e' stata tolta dal sito
appena fatta la scelta, come la volta scorsa: resta la copia in `_pronto/`, che
non si pubblica mai.

**Com'e' fatto il grafico vero.** Sta in `azioni.js`, due funzioni nuove:

- `serie(fondi)` mette in fila i mesi dal primo movimento a oggi e per ogni
  mese calcola due numeri: quanto e' stato **versato** fino a li' (la somma dei
  versamenti) e quanto **valeva** (le quote possedute per l'ultimo valore quota
  conosciuto fino a quel mese). L'ultimo punto usa il valore quota di oggi, che
  e' piu' aggiornato di quello dell'ultimo movimento, ed e' gia' convertito se
  il fondo e' in dollari.
- `grafico(fondi, chiave)` disegna. E' un disegno SVG fatto a mano, nessuna
  libreria scaricata da fuori: l'app resta leggera e funziona anche senza rete.

**Dove si vede.** In fondo alla pagina **Totale** c'e' l'andamento di tutti gli
investimenti insieme; dentro ogni singolo investimento c'e' il suo. E' chiuso:
si preme **Andamento** e si apre, come la fisarmonica degli anni. Se Andrea lo
vuole gia' aperto quando entra, e' una riga da cambiare.

**I numeri si leggono sotto, non sopra il dito.** Passando il dito sul disegno
compare una riga tratteggiata verticale, due pallini sulle due linee, e sotto
al grafico si leggono mese, valore, versato e guadagno (verde) o perdita
(rosso). Il fumetto attaccato al dito era gia' stato bocciato il 19 dicembre in
Investimenti: copre proprio il punto che stai guardando.

**Se c'e' poco da disegnare.** Con un solo mese di movimenti il grafico non ha
senso e lo dice: «Serve piu' di un mese di movimenti per vedere un andamento».

Versioni: `azioni.js?v=12`, cache `gestionale-v40`.

### Come e' stata provata

Nel browser del computer, finestra stretta come un telefono (375 x 812), sul
sito pubblicato, con un investimento finto di otto movimenti dal marzo 2024 al
dicembre 2026. Il disegno viene su giusto, gli anni 2024-2025-2026 stanno sotto
l'asse, e passando il dito i numeri sotto cambiano: a settembre 2025 segnava
«Valore 2202,20 € · Versato 2250,00 € · Perdita −47,80 €», alla fine «Valore
5080,57 € · Versato 4700,00 € · Guadagno +380,57 €». I numeri finti sono stati
cancellati subito dopo.

**Non e' stata provata sul Pixel** e non e' stato provato il funzionamento
senza rete: il browser del computer, dentro Claude, non riesce a installare il
pezzo che fa funzionare l'app offline.
