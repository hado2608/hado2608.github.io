/* Design ideas: a map of design concepts, the people behind them and the links between them.
   Plain code, no build step. Every concept is one file in concepts/, every person one in people/, every picture
   one in images/. GitHub Pages gathers them into map.json, which this page reads. See README.md. */
{
const $ = id => document.getElementById(id);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
const NARROW = matchMedia('(max-width: 899px)');

/* ---------- Fields: one grainy gradient each, sampled from the reference sheet ---------- */
const FIELDS = {
  interaction: { name: 'Interaction', tint: '#dd6a3c', angle: 118, bend: .55,  stops: [[0,'#86dfe6'],[.2,'#c9e6e0'],[.36,'#dfd6b4'],[.52,'#dc9f66'],[.7,'#cd4c2d'],[.87,'#7e2419'],[1,'#1e1314']] },
  perception:  { name: 'Perception',  tint: '#8860d8', angle: 38,  bend: -.35, stops: [[0,'#eae8ee'],[.2,'#d2c4e7'],[.45,'#a37fdc'],[.6,'#8761d8'],[.71,'#c3a2dc'],[.8,'#86b0cd'],[.9,'#3a50c2'],[1,'#3c2ba6']] },
  mind:        { name: 'Mind',        tint: '#c08074', angle: 28,  bend: .4,   stops: [[0,'#9c645f'],[.28,'#c18c78'],[.52,'#dfbb9f'],[.7,'#ead8c1'],[.83,'#cdbfd4'],[1,'#5f66c6']] },
  method:      { name: 'Method',      tint: '#d97a31', angle: 24,  bend: -.3,  stops: [[0,'#1a2036'],[.24,'#1d2c5e'],[.42,'#5b6a90'],[.57,'#bdb6b2'],[.7,'#d6a575'],[.84,'#de7d32'],[1,'#dc7227']] },
  systems:     { name: 'Systems',     tint: '#3f9f88', angle: 32,  bend: .5,   stops: [[0,'#14181c'],[.26,'#1f2f3a'],[.45,'#467f8b'],[.62,'#86dcbf'],[.8,'#b0e6d3'],[1,'#e4ece8']] },
  form:        { name: 'Form',        tint: '#a98350', angle: 88,  bend: .12,  stops: [[0,'#6f8a83'],[.2,'#a3b0aa'],[.4,'#d5d0c6'],[.57,'#dec49e'],[.71,'#99744a'],[.84,'#4c473d'],[1,'#333f3b']] },
};
const FIELD_IDS = Object.keys(FIELDS);
const fieldOf = c => FIELDS[c?.field] ? c.field : 'interaction';
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
for (const f of Object.values(FIELDS)) f.rgb = f.stops.map(([t, c]) => [t, rgb(c)]);

const hash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const random = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* Every item gets its own crop: the seed turns and shifts the field's gradient, then grain goes on top. */
function paint(canvas, w, h, fieldId, seed) {
  const f = FIELDS[fieldId], dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = canvas.width = Math.max(1, Math.round(w * dpr)), H = canvas.height = Math.max(1, Math.round(h * dpr));
  const ctx = canvas.getContext?.('2d');
  if (!ctx) return canvas;
  const r = random(hash(seed)), a = (f.angle + (r() - .5) * 50) * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
  const shift = (r() - .5) * .16, bend = f.bend * (.7 + r() * .6), image = ctx.createImageData(W, H), px = image.data, m = Math.max(W, H);
  let grain = hash(seed + 'g') | 1;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
    const u = (x - W / 2) / m * 2, v = (y - H / 2) / m * 2, p = u * cos + v * sin, q = v * cos - u * sin;
    let t = .5 + shift + p * .5 + bend * (q * q - .25) * .5;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    let k = 1; while (k < f.rgb.length - 1 && f.rgb[k][0] < t) k++;
    const [t0, c0] = f.rgb[k - 1], [t1, c1] = f.rgb[k]; let e = (t - t0) / (t1 - t0); e = e * e * (3 - 2 * e) * .5 + e * .5;
    grain ^= grain << 13; grain ^= grain >>> 17; grain ^= grain << 5;
    const g = ((grain & 255) + (grain >>> 8 & 255) - 255) * .11;
    px[i] = c0[0] + (c1[0] - c0[0]) * e + g; px[i + 1] = c0[1] + (c1[1] - c0[1]) * e + g; px[i + 2] = c0[2] + (c1[2] - c0[2]) * e + g; px[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/* ---------- Small DOM helper: text is always text, never markup ---------- */
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'value' || k === 'checked' || k === 'selected') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(9)) if (kid != null && kid !== false) el.append(kid);
  return el;
}
const swatch = (field, seed, size, person) => h('span', { class: 'sw' + (person ? ' person' : ''), style: `width:${size}px;height:${size}px`, 'aria-hidden': 'true' }, paint(document.createElement('canvas'), size, size, field, seed));
const many = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`;
const httpsUrl = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : null; } catch { return null; } };

/* ---------- State ---------- */
const store = { concepts: new Map(), people: new Map(), links: new Map() };
let loaded = false, site = { repo: '', branch: 'main', folder: '', open_on: 'concepts' }, unreadable = [];
let editing = false;                           // only for whoever opened the page with ?edit in this browser
let view = 'concepts', viewChosen = false;     // concepts first; open_on in map.json flips it
let mode = 'index', sel = null, hot = null;    // sel and hot are node keys: "c:id" or "p:id"
let draft = null, query = '', fieldHot = null;

const keyC = id => 'c:' + id, keyP = id => 'p:' + id, idOf = key => key.slice(2);
const get = key => key ? (key[0] === 'c' ? store.concepts : store.people).get(idOf(key)) : undefined;
const byName = (a, b) => a.name.localeCompare(b.name);
const list = kind => [...store[kind].values()].sort(byName);
const peopleOf = c => (c.people || []).map(id => store.people.get(id)).filter(Boolean);
const conceptsOf = pid => list('concepts').filter(c => (c.people || []).includes(pid));
const linksOf = cid => [...store.links.values()].filter(l => l.a === cid || l.b === cid)
  .map(l => ({ link: l, other: store.concepts.get(l.a === cid ? l.b : l.a) })).filter(x => x.other && x.other.id !== cid).sort((x, y) => byName(x.other, y.other));
const linkId = (a, b) => [a, b].sort().join('--');
const personField = p => fieldOf(conceptsOf(p.id)[0]);
const fieldOfKey = key => key[0] === 'c' ? fieldOf(get(key)) : personField(get(key));
const swatchOf = (key, size) => swatch(fieldOfKey(key), key, size, key[0] === 'p');

/* ---------- Map ---------- */
const stage = $('stage'), world = $('world'), wires = $('wires');
const nodes = new Map();   // key -> { key, el, x, y, d, bw, bh, lh }
let edges = [], size = { W: 0, H: 0, ww: 0, wh: 0 }, cam = { x: 0, y: 0, z: 1 }, camFree = false, shape = '', laidOut = '', roving = null;

function wanted() {
  const out = [], e = [], small = NARROW.matches;
  if (view === 'concepts') {
    for (const c of store.concepts.values()) out.push({ key: keyC(c.id), name: c.name, minor: false });
    for (const l of store.links.values()) if (l.a !== l.b && store.concepts.has(l.a) && store.concepts.has(l.b)) e.push([keyC(l.a), keyC(l.b)]);
  } else {
    for (const p of store.people.values()) out.push({ key: keyP(p.id), name: p.name, minor: false });
    for (const c of store.concepts.values()) {
      out.push({ key: keyC(c.id), name: c.name, minor: true, quiet: small });
      for (const p of peopleOf(c)) e.push([keyP(p.id), keyC(c.id)]);
    }
  }
  return { out, e };
}

const tall = () => (stage.clientHeight || 756) - 56;   // the strip along the bottom is kept for the zoom buttons
function drawMap() {
  const W = stage.clientWidth || 800, H = tall(), { out, e } = wanted();
  const next = JSON.stringify([view, W, H, out.map(n => [n.key, n.name]), e]);
  if (next === shape) { refreshNodes(); return light(); }
  const sizeChanged = W !== size.W || H !== size.H, first = !shape;
  const fresh = view !== laidOut || sizeChanged; laidOut = view;
  shape = next; edges = e; size.W = W; size.H = H;
  if (fresh) for (const n of nodes.values()) n.x = n.y = null;
  const degree = new Map(); for (const [a, b] of e) for (const k of [a, b]) degree.set(k, (degree.get(k) || 0) + 1);
  const k = Math.max(.62, Math.min(1.05, Math.sqrt(W * H / Math.max(1, out.length) / 40000)));
  const keep = new Set(out.map(n => n.key));
  for (const [key, n] of nodes) if (!keep.has(key)) { n.el.remove(); nodes.delete(key); }
  for (const o of out) {
    let n = nodes.get(o.key);
    if (!n) {
      const disc = h('span', { class: 'disc' }), label = h('span', { class: 'label' });
      const el = h('button', { type: 'button', class: 'node', 'data-key': o.key, tabindex: '-1' }, disc, label);
      n = { key: o.key, el, disc, label, fresh: true }; nodes.set(o.key, n); $('nodes').append(el);
    }
    n.deg = degree.get(o.key) || 0;
    n.d = o.minor ? Math.round(30 * Math.max(.85, k)) : Math.round(Math.min(112, 40 + 24 * Math.sqrt(n.deg + .3)) * k);
    if (o.key[0] === 'p') n.d = Math.round(n.d * .82);
    n.el.className = `node${o.key[0] === 'p' ? ' person' : ''}${o.minor ? ' minor' : ''}${o.quiet ? ' quiet' : ''}`;
    n.label.textContent = o.name;
    n.label.style.maxWidth = Math.round((o.minor ? 112 : 136) * Math.max(.82, k)) + 'px';
    n.label.style.top = n.d / 2 + 7 + 'px';
    n.disc.style.width = n.disc.style.height = n.d + 'px';
    n.quiet = !!o.quiet;
  }
  refreshNodes();
  for (const n of nodes.values()) {   // measure once everything is in the page
    const chars = n.label.textContent.length, lw = n.label.offsetWidth || Math.min(136, chars * 7.6), lh = n.label.offsetHeight || Math.ceil(chars / 16) * 18;
    n.bw = (n.quiet ? n.d : Math.max(n.d, lw)) + 14; n.lh = n.quiet ? 0 : lh + 7; n.bh = n.d + n.lh + 14;
  }
  layout();
  $('nodes').classList.toggle('still', first || sizeChanged);
  for (const n of nodes.values()) {
    if (n.fresh) { n.el.style.transition = 'none'; n.fresh = false; setTimeout(() => { n.el.style.transition = ''; }, 60); }
    n.el.style.transform = `translate(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px)`;
  }
  drawWires(first || sizeChanged);
  if (!roving || !nodes.has(roving)) setRoving([...nodes.values()].filter(n => !n.el.classList.contains('minor')).sort((a, b) => b.deg - a.deg)[0]?.key);
  if (!camFree || sizeChanged) fit(false);
  light();
}

function refreshNodes() {   // colour and spoken name can change without moving anything
  for (const n of nodes.values()) {
    const item = get(n.key); if (!item) continue;
    const f = fieldOfKey(n.key), look = f + n.d;
    if (n.look !== look) { n.look = look; n.disc.replaceChildren(paint(document.createElement('canvas'), n.d, n.d, f, n.key)); }
    const near = [...neighbours(n.key)].map(k => get(k)?.name).filter(Boolean);
    n.el.setAttribute('aria-label', item.name + (n.key[0] === 'p' ? ', person' : ', ' + FIELDS[f].name.toLowerCase()) + (near.length ? '. Connects to ' + near.join(', ') : '. No connections yet'));
  }
}

/* Springs pull linked items together, near neighbours push apart, then label boxes are nudged until none overlap.
   It tries several starting spirals and keeps the one with the fewest crossed wires and wires running through labels.
   No randomness: the same data gives the same map. */
function layout() {
  const all = [...nodes.values()].sort((a, b) => b.deg - a.deg || (a.key < b.key ? -1 : 1)), n = all.length;
  if (!n) return;
  const need = all.reduce((s, o) => s + o.bw * o.bh, 0) * (view === 'people' ? 2.3 : 2.1), pad = NARROW.matches ? 8 : 28, grow = Math.max(1, Math.sqrt(need / (size.W * size.H)));
  let W = size.W * grow, H = size.H * grow;
  const pairs = edges.map(([a, b]) => [nodes.get(a), nodes.get(b)]), known = all.filter(o => o.x != null), warm = known.length > n * .6;
  const bound = o => {
    o.x = Math.min(W - o.bw / 2 - pad, Math.max(o.bw / 2 + pad, o.x));
    o.y = Math.min(H - o.d / 2 - o.lh - pad, Math.max(o.d / 2 + pad + 6, o.y));
  };
  const separate = () => {
    let moved = false;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = all[i], b = all[j], dx = b.x - a.x, dy = (b.y + b.lh / 2) - (a.y + a.lh / 2);
      const ox = (a.bw + b.bw) / 2 - Math.abs(dx), oy = (a.bh + b.bh) / 2 - Math.abs(dy);
      if (ox <= 0 || oy <= 0) continue;
      moved = true;
      if (ox < oy) { const s = (dx < 0 ? -1 : 1) * (ox / 2 + .5); a.x -= s; b.x += s; } else { const s = (dy < 0 ? -1 : 1) * (oy / 2 + .5); a.y -= s; b.y += s; }
      bound(a); bound(b);
    }
    return moved;
  };
  const relax = (rounds, start) => {
    const k = Math.sqrt(W * H / n) * .82, reach = k * 2.1, ax = Math.sqrt(H / W), ay = 1 / ax;
    for (let t = 0; t < rounds; t++) {
      const heat = k * start * (1 - t / rounds) + .5;
      for (const o of all) { o.fx = (W / 2 - o.x) * .09 * ax; o.fy = (H / 2 - o.y) * .09 * ay; }
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = all[i], b = all[j], dx = b.x - a.x || .1, dy = b.y - a.y || .1, d = Math.max(12, Math.hypot(dx, dy));
        if (d > reach) continue;
        const f = k * k / d * (1 - d / reach) * 1.9 / d; a.fx -= dx * f; a.fy -= dy * f; b.fx += dx * f; b.fy += dy * f;
      }
      for (const [a, b] of pairs) { const dx = b.x - a.x, dy = b.y - a.y, f = Math.hypot(dx, dy) / k * .5; a.fx += dx * f; a.fy += dy * f; b.fx -= dx * f; b.fy -= dy * f; }
      for (const o of all) { const l = Math.hypot(o.fx, o.fy) || 1, s = Math.min(l, heat) / l; o.x += o.fx * s; o.y += o.fy * s; bound(o); }
      if (t > rounds * .6) separate();
    }
  };
  const side = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const cost = () => {
    let c = 0;
    for (let i = 0; i < pairs.length; i++) {
      const [a, b] = pairs[i], l = Math.hypot(a.x - b.x, a.y - b.y); c += l / Math.sqrt(W * H) * .8;
      for (let j = i + 1; j < pairs.length; j++) { const [p, q] = pairs[j]; if (a !== p && a !== q && b !== p && b !== q && side(a, b, p) * side(a, b, q) < 0 && side(p, q, a) * side(p, q, b) < 0) c += 1; }
      for (const o of all) if (o !== a && o !== b) { const u = Math.max(0, Math.min(1, ((o.x - a.x) * (b.x - a.x) + (o.y - a.y) * (b.y - a.y)) / (l * l || 1))), x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u; if (Math.abs(x - o.x) < o.bw * .42 && y > o.y - o.d / 2 - 4 && y < o.y + o.d / 2 + o.lh) c += 2.5; }
    }
    return c;
  };
  if (warm) {
    all.forEach((o, i) => {
      if (o.x != null) return;
      const a = i * 2.39996, mates = pairs.filter(p => p.includes(o)).map(p => p[0] === o ? p[1] : p[0]).filter(m => m.x != null);
      o.x = (mates.length ? mates.reduce((s, m) => s + m.x, 0) / mates.length : W / 2) + Math.cos(a) * 60; o.y = (mates.length ? mates.reduce((s, m) => s + m.y, 0) / mates.length : H / 2) + Math.sin(a) * 60;
    });
    relax(Math.round(140 * Math.min(1, 60 / n)), .06);
  } else {
    const tries = Math.max(1, Math.min(24, Math.round(9000 / (n * n)))), rounds = Math.round(300 * Math.min(1, 70 / n)); let best = Infinity, keep;
    for (let s = 0; s < tries; s++) {
      all.forEach((o, i) => { const a = (i + 1) * (2.39996 + s * .37) + s, r = Math.sqrt((i + .3) / n) * .4; o.x = W / 2 + Math.cos(a) * r * W; o.y = H / 2 + Math.sin(a) * r * H; });
      relax(rounds, .2); for (let t = 0; t < 40 && separate(); t++); const c = cost();
      if (c < best) { best = c; keep = all.map(o => [o.x, o.y]); }
    }
    all.forEach((o, i) => { [o.x, o.y] = keep[i]; });
  }
  for (let t = 0; t < 14; t++) {   // still crowded? give the whole map a little more room
    let i = 0; while (i < 90 && separate()) i++;
    if (i < 90) break;
    W *= 1.05; H *= 1.05; for (const o of all) { o.x *= 1.05; o.y *= 1.05; }
  }
  size.ww = W; size.wh = H;
  const mid = (lo, hi, span) => span / 2 - (Math.min(...lo) + Math.max(...hi)) / 2;   // centre what was drawn
  const mx = mid(all.map(o => o.x - o.bw / 2), all.map(o => o.x + o.bw / 2), W), my = mid(all.map(o => o.y - o.d / 2), all.map(o => o.y + o.d / 2 + o.lh), H);
  for (const o of all) { o.x += mx; o.y += my; }
}

const SVG = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs) => { const el = document.createElementNS(SVG, tag); for (const a in attrs) el.setAttribute(a, attrs[a]); return el; };
function curve(a, b) {   // rim to rim, with a slight bow that is the same from either end
  const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, flip = a.key < b.key ? 1 : -1, bow = Math.min(26, l * .09) * flip;
  const mx = (a.x + b.x) / 2 - dy / l * bow, my = (a.y + b.y) / 2 + dx / l * bow;
  const rim = (o, gap) => { const x = mx - o.x, y = my - o.y, m = Math.hypot(x, y) || 1, r = Math.min(o.d / 2 + gap, m); return [o.x + x / m * r, o.y + y / m * r]; };
  const [x1, y1] = rim(a, 4), [x2, y2] = rim(b, 4);
  return { d: `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`, x1, y1, x2, y2 };
}
let wireTimer;
function drawWires(now) {
  clearTimeout(wireTimer);
  const go = () => {
    $('base').replaceChildren(...edges.map(([a, b]) => svg('path', { d: curve(nodes.get(a), nodes.get(b)).d })));
    wires.classList.remove('moving'); light(true);
  };
  if (now || REDUCED.matches) return go();
  $('live').replaceChildren(); wires.classList.add('moving'); wireTimer = setTimeout(go, 520);
}

const neighbours = key => { const s = new Set(); for (const [a, b] of edges) { if (a === key) s.add(b); if (b === key) s.add(a); } return s; };

/* What is lit: the item pointed at, else the open one, else a search, a field or the form's links. */
let litSig = '';
function light(force) {
  let at = null, on = null, spokes = [];
  const formOpen = mode === 'edit' && draft?.kind === 'concept';
  const only = hot || (mode === 'edit' ? null : sel);
  if (only && nodes.has(only)) { at = only; const near = neighbours(only); on = new Set([only, ...near]); spokes = [...near].map(k => [only, k]); }
  else if (only && get(only)) on = new Set((only[0] === 'p' ? conceptsOf(idOf(only)).map(c => keyC(c.id)) : peopleOf(get(only)).map(p => keyP(p.id))).filter(k => nodes.has(k)));
  else if (formOpen && view === 'concepts' && (draft.links.length || draft.id)) {
    at = draft.id && nodes.has(keyC(draft.id)) ? keyC(draft.id) : null;
    on = new Set(draft.links.map(l => l.to && keyC(l.to)).filter(k => k && nodes.has(k)));
    if (at) { spokes = [...on].map(k => [at, k]); on.add(at); }
    if (!on.size) on = null;
  }
  else if (query && mode === 'index') on = new Set(matches().map(x => x.key));
  else if (fieldHot) on = new Set([...nodes.keys()].filter(k => fieldOfKey(k) === fieldHot));
  const sig = JSON.stringify([at, on && [...on], view]);
  if (sig === litSig && !force) return;
  litSig = sig;
  stage.classList.toggle('lit', !!on);
  if (at) $('tint').style.setProperty('--tint', FIELDS[fieldOfKey(at)].tint); else if (!on || !fieldHot) $('tint').style.setProperty('--tint', 'transparent'); else $('tint').style.setProperty('--tint', FIELDS[fieldHot].tint);
  for (const n of nodes.values()) { n.el.classList.toggle('on', !!on?.has(n.key)); n.el.classList.toggle('at', n.key === at); if (n.key === sel) n.el.setAttribute('aria-current', 'true'); else n.el.removeAttribute('aria-current'); }
  const defs = [], live = [];
  if (!wires.classList.contains('moving')) spokes.forEach(([a, b], i) => {
    const c = curve(nodes.get(a), nodes.get(b)), g = svg('linearGradient', { id: 'g' + i, gradientUnits: 'userSpaceOnUse', x1: c.x1, y1: c.y1, x2: c.x2, y2: c.y2 });
    g.append(svg('stop', { offset: 0, 'stop-color': FIELDS[fieldOfKey(a)].tint }), svg('stop', { offset: 1, 'stop-color': FIELDS[fieldOfKey(b)].tint }));
    defs.push(g); live.push(svg('path', { d: c.d, stroke: `url(#g${i})`, pathLength: 1 }));
  });
  $('defs').replaceChildren(...defs); $('live').replaceChildren(...live);
  for (const row of $('rail').querySelectorAll('[data-to]')) row.classList.toggle('hot', !!hot && row.dataset.to === hot);
}

