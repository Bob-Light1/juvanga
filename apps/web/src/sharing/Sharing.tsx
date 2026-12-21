import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { AttestationArt } from '../components/illustrations';
import { ActionLink, Button, TextField } from '../components/ui';
import { courseReading } from '../CourseProgress';
import { coursePath } from '../content/overview.ts';
import { lessonPath, type ReadingCourse, type ReadingLesson } from '../content/reader.ts';
import { formatDate, locale, messages, plural, timeZone } from '../i18n/index.ts';
import { useHydrated } from '../lesson/use-hydrated.ts';
import { progressStore, useProgress } from '../progress/use-progress.ts';
import { attestationSize, drawAttestation } from './attestation.ts';
import { googleCalendarHref, reminderFile, reminderStart, reminderUid } from './calendar.ts';
import { promptInstall, useInstallOption } from './install.ts';
import { nativeShare, saveFile, whatsappHref } from './share.ts';

const copy = messages.sharing;
const progressCopy = messages.progress;
const fill = (text: string, values: Record<string, string | number>) =>
  Object.entries(values).reduce((result, [key, value]) => result.replaceAll(`{${key}}`, String(value)), text);

const whatsappLink = (text: string, url: string) =>
  <ActionLink variant="secondary" href={whatsappHref(text, url)} target="_blank" rel="noopener noreferrer">{copy.whatsapp}</ActionLink>;

// JUV-130: when native sharing fails (closing the sheet is not a failure), WhatsApp still carries the link. The
// status stays in the page from the start, so screen readers announce the failure when its text arrives.
function ShareFailure({ failed, text, url }: { failed: boolean; text: string; url: string }) {
  return <>
    <p role="status" className={failed ? undefined : 'visually-hidden'}>{failed ? copy.shareFailed : ''}</p>
    {failed && whatsappLink(text, url)}
  </>;
}

// Links need the page origin, and the reminder needs the current time: these controls exist only in the
// browser, so the prerendered page never shows a control that cannot work.
export function ShareAction({ text, path }: { text: string; path: string }) {
  const hydrated = useHydrated();
  const [failed, setFailed] = useState(false);
  if (!hydrated) return null;
  const url = new URL(path, window.location.origin).href;
  if (typeof navigator.share !== 'function') return whatsappLink(text, url);
  return <>
    <Button variant="secondary" onClick={async () => setFailed(!(await nativeShare({ title: 'Juvanga', text, url })))}>{copy.share}</Button>
    <ShareFailure failed={failed} text={text} url={url} />
  </>;
}

// JUV-130 (DEC-27): the reminder opens on two choices. Google Calendar gets a prefilled event page, because its
// Android app may not open a downloaded calendar file; the file serves every other calendar.
function ReminderAction({ course, lesson, number }: { course: ReadingCourse; lesson: ReadingLesson; number: number }) {
  const hydrated = useHydrated();
  const [start, setStart] = useState(() => reminderStart(new Date()).getTime());
  const [done, setDone] = useState(false);
  // The time follows the clock while the page stays open, so "demain à …" stays true hours later or past midnight.
  useEffect(() => {
    const refresh = () => setStart(reminderStart(new Date()).getTime());
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', refresh); };
  }, []);
  if (!hydrated) return null;
  const event = {
    start: new Date(start),
    summary: fill(copy.reminderSummary, { number, title: lesson.title }),
    description: fill(copy.reminderDescription, { number, course: course.title }),
    url: new URL(lessonPath(course, lesson), window.location.origin).href,
  };
  const time = new Intl.DateTimeFormat(locale, { timeZone, timeStyle: 'short' }).format(event.start);
  const download = () => {
    saveFile(new Blob([reminderFile({ ...event, uid: reminderUid(), now: new Date() })], { type: 'text/calendar;charset=utf-8' }), `juvanga-lecon-${number}.ics`);
    setDone(true);
  };
  return <>
    <details className="reminder">
      <summary className="button button-secondary">{fill(copy.reminder, { time })}</summary>
      <div className="reminder-choices">
        <ActionLink variant="secondary" href={googleCalendarHref(event)} target="_blank" rel="noopener noreferrer">{copy.reminderGoogle}</ActionLink>
        <Button variant="secondary" onClick={download}>{copy.reminderOther}</Button>
      </div>
    </details>
    <p role="status" className={done ? undefined : 'visually-hidden'}>{done ? copy.reminderDone : ''}</p>
  </>;
}

