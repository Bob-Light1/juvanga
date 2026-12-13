import test from 'node:test';
import assert from 'node:assert/strict';
import { foldLine, reminderFile, reminderStart } from '../apps/web/src/sharing/calendar.ts';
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
  const file = reminderFile({
    uid: 'fixture@juvanga', now: new Date('2026-12-13T17:07:12.345Z'), start: new Date('2026-12-14T17:15:00Z'),
    summary: 'Juvanga : leçon 4, Donner du contexte; et vérifier', description: 'Ligne 1\nLigne 2, avec virgule',
    url: `https://example.test/learn/premiers-pas-ia/v/2/${'give-context-'.repeat(8)}`,
  });
  assert.ok(file.endsWith('\r\n'));
  assert.doesNotMatch(file.replaceAll('\r\n', ''), /[\r\n]/u, 'every line ends with CRLF');
  const lines = file.split('\r\n').slice(0, -1);
  assert.equal(lines[0], 'BEGIN:VCALENDAR');
  assert.ok(lines.every(line => new TextEncoder().encode(line).length <= 75), 'lines fold at 75 octets');
  const unfolded = file.replace(/\r\n /g, '');
  for (const expected of ['VERSION:2.0', 'TZID:Africa/Douala', 'TZOFFSETTO:+0100', 'UID:fixture@juvanga', 'DTSTAMP:20261213T170712Z',
    'DTSTART;TZID=Africa/Douala:20261214T181500', 'DURATION:PT15M', 'SUMMARY:Juvanga : leçon 4\\, Donner du contexte\\; et vérifier',
    'DESCRIPTION:Ligne 1\\nLigne 2\\, avec virgule']) assert.ok(unfolded.includes(`${expected}\r\n`), expected);
  assert.equal(unfolded.match(/BEGIN:VEVENT/g).length, 1);
  assert.doesNotMatch(unfolded, /VALARM|ATTENDEE|ORGANIZER/u);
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

test('sharing copy states reading, never mastery, certification or pressure', () => {
  for (const text of strings(fr.sharing)) assert.doesNotMatch(text, /certifi|maîtris|diplôm|série|streak|dernière chance|vite/iu, text);
  assert.match(fr.sharing.notice, /pas une compétence/u);
  assert.match(fr.sharing.nameHint, /ni enregistré ni envoyé/u);
});
