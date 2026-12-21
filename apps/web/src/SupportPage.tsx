import { Link } from 'react-router';
import { messages } from './i18n/index.ts';
import { LearnerScene } from './components/illustrations.tsx';
import { ActionLink } from './components/ui.tsx';
// Contact identifiers are not translated or pseudo-localized.
import { supportEmail } from './contact.ts';

const copy = messages.support;
export function SupportPage({ kind }: { kind: 'help' | 'privacy' | 'feedback' }) {
  const sections = kind === 'help' ? copy.helpSections : kind === 'privacy' ? copy.privacySections : [];
  return <article className="support-page">
    <div className={kind === 'privacy' ? undefined : 'page-hero'}><div className="page-intro"><h1>{copy[`${kind}Title`]}</h1><p className="intro">{copy[`${kind}Description`]}</p></div>
      {kind !== 'privacy' && <LearnerScene pose={kind === 'help' ? 'search' : 'notebook'} size={280} className="page-hero-art" />}</div>
    {kind === 'privacy' && <aside className="notice"><p><strong>{copy.privacySummaryLabel}</strong> {copy.privacySummary}</p></aside>}
    {sections.length > 0 && <div className={`support-sections support-sections-${kind}`}>{sections.map(section => <section key={section.title}><h2>{section.title}</h2><p>{section.text}</p></section>)}</div>}
    {kind === 'feedback' ? <>
      <p>{copy.feedbackInstructions}</p>
      <p><ActionLink href={`mailto:${supportEmail}`} arrow>{copy.emailAction}</ActionLink></p>
      <p>{copy.emailDelivery}</p>
      <p>{copy.emailFallback} <span translate="no">{supportEmail}</span></p>
      <p>{copy.feedbackRetention}</p>
      <p>{copy.sensitiveWarning}</p>
    </> : kind === 'privacy' && <>
      <p>{copy.emailRetention}</p>
      <p><a className="text-link" href="https://policies.google.com/privacy?hl=fr">{copy.emailProviderPrivacy}</a></p>
    </>}
    <p className="support-links">{kind !== 'feedback' && <><Link className="text-link" to="/feedback">{copy.emailContact}</Link><Link className="text-link" to="/progress">{copy.progressLink}</Link></>}
      <Link className="text-link" to="/courses">{messages.pages.backToCatalogue}</Link></p>
  </article>;
}
