import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ContentBlock, DemoStep } from '../content/schema.ts';
import { messages } from '../i18n/index.ts';
import { FileThumb, LetterHead, PhoneAnswerTools, PhoneAppBar, PhoneKeyboard, PhoneStatusBar } from './Phone';
import { useHydrated } from './use-hydrated.ts';

type DemoBlock = Extract<ContentBlock, { type: 'demo' }>;
type Mark = NonNullable<Extract<DemoStep, { kind: 'assistant' }>['marks']>[number];
const copy = messages.reader;

// ADR-016: a demo is a scripted conversation that plays like a short silent film. At rest it stays folded,
// so the reader discovers it by choice: "watch" plays it, "show" unfolds the complete transcript. The fold is
// a native <details>, so the transcript stays reachable without JavaScript.

type Phase = 'attach' | 'type' | 'think' | 'stream' | 'enter' | 'mark' | 'hold';
type Frame = { step: number; phase: Phase; n: number; delay: number };

const reading = (characters: number, base: number, max: number) => Math.min(max, base + characters * 32);
const words = (text: string) => text.split(/(\s+)/u);

// The whole film as a list of frames: each frame says what is visible and how long it stays.
export function demoFrames(steps: DemoStep[], reduced: boolean): Frame[] {
  const frames: Frame[] = [];
  const add = (step: number, phase: Phase, n: number, delay: number) => frames.push({ step, phase, n, delay });
  const marks = (step: number, list: Mark[] | undefined) => list?.forEach((mark, index) => add(step, 'mark', index + 1, reading(mark.note.length, 1400, 4500)));
  steps.forEach((step, index) => {
    switch (step.kind) {
      case 'source': add(index, 'enter', 0, reading(step.text.length / 2, 1200, 4000)); break;
      case 'note': add(index, 'enter', 0, reading(step.text.length, 1600, 6000)); break;
      case 'new-chat': add(index, 'enter', 0, 1300); break;
      case 'user': {
        if (step.attachments) add(index, 'attach', 0, 800);
        if (!reduced) {
          const chunk = Math.max(2, Math.ceil(step.text.length / 45));
          for (let typed = chunk; typed < step.text.length; typed += chunk) add(index, 'type', typed, 35);
        }
        add(index, 'type', step.text.length, 450);
        add(index, 'enter', 0, 500);
        marks(index, step.marks);
        add(index, 'hold', 0, 700);
        break;
      }
      case 'assistant': {
        add(index, 'think', 0, reduced ? 400 : 1000);
        if (!reduced) {
          const total = words(step.text).length;
          const chunk = Math.max(2, Math.ceil(total / 35));
          for (let shown = chunk; shown < total; shown += chunk) add(index, 'stream', shown, 55);
        }
        add(index, 'enter', 0, 500);
        marks(index, step.marks);
        add(index, 'hold', 0, 900);
        break;
      }
    }
  });
  return frames;
}

// Splits a message into plain runs and marked quotes; `shown` marks are highlighted, `active` pulses.
function Marked({ text, marks = [], shown, active }: { text: string; marks?: Mark[]; shown: number; active: number }) {
  const spans = marks.map((mark, index) => ({ index, start: text.indexOf(mark.quote), mark }))
    .filter(span => span.start >= 0).sort((a, b) => a.start - b.start);
  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const span of spans) {
    if (span.start < cursor) continue;
    parts.push(text.slice(cursor, span.start));
    const end = span.start + span.mark.quote.length;
    const quote = text.slice(span.start, end);
    parts.push(span.index < shown
      ? <mark key={span.index} className={`demo-mark demo-mark-${span.mark.tone}${span.index === active ? ' is-active' : ''}`} data-n={span.index + 1}>{quote}</mark>
      : <Fragment key={span.index}>{quote}</Fragment>);
    cursor = end;
  }
  parts.push(text.slice(cursor));
  return <>{parts}</>;
}

function Notes({ marks = [], shown, active }: { marks?: Mark[]; shown: number; active: number }) {
  if (!shown) return null;
  return <ol className="demo-notes">{marks.slice(0, shown).map((mark, index) => <li key={index} className={`demo-note demo-note-${mark.tone}${index === active ? ' is-active' : ''}`}>
    <span className="demo-note-n" aria-hidden="true">{index + 1}</span><span>{mark.note}</span>
  </li>)}</ol>;
}

function highlightSource(text: string, quotes: { quote: string; tone: string; active: boolean }[]) {
  const spans = quotes.map(item => ({ ...item, start: text.indexOf(item.quote) })).filter(item => item.start >= 0).sort((a, b) => a.start - b.start);
  const parts: ReactNode[] = [];
  let cursor = 0;
  spans.forEach((span, index) => {
    if (span.start < cursor) return;
    parts.push(text.slice(cursor, span.start));
    parts.push(<mark key={index} className={`demo-mark demo-mark-${span.tone}${span.active ? ' is-active' : ''}`}>{span.quote}</mark>);
    cursor = span.start + span.quote.length;
  });
  parts.push(text.slice(cursor));
  return parts;
}

