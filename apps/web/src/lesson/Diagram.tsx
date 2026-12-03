import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { ContentBlock, DiagramFigure } from '../content/schema.ts';
import { useEntrance } from './use-entrance.ts';
import { messages } from '../i18n/index.ts';

const copy = messages.reader;

type DiagramBlock = Extract<ContentBlock, { type: 'diagram' }>;

// ADR-016: shapes belong to the app, words come from the course. Delays use classes because the
// public CSP forbids inline style attributes.
const delay = (index: number) => `diagram-anim diagram-delay-${Math.min(index, 9)}`;

function ToneIcon({ tone }: { tone: 'good' | 'check' | 'avoid' }) {
  return <svg className={`diagram-tone-icon diagram-tone-icon-${tone}`} viewBox="0 0 40 40" width="32" height="32" aria-hidden="true" focusable="false">
    {tone === 'good' && <><circle cx="20" cy="20" r="17" /><path d="M12 20.5l5.5 5.5L28 15" pathLength={1} className="diagram-draw" /></>}
    {tone === 'check' && <><circle cx="17" cy="17" r="11" /><path d="M25 25l10 10" pathLength={1} className="diagram-draw" /></>}
    {tone === 'avoid' && <><circle cx="20" cy="20" r="17" /><path d="M13 13l14 14M27 13L13 27" pathLength={1} className="diagram-draw" /></>}
  </svg>;
}

// A generic assistant on a phone, not a reproduction of any vendor's interface.
const markers = [[96, 48], [168, 86], [276, 84], [284, 222], [64, 394], [168, 394], [272, 394]] as const;

// Guided play: one part of the figure is spotlighted at a time, like a short silent explainer video.
// `active` is the spotlighted part, or null when the figure is at rest.
type Tour = { active: number | null };
function part(tour: Tour, index: number) {
  if (tour.active === null) return '';
  return index === tour.active ? ' is-active' : index < tour.active ? ' is-done' : ' is-next';
}

function InterfaceArt({ tour }: { tour: Tour }) {
  return <svg className="diagram-phone" viewBox="0 0 320 470" width="320" height="470" aria-hidden="true" focusable="false">
    <rect className="phone-body" x="20" y="4" width="280" height="460" rx="36" />
    <path className="phone-line" d="M44 40h24M44 48h24M44 56h24" />
    <rect className="phone-chip" x="122" y="32" width="92" height="30" rx="15" />
    <path className="phone-line" d="M240 38h-12v22h22v-10M236 54l14-14" />
    <rect className="phone-bubble" x="150" y="104" width="126" height="56" rx="16" />
    <g className="phone-text"><rect x="40" y="186" width="230" height="9" rx="4.5" /><rect x="40" y="208" width="210" height="9" rx="4.5" /><rect x="40" y="230" width="222" height="9" rx="4.5" /><rect x="40" y="252" width="150" height="9" rx="4.5" /></g>
    <rect className="phone-input" x="36" y="420" width="248" height="34" rx="17" />
    <path className="phone-line" d="M64 430v14M57 437h14" />
    <circle className="phone-send" cx="272" cy="437" r="13" />
    {markers.map(([x, y], index) => <g key={index} className={`phone-marker ${delay(index + 1)}${part(tour, index)}`}>
      <circle className="phone-marker-ring" cx={x} cy={y} r="15" /><circle cx={x} cy={y} r="15" /><text x={x} y={y + 6} textAnchor="middle">{index + 1}</text>
    </g>)}
  </svg>;
}

