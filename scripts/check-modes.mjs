/*
 * NEGATIVE / KONAMI check: in the two cheat modes, finds surfaces that stayed light
 * (a component missing from the dark / arcade styles) and dark-blue text on dark.
 *
 *   npm run build && npm start          (in another terminal)
 *   npm run check:modes                 (BASE=http://localhost:3000 by default)
 *
 * Needs Playwright with Chromium: npm i -D playwright && npx playwright install chromium
 * Exit code 1 when something is found. Allowed on purpose: filled pills and buttons,
 * price tags, the footer and mobile menu (blue), NEGATIVE toasts (filled), images.
 */
import { chromium } from 'playwright';

const BASE = process.env.BASE ?? 'http://localhost:3000';
const PAGES = ['/', '/info', '/work', '/work/marivo', '/store', '/privacy', '/nope'];
const STATES = ['page', 'chat', 'cart', 'toast'];
const ALLOWED = [
  'img', 'video', 'canvas', 'svg', 'picture',
  '.g-btn', '.g-sbtn', ".g-pill[data-stile='pieno']", '.tag--prezzo', '.tag--sold',
  '.foot', '.menu', '.home-stage', '.home-card', '.fx-pill', '.nf-titolo', '.chat-avatar', '.chat-fumetto',
].join(', ');

function scan(allowed) {
  const rgb = (c) => (c.match(/[\d.]+/g) ?? []).map(Number);
  const lum = ([r, g, b]) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width * r.height < 300 || r.bottom < 0 || r.top > innerHeight * 3) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) continue;
    if (el.closest(allowed) || el.closest('[aria-hidden="true"]')) continue;
    const name = `${el.tagName.toLowerCase()}.${String(el.className).trim().split(/\s+/).slice(0, 2).join('.')}`;
    const bg = rgb(cs.backgroundColor);
    if ((bg[3] ?? 1) > 0.5 && lum(bg) > 0.75) out.push(`light surface ${cs.backgroundColor}  ${name}`);
    const direct = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    const fg = rgb(cs.color);
    if (direct && fg[2] > 200 && fg[0] < 40 && fg[1] < 80) out.push(`dark blue text ${cs.color}  ${name}`);
  }
  return out;
}

const browser = await chromium.launch();
let problems = 0;
for (const mode of ['NEGATIVE', 'KONAMI']) {
  for (const path of PAGES) {
    for (const state of STATES) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      await ctx.addInitScript((m) => {
        localStorage.setItem('garpez-cookies', 'no');
        localStorage.setItem('garpez-cheats', JSON.stringify([m]));
        sessionStorage.setItem('garpez-cheats-on', JSON.stringify([m]));
      }, mode);
      const page = await ctx.newPage();
      await page.goto(BASE + path);
      await page.waitForTimeout(600);
      if (state === 'chat') await page.locator('.talk:visible').first().click().catch(() => {});
      if (state === 'cart') await page.evaluate(() => window.dispatchEvent(new CustomEvent('garpez:open-cart')));
      if (state === 'toast') for (const kind of ['cheat', 'email', 'cart', 'sent'])
        await page.evaluate((k) => window.dispatchEvent(new CustomEvent('garpez:toast', { detail: { kind: k, label: k, id: Math.random() } })), kind);
      await page.waitForTimeout(700);
      const found = [...new Set(await page.evaluate(scan, ALLOWED))];
      if (found.length) {
        problems += found.length;
        console.log(`\n${mode} ${path} (${state})`);
        found.slice(0, 12).forEach((f) => console.log('  ' + f));
        if (found.length > 12) console.log(`  … ${found.length - 12} more`);
      }
      await ctx.close();
    }
  }
}
await browser.close();
console.log(problems ? `\n${problems} problems` : 'NEGATIVE and KONAMI: nothing left light.');
process.exit(problems ? 1 : 0);
