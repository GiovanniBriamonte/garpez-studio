'use client';

import { createContext, useContext } from 'react';

export type NavOptions = { from?: 'dive'; channel?: string };

/* go(href): internal navigation through the pixel wave (provided by the shell) */
export const ChannelNav = createContext<(href: string, options?: NavOptions) => void>(() => {});

export function useChannelNav() {
  return useContext(ChannelNav);
}
