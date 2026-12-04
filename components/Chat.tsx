'use client';

/*
 * Let's talk · chat (Figma 332:4543, states Inizio / Conversazione / Progetto /
 * Riepilogo; mobile 277:2817). Andrea and Giovanni on the left, the visitor on
 * the right in blue. Their lines are typed one character every 20 ms after a
 * 260 ms pause, one message at a time; the choices appear when they're done.
 * "Start a project" asks one question at a time, shows the recap, sends it to
 * /api/lets-talk. The home's Pitch Deck card opens the chat on the deck request
 * (email, one line or skip, then sent as kind "deck"): we send the deck by hand.
 *
 * The panel grows out of the Let's talk button and shrinks back into it.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { useChannelNav } from '@/src/site/nav';
import { useSound } from '@/src/site/sound';
import { chat, useChat } from '@/src/site/chat-store';
import { CODES, foundCount, nextHint, trigger, turnOff, useCheats } from '@/src/site/cheats';
import { EMAIL } from '@/src/site/links';
import { Icon } from './icons';
import { Button, Pill, SmallButton, type Tint } from './ui';
import { cheatToast, toast } from './Toast';

type Who = 'andrea' | 'giovanni' | 'you';
type Msg = { id: number; who: Who; text: string };

type Step =
  | 'menu' | 'name' | 'company' | 'need' | 'budget' | 'start' | 'more' | 'email' | 'recap' | 'edit' | 'sending' | 'sent'
  | 'deckEmail' | 'deckWho' | 'deckSending' | 'deckRetry';

type DeckAsk = { email: string; about: string };

type Answers = { name: string; company: string; need: string[]; budget: string; start: string; more: string; email: string };

const NEEDS: { label: string; tint: Tint }[] = [
  { label: 'Brand identity', tint: 'arancio' },
  { label: 'Website', tint: 'viola' },
  { label: 'Motion', tint: 'magenta' },
  { label: 'UI/UX', tint: 'verde' },
  { label: 'Not sure yet', tint: 'neutro' },
];
const BUDGETS = ['< €10k', '€10–25k', '€25–50k', '€50k+', 'No idea yet'];
const STARTS = ['ASAP', 'Next month', 'In a few months', 'Just exploring'];

const MENU: { label: string; tint: Tint; key: string }[] = [
  { label: 'Start a project', tint: 'arancio', key: 'project' },
  { label: 'Enter a cheat', tint: 'magenta', key: 'cheat' },
  { label: 'Any hints?', tint: 'viola', key: 'hints' },
  { label: 'Just say hi', tint: 'verde', key: 'hi' },
  { label: 'Who are you?', tint: 'blu', key: 'who' },
];

const EMPTY: Answers = { name: '', company: '', need: [], budget: '', start: '', more: '', email: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME = { andrea: 'Andrea', giovanni: 'Gio', you: '' } as const;
const TONE = { andrea: 560, giovanni: 440 } as const;

const match = (list: string[], text: string) => list.find((o) => o.toLowerCase() === text.trim().toLowerCase());

const GROW_MS = 440;
const SHRINK_MS = 220;
/* the content leaves before the panel folds */
const FADE_MS = 90;
const GROW_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

type Box = Pick<DOMRect, 'top' | 'left' | 'width' | 'height'>;

/* the visible Let's talk button, even while chat-open hides it */
function talkOrigin(): DOMRect | null {
  const buttons = document.querySelectorAll<HTMLElement>('.talk');
  for (const el of buttons) {
    if (getComputedStyle(el).display === 'none') continue;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) return rect;
  }
  return null;
}

function pinShell(shell: HTMLElement, rect: Box, radius: string) {
  shell.classList.add('is-flying');
  shell.style.top = `${rect.top}px`;
  shell.style.left = `${rect.left}px`;
  shell.style.width = `${rect.width}px`;
  shell.style.height = `${rect.height}px`;
  shell.style.borderRadius = radius;
}

