import { Link } from 'react-router';
import { Icon } from './icons';
import { formatDuration, messages } from '../i18n/index.ts';

export type PathLesson = { id: string; title: string; minutes?: number; hook?: string };

// JUV-136: the lessons of a course as one path of numbered steps. The course page links each lesson and shows its
// published opening question; the course card shows the same path as a plain preview, without more tab stops.
export function LessonPath({ lessons, start = 1, read, href, hooks = false }: {
  lessons: readonly PathLesson[]; start?: number; read?: ReadonlySet<string>; href?: (lesson: PathLesson) => string; hooks?: boolean;
}) {
  return <ol className={`lesson-outline${href ? ' lesson-outline-linked' : ''}`} start={start}>{lessons.map((lesson, index) => {
    const done = read?.has(lesson.id);
    return <li key={lesson.id} data-read={done || undefined}>
      <span className="path-step" aria-hidden="true">{done ? <Icon name="check" size={22} sun={false} /> : start + index}</span>
      <div className="path-text">
        {href ? <Link className="path-link" to={href(lesson)}>{lesson.title}</Link> : <span className="path-link">{lesson.title}</span>}
        {done && <span className="visually-hidden"> {messages.progress.readMark}</span>}
        {hooks && lesson.hook && <p className="path-hook">{lesson.hook}</p>}
      </div>
      {lesson.minutes !== undefined && <span className="path-minutes">{formatDuration(lesson.minutes)}</span>}
    </li>;
  })}</ol>;
}