/** End of a lesson: share the course and, when a lesson follows, block time for it tomorrow. */
export function LessonReturn({ course, next, number }: { course: ReadingCourse; next?: ReadingLesson; number: number }) {
  const hydrated = useHydrated();
  if (!hydrated) return null;
  return <div className="return-actions" role="group" aria-label={copy.label}>
    <ShareAction text={fill(copy.lessonText, { course: course.title })} path={coursePath(course)} />
    {next && <ReminderAction course={course} lesson={next} number={number} />}
  </div>;
}

// Shown after two lessons read, only with consent; "Non merci" is remembered in the consented record.
export function InstallInvite() {
  const state = useProgress();
  const option = useInstallOption();
  const slot = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState('');
  const record = state.status === 'enabled' ? state.record : undefined;
  const visible = record && !record.installDismissed && record.completed.length >= 2 && option !== 'none';
  const dismiss = () => {
    if (progressStore.dismissInstall()) setStatus(copy.installDismissed);
    slot.current?.focus();
  };
  return <div ref={slot} tabIndex={-1} className="install-slot">
    {visible && <aside className="install-invite" aria-labelledby="install-title">
      <p className="install-title" id="install-title"><strong>{copy.installTitle}</strong></p>
      <p>{option === 'apple' ? copy.installApple : copy.installText}</p>
      <div className="install-actions">
        {option === 'prompt' && <Button onClick={async () => { if (await promptInstall()) setStatus(copy.installDone); slot.current?.focus(); }}>{copy.install}</Button>}
        <Button variant="secondary" onClick={dismiss}>{copy.installDismiss}</Button>
      </div>
    </aside>}
    <p role="status" className="visually-hidden">{status}</p>
  </div>;
}

type Image = { url: string; blob: Blob; alt: string };
type Reading = ReturnType<typeof courseReading>;

// JUV-133: what the attestation still needs, with the way to get it. Without consent nothing counts, so the
// learner can give it here; with consent, each unread lesson is named with its link.
function AttestationNeeds({ course, reading, unread }: { course: ReadingCourse; reading: Reading; unread: ReadingLesson[] }) {
  const box = useRef<HTMLDivElement>(null);
  const enable = () => {
    progressStore.enable();
    requestAnimationFrame(() => box.current?.focus({ preventScroll: true }));
  };
  return <div ref={box} tabIndex={-1} className="attestation-hint">
    {reading.enabled ? <>
      <p>{plural(copy.attestationPending, unread.length)}</p>
      <ul className="attestation-unread">{unread.map(lesson => <li key={lesson.id}><Link className="text-link" to={lessonPath(course, lesson)}>{lesson.title}</Link></li>)}</ul>
    </> : <>
      <p>{fill(copy.attestationNeedsProgress, { total: reading.lessons.length })}</p>
      <Button variant="secondary" onClick={enable}>{progressCopy.enable}</Button>
    </>}
  </div>;
}

/**
 * JUV-133: the end of the last lesson says where the attestation stands, before the paid offer. The learner has
 * reached the end of this lesson, so it counts as read here, and the link marks it read as the finish link does.
 */
export function LessonAttestation({ course, lesson }: { course: ReadingCourse; lesson: ReadingLesson }) {
  const state = useProgress();
  const hydrated = useHydrated();
  const reading = courseReading(course, state);
  if (!hydrated || !reading.lessons.length || !['enabled', 'disabled'].includes(state.status)) return null;
  const unread = reading.lessons.filter(item => item.id !== lesson.id && !reading.read.has(item.id));
  const markRead = () => progressStore.complete({ courseId: course.id, courseVersion: course.version, lessonId: lesson.id });
  return <aside className="attestation-callout" aria-labelledby="attestation-callout-title">
    <h2 id="attestation-callout-title">{copy.attestationTitle}</h2>
    {reading.enabled && !unread.length ? <>
      <p>{fill(copy.attestationIntro, { count: reading.lessons.length })}</p>
      <ActionLink internal href={`${coursePath(course)}#attestation`} onClick={markRead} arrow>{copy.attestationCreate}</ActionLink>
    </> : <AttestationNeeds course={course} reading={reading} unread={unread} />}
  </aside>;
}

