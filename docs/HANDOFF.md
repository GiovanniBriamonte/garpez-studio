# garpez.studio · documento di passaggio per un altro agente

Scritto il 3 dicembre 2026, aggiornato lo stesso giorno dopo lo scroll reveal (vedi §5 e §8) e poi con contenuti, SEO e privacy pronti per andare online. Aggiornato il 4 dic: reveal della Home anche su telefono (§8), velocità su telefono, footer mobile, telecomando di `/tv`, Pitch deck in chat, Vercel Analytics e Speed Insights (§5). Stato verificato: `next build` senza errori, deploy Vercel di `arcade` riuscito.

I documenti stanno in `docs/`, il riferimento del reveal in `reference/reveal/`. Per mettere online chat, contatore ed email: **`docs/GUIDA-online.md`** (Resend, Upstash, variabili su Vercel, dominio, Search Console).

**Leggi tutto prima di toccare qualcosa.** Gyo continua a lavorare sul sito in parallelo, quindi gli errori più costosi non sono tecnici: sono pestargli i piedi.

---

## 0. Le sei regole che non si negoziano

1. **Si lavora solo sul branch `arcade`** (nato da `main` f7c6d11). `main` non si tocca. Nessun altro branch. Niente force push, niente rebase senza chiedere.
2. **Il branch remoto `garpez-tv` lo cancella Gyo a mano su GitHub.** Dal proxy della sandbox non si può. Non provarci.
3. **Prima di ogni commit: `git fetch && git status`.** Gyo lavora in Cursor sullo stesso repo. Se `origin/arcade` è avanti, integra senza sovrascrivere nulla di suo.
4. **Non toccare il dominio della TV (è di Gyo):** `src/tv-engine.js`, `src/about/`, `src/commercial/`, `app/television.tsx`, `app/channels.ts`, `styles/tv.css`, `public/tv/`, `public/about/`. `src/landing/tv-stage.js` si tocca solo avvisando.
5. **La grafica la decide Figma, il movimento lo decide il lab** (vedi §2). Se non coincidono, non scegli tu: chiedi.
6. **Mai nominare lo studio in cui Gyo lavorava prima** in niente: crediti, outro, firme, testi del sito, commenti, commit. Per Gyo è acqua passata.

**Modo di lavorare con Gyo**
- Risposte **sempre in italiano**. Il codice e i commenti nel repo sono in inglese.
- Non essere accomodante. Se qualcosa è fragile, brutto o sbagliato, dillo e proponi. Gyo accetta il dibattito.
- Gyo chiede precisione: "non voglio niente fuori posto". Verifica con screenshot, non a occhio.
- Prima una frase su cosa stai per fare, poi lavora. Consegne brevi: cosa è venuto fuori, dove sta, un prossimo passo.
- Gyo lavora sul codice in Cursor. I blocchi più lunghi si scrivono come prompt per Cursor (vedi §8).

---

## 1. Il progetto in due righe

Sito di **Garpez**, studio di branding di Gyo (Giovanni Briamonte) e Andrea. Dominio `garpez.studio`. Estetica "pixel / gioco / TV": Geist Pixel, movimento a scatti (`steps()`), tutto piatto, una TV 3D in Landing, chat "Let's talk" viola, codici nascosti (cheat), store finto tutto esaurito.

Stack: **Next 16.4.5 (App Router), React 19.3, three 0.187, CSS semplice con token** (niente Tailwind, niente libreria UI). Font self-hosted. Repo: `GiovanniBriamonte/garpez-studio`.

---

## 2. Fonti di verità (in ordine)

| Cosa | Dove | Regola |
|---|---|---|
| UI e UX | **Figma** file `LY5HIX6lw5Rl9hMA97XbGQ`, pagina **Sito**. Desktop a y ≈ 9960, mobile a y = 18000 sotto ogni pagina desktop. Componenti nella tavola "Componenti · sito", regole nella tavola "Canoni · Garpez" | Vince sempre sulla grafica |
| Movimento, suoni, tempi | **Details lab** https://claude.ai/artifact/HQ3pVSKAYiD9tGLRQwLeNR | Vince sul movimento. È JS senza framework: va riscritto in React, non copiato |
| Codici e easter egg | `CODICI-ed-easter-egg.md` (30 nov) | **Sostituisce** le sezioni sui codici di README-animazioni |
| To do e decisioni | `TODO-sito.md` (1 dic, sezione "Stato del codice · branch arcade") | È la lista viva |
| Animazioni, token, comportamenti | `README-animazioni.md` | **Parzialmente superato**: vedi sotto |
| Ingresso della Home | `components/HomeReveal.tsx` (riferimento: `reference/reveal/`, `docs/CURSOR-reveal.md`) | **Implementato** da Gyo. Si ripete a ogni apertura della Home (scelta di Gyo, 9f04603), non solo alla prima visita |

Questi doc stanno in `docs/` nel repo e anche nel Project "Garpez" come `claude/…`. Se cambi una regola, aggiorna `docs/`.

**Cosa è superato in `README-animazioni.md`** (non fidarti di queste parti):
- §5.1 tabella delle faccine e badge esterno: **non vale più**. Il bottone Let's talk ha un gamepad fisso; con un messaggio non letto il cerchio diventa giallo col numero.
- §5.2: stato online/offline **tolto**. Contatore "Cheats n/7" → **n/5**. Dimensione pannello 640×1040 → Figma dice **480×780**.
- §6: il **dialogo da gioco è eliminato**; Andrea e Giovanni parlano solo in chat. Lo sguardo degli occhi è tolto.
- §7.2 coccinella che attraversa la pagina: **tolta** (resta il titolo della scheda "Come back 🐞").
- §7.3 salvaschermo e §7.4 titoli di coda: **versione 2**.
- Codici LADYBUG e HESOYAM: **tolti**. Restano 5 codici.

---

## 3. Stato dei blocchi

