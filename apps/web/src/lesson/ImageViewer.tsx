import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '../components/icons';
import { messages } from '../i18n/index.ts';
import { clampScale, clampView, viewLimits, zoomAt, type Limits, type Size, type View } from './image-view.ts';

const copy = messages.reader;

export type ZoomableImage = { src: string; alt: string; width: number; height: number; caption?: string };
type Point = { x: number; y: number };
type Gesture = { kind: 'pan'; last: Point } | { kind: 'pinch'; distance: number; scale: number; anchor: Point } | null;

// JUV-123 (owner request, 2026-12-11): course screenshots are too small to read inside the lesson column.
// A link to the image file sits under each displayed image, so without JavaScript the browser opens the file
// and its own zoom applies. With JavaScript, the link and a click on the image open a full-screen viewer
// with pinch, double tap, wheel, keyboard and button zoom. The viewer reuses the loaded file: no new request.
export function useImageZoom(image: ZoomableImage) {
  const [open, setOpen] = useState(false);
  const link = useRef<HTMLAnchorElement>(null);
  const show = () => setOpen(true);
  const anchor = <a ref={link} className="button button-secondary button-with-icon image-zoom" href={image.src}
    onClick={event => {
      // Modified clicks keep the browser's own behavior, such as opening the file in a new tab.
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show();
    }}>
    <Icon name="zoom-in" sun={false} />{copy.imageZoom}
  </a>;
  const viewer = open
    ? createPortal(<ImageViewer image={image} onClose={() => { setOpen(false); link.current?.focus({ preventScroll: true }); }} />, document.body)
    : null;
  return { show, link: anchor, viewer };
}

const midpoint = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

