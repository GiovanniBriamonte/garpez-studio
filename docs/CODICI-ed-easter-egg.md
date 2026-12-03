# garpez.studio · codici ed easter egg (versione 1)

Aggiornato: 30 novembre 2026. Sostituisce le sezioni sui codici del README delle animazioni.

## Come funzionano i codici

- **Dove si scrivono:** nella riga in basso della chat Let's talk (`>/`). I tasti `~` o `/` aprono la chat con il cursore già lì. Su desktop funzionano anche scritti ovunque nella pagina (fuori dai campi di testo).
- **Trovato ≠ attivo.** Un codice si *trova* una volta sola e resta trovato per sempre (`localStorage['garpez-cheats']`). Il suo *effetto* invece si accende e si spegne quante volte vuoi.
- **Contatore:** "Cheats n/5" in alto nella chat.
- **Alla prima scoperta:** toast giallo "Cheat found · CODICE", arpeggio di 4 note, faccina `*_*` per 2,2 s.

## Accendere e spegnere

- **Riscrivere lo stesso codice** spegne l'effetto (toast "Cheat off · CODICE").
- **Pill dell'effetto attivo:** finché un effetto è acceso, compare una pill quadrata `KONAMI ✕` (una per effetto) in basso a sinistra sopra i toast e nell'intestazione della chat. Clic sulla ✕ = spento.
- **`off`** scritto in chat spegne tutti gli effetti insieme.
- **Durata:** gli effetti restano accesi mentre navighi tra le pagine, ma ripartono spenti a una nuova visita. Restano salvati solo i codici trovati.
- **Movimento ridotto** (`prefers-reduced-motion`): gli effetti con movimento partono già fermi (niente righe di scansione animate, niente lampeggi).

## I 5 codici

| Codice | Come si trova | Effetto | Tipo |
|---|---|---|---|
| **GARPEZ** | Andrea lo regala in chat ("Here's a free one: GARPEZ") | sblocca il **jingle Garpez** (2,2 s, `garpez-jingle.mp3`): suona subito, poi ogni volta che arrivi sulla Home navigando (non al primo caricamento), solo con il suono acceso | acceso / spento |
| **ARCADE** | si sblocca da solo **entrando nella TV**, sia dal "dive" sia da Watch TV | per 5 s tutte le pill cambiano colore a caso ogni 220 ms, poi tornano normali | una volta |
| **PIXEL** | sulla pagina 404 | **immagini e video diventano a bassa risoluzione**, a quadrettoni | acceso / spento |
| **KONAMI** | si scrive in chat (indizio: "Up, up, down, down… you know the rest. Or just type its name.") | **modalità retrò** su tutta la pagina: sfondo scuro, palette ridotta di colori accesi, tutto in Geist Pixel, righe di scansione, bordi spessi. Stile 8-bit generico: niente logo, caratteri o personaggi Konami | acceso / spento |
| **NEGATIVE** | si scrive in chat (indizio: "Try being a bit less positive.") | **versione dark del sito**: fondo nero `#272622`, testo crema, pill e tag con tinte scure dello stesso colore, footer resta blu. Foto e video **non** cambiano. Fatta con una modalità "Dark" delle variabili, non con un filtro | acceso / spento |

**Premio per chi li trova tutti (5/5):** compare un **canale segreto nella TV** (dietro le quinte / progetti scartati). Andrea lo annuncia in chat con un messaggio (badge sulla CTA, faccina `O_O`).

**Indizi.** "Any hints?" in chat dà l'indizio del primo codice non ancora trovato. Quando li hai tutti: "You found all 5. Go check the TV."

**Jingle, dettagli:** volume al 60%, non riparte se è già in corso; lo regola solo il tasto del suono (il movimento ridotto non c'entra). Al momento dello sblocco suona anche a suono spento, perché scrivere il codice è già un gesto voluto; dopo, segue il tasto del suono. Le lettere del footer che saltano restano un easter egg normale del footer.

## Bonus (non contati)

| Codice | Effetto |
|---|---|
| **GYO** | Giovanni risponde in chat |
| **ANDREA** | Andrea risponde in chat |
| **MUTE** | acceso / spento il suono (come il tasto in navbar) |

## Comandi della chat (non sono codici)

| Comando | Cosa fa |
|---|---|
| `help` | elenca i comandi |
| `off` | spegne tutti gli effetti accesi |
| `tv` | va alla TV (onda di pixel) |
| `work`, `info`, `store` | vanno alla pagina |

## Easter egg senza codice (versione 1)

- **Faccine** nel bottone Let's talk: cambiano espressione con quello che succede (**da capire**, non ancora decise)
- **Testo che gioca:** le lettere dei titoli grandi cambiano variante pixel al passaggio del mouse
- **Footer:** punti che si accendono di giallo vicino al cursore, lettere del wordmark che saltano
- **"Dive"** cliccando il televisore nella Landing
- **Card "Your project here"** nella griglia Work, che apre la chat
- **Messaggio di Andrea** in chat sulla 404 ("Lost? Happens to us too.")
- **Titolo della scheda** "Come back 🐞" quando cambi scheda
- **Store** con prodotti finti tutti sold out (le mutande portafortuna di Andrea…)

## Tolti

- Codici **LADYBUG** e **HESOYAM**
- **Coccinella** che attraversa la pagina

## Versione 2

- Salvaschermo
- Titoli di coda (con quale codice o evento: da decidere)
- "Dive" al contrario uscendo dalla TV
