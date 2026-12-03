# garpez.studio · to do per priorità

Aggiornato: 3 dicembre 2026
Regola: **UI e UX = Figma** (file `LY5HIX6lw5Rl9hMA97XbGQ`, pagina Sito). Il repo `GiovanniBriamonte/garpez-studio` è lo stato dell'arte: si riusa il codice, non la grafica.

---

## 🛠 Stato del codice · branch `arcade`

Branch `arcade` (da `main` f7c6d11). `main` non è stato toccato. Il branch `garpez-tv` va cancellato a mano su GitHub (dal proxy non si può).

- [x] **Blocco 1 · base:** token 1:1 da Figma, font, pill e bottoni, icone, navbar desktop e mobile, menu mobile, footer (punti gialli, lettere che saltano, Copy email), suono, onda di pixel blu
- [x] **Blocco 2 · Landing:** TV 3D con dive, barra blu funzionante, cookie (desktop accanto, mobile dentro la TV), contatore visite, Pitch Deck, Showreel
- [x] **Blocco 3 · chat + email:** chat viola completa (menu, progetto una domanda alla volta, riepilogo, invio), codici e comandi, `/api/lets-talk` con Resend
- [x] **Blocco 4 · pagine:** Work (griglia e List), Progetto, Info, Store, Prodotto, carrello, 404, Privacy, toast
- [x] **Blocco 5 · codici:** NEGATIVE e KONAMI dai frame Figma, PIXEL (filtro a quadrettoni), ARCADE entrando nella TV, jingle GARPEZ tornando in Home, pill "CODICE ✕", contatore CHEATS n/5 in navbar (solo KONAMI), MUTE
- [ ] **Blocco 6 · verifica finale:** giro completo su telefono vero, accessibilità, prestazioni

**Dove si mettono i contenuti**
- Progetti (testi, video, gallerie, colore del bordo in KONAMI): `src/site/projects.ts` · media in `public/projects/` · immagine di condivisione in `public/og/<slug>.jpg`
- Prodotti dello Store: `src/site/store.ts`
- Link Instagram: `src/site/links.ts` (`INSTAGRAM_URL`)

**Per andare online:** passo passo in `docs/GUIDA-online.md`
- `RESEND_API_KEY` (obbligatoria), `LETS_TALK_FROM` e `LETS_TALK_TO` (facoltative), dominio verificato su Resend
- Upstash da Vercel → Storage (`KV_REST_API_URL` e `KV_REST_API_TOKEN`) per visite e limite della chat: senza, il contatore resta nascosto

**Scelte fatte da me, da confermare**
- Testi segnaposto: risposte della chat, indizi, categorie e descrizioni dello Store (tranne le mutande), fisarmonica del prodotto, taglia "Andrea's"
- Info: nome "Gyo" e pill dei ruoli come nella versione desktop
- 404: PIXEL si sblocca cliccando lo "0"
- Spazio sotto le pagine: copiato da Figma pagina per pagina (da 246 a 523 px), forse va uniformato
- NEGATIVE: Figma non ha la modalità Dark nelle variabili, i colori sono presi dai frame; il testo blu sulle tinte scure è schiarito (`#8aa4ff`, approvato) per leggerlo
- NEGATIVE e KONAMI: chat, toast e carrello seguono le modalità (3 dic)
- PIXEL: tocca immagini e video delle pagine, non la TV 3D della Landing (troppo pesante)
- Gli effetti durano la visita; i codici trovati restano per sempre
- Privacy (3 dic): da confermare i DPA dei fornitori e quanto teniamo le email della chat (fine di `docs/GUIDA-online.md`)

---

## 📅 Piano di domani

1. **Mattina, insieme: chiudere le regole della UI** (LED nelle pill, faccine del bottone, modalità retrò di KONAMI e versione dark da approvare in Figma)
2. **Poi in parallelo:**
   - **Gyo:** contenuti dei 5 progetti, GIF, canale segreto, TV
   - **Claude:** codice del layout su un branch separato del repo, con segnaposto al posto dei contenuti
3. **Sera:** i contenuti entrano al posto dei segnaposto → anteprima su Vercel da rivedere

---

## 🎨 Figma · tutto insieme

File `LY5HIX6lw5Rl9hMA97XbGQ`, pagina Sito.

