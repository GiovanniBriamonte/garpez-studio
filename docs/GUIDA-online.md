# Guida: chat, contatore ed email online

Questa guida serve per attivare tre servizi:

- **la chat Let's talk**, che manda le email;
- **il contatore "Unique visits"**;
- **il limite anti-spam della chat**.

Il codice è già pronto: mancano solo gli account e le chiavi.

L'ordine conta. I record DNS possono metterci un po' a propagarsi, quindi conviene iniziare da Resend.

> **Nota:** non ho potuto aprire i siti di Vercel, Resend e Upstash da qui. I passaggi sono quelli che conosco, ma un nome di menu o di bottone potrebbe essere leggermente diverso.

---

## 0. Cosa ti serve

- Accesso al progetto su **Vercel**.
- Accesso al pannello **DNS di garpez.studio**:
  - se i nameserver puntano a Vercel, è in Vercel → Domains;
  - altrimenti è nel pannello di chi ti ha venduto il dominio.
- La casella **ciao@garpez.studio** aperta, per la prova finale.

---

## 1. Resend: verificare il dominio garpez.studio

Resend manda le email della chat. Il dominio va verificato perché le email partano da `chat@garpez.studio` e non finiscano nello spam.

1. Crea un account su **resend.com**.
2. Vai in **Domains → Add Domain**.
   - Scrivi `garpez.studio`, il dominio principale e non un sottodominio.
   - Come regione scegli **Ireland (eu-west-1)**: i dati restano in Europa, ed è coerente con la pagina privacy.
3. Resend ti mostra una tabella di record DNS. Di solito sono questi:

   | Tipo | Nome (host) | Valore | A cosa serve |
   |---|---|---|---|
   | MX | `send` | `feedback-smtp.eu-west-1.amazonses.com`, priorità 10 | rimbalzi |
   | TXT | `send` | `v=spf1 include:amazonses.com ~all` | SPF |
   | TXT | `resend._domainkey` | una chiave lunga `p=MIGf…` | DKIM, la firma |
   | TXT (facoltativo) | `_dmarc` | `v=DMARC1; p=none;` | DMARC |

   **Copia i valori dal pannello di Resend, non da questa tabella**: la chiave DKIM è unica per te.

4. Aggiungi i record nel pannello DNS. Quattro attenzioni:
   - **Non toccare i record MX già esistenti su `garpez.studio`**: sono quelli che ricevono la posta di ciao@. Il record MX di Resend va solo sul nome `send`, cioè `send.garpez.studio`.
   - Se il pannello aggiunge da solo il dominio in fondo, scrivi solo `send` o `resend._domainkey`. Se scrivi `send.garpez.studio` diventa `send.garpez.studio.garpez.studio`.
   - Se esiste già un record `_dmarc`, non aggiungerne un secondo.
   - Se esiste già un TXT con `v=spf1` sul dominio principale, lascialo com'è: quello di Resend sta su `send`, quindi non si toccano.
5. Torna su Resend e premi **Verify**.
   - Di solito bastano pochi minuti, a volte qualche ora.
   - Quando tutti i record sono **Verified**, hai finito.

## 2. Resend: la chiave API

1. Vai in **API Keys → Create API Key**.
2. Compila così:
   - **Name:** `garpez-studio vercel`;
   - **Permission:** **Sending access**, che basta per mandare email;
   - **Domain:** `garpez.studio`.
3. Copia la chiave, che inizia con `re_`. **Si vede una volta sola**: incollala subito su Vercel (passo 4).

Il piano gratuito di Resend basta ampiamente per la chat.

---

## 3. Upstash: contatore visite e limite della chat

Un piccolo database Redis per due cose:

- il totale delle visite;
- il conteggio orario dei messaggi della chat.

Si crea da Vercel, che collega le chiavi da solo.

1. Su Vercel apri il progetto e vai in **Storage**.
2. Premi **Create Database** (o **Connect Store**) e scegli **Upstash → Redis**, dal Marketplace.
3. Compila così:
   - **Nome:** `garpez-redis`;
   - **Piano:** Free;
   - **Regione:** **Frankfurt (eu-central-1)**, per i dati in Europa.
4. Collegalo al progetto, almeno per l'ambiente **Production**.
5. Vercel crea da solo le variabili. Il codice accetta una di queste due coppie, quindi va bene qualunque delle due il pannello abbia creato:
   - `KV_REST_API_URL` e `KV_REST_API_TOKEN`, il nome storico;
   - `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`.

   Le altre variabili create insieme (`KV_URL`, `REDIS_URL`, `…_READ_ONLY_TOKEN`) lasciale stare: non danno fastidio.

**Consigliato:** metti anche le funzioni del sito vicino al database. Vai in **Settings → Functions → Function Region** e scegli **Frankfurt (fra1)**. Così chat e contatore girano in Europa e rispondono più in fretta.

Senza Upstash il sito funziona lo stesso, con due differenze:

- il contatore resta nascosto;
- il limite della chat vale per singola istanza del server, quindi è debole.

---

## 4. Vercel: le variabili d'ambiente

Vai in **Progetto → Settings → Environment Variables**.