function unpinShell(shell: HTMLElement) {
  shell.classList.remove('is-flying');
  shell.style.top = '';
  shell.style.left = '';
  shell.style.width = '';
  shell.style.height = '';
  shell.style.borderRadius = '';
}

function frame(rect: Box, radius: string): Keyframe {
  return {
    top: `${rect.top}px`,
    left: `${rect.left}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    borderRadius: radius,
  };
}

/* small talk: a few things people actually type */
function smallTalk(text: string): { who: 'andrea' | 'giovanni'; text: string }[] | null {
  const t = text.toLowerCase();
  if (/\b(hi|hello|hey|ciao|hei|hallo|yo)\b/.test(t)) return [{ who: 'andrea', text: 'Hi! Want to start a project, or just looking around?' }];
  if (/how are you|how's it going|come stai/.test(t)) return [{ who: 'andrea', text: 'All good here. Busy pushing pixels. You?' }];
  if (/price|cost|how much|quanto|budget/.test(t))
    return [{ who: 'giovanni', text: "Depends on the project. Start one and we'll come back with a number." }];
  if (/\b(bot|ai|robot|gpt|human)\b/.test(t))
    return [{ who: 'andrea', text: 'Kind of. This chat is written by us, and what you send lands with two real people.' }];
  if (/where|oslo|address|located/.test(t)) return [{ who: 'giovanni', text: 'Oslo, Norway. Darres gate 12.' }];
  if (/thank|grazie|takk/.test(t)) return [{ who: 'andrea', text: 'Anytime.' }];
  if (/\b(bye|ciao ciao|see you)\b/.test(t)) return [{ who: 'andrea', text: 'Bye! The ladybug will miss you.' }];
  if (/ladybug|ladybird|coccinella/.test(t)) return [{ who: 'giovanni', text: 'She lives in the footer. Be nice to her.' }];
  return null;
}

export default function Chat() {
  const { open, inbox, deck } = useChat();
  const { found, active } = useCheats();
  const { bip, on: soundOn, toggle: toggleSound } = useSound();
  const go = useChannelNav();

  const [msgs, setMsgs] = useState<Msg[]>([]);
  /* index of the first message not yet fully shown, and how many of its characters are out */
  const [shown, setShown] = useState({ index: 0, chars: 0 });
  const [step, setStep] = useState<Step>('menu');
  const [answers, setAnswers] = useState<Answers>(EMPTY);
  const [deckAsk, setDeckAsk] = useState<DeckAsk>({ email: '', about: '' });
  /* the address a deck request already went out for, this visit */
  const deckTo = useRef('');
  const deckSeen = useRef(0);
  const [editing, setEditing] = useState(false);
  const [input, setInput] = useState('');
  const [honey, setHoney] = useState('');
  const [mobile, setMobile] = useState(false);
  const nextId = useRef(1);
  const greeted = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  /* stays mounted through the close animation */
  const [present, setPresent] = useState(false);

  const say = useCallback((...lines: { who: Who; text: string }[]) => {
    setMsgs((m) => [...m, ...lines.map((l) => ({ id: nextId.current++, ...l }))]);
  }, []);

  /* messages posted from the pages (404…), with an optional button */
  const [action, setAction] = useState<{ label: string; href: string } | null>(null);
  useEffect(() => {
    const list = chat.take();
    if (!list.length) return;
    greeted.current = true;
    say(...list.map(({ who, text }) => ({ who, text })));
    const last = list[list.length - 1];
    setAction(last.action ?? null);
    setStep('menu');
  }, [inbox, say]);

  /* the Pitch Deck card: the deck request takes the place of the greeting below (declared first, runs first) */
  useEffect(() => {
    if (!deck || deck === deckSeen.current) return;
    deckSeen.current = deck;
    greeted.current = true;
    setAction(null);
    setEditing(false);
    say({ who: 'you', text: 'Pitch deck, please' });
    if (deckTo.current) {
      say({ who: 'andrea', text: `Already asked for ${deckTo.current}. It's on our desk.` });
      setStep('menu');
      return;
    }
    say(
      { who: 'andrea', text: 'Our pitch deck? We only send it to people who are worth it.' },
      { who: 'giovanni', text: 'Leave your email. Pass the vibe check and it lands in your inbox.' },
    );
    setDeckAsk({ email: '', about: '' });
    setStep('deckEmail');
  }, [deck, say]);

  /* the conversation starts the first time the chat opens */
  useEffect(() => {
    if (!open || greeted.current) return;
    greeted.current = true;
    say(
      { who: 'giovanni', text: "Hi! I'm Gio. What brings you here?" },
      { who: 'andrea', text: "Hi! I'm Andrea. That's Gio over there." },
    );
  }, [open, say]);

  /* Andrea waves after 20 s if the chat hasn't been opened (once per visit) */
  useEffect(() => {
    let done = false;
    try {
      done = sessionStorage.getItem('garpez-waved') === '1';
    } catch {
      /* ignore */
    }
    if (done) return;
    const t = window.setTimeout(() => {
      if (chat.get().open || greeted.current) return;
      chat.ping(1);
      try {
        sessionStorage.setItem('garpez-waved', '1');
      } catch {
        /* ignore */
      }
    }, 20000);
    return () => window.clearTimeout(t);
  }, []);

  /* the line's default placeholder is shorter on phones (Figma mobile) */
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const on = () => setMobile(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  /* typing: one message at a time, 260 ms pause, 20 ms per character */
  const reduce = useRef(false);
  useEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);
  useEffect(() => {
    const m = msgs[shown.index];
    if (!m) return;
    if (m.who === 'you' || reduce.current || !open) {
      setShown({ index: shown.index + 1, chars: 0 });
      return;
    }
    if (shown.chars >= m.text.length) {
      const t = window.setTimeout(() => setShown({ index: shown.index + 1, chars: 0 }), 120);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(
      () => {
        if (shown.chars % 2 === 0) bip([TONE[m.who as 'andrea' | 'giovanni']], 0.03, 0.025);
        setShown({ index: shown.index, chars: shown.chars + 1 });
      },
      shown.chars === 0 ? 260 : 20,
    );
    return () => window.clearTimeout(t);
  }, [msgs, shown, open, bip]);

  const typing = shown.index < msgs.length;

  /* keep the last line in view, the "Done" of the services included (it appears on the first pick,
     on a new row under the pills: out of view, it looked like the step was stuck) */
  const picked = answers.need.length > 0;
  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs.length, shown, step, picked]);

  /* open / close: focus, Esc, return focus. The button stays hidden until the shell is gone. */
  useLayoutEffect(() => {
    if (open && !present) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setPresent(true);
    }
  }, [open, present]);

  useLayoutEffect(() => {
    if (!present) {
      document.documentElement.classList.remove('chat-open', 'chat-closing');
      if (!open) {
        returnFocus.current?.focus({ preventScroll: true });
        returnFocus.current = null;
      }
      return;
    }
    const shell = shellRef.current;
    const content = panelRef.current;
    const wrap = wrapRef.current;
    if (!shell || !content || !wrap) return;

    const origin = talkOrigin();
    const panel = wrap.getBoundingClientRect();
    const panelRadius = getComputedStyle(wrap).borderRadius;
    document.documentElement.classList.add('chat-open');
    document.documentElement.classList.toggle('chat-closing', !open);
    shell.style.pointerEvents = open ? '' : 'none';

    if (!origin || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      unpinShell(shell);
      if (!open) setPresent(false);
      return;
    }

    // On reversal, the previous cleanup pins the exact visible rectangle: go straight to the end.
    const interrupted = shell.classList.contains('is-flying');
    const buttonRadius = origin.height / 2 + 'px';
    const end = open ? panel : origin;
    const endRadius = open ? panelRadius : buttonRadius;
    content.style.width = panel.width + 'px';
    content.style.height = panel.height + 'px';
    const anims: Animation[] = [];
    let flight: Animation;

    if (interrupted) {
      const start = shell.getBoundingClientRect();
      const startRadius = getComputedStyle(shell).borderRadius;
      pinShell(shell, start, startRadius);
      flight = shell.animate([frame(start, startRadius), frame(end, endRadius)], {
        duration: open ? GROW_MS : SHRINK_MS,
        easing: GROW_EASE,
        fill: 'both',
      });
    } else {
      /* two axes: the pill stretches to the panel's width on the button's row, then the
         panel rises from that bar (and folds back the same way) */
      const bar: Box = { top: origin.top, height: origin.height, left: panel.left, width: panel.width };
      const start = open ? origin : panel;
      pinShell(shell, start, open ? buttonRadius : panelRadius);
      flight = shell.animate(
        open
          ? [frame(origin, buttonRadius), { ...frame(bar, buttonRadius), offset: 0.38 }, frame(panel, panelRadius)]
          : [frame(panel, panelRadius), { ...frame(bar, buttonRadius), offset: 0.55 }, frame(origin, buttonRadius)],
        {
          duration: open ? GROW_MS : SHRINK_MS,
          delay: open ? 0 : FADE_MS * 0.6,
          easing: open ? 'cubic-bezier(0.65, 0, 0.35, 1)' : 'cubic-bezier(0.5, 0, 0.75, 0)',
          fill: 'both',
        },
      );
    }

    /* the content: in a cascade as the panel lands, out all at once before it folds */
    const parts = [...content.querySelectorAll<HTMLElement>(':scope > .chat-head, :scope > .chat-linea, :scope > .chat-thread, :scope > .chat-line, :scope > .chat-nota')];
    if (open) {
      parts.forEach((el, i) =>
        anims.push(
          el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], {
            duration: 260,
            delay: (interrupted ? 0 : GROW_MS * 0.62) + i * 45,
            easing: GROW_EASE,
            fill: 'backwards',
          }),
        ),
      );
      anims.push(content.querySelector('.chat-x')!.animate([{ opacity: 0, transform: 'rotate(-90deg)' }, { opacity: 1, transform: 'none' }], {
        duration: 300,
        delay: interrupted ? 0 : GROW_MS * 0.7,
        easing: GROW_EASE,
        fill: 'backwards',
      }));
    } else {
      anims.push(content.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(6px)' }], {
        duration: FADE_MS,
        easing: 'ease-in',
        fill: 'forwards',
      }));
    }

    flight.onfinish = () => {
      if (!open) {
        // the button takes the hit, then React removes the panel (the final frame stays until then)
        const talk = [...document.querySelectorAll<HTMLElement>('.talk')].find((el) => el.getBoundingClientRect().width > 0);
        talk?.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.92, 1.06)' }, { transform: 'scale(1.03, 0.97)' }, { transform: 'scale(1)' }], {
          duration: 280,
          easing: 'ease-out',
        });
        setPresent(false);
        return;
      }
      flight.cancel();
      unpinShell(shell);
      content.style.width = '';
      content.style.height = '';
    };
    return () => {
      flight.onfinish = null;
      if (flight.playState === 'running' || flight.pending) {
        const rect = shell.getBoundingClientRect();
        const radius = getComputedStyle(shell).borderRadius;
        pinShell(shell, rect, radius);
      }
      flight.cancel();
      anims.forEach((a) => a.cancel());
    };
  }, [present, open]);

  useEffect(() => {
    return () => document.documentElement.classList.remove('chat-open', 'chat-closing');
  }, []);

  /* runs again once the panel is mounted (present), so the line really gets the cursor */
  useEffect(() => {
    if (!open || !present) return;
    inputRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') chat.close();
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>('button, a[href], input:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [open, present]);

  /* ~ / or ` open the chat with the cursor in the line */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, [contenteditable="true"]')) return;
      if (e.key === '~' || e.key === '/' || e.key === '`') {
        e.preventDefault();
        chat.open();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* ───────── the project questions ───────── */
  const ask = useCallback(
    (s: Step, a: Answers = answers) => {
      setStep(s);
      if (s === 'name') say({ who: 'andrea', text: "First things first: what's your name?" });
      if (s === 'company') say({ who: 'andrea', text: `Nice to meet you, ${a.name}. Where are you from? Company, project, or skip.` });
      if (s === 'need') say({ who: 'giovanni', text: 'What do you need? Pick as many as you like.' });
      if (s === 'budget') say({ who: 'giovanni', text: 'Budget around?' });
      if (s === 'start') say({ who: 'andrea', text: 'When would you like to start?' });
      if (s === 'more') say({ who: 'andrea', text: 'Anything else? Links, deadlines, ideas. Or skip.' });
      if (s === 'email') say({ who: 'giovanni', text: `Last one: where do we write back, ${a.name}?` });
      if (s === 'recap') say({ who: 'andrea', text: 'Here is what lands in our inbox. All good?' });
      if (s === 'edit') say({ who: 'andrea', text: 'What do you want to change?' });
    },
    [answers, say],
  );

  /* after an answer: next question, or back to the recap when editing */
  const advance = (from: Step, a: Answers) => {
    setAnswers(a);
    if (editing) {
      setEditing(false);
      ask('recap', a);
      return;
    }
    const order: Step[] = ['name', 'company', 'need', 'budget', 'start', 'more', 'email', 'recap'];
    ask(order[order.indexOf(from) + 1], a);
  };

  const send = async () => {
    setStep('sending');
    say({ who: 'you', text: 'Send it' });
    try {
      const res = await fetch('/api/lets-talk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...answers, cheats: foundCount(), website: honey }),
      });
      if (!res.ok) throw new Error(String(res.status));
      bip([523, 659, 784], 0.09, 0.08);
      toast('sent', 'Message sent', { description: 'We answer within two days.' });
      say({ who: 'andrea', text: `Got it, ${answers.name}! It's in our inbox. Expect a reply within two days.` });
      setStep('sent');
    } catch {
      say({ who: 'andrea', text: `Something broke on our side. Write to ${EMAIL} and we'll blame the ladybug.` });
      setStep('recap');
    }
  };

  /* ───────── the pitch deck request ───────── */
  const sendDeck = async (a: DeckAsk) => {
    setDeckAsk(a);
    setStep('deckSending');
    try {
      const res = await fetch('/api/lets-talk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'deck', email: a.email, about: a.about, cheats: foundCount(), website: honey }),
      });
      if (!res.ok) throw new Error(String(res.status));
      bip([523, 659, 784], 0.09, 0.08);
      toast('sent', 'Request sent', { description: 'Pass the vibe check and the deck is yours.' });
      say({ who: 'giovanni', text: "Request in. We'll have a look and write to you within two days." });
      deckTo.current = a.email;
      setStep('sent');
    } catch {
      say({ who: 'andrea', text: `Something broke on our side. Write to ${EMAIL} and we'll blame the ladybug.` });
      setStep('deckRetry');
    }
  };

  /* ───────── menu ───────── */
  const choose = (key: string, label: string) => {
    setAction(null);
    say({ who: 'you', text: label });
    if (key === 'project') {
      say({ who: 'giovanni', text: "Nice. A few quick questions and we're done." });
      setAnswers(EMPTY);
      ask('name', EMPTY);
    }
    if (key === 'cheat') say({ who: 'andrea', text: `Type it in the line below. You have ${foundCount()} of ${CODES.length}.` });
    if (key === 'hints') say({ who: 'giovanni', text: nextHint() });
    if (key === 'hi') say({ who: 'andrea', text: 'Hi! Say anything below, or start a project when you feel like it.' });
    if (key === 'who')
      say(
        { who: 'giovanni', text: 'Two people making brands, websites and motion in Oslo.' },
        { who: 'andrea', text: 'I keep the projects on schedule. He pushes the pixels.' },
      );
  };

  /* ───────── the line at the bottom ───────── */
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    /* the arrow with an empty line confirms the services already picked */
    if (!text && step === 'need' && answers.need.length) {
      say({ who: 'you', text: answers.need.join(', ') });
      return advance('need', answers);
    }
    if (!text) return;
    setInput('');
    say({ who: 'you', text });

    /* cheats and commands work at any step */
    const lower = text.toLowerCase();
    const hit = trigger(text);
    if (hit) {
      bip(hit.on ? [523, 659, 784, 1047] : [784, 523], 0.07, 0.07);
      cheatToast(hit);
      if (!hit.on) say({ who: 'andrea', text: `Cheat off · ${hit.code}` });
      else if (hit.all) say({ who: 'andrea', text: `${hit.code} unlocked. That's all 5! There's a secret channel on the TV now.` });
      else say({ who: 'andrea', text: `${hit.code} unlocked. ${foundCount()}/${CODES.length}.` });
      return;
    }
    if (lower === 'mute') {
      toggleSound();
      say({ who: 'andrea', text: soundOn ? 'Sound off.' : 'Sound on.' });
      return;
    }
    if (lower === 'off') {
      turnOff();
      say({ who: 'andrea', text: 'All effects off.' });
      return;
    }
    if (lower === 'help') {
      say({ who: 'giovanni', text: 'Try: off, tv, work, info, store. Or a cheat, if you know one.' });
      return;
    }
    if (['tv', 'work', 'info', 'store'].includes(lower)) {
      chat.close();
      go(`/${lower}`);
      return;
    }
    if (lower === 'gyo') {
      say({ who: 'giovanni', text: "That’s me. Call me Gio." });
      return;
    }
    if (lower === 'andrea') {
      say({ who: 'andrea', text: 'Present! Need something?' });
      return;
    }

    if (step === 'name') {
      if (text.length < 2 || text.length > 59) return void say({ who: 'andrea', text: "That doesn't look like a name. Try again?" });
      return advance('name', { ...answers, name: text });
    }
    if (step === 'company') return advance('company', { ...answers, company: /^skip$/i.test(text) ? '' : text });
    if (step === 'more') return advance('more', { ...answers, more: /^skip$/i.test(text) ? '' : text });
    if (step === 'need') {
      const n = match(NEEDS.map((x) => x.label), text);
      if (!n) return void say({ who: 'giovanni', text: 'Pick from the list, or "Not sure yet".' });
      return setAnswers({ ...answers, need: answers.need.includes(n) ? answers.need : [...answers.need, n] });
    }
    if (step === 'budget' || step === 'start') {
      const v = match(step === 'budget' ? BUDGETS : STARTS, text);
      if (!v) return void say({ who: 'andrea', text: 'Pick one of these.' });
      return advance(step, { ...answers, [step]: v });
    }
    if (step === 'email') {
      if (!EMAIL_RE.test(text)) return void say({ who: 'giovanni', text: 'That email looks off. Check it?' });
      return advance('email', { ...answers, email: text });
    }
    if (step === 'recap') {
      if (/^(yes|send|ok|sure|yep)/i.test(text)) return void send();
      return ask('edit');
    }
    if (step === 'deckEmail') {
      if (!EMAIL_RE.test(text)) return void say({ who: 'giovanni', text: 'That email looks off. Check it?' });
      setDeckAsk({ ...deckAsk, email: text });
      setStep('deckWho');
      return void say({ who: 'andrea', text: 'Now one line about you, for the vibe check. Or skip.' });
    }
    if (step === 'deckWho') return void sendDeck({ ...deckAsk, about: /^skip$/i.test(text) ? '' : text });
    const reply = smallTalk(text);
    if (reply) return void say(...reply);
    say({ who: 'andrea', text: 'Not sure I got that. Try one of these.' });
    setStep('menu');
  };

  const placeholder =
    step === 'need' || step === 'budget' || step === 'start'
      ? 'Pick one, or type it'
      : step === 'recap' || step === 'edit'
        ? 'Anything to change?'
        : step === 'deckEmail'
          ? 'Your email'
          : step === 'name' || step === 'company' || step === 'more' || step === 'email' || step === 'deckWho'
            ? 'Type your answer'
            : mobile
              ? 'Say hi, or a cheat'
              : 'Type a cheat, or just say hi';

  /* ───────── what sits under the last message ───────── */
  let widget: ReactNode = null;
  if (!typing) {
    if (action && step === 'menu')
      widget = (
        <div className="chat-scelte">
          <Button
            size="sm"
            color="blu"
            onClick={() => {
              setAction(null);
              chat.close();
              go(action.href);
            }}
          >
            {action.label}
          </Button>
        </div>
      );
    else if (step === 'menu' || step === 'sent')
      widget = (
        <div className="chat-scelte">
          {MENU.map((m) => (
            <SmallButton key={m.key} tint={m.tint} onClick={() => choose(m.key, m.label)}>
              {m.label}
            </SmallButton>
          ))}
        </div>
      );
    if (step === 'company' || step === 'more')
      widget = (
        <div className="chat-scelte">
          <SmallButton after={null} onClick={() => (say({ who: 'you', text: 'Skip' }), advance(step, { ...answers, [step]: '' }))}>
            Skip
          </SmallButton>
        </div>
      );
    if (step === 'need')
      widget = (
        <div className="chat-scelte">
          {NEEDS.map((n) => {
            const on = answers.need.includes(n.label);
            return (
              <Pill
                key={n.label}
                tint={n.tint}
                active={on}
                onClick={() =>
                  setAnswers({ ...answers, need: on ? answers.need.filter((x) => x !== n.label) : [...answers.need, n.label] })
                }
              >
                {n.label}
              </Pill>
            );
          })}
          {answers.need.length ? (
            <SmallButton tint="giallo" onClick={() => (say({ who: 'you', text: answers.need.join(', ') }), advance('need', answers))}>
              Done
            </SmallButton>
          ) : null}
        </div>
      );
    if (step === 'deckWho' || step === 'deckRetry')
      widget = (
        <div className="chat-scelte">
          {step === 'deckWho' ? (
            <SmallButton after={null} onClick={() => (say({ who: 'you', text: 'Skip' }), sendDeck({ ...deckAsk, about: '' }))}>
              Skip
            </SmallButton>
          ) : (
            <SmallButton tint="giallo" onClick={() => (say({ who: 'you', text: 'Try again' }), sendDeck(deckAsk))}>
              Try again
            </SmallButton>
          )}
        </div>
      );
    if (step === 'budget' || step === 'start')
      widget = (
        <div className="chat-scelte">
          {(step === 'budget' ? BUDGETS : STARTS).map((v) => (
            <Pill key={v} active={answers[step] === v} onClick={() => (say({ who: 'you', text: v }), advance(step, { ...answers, [step]: v }))}>
              {v}
            </Pill>
          ))}
        </div>
      );
    if (step === 'recap' || step === 'sending')
      widget = (
        <div className="chat-rientro">
          <div className="chat-recap">
            {(
              [
                ['Name', answers.name],
                ['Company', answers.company || '—'],
                ['Need', answers.need.join(', ')],
                ['Budget', answers.budget],
                ['Start', answers.start],
                ['More', answers.more || '—'],
                ['Email', answers.email],
              ] as const
            ).map(([k, v]) => (
              <div className="chat-recap-riga" key={k}>
                <span className="chat-recap-k">{k}</span>
                <span className="chat-recap-v">{v}</span>
              </div>
            ))}
            <div className="chat-recap-azioni">
              <Button shape="quadrata" size="sm" onClick={send} disabled={step === 'sending'}>
                {step === 'sending' ? 'Sending…' : 'Send it'}
              </Button>
              <SmallButton after={null} onClick={() => (say({ who: 'you', text: 'Edit' }), ask('edit'))}>
                Edit
              </SmallButton>
            </div>
          </div>
        </div>
      );
    if (step === 'edit')
      widget = (
        <div className="chat-scelte">
          {(
            [
              ['name', 'Name'],
              ['company', 'Company'],
              ['need', 'Need'],
              ['budget', 'Budget'],
              ['start', 'Start'],
              ['more', 'More'],
              ['email', 'Email'],
            ] as const
          ).map(([s, label]) => (
            <Pill key={s} onClick={() => (say({ who: 'you', text: label }), setEditing(true), ask(s))}>
              {label}
            </Pill>
          ))}
        </div>
      );
  }

  if (!present) return null;

  return (
    <div className="chat-wrap" ref={wrapRef} role="dialog" aria-modal="true" aria-label="Let's talk">
      <div className="chat-shell" ref={shellRef}>
      <div className="chat" ref={panelRef}>
        <button type="button" className="chat-x" onClick={() => chat.close()} aria-label="Close">
          <Icon name="chiudi" />
        </button>
        <header className="chat-head">
          <h2 className="chat-title">Let&rsquo;s talk</h2>
          <div className="chat-head-azioni">
            {active.map((c) => (
              <Pill key={c} tint="neutro" onClick={() => turnOff(c)} aria-label={`Turn ${c} off`}>
                {c} ✕
              </Pill>
            ))}
            <Pill className="chat-cheats" tint="blu">{`Cheats ${found.length}/${CODES.length}`}</Pill>
          </div>
        </header>
        <hr className="chat-linea" />

        <div className="chat-thread" ref={threadRef} aria-live="polite">
          <div className="chat-thread-inner">
            {msgs.slice(0, shown.index + 1).map((m, i) => {
              const text = i < shown.index ? m.text : m.text.slice(0, shown.chars);
              if (i === shown.index && !text) return null;
              if (m.who === 'you')
                return (
                  <div className="chat-msg chat-msg--you" key={m.id}>
                    <p className="chat-fumetto">{m.text}</p>
                  </div>
                );
              return (
                <div className="chat-msg" key={m.id}>
                  <span className={`chat-avatar chat-avatar--${m.who}`} aria-hidden="true">
                    <img src={`/chat/${m.who}.png`} alt="" />
                  </span>
                  <div className="chat-testo">
                    <span className="chat-nome">{NAME[m.who]}</span>
                    <p className="chat-riga">{text}</p>
                  </div>
                </div>
              );
            })}
            {widget}
          </div>
        </div>

        <form className="chat-line" onSubmit={submit}>
          <span className="chat-prompt" aria-hidden="true">
            &gt;/
          </span>
          <input
            ref={inputRef}
            className="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={placeholder}
            aria-label="Write a message or a cheat"
            autoComplete="off"
            spellCheck={false}
            maxLength={step === 'more' ? 600 : step === 'deckWho' ? 300 : 200}
          />
          {/* honeypot: hidden from people, bots fill it */}
          <input className="chat-honey" tabIndex={-1} value={honey} onChange={(e) => setHoney(e.target.value)} aria-hidden="true" autoComplete="off" />
          <SmallButton className="chat-send" tint="blu" filled type="submit" aria-label="Send" />
        </form>
        <p className="chat-nota">
          Or just write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </p>
      </div>
      </div>
    </div>
  );
}
