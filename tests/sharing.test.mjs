import test from 'node:test';
import assert from 'node:assert/strict';
import { foldLine, googleCalendarHref, reminderFile, reminderStart, reminderUid } from '../apps/web/src/sharing/calendar.ts';
import { isAppleTouch } from '../apps/web/src/sharing/install.ts';
import { whatsappHref } from '../apps/web/src/sharing/share.ts';
import { fitText, wrapText } from '../apps/web/src/sharing/attestation.ts';
import { fr } from '../apps/web/src/i18n/fr.ts';

// JUV-121: everything here is built on the device; these helpers never send anything.
const strings = value => typeof value === 'string' ? [value] : Object.values(value).flatMap(strings);

test('the reminder starts tomorrow at the same Douala time, rounded up to the next quarter hour', () => {
  assert.equal(reminderStart(new Date('2026-12-13T17:07:12Z')).toISOString(), '2026-12-14T17:15:00.000Z');
  assert.equal(reminderStart(new Date('2026-12-13T17:15:00Z')).toISOString(), '2026-12-14T17:15:00.000Z');
  assert.equal(reminderStart(new Date('2026-12-31T23:50:00Z')).toISOString(), '2027-01-02T00:00:00.000Z');
});

test('the calendar file is one 15-minute Douala event with escaped text, folded lines and no alarm', () => {
  const url = `https://example.test/learn/premiers-pas-ia/v/2/${'give-context-'.repeat(8)}`;
  const file = reminderFile({
    uid: 'fixture@juvanga', now: new Date('2026-12-13T17:07:12.345Z'), start: new Date('2026-12-14T17:15:00Z'),
    summary: 'Juvanga : leçon 4, Donner du contexte; et vérifier', description: 'Ligne 1\nLigne 2, avec virgule', url,
  });
  assert.ok(file.endsWith('\r\n'));
  assert.doesNotMatch(file.replaceAll('\r\n', ''), /[\r\n]/u, 'every line ends with CRLF');
  const lines = file.split('\r\n').slice(0, -1);
  assert.equal(lines[0], 'BEGIN:VCALENDAR');
  assert.ok(lines.every(line => new TextEncoder().encode(line).length <= 75), 'lines fold at 75 octets');
  const unfolded = file.replace(/\r\n /g, '');
  for (const expected of ['VERSION:2.0', 'TZID:Africa/Douala', 'TZOFFSETTO:+0100', 'UID:fixture@juvanga', 'DTSTAMP:20261213T170712Z',
    'DTSTART;TZID=Africa/Douala:20261214T181500', 'DURATION:PT15M', 'SUMMARY:Juvanga : leçon 4\\, Donner du contexte\\; et vérifier',
    // JUV-130: the address also ends the description, because several calendars never show the URL property.
    `DESCRIPTION:Ligne 1\\nLigne 2\\, avec virgule\\n${url}`, `URL:${url}`]) assert.ok(unfolded.includes(`${expected}\r\n`), expected);
  assert.equal(unfolded.match(/BEGIN:VEVENT/g).length, 1);
  assert.doesNotMatch(unfolded, /VALARM|ATTENDEE|ORGANIZER/u);
});

test('the Google Calendar link only carries the prepared event, in UTC (JUV-130, DEC-27)', () => {
  const link = new URL(googleCalendarHref({
    start: new Date('2026-12-14T17:15:00Z'), summary: 'Juvanga : leçon 4, Donner du contexte',
    description: 'Leçon 4 du parcours « IA »', url: 'https://example.test/learn/premiers-pas-ia/v/2/give-context',
  }));
  assert.equal(`${link.origin}${link.pathname}`, 'https://calendar.google.com/calendar/render');
  assert.deepEqual([...link.searchParams.keys()], ['action', 'text', 'dates', 'details']);
  assert.equal(link.searchParams.get('action'), 'TEMPLATE');
  assert.equal(link.searchParams.get('text'), 'Juvanga : leçon 4, Donner du contexte');
  assert.equal(link.searchParams.get('dates'), '20261214T171500Z/20261214T173000Z', '18:15 to 18:30 in Douala');
  assert.equal(link.searchParams.get('details'), 'Leçon 4 du parcours « IA »\nhttps://example.test/learn/premiers-pas-ia/v/2/give-context');
});

