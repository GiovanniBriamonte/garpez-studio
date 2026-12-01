/*
 * Freezes the page that is leaving: a static copy of the page frame
 * laid over the viewport, so the next page can load underneath and be
 * revealed cell by cell. Canvases are copied as pixels (WebGL canvases need
 * `preserveDrawingBuffer: true`), videos become a still of their frame.
 */

/* parts of the page are styled from body classes (tv-mode…), so pin their look */
const PIN = [
  'color',
  'background-color',
  'background-image',
  'border-color',
  'filter',
  'opacity',
  'transform',
];

function pinStyles(from, to) {
  const cs = getComputedStyle(from);
  for (const p of PIN) to.style.setProperty(p, cs.getPropertyValue(p));
  const a = from.children;
  const b = to.children;
  for (let i = 0; i < a.length && i < b.length; i++) pinStyles(a[i], b[i]);
}

function copyPixels(from, to) {
  const src = from.querySelectorAll('canvas');
  const dst = to.querySelectorAll('canvas');
  src.forEach((c, i) => {
    const d = dst[i];
    if (!d) return;
    d.width = c.width;
    d.height = c.height;
    try {
      d.getContext('2d')?.drawImage(c, 0, 0);
    } catch {
      /* tainted or lost context: leave it blank */
    }
  });
  const vSrc = from.querySelectorAll('video');
  const vDst = to.querySelectorAll('video');
  vSrc.forEach((v, i) => {
    const d = vDst[i];
    if (!d) return;
    const still = document.createElement('canvas');
    still.className = d.className;
    still.style.cssText = d.style.cssText;
    still.width = v.videoWidth || 1;
    still.height = v.videoHeight || 1;
    try {
      still.getContext('2d')?.drawImage(v, 0, 0);
    } catch {
      /* ignore */
    }
    d.replaceWith(still);
  });
}

/**
 * @returns {{ el: HTMLElement, clip: (d: string) => void, remove: () => void } | null}
 */
export function freezePage() {
  /* the whole page (navbar, content, footer) lives in .site-frame and scrolls
     with the document: copy it and hold it where the visitor was looking */
  const frame = document.querySelector('.site-frame');
  if (!frame) return null;

  const ghost = document.createElement('div');
  ghost.className = 'page-ghost';
  ghost.setAttribute('aria-hidden', 'true');
  ghost.inert = true;
  const body = getComputedStyle(document.body);
  ghost.style.backgroundColor = body.backgroundColor;
  ghost.style.backgroundImage = body.backgroundImage;

  const copy = /** @type {HTMLElement} */ (frame.cloneNode(true));
  /* only /tv restyles the page from a body class: pin it there, skip the cost elsewhere */
  if (document.body.classList.contains('tv-mode')) pinStyles(frame, copy);
  copyPixels(frame, copy);
  copy.className = 'page-ghost-frame';
  copy.style.transform = `translateY(${-window.scrollY}px)`;
  /* ids stay: the TV styles hang on them. The copy lives ~1 s and every
     engine queries its own root, so the duplicates are harmless. */
  ghost.appendChild(copy);

  document.body.appendChild(ghost);
  return {
    el: ghost,
    clip(d) {
      ghost.style.clipPath = d ? `path('${d}')` : 'inset(50%)';
    },
    remove() {
      ghost.remove();
    },
  };
}
