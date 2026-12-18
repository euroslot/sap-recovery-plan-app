# Recovery Plan App – guida di installazione (PWA)

L'app è composta da due parti:
1. **Sito dell'app** (cartella `RecoveryPlanApp-PWA`) → pubblicato gratis su **GitHub Pages**. È ciò che gli operatori installano.
2. **Collegamento al foglio Google** (`Code.gs` + `appsscript.json`) → Apps Script, che scrive nel foglio. Non ha più pagina propria: risponde solo all'app.

Serve eseguire i passi 1–4 una sola volta.

## 1. Apps Script (il foglio)
1. Apri il Google Sheet → *Estensioni → Apps Script*.
2. **Elimina il vecchio `Index.html`** (se presente) e sostituisci tutto il contenuto di `Code.gs` con quello nuovo. In *Impostazioni progetto* attiva "Mostra il file manifest appsscript.json" e sostituisci anche quello.
3. *Distribuisci → Nuova distribuzione → App web*: **Esegui come: Me**, **Chi ha accesso: Chiunque**. Autorizza i permessi richiesti.
4. Copia l'indirizzo che finisce con `/exec` e aprilo nel browser: deve comparire `{"ok":true,...}`.
   Ogni volta che modifichi `Code.gs` serve *Gestisci distribuzioni → Modifica → Nuova versione*.

Non serve Google Cloud né nessun ID client.

## 2. Utenti e PIN
Alla prima richiesta di accesso compare nel foglio un tab **UTENTI** con le colonne:

| NOME UTENTE | PIN | NOME VISUALIZZATO | ATTIVO |
|---|---|---|---|
| mario.rossi | 4821 | Mario Rossi | SI |

- Una riga per persona. Il **NOME VISUALIZZATO** è quello che compare in alto nell'app e nel log delle ricerche SAP.
- **ATTIVO = NO** (o riga cancellata) toglie l'accesso: vale al più tardi entro metà durata sessione (circa 3 giorni e mezzo); per bloccare tutti subito cancella la proprietà `SEGRETO_SESSIONI` in *Impostazioni progetto → Proprietà dello script*.
- Dopo 5 PIN sbagliati l'utente è bloccato per 15 minuti.
- Il PIN è in chiaro nel foglio: proteggi il tab (solo i responsabili devono poterlo aprire) e non usare PIN uguali a password personali.
- Tutte le operazioni richiedono l'accesso: senza utente e PIN validi il server non scrive né legge nulla.

## 3. Impostazioni dell'app
Apri `config.js` e inserisci l'indirizzo `/exec`:
```js
API_URL: 'https://script.google.com/macros/s/..../exec'
```

## 4. Pubblicazione su GitHub Pages
1. Crea un repository su GitHub (es. `recovery-plan-app`) e carica **tutto il contenuto** della cartella (`index.html`, `sw.js`, `config.js`, `manifest.webmanifest`, `assets`, `fonts`, `lib`).
2. *Settings → Pages → Branch: main, cartella / (root) → Save*.
3. Dopo un minuto l'app è su `https://NOMEUTENTE.github.io/recovery-plan-app/`.
   Nota: il repository gratuito pubblico rende visibili i file del sito; `config.js` non contiene segreti.

## 5. Installazione sui dispositivi
- **PC (Chrome/Edge)**: apri l'indirizzo, accedi con utente e PIN, premi **Installa** (nella barra dell'app o l'icona nella barra degli indirizzi).
- **Android (Chrome)**: apri l'indirizzo, accedi con utente e PIN, premi **Installa** (o menu ⋮ → *Installa app*).
- **iPhone/iPad (Safari)**: Condividi → **Aggiungi alla schermata Home**.

Aprire l'app una volta online: da quel momento si avvia anche senza connessione.

## Come si comporta
- **Offline**: le registrazioni 1–3 restano sul dispositivo e partono in ordine al ritorno della rete; il progressivo viene assegnato solo alla scrittura nel foglio. Il versamento SAP (4) richiede connessione.
- **Sessione scaduta** (dopo 7 giorni): compare "🔒 Accedi di nuovo": basta reinserire il PIN (serve connessione). Le registrazioni restano in coda e partono dopo il nuovo accesso.
- **Aggiornamenti dell'app**: dopo aver caricato nuovi file su GitHub, aumenta il numero `VERSIONE` in `sw.js` (es. `rpa-v2`); gli utenti vedranno l'avviso e alla riapertura avranno la versione nuova.
- Se i dati del browser vengono cancellati, le registrazioni ancora in coda si perdono: sincronizza prima di pulire.
