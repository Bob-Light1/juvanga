import { useRef } from 'react';
import type { ContentBlock, DiagramFigure } from '../content/schema.ts';
import { messages } from '../i18n/index.ts';
import { useEntrance } from './use-entrance.ts';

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

// A generic assistant on a phone, not a reproduction of any vendor's interface. JUV-143: the status bar, message box and
// icons of a real phone replace the grey shapes; the seven markers keep their meaning.
const markers = [[90, 61], [224, 61], [284, 94], [284, 236], [88, 421], [222, 375], [264, 384]] as const;

function InterfaceArt() {
  return <svg className="diagram-phone" viewBox="0 0 320 470" width="320" height="470" aria-hidden="true" focusable="false">
    <rect className="phone-body" x="20" y="4" width="280" height="462" rx="38" />
    <circle className="phone-lens" cx="160" cy="22" r="5.5" />
    <g className="phone-small"><text x="46" y="27">{copy.phoneTime}</text><text x="238" y="27">{copy.phoneNetwork}</text></g>
    <rect className="phone-line" x="259" y="18" width="19" height="10" rx="3" /><path className="phone-solid" d="M261.5 20.5h10v5h-10z" />
    <path className="phone-line" d="M46 58h20M46 66h13" />
    <text className="phone-name" x="160" y="67" textAnchor="middle">{copy.phoneApp}</text>
    <path className="phone-line" d="M268 53h-8a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-8M264 64l1-4 9-9 3 3-9 9z" />
    <path className="phone-rule" d="M24 82h272" />
    <rect className="phone-bubble" x="118" y="116" width="152" height="46" rx="18" />
    <g className="phone-text"><rect x="134" y="129" width="118" height="7" rx="3.5" /><rect x="134" y="143" width="82" height="7" rx="3.5" /></g>
    <circle className="phone-send" cx="52" cy="190" r="10" />
    <g className="phone-text"><rect x="42" y="212" width="218" height="8" rx="4" /><rect x="42" y="230" width="204" height="8" rx="4" /><rect x="42" y="248" width="222" height="8" rx="4" /><rect x="42" y="266" width="140" height="8" rx="4" /></g>
    <path className="phone-line phone-faint" d="M46 292h9v10h-9zM43 299v-10h9M74 293v9h3v-9zM77 293l3-6c2 0 2 2 1 4h5l-2 11h-7M104 296v-7h3v7zM107 296l3 6c2 0 2-2 1-4h5l-2-9h-7" />
    <rect className="phone-input" x="34" y="352" width="252" height="86" rx="24" /><text className="phone-hint" x="52" y="380">{copy.demoComposer}</text>
    <path className="phone-line" d="M58 414v14M51 421h14M226 411a4 4 0 0 0-4 4v5a4 4 0 0 0 8 0v-5a4 4 0 0 0-4-4zM217 420a9 9 0 0 0 18 0M226 429v4" />
    <circle className="phone-send" cx="262" cy="420" r="13" /><path className="phone-arrow" d="M262 426v-12M257 419l5-5 5 5" />
    <path className="phone-home" d="M124 455h72" />
    {markers.map(([x, y], index) => <g key={index} className={`phone-marker ${delay(index + 1)}`}>
      <circle cx={x} cy={y} r="15" /><text x={x} y={y + 6} textAnchor="middle">{index + 1}</text>
    </g>)}
  </svg>;
}

function Figure({ figure }: { figure: DiagramFigure }) {
  switch (figure.layout) {
    case 'interface': return <div className="diagram-interface">
      <InterfaceArt />
      <ol className="diagram-legend">{figure.markers.map((marker, index) => <li key={index} className={delay(index + 1)}>
        <span className="diagram-badge" aria-hidden="true">{index + 1}</span><span><strong>{marker.label}</strong> {marker.detail}</span>
      </li>)}</ol>
    </div>;
    case 'cards': return <div className="diagram-cards">{figure.cards.map((card, index) => <section key={index} className={`diagram-card diagram-card-${card.tone} ${delay(index * 2)}`}>
      <p className="diagram-card-title"><ToneIcon tone={card.tone} />{card.title}</p>
      <ul>{card.items.map(item => <li key={item}>{item}</li>)}</ul>
    </section>)}</div>;
    case 'steps': return <ol className="diagram-steps">{figure.steps.map((step, index) => <li key={index} className={`${delay(index * 2)}`}>
      <span className="diagram-badge" aria-hidden="true">{index + 1}</span>
      <span className="diagram-step-text"><strong>{step.label}</strong>{step.detail && <span>{step.detail}</span>}</span>
      {figure.branch?.after === index && <div className={`diagram-branch ${delay(index * 2 + 1)}`}>
        <svg className="diagram-loop" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false"><path d="M20 12a8 8 0 1 1-2.3-5.6" pathLength={1} className="diagram-draw" /><path d="M20 4v4h-4" /></svg>
        <span><strong>{figure.branch.label}</strong> {figure.branch.detail}</span>
      </div>}
    </li>)}</ol>;
    case 'checklist': return <ul className="diagram-checklist">{figure.items.map((item, index) => <li key={item} className={`${delay(index + 1)}`}>
      <svg viewBox="0 0 44 44" width="32" height="32" aria-hidden="true" focusable="false"><rect x="3" y="3" width="38" height="38" rx="10" /><path d="M12 22.5l6.5 6.5L32 15.5" pathLength={1} className="diagram-draw" /></svg>
      <span>{item}</span>
    </li>)}</ul>;
  }
}

export function Diagram({ block }: { block: DiagramBlock }) {
  const figure = useRef<HTMLElement>(null);
  const motion = useEntrance(figure, 0.15);
  return <figure ref={figure} className={`diagram diagram-layout-${block.figure.layout}`} id={`block-${block.id}`} data-motion={motion} aria-labelledby={`block-${block.id}-title`}>
    <p className="diagram-title" id={`block-${block.id}-title`}>{block.title}</p>
    <Figure figure={block.figure} />
  </figure>;
}
