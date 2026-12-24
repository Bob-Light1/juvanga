import { renderToString } from 'react-dom/server';
import { MotionConfig } from 'motion/react';
import { StaticRouter } from 'react-router';
import { App } from './App';
import practice from 'virtual:public-practice';
import readers from 'virtual:public-reader';
import courses from 'virtual:public-overviews';
import { exercisePath, exercisePaths } from './content/practice.ts';
import { coursePath } from './content/overview.ts';
import { latestReadingCourses, lessonPath, readingLessons } from './content/reader.ts';
import { getPage, publicPaths, readerAliases } from './routing';
import { offerPath } from './content/offers.ts';
import { LearnerScene } from './components/illustrations';

export const mediaPaths = readers.flatMap(course => course.modules.flatMap(module => module.lessons.flatMap(lesson => [...lesson.blocks, ...lesson.example].flatMap(block => block.type === 'image' ? [block.src] : []))));
mediaPaths.push(...practice.flatMap(course => course.lessons.flatMap(lesson => [...(lesson.exercise.activity ?? []), ...lesson.exercise.workedSolution].flatMap(block => block.type === 'image' ? [block.src] : []))));
export const paths = publicPaths(courses, readers);
export const extraPaths = [...readerAliases(readers), ...exercisePaths(readers), '/progress', offerPath];
// JUV-138: pages the worker keeps by itself for offline reading, in reading order; the current version of each course only.
export const offlinePaths = ['/', '/courses', ...courses.map(coursePath), ...latestReadingCourses(readers).flatMap(course => readingLessons(course).flatMap(lesson => [lessonPath(course, lesson), exercisePath(course, lesson)])), '/help', '/privacy', '/feedback'];
// The standalone offline page is written by scripts/pwa.mjs; it reuses the same decorative drawing.
export const offlineArt = renderToString(<LearnerScene pose="offline" />);
export function render(path: string) {
  return {
    page: getPage(path, courses, readers),
    html: renderToString(<MotionConfig reducedMotion="user"><StaticRouter location={path}><App /></StaticRouter></MotionConfig>),
  };
}
