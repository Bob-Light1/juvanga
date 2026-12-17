import { PwaStatus } from './pwa/PwaStatus';
import { SupportPage } from './SupportPage';
import { OfferPage } from './OfferPage';
import { offerFor } from './content/offers.ts';
import { ProgressPage } from './ProgressPanel';
import { useEffect, useLayoutEffect, useRef, ViewTransition } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigationType } from 'react-router';
import practice from 'virtual:public-practice';
import { ExercisePage } from './ExercisePage';
import { findExercise } from './content/practice.ts';
import readers from 'virtual:public-reader';
import { LessonReader, MissingLesson } from './LessonReader';
import { lessonPath, readingLessons } from './content/reader.ts';
import { BrandWorkshop } from './BrandWorkshop';
import { ActionLink, CourseCard } from './components/ui';
import { Icon } from './components/icons';
import { LearningLoop } from './components/LearningLoop';
import { LearnerScene } from './components/illustrations';
import { ThemeSwitch } from './components/ThemeSwitch';
import { CourseProgress, courseReading } from './CourseProgress';
import { AttestationPointer, CourseAttestation } from './sharing/Sharing';
import { useProgress } from './progress/use-progress.ts';
import { showcaseCourse } from './content/showcase.ts';
import { ChallengeSection, DemoSection, HeroNext } from './home/HomeSections';
import type { CourseOverview } from './content/overview.ts';
import { coursePath } from './content/overview.ts';
import courses from 'virtual:public-overviews';
import { messages } from './i18n/index.ts';
import { getPage } from './routing';

const copy = messages.pages;

function OverviewCards() {
  if (!courses.length) return <div className="empty-catalogue state-scene"><LearnerScene pose="search" /><h3>{copy.emptyTitle}</h3><p>{copy.emptyDescription}</p><ActionLink internal href="/">{copy.backHome}</ActionLink></div>;
  return <div className="overview-grid">{courses.map(course => <CourseCard key={course.id} title={course.title} description={course.summary}
    badge={copy.free} meta={course.availability === 'coming-soon' ? `${copy.level} · ${copy.comingSoon}` : copy.level}
    href={coursePath(course)} actionLabel={copy.overview} icon="course" internal />)}</div>;
}

// JUV-120: the hero says what the free course is in figures taken from its content, then three excerpts
// let a visitor see the method work: a demo that plays in view and a one-question challenge.
function Home() {
  const featured = showcaseCourse(readers);
  return <>
    <section className="hero public-hero" aria-labelledby="home-title">
      {/* Flat children: desktop places the loop in its own column; phones keep it in the first screen, under the title. */}
      <p className="eyebrow hero-eyebrow">{copy.eyebrow}</p><h1 id="home-title">{copy.homeTitle}</h1>
      <LearningLoop caption={copy.loopCaption} labels={copy.loop} />
      <p className="intro">{copy.homeDescription}</p><HeroNext courses={readers} featured={featured} />
    </section>
    <DemoSection course={featured} />
    <ChallengeSection course={featured} />
    {/* DEC-23 removed the before/after section; lesson 3 keeps that demo. DEC-21: the card badge already says "Gratuit"; the former "Apprendre en faisant" section repeated the loop. */}
    <section className="section" aria-labelledby="featured-title"><p className="eyebrow">{copy.featuredEyebrow}</p><h2 id="featured-title">{copy.featured}</h2><OverviewCards /></section>
  </>;
}

function Catalogue() {
  return <><div className="page-intro"><p className="eyebrow">{copy.free}</p><h1>{copy.catalogueTitle}</h1><p className="intro">{copy.catalogueDescription}</p></div><section className="section" aria-labelledby="catalogue-title"><h2 id="catalogue-title">{copy.catalogueSection}</h2><OverviewCards /></section></>;
}

