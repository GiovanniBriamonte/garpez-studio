/*
 * Garpez · Home reveal on the first visit
 * Timeline (ms, at normal speed):
 *     0  boot: the whole screen is the blue bar; "GARPEZ.TV" types in
 *   200  the 24 squares of the tape fill up, LOADING 000→100%
 *   760  the blue collapses down into the bar; the squares land on the real tape (centred → tape)
 *  1080  bar texts type in (PLAY, CH 01 GARPEZ.TV, time); navbar boxes build left to right
 *  1120  the TV rises out of the bar, screen off
 *  1200  about text: pixel glyphs that settle into the letters, line by line
 *  1300  cookie, pitch deck, showreel: pixel dissolve
 *  1500  TV turns on: white line, flash, static, then the video
 *  1550  unique visits counts up like a scoreboard
 *  1750  Let's talk slides in
 * Click or any key skips to the end. Reduced motion: no reveal.
 * In the site: only on the first visit (localStorage), only on the Home.
 */
{
  const SLOW = /*SPEED*/ 1;
  const html = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const timers = new Set();
  const anims = [];
  const finals = [];
  let done = false;

  const at = (ms, fn) => {
    const t = setTimeout(() => {
      timers.delete(t);
      if (!done) fn();
    }, ms * SLOW);
    timers.add(t);
  };
  const anim = (el, kf, ms, easing) => {
    const a = el.animate(kf, { duration: ms * SLOW, easing, fill: 'both' });
    anims.push(a);
    return a;
  };
  const show = (el) => el && (el.style.visibility = 'visible');

  /* typewriter, like the chat (20 ms a letter) */
  const type = (el, text, start, per = 20) => {
    el.textContent = '';
    finals.push(() => (el.textContent = text));
    [...text].forEach((_, i) => at(start + i * per, () => (el.textContent = text.slice(0, i + 1))));
  };

  /* ── live bits of the demo page: video, tape, timecode, clock ── */
  const video = $('.rv-tv');
  const stage = $('.home-stage');
  const tapeSq = $$('.osd-tape--desk i');
  const time = $('.osd-time');
  const tick = () => {
    if (video && video.duration) {
      const p = video.currentTime / video.duration;
      const n = Math.min(24, Math.floor(p * 24) + 1);
      tapeSq.forEach((s, i) => s.classList.toggle('on', i < n));
      if (done || time.textContent.length > 6)
        time.textContent = `0:00:${String(Math.floor(video.currentTime)).padStart(2, '0')}`;
    }
    requestAnimationFrame(tick);
  };
  if (video) {
    video.pause();
    video.currentTime = 0;
  }
  tapeSq.forEach((s) => s.classList.remove('on'));
  if (tapeSq[0]) tapeSq[0].classList.add('on');
  requestAnimationFrame(tick);
  $('.osd')?.addEventListener('click', () => (video.paused ? video.play() : video.pause()));

  /* TV screen and video placed on the 3D TV (fractions of the stage box) */
  const crt = $('.rv-crt');
  const place = () => {
    const w = stage.offsetWidth;
    const h = stage.offsetHeight;
    Object.assign(crt.style, { left: `${w * 0.1449}px`, top: `${h * 0.1522}px`, width: `${w * 0.7103}px`, height: `${h * 0.5834}px` });
    Object.assign(video.style, { left: `${(-1.36 / 653.25) * w}px`, top: `${(-0.86 / 611.94) * h}px`, width: `${(656 / 653.25) * w}px`, height: `${(568 / 611.94) * h}px` });
  };
  place();

  const boot = $('.rv-boot');

  const finish = () => {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    anims.forEach((a) => a.cancel());
    finals.forEach((f) => f());
    boot?.remove();
    crt?.remove();
    $$('.rv-px').forEach((c) => c.remove());
    html.classList.remove('rv');
    $$('[style*="visibility"]').forEach((el) => (el.style.visibility = ''));
    video?.play().catch(() => {});
  };

  if (reduce) {
    finish();
  } else {
    /* ── 1 · boot ── */
    const title = $('.rv-t span');
    const pct = $('.rv-boot-pct');
    const bootTape = $('.rv-boot-tape');
    const bootSq = $$('i', bootTape);
    const real = $('.osd-tape--desk').getBoundingClientRect();
    const midTop = Math.round(innerHeight / 2 - 7);
    const midLeft = Math.round((innerWidth - real.width) / 2);
    Object.assign(bootTape.style, { left: `${midLeft}px`, top: `${midTop}px` });

    type(title, 'GARPEZ.TV', 0, 28);
    bootSq.forEach((sq, i) =>
      at(200 + i * 20, () => {
        sq.classList.add('on');
        pct.textContent = `LOADING ${String(Math.round(((i + 1) / 24) * 100)).padStart(3, '0')}%`;
      }),
    );

    /* ── 2 · the blue collapses into the bar ── */
    at(760, () => {
      $('.rv-boot-title').style.visibility = 'hidden';
      pct.style.visibility = 'hidden';
      const barH = $('.osd').offsetHeight;
      anim(boot, [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: `inset(${innerHeight - barH}px 0 0 0)` }], 320, 'steps(8, end)');
      anim(bootTape, [{ transform: 'translate(0, 0)' }, { transform: `translate(${real.left - midLeft}px, ${real.top - midTop}px)` }], 320, 'steps(8, end)');
    });

    /* ── bar texts + navbar ── */
    at(1080, () => {
      boot.remove();
      const play = $('.osd-play');
      show(play);
      type($('span', play), 'PLAY', 0, 40);
      show($('.osd-ch'));
      type($('.osd-ch'), 'CH 01  GARPEZ.TV', 60);
      show(time);
      type(time, '0:00:00', 200, 30);
    });
    ['.nav-logo', '.nav-voci', '.nav-onair', '.nav-sound'].forEach((s, i) =>
      at(1080 + i * 70, () => {
        const el = $(s);
        show(el);
        anim(el, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], 240, 'steps(6, end)');
      }),
    );

    /* ── 3 · TV rises out of the bar, screen off ── */
    at(1120, () => {
      show(stage);
      anim(stage, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 360, 'steps(9, end)');
    });

    /* ── 4 · about text ── */
    at(1200, () => decode($('.home-about')));

    /* ── 5 · cards ── */
    at(1300, () => dissolve($('.cookie')));
    at(1380, () => dissolve($('.home-deck')));
    at(1480, () => dissolve($('.home-card')));

    /* ── 6 · TV on ── */
    at(1500, () => {
      const line = $('.rv-crt-line');
      const noise = $('.rv-noise');
      video.currentTime = 0;
      video.play().catch(() => {});
      anim(line, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 150, 'steps(6, end)');
      at(150, () => {
        anim(line, [{ transform: 'scaleY(1)' }, { transform: `scaleY(${crt.offsetHeight / 4})` }], 120, 'steps(4, end)');
      });
      at(270, () => {
        line.style.display = 'none';
        crt.style.background = 'transparent';
        noise.style.opacity = '1';
        const g = noise.getContext('2d');
        const W = noise.width;
        const H = noise.height;
        const draw = () => {
          const img = g.createImageData(W, H);
          for (let i = 0; i < img.data.length; i += 4) {
            const v = Math.random() * 255;
            img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
            img.data[i + 3] = 255;
          }
          g.putImageData(img, 0, 0);
        };
        draw();
        const iv = setInterval(draw, 50);
        at(200, () => {
          anim(noise, [{ opacity: 1 }, { opacity: 0 }], 160, 'steps(4, end)');
          at(160, () => {
            clearInterval(iv);
            crt.remove();
          });
        });
      });
    });

    /* ── 7 · visits ── */
    at(1550, () => {
      const v = $('.visits');
      if (!v) return;
      show(v);
      const label = $('.visits-label', v);
      const num = $('.visits-num', v);
      const target = Number(num.textContent);
      type(label, label.textContent, 0, 20);
      finals.push(() => (num.textContent = String(target).padStart(7, '0')));
      for (let k = 0; k <= 16; k++)
        at(k * 30, () => (num.textContent = String(Math.round((target * k) / 16)).padStart(7, '0')));
    });

    /* ── 8 · Let's talk ── */
    at(1750, () => {
      const t = $('.talk--float');
      show(t);
      anim(t, [{ transform: 'translateX(calc(100% + 96px))' }, { transform: 'translateX(0)' }], 250, 'steps(5, end)');
    });

    at(2300, finish);
    addEventListener('pointerdown', finish, { once: true });
    addEventListener('keydown', finish, { once: true });
  }

  /* pixel glyphs that settle into the letters (keeps links and line breaks) */
  function decode(root) {
    show(root);
    const GLYPHS = '#%&@*+=<>/?$01';
    const chars = [];
    const restore = [];
    let line = 0;
    let col = 0;
    const walk = (node) => {
      for (const n of [...node.childNodes]) {
        if (n.nodeName === 'BR') {
          line += 1;
          col = 0;
        } else if (n.nodeType === 3 && n.textContent.length) {
          const frag = document.createDocumentFragment();
          const spans = [...n.textContent].map((ch) => {
            const s = document.createElement('span');
            s.className = 'rv-c is-wait';
            s.textContent = ch;
            frag.append(s);
            chars.push({ s, t: line * 90 + col * 12 });
            col += 1;
            return s;
          });
          n.replaceWith(frag);
          restore.push(() => {
            spans[0].before(n);
            spans.forEach((s) => s.remove());
          });
        } else if (n.nodeType === 1) walk(n);
      }
    };
    walk(root);
    const t0 = performance.now();
    const LEN = 110 * SLOW;
    const end = () => {
      clearInterval(iv);
      restore.forEach((f) => f());
    };
    finals.push(end);
    const iv = setInterval(() => {
      const now = performance.now() - t0;
      let left = 0;
      for (const c of chars) {
        const start = c.t * SLOW;
        if (now < start) {
          left += 1;
        } else if (now < start + LEN) {
          left += 1;
          c.s.classList.remove('is-wait');
          if (c.s.textContent.trim()) c.s.dataset.g = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        } else if (c.s.dataset.g !== undefined || c.s.classList.contains('is-wait')) {
          c.s.classList.remove('is-wait');
          delete c.s.dataset.g;
        }
      }
      if (!left) {
        finals.splice(finals.indexOf(end), 1);
        end();
      }
    }, 40);
  }

  /* the card appears through 16px blocks in random order (the pixel wave, small) */
  function dissolve(el) {
    if (!el) return;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    const c = document.createElement('canvas');
    c.className = 'rv-px';
    const W = el.offsetWidth + 2;
    const H = el.offsetHeight + 2;
    c.width = W;
    c.height = H;
    el.append(c);
    show(el);
    const g = c.getContext('2d');
    const bg = getComputedStyle(document.body).backgroundColor;
    g.fillStyle = !bg || bg === 'rgba(0, 0, 0, 0)' ? '#fff' : bg;
    g.fillRect(0, 0, W, H);
    const CELL = 16;
    const cells = [];
    for (let y = 0; y < H; y += CELL) for (let x = 0; x < W; x += CELL) cells.push([x, y]);
    for (let i = cells.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    const STEPS = 8;
    const per = Math.ceil(cells.length / STEPS);
    for (let k = 0; k < STEPS; k++)
      at(k * 45, () => {
        cells.slice(k * per, (k + 1) * per).forEach(([x, y]) => g.clearRect(x, y, CELL, CELL));
        if (k === STEPS - 1) c.remove();
      });
  }
}
