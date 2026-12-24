import { messages } from '../i18n/index.ts';

const copy = messages.reader;

// JUV-143 (owner request, 2026-12-24): demos look like a real phone. These parts are drawn from what the published
// captures of ChatGPT and Claude have in common, without any vendor's name, logo or colours. All of them are decorative.

export function PhoneStatusBar() {
  return <div className="phone-status" aria-hidden="true">
    <span>{copy.phoneTime}</span><span className="phone-camera" />
    <span className="phone-signals">
      <svg viewBox="0 0 18 14" width="16" height="12" focusable="false"><path d="M1 10h3v3H1zM5.5 7.5h3V13h-3zM10 4.5h3V13h-3zM14.5 1h3v12h-3z" /></svg>
      {copy.phoneNetwork}
      <svg viewBox="0 0 26 14" width="23" height="12" focusable="false"><path className="phone-battery" d="M3.5 1.5h17a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z" /><path d="M4 4h12v6H4zM23.5 5h1.5v4h-1.5z" /></svg>
    </span>
  </div>;
}

export function PhoneAppBar({ second }: { second: boolean }) {
  return <div className="phone-appbar" aria-hidden="true">
    <svg viewBox="0 0 24 24" width="22" height="22" focusable="false"><path d="M4 8h16M4 15h10" /></svg>
    <span>{second ? copy.demoSecond : copy.phoneApp}<svg viewBox="0 0 24 24" width="16" height="16" focusable="false"><path d="M7 10l5 5 5-5" /></svg></span>
    <svg viewBox="0 0 24 24" width="22" height="22" focusable="false"><path d="M12 5H6.5A2.5 2.5 0 0 0 4 7.5v10A2.5 2.5 0 0 0 6.5 20h10a2.5 2.5 0 0 0 2.5-2.5V12M10 14l1-3.5L18.5 3l2.5 2.5-7.5 7.5z" /></svg>
  </div>;
}

/** The icons under a finished answer: copy, good, bad, read aloud. */
export function PhoneAnswerTools() {
  return <svg className="phone-tools" viewBox="0 0 124 24" width="112" height="22" aria-hidden="true" focusable="false">
    <path d="M8.5 8h9v11h-9zM5 15V4.5h9" />
    <path d="M38 11v8.5h3V11zM41 11l3.5-7c1.800 0 2.5 1.300 2 3l-.8 3h5.300l-1.5 9.5H41" />
    <path d="M71 13V4.5h3V13zM74 13l3.5 7c1.800 0 2.5-1.300 2-3l-.8-3H84L82.5 4.5H74" />
    <path d="M104 10v5h3.5l4.5 4V6l-4.5 4zM115 9.5a4 4 0 0 1 0 6M117.5 7a7.5 7.5 0 0 1 0 11" />
  </svg>;
}

// Letters of a French phone keyboard: they follow the layout, not the language of the page.
const rows = ['azertyuiop', 'qsdfghjklm', 'wxcvbn’'];

export function PhoneKeyboard() {
  return <div className="phone-keyboard">
    {rows.map((row, index) => <div key={row}>
      {index === 2 && <span className="phone-key phone-key-wide"><svg viewBox="0 0 24 24" width="18" height="18" focusable="false"><path d="M12 5l7 8h-4v5H9v-5H5z" /></svg></span>}
      {[...row].map(letter => <span key={letter} className="phone-key">{letter}</span>)}
      {index === 2 && <span className="phone-key phone-key-wide"><svg viewBox="0 0 24 24" width="18" height="18" focusable="false"><path d="M9 6h11v12H9l-5-6zM12 9.5l5 5M17 9.5l-5 5" /></svg></span>}
    </div>)}
    <div><span className="phone-key phone-key-wide">?123</span><span className="phone-key">,</span><span className="phone-key phone-key-space">{copy.phoneSpace}</span><span className="phone-key">.</span>
      <span className="phone-key phone-key-wide phone-key-enter"><svg viewBox="0 0 24 24" width="18" height="18" focusable="false"><path d="M19 6v6H6M10 8l-4 4 4 4" /></svg></span></div>
  </div>;
}

/** A file as a phone shows it: a small page with the colour and letters of its type. */
export function FileThumb({ name }: { name: string }) {
  const type = name.split('.').pop()?.slice(0, 4).toUpperCase();
  return <svg className="file-thumb" viewBox="0 0 34 40" width="29" height="34" aria-hidden="true" focusable="false">
    <path className="file-page" d="M5 1.5h17l8 8v27a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-33a2 2 0 0 1 2-2z" /><path className="file-lines" d="M8 10h9M8 15h17" />
    <rect className="file-type" x="0" y="20" width="30" height="13" rx="3" /><text x="15" y="30" textAnchor="middle">{type}</text>
  </svg>;
}

/** The head of a business letter: a drawn logo and address lines. */
export function LetterHead() {
  return <svg className="letter-head" viewBox="0 0 240 34" width="240" height="34" aria-hidden="true" focusable="false">
    <path className="letter-logo" d="M2 30V12L15 3l13 9v18h-9V19h-8v11z" /><path className="letter-lines" d="M38 11h62M38 20h42M176 11h62M196 20h42" />
  </svg>;
}