function Figure({ figure, tour }: { figure: DiagramFigure; tour: Tour }) {
  switch (figure.layout) {
    case 'interface': {
      const current = tour.active === null ? undefined : figure.markers[tour.active];
      return <div className="diagram-interface">
        <div className="diagram-stage">
          <InterfaceArt tour={tour} />
          {/* Visual caption during guided play only; the same words stay in the legend for assistive technology. */}
          {current && <p className="diagram-caption" aria-hidden="true" key={tour.active}>
            <span className="diagram-badge">{(tour.active ?? 0) + 1}</span><span><strong>{current.label}</strong> {current.detail}</span>
          </p>}
        </div>
        <ol className="diagram-legend">{figure.markers.map((marker, index) => <li key={index} className={`${delay(index + 1)}${part(tour, index)}`}>
          <span className="diagram-badge" aria-hidden="true">{index + 1}</span><span><strong>{marker.label}</strong> {marker.detail}</span>
        </li>)}</ol>
      </div>;
    }
    case 'cards': return <div className="diagram-cards">{figure.cards.map((card, index) => <section key={index} className={`diagram-card diagram-card-${card.tone} ${delay(index * 2)}${part(tour, index)}`}>
      <p className="diagram-card-title"><ToneIcon tone={card.tone} />{card.title}</p>
      <ul>{card.items.map(item => <li key={item}>{item}</li>)}</ul>
    </section>)}</div>;
    case 'steps': return <ol className="diagram-steps">{figure.steps.map((step, index) => <li key={index} className={`${delay(index * 2)}${part(tour, index)}`}>
      <span className="diagram-badge" aria-hidden="true">{index + 1}</span>
      <span className="diagram-step-text"><strong>{step.label}</strong>{step.detail && <span>{step.detail}</span>}</span>
      {figure.branch?.after === index && <div className={`diagram-branch ${delay(index * 2 + 1)}`}>
        <svg className="diagram-loop" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false"><path d="M20 12a8 8 0 1 1-2.3-5.6" pathLength={1} className="diagram-draw" /><path d="M20 4v4h-4" /></svg>
        <span><strong>{figure.branch.label}</strong> {figure.branch.detail}</span>
      </div>}
    </li>)}</ol>;
    case 'checklist': return <ul className="diagram-checklist">{figure.items.map((item, index) => <li key={item} className={`${delay(index + 1)}${part(tour, index)}`}>
      <svg viewBox="0 0 44 44" width="32" height="32" aria-hidden="true" focusable="false"><rect x="3" y="3" width="38" height="38" rx="10" /><path d="M12 22.5l6.5 6.5L32 15.5" pathLength={1} className="diagram-draw" /></svg>
      <span>{item}</span>
    </li>)}</ul>;
  }
}

// Reading time per spotlighted part, from the length of its words: long enough to read, short enough to stay lively.
function partTexts(figure: DiagramFigure): string[] {
  switch (figure.layout) {
    case 'interface': return figure.markers.map(marker => `${marker.label} ${marker.detail}`);
    case 'cards': return figure.cards.map(card => `${card.title} ${card.items.join(' ')}`);
    case 'steps': return figure.steps.map((step, index) => `${step.label} ${step.detail ?? ''} ${figure.branch?.after === index ? `${figure.branch.label} ${figure.branch.detail}` : ''}`);
    case 'checklist': return figure.items;
  }
}
const subscribeNever = () => () => {};
const readingTime = (text: string) => Math.min(5000, Math.max(1800, 1000 + text.length * 32));

export function Diagram({ block }: { block: DiagramBlock }) {
  const figure = useRef<HTMLElement>(null);
  const motion = useEntrance(figure, 0.15);
  // False in the prerendered HTML, true once React runs in the browser.
  const hydrated = useSyncExternalStore(subscribeNever, () => true, () => false);
  const [active, setActive] = useState<number | null>(null);
  const [played, setPlayed] = useState(false);
  const durations = useMemo(() => partTexts(block.figure).map(readingTime), [block.figure]);
  const seconds = Math.round(durations.reduce((sum, value) => sum + value, 0) / 1000);
  useEffect(() => {
    if (active === null) return;
    const timer = window.setTimeout(() => {
      if (active + 1 < durations.length) setActive(active + 1);
      else { setActive(null); setPlayed(true); }
    }, durations[active]);
    return () => window.clearTimeout(timer);
  }, [active, durations]);
  const playing = active !== null;
  return <figure ref={figure} className={`diagram diagram-layout-${block.figure.layout}`} id={`block-${block.id}`} data-motion={motion} data-tour={playing ? 'on' : undefined} aria-labelledby={`block-${block.id}-title`}>
    <div className="diagram-head">
      <p className="diagram-title" id={`block-${block.id}-title`}>{block.title}</p>
      {/* The play control needs JavaScript, so the prerendered page omits it. */}
      {hydrated && <button type="button" className="diagram-play" onClick={() => setActive(playing ? null : 0)}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">{playing ? <path d="M7 6h3v12H7zM14 6h3v12h-3z" /> : <path d="M8 5.5v13l10.5-6.5z" />}</svg>
        {playing ? copy.diagramStop : played ? copy.diagramReplay : copy.diagramPlay.replace('{seconds}', String(seconds))}
      </button>}
    </div>
    {hydrated && <div className="diagram-progress" aria-hidden="true">{durations.map((_, index) => <span key={index} className={part({ active }, index).trim()} />)}</div>}
    <Figure figure={block.figure} tour={{ active }} />
  </figure>;
}