| Nome | Valore | Serve? |
|---|---|---|
| `RESEND_API_KEY` | la chiave `re_…` del passo 2 | **Sì.** Senza, la chat risponde con un errore e non manda nulla. |
| `LETS_TALK_FROM` | `Garpez chat <chat@garpez.studio>` | No: è già il valore di default. Mettila solo per cambiare mittente, che deve essere sul dominio verificato. |
| `LETS_TALK_TO` | `ciao@garpez.studio` | No: è già il default. Mettila solo per ricevere su un'altra casella. |

Alcune note:

- Spunta **Production**.
- Spunta **Preview** solo se vuoi provare la chat anche nelle anteprime. Le email però partono davvero.
- Segna `RESEND_API_KEY` come **Sensitive**.

---

## 5. Ridistribuire

Le variabili valgono solo per i deploy fatti **dopo** averle salvate. Hai due modi:

- vai in **Deployments**, apri l'ultimo, poi **⋯ → Redeploy**;
- oppure fai un nuovo push.

---

## 6. Provare che tutto funziona

1. **Contatore**
   - Apri la Home in una finestra in incognito e premi **OK** sul banner dei cookie.
   - Compare "Unique visits" con un numero.
   - Ricaricando, il numero non sale: ogni browser conta una volta sola.
2. **Chat**
   - Manda un messaggio di prova con la tua email.
   - Deve arrivare a ciao@garpez.studio da `chat@garpez.studio`.
   - Premendo **Rispondi** deve comparire l'indirizzo che hai scritto nella chat.
3. **Se la chat dà errore**
   - Guarda in **Vercel → Logs** e in **Resend → Emails / Logs**.
   - Le cause più comuni: la chiave è stata salvata ma non hai ridistribuito, oppure il dominio non è ancora Verified.
4. **Limite**
   - Dal 6° messaggio nella stessa ora e dalla stessa rete, la chat si ferma.
   - In ufficio, sulla stessa Wi-Fi, il limite di 5 all'ora è condiviso: tienilo presente quando fate le prove.

---

## 7. Dominio e Google (dopo la pubblicazione)

- **Dominio principale:**
  - In Vercel → Domains imposta `garpez.studio`, **senza www**, come principale.
  - Imposta `www.garpez.studio` come redirect a `garpez.studio`.
  - Il motivo: i link canonici e la sitemap usano `https://garpez.studio`.
- **Google Search Console:**
  - Aggiungi la proprietà `garpez.studio`. Il tipo Dominio si verifica con un record TXT nei DNS.
  - Poi vai in **Sitemaps** e invia `https://garpez.studio/sitemap.xml`.
- **Anteprime social:**
  - Incolla un link nel **Post Inspector di LinkedIn** per vedere la card.
  - Lo stesso controllo funziona con qualunque sito che legge l'Open Graph.
  - La card del sito è `public/og/garpez.png`; ogni progetto ha la sua in `public/og/<slug>.jpg`.

---

## 8. Privacy: tre cose da confermare tu

La pagina `/privacy` descrive quello che il codice fa davvero. Tre punti però sono impegni dello studio, e vanno confermati:

1. **Fornitori e accordi (sezione 04):**
   - La pagina dice che Vercel, Resend e Upstash trattano i dati con accordi di trattamento (DPA) e con le garanzie del GDPR per i trasferimenti fuori dal SEE.
   - Controlla di avere o accettare i DPA:
     - per Vercel è incluso nei termini;
     - Resend e Upstash lo pubblicano nelle loro pagine legali.
2. **Statistiche di Vercel Web Analytics (sezioni 02 e 05):**
   - La pagina dice che non usa cookie, che il codice che distingue le visite si cancella dopo 24 ore e che l'indirizzo IP non viene salvato.
   - È quello che Vercel dichiara, ma da qui non ho potuto aprire la loro pagina: controlla su vercel.com/docs/analytics/privacy-policy che sia ancora così.
   - In Vercel → Analytics deve essere attivo **Web Analytics**, e in Vercel → Speed Insights **Speed Insights**: il codice c'è già (`<Analytics />` e `<SpeedInsights />` in `app/layout.tsx`).
   - Speed Insights: la pagina dice che misura i tempi di caricamento, la pagina e il tipo di dispositivo, senza cookie. Controlla anche questa.
3. **Conservazione delle email della chat (sezione 05):**
   - La pagina dice "il tempo necessario per parlarvi, e per il progetto se lavoriamo insieme; su richiesta le cancelliamo prima".
   - Se volete un termine preciso (per esempio 12 mesi), dimmelo e lo scrivo.

---

## Lista veloce

- [ ] Resend: dominio `garpez.studio` aggiunto (regione EU) e record DNS inseriti
- [ ] Resend: dominio **Verified**
- [ ] Resend: chiave API `re_…` creata (Sending access)
- [ ] Vercel → Storage: Upstash Redis creato (Frankfurt) e collegato a Production
- [ ] Vercel → Functions: regione Frankfurt (consigliato)
- [ ] Vercel → Environment Variables: `RESEND_API_KEY` (+ facoltative)
- [ ] Redeploy
- [ ] Prova contatore e chat
- [ ] Dominio principale senza www, con redirect da www
- [ ] Search Console + sitemap
- [ ] Vercel: Web Analytics e Speed Insights attivi, e frasi della privacy confermate
- [ ] DPA e conservazione email confermati
