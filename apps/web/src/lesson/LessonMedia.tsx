import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '../components/ui';
import { Icon } from '../components/icons';
import { blockAt, mediaFor, type LessonAudio, type LessonVideo, type MediaFile } from '../content/lesson-media.ts';
import type { ReadingCourse, ReadingLesson } from '../content/reader.ts';
import { formatRecording, formatWeight, messages } from '../i18n/index.ts';
import { openStream, readable, type Stream } from './media-stream.ts';
import { useHydrated } from './use-hydrated.ts';

const copy = messages.media;

// JUV-145 (ADR-019): the lesson in a short video, and the lesson read aloud. Nothing plays or downloads before the learner
// asks, the weight is written next to each choice, and the text of the page stays complete without either of them.

// One voice at a time on the page.
let speaking: HTMLMediaElement | undefined;
function takeTurn(element: HTMLMediaElement) {
  if (speaking !== element) speaking?.pause();
  speaking = element;
}

const never = () => () => {};
/** The copy this browser can read: the usual one, else the open one, else none. The server writes the page for the usual one. */
function useReadable<File extends MediaFile>(usual: File, open: File): File | undefined {
  return useSyncExternalStore(never, () => readable(usual, open), () => usual);
}

/** Opens a file in an element that exists only once the learner has asked for it. */
function useRecording<Kind extends HTMLMediaElement>(seconds: number) {
  const element = useRef<Kind>(null), stream = useRef<Stream>(null);
  const [open, setOpen] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [share, setShare] = useState(0);
  useEffect(() => () => stream.current?.close(), []);
  function start(file: MediaFile, at = 0) {
    // The element must exist within this gesture: phones refuse sound that starts later.
    flushSync(() => { setOpen(true); setWaiting(true); setFailed(false); setShare(0); });
    const target = element.current;
    if (!target) return;
    stream.current?.close();
    const opened = stream.current = openStream(target, file, seconds, setShare);
    if (at) target.currentTime = at;
    const play = () => target.play().catch(() => { /* The browser wants one more press: the controls are there. */ });
    void play();
    opened.done.then(() => { if (!opened.progressive) { if (at) target.currentTime = at; void play(); } }, () => {
      if (stream.current === opened) fail();
    });
  }
  function fail() { setFailed(true); setWaiting(false); }
  // The file has arrived and the browser gives up on it: silence would look like an endless wait.
  const refused = () => { if (element.current?.error) fail(); };
  function close() {
    stream.current?.close(); stream.current = null;
    setOpen(false); setWaiting(false); setFailed(false);
  }
  const now = () => element.current?.currentTime ?? 0;
  const seek = (to: number) => { if (element.current) element.current.currentTime = Math.min(seconds - .2, Math.max(0, to)); };
  // The default rate too: a new source would bring the ordinary one back.
  const pace = (rate: number) => { if (element.current) element.current.defaultPlaybackRate = element.current.playbackRate = rate; };
  const play = () => void element.current?.play().catch(() => { /* The control stays there for another press. */ });
  const pause = () => element.current?.pause();
  return { element, open, waiting, setWaiting, failed, refused, share, start, close, now, seek, pace, play, pause };
}

// A large screen on an ordinary connection gets the sharper file first; the choice stays the learner's.
const sharp = '(min-width: 900px)';
type Connection = { saveData?: boolean; effectiveType?: string };
function useSharp() {
  return useSyncExternalStore(notify => {
    const query = window.matchMedia(sharp);
    query.addEventListener('change', notify);
    return () => query.removeEventListener('change', notify);
  }, () => {
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    return window.matchMedia(sharp).matches && !connection?.saveData && !/2g|3g/.test(connection?.effectiveType ?? '');
  }, () => false);
}

const PlayMark = ({ size = 24 }: { size?: number }) => <svg className="media-mark" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false"><path d="M8 5.2v13.6a.7.7 0 0 0 1.070.59l10.6-6.8a.7.7 0 0 0 0-1.18L9.07 4.61A.7.7 0 0 0 8 5.2z" /></svg>;
const PauseMark = ({ size = 24 }: { size?: number }) => <svg className="media-mark" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false"><path d="M7 5h3.2v14H7zM13.8 5H17v14h-3.2z" /></svg>;
const JumpMark = ({ forward }: { forward?: boolean }) => <svg className="media-jump" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">
  <g className={forward ? 'is-forward' : undefined}><path d="M12 4.8a8 8 0 1 1-7.7 5.8" /><path d="M8.2 1.9L4.9 5.1l3.5 3" /></g><text x="12" y="16" textAnchor="middle">10</text></svg>;

function Failure({ text, onRetry }: { text: string; onRetry: () => void }) {
  return <div className="media-failure" role="alert"><p>{text}</p><Button variant="secondary" onClick={onRetry}>{copy.retry}</Button></div>;
}

