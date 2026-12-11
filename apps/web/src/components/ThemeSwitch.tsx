import { messages } from '../i18n/index.ts';
import { useHydrated } from '../lesson/use-hydrated';
import { chooseTheme, themeChoices, useTheme, type ThemeChoice } from '../theme/theme.ts';
import { Icon } from './icons';

const copy = messages.pages;
const labels: Record<ThemeChoice, string> = { auto: copy.themeAuto, light: copy.themeLight, dark: copy.themeDark };

// JUV-124 (DEC-20): a native radio group in the footer of every public page. Owner review, 2026-12-11: each
// option shows an icon instead of a word. The word stays as the option's accessible name and as a mouse tooltip.
// It needs JavaScript, so the prerendered page keeps its place but hides it until React runs: nothing moves,
// and no dead control shows.
export function ThemeSwitch() {
  const hydrated = useHydrated();
  const choice = useTheme();
  return <fieldset className="theme-switch" data-ready={hydrated || undefined}>
    <legend>{copy.themeLegend}</legend>
    <div className="theme-options">
      {themeChoices.map(value => <label key={value} title={labels[value]}>
        <input type="radio" name="theme" value={value} checked={choice === value} onChange={() => chooseTheme(value)} />
        <Icon name={`theme-${value}`} sun={false} /><span className="visually-hidden">{labels[value]}</span>
      </label>)}
    </div>
  </fieldset>;
}
