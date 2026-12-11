import { messages } from '../i18n/index.ts';
import { useHydrated } from '../lesson/use-hydrated';
import { chooseTheme, themeChoices, useTheme, type ThemeChoice } from '../theme/theme.ts';

const copy = messages.pages;
const labels: Record<ThemeChoice, string> = { auto: copy.themeAuto, light: copy.themeLight, dark: copy.themeDark };

// JUV-124 (DEC-20): a native radio group in the footer of every public page. It needs JavaScript, so the
// prerendered page keeps its place but hides it until React runs: nothing moves, and no dead control shows.
export function ThemeSwitch() {
  const hydrated = useHydrated();
  const choice = useTheme();
  return <fieldset className="theme-switch" data-ready={hydrated || undefined}>
    <legend>{copy.themeLegend}</legend>
    <div className="theme-options">
      {themeChoices.map(value => <label key={value}>
        <input type="radio" name="theme" value={value} checked={choice === value} onChange={() => chooseTheme(value)} />{labels[value]}
      </label>)}
    </div>
  </fieldset>;
}
