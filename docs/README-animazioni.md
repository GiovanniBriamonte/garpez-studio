> ⚠ **Parzialmente superato.** Prima leggi `docs/HANDOFF.md` §2: elenca le parti non più valide (faccine, online/offline, 7 codici, dialogo da gioco, coccinella che attraversa la pagina). I codici sono in `docs/CODICI-ed-easter-egg.md`.

# garpez.studio · animazioni e interazioni

Documento di passaggio per lo sviluppo in Cursor (Next.js, App Router).
Descrive **ogni movimento, suono e comportamento** previsto dal sito, con i tempi esatti.

**Fonti, in ordine di autorità**

1. **Figma**: file `LY5HIX6lw5Rl9hMA97XbGQ`, pagina **Sito**. Desktop a y ≈ 9960, mobile a y = 18000 sotto ogni pagina desktop. Componenti nella tavola **Componenti · sito**, regole nella tavola **Canoni · Garpez**.
2. **Details lab**: https://claude.ai/artifact/HQ3pVSKAYiD9tGLRQwLeNR. È il riferimento per *come si muove* ogni dettaglio: tempi, suoni, sequenze. Il codice è JavaScript senza framework: va riscritto in componenti React, non copiato.
3. Questo file. Se Figma e lab non coincidono: **la grafica la decide Figma, il movimento lo decide il lab**.

> Dove una cosa è ancora da decidere è segnata con **⚠︎ DA DECIDERE** (elenco completo in fondo).

---

## 1. Principi

- **Movimento a scatti.** Quasi tutto usa `steps(n)` invece di curve morbide: è il linguaggio "pixel / gioco" del sito. Le eccezioni sono indicate (coccinella che vola via, pioggia di coccinelle).
- **Piatto.** Niente ombre, niente blur, niente gradienti decorativi.
- **Tutto è facoltativo.** Nessuna animazione blocca la lettura o la navigazione. Easter egg uno alla volta, mai tra il visitatore e il contatto.
- **Mai:** cursore personalizzato, schermata di caricamento, musica che parte da sola, audio acceso di default.
- **Suono spento di default.** Si accende solo dal tasto in navbar.
- **`prefers-reduced-motion: reduce`** spegne transizioni e animazioni. Il contenuto compare subito (vedi §8).

---

## 2. Token

### Colori (10)

| Token | Hex | Uso |
|---|---|---|
| `blu` | `#083BF7` | azioni, CTA, voce attiva, footer, transizione |
| `verde` | `#00F84E` | UI/UX, LED, faccina, cursore |
| `giallo` | `#FFDB2D` | prezzi, carrello, toast, selezione |
| `arancio` | `#FF6A24` | Brand identity |
| `magenta` | `#FF3DDE` | Motion, freccia della lista |
| `viola` | `#A974F9` | Website |
| `rosso` | `#CE353E` | **solo** coccinella, ON AIR, errori, elimina |
| `nero` | `#272622` | testo, pannelli scuri |
| `bianco` | `#FFFFFF` | fondo delle pagine, pannelli, testo su blu e su nero (il crema non si usa più) |
| `grigio/100` | `#F0F0F0` | superfici, segnaposto immagini |

Ogni colore ha anche `/chiaro` (tinta di fondo delle pill) e `/testo` (versione leggibile). Lo sfondo delle pagine è `bianco`. Le variabili sono nella collezione Figma: esportarle come CSS custom properties con gli stessi nomi.

### Font

- **Geist Pixel**: titoli ed etichette grandi. **Desktop: mai sotto 20px.** **Mobile: può scendere a 16px, 14px solo se serve** (es. i testi della chat responsive sono a 16px). Controllare il 14px su un telefono vero. Ha 5 varianti (Circle, Triangle, Grid, Line, Square) usate dal "testo che gioca".
- **Geist**: testo e didascalie.
- **Archivo Regular**: pill, bottoni, toast, navbar (maiuscolo, `letter-spacing: .03em`).

### Forme: tonda e quadrata

> **Aggiornato 1/12.** PILL QUADRATE (componente *Pill*) = sezioni, filtri, tag, valori; il **LED** compare solo quando la pill è attiva (piena). BOTTONI TONDI (componente *Bottone piccolo*, e *Bottone* grande) = azioni, sempre con un'icona pixel 12px: → avanti, ← indietro, ✕ chiudi, ↗ link esterno, copia. Bottoni grandi quadrati solo per Send it, Notify me, Checkout. Il componente *Bottone* ha due taglie: Grande (52px) e Sm (35px, dentro la chat). Le voci della navbar sono quadrate (sezioni). La tabella qui sotto resta valida.