| Blocco | Contenuto | Stato | Commit |
|---|---|---|---|
| 1 | Base: token, font, pill, bottoni, icone, navbar, menu mobile, footer, suono, onda di pixel | fatto | 3c9ec48 |
| 2 | Landing: TV 3D con dive, barra blu funzionante, cookie, contatore visite, Pitch Deck, Showreel | fatto | 99083a7 |
| 3 | Chat Let's talk + invio email | fatto | 6c29555 |
| 4 | Pagine: Work (griglia e List), Progetto, Info, Store, Prodotto, carrello, 404, Privacy, toast | fatto | 1e43e3d |
| 5 | Codici ed effetti | fatto | b0bc785 |
| — | Ingresso della Home (reveal) | fatto (Gyo, in Cursor) | 9f04603, d2f0e36 |
| — | Scroll reveal delle pagine interne + Lenis | fatto (3 dic) | 99f4936 |
| — | Vie d'uscita (`rv` e `ld`), CRT tarato, debug dell'onda tolto | fatto (3 dic) | 6758ad9, 7bafc6f |
| 6 | **Verifica finale** (telefono vero, accessibilità, prestazioni) | **da fare** | — |

Tutto è pushato su `origin/arcade`.

**Verificato davvero:** build di produzione pulita (23 pagine). Screenshot di Work (desktop e mobile), Info, Store, Prodotto e 404 confrontati con Figma. NEGATIVE, KONAMI e PIXEL controllati su desktop e mobile. Sblocco ARCADE e attivazione dalla chat testati con Playwright. Sequenza del reveal controllata a velocità ×4.

**Verificato il 3 dic (Playwright, Chrome headless):** scroll reveal su Marivo, Info, Work e Store a 1440 e su iPhone 13: nessun errore in console, nessun elemento che resta nascosto a fine scroll. Navigazione con l'onda Work → progetto → progetto. Con il JS bloccato la Home e le pagine interne tornano visibili entro 4 s. Livello CRT sopra la TV 3D a 1440×900 e 2088×1350 (§8). Scroll a 60 fps senza task lunghi su Info, Work e Marivo (in headless, senza GPU).