function VideoPlayer({ video, lesson }: { video: LessonVideo; lesson: string }) {
  const hydrated = useHydrated(), large = useSharp();
  const [choice, setChoice] = useState<'light' | 'high'>();
  const quality = choice ?? (large ? 'high' : 'light');
  const { element, open, waiting, setWaiting, failed, refused, share, start, now } = useRecording<HTMLVideoElement>(video.seconds);
  // One open copy, nearly as sharp as the high version and much lighter: with it, there is nothing to choose.
  const copyRead = useReadable(video.light, video.open), usual = copyRead === video.light, film = usual ? video[quality] : copyRead;
  const time = formatRecording(video.seconds), weight = film ? formatWeight(film.bytes) : '';
  const choose = (next: 'light' | 'high') => { setChoice(next); if (open) start(video[next], now()); };
  return <div className="lesson-video" data-open={open || undefined}>
    <div className="lesson-video-frame">
      {open
        ? <video ref={element} controls playsInline controlsList="nodownload noremoteplayback" aria-label={`${copy.videoTitle} : ${lesson}`} width={video.light.width} height={video.light.height}
          onPlay={event => takeTurn(event.currentTarget)} onPlaying={() => setWaiting(false)} onWaiting={() => setWaiting(true)} onError={refused} />
        : <img src={video.poster.src} alt="" width={video.poster.width} height={video.poster.height} loading="lazy" decoding="async" />}
      {!open && hydrated && film && <button type="button" className="lesson-video-cover" aria-label={copy.videoName.replace('{time}', time).replace('{weight}', weight)} onClick={() => start(film)}>
        <span className="lesson-video-play"><PlayMark size={34} /></span>
      </button>}
      {open && waiting && !failed && <p className="media-waiting" role="status">{copy.loading}{share > 0 && share < 1 ? ` ${Math.round(share * 100)} %` : ''}</p>}
    </div>
    <div className="lesson-video-text">
      <h2 id="lesson-media-title">{copy.videoTitle}</h2>
      <p className="media-facts">{film ? `${time} · ${weight}` : copy.unreadable}</p>
      {failed && film && <Failure text={copy.videoError} onRetry={() => start(film, now())} />}
      {usual && <fieldset className="media-quality" data-ready={hydrated || undefined}><legend>{copy.quality}</legend>
        {(['light', 'high'] as const).map(name => <label key={name}>
          <input type="radio" name="media-quality" value={name} checked={quality === name} onChange={() => choose(name)} />
          <span>{copy[name]}<small>{formatWeight(video[name].bytes)}</small></span></label>)}
      </fieldset>}
      <details className="media-transcript"><summary><span className="more-closed">{copy.transcriptShow}</span><span className="more-opened">{copy.transcriptHide}</span></summary>
        <div>{video.transcript.map((line, index) => <p key={index}>{line.voice !== 'narrator' && <strong>{copy.speakers[line.voice]} </strong>}{line.text}</p>)}</div>
      </details>
    </div>
  </div>;
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
const rates = [1, 1.25, 1.5, 0.8];
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Brings the passage being read under the learner's eyes, only when it is not already there. */
function reveal(target: Element, always = false) {
  const { top, bottom } = target.getBoundingClientRect(), head = 100, foot = window.innerHeight - 210;
  if (always || top < head || (bottom > foot && top > window.innerHeight * .4)) target.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
}

function AudioReader({ audio, lesson, course, artwork }: { audio: LessonAudio; lesson: string; course: string; artwork: LessonVideo['poster'] }) {
  const hydrated = useHydrated();
  const { element, open, waiting, setWaiting, failed, refused, start, close, now, seek, pace, play, pause } = useRecording<HTMLAudioElement>(audio.seconds);
  const recording = useReadable<MediaFile>(audio, audio.open);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [rate, setRate] = useState(1);
  const [following, setFollowing] = useState(true);
  const block = open ? blockAt(audio.blocks, time) : null;

  // The passage being read is marked in the page itself, whatever component drew it.
  useEffect(() => {
    const target = block && document.getElementById(`block-${block}`);
    if (!target) return;
    target.setAttribute('data-reading', '');
    return () => target.removeAttribute('data-reading');
  }, [block]);
  // The page follows the voice until the learner moves it; a button resumes.
  useEffect(() => {
    const target = open && playing && following && block && document.getElementById(`block-${block}`);
    if (target) reveal(target);
  }, [open, playing, following, block]);
  useEffect(() => {
    if (!open) return;
    const stop = () => setFollowing(false);
    const keys = (event: KeyboardEvent) => { if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key) && !(event.target instanceof HTMLInputElement)) stop(); };
    window.addEventListener('wheel', stop, { passive: true }); window.addEventListener('touchmove', stop, { passive: true }); window.addEventListener('keydown', keys);
    return () => { window.removeEventListener('wheel', stop); window.removeEventListener('touchmove', stop); window.removeEventListener('keydown', keys); };
  }, [open]);

  const move = (to: number) => { seek(to); setTime(now()); };
  const toggle = () => { if (playing) pause(); else play(); };
  const begin = () => {
    if (!recording) return;
    setFollowing(true); start(recording, time); pace(rate);
    // The lock screen of a phone shows the lesson and its controls.
    if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    const session = navigator.mediaSession;
    session.metadata = new MediaMetadata({ title: lesson, artist: 'Juvanga', album: course, artwork: [{ src: artwork.src, sizes: `${artwork.width}x${artwork.height}`, type: 'image/webp' }] });
    for (const [action, run] of [['play', play], ['pause', pause], ['seekbackward', () => move(now() - 10)], ['seekforward', () => move(now() + 10)]] as const) {
      try { session.setActionHandler(action, run); } catch { /* This browser has no such button. */ }
    }
  };
  const nextRate = () => { const next = rates[(rates.indexOf(rate) + 1) % rates.length]; setRate(next); pace(next); };
  const stop = () => { close(); setPlaying(false); if ('mediaSession' in navigator) { const session = navigator.mediaSession; session.metadata = null; } };
  const showRate = String(rate).replace('.', ',');

  return <>
    <div className="lesson-audio">
      <span className="medallion"><Icon name="listen" size={26} /></span>
      <div><h2>{copy.audioTitle}</h2>{recording ? <><p className="media-facts">{formatRecording(audio.seconds)} · {formatWeight(recording.bytes)}</p><p className="media-hint">{copy.audioHint}</p></> : <p className="media-facts">{copy.unreadable}</p>}</div>
      {recording && <Button variant="secondary" data-ready={hydrated || undefined} onClick={open ? toggle : begin}>
        {open && playing ? <PauseMark size={20} /> : <PlayMark size={20} />}{open && playing ? copy.audioPause : time > 3 ? copy.audioResume : copy.audioPlay}</Button>}
    </div>
    {open && <div className="audio-dock" role="region" aria-label={copy.player}>
      <audio ref={element} onPlay={event => { takeTurn(event.currentTarget); setPlaying(true); }} onPause={() => setPlaying(false)} onPlaying={() => setWaiting(false)} onWaiting={() => setWaiting(true)}
        onTimeUpdate={event => setTime(event.currentTarget.currentTime)} onEnded={event => { event.currentTarget.currentTime = 0; setTime(0); }} onError={refused} />
      {failed ? <Failure text={copy.audioError} onRetry={begin} /> : <input type="range" className="audio-dock-range" min={0} max={Math.floor(audio.seconds)} step={1} value={Math.floor(time)} aria-label={copy.position}
        aria-valuetext={copy.positionValue.replace('{time}', clock(time)).replace('{total}', clock(audio.seconds))} onChange={event => move(Number(event.target.value))} />}
      <div className="audio-dock-row">
        <DockButton label={copy.back} onClick={() => move(time - 10)}><JumpMark /></DockButton>
        <DockButton label={playing ? copy.audioPause : copy.audioResume} onClick={toggle} main>{playing ? <PauseMark size={26} /> : <PlayMark size={26} />}</DockButton>
        <DockButton label={copy.forward} onClick={() => move(time + 10)}><JumpMark forward /></DockButton>
        <p className="audio-dock-time">{waiting && !failed ? <span role="status">{copy.loading}</span> : <>{clock(time)}<span> / {clock(audio.seconds)}</span></>}</p>
        {!following && block && <button type="button" className="audio-dock-follow" onClick={() => { const target = document.getElementById(`block-${block}`); if (target) reveal(target, true); setFollowing(true); }}>{copy.follow}</button>}
        <DockButton label={copy.speed.replace('{rate}', showRate)} onClick={nextRate}><span className="audio-dock-rate">{copy.speedShort.replace('{rate}', showRate)}</span></DockButton>
        <DockButton label={copy.close} onClick={stop}><Icon name="close" size={22} sun={false} /></DockButton>
      </div>
    </div>}
  </>;
}
function DockButton({ label, onClick, main = false, children }: { label: string; onClick: () => void; main?: boolean; children: ReactNode }) {
  return <button type="button" className={`audio-dock-button${main ? ' is-main' : ''}`} aria-label={label} onClick={onClick}>{children}</button>;
}

export function LessonMediaPanel({ course, lesson }: { course: ReadingCourse; lesson: ReadingLesson }) {
  const media = mediaFor(course.id, course.version, lesson.id);
  if (!media) return null;
  const { video, audio } = media;
  return <section className="lesson-media" aria-labelledby="lesson-media-title">
    <VideoPlayer key={`video-${lesson.id}`} video={video} lesson={lesson.title} />
    <AudioReader key={`audio-${lesson.id}`} audio={audio} lesson={lesson.title} course={course.title} artwork={video.poster} />
    <p className="media-note">{copy.synthetic}</p>
    <noscript><p className="media-note">{copy.noScript} <a className="text-link" href={video.light.src}>{copy.noScriptVideo.replace('{weight}', formatWeight(video.light.bytes))}</a>, <a className="text-link" href={audio.src}>{copy.noScriptAudio.replace('{weight}', formatWeight(audio.bytes))}</a></p></noscript>
  </section>;
}
