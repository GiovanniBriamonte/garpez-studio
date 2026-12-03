> ✅ **Già implementato** in `components/HomeReveal.tsx`. Differenze rispetto a questo prompt: l'ingresso si ripete a ogni apertura della Home (non solo alla prima visita) e dura circa 2 s. Dettagli in `docs/HANDOFF.md` §8.

# Prompt per Cursor · ingresso della Home

Copia tutto il blocco qui sotto in Cursor (Agent), con aperto il repo `garpez-studio` sul branch `arcade`.
Prima metti `reveal.js` e `reveal.css` nella cartella `reference/reveal/` del repo: sono la prova funzionante, da usare come riferimento.

---

```
Implementa l'ingresso della Home alla prima visita. Il riferimento è in reference/reveal/:
reveal.js (timeline, commentata in alto) e reveal.css. Riproducilo identico: tempi, scatti (steps), colori, ordine.
Non cambiare nient'altro della Home.

Regole
- Solo sulla Home ("/"), solo alla prima visita: localStorage 'garpez-entered' = '1' alla fine o allo skip.
- Solo desktop (min-width: 1200px). Sotto i 1200 per ora niente ingresso.
- prefers-reduced-motion: niente ingresso.
- Clic o tasto qualsiasi = salta alla fine.
- Niente flash della pagina prima dell'ingresso: in app/layout.tsx aggiungi uno script inline nel <head>
  che mette la classe "rv" su <html> SOLO se: pathname === '/', larghezza >= 1200, niente reduced motion,
  localStorage 'garpez-entered' assente. Lo script deve stare prima del primo paint.

File
1. styles/reveal.css: copia reference/reveal/reveal.css, importalo in app/layout.tsx dopo shell.css.
   Le regole di "html.rv" nascondono gli elementi finché non tocca a loro.
2. components/HomeReveal.tsx ('use client'): porta reveal.js in un useEffect.
   - Renderizza il markup del boot (.rv-boot con .rv-t, .rv-cur, .rv-boot-tape con 24 <i>, .rv-boot-pct)
     solo se html ha la classe "rv".
   - Se html non ha "rv", non fa nulla.
   - Alla fine: togli "rv", togli il boot, scrivi 'garpez-entered', pulisci timer e animazioni (anche all'unmount).
3. app/landing.tsx: monta <HomeReveal /> dentro la sezione .home.

Differenze rispetto alla prova
- La TV vera è la scena three.js in .home-stage (src/landing/tv-stage.js), non un <video> sopra.
  Lo "spegnimento" dello schermo e l'accensione (riga bianca, lampo, neve) restano un livello HTML .rv-crt
  posizionato sopra lo schermo della TV, con le frazioni del box di .home-stage usate in reveal.js
  (left 0.1449, top 0.1522, width 0.7103, height 0.5834, radius 22px). Verifica a 1440×900 e a 2088×1350
  che il livello copra esattamente lo schermo nero; se non combacia, correggi le frazioni.
- Il video della Home (<video class="home-video">) non deve partire prima dell'accensione:
  in landing.tsx, mayAutoplay deve restare false finché c'è la classe "rv"; a 1500 ms della timeline
  (accensione) fai partire il video dall'inizio (currentTime = 0, play()).
- La barra blu (PlaybackBar) già mostra avanzamento e tempo veri: durante l'ingresso nascondi solo
  .osd-play, .osd-ch, .osd-time e scrivili con l'effetto macchina da scrivere come nella prova.
- "Unique visits" esiste solo se il contatore ha un numero: se non c'è, salta quel passo.
- Let's talk: il bottone è .talk--float in app/shell.tsx; entra da destra come nella prova.
- Il testo .home-about: l'effetto lettere pixel deve rimettere i nodi di testo originali alla fine
  (niente span rimasti nel DOM), link compresi.

Verifica
- Build pulita, nessun errore in console.
- Prima visita a 1440×900: la sequenza dura circa 2,3 s ed è identica al riferimento.
- Ricarica: niente ingresso. Cancella localStorage: torna.
- Navigazione da un'altra pagina alla Home: niente ingresso.
- Mobile e reduced motion: niente ingresso, nessun elemento nascosto.
```