**NON verificato (non dirlo come fatto):**
- Il jingle GARPEZ (in headless non c'è audio).
- Qualsiasi cosa su un **telefono vero**: il dive, la barra blu, il cookie dentro la TV, la chat a tutto schermo.
- Lenis con una **rotella vera** e un trackpad veri (in headless la rotella è simulata).
- Accessibilità da tastiera e contrasto in NEGATIVE e KONAMI.
- Prestazioni con i video veri (ora ci sono, compressi: misurare con Lighthouse su un telefono vero).

---

## 4. Mappa del codice

```
app/
  layout.tsx          font, import CSS, <Shell>. Script inline: classe tv-mode su /tv
  shell.tsx           onda di pixel, navigazione, monta Navbar/Footer/TalkButton/Chat/Toaster/Effects/CartDrawer/Reveal/SmoothScroll
  landing.tsx         Home: TV, barra blu, cookie, card, Pitch Deck, Showreel
  television.tsx      /tv (DI GYO)
  work/ [slug]/       Work e pagina Progetto
  info/ store/ [slug]/ privacy/ not-found.tsx
  robots.ts sitemap.ts apple-icon.png   SEO (§5 "Ricerca e condivisione")
  api/lets-talk/route.ts   POST → email via Resend
  api/visits/route.ts      GET/POST → contatore visite (Upstash Redis REST)
components/
  Chat.tsx (575 righe)   chat viola: menu, domande una alla volta, riepilogo, invio, codici, comandi
  Effects.tsx            pill degli effetti attivi, righe di scansione, filtro PIXEL, ARCADE entrando in /tv, jingle
  Navbar.tsx Footer.tsx TalkButton.tsx Toast.tsx CookieBanner.tsx
  Work.tsx Store.tsx CartDrawer.tsx ProjectHero.tsx NotFound.tsx Privacy.tsx
  ui.tsx (Pill, Button, Tag…)  icons.tsx  WaveLink.tsx  wordmark.ts
  HomeReveal.tsx         ingresso della Home (desktop ≥1200 e telefoni/tablet, §8)
  Reveal.tsx             scroll reveal delle pagine interne (data-load, §5)
  SmoothScroll.tsx       Lenis
src/site/
  cheats.ts       codici, effetti, storage, hint (CODES = GARPEZ, ARCADE, PIXEL, KONAMI, NEGATIVE)
  projects.ts     i 5 progetti (testi, media, gallerie a blocchi, colore arcade)
  seo.ts          pageMeta() per titolo/descrizione/canonico/Open Graph, ORGANIZATION (JSON-LD)
  store.ts        i prodotti finti
  links.ts        EMAIL, LINKEDIN_URL, INSTAGRAM_URL
  chat-store.ts consent.ts sound.tsx nav.ts
src/transition/   onda di pixel, glitch, freeze
src/landing/tv-stage.js   scena three.js della TV (avvisare prima di toccarla)
styles/
  tokens.css      token da Figma + selettore lungo che ripristina i colori nelle zone esenti
  shell.css components.css landing.css chat.css pages.css cheats.css tv.css
  reveal.css (ingresso Home)  load.css (scroll reveal)
public/
  tv/ (2 video)  chat/ (andrea.png, giovanni.png)  store/ (svg)  system/  sounds/garpez-jingle.mp3
  projects/  film dei progetti (+ .poster.webp), preview/ (card), p-contents/<progetto>/ (gallerie)
  og/        immagini di condivisione 1200×630: garpez.png (studio), <slug>.jpg (progetti)
  assets/landing/ (tv.glb, faceplate…)
docs/              questo file e gli altri doc
reference/reveal/  reveal.js e reveal.css della demo approvata (la index.html da 666 KB non è nel repo)
```

Convenzioni: classi con prefisso `g-` per le primitive; CSS puro; breakpoint desktop ≥1200, tablet 768–1199, mobile <768 (disegnato a 390); desktop 2088 = misura 1x. Niente ombre, blur, gradienti decorativi. Quasi tutto il movimento è `steps(n)`.

**Palette (9 + bianco):** blu `#083BF7`, verde `#00F84E`, giallo `#FFDB2D`, arancio `#FF6A24`, magenta `#FF3DDE`, viola `#A974F9`, rosso `#CE353E` (solo coccinella, ON AIR, errori), nero `#272622`, grigio/100 `#F0F0F0`. Il crema è **eliminato**. Font: Geist Pixel (desktop mai sotto 20px; mobile fino a 16px, 14px solo se serve), Geist, Archivo Regular per pill/bottoni/navbar.

**Forme:** pill quadrate = valori/filtri/sezioni (LED solo se attive); bottoni tondi = azioni, con icona pixel. Bottoni grandi quadrati solo per Send it, Notify me, Checkout.

---

## 5. Come funzionano i sistemi non ovvi

### Codici ed effetti
- Effetti = classi su `<html>`: `fx-negative`, `fx-konami`, `fx-pixel`, più `has-fx`.
- Storage: **trovati** in `localStorage['garpez-cheats']` (per sempre). **Attivi** in `sessionStorage['garpez-cheats-on']` (durano la visita). Altre chiavi: `garpez-sound`, `garpez-cookies`, `garpez-counted`, `garpez-seen` (pagine interne già viste, §5) (localStorage); `garpez-waved` (sessionStorage).
- ARCADE si sblocca da solo dopo 1200 ms sull'arrivo in `/tv`. Toast, arpeggio, messaggio di Andrea.
- GARPEZ: Andrea lo regala in chat. Il jingle suona allo sblocco anche a suono spento; poi solo navigando verso "/" (non al primo caricamento) e solo con suono acceso e GARPEZ attivo.
- PIXEL tocca immagini e video di `.site-main`, **non** la TV 3D (troppo pesante).
- 5/5 trovati: dovrebbe comparire un canale segreto nella TV. **Il materiale non esiste ancora.**

### ⚠ Fragilità di NEGATIVE e KONAMI (importante)
I colori sono token CSS ridefiniti sotto `html.fx-negative` / `html.fx-konami`. Le zone che devono restare nei colori normali (footer, menu mobile, bottoni tondi, pill piene, tag prezzo; in NEGATIVE i toast e il carrello della navbar; in KONAMI `.home-card`) sono elencate in un **selettore lungo in cima a `styles/tokens.css`** che ri-dichiara il blocco colori.
Chat, bottone Let's talk, carrello e (in KONAMI) toast **seguono** le modalità (decisione di Gyo, 3 dic): stili in fondo alle sezioni NEGATIVE e KONAMI di `styles/cheats.css`. NEGATIVE = superfici `#34332e`/`#272622` con bordo bianco 12%; KONAMI = nero `#111` con contorni da 2px, toast contornati nel loro colore.
**Controllo automatico:** `npm run build && npm start`, poi `npm run check:modes` (`BASE=` per un'altra porta). Apre 7 pagine × pagina/chat/carrello/toast in entrambe le modalità e segnala superfici rimaste chiare o testo blu scuro su scuro; esce con 1 se trova qualcosa. Le eccezioni volute stanno in `ALLOWED` nello script. Attenzione: se il server gira su una build poi rifatta, il CSS non carica e il controllo segnala centinaia di falsi problemi (blu 0,0,238 e grigio 239 sono gli stili di default del browser).

### Chat e email
- Domande una alla volta: nome, provenienza (facoltativa), cosa serve (multipla), budget, quando, "Anything else?" (facoltativa, testo libero fino a 600 caratteri, con Skip), email. Poi riepilogo → *Send it*. Nell'email arriva come `Anything else:`. Poi riepilogo → *Send it*.
- `POST /api/lets-talk`: Resend via REST, `replyTo` = email del cliente. Honeypot `website`. Validazione server. Rate limit 5/ora per IP su Upstash (`src/site/redis.ts`, chiave `garpez:talk:<hash IP>:<ora>`, l'IP non si salva in chiaro); senza Upstash ricade sul limite in memoria per istanza, anche lì solo con l'hash. **La pagina Privacy descrive questo comportamento: se lo cambi, aggiorna `components/Privacy.tsx`.**
- **Vercel Web Analytics (4 dic):** `<Analytics />` da `@vercel/analytics/next` in fondo al `<body>` di `app/layout.tsx`. Script dallo stesso dominio (`/_vercel/insights/script.js`), niente cookie né localStorage: per questo non passa dal banner. Descritto nella Privacy ("Visit statistics"); in locale non manda nulla. Accanto c'è `<SpeedInsights />` (`@vercel/speed-insights/next`, script da `/_vercel/speed-insights/script.js`, nella Privacy "Speed"): i dati veri sulla velocità dei telefoni stanno in Vercel → Speed Insights.
- Env: `RESEND_API_KEY` (obbligatoria), `LETS_TALK_FROM` (default `Garpez chat <chat@garpez.studio>`: **deve essere un mittente verificato su Resend**), `LETS_TALK_TO` (default `ciao@garpez.studio`).
- Comandi in chat: `help`, `off`, `tv`, `work`, `info`, `store`, `mute`; bonus GYO e ANDREA.
- **Pitch deck (4 dic):** la card Pitch Deck della Home chiama `chat.deck()` (`src/site/chat-store.ts`). La chat salta il saluto e chiede email e una riga facoltativa ("vibe check"), poi manda a `/api/lets-talk` con `kind: 'deck'`: oggetto `Pitch deck · <email>`, stesso limite orario e honeypot. **Il deck lo mandate voi a mano** rispondendo alla mail. Una seconda richiesta nella stessa visita non riparte: Andrea dice che è già sul tavolo. Testi in `components/Chat.tsx`, da rivedere con Gyo.

### Visite
`/api/visits`: `INCR` su Upstash. Il browser fa POST una volta sola, **solo dopo OK sul cookie banner**. Senza `KV_REST_API_URL` e `KV_REST_API_TOKEN` (o `UPSTASH_REDIS_REST_*`) il contatore resta nascosto: non è un bug.

### Cookie
Desktop: banner nella hero, il video parte subito. Mobile: banner dentro lo schermo della TV, il video aspetta la scelta.

### Scroll reveal delle pagine interne (`components/Reveal.tsx`, `styles/load.css`)
Le pagine dichiarano cosa animare con `data-load`:
- `decode`: il testo si risolve da glifi pixel blu, riga per riga (lo stesso effetto del testo "about" della Home). Solo titoli, etichette di sezione, nomi. Immagini dentro il testo (la GIF di Info) compaiono al loro posto nella riga.
- `lines`: un paragrafo si stampa una riga alla volta, ogni riga in 3 scatti da sinistra a destra.
- `tiles`: un blocco si riempie a tasselli dall'alto in basso (24px sopra i 900px di larghezza, 16px sopra i 360px, poi 12px). Su un `<img>` nudo diventa una maschera a 8 scatti.
- `list`: i figli si accendono uno dopo l'altro (pill, liste corte).
- `children`: ogni figlio come `tiles` (griglie di Work e Store).

**Regola:** gli scatti stanno su maschere, tasselli e lettere, **mai sulla posizione**. Il vecchio reveal muoveva gli elementi di 24px in 4 scatti e sembrava un lag.

**Una volta sola per pagina** (decisione di Gyo, 3 dic): la prima volta che si apre una pagina si vede il reveal; poi, ricaricando o tornandoci, i contenuti compaiono subito. Le pagine viste stanno in `localStorage['garpez-seen']`, scritte quando parte il primo effetto. Lo script nel `<head>` legge la stessa chiave e non mette `ld` sulle pagine già viste. Per rivedere il reveal: cancella `garpez-seen`.

Funzionamento: pezzi che entrano insieme partono a 90 ms l'uno dall'altro (al massimo 5 intervalli). Partono quando il bordo alto supera il 92% dell'altezza della finestra. Arrivando con l'onda di pixel partono 300 ms dopo il cambio pagina, mentre l'onda sta ancora scoprendo la pagina (circa 440 ms dal clic; aspettare la fine dell'onda lasciava la pagina vuota per un secondo).

**Niente si scrive nel markup prima che React l'abbia idratato**, nemmeno un attributo: i nodi (canvas, span) rompono l'idratazione (errore #418 su Work e Store), gli attributi danno un avviso in sviluppo. Lo smontaggio non mostra gli elementi in attesa: ci pensa il montaggio successivo (in sviluppo React monta, smonta e rimonta ogni effect). Cosa è già sopra la finestra (ritorno indietro) si mostra senza effetto. Il focus da tastiera mostra subito l'elemento. Niente su `/`, `/tv` e con `prefers-reduced-motion`.

`html.ld` nasconde (opacity 0) ciò che non è caricato: lo mette lo script nel `<head>` prima del primo paint; `Reveal` aggiunge `ld-on`; se `ld-on` non arriva entro 2,5 s, lo script toglie `ld`.

**Telefono lento (4 dic):** se il JS arriva dopo la via d'uscita, la pagina è già visibile e `Reveal` non la nasconde più (prima si vedeva, spariva e ricompariva: il "lag" che vedeva Gyo). Lo decide `firstRun` a livello di modulo: al primo montaggio, se `ld` non c'è più, la pagina si segna come vista e non si anima. Stessa guardia in `HomeReveal` con `rv`.

Oggi è applicato a: pagina progetto, Info, griglia Work, griglia Store, 404. Store prodotto e Privacy no (decisione di Gyo: solo la 404 in più).

### Lenis (`components/SmoothScroll.tsx`)
Solo rotella; il touch resta nativo. Spento su `/tv`. `autoToggle`: si ferma da solo quando il menu mobile o la chat mettono `overflow: hidden` su `<html>`. Chat, menu e carrello scorrono nativi (lista `NATIVE` nel file): **ogni nuovo pannello con uno scroll suo va aggiunto lì**. Al cambio pagina `lenis.reset()` toglie l'inerzia rimasta. Non usare `stop()`/`start()` per questo: con `autoToggle` passano da `overflow` e Lenis resta bloccato.

### Apertura e chiusura di chat e carrello (3 dic, niente pixel)
- **Chat** (`components/Chat.tsx`): il bottone si allarga fino alla larghezza del pannello sulla sua riga, poi il pannello sale (440 ms); testata, linea, messaggi, campo e nota entrano a cascata, la X ruota. In chiusura il contenuto sparisce (90 ms), il pannello si ripiega sulla riga del bottone e poi si stringe dentro (220 ms; Gyo l'ha voluta più veloce), il bottone fa un piccolo rimbalzo. Se si inverte a metà, parte dal rettangolo visibile e va dritto alla fine.
- **Carrello** (`components/CartDrawer.tsx`): entra da destra con un leggero rimbalzo, le righe seguono a 50 ms, il logo arriva per ultimo ruotando. Ora ha anche l'uscita (prima spariva di colpo): il pannello resta montato finché non è uscito, `inert` nel frattempo.
- Con `prefers-reduced-motion` entrambi compaiono e spariscono senza animazione.

### Toast (`components/Toast.tsx`)
Un solo stile per tutti (decisione di Gyo, 3 dic): impostazione del toast di shadcn (titolo, descrizione, azione facoltativa, X) con Geist Pixel nel titolo e Geist nella descrizione. Card scura `#272622` piccola (300px, titolo 13px) in tutte le modalità, senza LED (tolto da Gyo). In KONAMI: nero `#111`, angoli vivi, contorno da 2px nel colore del tipo (giallo cheat, verde email, magenta store, blu inviato). I titoli dei codici sono tutti maiuscoli.
`toast(kind, titolo, { description, action })`; per i codici usare `cheatToast(hit)`, che scrive trovato/acceso/spento, il conteggio e mette **Undo** sugli effetti che restano accesi. Fino a 3 impilati, 4 s ciascuno, il tempo si ferma col mouse sopra. Entrano e escono con un movimento fluido (niente scatti).

### Lista di Work, passaggio del mouse (`ListRow` in `components/Work.tsx`)
Tutto fluido, niente scatti: il numero scivola su mentre la freccia magenta entra da sinistra; il nome va 52px a sinistra; la freccia di destra esce verso destra e i tag scorrono fino al bordo, l'ultimo per primo. `justify-content` non si anima, quindi all'ingresso si misura lo spostamento (`--shift`) e si usa un `transform`. Nello spazio liberato salgono le anteprime (maschera dal basso più leggero zoom, 70 ms l'una dall'altra): media della card, poi video dell'hero (o la sua immagine), senza doppioni. Partono tutte dalla stessa linea verticale, 48px dopo la fine del nome più lungo della lista (Osteria La Grassa, già spostato di 52px), decisione di Gyo; se ne mostrano quante ci stanno prima dei tag. I video partono solo al passaggio (`preload="none"`), il secondo parte dal 40%. Stesso effetto col focus da tastiera.

### Gallerie dei progetti (`components/ProjectGallery.tsx`, `blocks` in `src/site/projects.ts`)
Ogni progetto ha la sua sequenza di blocchi, decisa con Gyo il 3 dic:
- `full`: un pezzo 16:9 a tutta larghezza.
- `row`: pezzi affiancati alla stessa altezza, larghi secondo la loro proporzione (`r` = larghezza/altezza dello spazio; il file viene ritagliato per riempirlo).
- Le coppie di schermate verticali vanno in `row` a `TALL` (7:8) con `crop: 'top'`: due colonne alte quanto un blocco 16:9, tagliate sotto (le schermate sono fatte apposta). **Niente fondo grigio dietro** (Gyo).
- In alto: `heroVideo` (Rarearth: `effect-02`, deciso da Gyo), altrimenti `heroImage`, altrimenti `heroRow` (Vegman: due quadrati semplici).
- **Telefono:** quadrati e verticali in gruppo = carousel tipo Instagram, uno per volta con i pallini; tutto il resto uno sotto l'altro. **Mai un pezzo tagliato che spunta dal bordo** (Gyo).
- I video partono solo quando sono sullo schermo.
- Contenuti in `public/projects/p-contents/<progetto>/`. Le immagini si servono in WebP (qualità 88, massimo 2800px di larghezza per gli orizzontali, 1600 per verticali e quadrati). Gli originali PNG/JPG sono stati **cancellati su richiesta di Gyo** (3 dic): se servono, sono nella storia di git (commit precedenti a quello della pulizia). `public/projects` è passato da 38 a 17 MB.
- Card di Work (`public/projects/preview/`): immagini WebP, video **solo .mp4 H.264** (un .webm non parte sugli iPhone più vecchi: quello di Vegman è stato convertito, SSIM 0,998).
- Video: H.264 senza traccia audio e con `faststart` (partono prima di essere scaricati tutti). Ricompressi solo dove si risparmiava più del 20% senza differenze visibili (`libx264 -preset slow -crf 20`, `loop-2` a `crf 18`: da 6,9 a 3,2 MB, SSIM 0,996); gli altri sono solo rimpacchettati. Per un video nuovo: `ffmpeg -i in.mp4 -an -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -movflags +faststart out.mp4`.
- Ogni `heroVideo` ha accanto il primo fotogramma come `<nome>.poster.webp` (`posterOf()` in `projects.ts`): si vede mentre il film carica. **Un hero nuovo vuole il suo poster**: `ffmpeg -i film.mp4 -frames:v 1 -c:v libwebp -quality 85 film.poster.webp`.
- Niente più segnaposto: un progetto senza `blocks` non mostra la galleria, uno senza hero non mostra l'hero. I campi `photos` e `frames` (e la striscia di schermate della lista) sono stati tolti perché nessun progetto li usava.

### Ricerca e condivisione (SEO, 3 dic)
- `pageMeta()` in `src/site/seo.ts` dà a ogni pagina titolo (`<Pagina> · Garpez`; la Home è `Garpez · Branding studio in Oslo`), descrizione, link canonico e card Open Graph. X/Twitter legge le stesse: il layout aggiunge solo `twitter:card`.
- Descrizioni prese da testi già sul sito: Home = intro di Info + titolo di Info; Info = intro; Work = discipline + nomi dei progetti (generata da `PROJECTS`); progetto = `about`; Store = la nota "Everything is sold out…"; prodotto = la sua descrizione. Privacy: una riga nuova, da far vedere a Gyo.
- Immagini di condivisione in `public/og/`: `garpez.png` è disegnata con i font e i colori del sito (logo, "Two people [GIF] making brands, websites and motion.", garpez.studio / Oslo, Norway); `<slug>.jpg` è un fotogramma scelto del film o un'immagine del progetto. **Un progetto nuovo vuole la sua `public/og/<slug>.jpg` 1200×630** (`ffmpeg -ss <secondi> -i film.mp4 -frames:v 1 -vf "scale=1200:630:force_original_aspect_ratio=increase,crop=1200:630" -q:v 3 public/og/<slug>.jpg`).
- `app/robots.ts` (tutto aperto tranne `/api/`), `app/sitemap.ts` (pagine fisse + progetti + prodotti, generata), JSON-LD `Organization` sulla Home (Garpez AS, indirizzo, email, Instagram, LinkedIn), `apple-icon.png` (la coccinella su bianco, 180px).
- `/tv` eredita titolo e descrizione del layout: è di Gyo, non l'ho toccata.
- Il dominio canonico è `https://garpez.studio` senza www: su Vercel il www deve rimandare lì (vedi la guida).

### Privacy (`components/Privacy.tsx`, 3 dic)
Riscritta su quello che il codice fa davvero: chat (campi, Reply-To, base giuridica), limite anti-spam con IP ridotto a hash per un'ora, contatore solo col consenso e solo un totale, log dell'hosting, tabella delle chiavi `garpez-*` salvate nel browser, fornitori (Vercel, Resend, Upstash), tempi di conservazione, diritti. **Due frasi sono impegni che Gyo deve confermare** (DPA dei fornitori, tempo di conservazione delle email della chat): stanno anche in fondo alla guida. Se aggiungi una chiave nel browser o un servizio esterno, aggiungilo qui.

### Tendina del prodotto (Store)
Si apriva a 4 scatti e il margine sotto il testo compariva di colpo: sembrava un lag. Ora l'altezza scorre fluida (340 ms), il testo entra in dissolvenza e il + diventa − ruotando la sua barra verticale (disegnato in CSS, due barre da 2px).

### Barra blu sotto la TV
È un `<button>`: tap = play/pausa, 10 quadratini = avanzamento reale, timecode = `currentTime`.

### Velocità su telefono (4 dic)
Misurato con Chrome headless a 1,6 Mbps, 150 ms di latenza e CPU ×4: la TV della Home compariva dopo circa 18 s, ora dopo circa 7,5 s. Su un telefono vero va rimisurato (Vercel → Speed Insights).
- **`tv.glb` compresso con meshopt:** da 2,45 MB (1,04 MB gzip) a 0,55 MB (0,29 MB gzip), differenza media sui pixel 0,04/255. `tv-stage.js` registra il decoder (`loader.setMeshoptDecoder(MeshoptDecoder)` da `three/addons/libs/meshopt_decoder.module.js`): **un glb nuovo va compresso allo stesso modo**, altrimenti funziona lo stesso ma pesa il quadruplo. Ricetta: `npx @gltf-transform/cli@4 meshopt tv-originale.glb public/assets/landing/tv.glb --level high --quantize-normal 12 --quantize-texcoord 14`.
- **Video della Home sui telefoni:** `public/assets/landing/reel-mobile.mp4`, 640×480, 0,8 MB invece di 1,9 (SSIM 0,996): lo schermo è largo circa 175px. In `app/landing.tsx` il `<video>` ha due `<source>`: prima quella desktop con `media="(min-width: 1200px)"`, poi quella mobile (i browser vecchi che ignorano `media` prendono la prima, cioè l'originale). Ricetta, se cambia il film: `ffmpeg -i public/tv/01-rai.mp4 -vf "scale=640:480:flags=lanczos,fps=30" -c:v libx264 -crf 23 -preset slow -profile:v high -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart public/assets/landing/reel-mobile.mp4`.
- **Precaricamento:** `app/page.tsx` chiama `preload()` di React per `tv.glb` (`as: 'fetch'`), `tv-faceplate.jpg` e `tv-keys.png` (`as: 'image'`), tutti con `crossOrigin: 'anonymous'` come i loader di three: così il file si scarica una volta sola. Se cambi un loader, cambia anche il preload.
- **Font della TV:** Fredoka, il serif, Doto e Chakra (`app/layout.tsx`) hanno `preload: false`: servono solo a `/tv` e non devono rubare banda alla Home. `app/shell.tsx` li scalda dopo il `load` con `document.fonts.load` (lista `TV_FONTS`). Un font nuovo della TV va aggiunto lì.
- Scartati: `tv-keys.png` in WebP (17 KB risparmiati) e la ricompressione di `rarearth-prev.webp` (si vedeva).

### Footer su telefono (4 dic)
Prima aveva un'altezza fissa: sui telefoni bassi il wordmark finiva sopra l'indirizzo o spariva. Ora sotto i 1200 è `min-height: 100svh`, il wordmark sta in fondo con `margin-top: auto` e, se lo spazio non basta, il footer si allunga invece di sovrapporre. Sui telefoni molto bassi (media query in `styles/shell.css`) i margini si stringono. Desktop invariato. Lo Studio è un solo paragrafo (`.foot-addr`, Gyo): `Garpez AS · Org. 938725128 · Darres gate 12, 0175 Oslo, Norway`, con spazi non separabili dove la riga non deve spezzarsi.

### `/tv` su telefono (4 dic, chiesto da Gyo, dominio suo)
- TV più grande in verticale (≤1099px): `--w: min(100vw × 1.35, spazio libero / 0.5625)`.
- Telecomando (`.remote` in `styles/tv.css`) rifatto sull'idea dei tasti `Kbd` di shadcn, in chiave arcade: tasti scuri 66×44 con bordo sottile, ombra piena sotto che sparisce alla pressione (il tasto scende di 3px), Geist Pixel 12px, POWER giallo con LED. Compare con `pointer: coarse`.
- `--remote-zone` (154px) toglie lo spazio del telecomando a quello della TV, così non la copre sui telefoni bassi. In orizzontale (`max-height: 600px`) il telecomando diventa una colonna a sinistra e la zona torna a 0. Sta sopra il bottone Let's talk.
- `app/television.tsx`: il link Insta del canale INFO puntava a `https://google.com`, ora usa `INSTAGRAM_URL`.

---

## 6. Contenuti: cosa è segnaposto e cosa manca

Tutto ciò che segue è **di Gyo**: non inventarlo, non riempirlo "tanto per".

- **5 progetti** (ordine: Marivo, Aptide, Osteria La Grassa, Rarearth, Vegman) in `src/site/projects.ts`, con i contenuti consegnati da Gyo il 3 dic (media in `public/projects/`, §5 "Gallerie"). I testi li sta rileggendo Gyo.
- **Info:** foto vere di Gyo e Andrea; GIF nel titolo ("Two people [GIF] making…") da esportare come MP4 muto quadrato in loop.
- **Instagram:** fatto (`https://www.instagram.com/garpez.tv`).
- **TV:** canali, canale segreto: dominio di Gyo.
- **Store:** testi segnaposto tranne le mutande di Andrea.

**Video già prodotti per le card (stanno nella sandbox e Gyo li ha ricevuti; non sono nel repo):**
- `aptide-frog-loop-verde.mp4` rana su `#90F4C8`, 1080×1080
- `aptide-frog-loop-1920.mp4` 1920×1080, rana ~30% dell'altezza
- `aptide-prev-rana-214F45.mp4` rana ricolorata `#214F45`
- `lagrassa-loop.mp4` originale con fine sfumata sull'inizio
- `lagrassa-marchio-loop.mp4` solo disegno del marchio, 1,8 s, in loop
- `lagrassa-marchio-loop-rosso.mp4` come sopra con sfondo `#c6413e` (tinta su tutto il video: il corpo dentro il cherubino è rosso, non bianco; **Gyo deve ancora dire se lo vuole bianco nel marchio finito**)

Se serve rifarli: ffmpeg (`xfade` per i loop, `lutrgb` per la tinta, `settb=1/30` e `fps=30` per evitare errori di timebase), Pillow/scipy per ricolorare frame per frame.

---

## 7. Decisioni aperte (chiedi a Gyo, non scegliere)

1. ~~Spazio sotto le pagine~~: **chiuso**, uniformato da Gyo (08c0af1).
2. ~~Icona del suono acceso~~: **chiuso**, c'è.
3. ~~"Anything else?"~~: **chiuso**, aggiunta come domanda facoltativa prima dell'email (3 dic).
4. ~~Pill dell'effetto attivo~~: **chiuso**, quadrata scura in tutte le modalità, scrive "CODICE ✕".
5. **Faccine / "Let's talk":** il bottone ora ha il gamepad; le faccine sono morte, ma resta traccia nei doc vecchi.
6. **Marchio La Grassa:** interno bianco o rosso (§6).
7. ~~Reveal su mobile~~: **fatto** (4 dic, chiesto da Gyo), stessa sequenza del desktop adattata (§8). Non c'è un disegno in Figma: va guardato da Gyo su un telefono vero.
8. NEGATIVE: Figma non ha la modalità Dark nelle variabili; i colori sono presi dai frame. Il blu del testo sulle tinte scure è schiarito: **approvato da Gyo**, portato a `#8aa4ff` perché `#6b8bff` sul fondo della chat (`#34332e`) stava a 4,1:1. `#8aa4ff` resta sopra 4,5:1 su tutti i fondi scuri (`#272622` 6,4, `#34332e` 5,3, `#3e3d38` 4,6, `#111` 7,9).
9. ~~NEGATIVE e KONAMI per chat, toast, carrello~~: **chiuso**, seguono le modalità (§5).
10. 404: PIXEL si sblocca cliccando lo "0".

---

## 8. L'ingresso della Home (reveal) · fatto

Implementato da Gyo in Cursor: `components/HomeReveal.tsx` + `styles/reveal.css`, riferimento in `reference/reveal/` e `docs/CURSOR-reveal.md`.

Com'è oggi (diverso dalla demo e dal prompt per Cursor):
- **Si ripete ogni volta che si apre la Home**, non solo alla prima visita (9f04603). `garpez-entered` non si usa più.
- La timeline parte con la barra blu già giù (i tempi della demo spostati di 1080 ms) ed è allungata a circa 2 s (d2f0e36).
- Desktop ≥1200 e, dal 4 dic, anche sotto (`DESK` e `MOB` in `HomeReveal.tsx`, due blocchi in `styles/reveal.css`). Mai con `prefers-reduced-motion`. Clic o tasto = salta.

**Su telefono (4 dic):** la TV 3D ci mette secondi a caricare, quindi la sequenza non la aspetta a tempo fisso. Prima entrano navbar, Showreel, testo "about", visite e Let's talk; poi compare lo spazio della TV. Se la TV non è ancora pronta, al suo posto c'è `LOADING` in pixel blu con i quadratini della barra che scorrono (`.rv-load`). Quando è pronta, il CRT si accende sopra lo schermo e poi entra il cookie dentro la TV.
- `tv-stage.js` avvisa quando ha disegnato: mette `data-tv-ready` su `.home-stage` (il rettangolo dello schermo in JSON, oppure `none` se WebGL o il caricamento falliscono) e lancia l'evento `tv-ready`. `HomeReveal` legge l'attributo se la TV è già pronta, altrimenti ascolta l'evento. Il CRT mobile si posiziona su quel rettangolo (raggio `0.047 × larghezza dello schermo`), non sulle frazioni del desktop.
- Con `none` salta il CRT. Dopo `MOB_WAIT` (12 s) la sequenza finisce comunque e mostra tutto.
- Sui telefoni il video parte solo se il cookie è già stato scelto (come prima: dentro la TV aspetta la scelta).

**Testo "battuto" (4 dic):** l'effetto macchina da scrivere della barra (PLAY, CH, timecode) non scrive più nel testo vero, che è di React: lo disegna sopra con `data-rv-type` e `::after` (`styles/reveal.css`), il testo vero resta al suo posto invisibile. Prima, alla fine, rimetteva un nodo di testo vecchio: il timecode restava fermo a 0:00:00 e la barra diceva PAUSE mentre il video andava (succedeva anche su desktop). **Regola: mai cambiare a mano un nodo di testo che React gestisce.**

**Via d'uscita:** lo script nel `<head>` mette `rv` prima del primo paint (a tutte le larghezze); `HomeReveal` aggiunge `rv-on` quando parte; se `rv-on` non arriva entro 4 s, lo script toglie `rv`. Se il JS arriva dopo, la Home resta visibile e la sequenza non parte (`firstRun`, §5). Verificato bloccando il JS.

**Livello CRT:** le frazioni `left 0.1449, top 0.1522, width 0.7103, height 0.5834` combaciano con lo schermo della TV 3D a 1440×900 e 2088×1350. Il raggio fisso di 22px andava bene solo a 1440: ora è `0.0337 × larghezza` di `.home-stage` (22px a 1440, circa 35px a 2088).

Verificato il 3 dic: il testo "about" a fine sequenza torna identico all'HTML del server (3 link, nessuno `span` rimasto); nessun `.rv-c`, `.rv-px` o `.rv-crt` resta nel DOM; ricaricare a metà sequenza riparte pulito; il video della Home riceve `play()` solo al passo di accensione del CRT, con `rv` ancora attivo.

**Rischio da misurare su una macchina vera:** la sequenza è una catena di `setTimeout`. In headless la scena three.js (WebGL su CPU) blocca il thread per 2,2 s mentre la TV si carica, i timer slittano e la sequenza si comprime a fine corsa. Con una GPU vera il blocco sarà molto più corto, ma va controllato con DevTools → Performance: se la compilazione degli shader cade dentro i primi 2 s, conviene far partire la sequenza solo quando la TV ha disegnato il primo fotogramma. L'evento `tv-ready` (sopra) esiste già: il desktop può usarlo come il telefono.

**TV nera tornando da `/tv` (4 dic):** con `cacheComponents` la Home resta nel DOM mentre sei su `/tv`. Lo smontaggio di `tv-stage.js` svuotava anche il `<video>` della Home (che gli viene passato da fuori), e al ritorno la TV restava spenta. Ora svuota solo un video creato da sé (`if (!external)`). Verificato andata e ritorno con il logo, con il tasto indietro e su telefono.

---

## 9. Cosa resta da fare, in ordine

1. **Blocco 6, verifica finale** (checklist qui sotto), con Lenis e scroll reveal compresi.
2. **Scroll reveal:** regolare velocità e dosi dopo averlo visto con i contenuti veri; decidere se estenderlo a prodotto, 404 e Privacy.
3. ~~Contenuti~~: **fatto** (3 dic): gallerie, video compressi, poster, originali cancellati, SEO, privacy.
4. **Messa online** (la fa Gyo): seguire `docs/GUIDA-online.md` (Resend con dominio verificato, Upstash, `RESEND_API_KEY`, redeploy, prova, dominio senza www, Search Console).
5. **Versione 2:** salvaschermo, titoli di coda (KONAMI ora attiva la modalità retrò, quindi serve un altro innesco), dive al contrario uscendo dalla TV.

### Checklist blocco 6
- [x] ~~Ogni pagina a 390, 768, 1024, 1440, 2088~~: saltato, Gyo ha cambiato il layout.
- [ ] Telefono vero: dive, barra blu, cookie nella TV, chat a tutto schermo, scorrimenti laterali.
- [x] Tastiera (3 dic, in headless): la chat mette il cursore nel campo, il Tab resta dentro, `Esc` chiude e il focus torna al bottone; il carrello prende il focus e si chiude con `Esc`. Corretto un bug: aprendo la chat il focus finiva sul `<body>`. Da rivedere a occhio il focus visibile sulle pill.
- [x] Contrasto in NEGATIVE e KONAMI: `npm run check:modes` pulito (3 dic).
- [ ] `prefers-reduced-motion`: niente si muove, tutto si legge, i video non partono da soli.
- [x] Nessun `AudioContext` prima di un gesto (3 dic, in headless).
- [ ] Chat completa: invio vero con Resend, Reply-To corretto, honeypot, rate limit, errore con email di ripiego.
- [ ] I 5 codici su desktop; da mobile almeno dalla chat.
- [ ] Onda di pixel: nessun lampo di contenuto; cmd/ctrl-click esclusi.
- [ ] Lenis su Mac (trackpad) e Windows (rotella): velocità giusta, nessun conflitto con chat, menu, carrello, scorrimenti laterali su mobile.
- [ ] Lighthouse mobile: prestazioni ≥ 90, accessibilità ≥ 95.
- [ ] Jingle GARPEZ con audio vero.

---

## 10. Ambiente e come testare

- La sandbox ha rete limitata (registri npm/pip e GitHub). Dal proxy **non si può cancellare un branch remoto**. Se un comando di rete viene rifiutato, non insistere con altri strumenti.
- Build e prova: `cd garpez-studio && pkill -f "next-server|next start"; npx next build && npx next start -p 3100`.
- Screenshot e flussi: Playwright (Python o Node: `require('playwright')` funziona ovunque), Chrome headless. Gli script usati sono temporanei e **non sono nel repo**: ricostruiscili. Per gli errori di idratazione ascolta anche `pageerror`, non solo la console: il #418 arriva da lì.
- Figma: strumenti MCP Figma (`get_screenshot`, `get_metadata`, `get_design_context`, `use_figma`). Prima `create_session` con la fileKey.
- I confronti con Figma si fanno a 1440 di larghezza (desktop) e 390 (mobile, la misura disegnata).

---

## 11. Debiti tecnici e rischi, detti senza giri di parole

1. **NEGATIVE/KONAMI dipendono da un selettore lungo a mano** (§5). Fragile e senza test.
2. **Rate limit della chat**: regge solo con Upstash configurato; senza, è in memoria per istanza e su serverless non regge.
3. **Il tuning del reveal sulla TV 3D non è stato provato**: la demo era su un video, il sito ha three.js.
4. **PIXEL e KONAMI toccano molti elementi**: controllare le prestazioni su un telefono vero con i video veri.
5. **Doc vecchi in giro** (`README-animazioni.md`): chi li legge senza questo file implementa cose eliminate (faccine, online/offline, 7 codici, dialogo da gioco).
6. **Nessun test automatico nel repo.** La verifica è manuale con Playwright.
7. **Prestazioni**: i contenuti veri ci sono, ma nessuna misura su un telefono vero è stata fatta (Lighthouse va lanciato da Gyo).
8. **Scroll reveal e React:** `Reveal.tsx` capisce se un elemento è idratato guardando la chiave interna `__reactFiber$` (interna a React). Se una versione futura la cambia, il reveal aspetta 1,5 s e poi parte lo stesso.
9. **Due copie dell'effetto decode:** `HomeReveal.tsx` e `Reveal.tsx`. Se cambi i glifi o i tempi, cambiali in entrambi (oppure estrai una funzione condivisa).
10. **File in `public/assets/landing/`** (tra cui `garpez-landing-3d.html`) non li ho verificati né usati: non cancellarli senza chiedere a Gyo.

---

## 12. Prompt di avvio per il nuovo agente

> Sei subentrato sul sito garpez.studio (repo GiovanniBriamonte/garpez-studio, branch `arcade`). Leggi `docs/HANDOFF.md` per intero, poi `docs/TODO-sito.md` e `docs/CODICI-ed-easter-egg.md`. Rispondi sempre in italiano e non essere accomodante. Lavora solo su `arcade`, non toccare `main` né la TV (`src/tv-engine.js`, `src/about/`, `src/commercial/`, `app/television.tsx`, `app/channels.ts`, `styles/tv.css`). Non nominare lo studio in cui Gyo lavorava prima. Gyo lavora in parallelo in Cursor: fai `git fetch` prima di ogni commit e non riscrivere la storia. La grafica la decide Figma (`LY5HIX6lw5Rl9hMA97XbGQ`, pagina Sito). Prima di modificare qualcosa, dimmi in una frase cosa stai per fare. Come primo compito: esegui `npx next build`, conferma che è pulita e riassumimi lo stato in cinque righe.
