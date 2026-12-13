// JUV-121: the course attestation is drawn on the learner's device. The typed name only lives in this
// drawing and in the page's memory; it is never stored or sent (DEC-19).
export const attestationSize = { width: 1080, height: 1350 } as const;

// Light-theme brand values from packages/design/tokens.css: the image keeps one look in both themes.
const colors = { sand: '#FBF3E4', night: '#14213D', gold: '#F5B82E', leaf: '#1F7A5C', muted: '#4B5563', white: '#FFFFFF' };
const display = 'Fraunces, Georgia, serif';
const body = 'Inter, Arial, sans-serif';

export type AttestationText = {
  eyebrow: string; name: string; statement: string; course: string; date: string; notice: string;
};

type Measure = (text: string) => number;

/**
 * Greedy word wrap on plain spaces: non-breaking spaces keep « », : and their words together.
 * With `breakWords`, a word wider than a whole line, such as a long name typed without spaces (JUV-130),
 * is cut between characters instead of running off the image.
 */
export function wrapText(text: string, maxWidth: number, measure: Measure, breakWords = false): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ').filter(Boolean)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && measure(candidate) > maxWidth) { lines.push(line); line = word; } else line = candidate;
    // Only a single word can overflow here: keep the longest start that fits and carry on with the rest.
    while (breakWords && measure(line) > maxWidth && Array.from(line).length > 1) {
      const characters = Array.from(line);
      let fit = characters.length - 1;
      while (fit > 1 && measure(characters.slice(0, fit).join('')) > maxWidth) fit -= 1;
      lines.push(characters.slice(0, fit).join(''));
      line = characters.slice(fit).join('');
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * The largest size from `sizes` whose wrap fits within `maxLines` and the width. Whole words are tried at
 * every size first; cutting inside a word is the last resort.
 */
export function fitText(text: string, maxWidth: number, maxLines: number, sizes: number[], measureAt: (size: number) => Measure) {
  for (const breakWords of [false, true]) {
    for (const size of sizes) {
      const measure = measureAt(size);
      const lines = wrapText(text, maxWidth, measure, breakWords);
      if (lines.length <= maxLines && lines.every(line => measure(line) <= maxWidth)) return { size, lines };
    }
  }
  const size = sizes[sizes.length - 1];
  return { size, lines: wrapText(text, maxWidth, measureAt(size), true) };
}

// A rounded rectangle path drawn with arcTo, which every canvas supports; roundRect needs Safari 16 (JUV-130).
function roundedRect(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement | undefined>(resolve => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(undefined);
    image.src = src;
  });
}

// The course sun with every ray lit, as on the course page once every lesson is read.
function drawSun(context: CanvasRenderingContext2D, x: number, y: number, rays: number) {
  context.save();
  context.translate(x, y);
  context.strokeStyle = colors.gold;
  context.lineCap = 'round';
  context.lineWidth = 14;
  for (let index = 0; index < rays; index += 1) {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / rays;
    context.beginPath();
    context.moveTo(Math.cos(angle) * 78, Math.sin(angle) * 78);
    context.lineTo(Math.cos(angle) * 118, Math.sin(angle) * 118);
    context.stroke();
  }
  context.fillStyle = colors.gold;
  context.beginPath();
  context.arc(0, 0, 56, 0, 2 * Math.PI);
  context.fill();
  context.restore();
}

export async function drawAttestation(canvas: HTMLCanvasElement, text: AttestationText, lessons: number) {
  const { width, height } = attestationSize;
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not available');
  await Promise.all([`700 96px ${display}`, `600 56px ${display}`, `400 34px ${body}`, `700 28px ${body}`]
    .map(font => document.fonts?.load(font).catch(() => undefined)));
  const logo = await loadImage('/brand/juvanga-lockup.svg');
  const margin = 96, inner = width - margin * 2;
  const measureAt = (weight: number, family: string) => (size: number) => {
    context.font = `${weight} ${size}px ${family}`;
    return (value: string) => context.measureText(value).width;
  };

  context.fillStyle = colors.sand;
  context.fillRect(0, 0, width, height);
  context.save();
  roundedRect(context, 48, 48, width - 96, height - 96, 40);
  context.clip();
  context.fillStyle = colors.white;
  context.fillRect(48, 48, width - 96, height - 96);
  context.fillStyle = colors.leaf;
  context.fillRect(48, 48, width - 96, 14);
  context.restore();

  if (logo) context.drawImage(logo, margin, 120, 300, 300 * (logo.naturalHeight / logo.naturalWidth || 0.3));
  drawSun(context, width - margin - 118, 230, lessons);

  context.textBaseline = 'alphabetic';
  context.fillStyle = colors.leaf;
  context.font = `700 28px ${body}`;
  context.letterSpacing = '4px';
  context.fillText(text.eyebrow.toUpperCase(), margin, 470);
  context.letterSpacing = '0px';

  let y = 580;
  // 44 px is only reached by names that fit no larger size on two lines, such as a long name without spaces.
  const name = fitText(text.name, inner, 2, [96, 84, 72, 60, 52, 44], measureAt(700, display));
  context.fillStyle = colors.night;
  context.font = `700 ${name.size}px ${display}`;
  for (const line of name.lines) { context.fillText(line, margin, y); y += name.size * 1.15; }

  y += 24;
  context.font = `400 34px ${body}`;
  context.fillStyle = colors.muted;
  for (const line of wrapText(text.statement, inner, measureAt(400, body)(34))) { context.fillText(line, margin, y); y += 48; }

  y += 40;
  const course = fitText(text.course, inner, 3, [56, 50, 44], measureAt(600, display));
  context.fillStyle = colors.night;
  context.font = `600 ${course.size}px ${display}`;
  for (const line of course.lines) { context.fillText(line, margin, y); y += course.size * 1.2; }

  y += 24;
  context.font = `700 30px ${body}`;
  context.fillStyle = colors.night;
  context.fillText(text.date, margin, y);

  context.font = `400 26px ${body}`;
  context.fillStyle = colors.muted;
  const notice = wrapText(text.notice, inner, measureAt(400, body)(26));
  let noticeY = height - 120 - (notice.length - 1) * 38;
  for (const line of notice) { context.fillText(line, margin, noticeY); noticeY += 38; }
}