test('event identifiers stay random without crypto.randomUUID, missing before iOS 15.4 (JUV-130)', () => {
  assert.match(reminderUid(), /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}@juvanga$/u);
  assert.equal(reminderUid({ getRandomValues: bytes => bytes.fill(0xab) }), `${'ab'.repeat(16)}@juvanga`);
  const oldSafari = { getRandomValues: bytes => crypto.getRandomValues(bytes) };
  assert.match(reminderUid(oldSafari), /^[0-9a-f]{32}@juvanga$/u);
  assert.notEqual(reminderUid(oldSafari), reminderUid(oldSafari));
});

test('the install invitation recognizes iPads that present themselves as Macs (JUV-130)', () => {
  const ipad = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15';
  assert.equal(isAppleTouch(ipad, 5), true);
  assert.equal(isAppleTouch(ipad, 0), false, 'a Mac has no touch screen');
  assert.equal(isAppleTouch('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148', 5), true);
  assert.equal(isAppleTouch('Mozilla/5.0 (Linux; Android 14; SM-A145F) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36', 5), false);
  assert.equal(isAppleTouch('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36', 10), false);
});

test('folding never splits a multibyte character', () => {
  const folded = foldLine(`SUMMARY:${'é'.repeat(80)}`);
  assert.equal(folded.replace(/\r\n /g, ''), `SUMMARY:${'é'.repeat(80)}`);
  for (const line of folded.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75);
});

test('the WhatsApp fallback only carries the prepared text and address', () => {
  const href = whatsappHref('Je suis le parcours « IA » sur Juvanga.', 'https://example.test/courses/premiers-pas-ia');
  assert.equal(new URL(href).origin, 'https://wa.me');
  assert.equal(new URL(href).searchParams.get('text'), 'Je suis le parcours « IA » sur Juvanga. https://example.test/courses/premiers-pas-ia');
  assert.deepEqual([...new URL(href).searchParams.keys()], ['text']);
});

test('attestation text wraps by measured width and shrinks long names', () => {
  const measure = size => text => text.length * size * 0.5;
  assert.deepEqual(wrapText('Awa Ngono Mbarga', 120, measure(20)), ['Awa Ngono', 'Mbarga']);
  assert.deepEqual(fitText('Awa', 888, 2, [96, 60], measure), { size: 96, lines: ['Awa'] });
  assert.deepEqual(fitText('Marie-Claire Ebogo Nkoulou Abessolo Mbarga Atangana', 888, 2, [96, 84, 72, 60, 52], measure),
    { size: 60, lines: ['Marie-Claire Ebogo Nkoulou', 'Abessolo Mbarga Atangana'] });
});

test('a name without spaces is cut inside the word only when no size fits it whole (JUV-130)', () => {
  const measure = size => text => Array.from(text).length * size * 0.5;
  assert.deepEqual(wrapText('Awa Ngonoabessolo', 100, measure(20)), ['Awa', 'Ngonoabessolo'], 'words stay whole by default');
  assert.deepEqual(wrapText('Awa Ngonoabessolo', 100, measure(20), true), ['Awa', 'Ngonoabess', 'olo']);
  assert.deepEqual(fitText('Ngonoabessolo', 100, 2, [40, 15], measure), { size: 15, lines: ['Ngonoabessolo'] }, 'a smaller size beats a cut');
  const long = 'Ngono'.repeat(12);
  const fitted = fitText(long, 888, 2, [96, 84, 72, 60, 52], measure);
  assert.equal(fitted.lines.length, 2);
  assert.equal(fitted.lines.join(''), long, 'no character is lost');
  assert.ok(fitted.lines.every(line => measure(fitted.size)(line) <= 888), 'every line stays inside the card');
});

test('sharing copy states reading, never mastery, certification or pressure', () => {
  for (const text of strings(fr.sharing)) assert.doesNotMatch(text, /certifi|maîtris|diplôm|série|streak|dernière chance|vite/iu, text);
  assert.match(fr.sharing.notice, /pas une compétence/u);
  assert.match(fr.sharing.nameHint, /ni enregistré ni envoyé/u);
});
