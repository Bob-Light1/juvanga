// Writes the parsed narration for the voice step: node studio/export.mjs <work directory>
import fs from 'node:fs';
import path from 'node:path';
import { parseLine } from './engine/script-parser.js';
import { lessons } from './script.js';
const work = process.argv[2];
fs.mkdirSync(work, { recursive: true });
const parsed = lessons.map(lesson => ({ number: lesson.number, id: lesson.id, short: lesson.short, scenes: lesson.scenes.map(scene => ({ id: scene.id, palette: scene.palette, lines: scene.say.map(parseLine) })) }));
fs.writeFileSync(path.join(work, 'script.json'), JSON.stringify(parsed, null, 1));
console.log(`${parsed.length} lessons, ${parsed.flatMap(lesson => lesson.scenes.flatMap(scene => scene.lines.filter(line => line.words))).length} sentences`);
