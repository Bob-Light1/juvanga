// JUV-121: sharing opens the learner's own app with a prepared text; Juvanga sends nothing itself.
export function whatsappHref(text: string, url: string) {
  return `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
}

/** Starts a download of a file built on the device. */
export function saveFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** The native share sheet; a closed sheet is not an error. Returns false when sharing failed. */
export async function nativeShare(data: ShareData) {
  try { await navigator.share(data); return true; }
  catch (error) { return error instanceof DOMException && error.name === 'AbortError'; }
}
