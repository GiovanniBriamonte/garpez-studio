'use client';

/*
 * CTA fluttuante (Figma 260:1181): Stato = Default / Nuovo messaggio.
 * Chat blue pill, blue circle with the pixel gamepad, LET'S TALK and a blinking
 * cursor. With unread messages the number takes the gamepad's place.
 */
import { useChat } from '@/src/site/chat-store';
import { Gamepad } from './icons';
import { openChat } from './Navbar';

export default function TalkButton({ className }: { className?: string }) {
  const { unread } = useChat();
  return (
    <button
      type="button"
      className={`talk ${className ?? ''}`}
      aria-label={unread ? `Let's talk, ${unread} new message${unread > 1 ? 's' : ''}` : "Let's talk"}
      onClick={openChat}
    >
      <span className="talk-icona" aria-hidden="true">
        {unread ? <span className="talk-num">{unread}</span> : <Gamepad className="talk-pad" />}
      </span>
      <span className="talk-label" aria-hidden="true">
        Let&rsquo;s talk<span className="talk-cursor">_</span>
      </span>
    </button>
  );
}