Pill e bottoni hanno due forme (`Forma=Tonda | Quadrata` in Figma).

| | Raggio | Quando |
|---|---|---|
| **Tonda** | `999px` | **Azione**: porta da qualche parte, apre, chiude, copia, manda. Back home, Copy email, Close, ← All work, Instagram, scelte del menu in chat. |
| **Quadrata** | `4px` | **Valore**: filtro, tag, ruolo, canale, prezzo, taglia, budget, data, contatore. |

- Bottoni grandi quadrati **solo** quando confermano qualcosa che parte davvero: *Send it*, *Notify me when it's back*, *Checkout*.
- Nella stessa riga le due forme si alternano: `← CH 01 →` (frecce tonde, canale quadrato).
- Le quadrate cliccabili (filtri, taglie, budget) si riconoscono **dal colore**: fondo più scuro all'hover, piene quando sono scelte.

Altri raggi: `12` contenitori e pannelli, `6` immagini, card e fumetti della chat.

### Breakpoint

| Nome | Larghezza | Disegno | Margini | Colonne |
|---|---|---|---|---|
| mobile | `< 768` | 390 | 20 | 1 (store e "You might also like": 2) |
| tablet | `768–1199` | — (interpolare) | 40 | 2, navbar e menu del mobile |
| desktop | `≥ 1200` | 2088 = misura 1x | 80 | 3 |

Su mobile, righe di pill e filtri che non stanno **scorrono di lato** (`overflow-x: auto`, `scroll-snap`, niente scrollbar visibile) invece di andare a capo.

### Livelli (z-index, dal lab)

`nav 50 · CTA fluttuante 60 · coccinella 70 · onda transizione 80 · pioggia 85 · TV 94 · chat 96 · anteprima mail 97 · dialogo 98 · salvaschermo e titoli 120 · toast 130`

---

## 3. Componenti (nomi Figma → React)

| Figma | Componente | Note |
|---|---|---|
| Navbar (desktop) · Navbar · mobile (`Stato=Chiuso/Aperto`) | `<Navbar>` | mobile: logo, MENU, suono |
| Menu · aperto · Mobile | `<MobileMenu>` | schermo blu, voci Pixel 56 |
| Footer · Footer · mobile | `<Footer>` | griglia di punti + wordmark |
| Pill (`Colore × Stile × Forma`) | `<Pill>` | prop `shape: 'round' \| 'square'`, `led` |
| Bottone (`Colore × Stato × Forma`) | `<Button>` | freccia pixel opzionale |
| Etichetta quadrata (`Tipo`) | `<Tag>` | prezzo, sold out, opzioni |
| CTA fluttuante (`Stato`, testo `Faccia`) | `<TalkButton>` | faccina, cursore, badge |
| Let's talk · chat | `<TalkChat>` | **⚠︎ UI da decidere** |
| Dialogo · Dialogo · mobile | `<GameDialog>` | |
| Faccia (`Persona × Fotogramma`) | `<PixelFace>` | sprite, battito, sguardo |
| Carrello | `<CartDrawer>` | |
| Icona prodotto | `<ProductIcon>` | pixel art |
| Toast | `<Toast>` | |
| Cookie banner | `<CookieBanner>` | |

---

## 4. Navigazione e pagine

### 4.0 Landing: televisore e barra della TV · AGGIUNTO 1/12

**Cookie dentro la TV (mobile).** Su mobile il banner dei cookie è dentro lo schermo del televisore, come se fosse un canale: card scura, *OK* (verde) e *No thanks* (bianco). Su desktop resta nella hero, dov'era. **Deciso 1/12:** su **desktop** il video parte subito, sotto il banner. Su **mobile** (cookie dentro la TV) il video aspetta la scelta: finché il visitatore non risponde la barra resta su `❚❚ PAUSE · 0:00:00`; dopo OK / No thanks il banner sparisce con l'effetto di un cambio canale e il video parte. Chi ha già scelto in una visita precedente vede il video partire subito.

