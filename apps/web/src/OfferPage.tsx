import { Link, useLocation, useNavigate } from 'react-router';
import { ActionLink } from './components/ui';
import { Icon } from './components/icons';
import { supportEmail } from './contact.ts';
import { n1Prices, returnPath } from './content/offers.ts';
import { formatXaf, messages } from './i18n/index.ts';

const copy = messages.offer;

// DEC-16: an honest presentation of N1. Nothing is on sale; the only action is a waitlist e-mail.
export function OfferPage({ backTo }: { backTo?: string }) {
  const location = useLocation();
  const navigate = useNavigate();
  const from = returnPath(location.state);
  // Coming from a lesson, "back" is a real Back: the browser returns to the same scroll position.
  const back = from
    ? <Link className="text-link back-link" to={from} onClick={event => { if (location.key !== 'default') { event.preventDefault(); navigate(-1); } }}>{copy.backToReading}</Link>
    : backTo && <Link className="text-link back-link" to={backTo}>{copy.backToCourse}</Link>;
  const mail = `mailto:${supportEmail}?subject=${encodeURIComponent(copy.mailSubject)}&body=${encodeURIComponent(copy.mailBody)}`;
  return <article className="page-intro offer-page" aria-labelledby="offer-title">
    {back}
    <p className="eyebrow eyebrow-icon"><Icon name="course" />{copy.eyebrow}</p>
    <h1 id="offer-title">{copy.title}</h1>
    <p className="intro">{copy.intro}</p>
    <aside className="notice"><span className="band-glow" aria-hidden="true" /><p>{copy.status}</p></aside>
    <section aria-labelledby="offer-what"><h2 id="offer-what">{copy.whatTitle}</h2><ul className="offer-list">{copy.what.map(item => <li key={item}><span className="medallion"><Icon name="solution" /></span>{item}</li>)}</ul></section>
    <section aria-labelledby="offer-format"><h2 id="offer-format">{copy.formatTitle}</h2><ul className="check-list">{copy.format.map(item => <li key={item}>{item}</li>)}</ul></section>
    <section className="offer-pricing" aria-labelledby="offer-prices"><h2 id="offer-prices">{copy.pricesTitle}</h2>
      <dl className="offer-prices">{copy.prices.map((label, index) => <div key={label}><dt>{label}</dt><dd>{formatXaf(n1Prices[index])} {copy.taxShort}</dd></div>)}</dl>
      <p className="field-hint">{copy.taxNote}</p>
    </section>
    <p><ActionLink href={mail} arrow>{copy.action}</ActionLink></p>
    <p>{copy.emailFallback} <span translate="no">{supportEmail}</span></p>
    <p className="field-hint">{copy.privacy.split('{link}').map((part, index) => index ? [<Link key="link" className="text-link" to="/privacy">{copy.privacyLink}</Link>, part] : part)}</p>
    <p className="field-hint">{copy.independence}</p>
  </article>;
}
