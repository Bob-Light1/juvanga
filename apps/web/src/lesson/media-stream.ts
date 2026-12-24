import type { MediaFile } from '../content/lesson-media.ts';

// JUV-145 (ADR-019). The host answers every request with the whole file, never with the byte ranges that Safari asks for
// and that moving inside a file needs. The player therefore reads the file itself: piece by piece where the browser takes
// media in pieces, so that it starts at once; otherwise whole, before it starts. Nothing is requested before play.

declare global { interface Window { ManagedMediaSource?: typeof MediaSource } }

const answers = new Map<string, boolean>();
function reads({ type }: MediaFile): boolean {
  const known = answers.get(type) ?? Boolean(document.createElement('video').canPlayType(type));
  answers.set(type, known);
  return known;
}
/** The first copy that this browser can read. H.264 and AAC need a licence and some browsers leave them out, such as Opera on Linux. */
export const readable = <File extends MediaFile>(...copies: File[]): File | undefined => copies.find(reads);

function pieces(type: string): MediaSource | undefined {
  // iPhones only have the managed kind.
  const Kind = window.MediaSource ?? window.ManagedMediaSource;
  return Kind?.isTypeSupported(type) ? new Kind() : undefined;
}
const once = (target: EventTarget, event: string, signal: AbortSignal) => new Promise<void>((resolve, reject) => {
  target.addEventListener(event, () => resolve(), { once: true, signal });
  target.addEventListener('error', () => reject(new Error('Media refused')), { once: true, signal });
  signal.addEventListener('abort', () => reject(signal.reason), { once: true });
});

/** progressive: playback starts before the end of the download. */
export type Stream = { progressive: boolean; done: Promise<void>; close: () => void };

/** Fills the element with the file. Call it inside the learner's gesture, then play() right away. */
export function openStream(element: HTMLMediaElement, file: MediaFile, seconds: number, onShare: (share: number) => void): Stream {
  const control = new AbortController(), { signal } = control;
  const media = pieces(file.type);
  let address = '';
  const show = (source: Blob | MediaSource) => { address = URL.createObjectURL(source); element.src = address; };
  if (media) { element.disableRemotePlayback = true; show(media); }

  const done = (async () => {
    const [response] = await Promise.all([fetch(file.src, { signal, credentials: 'omit' }), media && media.readyState !== 'open' ? once(media, 'sourceopen', signal) : undefined]);
    if (!response.ok || !response.body) throw new Error(`Media unavailable: ${response.status}`);
    const buffer = media?.addSourceBuffer(file.type);
    if (media) media.duration = seconds;
    const whole: BlobPart[] = [], reader = response.body.getReader();
    for (let received = 0; ;) {
      const { done: finished, value } = await reader.read();
      if (finished) break;
      received += value.byteLength;
      onShare(Math.min(1, received / file.bytes));
      if (!buffer) { whole.push(value); continue; }
      const added = once(buffer, 'updateend', signal);
      added.catch(() => { /* Reported below, or by appendBuffer itself. */ });
      buffer.appendBuffer(value);
      await added;
      // The first picture may start a few hundredths of a second late: some browsers would wait there forever.
      const { buffered } = element;
      if (buffered.length && element.currentTime < buffered.start(0)) element.currentTime = buffered.start(0);
    }
    if (media?.readyState === 'open') media.endOfStream();
    if (!media) show(new Blob(whole, { type: file.type.split(';')[0] }));
  })();

  return {
    progressive: Boolean(media), done,
    close() {
      control.abort();
      element.pause(); element.removeAttribute('src'); element.load();
      if (address) URL.revokeObjectURL(address);
    },
  };
}
