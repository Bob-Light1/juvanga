// A simplified globe with Africa, drawn from public coastline coordinates rounded by hand (longitude, latitude).
import { s } from './core.js';
import { INK, uid } from './cast.js';
import { stroke } from './props.js';

const africa = [[-6, 35.8], [3, 37], [10, 37.2], [13, 33], [19, 30.4], [20.5, 32.6], [30, 31.4], [32.5, 30], [35.5, 24], [37.2, 20], [39.5, 15.5], [43.2, 11.6], [51.2, 11.9], [45.3, 2], [39.7, -4], [39.3, -7], [40.6, -10.7], [40.7, -15], [34.9, -19.8], [35, -24], [32.8, -26], [31, -29.9], [25.7, -34], [20, -34.8], [18.3, -33.6], [15.2, -27], [14.4, -22.6], [11.8, -17.2], [13.2, -8.8], [11.8, -4.8], [9.3, 0.4], [9.6, 4], [6, 4.3], [3.4, 6.4], [-0.2, 5.4], [-4, 5.3], [-7.7, 4.4], [-10.8, 6.3], [-13.7, 9.5], [-17.4, 14.7], [-16, 18.4], [-17, 21], [-14.5, 26], [-10, 29.5], [-7.6, 33.6]];
const madagascar = [[49.3, -12], [50.4, -15.5], [47, -25], [44, -24.4], [43.6, -21], [44.4, -16.4]];
const europe = [[-9, 38], [-9, 43.6], [-1.6, 43.6], [-4.6, 48.4], [2, 51], [8, 54], [8, 57], [11, 55], [20, 55], [24, 60], [40, 62], [50, 55], [45, 45], [37, 46], [28, 45], [28, 41], [23, 38], [19, 42], [13, 45.6], [18, 40], [15.6, 38], [10, 44], [3, 42.6], [0, 39.6], [-2, 36.8], [-6, 36.4]];
export const CAMEROON = [11, 5];

/** Returns the node and project([longitude, latitude]) in globe coordinates, radius r, centred on [18, 8]. */
export function globe(r = 300) {
  const centre = [18, 8].map(value => value * Math.PI / 180);
  const project = ([longitude, latitude]) => {
    const l = longitude * Math.PI / 180 - centre[0], p = latitude * Math.PI / 180;
    return [r * Math.cos(p) * Math.sin(l), -r * (Math.cos(centre[1]) * Math.sin(p) - Math.sin(centre[1]) * Math.cos(p) * Math.cos(l))];
  };
  const land = (points, colour) => {
    const at = points.map(project);
    // Smooth closed curve through the middle of each side.
    const middle = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const start = middle(at.at(-1), at[0]);
    return s('path', { d: `M${start.map(value => value.toFixed(1)).join(' ')}${at.map((point, index) => `Q${point.map(value => value.toFixed(1)).join(' ')} ${middle(point, at[(index + 1) % at.length]).map(value => value.toFixed(1)).join(' ')}`).join('')}Z`, fill: colour, 'stroke-linejoin': 'round' });
  };
  const id = uid('globe');
  const rings = [-60, -30, 0, 30, 60].map(latitude => { const y = project([18, latitude])[1], x = r * Math.cos(latitude * Math.PI / 180); return s('ellipse', { cy: y, rx: x, ry: x * .14, fill: 'none', stroke: '#fff', 'stroke-width': 2.4, opacity: .22 }); });
  const node = s('g', {}, s('defs', {}, s('radialGradient', { id, cx: .36, cy: .28, r: .85 }, s('stop', { offset: 0, 'stop-color': '#6C93FF' }), s('stop', { offset: .7, 'stop-color': '#2B5BE0' }), s('stop', { offset: 1, 'stop-color': '#173A9E' })), s('clipPath', { id: `${id}c` }, s('circle', { r }))),
    s('circle', { r: r * 1.05, fill: '#93B4FF', opacity: .16 }), s('circle', { r, fill: `url(#${id})` }),
    s('g', { 'clip-path': `url(#${id}c)` }, land(europe, '#8FD0B4'), land(africa, '#F5C75A'), land(madagascar, '#F5C75A'), ...rings));
  return { node, project };
}
/** A map pin whose point is at (0, 0). */
export const pin = (colour = INK.danger, size = 1) => s('g', { transform: `scale(${size})` }, s('path', { d: 'M0 0C-20 -26 -30 -40 -30 -56A30 30 0 0 1 30 -56C30 -40 20 -26 0 0Z', fill: colour, stroke: '#fff', 'stroke-width': 5 }), s('circle', { cy: -56, r: 11, fill: '#fff' }));
/** Two racks of a data centre; lights are returned to blink. */
export function servers(scale = 1) {
  const lights = [];
  const rack = x => s('g', { transform: `translate(${x} 0)` }, s('rect', { x: -52, y: -150, width: 104, height: 170, rx: 14, fill: '#EAF0FE', stroke: INK.night, 'stroke-width': 6 }), ...[0, 1, 2].map(row => { const light = s('circle', { cx: 30, cy: -122 + row * 50, r: 6, fill: INK.leaf }); lights.push(light); return s('g', {}, s('rect', { x: -40, y: -140 + row * 50, width: 80, height: 36, rx: 8, fill: INK.night }), stroke(`M-28 ${-122 + row * 50}H8`, '#93B4FF', 5), light); }));
  return { node: s('g', { transform: `scale(${scale})` }, rack(-60), rack(60)), lights };
}
