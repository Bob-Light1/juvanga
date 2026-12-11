import test from 'node:test';
import assert from 'node:assert/strict';
import { clampScale, clampView, viewLimits, zoomAt } from '../apps/web/src/lesson/image-view.ts';

// JUV-123 image viewer geometry (owner request, 2026-12-11).
const phone = { width: 390, height: 640 };
const screenshot = { width: 1100, height: 575 };

test('the fitted view shows the whole image and zoom reaches at least twice the natural size', () => {
  const limits = viewLimits(phone, screenshot);
  assert.equal(limits.fit, 390 / 1100);
  assert.equal(limits.max, 2);
  const wide = viewLimits({ width: 1280, height: 700 }, screenshot);
  assert.equal(wide.fit, 1280 / 1100);
  assert.equal(wide.max, wide.fit * 4);
  assert.equal(clampScale(0.01, limits), limits.fit);
  assert.equal(clampScale(9, limits), 2);
});

test('an image smaller than the stage stays centered and a larger one never leaves a gap', () => {
  const limits = viewLimits(phone, screenshot);
  const fitted = clampView({ scale: limits.fit, x: 80, y: -40 }, phone, screenshot, limits);
  assert.equal(fitted.x, 0);
  assert.equal(fitted.y, (640 - 575 * limits.fit) / 2);
  // At natural size the image is wider than the phone but not taller: it pans sideways and stays centered vertically.
  const natural = clampView({ scale: 1, x: 50, y: 10 }, phone, screenshot, limits);
  assert.deepEqual(natural, { scale: 1, x: 0, y: (640 - 575) / 2 });
  const far = clampView({ scale: 2, x: -5000, y: -5000 }, phone, screenshot, limits);
  assert.deepEqual(far, { scale: 2, x: 390 - 2200, y: 640 - 1150 });
});

test('zooming keeps the image point under the finger or cursor in place', () => {
  const start = { scale: 0.5, x: 10, y: 20 };
  const point = { x: 200, y: 300 };
  const before = { x: (point.x - start.x) / start.scale, y: (point.y - start.y) / start.scale };
  const next = zoomAt(start, 1.25, point);
  assert.equal(next.scale, 1.25);
  assert.ok(Math.abs(next.x + before.x * next.scale - point.x) < 1e-9);
  assert.ok(Math.abs(next.y + before.y * next.scale - point.y) < 1e-9);
});