// The phone keeps one fixed height whether the transcript is shown, playing or finished (JUV-123, owner
// request of 2026-12-11): longer conversations scroll inside its screen, never by growing the page.
// `autoplay` (home page only, JUV-120): the transcript is shown open, the film starts once when the demo
// comes into view, and never with reduced motion.
export function Demo({ block, autoplay = false }: { block: DemoBlock; autoplay?: boolean }) {
  const hydrated = useHydrated();
  const figure = useRef<HTMLElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const transcript = useRef<HTMLDetailsElement>(null);
  const touched = useRef(false);
  const [reduced, setReduced] = useState(false);
  const [index, setIndex] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [played, setPlayed] = useState(false);
  // True while the screen shows its last line; scrolling up to reread stops the automatic follow.
  // The ref answers at once; the state, set from scroll events, shows "Voir la suite".
  const [following, setFollowing] = useState(true);
  const follow = useRef(true);
  const autoTop = useRef(0);
  const frames = useMemo(() => demoFrames(block.steps, reduced), [block.steps, reduced]);
  const seconds = useMemo(() => Math.round(demoFrames(block.steps, false).reduce((sum, frame) => sum + frame.delay, 0) / 1000), [block.steps]);
  const playLabel = copy.demoPlay.replace('{seconds}', String(seconds));
  // On the home page the film starts by itself, not under a pointer, and a wider button would wrap the row on phones.
  const labels = autoplay ? [] : [playLabel, copy.demoReplay, copy.demoPause, copy.demoResume];
  const frame = index === null ? null : frames[index];

  useEffect(() => {
    if (index === null || paused) return;
    const timer = window.setTimeout(() => {
      if (index + 1 < frames.length) setIndex(index + 1);
      else { setIndex(null); setPlayed(true); }
    }, frames[index].delay);
    return () => window.clearTimeout(timer);
  }, [index, paused, frames]);
  // Follow the conversation inside the demo's own screen, unless the reader scrolled up; the page never scrolls.
  // A position above the last automatic scroll, away from the end, means the reader moved, even before
  // their scroll event arrives; a cleared chat only shortens the text and keeps the screen at its end.
  useEffect(() => {
    const element = screen.current;
    if (!frame || !element) return;
    const fromEnd = element.scrollHeight - element.scrollTop - element.clientHeight;
    if (element.scrollTop < autoTop.current - 2 && fromEnd > 24) follow.current = false;
    if (!follow.current) return;
    element.scrollTop = element.scrollHeight;
    autoTop.current = element.scrollTop;
  }, [frame]);
  // A film nobody can see waits: it pauses when the demo leaves the screen or the tab is hidden.
  const running = index !== null && !paused;
  useEffect(() => {
    const target = figure.current;
    if (!running || !target) return;
    const hide = () => { if (document.hidden) setPaused(true); };
    document.addEventListener('visibilitychange', hide);
    const observer = typeof IntersectionObserver === 'undefined' ? undefined
      : new IntersectionObserver(entries => { if (entries.every(entry => !entry.isIntersecting)) setPaused(true); });
    observer?.observe(target);
    return () => { document.removeEventListener('visibilitychange', hide); observer?.disconnect(); };
  }, [running]);
  useEffect(() => {
    const target = figure.current;
    if (!autoplay || !target || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      if (touched.current) return;
      follow.current = true; autoTop.current = 0;
      setReduced(false); setPaused(false); setFollowing(true); setIndex(0);
    }, { threshold: 0.4 });
    observer.observe(target);
    return () => observer.disconnect();
  }, [autoplay]);

  function play() {
    touched.current = true;
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    setPaused(false);
    follow.current = true; autoTop.current = 0;
    setFollowing(true);
    setIndex(0);
    if (transcript.current) transcript.current.open = true;
    figure.current?.scrollIntoView({ block: 'nearest' });
  }
  function onScroll(element: HTMLDivElement) {
    const atEnd = element.scrollHeight - element.scrollTop - element.clientHeight < 24;
    follow.current = atEnd;
    if (atEnd !== following) setFollowing(atEnd);
  }
  function jump() {
    follow.current = true;
    setFollowing(true);
    if (!screen.current) return;
    screen.current.scrollTop = screen.current.scrollHeight;
    autoTop.current = screen.current.scrollTop;
  }
  function stop() {
    touched.current = true;
    setIndex(null); setPaused(false); setPlayed(true);
    if (transcript.current) transcript.current.open = true;
  }

  // What each step shows at this frame. `null` frame means the complete transcript.
  // While playing, a new chat clears the earlier messages from the screen, as in the real tools.
  const lastReset = frame ? block.steps.reduce((last, step, i) => step.kind === 'new-chat' && i <= frame.step ? i : last, -1) : -1;
  const state = (i: number) => {
    if (!frame || i < frame.step) return { visible: true, complete: true, phase: 'hold' as Phase, n: 0 };
    if (i > frame.step) return { visible: false, complete: false, phase: 'hold' as Phase, n: 0 };
    return { visible: true, complete: frame.phase === 'hold', phase: frame.phase, n: frame.n };
  };
  const marksShown = (i: number, total: number) => {
    const current = state(i);
    if (!current.visible) return 0;
    if (current.complete) return total;
    return current.phase === 'mark' ? current.n : 0;
  };
  const activeMark = (i: number) => frame && frame.step === i && frame.phase === 'mark' ? frame.n - 1 : -1;

  const sources = block.steps.map((step, i) => ({ step, i })).filter(({ step, i }) => step.kind === 'source' && state(i).visible);
  const sourceQuotes = block.steps.flatMap((step, i) => step.kind === 'user' || step.kind === 'assistant'
    ? (step.marks ?? []).slice(0, marksShown(i, step.marks?.length ?? 0)).flatMap((mark, m) => mark.sourceQuote ? [{ quote: mark.sourceQuote, tone: mark.tone, active: activeMark(i) === m }] : [])
    : []);

  const typing = frame && block.steps[frame.step].kind === 'user' && (frame.phase === 'attach' || frame.phase === 'type') ? block.steps[frame.step] as Extract<DemoStep, { kind: 'user' }> : null;

  // A source in a demo that attaches a file is that document: it looks like a letter instead of notes.
  const withFiles = block.steps.some(step => step.kind === 'user' && step.attachments?.length);
  // The keyboard is up while a request is being typed. Without movement the text appears at once, so it stays down.
  const keyboard = Boolean(typing && !reduced);
  // The second assistant is another app: the bar at the top of the screen says so once it answers.
  const lastShown = block.steps.filter((step, i) => state(i).visible && step.kind === 'assistant').at(-1);
  const second = lastShown?.kind === 'assistant' && Boolean(lastShown.second);
  const body = <div className="demo-body">
    {sources.length > 0 && <div className="demo-sources">{sources.map(({ step, i }) => step.kind === 'source' && <div key={i} className={`demo-source${withFiles ? ' demo-source-letter' : ''}`}>
      {withFiles && <LetterHead />}<p className="demo-source-label">{step.label}</p><p className="demo-text">{highlightSource(step.text, sourceQuotes)}</p>
    </div>)}</div>}
    <div className="demo-phone" data-keyboard={keyboard || undefined}>
      <PhoneStatusBar /><PhoneAppBar second={second} />
      <div className="demo-viewport">
      {/* The screen scrolls inside a fixed height, so keyboard users can focus it to scroll. */}
      <div ref={screen} className="demo-screen" aria-busy={frame ? true : undefined} tabIndex={0} role="region"
        aria-labelledby={`block-${block.id}-title`} onScroll={event => onScroll(event.currentTarget)}>
        <ol className="demo-chat">{block.steps.map((step, i) => {
          const current = state(i);
          if (!current.visible || step.kind === 'source') return null;
          if (frame && step.kind !== 'new-chat' && i < lastReset) return null;
          if (step.kind === 'new-chat') return <li key={i} className="demo-new-chat"><span>{copy.demoNewChat}</span></li>;
          if (step.kind === 'note') return <li key={i} className="demo-callout"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9.5" /><path d="M12 11v6M12 7.5v.5" /></svg><span>{step.text}</span></li>;
          if (step.kind === 'user') {
            if (!current.complete && (current.phase === 'attach' || current.phase === 'type')) return null;
            const shown = marksShown(i, step.marks?.length ?? 0);
            return <li key={i} className={`demo-message demo-user${step.draft ? ' demo-draft' : ''}`}>
              <p className={step.draft ? 'demo-speaker' : 'visually-hidden'}>{step.draft ? copy.demoDraft : copy.demoYou}</p>
              {step.attachments && <ul className="demo-attachments">{step.attachments.map(name => <li key={name} className="demo-file"><FileThumb name={name} />{name}</li>)}</ul>}
              <p className="demo-bubble demo-text"><Marked text={step.text} marks={step.marks} shown={shown} active={activeMark(i)} /></p>
              <Notes marks={step.marks} shown={shown} active={activeMark(i)} />
            </li>;
          }
          const shown = marksShown(i, step.marks?.length ?? 0);
          // Real assistants show an e-mail as a card of its own.
          const mail = step.text.startsWith('Objet');
          return <li key={i} className={`demo-message demo-assistant${step.second ? ' demo-second' : ''}`}>
            <p className="demo-speaker"><svg className="demo-avatar" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="12" /><path d="M12 5.5l1.6 4.9 4.9 1.6-4.9 1.6L12 18.5l-1.6-4.9L5.5 12l4.9-1.6z" /></svg>{step.second ? copy.demoSecond : copy.demoAssistant}</p>
            {!current.complete && current.phase === 'think'
              ? <p className="demo-bubble demo-thinking"><span className="visually-hidden">{copy.demoThinking}</span><span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" /></p>
              : <p className={`demo-bubble demo-text${mail ? ' demo-mail' : ''}`} data-label={mail ? copy.phoneMail : undefined}>{!current.complete && current.phase === 'stream' ? words(step.text).slice(0, current.n).join('') : <Marked text={step.text} marks={step.marks} shown={shown} active={activeMark(i)} />}</p>}
            {(current.complete || current.phase === 'enter' || current.phase === 'mark') && <PhoneAnswerTools />}
            <Notes marks={step.marks} shown={shown} active={activeMark(i)} />
          </li>;
        })}</ol>
      </div>
      {frame && !following && <button type="button" className="demo-jump" onClick={jump}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M12 5v14M6 13l6 6 6-6" /></svg>{copy.demoJump}</button>}
      </div>
      {/* The dock slides over the screen with the keyboard; the phone and the conversation keep their size. */}
      <div className="demo-dock" aria-hidden="true">
        <div className="demo-composer">
          {typing?.attachments && <span className="demo-attachments">{typing.attachments.map(name => <span key={name} className="demo-file"><FileThumb name={name} />{name}</span>)}</span>}
          <span className={`demo-input${typing && frame?.phase === 'type' ? ' is-typing' : ''}`}><span className="demo-typed">{typing && frame?.phase === 'type' ? typing.text.slice(0, frame.n) : copy.demoComposer}</span></span>
          <span className="demo-composer-tools">
            <svg viewBox="0 0 24 24" width="22" height="22" focusable="false"><path d="M12 5v14M5 12h14" /></svg>
            <svg viewBox="0 0 24 24" width="22" height="22" focusable="false"><path d="M12 4a2.5 2.5 0 0 0-2.5 2.5v5a2.5 2.5 0 0 0 5 0v-5A2.5 2.5 0 0 0 12 4zM6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3" /></svg>
            <span className="demo-send" />
          </span>
        </div>
        <PhoneKeyboard />
      </div>
    </div>
  </div>;

  return <figure ref={figure} className="demo" id={`block-${block.id}`} data-playing={frame ? 'on' : undefined} data-autoplay={autoplay || undefined} aria-labelledby={`block-${block.id}-title`}>
    <p className="demo-title" id={`block-${block.id}-title`}><span className="demo-eyebrow">{copy.demoEyebrow}</span>{block.title}</p>
    <div className="demo-actions">
      {/* With autoplay the controls row is reserved before hydration, so the buttons appear without a shift. */}
      {(hydrated || autoplay) && <div className="demo-controls">{hydrated && <>
        {frame
          ? <button type="button" className="demo-button" onClick={() => setPaused(!paused)}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">{paused ? <path d="M8 5.5v13l10.5-6.5z" /> : <path d="M7 6h3v12H7zM14 6h3v12h-3z" />}</svg>
            <StableLabel current={paused ? copy.demoResume : copy.demoPause} all={labels} /></button>
          : <button type="button" className="demo-button demo-button-play" onClick={play}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M8 5.5v13l10.5-6.5z" /></svg>
            <StableLabel current={played ? copy.demoReplay : playLabel} all={labels} /></button>}
        {frame && <button type="button" className="link-button" onClick={stop}>{copy.demoShowAll}</button>}
      </>}</div>}
      {/* Closing the transcript during the film stops it, so "Masquer la démo" always hides the phone. */}
      {autoplay ? body : <details ref={transcript} className="demo-transcript"
        onToggle={event => { if (!event.currentTarget.open && index !== null) { setIndex(null); setPaused(false); } }}>
        <summary className="demo-button demo-button-read">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M5 7h14M5 12h14M5 17h9" /></svg>
          <span className="more-closed">{copy.demoShow}</span><span className="more-opened">{copy.demoHide}</span>
        </summary>
        {body}
      </details>}
    </div>
  </figure>;
}

// JUV-126: the play button keeps the width of its longest label. "Lancer la démo (21 s)" turning into "Pause"
// shrank it, so the pointer that had just clicked it was left outside the button.
function StableLabel({ current, all }: { current: string; all: string[] }) {
  return <span className="stable-label"><span>{current}</span>
    {all.filter(label => label !== current).map(label => <span key={label} className="stable-label-spare" aria-hidden="true">{label}</span>)}</span>;
}
