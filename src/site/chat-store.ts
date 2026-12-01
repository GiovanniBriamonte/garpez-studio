'use client';

/* Shared state between the chat panel and the Let's talk button. */
import { useSyncExternalStore } from 'react';

type ChatState = { open: boolean; unread: number };
let state: ChatState = { open: false, unread: 0 };
const listeners = new Set<() => void>();

function set(next: Partial<ChatState>) {
  state = { ...state, ...next };
  listeners.forEach((fn) => fn());
}

export const chat = {
  open: () => set({ open: true, unread: 0 }),
  close: () => set({ open: false }),
  ping: (n = 1) => set({ unread: state.open ? 0 : state.unread + n }),
  get: () => state,
};

const SERVER: ChatState = { open: false, unread: 0 };

export function useChat(): ChatState {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => state,
    () => SERVER,
  );
}
