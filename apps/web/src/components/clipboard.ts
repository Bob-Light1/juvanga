// The Clipboard API exists only in secure contexts (HTTPS or localhost). A phone reading the draft preview over the local
// network, or an older browser, falls back to the legacy copy command on a selected field.
export async function copyText(text: string): Promise<boolean> {
  if (window.isSecureContext && navigator.clipboard) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* Try the fallback below. */ }
  }
  const focused = document.activeElement as HTMLElement | null;
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.className = 'visually-hidden';
  document.body.append(field);
  field.select();
  let copied: boolean;
  try { copied = document.execCommand('copy'); } catch { copied = false; }
  field.remove();
  focused?.focus({ preventScroll: true });
  return copied;
}
