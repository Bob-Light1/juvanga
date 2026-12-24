import { Icon, type IconName } from '../components/icons';

const objects: IconName[] = ['mail', 'task', 'calendar', 'chat'];

// JUV-143 (owner request, 2026-12-24): the everyday papers of an office fly in around the title, settle in order and are
// ticked off one after the other. It plays once, in about two seconds, each time the first step is shown. Decorative.
export function TitleScene() {
  return <div className="title-scene" aria-hidden="true">{objects.map(name => <span key={name} className="title-object">
    <Icon name={name} size={26} /><svg className="title-tick" viewBox="0 0 20 20" width="20" height="20" focusable="false"><circle cx="10" cy="10" r="9" /><path d="M6 10.4l2.8 2.8L14.2 7.4" pathLength={1} /></svg>
  </span>)}</div>;
}