**Barra blu sotto la TV (`▶ PLAY · ▮▮▮▮▮▮▮▮▮▮ · CH 01 · GARPEZ.TV · 0:00:23`). Deve funzionare davvero:**
- Clic o tap su tutta la barra = play/pausa del video. È un `<button>` con `aria-label` "Pausa video" / "Riproduci video", e si attiva anche con lo spazio.
- La scritta segue lo stato, come l'OSD di un videoregistratore: `▶ PLAY` mentre va, `❚❚ PAUSE` quando è fermo.
- I 10 quadratini sono la barra di avanzamento: quadratini accesi = `Math.ceil(currentTime / duration * 10)`, aggiornati su `timeupdate`. Quelli spenti sono bianchi al 35%. Al giro del loop si riparte da 0. In pausa i quadratini restano fermi (niente lampeggio).
- Il timecode è il `currentTime` del video (`h:mm:ss`), non un orologio.
- Con movimento ridotto il video non parte da solo: la barra mostra `❚❚ PAUSE` e si avvia con il tap.
- Il video si ferma quando la TV esce dalla vista (IntersectionObserver), e la barra lo mostra.

### 4.1 Transizione tra pagine: onda di pixel

- **Quando:** a ogni cambio di rotta interna (non sul primo caricamento, non sui link esterni).
- **Come:** un `<canvas>` fisso a tutto schermo, quadrati da **64px**. L'onda entra da sinistra verso destra, copre lo schermo di blu, **a schermo coperto si cambia pagina**, poi l'onda esce nello stesso verso.
- **Tempi:** `D = 460ms` per l'entrata + `460ms` per l'uscita.
- **Ritardo per quadrato:** `(colonna / colonne) × 0.62 + random × 0.26` (in frazioni di D).
- **Colore del singolo quadrato** in base all'età: entrata `#D7E0FE` (< 0.05) → `#6B8BFA` (< 0.11) → `#083BF7`; uscita al contrario.
- **Next.js:** intercettare la navigazione (wrapper di `<Link>` o `router.push` dentro `wave(() => router.push(href))`), cambiare rotta a metà. Rispettare i link con modificatori (cmd/ctrl-click aprono una scheda, niente onda).
- **Reduced motion:** cambio di pagina diretto.

### 4.2 Menu mobile