**Domattina, insieme (regole della UI)**
- [x] Forme e LED: pill quadrate (sezioni, filtri, valori) con LED solo se attive; Bottone piccolo tondo con icona (→ ← ✕ ↗ copia); bottoni grandi tondi, quadrati solo per Send it / Notify me / Checkout. Applicato a tutto il file
- [x] Bottone Let's talk: icona gamepad al posto delle faccine
- [x] Bottone Let's talk, messaggio nuovo: il cerchio diventa giallo con il numero al posto del gamepad (Prova 1), nel componente
- [x] Bottone Let's talk nei colori della chat: pill viola chiaro, cerchio viola con gamepad bianco, testo e cursore viola; messaggio nuovo = cerchio giallo con il numero
- [x] Facce pixel eliminate: segnaposto foto in Info, avatar chat e dialoghi
- [x] Chat definitiva (componente "Let's talk · chat"): viola. Fondo viola a tono basso, Andrea e Giovanni a sinistra con fumetti viola chiaro e foto su viola, risposte del visitatore a destra in viola pieno, bottoni del menu multicolore, riga in basso bianca, invio viola. Desktop e mobile. Tutte le altre versioni eliminate
- [x] Modalità arcade (KONAMI) e dark (NEGATIVE) disegnate da Gyo su tutte le pagine

**Dopo, da applicare (Claude)**
- [x] Crema tolto da tutto il file (306 usi → bianco); variabili crema rinominate "_non usare"
- [x] Carrello: più contrasto (fondo bianco, bordo, Checkout disattivato leggibile)
- [x] Eliminati il vecchio Pannello Let's talk e le chat di prova

---

## 🔴 Priorità 1 · senza questi non si parte (domani)

**Contenuti** (giornata di domani)
- [ ] Per ogni progetto:
  - [ ] video della card (breve, loop, muto)
  - [ ] 6 schermate per la lista Work
  - [ ] video hero 16:9, max 20 s (i video ci sono già: da tagliare)
  - [ ] 2 immagini 4:3, 1 immagine o video 16:9, 3 immagini 3:4
  - [ ] testi: titolo di una riga, About the client (2–3 frasi), What we did, servizi, anno, link
- [ ] GIF nel titolo di Info ("Two people [GIF] making…"): esportare le vostre 2 GIF pixel come MP4 muto in loop, quadrato
- [ ] Testi grezzi a Claude per adattarli ai blocchi di Figma


---

## 🟠 Priorità 2 · prima di andare online

**Sviluppo** (in parallelo, branch separati)
- [ ] **Gyo · TV:** tutti i canali; grafica attuale; "CHEAT: ARCADE" sul canale 00. File: `src/tv-engine.js`, `src/about/`, `src/commercial/`, `app/television.tsx`, `app/channels.ts`, `styles/tv.css`, `public/tv/`
- [x] **Claude · layout:** pagine nuove, componenti, chat + `/api/lets-talk`, `app/layout.tsx`, `app/shell.tsx`, Landing (branch `arcade`, blocchi 1–5)
- [ ] Punto d'incontro: Landing con televisore e "dive" (`src/landing/tv-stage.js` si tocca solo avvisando)
- [ ] Provare il "dive" su un telefono vero

**Legale e tecnica**
- [x] Cookie: nessun conteggio prima della risposta (in Figma il banner ha già OK / No thanks)
- [ ] Mittente delle mail della chat (es. chat@garpez.studio) verificato su Resend; chiave in Vercel (la inserisce Gyo)
- [ ] Dominio garpez.studio puntato su Vercel
- [ ] Link "Insta" del sito attuale punta a google.com; titolo scheda "Garpez Co." → "Garpez"

**Codici**
- [ ] Canale segreto della TV: materiale da montare (dietro le quinte / progetti scartati)

---

## 🟢 Priorità 3 · pulizia e dopo il lancio

**Versione 2**
- [ ] Salvaschermo
- [ ] Titoli di coda (Konami)
- [ ] "Dive" al contrario uscendo dalla TV

---

## ✅ Deciso e fatto