/* ---------- Camera ---------- */
function place(glide) {
  const W = size.W, H = size.H, w = size.ww * cam.z, hh = size.wh * cam.z, mx = W * .45, my = H * .45;
  cam.x = Math.min(Math.max(mx, (W - w) / 2), Math.max(Math.min(W - w - mx, (W - w) / 2), cam.x));
  cam.y = Math.min(Math.max(my, (H - hh) / 2), Math.max(Math.min(H - hh - my, (H - hh) / 2), cam.y));
  world.classList.toggle('glide', !!glide);
  world.style.transform = `translate(${cam.x.toFixed(1)}px,${cam.y.toFixed(1)}px) scale(${cam.z.toFixed(3)})`;
}
function fit(glide) {
  camFree = false;
  cam.z = Math.max(NARROW.matches ? .72 : .55, Math.min(1, size.W / (size.ww || 1)));
  cam.x = (size.W - size.ww * cam.z) / 2; cam.y = (size.H - size.wh * cam.z) / 2; place(glide);
}
function zoomBy(f, px = size.W / 2, py = size.H / 2, glide) {
  const z = Math.min(2.4, Math.max(.35, cam.z * f)), r = z / cam.z;
  cam.x = px - (px - cam.x) * r; cam.y = py - (py - cam.y) * r; cam.z = z; camFree = true; place(glide);
}
function reveal(key) {   // bring an item and its neighbours into the part of the map that isn't covered
  const n = nodes.get(key); if (!n) return;
  const cover = NARROW.matches && mode !== 'index' ? $('rail').getBoundingClientRect().height : 0, H = Math.max(120, size.H - cover);
  const set = [n, ...[...neighbours(key)].map(k => nodes.get(k))];
  const box = s => [Math.min(...s.map(o => o.x - o.bw / 2)), Math.min(...s.map(o => o.y - o.d / 2)) - 12, Math.max(...s.map(o => o.x + o.bw / 2)), Math.max(...s.map(o => o.y + o.d / 2 + o.lh)) + 12];
  const [x0, y0, x1, y1] = box(set), sx = x => x * cam.z + cam.x, sy = y => y * cam.z + cam.y;
  if (sx(x0) >= 0 && sx(x1) <= size.W && sy(y0) >= 0 && sy(y1) <= H) return;
  let z = Math.min(cam.z, size.W / (x1 - x0), H / (y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  if (z < .55) { z = Math.min(1, Math.max(.7, cam.z)); cx = n.x; cy = n.y; }
  cam.z = z; cam.x = size.W / 2 - cx * z; cam.y = H / 2 - cy * z; camFree = true;
  world.classList.add('glide'); world.style.transform = `translate(${cam.x.toFixed(1)}px,${cam.y.toFixed(1)}px) scale(${z.toFixed(3)})`;
}

/* ---------- Pointer, touch and keys on the map ---------- */
const fingers = new Map(); let dragged = false, pinch = 0, leaveTimer, lastType = 'mouse';
const nodeAt = e => e.target.closest?.('.node')?.dataset.key || null;
stage.addEventListener('pointerdown', e => {
  lastType = e.pointerType || 'mouse';
  if (e.target.closest('#zoom,#say button') || (e.button && e.button !== 1)) return;
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
  if (fingers.size === 1) dragged = false; else { dragged = true; pinch = 0; }
});
addEventListener('pointermove', e => {
  const f = fingers.get(e.pointerId); if (!f) return;
  if (e.pointerType === 'mouse' && !e.buttons) { fingers.delete(e.pointerId); stage.classList.remove('pan'); return; }
  const dx = e.clientX - f.x, dy = e.clientY - f.y;
  if (!dragged && Math.hypot(e.clientX - f.x0, e.clientY - f.y0) < 6) return;
  dragged = true; f.x = e.clientX; f.y = e.clientY; stage.classList.add('pan');
  if (fingers.size === 1) { cam.x += dx; cam.y += dy; camFree = true; place(); }
  else if (fingers.size === 2) {
    const [a, b] = [...fingers.values()], gap = Math.hypot(a.x - b.x, a.y - b.y), r = stage.getBoundingClientRect();
    if (pinch) zoomBy(gap / pinch, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
    pinch = gap;
  }
});
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, e => { fingers.delete(e.pointerId); pinch = 0; if (!fingers.size) stage.classList.remove('pan'); });
stage.addEventListener('wheel', e => {
  e.preventDefault(); const r = stage.getBoundingClientRect(), unit = e.deltaMode ? 16 : 1;
  if (e.ctrlKey || e.metaKey) zoomBy(Math.exp(-e.deltaY * unit * (Math.abs(e.deltaY) < 50 ? .01 : .002)), e.clientX - r.left, e.clientY - r.top);
  else { cam.x -= e.deltaX * unit; cam.y -= e.deltaY * unit; camFree = true; place(); }
}, { passive: false });

stage.addEventListener('pointerover', e => { if (e.pointerType !== 'touch' && !fingers.size) { const key = nodeAt(e); if (key) point(key); } });
stage.addEventListener('pointerout', e => { if (e.pointerType !== 'touch' && nodeAt(e) && !e.relatedTarget?.closest?.('.node')) unpoint(); });
stage.addEventListener('click', e => {
  if (dragged && e.detail) { dragged = false; return; }
  const key = nodeAt(e);
  if (e.target.closest('#zoom,#say button')) return;
  if (!key) { if (mode === 'peek' || mode === 'detail') close(); return; }
  if (mode === 'edit') { if (draft.kind === 'concept' && key[0] === 'c') toggleLink(idOf(key)); return; }
  setRoving(key);
  const touch = e.detail > 0 && (e.pointerType || lastType) === 'touch';
  if (touch && !(sel === key && mode === 'peek')) { hot = null; sel = key; setMode('peek'); reveal(key); }
  else open(key);
});
function point(key) { clearTimeout(leaveTimer); if (hot === key) return; hot = key; light(); if (!NARROW.matches && (mode === 'index' || mode === 'peek')) setMode('peek'); }
function unpoint() { clearTimeout(leaveTimer); leaveTimer = setTimeout(() => { hot = null; if (mode === 'peek' && !sel) setMode('index'); light(); }, 140); }

function setRoving(key) { if (roving) nodes.get(roving)?.el.setAttribute('tabindex', '-1'); roving = key || null; if (roving) nodes.get(roving)?.el.setAttribute('tabindex', '0'); }
stage.addEventListener('focusin', e => { const key = nodeAt(e); if (key) { setRoving(key); let shown = true; try { shown = e.target.matches(':focus-visible'); } catch {} if (shown) { point(key); reveal(key); } } });
stage.addEventListener('focusout', e => { if (nodeAt(e) && !e.relatedTarget?.closest?.('.node')) unpoint(); });
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
stage.addEventListener('keydown', e => {
  const dir = ARROWS[e.key], from = nodes.get(nodeAt(e)); if (!dir || !from) return;
  e.preventDefault(); let best = null, score = Infinity;
  for (const n of nodes.values()) {
    const dx = n.x - from.x, dy = n.y - from.y, along = dx * dir[0] + dy * dir[1], off = Math.abs(dx * dir[1]) + Math.abs(dy * dir[0]);
    if (n === from || along <= 4) continue;
    const s = along + off * 2; if (s < score) { score = s; best = n; }
  }
  if (best) { best.el.focus({ preventScroll: true }); point(best.key); reveal(best.key); }
});
addEventListener('keydown', e => {
  if (e.defaultPrevented || $('light').open) return;
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
  if (e.key === 'Escape') {
    if (mode === 'edit') { e.preventDefault(); return cancelEdit(); }
    if (e.target === $('find') && query) return;
    if (mode !== 'index' || document.body.classList.contains('listing')) { e.preventDefault(); const back = sel; close(); if (back) nodes.get(back)?.el.focus({ preventScroll: true }); }
  }
  if (typing || e.ctrlKey || e.metaKey || e.altKey || mode === 'edit') return;
  if (e.key === '/') { e.preventDefault(); close(); if (NARROW.matches) toggleList(true); $('find').focus(); }
  if (editing && (e.key === 'n' || e.key === 'N')) { e.preventDefault(); startEdit(view === 'people' ? 'person' : 'concept'); }
});

/* ---------- The rail: index, peek, detail, form, data ---------- */
function setMode(m) { mode = m; document.body.dataset.mode = m; drawRail(); light(); }
function open(key) { clearTimeout(leaveTimer); hot = null; sel = key; toggleList(false); setMode('detail'); $('rail').scrollTop = 0; reveal(key); }
function close() { sel = null; hot = null; toggleList(false); setMode('index'); if (NARROW.matches && !camFree) fit(true); }
function toggleList(on) { document.body.classList.toggle('listing', on); $('showlist').setAttribute('aria-expanded', String(on)); }

function matches() {
  const q = query.trim().toLowerCase(), hit = s => (s || '').toLowerCase().includes(q);
  const c = list('concepts').filter(c => !q || hit(c.name) || hit(c.note) || (c.checklist?.items || []).some(i => hit(i.name)) || hit(FIELDS[fieldOf(c)].name) || peopleOf(c).some(p => hit(p.name))).map(c => ({ key: keyC(c.id), item: c }));
  const p = list('people').filter(p => !q || hit(p.name) || hit(p.note)).map(p => ({ key: keyP(p.id), item: p }));
  return [...c, ...p];
}
const row = (key, why, tail) => h('li', null, h('button', { type: 'button', class: 'item', 'data-to': key, onclick: () => open(key),
  onpointerenter: e => { if (e.pointerType !== 'touch') { clearTimeout(leaveTimer); hot = key; light(); } }, onpointerleave: () => { hot = null; light(); },
  onfocus: e => { let v = true; try { v = e.target.matches(':focus-visible'); } catch {} if (v) { hot = key; light(); } }, onblur: () => { hot = null; light(); } },
  swatchOf(key, 24), h('span', null, get(key).name, tail && h('span', { class: 'soft small' }, '  ' + tail)), why && h('span', { class: 'why' }, why)));

let railSig = '';
function drawRail(force) {
  const rail = $('rail');
  if (mode === 'edit') { if (force || railSig !== 'edit') { railSig = 'edit'; steps ? drawSteps() : drawForm(); } return; }
  const key = mode === 'peek' ? hot || sel : sel;
  railSig = mode + key;
  if ((mode === 'peek' || mode === 'detail') && !get(key)) { sel = null; mode = 'index'; document.body.dataset.mode = 'index'; }
  rail.replaceChildren(...(mode === 'index' ? indexView() : key[0] === 'c' ? conceptView(key, mode === 'peek') : personView(key, mode === 'peek')).flat(9).filter(Boolean));
}

function indexView() {
  const found = matches(), out = [];
  if (!store.concepts.size && !store.people.size) return [loaded ? h('p', { class: 'soft' }, 'Concepts you add will be listed here.') : null, dataFoot()];
  if (query && !found.length) out.push(h('p', { class: 'soft', style: 'margin-top:12px' }, `Nothing matches “${query.trim()}”.`), editing && h('p', { style: 'margin-top:12px' }, h('button', { type: 'button', class: 'btn', onclick: () => { const name = query.trim(); clearFind(); startEdit('concept', { name }); } }, `Add “${query.trim()}”`)));
  if (view === 'concepts' || query) for (const f of FIELD_IDS) {
    const rows = found.filter(x => x.key[0] === 'c' && fieldOf(x.item) === f); if (!rows.length) continue;
    out.push(h('div', { class: 'group' }, h('h3', { onpointerenter: () => { fieldHot = f; light(); }, onpointerleave: () => { fieldHot = null; light(); } }, FIELDS[f].name, h('span', { class: 'soft small' }, rows.length)), h('ul', null, rows.map(x => row(x.key)))));
  }
  if (view === 'people' || query) {
    const rows = found.filter(x => x.key[0] === 'p');
    if (rows.length) out.push(h('div', { class: 'group' }, h('h3', null, 'People', h('span', { class: 'soft small' }, rows.length)), h('ul', null, rows.map(x => row(x.key, conceptsOf(x.item.id).map(c => c.name).join(', '))))));
  }
  return [...out, dataFoot()];
}
const dataFoot = () => h('div', { class: 'foot', style: 'display:block' },
  h('p', { class: 'small soft keys', style: 'margin-bottom:10px' }, editing ? 'Press N to add, / to find, and the arrow keys to move across the map.' : 'Press / to find, and the arrow keys to move across the map.'),
  h('p', { class: 'small soft' }, 'A map by ', h('a', { href: 'https://www.hadodesign.xyz/' }, 'Ha Do'), '.'),
  editing && unreadable.length ? h('p', { class: 'err' }, `Left out because the file can’t be read: ${unreadable.join(', ')}.`) : null,
  editing && h('p', { class: 'small soft', style: 'margin-top:10px' }, 'Editing is on in this browser. ', h('button', { type: 'button', class: 'linkish', onclick: () => { setEditing(false); drawRail(true); } }, 'Turn it off')));

const closeBtn = () => h('button', { type: 'button', class: 'btn', onclick: () => { const back = sel; close(); if (back) nodes.get(back)?.el.focus({ preventScroll: true }); } }, 'Close');
const poster = (key, label) => h('div', { class: 'poster' }, paint(document.createElement('canvas'), 344, 148, fieldOfKey(key), key), label);
const sources = item => (item.sources || []).filter(s => s.title || s.url).length ? h('div', { class: 'block' }, h('h3', null, 'Sources'), h('ul', { class: 'small' }, item.sources.filter(s => s.title || s.url).map(s => { const u = httpsUrl(s.url); return h('li', { style: 'margin-bottom:6px' }, u ? h('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, s.title || new URL(u).hostname) : s.title || s.url); }))) : null;

function conceptView(key, peek) {
  const c = get(key), links = linksOf(c.id), who = peopleOf(c);
  const connects = links.length ? h('div', { class: 'block', style: peek ? 'margin-top:14px' : null }, h('h3', null, peek ? 'Connects to' : `Connects to ${many(links.length, 'concept')}`), h('ul', null, links.map(({ link, other }) => row(keyC(other.id), link.why))))
    : peek ? null : h('div', { class: 'block' }, h('h3', null, 'No connections yet'), editing && h('p', { class: 'soft' }, 'Edit this concept, then press others on the map to connect them.'));
  if (peek) return [
    NARROW.matches ? h('div', { class: 'row spread' }, h('h2', { style: 'font-size:22px' }, c.name), h('button', { type: 'button', class: 'btn go', onclick: () => open(key) }, 'Open')) : [poster(key), h('h2', null, c.name)],
    h('p', { class: 'meta' }, [FIELDS[fieldOf(c)].name, ...who.map(p => p.name)].join(', ')),
    !NARROW.matches && c.note ? h('p', { class: 'note' }, c.note) : null, connects];
  return [
    poster(key, closeBtn()), h('h2', null, c.name),
    h('p', { class: 'meta' }, FIELDS[fieldOf(c)].name),
    c.note ? h('p', { class: 'note' }, c.note) : null,
    checklist(c),
    (c.images || []).map(im => shot(im)),
    who.length ? h('div', { class: 'block' }, h('h3', null, 'People'), h('div', { class: 'chips' }, who.map(p => h('button', { type: 'button', class: 'chip', onclick: () => open(keyP(p.id)) }, swatchOf(keyP(p.id), 28), p.name)))) : null,
    connects, sources(c), actions(key)];
}
/* A list to check a design against, inside an entry. Ticks belong to whoever is looking: they stay in this browser. */
const kept = (name, value) => { try { if (value === undefined) return JSON.parse(localStorage.getItem(name)); value ? localStorage.setItem(name, JSON.stringify(value)) : localStorage.removeItem(name); } catch {} return null; };
const ticks = new Map();   // concept id -> names of the ticked items
const ticksOf = id => { if (!ticks.has(id)) ticks.set(id, new Set([kept('map-checks:' + id) || []].flat())); return ticks.get(id); };
function checklist(c) {
  const l = c.checklist, on = ticksOf(c.id); if (!l) return null;
  const count = h('p', { class: 'small', role: 'status' }), url = httpsUrl(l.url);
  const boxes = l.items.map(i => h('input', { type: 'checkbox', onchange: e => { e.target.checked ? on.add(i.name) : on.delete(i.name); draw(); } }));
  const clear = h('button', { type: 'button', class: 'btn', onclick: () => {
    const was = [...on]; on.clear(); draw(); boxes[0].focus({ preventScroll: true });
    toast('Ticks cleared.', 'Undo', () => { was.forEach(name => on.add(name)); draw(); if (!block.isConnected) drawRail(true); });
  } }, 'Clear');
  const block = h('div', { class: 'block checks' }, h('h3', null, l.title), l.intro ? h('p', { class: 'small soft' }, l.intro) : null,
    l.source || url ? h('p', { class: 'small soft', style: 'margin-top:6px' }, 'Source: ', url ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, l.source || new URL(url).hostname) : l.source) : null,
    h('div', { class: 'checkbar' }, count, clear),
    h('ol', null, l.items.map((i, n) => h('li', null, h('label', null, boxes[n], h('span', null, h('span', { class: 'name' }, `${n + 1}. ${i.name}`), i.asks ? h('span', { class: 'asks' }, i.asks) : null)), i.file ? shot({ file: i.file, alt: i.shows, w: 1200, h: 800 }, true) : null))),
    h('p', { class: 'small soft' }, 'Your ticks are kept in this browser only.'));
  function draw() {
    l.items.forEach((i, n) => { boxes[n].checked = on.has(i.name); });
    const done = boxes.filter(b => b.checked).length; count.textContent = `${done} of ${l.items.length} checked`; clear.disabled = !done;
    kept('map-checks:' + c.id, on.size ? [...on] : null);
  }
  draw();
  return block;
}
function personView(key, peek) {
  const p = get(key), mine = conceptsOf(p.id), near = new Map();
  for (const c of mine) for (const q of peopleOf(c)) if (q.id !== p.id) near.set(q.id, [...(near.get(q.id) || []), c.name]);
  const ideas = mine.length ? h('div', { class: 'block', style: peek ? 'margin-top:14px' : null }, h('h3', null, 'Concepts'), h('ul', null, mine.map(c => row(keyC(c.id), peek ? null : FIELDS[fieldOf(c)].name)))) : h('p', { class: 'soft block' }, 'Not on any concept yet.');
  if (peek) return [NARROW.matches ? h('div', { class: 'row spread' }, h('h2', { style: 'font-size:22px' }, p.name), h('button', { type: 'button', class: 'btn go', onclick: () => open(key) }, 'Open')) : [poster(key), h('h2', null, p.name)], !NARROW.matches && p.note ? h('p', { class: 'note', style: 'margin-top:10px' }, p.note) : null, ideas];
  return [
    poster(key, closeBtn()), h('h2', null, p.name),
    h('p', { class: 'meta' }, 'Person'),
    p.note ? h('p', { class: 'note' }, p.note) : null, ideas,
    near.size ? h('div', { class: 'block' }, h('h3', null, 'Shares ideas with'), h('ul', null, [...near].map(([id, names]) => row(keyP(id), names.join(', '))))) : null,
    sources(p), actions(key)];
}
const pictureUrl = im => im.preview || 'images/' + encodeURIComponent(im.file);
function shot(im, bare) {   // bare: no words under the picture, they show once it's enlarged
  const img = h('img', { src: pictureUrl(im), alt: im.alt || '', loading: 'lazy', width: im.w, height: im.h });
  img.addEventListener('error', () => img.closest('figure')?.replaceWith(h('p', { class: 'soft small', style: 'margin-top:12px' }, `A picture couldn't be loaded${im.alt ? ': ' + im.alt : '.'}`)));
  return h('figure', null, h('button', { type: 'button', 'aria-label': 'Enlarge picture' + (im.alt ? ': ' + im.alt : ''), onclick: () => { $('lightimg').src = img.src; $('lightimg').alt = im.alt || ''; $('lightcap').textContent = bare && im.alt || ''; $('light').showModal(); } }, img),
    !bare && (im.alt || im.credit) ? h('figcaption', null, [im.alt, im.credit].filter(Boolean).map(s => s.replace(/\.?$/, '.')).join(' ')) : null);
}
function actions(key) {
  if (!editing) return null;
  const box = h('div', null), item = get(key), isC = key[0] === 'c';
  return [h('div', { class: 'foot' },
    h('button', { type: 'button', class: 'btn', id: 'edit', onclick: () => startEdit(isC ? 'concept' : 'person', null, item.id) }, 'Edit'),
    h('button', { type: 'button', class: 'btn bad', id: 'delete', onclick: () => {
      const names = isC ? [] : conceptsOf(item.id).map(c => c.name);
      box.replaceChildren(h('div', { class: 'ask' },
        h('p', null, item.listed === false ? `${item.name} has no file of their own. To take them off the map, take the name out of ${names.join(', ')}.` : `GitHub will show the file. Commit the change there to delete ${item.name}.${names.length ? ` Then take the name out of ${names.join(', ')}, or it stays on the map.` : ''}`),
        h('div', { class: 'row' }, item.listed === false ? null : h('a', { class: 'btn go', href: onGitHub('delete', fileOf(key)), target: '_blank', rel: 'noopener' }, 'Delete on GitHub'), h('button', { type: 'button', class: 'btn', onclick: () => box.replaceChildren() }, 'Keep')))); box.querySelector('a,button').focus();
    } }, 'Delete')), box];
}
const confirmBox = (text, yes, onyes, onno, no = 'Keep') => h('div', { class: 'ask', role: 'group', 'aria-label': text }, h('p', null, text), h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn go', onclick: onyes }, yes), h('button', { type: 'button', class: 'btn', onclick: onno }, no)));

/* ---------- Add and edit ---------- */
function startEdit(kind, seed, id) {
  if (!editing) return;
  const old = id ? store[kind === 'concept' ? 'concepts' : 'people'].get(id) : null, src = (old?.sources || []).map(s => ({ ...s }));
  hot = null; steps = null; toggleList(false);
  if (kind === 'concept') draft = { kind, id: id || null, name: old?.name || '', field: old ? fieldOf(old) : 'interaction', note: old?.note || '',
    people: (old ? peopleOf(old) : []).map(p => ({ to: p.id, name: p.name })), links: (id ? linksOf(id) : []).filter(x => x.link.from === id).map(x => ({ to: x.other.id, name: x.other.name, why: x.link.why || '' })),
    images: (old?.images || []).map(i => ({ ...i })), checklist: old?.checklist || null, sources: src, ...seed };
  else draft = { kind, id: old && old.listed !== false ? id : null, name: old?.name || '', note: old?.note || '', sources: src, ...seed };
  if (!draft.sources.length) draft.sources.push({ title: '', url: '' });
  draft.was = plainDraft();
  setMode('edit'); $('rail').scrollTop = 0; $('f-name')?.focus();
}
const plainDraft = () => { const { was, ...rest } = draft; return JSON.stringify(rest); };
function cancelEdit() {
  const leave = () => { for (const i of draft.images || []) if (i.preview) URL.revokeObjectURL(i.preview); const back = draft.id && (draft.kind === 'concept' ? keyC : keyP)(draft.id); draft = null; steps = null; if (back && get(back)) open(back); else close(); };
  if (plainDraft() === draft.was) return leave();
  $('ask')?.replaceChildren(confirmBox('Leave without saving your changes?', 'Leave', leave, () => $('ask').replaceChildren(), 'Keep editing')); $('ask')?.querySelector('button').focus();
}

let refreshLinks = () => {};
function toggleLink(id) {
  if (id === draft.id || steps) return;
  const i = draft.links.findIndex(l => l.to === id);
  if (i >= 0) draft.links.splice(i, 1); else draft.links.push({ to: id, name: store.concepts.get(id).name, why: '' });
  refreshLinks(); light();
}

/* Type a few letters, press Enter: picks the best match, or makes a new one from what was typed. */
function picker({ id, label, hint, placeholder, options, chosen, noun, extra, onchange, known }) {
  const input = h('input', { class: 'input', id, placeholder, autocomplete: 'off', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': id + '-opts', 'aria-autocomplete': 'list' });
  const opts = h('ul', { class: 'opts', id: id + '-opts', role: 'listbox', 'aria-label': label, hidden: true }), rows = h('div'); let shown = [], at = 0;
  const drawRows = () => rows.replaceChildren(...chosen().map((t, i) => h('div', { class: 'tok' }, h('span', { class: 'name' }, t.to && get(t.key(t.to)) ? swatchOf(t.key(t.to), 24) : null, h('span', null, t.name, t.to ? null : h('span', { class: 'hint' }, '  new'))),
    h('button', { type: 'button', class: 'x', 'aria-label': 'Remove ' + t.name, onclick: () => { t.drop(); drawRows(); onchange?.(); input.focus(); } }, '×'), extra?.(t, i))));
  const hide = () => { opts.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
  const drawOpts = () => {
    const q = input.value.trim().toLowerCase(), taken = new Set(chosen().map(t => t.name.toLowerCase()));
    shown = options().filter(o => !taken.has(o.name.toLowerCase()) && o.name.toLowerCase().includes(q)).sort((a, b) => (b.name.toLowerCase().startsWith(q) - a.name.toLowerCase().startsWith(q)) || byName(a, b)).slice(0, 40);
    if (q && !known && !options().some(o => o.name.toLowerCase() === q) && !taken.has(q)) shown.push({ name: input.value.trim(), fresh: true });
    at = Math.min(at, Math.max(0, shown.length - 1));
    opts.replaceChildren(...shown.map((o, i) => h('li', { role: 'option', id: `${id}-o${i}`, 'aria-selected': String(i === at), onpointerdown: e => e.preventDefault(), onclick: () => pick(o) }, o.fresh ? null : swatchOf(o.key, 24), o.fresh ? `Add “${o.name}” as a new ${noun}` : o.name)));
    const on = shown.length > 0; opts.hidden = !on; input.setAttribute('aria-expanded', String(on));
    if (on) { input.setAttribute('aria-activedescendant', `${id}-o${at}`); opts.children[at].scrollIntoView?.({ block: 'nearest' }); }
  };
  const pick = o => { onpick(o); input.value = ''; at = 0; drawRows(); drawOpts(); onchange?.(); };
  let onpick = () => {};
  input.addEventListener('input', () => { at = 0; drawOpts(); }); input.addEventListener('focus', drawOpts); input.addEventListener('click', drawOpts); input.addEventListener('blur', () => setTimeout(hide, 120));
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (shown.length) { at = (at + (e.key === 'ArrowDown' ? 1 : shown.length - 1)) % shown.length; drawOpts(); } }
    else if (e.key === 'Enter' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); if (input.value.trim() && shown[at]) pick(shown[at]); }
    else if (e.key === 'Escape' && !opts.hidden) { e.preventDefault(); e.stopPropagation(); hide(); }
  });
  drawRows();
  return { el: h('div', { class: 'pick' }, h('label', { for: id }, label, hint && h('span', { class: 'hint' }, '  ' + hint)), rows, h('div', { style: 'margin-top:8px' }, input, opts)), redraw: drawRows, set onpick(f) { onpick = f; } };
}
const tokens = (arr, key, more = () => ({})) => arr.map((t, i) => ({ ...t, key, drop: () => arr.splice(arr.indexOf(t), 1), ...more(t, i), src: t }));

function drawForm() {
  const d = draft, isC = d.kind === 'concept', rail = $('rail');
  const bind = (el, obj, prop) => { el.addEventListener('input', () => { obj[prop] = el.value; }); return el; };
  const parts = [h('h2', null, d.id ? 'Edit ' + (d.name || d.kind) : isC ? 'New concept' : 'New person'),
    !d.id && h('p', { class: 'soft small', style: 'margin-top:6px' }, isC ? 'Only the name is needed. Everything else can wait.' : 'To put someone on the map, naming them on a concept is enough. This adds a note about them.'),
    h('label', { for: 'f-name' }, 'Name'), bind(h('input', { class: 'input', id: 'f-name', value: d.name, maxlength: 120, autocomplete: 'off', placeholder: isC ? 'Occam’s razor' : 'Full name' }), d, 'name')];
  if (isC) parts.push(h('div', { class: 'lab', id: 'f-field' }, 'Field'), h('div', { class: 'swatches', role: 'radiogroup', 'aria-labelledby': 'f-field' }, FIELD_IDS.map(f => h('label', null, h('input', { type: 'radio', name: 'field', id: 'f-' + f, value: f, checked: d.field === f, onchange: () => { d.field = f; } }), h('div', { class: 'tile' }, paint(document.createElement('canvas'), 108, 44, f, 'tile' + f)), FIELDS[f].name))));
  parts.push(h('label', { for: 'f-note' }, 'Note'), bind(h('textarea', { class: 'input', id: 'f-note', value: d.note, placeholder: isC ? 'What it means to you, and where you’ve seen it work' : 'Why this person matters to your thinking' }), d, 'note'));
  if (isC) {
    const link = picker({ id: 'f-link', label: 'Connections', hint: NARROW.matches ? '' : 'or press concepts on the map', placeholder: 'Type a few letters, then Enter', noun: 'concept', known: true,
      options: () => list('concepts').filter(c => c.id !== d.id).map(c => ({ name: c.name, to: c.id, key: keyC(c.id) })), chosen: () => tokens(d.links, keyC), onchange: light,
      extra: (t, i) => bind(h('input', { class: 'input', id: 'f-why-' + i, value: t.src.why, placeholder: 'Why they connect (optional)', 'aria-label': 'Why it connects to ' + t.name, onkeydown: e => { if (e.key === 'Enter' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); $('f-link').focus(); } } }), t.src, 'why') });
    link.onpick = o => { d.links.push({ to: o.to || null, name: o.name, why: '' }); }; refreshLinks = link.redraw;
    const who = picker({ id: 'f-people', label: 'People', placeholder: 'Type a name, then Enter', noun: 'person', options: () => list('people').map(p => ({ name: p.name, to: p.id, key: keyP(p.id) })), chosen: () => tokens(d.people, keyP) });
    who.onpick = o => { d.people.push({ to: o.to || null, name: o.name }); };
    const inbound = d.id ? linksOf(d.id).filter(x => x.link.from !== d.id) : [];
    parts.push(link.el, inbound.length ? h('p', { class: 'hint', style: 'margin-top:8px' }, 'Also connected from ' + inbound.map(x => x.other.name).join(', ') + '. Change those by editing them.') : null, who.el, picturesPart(),
      d.checklist ? h('p', { class: 'hint', style: 'margin-top:16px' }, `The checklist (${many(d.checklist.items.length, 'item')}) stays as it is. To change it, edit the file itself.`) : null);
  }
  const src = h('div'), drawSrc = () => src.replaceChildren(...d.sources.map((s, i) => h('div', { style: 'display:grid;gap:6px;margin-bottom:12px' }, bind(h('input', { class: 'input', id: `f-src-${i}`, value: s.title || '', placeholder: 'Title', 'aria-label': `Source ${i + 1} title` }), s, 'title'), bind(h('input', { class: 'input', id: `f-url-${i}`, value: s.url || '', placeholder: 'https://', inputmode: 'url', 'aria-label': `Source ${i + 1} link` }), s, 'url'))));
  drawSrc();
  parts.push(h('div', { class: 'lab' }, 'Sources'), src, h('button', { type: 'button', class: 'btn', onclick: () => { d.sources.push({ title: '', url: '' }); drawSrc(); $(`f-src-${d.sources.length - 1}`).focus(); } }, 'Add another source'));
  parts.push(h('div', { class: 'bar' }, h('button', { type: 'submit', class: 'btn go', id: 'save' }, 'Continue'), h('button', { type: 'button', class: 'btn', id: 'cancel', onclick: cancelEdit }, 'Cancel'), h('div', { id: 'ask', style: 'flex-basis:100%', role: 'status' })));
  rail.replaceChildren(h('form', { novalidate: true, autocomplete: 'off', onsubmit: e => { e.preventDefault(); save(); }, onkeydown: e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); save(); } } }, parts));
}

let refreshShots = () => {};
function picturesPart() {
  const d = draft, rows = h('div'), file = h('input', { type: 'file', id: 'f-file', accept: 'image/png,image/jpeg,image/gif,image/webp,image/svg+xml', multiple: true, 'aria-label': 'Choose pictures', onchange: e => { addShots([...e.target.files]); e.target.value = ''; } });
  const drop = h('div', { class: 'drop', ondragover: e => { e.preventDefault(); drop.classList.add('over'); }, ondragleave: () => drop.classList.remove('over'), ondrop: e => { e.preventDefault(); drop.classList.remove('over'); addShots([...e.dataTransfer.files]); } }, 'Choose, drop or paste pictures', file);
  const field = (im, prop, ph, i) => { const el = h('input', { class: 'input', id: `f-${prop}-${i}`, value: im[prop] || '', placeholder: ph, 'aria-label': `Picture ${i + 1}: ${ph}` }); el.addEventListener('input', () => { im[prop] = el.value; }); return el; };
  refreshShots = () => rows.replaceChildren(...d.images.map((im, i) => h('div', { class: 'shot' }, im.file || im.preview ? h('img', { src: pictureUrl(im), alt: '' }) : h('div', { class: 'wait' }, 'Reading…'),
    h('div', { class: 'in' }, field(im, 'alt', 'What it shows', i), field(im, 'credit', 'Credit', i)), h('button', { type: 'button', class: 'x', 'aria-label': `Remove picture ${i + 1}`, onclick: () => { d.images.splice(d.images.indexOf(im), 1); refreshShots(); } }, '×'))));
  refreshShots();
  return h('div', null, h('div', { class: 'lab' }, 'Pictures'), rows, h('div', { style: 'margin-top:8px' }, drop), h('p', { class: 'err', id: 'shoterr', role: 'status' }));
}
async function shrink(file) {   // photos come down to 2000px; drawings, GIFs and anything small go up as they are
  if (!/jpeg|png|webp/.test(file.type) || typeof createImageBitmap !== 'function') return { blob: file };
  try {
    const bmp = await createImageBitmap(file), f = Math.min(1, 2000 / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * f), hh = Math.round(bmp.height * f);
    if (f === 1 && file.size < 1.5e6) return { blob: file, w, h: hh };
    const c = document.createElement('canvas'); c.width = w; c.height = hh; c.getContext('2d').drawImage(bmp, 0, 0, w, hh);
    const blob = await new Promise(r => c.toBlob(r, file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp', .88));
    return blob && blob.size < file.size ? { blob, w, h: hh } : { blob: file, w: bmp.width, h: bmp.height };
  } catch { return { blob: file }; }
}
async function addShots(files) {
  const d = draft, err = t => { const e = $('shoterr'); if (e && draft === d) e.textContent = t; };
  if (!files.length || d?.kind !== 'concept' || steps) return;
  err('');
  for (const file of files) {
    if (!EXT[file.type]) { err(`${file.name || 'That file'} isn’t a PNG, JPEG, GIF, WebP or SVG picture.`); continue; }
    const im = { alt: '', credit: '' }; d.images.push(im); refreshShots();
    const { blob, w, h: hh } = await shrink(file);
    Object.defineProperty(im, 'blob', { value: blob }); im.type = blob.type || file.type; im.preview = URL.createObjectURL(blob); if (w) { im.w = w; im.h = hh; }
    if (draft === d) refreshShots();
  }
}
addEventListener('paste', e => { const files = [...(e.clipboardData?.files || [])].filter(f => f.type.startsWith('image/')); if (mode === 'edit' && files.length) { e.preventDefault(); addShots(files); } });

/* ---------- Saving: the form writes the file, and you commit it on GitHub ---------- */
const EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg' };
const slug = s => s.normalize('NFKD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const fileOf = key => `${key[0] === 'c' ? 'concepts' : 'people'}/${idOf(key)}.yml`;
const inRepo = path => [site.folder, path].filter(Boolean).join('/');
const onGitHub = (act, path) => `https://github.com/${site.repo}/${act}/${encodeURIComponent(site.branch)}/${inRepo(path).split('/').map(encodeURIComponent).join('/')}`;
const newOnGitHub = (path, text) => `https://github.com/${site.repo}/new/${encodeURIComponent(site.branch)}?filename=${encodeURIComponent(inRepo(path))}` + (text ? `&value=${encodeURIComponent(text)}` : '');

/* Plain words stay plain, anything that could mean something else in YAML gets quotes. */
const quoted = s => /^\p{L}[\p{L}\p{N} ,.'’()&-]*$/u.test(s) && s === s.trim() && !/^(true|false|yes|no|on|off|null|y|n)$/i.test(s) ? s : JSON.stringify(s);
function fileText(d) {
  const out = ['---', 'title: ' + quoted(d.name)], list = (key, rows) => { if (rows.length) out.push(key + ':', ...rows); };
  const pairs = o => Object.entries(o).filter(([, v]) => v !== '' && v != null).map(([k, v], i) => `${i ? '    ' : '  - '}${k}: ${typeof v === 'number' ? v : quoted(v)}`);
  if (d.kind === 'concept') out.push('field: ' + d.field);
  const note = d.note.replace(/\r\n?/g, '\n').trim();
  if (note) /[\t\u0000-\u0009\u000b-\u001f\u0085\u2028\u2029]/.test(note) ? out.push('note: ' + JSON.stringify(note)) : out.push('note: |-', ...note.split('\n').map(l => l.trim() ? '  ' + l.trimEnd() : ''));
  if (d.kind === 'concept') {
    list('people', [...new Set(d.people.map(p => p.name.trim()))].map(n => '  - ' + quoted(n)));
    list('connects', d.links.flatMap(l => pairs({ to: l.name, why: l.why.trim() })));
    list('pictures', d.images.flatMap(i => pairs({ file: i.file, shows: (i.alt || '').trim(), credit: (i.credit || '').trim(), width: i.w, height: i.h })));
    if (d.checklist) {
      const { items, ...head } = d.checklist, lines = (o, pad, first = pad) => Object.entries(o).filter(([, v]) => v).map(([k, v], i) => `${i ? pad : first}${k}: ${quoted(v)}`);
      out.push('checklist:', ...lines(head, '  '), '  items:', ...items.flatMap(i => lines(i, '      ', '    - ')));
    }
  }
  list('sources', d.sources.flatMap(s => pairs(s)));
  return out.join('\n') + '\n---\n';
}

let steps = null;   // after Continue: { path, text, isNew, pictures }
function save() {
  const d = draft, say = t => $('ask')?.replaceChildren(h('p', { class: 'err' }, t)), name = d.name.trim();
  if (!name) { say('Give it a name first.'); $('f-name').focus(); return; }
  const kind = d.kind === 'concept' ? 'concepts' : 'people', twin = [...store[kind].values()].find(x => x.id !== d.id && x.listed !== false && x.name.toLowerCase() === name.toLowerCase());
  if (twin) { say(`${twin.name} is already on the map.`); return; }
  if (d.images?.some(i => !i.file && !i.preview)) { say('A picture is still being read. Try again in a moment.'); return; }
  const src = d.sources.map(s => ({ title: (s.title || '').trim(), url: (s.url || '').trim() })).filter(s => s.title || s.url);
  if (src.some(s => s.url && !httpsUrl(s.url))) { say('Source links need to start with https://'); return; }
  let id = d.id;
  if (!id) { const base = slug(name) || 'entry-' + Date.now().toString(36); id = base; for (let n = 2; store[kind].has(id) && store[kind].get(id).listed !== false; n++) id = `${base}-${n}`; }
  const taken = new Set([...store.concepts.values()].flatMap(c => [...c.images, ...(c.checklist?.items || [])].map(i => i.file))); for (const i of d.images || []) if (i.file) taken.add(i.file);
  for (const i of d.images || []) if (!i.file) { const ext = EXT[i.type]; let f = `${id}.${ext}`; for (let n = 2; taken.has(f); n++) f = `${id}-${n}.${ext}`; taken.add(f); i.file = f; }
  steps = { path: `${kind}/${id}.yml`, isNew: !d.id, text: fileText({ ...d, name, sources: src }), pictures: (d.images || []).filter(i => i.blob) };
  drawSteps(); $('rail').scrollTop = 0; $('rail').querySelector('h2').focus();
}
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Copied.'); return true; } catch { const t = $('filetext'); t.closest('details').open = true; t.focus(); t.select(); toast('Press copy on your keyboard.'); return false; } }
function drawSteps() {
  const { path, isNew, text, pictures } = steps, full = newOnGitHub(path, text), fits = isNew && full.length < 7000, out = [];
  const go = (href, label, onclick) => h('a', { class: 'btn go', href, target: '_blank', rel: 'noopener', onclick }, label);
  const copyBtn = h('button', { type: 'button', class: 'btn', id: 'copy', onclick: () => copy(text) }, 'Copy the text');
  if (pictures.length) out.push(['Add the ' + (pictures.length === 1 ? 'picture' : 'pictures'), `Save ${pictures.length === 1 ? 'it' : 'them'} to your computer, drop ${pictures.length === 1 ? 'it' : 'them'} on GitHub’s upload page, and commit. Keep the file ${pictures.length === 1 ? 'name' : 'names'}.`,
    ...pictures.map(i => h('a', { class: 'btn', href: i.preview, download: i.file }, 'Save ' + i.file)), go(onGitHub('upload', 'images'), 'Open the upload page')]);
  if (fits) out.push(['Commit the entry', 'GitHub opens with the file filled in. Press Commit changes. If it opens empty, copy the text and paste it in.', go(full, 'Open it on GitHub'), copyBtn]);
  else out.push(['Copy the entry', isNew ? 'It’s too long to hand over in a link, so take it along.' : 'This is the whole file with your changes in it.', copyBtn],
    ['Commit the entry', isNew ? 'Paste the text into the new file, then press Commit changes.' : 'Select everything in the file, paste over it, then press Commit changes.', go(isNew ? newOnGitHub(path) : onGitHub('edit', path), 'Open it on GitHub')]);
  $('rail').replaceChildren(h('h2', { tabindex: '-1', style: 'outline:none' }, out.length === 1 ? 'One step on GitHub' : `${['', '', 'Two', 'Three'][out.length]} steps on GitHub`),
    h('p', { class: 'soft', style: 'margin-top:8px' }, 'It shows up on the map a few minutes after you commit.'),
    h('ol', { class: 'steps' }, out.map(([title, body, ...acts]) => h('li', null, h('h3', null, title), h('p', { class: 'soft' }, body), h('div', { class: 'chips', style: 'margin-top:10px' }, acts)))),
    h('details', { class: 'block' }, h('summary', null, 'See the file'), h('p', { class: 'small soft', style: 'margin:8px 0;overflow-wrap:anywhere' }, inRepo(path)), h('textarea', { class: 'input', id: 'filetext', readonly: true, rows: 12, 'aria-label': 'The file’s text', value: text })),
    h('div', { class: 'bar' }, h('button', { type: 'button', class: 'btn go', id: 'finish', onclick: () => { draft.was = plainDraft(); cancelEdit(); } }, 'Done'), h('button', { type: 'button', class: 'btn', id: 'back', onclick: () => { for (const i of steps.pictures) delete i.file; steps = null; drawForm(); $('rail').scrollTop = 0; } }, 'Back to the form')));
}

let toastTimer, toastEnd;
function toast(text, act, fn, end) {
  clearTimeout(toastTimer); toastEnd?.(); toastEnd = end || null;
  $('toast').replaceChildren(h('span', null, text), act ? h('button', { type: 'button', onclick: () => { clearTimeout(toastTimer); toastEnd = null; $('toast').hidden = true; fn(); } }, act) : '');
  $('toast').hidden = false; toastTimer = setTimeout(() => { $('toast').hidden = true; toastEnd?.(); toastEnd = null; }, act ? 9000 : 3200);
}

/* ---------- Toolbar ---------- */
function setView(v, chosen) {
  view = v; if (chosen) viewChosen = true;
  for (const k of ['concepts', 'people']) $('view-' + k).setAttribute('aria-pressed', String(k === v));
  camFree = false; drawMap(); if (mode === 'index') drawRail(true); say();
}
$('view-concepts').onclick = () => setView('concepts', true);
$('view-people').onclick = () => setView('people', true);
$('add').onclick = $('sayadd').onclick = () => { if (mode === 'edit') return $('f-name')?.focus(); startEdit(view === 'people' ? 'person' : 'concept'); };
$('showlist').onclick = () => { const on = !(mode === 'index' && document.body.classList.contains('listing')); if (mode === 'edit') return cancelEdit(); close(); toggleList(on); };
$('zoom-in').onclick = () => zoomBy(1.3, undefined, undefined, true);
$('zoom-out').onclick = () => zoomBy(1 / 1.3, undefined, undefined, true);
$('zoom-fit').onclick = () => fit(true);
function setEditing(on) { editing = on; try { on ? localStorage.setItem('map-editing', '1') : localStorage.removeItem('map-editing'); } catch {} $('add').hidden = !on; }
function clearFind() { query = ''; $('find').value = ''; }
$('find').addEventListener('input', e => { if (mode === 'edit') return; query = e.target.value; sel = null; hot = null; setMode('index'); });
$('find').addEventListener('keydown', e => { if (e.key === 'Enter' && query) { const m = matches()[0]; if (m) { e.preventDefault(); clearFind(); open(m.key); } } if (e.key === 'Escape' && query) { e.preventDefault(); clearFind(); setMode(mode); } });
$('light').addEventListener('click', e => { if (e.target === $('light')) $('light').close(); });

function say(text) {
  const empty = loaded && !nodes.size;
  $('say').hidden = !text && !empty; $('sayadd').hidden = !(empty && editing && !text);
  if (text) $('saytext').textContent = text;
  else if (empty) $('saytext').textContent = view === 'people' ? 'Nobody on the map yet.' : 'Nothing on the map yet.';
}

/* ---------- Start ---------- */
let frame = 0;
const soon = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; drawMap(); if (mode !== 'edit') drawRail(true); say(); }); };
/* The files are written by hand as often as by the form, so take nothing for granted.
   People and connections are given by name (or by file name); a person without a file still gets a place on the map. */
const text = x => typeof x === 'string' ? x.trim() : typeof x === 'number' ? String(x) : '', rows = x => Array.isArray(x) ? x : x == null || x === '' ? [] : [x];
function read(data) {
  const ids = s => slug(text(s)), srcs = x => rows(x).map(s => typeof s === 'string' ? { title: '', url: s } : { title: text(s?.title), url: text(s?.url) }).filter(s => s.title || s.url);
  const named = kind => rows(data[kind]).filter(Boolean).filter(d => text(d.title) || (unreadable.push(`${kind}/${d.id}.yml`), false));
  Object.assign(site, data.site || {}); unreadable = [];
  for (const p of named('people')) store.people.set(p.id, { id: p.id, name: text(p.title), note: text(p.note), sources: srcs(p.sources) });
  const person = n => { const t = text(n), k = t.toLowerCase(); if (!t) return null; const known = store.people.get(t) || [...store.people.values()].find(p => p.name.toLowerCase() === k) || store.people.get(ids(t)); if (known) return known.id; const id = ids(t) || t; store.people.set(id, { id, name: t, note: '', sources: [], listed: false }); return id; };
  const checks = x => {   // a plain list of names works too
    const from = Array.isArray(x) ? { items: x } : x || {}, items = rows(from.items).map(i => i && typeof i === 'object' ? i : { name: i }).map(i => ({ name: text(i.name), asks: text(i.asks), file: text(i.file), shows: text(i.shows) })).filter(i => i.name);
    return items.length ? { title: text(from.title) || 'Checklist', intro: text(from.intro), source: text(from.source), url: text(from.url), items } : null;
  };
  const found = named('concepts');
  for (const c of found) store.concepts.set(c.id, { id: c.id, name: text(c.title), field: text(c.field).toLowerCase(), note: text(c.note), people: [...new Set(rows(c.people).map(person).filter(Boolean))], sources: srcs(c.sources), checklist: checks(c.checklist),
    images: rows(c.pictures).map(i => typeof i === 'string' ? { file: i } : i).filter(i => text(i?.file)).map(i => ({ file: text(i.file), alt: text(i.shows), credit: text(i.credit), w: +i.width || undefined, h: +i.height || undefined })) });
  const concept = n => { const t = text(n), k = t.toLowerCase(); return store.concepts.has(t) ? t : [...store.concepts.values()].find(c => c.name.toLowerCase() === k)?.id || (store.concepts.has(ids(t)) ? ids(t) : null); };
  for (const c of found) for (const l of rows(c.connects)) {
    const to = concept(typeof l === 'string' ? l : l?.to), id = to && linkId(c.id, to); if (!to || to === c.id) continue;
    const had = store.links.get(id); if (!had || !had.why) store.links.set(id, { id, a: [c.id, to].sort()[0], b: [c.id, to].sort()[1], why: text(l?.why), from: had ? had.from : c.id });
  }
}
async function start() {
  const ask = new URLSearchParams(location.search).get('edit');
  let kept = null; try { kept = localStorage.getItem('map-editing'); } catch {}
  setEditing(ask == null ? !!kept : ask !== 'off');
  new ResizeObserver(() => { if (stage.clientWidth && (stage.clientWidth !== size.W || tall() !== size.H)) soon(); }).observe(stage);
  document.fonts?.ready.then(() => { if (nodes.size) { shape = ''; soon(); } });
  NARROW.addEventListener?.('change', () => { shape = ''; soon(); });
  addEventListener('beforeunload', e => { if (mode === 'edit' && draft && !steps && plainDraft() !== draft.was) e.preventDefault(); });
  drawRail();
  try { const r = await fetch('map.json', { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); read(await r.json()); }
  catch { say('The map couldn’t be loaded. Try reloading the page.'); return; }
  loaded = true; view = site.open_on === 'people' ? 'people' : 'concepts';
  setView(view); drawRail(true);
}
start();

window.__map = { nodes, store, size, cam, get edges() { return edges; }, get mode() { return mode; }, get draft() { return draft; }, get steps() { return steps; }, fileText };   // for tests
}