function CoursePage({ course }: { course: CourseOverview }) {
  const reader = readers.find(candidate => candidate.id === course.id && candidate.version === course.version);
  const first = reader && readingLessons(reader)[0];
  const state = useProgress();
  const reading = reader && courseReading(reader, state);
  // DEC-19: a returning learner continues at the first unread lesson; nothing read keeps the plain start.
  const target = reading?.readCount ? reading.firstUnread : undefined;
  const action = !reading?.readCount ? copy.start : target ? messages.progress.continue.replace('{number}', String(reading.lessons.indexOf(target) + 1)) : messages.progress.reread;
  // JUV-133: once every lesson is read, the attestation comes before the progress panel.
  const complete = Boolean(reading?.enabled && reading.lessons.length && reading.readCount === reading.lessons.length);
  return <>
    <div className="page-intro course-intro"><Link className="text-link" to="/courses">{copy.backToCatalogue}</Link><p className="eyebrow eyebrow-icon"><Icon name="course" />{copy.level}</p><h1>{course.title}</h1>{reader && <AttestationPointer course={reader} />}<p className="intro">{course.summary}</p><span className="pill">{copy.free}</span></div>
    {reader && complete && <CourseAttestation course={reader} />}
    <aside className="notice">{reader && first ? <><CourseProgress course={reader} state={state} /><ActionLink internal href={lessonPath(reader, target ?? first)} variant="secondary">{action}</ActionLink></> : <><strong>{copy.comingSoon}</strong><p>{course.availability === 'coming-soon' ? copy.comingSoonDetail : copy.readerPending}</p></>}</aside>
    {reader && !complete && <CourseAttestation course={reader} />}
    <div className="course-details"><section className="section" aria-labelledby="objectives-title"><h2 id="objectives-title">{copy.objectives}</h2><ul>{course.objectives.map(objective => <li key={objective}>{objective}</li>)}</ul></section>
    <section className="section" aria-labelledby="prerequisites-title"><h2 id="prerequisites-title">{copy.prerequisites}</h2>{course.prerequisites.length ? <ul>{course.prerequisites.map(item => <li key={item}>{item}</li>)}</ul> : <p>{copy.noPrerequisites}</p>}</section></div>
    <section className="section" aria-labelledby="programme-title"><h2 id="programme-title">{copy.programme}</h2>{course.modules.map(module => <div key={module.id}><h3>{module.title}</h3><ol className="lesson-outline">{module.lessons.map(lesson => <li key={lesson.id}>{reader && reading?.read.has(lesson.id)
      ? <><Icon name="solution" className="icon-inline icon-read" /><Link className="text-link" to={lessonPath(reader, lesson)}>{lesson.title}</Link><span className="visually-hidden"> {messages.progress.readMark}</span></>
      : <><Icon name="lesson" className="icon-inline" />{reader ? <Link className="text-link" to={lessonPath(reader, lesson)}>{lesson.title}</Link> : lesson.title}</>}</li>)}</ol></div>)}</section>
  </>;
}

function NotFound() {
  return <div className="page-intro state-scene"><LearnerScene pose="search" /><p className="eyebrow">{copy.notFoundCode}</p><h1>{copy.notFoundTitle}</h1><p className="intro">{copy.notFoundDescription}</p><ActionLink internal href="/courses">{copy.backToCatalogue}</ActionLink></div>;
}

// Scroll positions per history entry, in memory only (never stored): Back and Forward return the
// reader to where they were, for example after a look at the N1 page in the middle of a lesson.
const scrollPositions = new Map<string, number>();

