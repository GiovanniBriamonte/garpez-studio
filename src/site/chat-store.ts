'use client';

/* Shared state between the chat panel and the Let's talk button. */
import { useSyncExternalStore } from 'react';

/* deck: bumped by the home's Pitch Deck card, the chat starts the deck request on each bump */
type ChatState = { open: boolean; unread: number; inbox: number; deck: number };
export type Posted = { who: 'andrea' | 'giovanni'; text: string; action?: { label: string; href: string } };
let state: ChatState = { open: false, unread: 0, inbox: 0, deck: 0 };
/* messages posted from outside the chat (the 404 page…), picked up by the chat */
const posted: Posted[] = [];
const listeners = new Set<() => void>();

function set(next: Partial<ChatState>) {
  state = { ...state, ...next };
  listeners.forEach((fn) => fn());
}

export const chat = {
  open: () => set({ open: true, unread: 0 }),
  /** open the chat on the pitch deck request */
  deck: () => set({ open: true, unread: 0, deck: state.deck + 1 }),
  close: () => set({ open: false }),
  ping: (n = 1) => set({ unread: state.open ? 0 : state.unread + n }),
  get: () => state,
  /** a message from Andrea or Giovanni; the button shows a badge until the chat opens */
  post: (m: Posted) => {
    posted.push(m);
    set({ inbox: state.inbox + 1, unread: state.open ? 0 : state.unread + 1 });
  },
  take: () => posted.splice(0, posted.length),
};

const SERVER: ChatState = { open: false, unread: 0, inbox: 0, deck: 0 };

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
