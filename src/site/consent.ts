'use client';

/*
 * Cookie choice (Cookie banner, Figma 187:371): "OK" or "No thanks".
 * Nothing is counted before an answer; with "No thanks" nothing is counted at all.
 */
import { useSyncExternalStore } from 'react';

export type Consent = 'ok' | 'no' | null;

const KEY = 'garpez-cookies';
const EVENT = 'garpez:consent';

function read(): Consent {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'ok' || v === 'no' ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(value: 'ok' | 'no') {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    /* storage blocked: the choice lasts for this page view */
  }
  memo = value;
  window.dispatchEvent(new Event(EVENT));
}

let memo: Consent | undefined;

function subscribe(fn: () => void) {
  window.addEventListener(EVENT, fn);
  window.addEventListener('storage', fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener('storage', fn);
  };
}

/**
 * 'pending' on the server and during hydration (so nothing flashes),
 * then the stored choice or null when the visitor has not answered yet.
 */
export function useConsent(): Consent | 'pending' {
  return useSyncExternalStore(
    subscribe,
    () => (memo !== undefined && memo !== null ? memo : read()),
    () => 'pending',
  );
}