Riferimento: *Menu · aperto · Mobile*. Schermo blu; voci 01–05 in Geist Pixel 56 (Store, Projects, Info, Watch TV, Let's talk); in basso ON AIR + ora di Oslo, email e pill Instagram / LinkedIn / Sound off.

- **Proposta (non nel lab):** apertura con la stessa onda di pixel ma più rapida (`D = 280ms`, solo entrata). Poi le voci compaiono una alla volta, 40ms l'una, `steps(2)`. Chiusura: le voci spariscono tutte insieme, onda in uscita.
- La CTA *Let's talk* si nasconde a menu aperto. Il body non scorre (`overflow: hidden`). *Esc* chiude.

### 4.3 Lista progetti (Work · List): hover alla Bodak

- **Desktop, hover sulla riga:** il numero sparisce (`opacity .15s steps(3)`), entra una **freccia pixel magenta** al suo posto (`.3s steps(6)`), il nome scivola di 26px (`.25s steps(5)`). La riga si apre su una **striscia di 6 schermate** (`grid-template-rows: 0fr → 1fr`, `.3s steps(6)`) che partono in video, mute.
- **Mobile:** la vista List non esiste (decisione 1/12): su mobile Work mostra solo la griglia, senza toggle Grid/List.

### 4.4 Card progetto (Work, griglia)

- Il video della card parte **da solo quando è in vista** (IntersectionObserver, soglia 0.5). Muto, `playsInline`, `loop`, `preload="metadata"`. Si ferma fuori vista.
- **OSD** in alto a sinistra: `▶ PLAY 0:00:07` su blu, Geist Pixel; un nastro blu in basso avanza col tempo del video.
- Etichetta sotto: nome, discipline, `CH 0x` a destra.

### 4.5 Pagina progetto

- Video hero 16:9, **max 20 s**, autoplay muto, OSD `▶ PLAY CH 01 MARIVO 0:00:07`.
- Navigazione `← All work` (tonda) e `← CH 01 →` (canale quadrato): le frecce cambiano canale, cioè progetto, con la transizione a pixel.
- Gallerie: 4:3, 16:9, 3:4. Su mobile le 3:4 **scorrono di lato**.
- In fondo: "Next channel" + "All work →".

### 4.6 Store e prodotto

- Tutto **Sold out**. Prezzo sempre su etichetta quadrata **gialla**.
- Pagina prodotto: taglie quadrate (esaurite + quella "di Andrea" scelta), blocco *Sold out* disattivato, bottone quadrato **Notify me when it's back**, fisarmonica (Washing instructions / Shipping & returns / Support: `+` → `−`, apertura `steps(4)`).
- Su mobile la galleria scorre di lato con 3 puntini (quello attivo è largo 18px); "You might also like" scorre di lato.
- **Carrello**: cassetto da destra (desktop 520px con velo `nero/15`, mobile a tutto schermo). Stato vuoto: "Your cart is empty. Everything is sold out anyway." + *Back to store* / *Open the chat*. Checkout quadrato disattivato.
- **Deciso:** *Notify me* è finto (nessuna email raccolta): al clic suono del gettone + toast giallo "You're on the list".

### 4.7 Info

- Titolo con **GIF**: "Two people [GIF] making brands, websites and motion."
- **Ritratti con facce pixel** (§6): gli occhi seguono il cursore (su mobile il dito); clic o tocco sulla faccia = dialogo da gioco.

### 4.8 404

- Titolo a etichette **4 / 0 / 4**, "This page does not exist. Or the ladybug ate it.", bottone tondo *Back home*.
- Dopo **1,5 s** entra il dialogo di Andrea. La faccina della CTA è `x_x`.
- Qui si trova il codice **PIXEL**.

### 4.9 Privacy

Indice con pill tonde (saltano alla sezione, scroll liscio; su mobile scorrono di lato), data "Last updated" in pill quadrata. Il testo dice già che i dati della chat arrivano come email e che i codici restano nel browser.

---

## 5. Let's talk

### 5.1 Bottone (CTA fluttuante)

> **Aggiornato 1/12 (colori):** il bottone segue la chat viola: pill `viola/chiaro`, cerchio `viola` con gamepad bianco, testo `viola/testo`, cursore `viola`. Messaggio nuovo: cerchio `giallo` con il numero nero.
>
> **Aggiornato 1/12:** niente faccine. Nel cerchio verde c'è un'icona fissa pixel a forma di gamepad. Con un messaggio non letto il cerchio diventa **giallo** e al posto del gamepad compare il **numero** (Geist Pixel, nero); niente badge esterno. All'hover il gamepad lampeggia una volta. La tabella delle espressioni qui sotto non vale più.

Pill blu fissa in basso a destra (desktop 20/20 dal bordo; mobile 16 dal basso, 20 dal lato). Dentro: **cerchio verde 36px con una faccina**, la scritta LET'S TALK e un **cursore verde `_`** che lampeggia (`1s steps(1)`). Si può sempre cliccare. Al clic si apre la chat, nient'altro.

**Faccina:** testo in Geist Pixel 14, **`text-transform: none`**, altrimenti `o_o` diventa `O_O` e due espressioni diventano una. A ogni cambio fa un piccolo "pop" (`scale 1 → 1.16 → 1`, `.24s steps(3)`).

| Espressione | Quando | Durata |
|---|---|---|
| `>_<` | base | — |
| `^_^` | hover sul bottone | finché c'è hover |
| `<_<` / `>_>` | il cursore è lontano a sinistra (> 160px) / a destra del bottone | torna base 1,4 s dopo l'ultimo movimento |
| `O_O` | c'è un messaggio non letto | finché non apri |
| `o_o` | chat aperta | finché è aperta |
| `^o^` | Andrea o Giovanni stanno scrivendo | durante la scrittura |
| `*_*` | hai sbloccato un codice | 2,2 s |
| `x_x` | errore (email non valida, invio fallito) | 1,8 s |
| `^_^` | messaggio inviato | 2,4 s |
| `T_T` | hai chiuso la chat senza scrivere nulla | 1,8 s |
| `-_-` | offline (fuori orario a Oslo) | stato di riposo |
| `u_u` | notte a Oslo (22–7) | stato di riposo |

**Ordine di riposo** (quando nessuna espressione temporanea è attiva): `chat aperta → messaggio non letto → notte → offline → base`.
Le espressioni "forti" (`*_*`, `x_x`, `^_^` inviato, `T_T`) **non vengono coperte** da `^o^` per la loro durata.

**Badge:** quadrato giallo col numero dei messaggi non letti (Geist Pixel 14), in alto a destra. Il primo arriva dopo **6 s** se il visitatore non ha ancora aperto la chat (da tarare sul sito vero, 6 s è il valore del lab).

Lab: sezione Let's talk, riga "Facce:" per provarle tutte.

### 5.2 Chat

**Interfaccia decisa (1/12): chat viola**, componente Figma *Let's talk · chat* (stati Inizio, Conversazione, Progetto, Riepilogo).
- Pannello 480×780 (mobile a tutto schermo), fondo viola a tono basso, nessun bordo. Titolo "Let's talk" Geist Pixel viola; in alto a destra pill quadrata "Cheats n/5" e bottone tondo "Close ✕" (su mobile "Close", su desktop "Esc to close" va bene uguale).
- **Andrea e Giovanni a sinistra**: foto quadrata 44px su fondo viola, fumetto `viola/chiaro` (raggio 6) con nome in maiuscoletto `viola/testo` e testo Geist Pixel 20 nero.
- **Il visitatore a destra**: fumetto viola pieno.
- Menu: bottoni tondi multicolore in tinta con freccia: Start a project arancio, Enter a cheat magenta, Any hints? viola, Just say hi verde, Who are you? blu.
- Risposte di valore (servizi, budget, tempi): pill quadrate; quelle scelte piene con LED. Done = bottone giallo.
- Riepilogo: card bianca con le righe, *Send it* grande quadrato giallo, *Edit*.
- Riga in basso bianca: `>/` viola, testo, invio quadrato viola.
- Niente riga online/offline, niente dialogo separato.

La logica qui sotto resta valida (tranne dove dice online/offline, tolto).

- **Apertura:** pannello 640×1040 in basso a destra (desktop), a tutto schermo su mobile. *Esc* o *Esc to close* chiudono. Tasti `~`, `/` o `` ` `` aprono la chat con il cursore già sulla riga in basso.
- **Messaggi di Andrea e Giovanni:** avatar pixel + nome + testo scritto **un carattere ogni 20ms**, dopo una pausa di 260ms; un bip ogni 2 caratteri (Andrea 560 Hz, Giovanni 440 Hz). Messaggi in coda, uno alla volta. `aria-live="polite"` sul thread.
- **Primo saluto:** online "Hi! I'm Andrea. That's Giovanni over there." / offline "Hi! I'm Andrea, that's Giovanni. We're offline, but this chat still works." + "What brings you here?"
- **Menu (pill tonde, sono azioni):** Start a project · Enter a cheat · Any hints? · Just say hi · Who are you?
- **Riga in basso:** campo con `>/`, placeholder "Type a cheat, or just say hi". Accetta codici, comandi e testo libero.
- **Contatore:** "Cheats n/7" (quadrato) in alto.

**Online / offline:** ora di **Oslo** (`Europe/Oslo`), lun–ven 9–18 = online, con un LED verde che lampeggia ogni 2 s. Altrimenti "Offline right now · we'll reply tomorrow morning" ("this morning" prima delle 9, "on Monday morning" nel weekend e il venerdì sera). Si ricalcola ogni minuto.

**Start a project: domande una alla volta**

| # | Chi | Domanda | Risposta |
|---|---|---|---|
| 1 | Andrea | First things first: what's your name? | testo, 2–59 caratteri |
| 2 | Andrea | Nice to meet you, {name}. Where are you from? | testo, facoltativo (*Skip* tonda) |
| 3 | Giovanni | What do you need? Pick as many as you like. | **quadrate multiple**: Brand identity, Website, Motion, UI/UX, Not sure yet + *Done* (tonda) |
| 4 | Giovanni | Budget around? | **quadrate**: < €10k, €10–25k, €25–50k, €50k+, No idea yet |
| 5 | Andrea | When would you like to start? | **quadrate**: ASAP, Next month, In a few months, Just exploring |
| 6 | Andrea | Anything else? Links, deadlines, dreams. | testo libero, facoltativo |
| 7 | Giovanni | Last one: where do we write back, {name}? | email, obbligatoria |

- Risposta non valida: Andrea risponde con l'errore della domanda, faccina `x_x`.
- Se sceglie **< €10k**: Andrea suggerisce di scrivere **HESOYAM** (il budget diventa €∞).
- **Riepilogo** con *Send it* (quadrato giallo) e *Edit* (tonda; si sceglie quale risposta cambiare).
- **Invio:** "Sending…" → "Sent", toast giallo "Message sent", accordo di 3 note, faccina `^_^`, poi "Got it, {name}! It's in our inbox, we read every message ourselves." + quando rispondete (online / offline).

**Small talk.** Risponde in **italiano, inglese o norvegese**, nella lingua in cui scrivi, a: saluti, come stai (con seguito "bene / male"), sei un bot? (ammette di essere una chat scritta da noi), quanto costa, che ore sono, servizi, chi siete, dove siete, lavorate con…, contatti, lavori, coccinella, battuta, complimenti, grazie, ciao, scortesie. Altrimenti una risposta di ripiego + menu. Le espressioni regolari e i testi sono nel lab, cercare `INTENTS`.

### 5.3 Invio email: `/api/lets-talk`

```
POST /api/lets-talk
{ name, company?, need[], budget, when, notes?, email, cheats, website /* honeypot */ }
```

- **Resend** (già in uso). Mittente su dominio verificato (es. `chat@garpez.studio`), destinatario `ciao@garpez.studio`, **`replyTo` = email del cliente**.
- Oggetto: `Let's talk · {name}{company ? ' · ' + company : ''}`. Corpo: le risposte in ordine + "Cheats found: n/7".
- **Antispam:** campo `website` nascosto (honeypot: se è pieno si risponde 200 senza inviare), validazione lato server con lo stesso schema (zod), **rate limit** per IP (proposta: 5 all'ora), lunghezza massima dei campi.
- Errore (non 2xx): faccina `x_x` e un messaggio con l'email come ripiego, per esempio "Something broke on our side. Write to ciao@garpez.studio and we'll blame the ladybug." + pill *Copy email* (testo proposto, non ancora nel lab).
- Variabili d'ambiente: `RESEND_API_KEY`. Piano gratuito: 100 email al giorno, 3.000 al mese.
- Nel lab l'invio è simulato e mostra l'anteprima della mail (`#mailprev`): usarla come modello per il template.

### 5.4 Codici (cheat)

**Aggiornato:** codici, effetti, accensione/spegnimento ed easter egg sono nel documento `CODICI-ed-easter-egg.md`, che sostituisce questa sezione. In breve: 5 codici (GARPEZ, ARCADE, PIXEL, KONAMI, NEGATIVE), contatore "/5", premio finale = canale segreto della TV. LADYBUG e HESOYAM sono stati tolti.

---

## 6. Facce pixel e dialogo

### 6.1 Facce (Andrea 49×57, Giovanni 45×58 pixel) · AGGIORNATO 1/12

> In Info ci sono **foto vere** (le mette Gio). Nella chat gli avatar sono i ritratti pixel come immagini statiche. Niente battito né sguardo per ora. Il testo sotto resta come riferimento.


- Sprite con 5 fotogrammi: *Ferma, Mezza chiusa, Chiusa, Sguardo sinistra, Sguardo destra*. Esportarli in PNG/WebP e servirli con `image-rendering: pixelated`.
- **Scala solo per multipli interi** (1 pixel dell'arte = 5px a 1x): 2x nel dialogo desktop, 10x in Info desktop, 1x in Info mobile, 0,2x (1px) nel dialogo mobile.
- **Battito:** ogni **2,5–7 s** a caso, Mezza 60ms → Chiusa 90ms → Mezza 60ms → di nuovo aperta.
- **Sguardo: TOLTO per ora** (decisione del 30/11). Prima: gli occhi seguono il cursore (sinistra / ferma / destra secondo la posizione orizzontale rispetto alla faccia). Su mobile seguono l'ultimo tocco.
- **⚠︎** Gli sguardi sinistra/destra sono stati spostati in automatico: vanno ritoccati a mano.

### 6.2 Dialogo da gioco · ELIMINATO (1/12)

> Andrea e Giovanni parlano solo nella chat. Sulla 404, dopo 1,5 s arriva un messaggio di Andrea in chat (bottone Let's talk giallo con "1"): "Lost? Happens to us too. Want me to take you home?" + bottone *Back home*. I codici GYO e ANDREA rispondono in chat. Il testo sotto resta solo come storia.


Solo in 4 posti: conferma Let's talk, 404, codici GYO/ANDREA, clic sulle facce in Info.

- Pannello nero 700px (mobile: 350, ritratto 64×72), in basso al centro, entra dal basso.
- Testo **un carattere ogni 30ms**, bip ogni 2 caratteri (Andrea 560 Hz, Giovanni 440 Hz). A 700ms la faccia batte le palpebre.
- Indicatore `▼` verde che lampeggia. **Clic / Invio / Spazio**: se sta scrivendo completa la frase, altrimenti passa alla battuta dopo. **Esc** chiude.

---

## 7. Dettagli ed easter egg

### 7.1 Testo che gioca

Titoli grandi in Geist Pixel. Su **hover di una parola**, ogni lettera passa per le 5 varianti (Circle → Triangle → Grid → Line → Square). Ritardo `lettera × 45ms + variante × 70ms`; la parola non riparte finché non ha finito. Su mobile: una volta sola quando il titolo entra in vista.

### 7.2 Coccinella · TOLTA (resta solo il titolo della scheda)

- Dopo **30 s** senza input (mouse, tasti, scroll, tocco) attraversa la pagina da sinistra a destra in **9 s**, `steps(90)`.
- **Clic:** vola via verso l'alto in 900ms (`cubic-bezier(.3,0,.6,1)`, ruota 25°, scala .6), doppio bip, e sblocca **LADYBUG**.
- Cambiando scheda il titolo diventa **"Come back 🐞"** e torna com'era al ritorno.

### 7.3 Salvaschermo · VERSIONE 2

- Dopo **2 minuti** fermi (nel lab 40 s per provarlo), non con chat o TV aperte, non a scheda nascosta.
- Fondo `#111`, il wordmark (240px, max 50% dello schermo) rimbalza come il logo DVD: velocità 2,4 / 2 px per frame, **cambia colore a ogni rimbalzo** (giallo, verde, magenta, arancio, viola, bianco, blu chiaro).
- **Angolo preso:** toast "Corner hit! Cheat: NEGATIVE", arpeggio, Andrea manda un messaggio (badge sulla CTA).
- Qualsiasi input lo chiude, dopo 1,2 s di tolleranza.
- **Mobile:** spento (il telefono va in standby prima).

### 7.4 Titoli di coda · VERSIONE 2 (KONAMI ora attiva la modalità retrò)

- ↑↑↓↓←→←→ B A (ignorato dentro i campi di testo). Su mobile: tre swipe ↑↑↓↓←→←→ e due tocchi, oppure KONAMI in chat.
- Schermo `#111`, i titoli salgono in **22 s** lineari: GARPEZ · A Garpez production · Starring Andrea, Giovanni, The ladybug as herself · Page transition: 64 blue squares · Type: Geist Pixel, Geist, Archivo · Filmed in Oslo, Norway · Thanks for playing · coccinella · Press Esc.
- Accordo di 3 note all'inizio. *Esc* o clic per uscire.

### 7.5 Watch TV · nella versione 1, resta con la sua grafica attuale su /tv

- Si entra da ON AIR in navbar (mobile: voce "Watch TV" del menu).
- CH 00: barre colore con l'ora di Oslo (che dopo 5 s si alterna con "CHEAT: ARCADE"). CH 01–06: i progetti con lo showreel e l'OSD.
- Tasti: ← → canale, 0–6 salta, I info, Esc spegne. **Spegnimento a tubo catodico**: `scale(1,1) → (1,.012) → (0,.012)` con luminosità ×3, `.5s steps(8)`.

### 7.6 Footer

- **Griglia di punti** su canvas: passo 24px, punti 2×2, bianco al 16%. Entro **110px** dal cursore diventano gialli (opacità `1 − d/140`). Ridisegno in `requestAnimationFrame` solo quando il cursore si muove.
- **Lettere del wordmark che saltano:** passando sopra una lettera sale del 12% (`.16s steps(3)`) con una nota (Do Re Mi Fa Sol La), pausa di 500ms prima che possa risaltare.
- **Copy email:** la pill diventa verde "Copied" per 2 s, doppio bip.

### 7.7 Pill

- Hover: il LED (quadratino) lampeggia due volte (`.5s steps(1)`).
- Cambio colore e fondo: `.08s steps(2)`.

### 7.8 GIF nei titoli

Solo materiale vostro, una per titolo, alta quanto la riga (`1em`), angoli 12. Sul sito: **video MP4/WebM muto in loop** (`autoplay muted loop playsInline`), non GIF vere. Nel lab il segnaposto cambia colore ogni 0,6 s e saltella (`steps(2)`).

### 7.9 Toast

In basso a sinistra, giallo, entra dal basso in `.25s steps(5)`, resta **2,2 s**. Uno alla volta (il nuovo sostituisce il vecchio).

---

## 8. Suono, movimento ridotto, accessibilità

**Suono.** Spento di default; tasto in navbar (`aria-pressed`). Un solo `AudioContext` creato al primo clic sul tasto. Tutti i suoni sono bip di oscillatore `square` brevissimi, nessun file audio. Proposta: ricordare la scelta in `localStorage['garpez-sound']`.

| Evento | Note |
|---|---|
| apertura chat | 392 → 523 Hz |
| messaggio nuovo | 880 → 1175 Hz |
| lettera scritta | 560 (Andrea) / 440 (Giovanni) Hz, ogni 2 caratteri |
| codice attivato | 523 · 659 · 784 · 1047 |
| messaggio inviato | 523 · 659 · 784 |
| lettera del footer | 523 · 587 · 659 · 698 · 784 · 880 |
| copia email | 880 → 1320 |
| coccinella presa | 1200 → 1600 |
| gettone | 988 → 1319 |
| comando sconosciuto | 180 Hz |

**Reduced motion.** Niente onda (cambio diretto), niente testo che gioca, coccinella, pioggia, salvaschermo; i messaggi di chat e dialogo compaiono interi; i video non partono da soli (poster + play).

**Accessibilità.**
- Faccina `aria-hidden`, il bottone ha `aria-label="Let's talk"`.
- La chat è un `role="dialog"` con focus intrappolato e ritorno del focus al bottone alla chiusura.
- Il dialogo da gioco funziona da tastiera.
- Focus visibile su tutte le pill (proposta: anello 2px blu, bianco su fondo blu).
- Contrasto: il testo `/testo` sulle tinte chiare è pensato per AA; il giallo pieno vuole testo nero.

---

## 9. Prestazioni

- Canvas (onda, footer, TV, salvaschermo) attivi **solo quando servono**: `requestAnimationFrame` fermo a scheda nascosta e fuori vista.
- Video: `preload="metadata"`, poster, play/pausa con IntersectionObserver, max 20 s, sotto 2–3 MB su mobile.
- Font: Geist Pixel con le 5 varianti in `next/font/local`, `display: swap`. Caricare le varianti del testo che gioca solo dove servono.
- Sprite delle facce in un unico file (atlas) o WebP piccoli.

---

## 10. Stato salvato nel browser

| Chiave | Contenuto |
|---|---|
| `garpez-cheats` | array dei codici trovati (7 contati) |
| `garpez-sound` | proposta: suono acceso/spento |
| `garpez-chat-ui` | solo nel lab, per provare le interfacce: non serve sul sito |

---

## 11. Decisioni (aggiornato 1/12)

Tutte le decisioni prese sono nel documento `TODO-sito.md` (sezione "Deciso e fatto") e nei Canoni del file Figma. Restano aperti solo i contenuti dei progetti e il materiale del canale segreto della TV.

---

## 12. Collaudo prima di andare online

- [ ] Ogni pagina a 390, 768, 1024, 1440, 2088.
- [ ] Onda di pixel: nessun lampo di contenuto prima/dopo, link con cmd/ctrl-click esclusi.
- [ ] Chat: flusso completo online e offline (forzare il fuso), email arriva con Reply-To giusto, honeypot e rate limit.
- [ ] Tutti i 7 codici sbloccabili su desktop; su mobile almeno da chat.
- [ ] Faccina: ogni espressione della tabella, in maiuscolo mai.
- [ ] Reduced motion attivo: niente si muove, tutto si legge.
- [ ] Suono spento al primo caricamento; nessun `AudioContext` prima di un gesto.
- [ ] Lighthouse mobile: prestazioni ≥ 90, accessibilità ≥ 95.
