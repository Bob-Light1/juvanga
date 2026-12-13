import { timeZone } from '../i18n/index.ts';

// JUV-121: a calendar file built on the device when the learner asks for it; nothing is sent anywhere.
// Africa/Douala keeps UTC+01:00 all year, so one fixed time zone block describes it.
const zone = ['BEGIN:VTIMEZONE', `TZID:${timeZone}`, 'BEGIN:STANDARD', 'DTSTART:19700101T000000',
  'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0100', 'TZNAME:WAT', 'END:STANDARD', 'END:VTIMEZONE'];
const quarter = 15 * 60_000;
const eventLength = 15 * 60_000;

/** Tomorrow at the same time, rounded up to the next quarter hour (Douala is a whole hour from UTC). */
export function reminderStart(now: Date): Date {
  return new Date(Math.ceil((now.getTime() + 24 * 3_600_000) / quarter) * quarter);
}

function doualaStamp(date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(candidate => candidate.type === type)?.value ?? '';
  return `${part('year')}${part('month')}${part('day')}T${part('hour')}${part('minute')}${part('second')}`;
}

const utcStamp = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const escapeText = (value: string) => value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** RFC 5545 folds lines longer than 75 octets; a fold never splits a UTF-8 character. */
export function foldLine(line: string): string {
  const encoder = new TextEncoder();
  const lines: string[] = [];
  let current = '', size = 0;
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    // Continuation lines start with one space, which counts towards their 75 octets.
    if (size + bytes > (lines.length ? 74 : 75)) { lines.push(current); current = ''; size = 0; }
    current += character; size += bytes;
  }
  lines.push(current);
  return lines.join('\r\n ');
}

export type Reminder = { uid: string; now: Date; start: Date; summary: string; description: string; url: string };

// JUV-130: many calendars, Google Calendar among them, do not show the URL property, so the lesson address
// also ends the description, where calendars make it a link.
const details = (description: string, url: string) => `${description}\n${url}`;

/** One 15-minute event, without alarm: the learner's calendar applies its own reminder settings. */
export function reminderFile({ uid, now, start, summary, description, url }: Reminder): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Juvanga//Lesson reminder//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...zone,
    'BEGIN:VEVENT', `UID:${uid}`, `DTSTAMP:${utcStamp(now)}`, `DTSTART;TZID=${timeZone}:${doualaStamp(start)}`, 'DURATION:PT15M',
    `SUMMARY:${escapeText(summary)}`, `DESCRIPTION:${escapeText(details(description, url))}`, `URL:${url}`, 'END:VEVENT', 'END:VCALENDAR'];
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

/**
 * JUV-130 (DEC-27): Google Calendar's prefilled event page, for phones where a downloaded calendar file may not
 * open. Opening it sends the summary, the time and the lesson address to Google, as the learner chooses.
 * Times are in UTC; Google shows them in the learner's own time zone.
 */
export function googleCalendarHref({ start, summary, description, url }: Omit<Reminder, 'uid' | 'now'>): string {
  const query = new URLSearchParams({
    action: 'TEMPLATE', text: summary, dates: `${utcStamp(start)}/${utcStamp(new Date(start.getTime() + eventLength))}`,
    details: details(description, url),
  });
  return `https://calendar.google.com/calendar/render?${query}`;
}

/** A unique event identifier; crypto.randomUUID is missing before iOS 15.4, so random bytes stand in. */
export function reminderUid(source: Pick<Crypto, 'getRandomValues'> & { randomUUID?: () => string } = crypto): string {
  const id = source.randomUUID?.() ?? Array.from(source.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
  return `${id}@juvanga`;
}
