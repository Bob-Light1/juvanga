import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { root } from './project.mjs';
export function luminance(hex) {
  const values=hex.replace('#','').match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);
  return values[0]*0.2126+values[1]*0.7152+values[2]*0.0722;
}
const colorsIn=css=>Object.fromEntries([...css.matchAll(/--color-([a-z-]+):\s*(#[\da-f]{6})/gi)].map(m=>[m[1],m[2]]));
// The light scheme is the first :root block. The dark scheme is written twice in tokens.css (JUV-124, ADR-018):
// once for an explicit choice and once inside the device media query. Both copies must match exactly.
function block(css,selector){
  const start=css.indexOf(`${selector} {`);
  if(start<0) throw new Error(`tokens.css has no ${selector} block`);
  const open=css.indexOf('{',start);
  return {start,body:css.slice(open+1,css.indexOf('}',open))};
}
const declarations=body=>body.replace(/\/\*[\s\S]*?\*\//g,'').split(';').map(line=>line.trim()).filter(Boolean).join(';\n');
export function schemes(css){
  const chosen=block(css,':root[data-theme="dark"]');
  const automatic=block(css,':root:not([data-theme="light"])');
  if(!/@media \(prefers-color-scheme: dark\)\s*\{\s*$/.test(css.slice(0,automatic.start))) throw new Error('The automatic dark block must sit directly inside @media (prefers-color-scheme: dark)');
  if(declarations(chosen.body)!==declarations(automatic.body)) throw new Error('The chosen and automatic dark schemes differ in tokens.css');
  const base=colorsIn(block(css,':root').body);
  return {light:base,dark:{...base,...colorsIn(chosen.body)}};
}
export function ratio(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const css=fs.readFileSync(path.join(root,'packages/design/tokens.css'),'utf8');
  const pairs=JSON.parse(fs.readFileSync(path.join(root,'packages/design/contrast.json'),'utf8'));
  let failures=0;
  for(const [scheme,colors] of Object.entries(schemes(css))){
    for(const p of pairs){
      if(!colors[p.foreground] || !colors[p.background]) throw new Error('Unknown color token');
      const value=ratio(colors[p.foreground],colors[p.background]);
      console.log(`${scheme} ${p.foreground}/${p.background}: ${value.toFixed(2)}:1 (minimum ${p.minimum})`);
      if(value<p.minimum) failures++;
    }
  }
  if(failures) process.exitCode=1;
}
