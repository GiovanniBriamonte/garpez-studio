'use client';

/* An internal link that travels through the pixel wave (cmd/ctrl-click still opens a tab). */
import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { useChannelNav } from '@/src/site/nav';

export default function WaveLink({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const go = useChannelNav();
  return (
    <a
      href={href}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        go(href);
      }}
      {...rest}
    />
  );
}

/* the same for the primitives that take an onClick */
export function useWave() {
  const go = useChannelNav();
  return (href: string) => (e: MouseEvent<HTMLElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    go(href);
  };
}
