import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const width = 960;
const height = 146;
const frame = { left: 12, top: 5, width: 936, height: 46 };
const radius = frame.height / 2;
const trackInset = 9;
const trackWidth = frame.width - 2 * trackInset;
const trackHeight = frame.height - 2 * trackInset;
const outline = [17, 12, 25];
const innerRim = [47, 28, 36];
const gold = [
  [0, [255, 248, 185]],
  [0.24, [255, 230, 103]],
  [0.5, [242, 188, 55]],
  [0.73, [187, 117, 33]],
  [1, [255, 217, 97]],
];
const empty = [
  [0, [29, 15, 35]],
  [0.4, [71, 26, 54]],
  [1, [36, 16, 36]],
];
const cyan = [
  [0, [185, 255, 252]],
  [0.23, [80, 235, 253]],
  [0.48, [26, 194, 237]],
  [0.75, [15, 153, 211]],
  [1, [13, 108, 164]],
];
const highlight = [216, 255, 255];

function clamp(value) {
  return Math.max(0, Math.min(1, value));
}

function mix(from, to, amount) {
  return from.map((color, index) => color + (to[index] - color) * amount);
}

function gradient(stops, at) {
  const upper = stops.findIndex(([position]) => position >= at);
  if (upper === 0) return stops[0][1];
  const [start, from] = stops[upper - 1];
  const [end, to] = stops[upper];
  return mix(from, to, (at - start) / (end - start));
}

function capsuleDistance(x, y) {
  const endOffset = Math.max(0, frame.left + radius - x, x - (frame.left + frame.width - radius));
  return Math.hypot(endOffset, y - frame.top - radius) - radius;
}

function paintBar(image, fraction) {
  const fillEnd = frame.left + trackInset + trackWidth * clamp(fraction);
  for (let y = 0; y < frame.top + frame.height + 8; y++) {
    const py = y + 0.5;
    const frameColor = gradient(gold, clamp((py - frame.top) / frame.height));
    const trackPosition = clamp((py - frame.top - trackInset) / trackHeight);
    const trackColor = gradient(empty, trackPosition);
    const fillColor = gradient(cyan, trackPosition);

    for (let x = 0; x < width; x++) {
      const px = x + 0.5;
      const edge = capsuleDistance(px, py);
      const bodyAlpha = clamp(0.5 - edge);
      const shadowAlpha = 0.55 * clamp((3 - capsuleDistance(px, py - 4)) / 4);
      const opacity = bodyAlpha + shadowAlpha * (1 - bodyAlpha);
      if (!opacity) continue;

      const goldRim = mix(outline, frameColor, clamp(-edge - 2));
      const bezel = mix(goldRim, innerRim, clamp(-edge - 6.8));
      let surface = trackColor;
      const filled = clamp(fillEnd - x);
      if (edge < -trackInset && filled) {
        const band = (x + 2 * y) % 119;
        const glint = 0.17 * clamp(Math.min(band - 25, 81 - band) / 9);
        surface = mix(trackColor, mix(fillColor, highlight, glint), filled);
      }

      const body = mix(bezel, surface, clamp(-edge - trackInset));
      const color = mix(outline, body, bodyAlpha / opacity);
      const offset = (y * width + x) * 4;
      image.data.set(color.map(Math.round), offset);
      image.data[offset + 3] = Math.round(opacity * 255);
    }
  }
}

function loadGlyph(character) {
  const filename = character === '%' ? 'percent' : character;
  const image = PNG.sync.read(readFileSync(new URL(`./assets/rank-digits/${filename}.png`, import.meta.url)));
  let left = image.width;
  let right = 0;
  let top = image.height;
  let bottom = 0;
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      if (image.data[(y * image.width + x) * 4 + 3] === 0) continue;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y + 1);
    }
  }
  return { image, left, top, width: right - left, height: bottom - top };
}

const digits = new Map(Array.from('0123456789%', (character) => [character, loadGlyph(character)]));

function paintPercent(image, percent) {
  const glyphs = Array.from(`${percent}%`, (character) => digits.get(character));
  const gap = 3;
  const labelWidth = glyphs.reduce((total, glyph) => total + glyph.width, gap * (glyphs.length - 1));
  let x = Math.round((width - labelWidth) / 2);
  for (const glyph of glyphs) {
    PNG.bitblt(glyph.image, image, glyph.left, glyph.top, glyph.width, glyph.height, x, height - 5 - glyph.height);
    x += glyph.width + gap;
  }
}

export function renderRankProgress(fraction, percent) {
  const image = new PNG({ width, height });
  paintBar(image, fraction);
  paintPercent(image, percent);
  return PNG.sync.write(image);
}