/** JUV-133: once every lesson is read, the top of the course page points to the attestation. */
export function AttestationPointer({ course }: { course: ReadingCourse }) {
  const state = useProgress();
  const hydrated = useHydrated();
  const reading = courseReading(course, state);
  if (!hydrated || !reading.enabled || reading.readCount < reading.lessons.length) return null;
  return <p className="attestation-pointer"><strong>{copy.attestationDone}</strong> <a className="text-link" href="#attestation">{copy.attestationCreate}</a></p>;
}

/** Course page, once every lesson of this version is read with consent (DEC-19). */
export function CourseAttestation({ course }: { course: ReadingCourse }) {
  const state = useProgress();
  const summary = courseReading(course, state);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [image, setImage] = useState<Image>();
  const [shareFailed, setShareFailed] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const section = useRef<HTMLElement>(null);
  const hydrated = useHydrated();
  const location = useLocation();
  const count = summary.lessons.length;
  const complete = summary.enabled && count > 0 && summary.readCount === count;
  // JUV-133: arriving from the last lesson's link, the form comes into view. This runs after the page scroll reset.
  useEffect(() => {
    if (!complete || location.hash !== '#attestation' || !section.current) return;
    section.current.scrollIntoView({ block: 'start' });
    section.current.focus({ preventScroll: true });
  }, [complete, hydrated, location.hash, location.key]);
  if (!hydrated || !count || !['enabled', 'disabled'].includes(state.status)) return null;
  if (!complete) return <div className="attestation-teaser"><AttestationArt rays={count} /><AttestationNeeds course={course} reading={summary} unread={summary.lessons.filter(lesson => !summary.read.has(lesson.id))} /></div>;
  const create = async () => {
    const typed = name.trim().replace(/\s+/g, ' ');
    // JUV-130: focus goes to the field, so a screen reader announces the error with it.
    if (!typed) { setError(copy.nameMissing); field.current?.focus(); return; }
    setError(''); setBusy(true); setStatus(copy.creating);
    try {
      const date = formatDate(new Date().toISOString());
      const canvas = document.createElement('canvas');
      await drawAttestation(canvas, {
        eyebrow: copy.eyebrow, name: typed, statement: fill(copy.statement, { count }), course: `«\u00a0${course.title}\u00a0»`,
        date: fill(copy.dated, { date }), notice: copy.notice,
      }, count);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('No image');
      setImage({ url: canvas.toDataURL('image/png'), blob, alt: fill(copy.imageAlt, { name: typed, count, course: course.title, date }) });
      setShareFailed(false);
      setStatus(copy.created);
    } catch { setImage(undefined); setStatus(copy.createFailed); }
    finally { setBusy(false); }
  };
  const file = image && new File([image.blob], copy.fileName, { type: 'image/png' });
  const courseText = fill(copy.courseText, { count, course: course.title });
  const canShareFile = Boolean(file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }));
  return <section ref={section} id="attestation" tabIndex={-1} className="section attestation" aria-labelledby="attestation-title">
    {/* JUV-136: a small drawing of the document, until the learner's own image takes its place. */}
    {!image && <AttestationArt rays={count} />}
    <h2 id="attestation-title">{copy.attestationTitle}</h2>
    <p>{fill(copy.attestationIntro, { count })}</p>
    {/* No form: nothing is submitted, and browsers do not offer to remember the name. */}
    <TextField ref={field} label={copy.nameLabel} hint={copy.nameHint} error={error || undefined} value={name} maxLength={60}
      autoComplete="off" spellCheck={false} onChange={event => setName(event.target.value)} />
    <Button busy={busy} onClick={create}>{busy ? copy.creating : copy.create}</Button>
    <p role="status" className="visually-hidden">{status}</p>
    {image && <figure className="attestation-preview">
      <img src={image.url} alt={image.alt} width={attestationSize.width} height={attestationSize.height} />
      <div className="return-actions">
        <Button variant="secondary" onClick={() => saveFile(image.blob, copy.fileName)}>{copy.download}</Button>
        {/* Where files cannot be shared, the course link is shared instead of the image. */}
        {canShareFile && file
          ? <>
            <Button variant="secondary" onClick={async () => setShareFailed(!(await nativeShare({ files: [file], text: courseText })))}>{copy.shareImage}</Button>
            <ShareFailure failed={shareFailed} text={courseText} url={new URL(coursePath(course), window.location.origin).href} />
          </>
          : <ShareAction text={courseText} path={coursePath(course)} />}
      </div>
    </figure>}
  </section>;
}