function RouteEffects() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const previousPath = useRef(location.pathname);
  useEffect(() => {
    let frame = 0;
    const record = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => scrollPositions.set(location.key, window.scrollY)); };
    window.addEventListener('scroll', record, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', record); };
  }, [location.key]);
  useEffect(() => {
    const page = getPage(location.pathname, courses, readers);
    document.title = page.title;
    const values = { description: page.description, robots: __SITE_ORIGIN__ && page.indexable ? 'index, follow' : 'noindex, nofollow' };
    for (const [name, content] of Object.entries(values)) document.querySelector(`meta[name="${name}"]`)?.setAttribute('content', content);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', page.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', page.description);
    document.querySelector('link[rel="canonical"]')?.remove();
    document.querySelector('meta[property="og:url"]')?.remove();
    if (__SITE_ORIGIN__ && page.indexable) {
      const canonical = document.createElement('link');
      canonical.rel = 'canonical'; canonical.href = __SITE_ORIGIN__ + page.path; document.head.append(canonical);
      const og = document.createElement('meta'); og.setAttribute('property', 'og:url'); og.content = canonical.href; document.head.append(og);
    }
  }, [location.pathname]);
  // Layout effect: the new page must be focused and scrolled before the view transition captures it.
  useLayoutEffect(() => {
    if (previousPath.current === location.pathname) return;
    document.getElementById('main')?.focus({ preventScroll: true });
    const saved = navigationType === 'POP' ? scrollPositions.get(location.key) : undefined;
    window.scrollTo({ top: saved ?? 0, behavior: 'instant' });
    previousPath.current = location.pathname;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per page; key and type belong to that page change.
  }, [location.pathname]);
  return null;
}

function PublicLayout() {
  const page = getPage(useLocation().pathname, courses, readers);
  const freeCourse = courses.find(course => offerFor(course.id));
  const exercise = page.readingCourse && page.lesson && findExercise(practice, page.readingCourse.id, page.readingCourse.version, page.lesson.id);
  return <>
    <a className="skip-link" href="#main">{copy.skip}</a>
    <header className="header shell public-header"><Link className="brand-link" to="/" aria-label={copy.homeLink}><img className="brand-lockup-light" src="/brand/juvanga-lockup.svg" alt="" width="228" height="70" /><img className="brand-lockup-dark" src="/brand/juvanga-lockup-dark.svg" alt="" width="228" height="70" /></Link>
      <nav aria-label={copy.navigation} className="main-nav"><NavLink to="/" end><Icon name="home" />{copy.home}</NavLink><NavLink to="/courses"><Icon name="course" />{copy.catalogue}</NavLink><NavLink to="/progress"><Icon name="progress" />{copy.progress}</NavLink></nav></header>
    <main id="main" className="shell public-main" tabIndex={-1}>
      <PwaStatus />
      {/* JUV-118: React cross-fades page changes where the browser supports view transitions; others swap instantly. */}
      <ViewTransition default="juv-page"><div className="page-view">{page.kind === 'offer' ? <OfferPage backTo={freeCourse && coursePath(freeCourse)} /> : page.kind === 'help' || page.kind === 'privacy' || page.kind === 'feedback' ? <SupportPage kind={page.kind} /> : page.kind === 'progress' ? <ProgressPage courses={readers} /> : page.kind === 'exercise' && page.readingCourse && page.lesson && exercise ? <ExercisePage key={page.path} course={page.readingCourse} lesson={page.lesson} exercise={exercise} /> : page.kind === 'lesson' && page.readingCourse && page.lesson ? <LessonReader key={page.path} course={page.readingCourse} lesson={page.lesson} /> : page.kind === 'missing-lesson' ? <MissingLesson /> : page.kind === 'home' ? <Home /> : page.kind === 'catalogue' ? <Catalogue /> : page.course ? <CoursePage course={page.course} /> : <NotFound />}</div></ViewTransition>
    </main><footer className="shell footer"><span>{copy.brand}</span><span>{copy.tagline}</span><nav aria-label={messages.support.helpLabel}><Link className="text-link" to="/help">{messages.support.helpLabel}</Link><Link className="text-link" to="/privacy">{messages.support.privacyLabel}</Link><Link className="text-link" to="/feedback">{messages.support.feedbackLabel}</Link></nav><ThemeSwitch /></footer>
  </>;
}

export function App() {
  return <><RouteEffects /><Routes>
    <Route path="/workshop" element={<BrandWorkshop />} />
    <Route path="/" element={<PublicLayout />} />
    <Route path="/courses" element={<PublicLayout />} />
    <Route path="/courses/:slug" element={<PublicLayout />} />
    <Route path="*" element={<PublicLayout />} />
  </Routes></>;
}
