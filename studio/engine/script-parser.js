// Reads the narration markup. Shared by the stage (browser) and the voice step (Node.js).
/**
 * Narration markup, in each entry of a scene's `say`:
 *   "Texte lu [repere]et montré"   [repere] names the moment the next word is spoken
 *   "à {16 h|seize heures}"        shown one way, spoken another
 *   { voice: 'user', text: '…' }   another speaker
 *   0.6                            a silence, in seconds
 */
export function parseLine(entry) {
  if (typeof entry === 'number') return { pause: entry };
  const { voice = 'narrator', text } = typeof entry === 'string' ? { text: entry } : entry;
  const words = [];
  let pending = [];
  // Cues and spoken forms are cut out first; what remains is split on spaces.
  for (const piece of text.split(/(\[[a-z0-9-]+\]|\{[^}]+\})/i).filter(Boolean)) {
    const cue = piece.match(/^\[([a-z0-9-]+)\]$/i);
    if (cue) { pending.push(cue[1]); continue; }
    const pair = piece.match(/^\{([^|}]+)\|([^}]+)\}$/);
    const chunks = pair ? [{ shown: pair[1], spoken: pair[2], glue: false }] : piece.split(/(\s+)/).filter(Boolean).filter(chunk => !/^\s+$/.test(chunk)).map(chunk => ({ shown: chunk, spoken: chunk }));
    const starts = /^\s/.test(piece);
    chunks.forEach((chunk, index) => {
      // Punctuation stuck to a spoken form, such as {16 h|seize heures}, belongs to the same word.
      const stuck = index === 0 && !starts && words.length && !pending.length && words.open && (pair || /^[.,;:!?…»)]/.test(chunk.shown));
      if (stuck) { words.at(-1).shown += chunk.shown; words.at(-1).spoken += chunk.spoken; }
      // French signs preceded by a space stay with the word before them.
      else if (/^[:;!?»]+[.,]?$/.test(chunk.shown) && words.length) { words.at(-1).shown += '\u00a0' + chunk.shown; words.at(-1).spoken += ' ' + chunk.spoken; }
      else { words.push({ shown: chunk.shown, spoken: chunk.spoken, cues: pending }); pending = []; }
    });
    words.open = !/\s$/.test(piece);
  }
  // An opening « stays with the word after it.
  for (let index = 0; index < words.length - 1; index++) if (words[index].shown === '«') {
    words[index + 1].shown = '«\u00a0' + words[index + 1].shown; words[index + 1].cues = [...words[index].cues, ...words[index + 1].cues]; words.splice(index--, 1);
  }
  return { voice, words, spoken: words.map(word => word.spoken).join(' ') };
}
