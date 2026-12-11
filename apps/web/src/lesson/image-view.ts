// Geometry of the JUV-123 image viewer. The image is laid out at its natural size from the stage's top-left
// corner, then moved by (x, y) and scaled by `scale`; all values are CSS pixels.
export type Size = { width: number; height: number };
export type View = { scale: number; x: number; y: number };
export type Limits = { fit: number; max: number };

// The fitted view shows the whole image. Zooming goes to four times that, and always to at least twice the
// natural size, so a wide screenshot on a phone can be read at more than one image pixel per CSS pixel.
export function viewLimits(stage: Size, image: Size): Limits {
  const fit = Math.min(stage.width / image.width, stage.height / image.height);
  return { fit, max: Math.max(fit * 4, 2) };
}

export function clampScale(scale: number, limits: Limits) {
  return Math.min(limits.max, Math.max(limits.fit, scale));
}

// An image smaller than the stage stays centered on that axis; a larger one cannot leave a gap at either edge.
export function clampView(view: View, stage: Size, image: Size, limits: Limits): View {
  const scale = clampScale(view.scale, limits);
  const place = (offset: number, room: number, size: number) => size <= room ? (room - size) / 2 : Math.min(0, Math.max(room - size, offset));
  return { scale, x: place(view.x, stage.width, image.width * scale), y: place(view.y, stage.height, image.height * scale) };
}

// Changes the scale while the image point under `point` stays under it.
export function zoomAt(view: View, scale: number, point: { x: number; y: number }): View {
  const ratio = scale / view.scale;
  return { scale, x: point.x - (point.x - view.x) * ratio, y: point.y - (point.y - view.y) * ratio };
}
