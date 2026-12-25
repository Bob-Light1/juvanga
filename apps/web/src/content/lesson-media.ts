import manifest from './lesson-media.json' with { type: 'json' };

// JUV-145 (ADR-019): the video and the audio reading of each lesson. They restate a published lesson, so they live in app
// code, keyed by course version, and can be replaced without a new version of the immutable course document.
// studio/publish.mjs writes the JSON file; never edit it by hand.
export type MediaFile = { src: string; type: string; bytes: number };
export type VideoFile = MediaFile & { width: number; height: number };
export type LessonVideo = {
  seconds: number;
  poster: { src: string; width: number; height: number };
  light: VideoFile;
  high: VideoFile;
  // The same film in open formats, for the browsers that cannot read the two others.
  open: VideoFile;
  // Who speaks: the guide, the learner's request or the assistant's answer.
  transcript: { voice: 'narrator' | 'user' | 'bot'; text: string }[];
};
// When the voice reaches each block of the page; null between two blocks.
export type LessonAudio = MediaFile & { open: MediaFile; seconds: number; blocks: [block: string | null, start: number][] };
export type LessonMedia = { video: LessonVideo; audio: LessonAudio };
type Manifest = { courses: Record<string, { version: number; lessons: Record<string, LessonMedia> }> };

const { courses } = manifest as unknown as Manifest;

export function mediaFor(courseId: string, version: number, lessonId: string): LessonMedia | undefined {
  const course = courses[courseId];
  return course?.version === version ? course.lessons[lessonId] : undefined;
}

/** The block being read at this moment. */
export function blockAt(blocks: LessonAudio['blocks'], time: number): string | null {
  let current: string | null = null;
  for (const [block, start] of blocks) { if (start > time) break; current = block; }
  return current;
}
