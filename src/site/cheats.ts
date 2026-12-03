'use client';

/*
 * Cheats (CODICI-ed-easter-egg.md).
 * 5 counted codes: GARPEZ, ARCADE, PIXEL, KONAMI, NEGATIVE ("Cheats n/5").
 * Typing a code again, or its ✕, turns the effect off; "off" turns all off.
 * Effects last for the visit (sessionStorage); found codes stay (localStorage).
 * Effects are classes on <html> (fx-konami, fx-negative, fx-pixel, fx-arcade),
 * styled in styles/cheats.css. Found codes stay in localStorage.
 */
import { useSyncExternalStore } from 'react';

export const CODES = ['GARPEZ', 'ARCADE', 'PIXEL', 'KONAMI', 'NEGATIVE'] as const;
export type Code = (typeof CODES)[number];
/* codes whose effect stays on until switched off */
const TOGGLES: Code[] = ['GARPEZ', 'PIXEL', 'KONAMI', 'NEGATIVE'];

export const HINTS: Record<Code, string> = {
  GARPEZ: "Here's a free one: GARPEZ",
  ARCADE: 'Step inside the TV. Click it, or Watch TV.',
  PIXEL: 'Get lost. Try a page that does not exist.',
  KONAMI: 'Up, up, down, down… you know the rest. Or just type its name.',
  NEGATIVE: 'Try being a bit less positive.',
};

const FOUND_KEY = 'garpez-cheats';
const ACTIVE_KEY = 'garpez-cheats-on';
const EVENT = 'garpez:cheats';

type State = { found: Code[]; active: Code[] };
let state: State = { found: [], active: [] };
let loaded = false;

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    const f = JSON.parse(localStorage.getItem(FOUND_KEY) ?? '[]') as string[];
    /* effects last for the visit only (sessionStorage); found codes stay forever */
    const a = JSON.parse(sessionStorage.getItem(ACTIVE_KEY) ?? '[]') as string[];
    state = {
      found: CODES.filter((c) => f.includes(c)),
      active: TOGGLES.filter((c) => a.includes(c)),
    };
  } catch {
    /* ignore */
  }
  apply();
}

function save() {
  try {
    localStorage.setItem(FOUND_KEY, JSON.stringify(state.found));
    sessionStorage.setItem(ACTIVE_KEY, JSON.stringify(state.active));
  } catch {
    /* ignore */
  }
}

/* KONAMI and NEGATIVE together: KONAMI wins (decided) */
function apply() {
  const html = document.documentElement;
  const on = new Set(state.active);
  html.classList.toggle('fx-konami', on.has('KONAMI'));
  html.classList.toggle('fx-negative', on.has('NEGATIVE') && !on.has('KONAMI'));
  html.classList.toggle('fx-pixel', on.has('PIXEL'));
  html.classList.toggle('has-fx', on.size > 0);
}

function emit() {
  save();
  apply();
  snapshot = { ...state };
  window.dispatchEvent(new Event(EVENT));
}

let snapshot: State | null = null;
const SERVER: State = { found: [], active: [] };

function subscribe(fn: () => void) {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
}
function getSnapshot(): State {
  if (!snapshot) {
    load();
    snapshot = { ...state };
  }
  return snapshot;
}

export function useCheats(): State {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER);
}

let jingle: HTMLAudioElement | null = null;
export function playJingle() {
  if (!jingle) {
    jingle = new Audio('/sounds/garpez-jingle.mp3');
    jingle.volume = 0.6;
  }
  if (!jingle.paused) return;
  jingle.currentTime = 0;
  void jingle.play().catch(() => {});
}

export const isFound = (code: Code) => {
  load();
  return state.found.includes(code);
};

/* ARCADE: every pill changes colour at random every 220 ms for 5 s */
export function arcadeBurst() {
  const html = document.documentElement;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  html.classList.add('fx-arcade');
  const tints = ['blu', 'verde', 'giallo', 'arancio', 'magenta', 'viola'];
  const pills = Array.from(document.querySelectorAll<HTMLElement>('.g-pill'));
  const saved = pills.map((p) => p.dataset.tint ?? '');
  const t = window.setInterval(() => {
    for (const p of pills) p.dataset.tint = tints[Math.floor(Math.random() * tints.length)];
  }, 220);
  window.setTimeout(() => {
    window.clearInterval(t);
    pills.forEach((p, i) => (p.dataset.tint = saved[i]));
    html.classList.remove('fx-arcade');
  }, 5000);
}

export type CheatResult = { code: Code; on: boolean; isNew: boolean; all: boolean };

/** Unlock / toggle a code. Returns what happened, or null when it isn't a code. */
export function trigger(input: string): CheatResult | null {
  load();
  const code = CODES.find((c) => c === input.trim().toUpperCase());
  if (!code) return null;
  const isNew = !state.found.includes(code);
  if (isNew) state.found = [...state.found, code];
  let on = true;
  if (TOGGLES.includes(code)) {
    if (!isNew && state.active.includes(code)) {
      state.active = state.active.filter((c) => c !== code);
      on = false;
    } else if (!state.active.includes(code)) {
      state.active = [...state.active, code];
    }
  }
  emit();
  if (on && code === 'GARPEZ') playJingle();
  if (code === 'ARCADE') arcadeBurst();
  return { code, on, isNew, all: isNew && state.found.length === CODES.length };
}

/** Whether a toggle code is on right now. */
export function isActive(code: Code) {
  load();
  return state.active.includes(code);
}

export function turnOff(code?: Code) {
  load();
  state.active = code ? state.active.filter((c) => c !== code) : [];
  emit();
}

export function nextHint(): string {
  load();
  const missing = CODES.find((c) => !state.found.includes(c));
  return missing ? HINTS[missing] : 'You found all 5. Go check the TV.';
}

export function foundCount() {
  load();
  return state.found.length;
}

/* garpez jingle on arriving home by navigation, sound on, code active */
export function garpezActive() {
  load();
  return state.active.includes('GARPEZ');
}
