// Approximate word times, to compose pictures before a voice exists. The voice step writes the same structure.
import { parseLine } from './script-parser.js';

export function estimate(script, rate = 13.5) {
  let time = .5;
  const scenes = script.scenes.map(scene => {
    const start = scene === script.scenes[0] ? 0 : time - .1, cues = {}, lines = [];
    for (const entry of scene.say) {
      const line = parseLine(entry);
      if (line.pause) { time += line.pause; continue; }
      lines.push({ voice: line.voice, words: line.words.map(word => {
        const from = time;
        time += Math.max(.14, word.spoken.length / rate) + (/[.!?…,;:]/.test(word.shown.slice(-2)) ? .12 : 0);
        for (const cue of word.cues) cues[cue] = from;
        return { shown: word.shown, start: from, end: time - .03 };
      }) });
      time += .32;
    }
    return { id: scene.id, start, end: time, cues, lines };
  });
  scenes.forEach((scene, index) => { scene.end = scenes[index + 1]?.start ?? time; });
  const levelRate = 30, level = Array.from({ length: Math.ceil(time * levelRate) }, (_, index) => {
    const at = index / levelRate, speaking = scenes.some(scene => scene.lines.some(line => line.words.some(word => at >= word.start && at < word.end)));
    return speaking ? .35 + .35 * Math.abs(Math.sin(at * 13)) : 0;
  });
  return { duration: time, scenes, levelRate, level };
}