- [x] **File Figma pronto per lo sviluppo (1/12)**
- [x] Geist Pixel: desktop mai sotto 20px; mobile fino a 16px (14px solo se serve)
- [x] Cookie su mobile dentro lo schermo della TV; video: desktop parte subito sotto il banner, mobile aspetta la scelta
- [x] Vecchia chat "Let's talk · chat (mix)" resta tra i componenti come riferimento (non è quella da sviluppare: vale la chat viola)
- [x] Barra blu della TV funzionante: tap = play/pausa, 10 quadratini = avanzamento del video, timecode reale
- [x] Mobile: niente vista List in Work (solo griglia)
- [x] Bottone grande: nuova taglia Sm (35px); Send it nella chat usa la Sm
- [x] Chat viola: stati Inizio, Conversazione, Progetto (domande una alla volta), Riepilogo; Enter a cheat in magenta
- [x] Landing: "Gio & Andrea" anche su mobile; card "Your project right here." apre la chat (freccia →)
- [x] Arcade: righe di scansione su tutte le pagine, coccinella rossa, bottone Let's talk nei colori del componente
- [x] Dark: cookie banner su card scura
- [x] Cookie banner con OK / No thanks (desktop, dark, arcade) e anche su Landing mobile
- [x] Privacy senza "Store orders" (desktop, mobile, dark, arcade), sezioni rinumerate
- [x] Store: toast "You're on the list" dopo Notify me (desktop e mobile)
- [x] Componente "Effetto attivo" (KONAMI / NEGATIVE / PIXEL ✕)
- [x] Canoni riscritti: palette 9 + bianco, forme, LED, icone, chat viola, codici, modalità, TV, responsive

- [x] Dialogo "da gioco" eliminato: Andrea e Giovanni parlano solo nella chat. Sulla 404 arriva un messaggio di Andrea (bottone Let's talk giallo con "1": "Lost? Happens to us too. Want me to take you home?" + Back home); GYO e ANDREA rispondono in chat

- [x] Facce pixel: niente sguardi sinistra/destra per ora (gli occhi non seguono il cursore); resta il battito delle palpebre

- [x] Niente stato online/offline in chat (rispondete anche nel weekend): via la riga "online", via la faccina `-_-`; resta `u_u` di notte
- [x] Dopo l'invio: "Expect a reply within two days" (niente "Pinky promise")
- [x] Store: gettone + toast "You're on the list" su *Notify me*, che è finto (nessuna email raccolta); "Store orders" tolto dalla Privacy
- [x] Primo messaggio di Andrea (badge sul bottone) dopo 20 s, una volta per visita
- [x] KONAMI e NEGATIVE insieme: vince KONAMI; contatore "Cheats 0/5" visibile da subito; titoli di coda (v2) col comando `credits`
- [x] Sito solo in inglese; tablet solo con la regola
- [x] Eliminare Console e vecchio Pannello Let's talk in Figma

- [x] Codici versione 1 (5, contatore "/5"): GARPEZ (regalato in chat), ARCADE (si sblocca entrando nella TV, da "dive" e da Watch TV), PIXEL (404), KONAMI e NEGATIVE (si scrivono nella riga della chat). LADYBUG e HESOYAM eliminati
- [x] Coccinella che attraversa la pagina: eliminata (resta come simbolo nel footer, nella 404 e nel titolo della scheda "Come back 🐞")
- [x] Effetti: KONAMI = modalità retrò, PIXEL = immagini a quadrettoni, NEGATIVE = negativo, ARCADE = pill colorate 5 s, GARPEZ = lettere del footer. Riscrivere il codice o la ✕ spegne, `off` spegne tutto. Dettagli in CODICI-ed-easter-egg.md
- [x] Premio per chi li trova tutti: canale segreto della TV (dietro le quinte / progetti scartati)

- [x] Cursore con gli occhi sopra il televisore: tolto
- [x] Onda di pixel: tecnica del repo, in blu
- [x] TV su /tv: resta com'è, con la sua grafica (ambiente a parte). Seguono i Canoni solo le cose condivise con il resto del sito (navbar, bottone Let's talk, transizioni)
- [x] Testo che gioca nella versione 1
- [x] Store nella versione 1, con prodotti finti tutti sold out
- [x] Work: card "Your project here →" che apre la chat al posto del progetto mancante

- [x] Progetti, in quest'ordine: Marivo, Aptide, Osteria La Grassa, Rarearth, Vegman (Pikazo tolto anche da Figma)
- [x] UI e UX = Figma, compresa la chat
- [x] Versione 2: salvaschermo e titoli di coda; la TV entra nella versione 1
- [x] Clic sul televisore nella hero = "dive"; Watch TV (menu) e ON AIR (navbar) = onda di pixel; uscita dalla TV = onda di pixel
- [x] Sul sito siete Gyo & Andrea
- [x] Il cookie banner resta nella hero della Landing
- [x] Pill e bottoni con forma tonda / quadrata (regola nei Canoni)
- [x] Faccine nel bottone Let's talk disegnate (Figma + lab), ma da rivedere
- [x] Tutte le pagine mobile + menu, chat e carrello mobile
- [x] Canoni aggiornati (forme, breakpoint, mobile)
- [x] Prezzo €69 nella pagina prodotto, Privacy aggiornata per la chat
- [x] README delle animazioni per Cursor
