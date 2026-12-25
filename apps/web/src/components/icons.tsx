// Orientation icon set selected by the owner for JUV-115 ("line + sun" style).
// Icons are always decorative: the visible text next to each one carries the meaning.
const paths = {
  course: ['M3 5.5c3-1.3 6-1.3 9 .5c3-1.8 6-1.8 9-.5V19c-3-1.3-6-1.3-9 .5c-3-1.8-6-1.8-9-.5z', 'M12 6v13.5'],
  lesson: ['M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M9 8h6M9 12h6M9 16h4'],
  task: ['M6 3h8l4 4v14H6z', 'M14 3v4h4M9 12h6M9 16h6'],
  criteria: ['M4 6.5l1.5 1.5L8 5.5M4 11.5l1.5 1.5L8 10.5M4 16.5l1.5 1.5L8 15.5', 'M11 7h9M11 12h9M11 17h9'],
  exercise: ['M4 20l1.2-4.2L15.5 5.5a2.1 2.1 0 0 1 3 3L8.2 18.8z', 'M13.5 7.5l3 3'],
  solution: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M8 12.5l2.7 2.7L16.2 9.5'],
  offline: ['M8 2.5h8a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5z', 'M12 7v7M9.5 11.5L12 14l2.5-2.5M10.5 18.5h3'],
  progress: ['M4 18l5-5 4 3 7-8', 'M15 8h5v5'],
  home: ['M4 11L12 4l8 7', 'M6.5 9.5V20h11V9.5M10 20v-5h4v5'],
  // JUV-143: everyday office objects around the home title, and one icon per lesson of the free course.
  mail: ['M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 17V7A1.5 1.5 0 0 1 4 5.5z', 'M3 7l9 6.5L21 7'],
  chat: ['M5 4.5h14A2.5 2.5 0 0 1 21.5 7v7.5A2.5 2.5 0 0 1 19 17h-7l-5 4v-4H5a2.5 2.5 0 0 1-2.5-2.5V7A2.5 2.5 0 0 1 5 4.5z', 'M7.5 9h9M7.5 12.5h5.5'],
  calendar: ['M5 5h14a1.5 1.5 0 0 1 1.5 1.5v12A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5v-12A1.5 1.5 0 0 1 5 5z', 'M3.5 10h17M8 3v4M16 3v4M8 14h2.5M13.5 14H16'],
  account: ['M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8z', 'M4.5 20.5c.6-4 3.5-6 7.5-6s6.900 2 7.5 6'],
  lock: ['M6 10.5h12a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19v-7A1.5 1.5 0 0 1 6 10.5z', 'M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5'],
  search: ['M10.5 3.5a7 7 0 1 0 0 14a7 7 0 1 0 0-14z', 'M15.5 15.5l5 5M7.800 10.700l2 2 3.5-4'],
  clip: ['M19.5 11.5l-7.800 7.800a4.600 4.600 0 0 1-6.5-6.5l8.300-8.300a3.100 3.100 0 0 1 4.400 4.400l-8.200 8.200', 'M9.700 17.100a1.5 1.5 0 0 1-2.200-2.200l7.200-7.200'],
  opinions: ['M4 3.5h9A1.5 1.5 0 0 1 14.5 5v6A1.5 1.5 0 0 1 13 12.5H8l-3.5 3v-3H4A1.5 1.5 0 0 1 2.5 11V5A1.5 1.5 0 0 1 4 3.5z', 'M17.5 9H20a1.5 1.5 0 0 1 1.5 1.5v6A1.5 1.5 0 0 1 20 18h-.5v3l-3.5-3h-4.5a1.5 1.5 0 0 1-1.5-1.5v-1'],
  clock: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M12 7v5.5l3.5 2'],
  // JUV-144: what an exercise card asks to do.
  send: ['M3.5 11.5L20.5 4l-6 16.5-3.5-6.5z', 'M11 14l9.5-10'],
  settings: ['M4 7h9M17 7h3M4 12h3M11 12h9M4 17h7M15 17h5', 'M15 5a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM9 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM13 15a2 2 0 1 0 0 4a2 2 0 1 0 0-4z'],
  remove: ['M5.5 7.5h13l-1 11.5a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19z', 'M4 7.5h16M9.5 7V4.5h5V7M10 11.5v5M14 11.5v5'],
  observe: ['M2.5 12c2.5-4.5 5.700-6.5 9.5-6.5s7 2 9.5 6.5c-2.5 4.5-5.700 6.5-9.5 6.5S5 16.5 2.5 12z', 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z'],
  compare: ['M4 4h6.5v16H4a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 4 4zM13.5 4H20a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 20 20h-6.5z', 'M5.5 9H8M5.5 13H8M16 9h2.5M16 13h2.5'],
  fix: ['M20 11a8 8 0 0 0-14.5-3.5L3.5 10M4 13a8 8 0 0 0 14.5 3.5l2-2.5', 'M3.5 5v5h5M20.5 19v-5h-5'],
  // ADR-015 lesson callouts.
  information: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M12 11v5.5M12 7.5v.01'],
  warning: ['M12 3.5L21.5 20h-19z', 'M12 9.5v5M12 17.5v.01'],
  tip: ['M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z', 'M10 20.5h4'],
  // JUV-136 a lesson already read, drawn white on a leaf disc; and a course image waiting to be shown.
  check: ['M5.5 12.5l4.5 4.5', 'M10 17l8.5-9'],
  image: ['M5 4.5h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2z', 'M3.5 17l5-5 4 4 3-3 5 5'],
  // JUV-123 image viewer; drawn without the sun, which would cover the lens.
  'zoom-in': ['M10.5 3.5a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM15.5 15.5l5 5', 'M10.5 7.5v6M7.5 10.5h6'],
  'zoom-out': ['M10.5 3.5a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM15.5 15.5l5 5', 'M7.5 10.5h6'],
  fit: ['M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', 'M9 9h6v6H9z'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  // JUV-145: the lesson read aloud.
  listen: ['M4 15v-2.5a8 8 0 0 1 16 0V15', 'M4 14.5h2.5a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1h-1A1.5 1.5 0 0 1 4 18.5zM20 14.5h-2.5a1 1 0 0 0-1 1V19a1 1 0 0 0 1 1h1a1.5 1.5 0 0 0 1.5-1.5z'],
  // JUV-124 appearance choice (owner request, 2026-12-11): drawn without the sun accent, which would blur the
  // difference between the three. "auto" is a half-filled circle: one half light, one half dark.
  'theme-auto': ['M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17z', 'M12 3.5a8.5 8.5 0 0 1 0 17z'],
  'theme-light': ['M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z', 'M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4'],
  'theme-dark': ['M20 13.9A8.5 8.5 0 1 1 10.1 4a7.2 7.2 0 0 0 9.9 9.9z', 'M18 3v3M16.5 4.5h3'],
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 24, sun = true, className = '' }: { name: IconName; size?: number; sun?: boolean; className?: string }) {
  const [outline, detail] = paths[name];
  return <svg className={`icon icon-${name} ${className}`} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
    {sun && <circle className="icon-sun" cx="16.5" cy="7.5" r="6" />}
    <path className="icon-line" d={outline} />
    {/* pathLength lets CSS draw the detail stroke, such as the worked-solution check. */}
    <path className="icon-line icon-detail" d={detail} pathLength={1} />
  </svg>;
}