function ImageViewer({ image, onClose }: { image: ZoomableImage; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const view = useRef<View>({ scale: 1, x: 0, y: 0 });
  const limits = useRef<Limits>({ fit: 1, max: 2 });
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture>(null);
  const travel = useRef(0);
  const lastTap = useRef<{ time: number; point: Point } | null>(null);
  const lastPointer = useRef('mouse');
  const [level, setLevel] = useState<'fit' | 'zoomed' | 'max'>('fit');
  const titleId = useId();
  const hintId = useId();
  const natural: Size = { width: image.width, height: image.height };

  const stageSize = (): Size => {
    const box = stage.current!.getBoundingClientRect();
    return { width: box.width, height: box.height };
  };
  const local = (event: { clientX: number; clientY: number }): Point => {
    const box = stage.current!.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  // Transforms are set through the CSSOM: the public CSP forbids style attributes, not style properties.
  const paint = (next: View, animate: boolean) => {
    const current = clampView(next, stageSize(), natural, limits.current);
    view.current = current;
    const element = picture.current!;
    element.classList.toggle('is-animating', animate);
    element.style.transform = `translate(${current.x}px, ${current.y}px) scale(${current.scale})`;
    const { fit, max } = limits.current;
    const zoomed = current.scale > fit * 1.01;
    stage.current!.classList.toggle('is-zoomed', zoomed);
    return current.scale >= max * 0.99 ? 'max' : zoomed ? 'zoomed' : 'fit';
  };
  const apply = (next: View, animate = false) => setLevel(paint(next, animate));
  const fit = (animate: boolean) => {
    limits.current = viewLimits(stageSize(), natural);
    return paint({ scale: limits.current.fit, x: 0, y: 0 }, animate);
  };
  const zoomBy = (factor: number) => {
    const size = stageSize();
    const scale = clampScale(view.current.scale * factor, limits.current);
    apply(zoomAt(view.current, scale, { x: size.width / 2, y: size.height / 2 }), true);
  };
  // A double tap or double click zooms in on that point, or returns to the fitted view.
  const toggleAt = (point: Point) => {
    if (view.current.scale > limits.current.fit * 1.01) { setLevel(fit(true)); return; }
    const scale = clampScale(Math.max(limits.current.fit * 2.5, 1), limits.current);
    apply(zoomAt(view.current, scale, point), true);
  };
  const close = () => dialog.current?.close();

  // The first fit runs before paint, so the image never appears at its natural size first.
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    document.documentElement.classList.add('viewer-open');
    fit(false);
    const observer = new ResizeObserver(() => {
      const fitted = view.current.scale <= limits.current.fit * 1.01;
      limits.current = viewLimits(stageSize(), natural);
      setLevel(fitted ? fit(false) : paint(view.current, false));
    });
    observer.observe(stage.current!);
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('viewer-open');
    };
    // The viewer is mounted once per opening; its geometry reads refs, not props that change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // React registers wheel listeners as passive; zooming must cancel the page scroll, so it is attached here.
  useEffect(() => {
    const element = stage.current!;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stageSize().height : 1;
      const factor = Math.exp(-event.deltaY * unit * (event.ctrlKey ? 0.01 : 0.002));
      setLevel(paint(zoomAt(view.current, clampScale(view.current.scale * factor, limits.current), local(event)), false));
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const begin = () => {
    const points = [...pointers.current.values()];
    if (points.length >= 2) {
      const [a, b] = points;
      const center = midpoint(a, b);
      const { scale, x, y } = view.current;
      gesture.current = { kind: 'pinch', distance: Math.max(1, distance(a, b)), scale, anchor: { x: (center.x - x) / scale, y: (center.y - y) / scale } };
    } else gesture.current = points.length ? { kind: 'pan', last: points[0] } : null;
  };
  const down = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    lastPointer.current = event.pointerType;
    event.currentTarget.setPointerCapture(event.pointerId);
    if (!pointers.current.size) travel.current = 0;
    pointers.current.set(event.pointerId, local(event));
    if (pointers.current.size > 1) travel.current = Infinity;
    stage.current!.classList.add('is-dragging');
    begin();
  };
  const move = (event: ReactPointerEvent<HTMLDivElement>) => {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    const point = local(event);
    pointers.current.set(event.pointerId, point);
    travel.current += distance(previous, point);
    const current = gesture.current;
    if (current?.kind === 'pinch') {
      const [a, b] = [...pointers.current.values()];
      const center = midpoint(a, b);
      const scale = clampScale(current.scale * distance(a, b) / current.distance, limits.current);
      apply({ scale, x: center.x - current.anchor.x * scale, y: center.y - current.anchor.y * scale });
    } else if (current?.kind === 'pan') {
      const { scale, x, y } = view.current;
      apply({ scale, x: x + point.x - current.last.x, y: y + point.y - current.last.y });
      current.last = point;
    }
  };
  const up = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    const single = pointers.current.size === 1;
    pointers.current.delete(event.pointerId);
    begin();
    if (!pointers.current.size) stage.current!.classList.remove('is-dragging');
    // Touch and pen double taps are detected here; mice use the native double click below.
    if (event.type !== 'pointerup' || !single || travel.current > 10 || event.pointerType === 'mouse') return;
    const point = local(event);
    const now = event.timeStamp;
    const previous = lastTap.current;
    if (previous && now - previous.time < 320 && distance(previous.point, point) < 32) {
      lastTap.current = null;
      toggleAt(point);
    } else lastTap.current = { time: now, point };
  };
  const keys = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const size = stageSize();
    const pan: Record<string, Point> = { ArrowLeft: { x: 1, y: 0 }, ArrowRight: { x: -1, y: 0 }, ArrowUp: { x: 0, y: 1 }, ArrowDown: { x: 0, y: -1 } };
    if (event.key === '+' || event.key === '=') zoomBy(1.5);
    else if (event.key === '-' || event.key === '_') zoomBy(1 / 1.5);
    else if (event.key === '0') setLevel(fit(true));
    else if (pan[event.key]) {
      const { scale, x, y } = view.current;
      apply({ scale, x: x + pan[event.key].x * size.width * 0.2, y: y + pan[event.key].y * size.height * 0.2 }, true);
    } else return;
    event.preventDefault();
  };

  return <dialog ref={dialog} className="viewer" aria-labelledby={titleId} aria-describedby={hintId} onKeyDown={keys} onClose={onClose}>
    <div className="viewer-bar viewer-top">
      <p className="viewer-title" id={titleId}>{image.caption ?? image.alt}</p>
      <button type="button" className="viewer-button" onClick={close}><Icon name="close" sun={false} />{copy.viewerClose}</button>
    </div>
    <div ref={stage} className="viewer-stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onDoubleClick={event => { if (lastPointer.current === 'mouse') toggleAt(local(event)); }}>
      <img ref={picture} className="viewer-image" src={image.src} alt={image.alt} width={image.width} height={image.height} draggable={false} decoding="async" referrerPolicy="no-referrer" />
    </div>
    <div className="viewer-bar viewer-tools">
      <button type="button" className="viewer-button" aria-disabled={level === 'fit' || undefined} onClick={() => zoomBy(1 / 1.5)}><Icon name="zoom-out" sun={false} />{copy.viewerZoomOut}</button>
      <button type="button" className="viewer-button" aria-disabled={level === 'fit' || undefined} onClick={() => setLevel(fit(true))}><Icon name="fit" sun={false} />{copy.viewerFit}</button>
      <button type="button" className="viewer-button" aria-disabled={level === 'max' || undefined} onClick={() => zoomBy(1.5)}><Icon name="zoom-in" sun={false} />{copy.viewerZoomIn}</button>
      <p className="viewer-hint" id={hintId}><span className="viewer-hint-touch">{copy.viewerHintTouch}</span><span className="viewer-hint-mouse">{copy.viewerHintMouse}</span></p>
    </div>
  </dialog>;
}
