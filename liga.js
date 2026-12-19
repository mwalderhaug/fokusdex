/* ---------- LIGAEN PÅ SKJERMEN (steg 7, område 6: lig1) ----------
   Jazz 8.12: «Det må også være tydelig at det er ligasystem, og at vise enkelt at beløninnger øker desto høyere man kommer opp i systemet (mye dopamin og
   ønske om å ta seg øverst).» Jazz 10.12: «Gjør alt bedre, og mer "epic" og tøft. Spesielt grafikk.»
   Fila eier alt ligaen viser: merkene (smidd metall, tegnet i kode), ligakortet på forsiden, stigen som et sted (tårnet), seremonien ved opprykk (smia),
   nedrykket, stjernene og skjoldet, og premiene (mandagskista, mesterens ess, rekordene og ligapakken som vokser). Reglene står i league.js og røres ikke her.
   Lastes etter bui.js og før ui.js: funksjonene i bui.js pakkes inn nederst (ligHook), og ingenting her leser ui.js før noe tegnes.
   UTSEENDET ER LETT Å BYTTE (LIGSKINS): et skin har fargene, formspråket til merkene og maleren til tårnet. Alt annet spør skinnet. Remakens runde 2 viser
   Jazz retninger for ligaen; valget hans tas inn som et nytt skin (eller som endringer i «spire») uten at reglene, krokene eller seremoniene må skrives om.
   Grensene: alt tegnes i kode, høyst tre blink i sekundet (ligFlash holder tellingen), calm() gir stillbilder, 320 px skal holde, og tårnet og seremoniene
   er mørk sone (som kampene og filmene). Forklaringer går gjennom tl() med norsk i LNO; navn og knapper står på engelsk. */
const LIG = { uid: 0, skin: 'spire', emb: {}, w: null, c: null, fl: [], fin: null, fame: null };

/* ---------- Farger ---------- */
const ligHex = c => { c = String(c).replace('#', ''); if (c.length === 3) c = c.replace(/./g, x => x + x); const n = parseInt(c.slice(0, 6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const ligRgb = a => '#' + a.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
const ligMix = (a, b, t) => { const A = ligHex(a), B = ligHex(b); return ligRgb([0, 1, 2].map(i => A[i] + (B[i] - A[i]) * t)); };
const ligLum = c => { const [r, g, b] = ligHex(c); return 0.3 * r + 0.59 * g + 0.11 * b; };
const ligGray = (c, t) => { const l = ligLum(c); return ligMix(c, ligRgb([l, l, l]), t); };
/* Mer metning (k > 1) eller mindre: fargen skyves bort fra sin egen gråtone. Divisjonsfargene i DIVS er dempet for kortene; metallet og lyset tåler mer. */
const ligSat = (c, k) => { const l = ligLum(c); return ligRgb(ligHex(c).map(x => l + (x - l) * k)); };
const ligA = (c, a) => { const [r, g, b] = ligHex(c); return `rgba(${r},${g},${b},${a})`; };

/* ---------- Skinnet ----------
   col(i) = metallet i divisjon i (1–15; 16 = «The Final Four»), gem(i) = steinen midt i merket, glow(i) = lyset divisjonen kaster i tårnet og seremonien.
   shape(i) = formspråket: plate (A–E), fjær i vingene, takker i krona og stråler bak. world = fargene i tårnets himmel, nedenfra og opp. */
const LIGG4 = 16;
const LIGSKINS = {
  spire: {
    n: 'The Spire',
    col: i => i >= LIGG4 ? '#fff0c2' : ligSat(DIVS[i].c, i === 3 || i === 11 ? 1.05 : 1.28),
    gem: i => ['', '#e6f7c4', '#ffd49a', '#f6faff', '#ff6a5e', '#56e2c6', '#dff8ff', '#ffd76a', '#7ef0ff', '#fff2f8', '#ff5a5a', '#bfe3ff', '#ff8be0', '#ffe9a8', '#ffffff', '#ffffff', '#ffffff'][i] || '#ffffff',
    glow: i => i >= LIGG4 ? '#ffe9a8' : ligSat(DIVS[i].c, 1.5),
    shape: i => i >= LIGG4 ? { plate: 'F', wing: 0, crown: 0, rays: 16, gem: 'four' }
      : { plate: 'ABCDE'[Math.floor((i - 1) / 3)], wing: i < 4 ? 0 : Math.min(7, i - 2), up: i >= 13, crown: i < 7 ? 0 : i < 9 ? 3 : 5, jewel: i >= 8, rays: i < 13 ? 0 : [12, 16, 20][i - 13], gem: i < 4 ? 'round' : i < 7 ? 'cut' : i < 13 ? 'hex' : 'star', chev: (i - 1) % 3 + 1, rainbow: i === 15 },
    world: { sky: [[0, '#2b1f3a'], [0.06, '#241c3c'], [0.22, '#181838'], [0.5, '#0e1230'], [0.78, '#080a22'], [1, '#03040d']], horizon: '#c98a6a', haze: '#6a4f86', star: '#dfe6ff', aurora: ['#5fe3b0', '#8a7bff', '#ff8be0'] }
  }
};
const ligSkin = () => LIGSKINS[LIG.skin] || LIGSKINS.spire;
const ligCol = i => ligSkin().col(i), ligGlow = i => ligSkin().glow(i);
const ligName = i => i >= LIGG4 ? 'The Final Four' : DIVS[i].n;

/* ---------- Merket ----------
   ligEmblem(i) = lagene i merket, bakfra og fram, i et rutenett på 100 × 100: { d (sti), m (materiale), s (strek i stedet for fyll: bredden), tf ([cx, cy, k]:
   skalert om et punkt), clip (klippes av plata), a (alfa) }. Stiene er vanlige SVG-stier, så de samme lagene tegnes som SVG (ligBadge) og på lerret
   (ligBadgeCv, Path2D) – seremonien trenger lerretet for å kunne gløde, kjøles og sprekke. Formspråket trappes opp for hvert trinn: plata skifter for hver
   tredje divisjon, vingene får én fjær til per trinn fra Gold, krona kommer i Master, og de tre øverste har stråler bak. Jo høyere, jo mer. */
const LIGPL = {
  A: 'M30,28 Q50,21 70,28 L70,52 Q70,72 50,83 Q30,72 30,52 Z',
  B: 'M28,27 L39,30 L50,23 L61,30 L72,27 L72,51 Q72,71 50,86 Q28,71 28,51 Z',
  C: 'M50,20 L73,31 L73,57 Q73,70 50,87 Q27,70 27,57 L27,31 Z',
  D: 'M50,19 L62,26 L77,23 L75,52 Q72,71 50,89 Q28,71 25,52 L23,23 L38,26 Z',
  E: (() => { const p = []; for (let k = 0; k < 16; k++) { const a = -Math.PI / 2 + k * Math.PI / 8, r = k % 2 ? 26.5 : (k === 8 ? 38 : 34); p.push((50 + Math.cos(a) * r).toFixed(1) + ',' + (53 + Math.sin(a) * r).toFixed(1)); } return 'M' + p.join(' L') + ' Z'; })(),
  F: 'M50,14 L62,40 L88,52 L62,64 L50,90 L38,64 L12,52 L38,40 Z'
};
const ligN = x => (Math.round(x * 10) / 10).toString();
/* Én fjær: fra roten (bx, by) i retningen ang (grader), len lang og w bred ved roten, med buen på oversiden. flip = speilet (venstre vinge). */
function ligFeather(bx, by, ang, len, w, flip) {
  const a = ang * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, X = x => ligN(flip ? 100 - x : x), Y = ligN;
  const u = [bx - nx * w, by - ny * w], l = [bx + nx * w, by + ny * w], t = [bx + dx * len, by + dy * len], c1 = [bx + dx * len * 0.55 - nx * w * 2.1, by + dy * len * 0.55 - ny * w * 2.1], c2 = [bx + dx * len * 0.5 + nx * w * 0.9, by + dy * len * 0.5 + ny * w * 0.9];
  return `M${X(u[0])},${Y(u[1])} Q${X(c1[0])},${Y(c1[1])} ${X(t[0])},${Y(t[1])} Q${X(c2[0])},${Y(c2[1])} ${X(l[0])},${Y(l[1])} Z`;
}
function ligEmblem(i) {
  if (LIG.emb[LIG.skin + i]) return LIG.emb[LIG.skin + i];
  const Sh = ligSkin().shape(i), L = [], plate = LIGPL[Sh.plate], cy = Sh.plate === 'E' ? 53 : Sh.plate === 'F' ? 52 : 52;
  /* Strålene bak (de tre øverste og «de fire»): en stjernekrans med annenhver lang og kort tagg. */
  if (Sh.rays) { const p = [], n = Sh.rays * 2; for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / n, r = k % 2 ? 29 : (k % 4 ? 42 : 48); p.push(ligN(50 + Math.cos(a) * r) + ',' + ligN(cy + Math.sin(a) * r)); } L.push({ d: 'M' + p.join(' L') + ' Z', m: 'rays' }); }
  /* Vingene: n fjær på hver side, den øverste lengst. De tre øverste divisjonene løfter vingene (up). */
  if (Sh.wing) { const n = Sh.wing, E5 = Sh.plate === 'E', a0 = Sh.up ? -72 : -58, a1 = Sh.up ? 2 : 36, len = E5 ? 19 : Math.min(29, 19 + n * 1.6), px = E5 ? 79 : (Sh.plate === 'D' ? 73 : 70) - 2;
    for (const flip of [0, 1]) for (let k = n - 1; k >= 0; k--) { const f = n > 1 ? k / (n - 1) : 0.3; L.push({ d: ligFeather(px, (Sh.up ? 49 : 42) + f * 11, a0 + (a1 - a0) * f, len * (1 - 0.4 * f), 3.7 - 1 * f, flip), m: 'wing', e: 1 }); } }
  /* Plata med faset kant, og feltet innenfor (senket). */
  L.push({ d: plate, m: 'plate' }, { d: plate, m: 'rim', s: 3.2 }, { d: plate, m: 'edge', s: 0.9 });
  L.push({ d: plate, m: 'field', tf: [50, cy + 1, 0.74] }, { d: plate, m: 'edge', s: 1.1, tf: [50, cy + 1, 0.74], a: 0.55 });
  L.push({ d: 'M0,0 H50 V100 H0 Z', m: 'shine', clip: plate });
  /* Vinklene under steinen: én, to eller tre (plassen i gruppa på tre). */
  if (Sh.chev) { const y0 = Sh.gem === 'round' ? 61 : Sh.gem === 'cut' ? 67.5 : Sh.gem === 'hex' ? 66.5 : 70, hw = Sh.gem === 'round' ? 6 : 5; for (let k = 0; k < Sh.chev; k++) { const y = y0 + k * 4.1, w = hw - k * 0.9; L.push({ d: `M${ligN(50 - w)},${ligN(y)} L50,${ligN(y + 3.2)} L${ligN(50 + w)},${ligN(y)}`, m: 'chev', s: 1.9 }); } }
  /* Steinen. */
  const gy = Sh.gem === 'round' ? 49 : Sh.gem === 'cut' ? 50 : 51;
  if (Sh.gem === 'round') L.push({ d: `M50,${gy - 7.5} A7.5,7.5 0 1 1 49.99,${gy - 7.5} Z`, m: 'gem' }, { d: `M50,${gy - 7.5} A7.5,7.5 0 1 1 49.99,${gy - 7.5} Z`, m: 'edge', s: 0.9 }, { d: `M46.2,${gy - 3.6} A4.6,4.6 0 0 1 50.4,${gy - 5.4}`, m: 'spark', s: 1.3 });
  else if (Sh.gem === 'cut') L.push({ d: `M50,${gy - 12} L60.5,${gy} L50,${gy + 14} L39.500,${gy} Z`, m: 'gem' }, { d: `M39.500,${gy} H60.500 M50,${gy - 12} L45.400,${gy} L50,${gy + 14} M50,${gy - 12} L54.600,${gy} L50,${gy + 14}`, m: 'facet', s: 0.7 }, { d: `M50,${gy - 12} L60.5,${gy} L50,${gy + 14} L39.500,${gy} Z`, m: 'edge', s: 0.9 });
  else if (Sh.gem === 'hex') { const h = (r, o) => Array.from({ length: 6 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 3 + (o || 0); return ligN(50 + Math.cos(a) * r) + ',' + ligN(gy + Math.sin(a) * r); }), o = h(12), n = h(6.2);
    L.push({ d: 'M' + o.join(' L') + ' Z', m: 'gem' }, { d: 'M' + n.join(' L') + ' Z ' + o.map((p, k) => `M${p} L${n[k]}`).join(' '), m: 'facet', s: 0.7 }, { d: 'M' + o.join(' L') + ' Z', m: 'edge', s: 0.9 }); }
  else if (Sh.gem === 'star') L.push({ d: `M50,${gy - 17} Q52.5,${gy - 2.5} 67,${gy} Q52.5,${gy + 2.5} 50,${gy + 17} Q47.500,${gy + 2.5} 33,${gy} Q47.500,${gy - 2.5} 50,${gy - 17} Z`, m: 'gem' }, { d: `M50,${gy - 7} L57,${gy} L50,${gy + 7} L43,${gy} Z`, m: 'facet', s: 0.7 }, { d: `M50,${gy - 17} Q52.5,${gy - 2.5} 67,${gy} Q52.5,${gy + 2.5} 50,${gy + 17} Q47.500,${gy + 2.5} 33,${gy} Q47.500,${gy - 2.5} 50,${gy - 17} Z`, m: 'edge', s: 0.8 });
  else if (Sh.gem === 'four') { for (const [x, y] of [[50, 33], [69, 52], [50, 71], [31, 52]]) L.push({ d: `M${x},${y - 5.5} L${x + 4.5},${y} L${x},${y + 5.5} L${x - 4.5},${y} Z`, m: 'gem' }, { d: `M${x},${y - 5.5} L${x + 4.5},${y} L${x},${y + 5.5} L${x - 4.5},${y} Z`, m: 'edge', s: 0.7 }); L.push({ d: 'M50,45 L57,52 L50,59 L43,52 Z', m: 'crown' }, { d: 'M50,45 L57,52 L50,59 L43,52 Z', m: 'edge', s: 0.8 }); }
  /* Krona: tre takker i Master og Ultra, fem fra Elite, med steiner på taggene fra Ultra. */
  if (Sh.crown) { const top = Sh.plate === 'E' ? 4 : 0, c3 = `M38,${24 - top} L35.500,${10.5 - top} L43,${17 - top} L50,${5.5 - top} L57,${17 - top} L64.5,${10.5 - top} L62,${24 - top} Q50,${20 - top} 38,${24 - top} Z`, c5 = `M33.5,${25 - top} L30.500,${11.5 - top} L38.5,${17.5 - top} L43.5,${6.5 - top} L50,${15.5 - top} L56.5,${6.5 - top} L61.500,${17.5 - top} L69.5,${11.5 - top} L66.5,${25 - top} Q50,${20.5 - top} 33.5,${25 - top} Z`;
    L.push({ d: Sh.crown === 3 ? c3 : c5, m: 'crown' }, { d: Sh.crown === 3 ? c3 : c5, m: 'edge', s: 0.9 });
    if (Sh.jewel) for (const [x, y] of (Sh.crown === 3 ? [[35.5, 10.5], [50, 5.5], [64.5, 10.5]] : [[30.5, 11.5], [43.5, 6.5], [56.5, 6.5], [69.5, 11.5]])) L.push({ d: `M${x},${y - top - 2.1} A2.1,2.1 0 1 1 ${x - 0.01},${y - top - 2.1} Z`, m: 'jewel' }); }
  return (LIG.emb[LIG.skin + i] = { L, plate, cy, Sh });
}
/* Fargene til merket i divisjon i. o.lock = ikke nådd (mørkt stål med et skjær av fargen), o.gray = 0–1 (fargene tappet: nedrykket), o.heat = 0–1 (glødende:
   smia; 1 = hvitglødende, 0 = kaldt metall), o.dim = 0–1 (mørkere, for det som står i skyggen). */
const LIGHEAT = { hi: '#fffbe6', mid: '#ffc24a', lo: '#f0661e', deep: '#8a1f0a', edge: '#5a1206' };
function ligPal(i, o = {}) {
  const sk = ligSkin(), c = sk.col(i), gm = sk.gem(i), rb = sk.shape(i).rainbow;
  let P = { hi: ligMix(c, '#ffffff', rb ? 0.86 : 0.64), mid: rb ? ligMix(c, '#ffffff', 0.35) : c, lo: ligMix(c, '#120a1e', 0.42), deep: ligMix(c, '#0b0716', 0.7), edge: ligMix(c, '#05030a', 0.8),
    g1: ligMix(gm, '#ffffff', 0.72), g2: gm, g3: ligMix(gm, '#0b0716', 0.5), k1: '#fff3b8', k2: '#f2c14a', k3: '#8f5c14', sh: '#ffffff', ch: ligMix(c, '#ffffff', 0.78), ray1: ligMix(c, '#ffffff', 0.5), ray2: c };
  const each = f => { for (const k in P) P[k] = f(P[k], k); };
  if (o.lock) each((x, k) => k === 'g1' || k === 'g2' ? ligMix(x, '#1d2036', 0.3) : k === 'g3' ? ligMix(x, '#1d2036', 0.5) : ligMix(ligGray(x, 0.62), '#1d2036', k === 'hi' || k === 'k1' || k === 'sh' ? 0.5 : 0.66));
  if (o.gray) each(x => ligMix(ligGray(x, o.gray), '#3a3848', o.gray * 0.32));
  if (o.heat) each((x, k) => ligMix(x, LIGHEAT[k === 'hi' || k === 'g1' || k === 'k1' || k === 'sh' || k === 'ch' || k === 'ray1' ? 'hi' : k === 'mid' || k === 'g2' || k === 'k2' || k === 'ray2' ? 'mid' : k === 'lo' || k === 'g3' || k === 'k3' ? 'lo' : k === 'deep' ? 'deep' : 'edge'], o.heat));
  if (o.dim) each(x => ligMix(x, '#05040c', o.dim));
  P.rb = rb && !o.lock && !o.gray && !(o.heat > 0.4);
  return P;
}
/* Materialene: [x1, y1, x2, y2, [[stopp, farge, alfa?], …]] i merkets rutenett (r = radiell: [cx, cy, r0, r1, …]). */
function ligMats(P, cy) {
  return {
    rays: { r: [50, cy, 22, 48], st: [[0, P.ray1, 0.95], [0.7, P.ray2, 0.8], [1, P.ray2, 0.25]] },
    wing: { l: [50, 20, 50, 70], st: [[0, P.hi], [0.5, P.mid], [1, P.lo]] },
    plate: { l: [34, 16, 66, 90], st: [[0, P.hi], [0.42, P.mid], [1, P.lo]] },
    rim: P.rb ? { l: [22, 20, 78, 86], st: [[0, '#ff9a9a'], [0.22, '#ffe08a'], [0.44, '#a6f0b0'], [0.66, '#8fd4ff'], [0.86, '#c9a6ff'], [1, '#ff9ad8']] } : { l: [50, 14, 50, 92], st: [[0, P.sh, 0.95], [0.25, P.hi], [0.7, P.lo], [1, P.deep]] },
    edge: { c: P.edge },
    field: { l: [50, 24, 50, 84], st: [[0, P.deep], [0.6, P.lo], [1, P.mid]] },
    shine: { c: P.sh, a: 0.13 },
    chev: { c: P.ch, a: 0.9 },
    gem: { l: [42, 36, 60, 68], st: [[0, P.g1], [0.45, P.g2], [1, P.g3]] },
    facet: { c: P.sh, a: 0.55 }, spark: { c: P.sh, a: 0.9 },
    crown: { l: [50, 4, 50, 26], st: [[0, P.k1], [0.5, P.k2], [1, P.k3]] },
    jewel: { c: P.g1 }
  };
}
/* Merket som SVG. o.s = størrelsen i px (standard 28), o.lock/gray/heat/dim som i ligPal, o.cls = ekstra klasser. --dc er lyset rundt (drop-shadow i CSS). */
function ligBadge(i, o = {}) {
  i = Math.max(1, Math.min(LIGG4, i | 0 || 1));
  const E = ligEmblem(i), P = ligPal(i, o), M = ligMats(P, E.cy), id = 'lg' + (++LIG.uid) + '-', defs = [], used = {};
  const paint = m => { const q = M[m]; if (q.c) return q.c; if (!used[m]) { used[m] = 1; const st = q.st.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('');
      defs.push(q.r ? `<radialGradient id="${id}${m}" gradientUnits="userSpaceOnUse" cx="${q.r[0]}" cy="${q.r[1]}" fr="${q.r[2]}" r="${q.r[3]}">${st}</radialGradient>` : `<linearGradient id="${id}${m}" gradientUnits="userSpaceOnUse" x1="${q.l[0]}" y1="${q.l[1]}" x2="${q.l[2]}" y2="${q.l[3]}">${st}</linearGradient>`); }
    return `url(#${id}${m})`; };
  let clipN = 0;
  const body = E.L.map(l => { const q = M[l.m], op = (l.a != null ? l.a : 1) * (q.a != null ? q.a : 1), tf = l.tf ? ` transform="translate(${l.tf[0]} ${l.tf[1]}) scale(${l.tf[2]}) translate(${-l.tf[0]} ${-l.tf[1]})"` : '';
    let cp = ''; if (l.clip) { const cid = id + 'c' + (clipN++); defs.push(`<clipPath id="${cid}"><path d="${l.clip}"/></clipPath>`); cp = ` clip-path="url(#${cid})"`; }
    return l.s ? `<path d="${l.d}" fill="none" stroke="${paint(l.m)}" stroke-width="${l.s}" stroke-linejoin="round" stroke-linecap="round"${op < 1 ? ` opacity="${op}"` : ''}${tf}${cp}/>`
      : `<path d="${l.d}" fill="${paint(l.m)}"${l.e ? ` stroke="${P.edge}" stroke-width=".7" stroke-linejoin="round"` : ''}${op < 1 ? ` opacity="${op}"` : ''}${tf}${cp}/>`; }).join('');
  return `<span class="lgb${o.lock ? ' lk' : ''}${o.cls ? ' ' + o.cls : ''}" style="--dc:${o.lock ? ligA(ligGlow(i), 0.35) : ligGlow(i)};--s:${o.s || 28}px" aria-hidden="true"><svg viewBox="0 0 100 100" focusable="false"><defs>${defs.join('')}</defs>${body}</svg></span>`;
}
/* Det samme merket på et lerret: midten i (x, y), s px bredt. o som i ligPal, pluss o.a (alfa) og o.rot (radianer). */
const LIGP2 = {};
const ligPath = d => LIGP2[d] || (LIGP2[d] = new Path2D(d));
function ligBadgeCv(g, i, x, y, s, o = {}) {
  i = Math.max(1, Math.min(LIGG4, i | 0 || 1));
  const E = ligEmblem(i), P = ligPal(i, o), M = ligMats(P, E.cy), k = s / 100;
  const paint = m => { const q = M[m]; if (q.c) return q.c; const gr = q.r ? g.createRadialGradient(q.r[0], q.r[1], q.r[2], q.r[0], q.r[1], q.r[3]) : g.createLinearGradient(q.l[0], q.l[1], q.l[2], q.l[3]); for (const st of q.st) gr.addColorStop(st[0], st[2] != null ? ligA(st[1], st[2]) : st[1]); return gr; };
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(k, k); g.translate(-50, -50); g.lineJoin = 'round'; g.lineCap = 'round';
  const A = o.a == null ? 1 : o.a;
  for (const l of E.L) { const q = M[l.m]; g.save(); g.globalAlpha = A * (l.a != null ? l.a : 1) * (q.a != null ? q.a : 1);
    if (l.clip) g.clip(ligPath(l.clip));
    if (l.tf) { g.translate(l.tf[0], l.tf[1]); g.scale(l.tf[2], l.tf[2]); g.translate(-l.tf[0], -l.tf[1]); }
    const p = ligPath(l.d);
    if (l.s) { g.strokeStyle = paint(l.m); g.lineWidth = l.s; g.stroke(p); } else { g.fillStyle = paint(l.m); g.fill(p); if (l.e) { g.strokeStyle = P.edge; g.lineWidth = 0.7; g.stroke(p); } }
    g.restore(); }
  g.restore();
}
/* Stjernene og skjoldet (samme klasser som før, så alt som teller .dvs i.on og .dvsh, holder). o.lg = store. */
const ligStars = (n, d, o) => { const k = dvUpN(d); return `<span class="dvs lgs${o && o.lg ? ' lg' : ''}" role="img" aria-label="${Math.min(n, k)} of ${k} ${k > 1 ? 'stars' : 'star'}">${Array.from({ length: k }, (_, j) => `<i class="${j < n ? 'on' : ''}"></i>`).join('')}</span>`; };
const ligShield = o => `<span class="dvsh lgsh${o && o.lg ? ' lg' : ''}" role="img" aria-label="A shield: your next loss at zero stars is free"></span>`;

/* ---------- Tallene på stigen ----------
   Det hvert trinn gir, hentet fra reglene i league.js (ingen egne tall her): kveldspremien med dagens fokus (som stigen alltid har vist), premien første gang
   du rykker opp, mandagskista, ligapakken i divisjonen, og hva Battle Frontier betaler (facDv: fra Platinum). x = kveldspremien målt mot din egen divisjon. */
function ligTier(i) {
  const D0 = DIVS[i], sm = smFor('league'), pk = divPackDef(i), cur = divN(), p0 = Math.max(1, Math.round(DVPURSE * divRef(cur) * sm)), purse = Math.round(DVPURSE * divRef(i) * sm);
  return { i, D0, n: D0.n, c: ligGlow(i), lv: (i <= 1 ? `up to Lv ${D0.hi}` : D0.lo === D0.hi ? `Lv ${D0.lo}` : `Lv ${D0.lo}–${D0.hi}`) + (D0.xl ? ` +${D0.xl[0]}–${D0.xl[1]}` : ''),
    purse, x: purse / p0, promo: Math.round(DVPROMO * DVPURSE * divRef(i)), pcandy: 2 * i, chest: Math.round(DVCHEST * DVPURSE * divRef(i)), ccandy: i + 1,
    cards: pk.slots.length, leg: pk.slots[pk.slots.length - 1].leg || 0, shm: pk.shm, ace: !!pk.ace, fac: Math.max(1, dvCoin(i) / dvCoin(FACDV0)),
    nw: (typeof DVNEW !== 'undefined' && DVNEW[i]) || '', opens: typeof divLegNew === 'function' && divLegNew(i), fl: !!D0.fl, cap: D0.cap, upn: dvUpN(i) };
}
const ligX = x => x >= 10 ? '×' + Math.round(x) : '×' + (Math.round(x * 10) / 10);
const ligCoin = (n, cls) => `<b class="coin tn${cls ? ' ' + cls : ''}"><i></i>${nb(n)}</b>`;
const ligPk = (i, s) => `<span class="pk-ic lgpk" style="--pc:${DIVS[Math.max(1, Math.min(DIVN, i))].c};--pw:${s || 15}px"><i></i></span>`;
const ligLead = () => S.party.map(monBy).filter(Boolean)[0] || null;

/* ---------- Ligakortet på forsiden (divRow) ----------
   Merket stort med navnet i divisjonens farge, stjernene og skjoldet, kveldspremien her og i trinnet over (så det alltid synes at det lønner seg å klatre),
   og en skinne med alle femten trinnene og «de fire» ytterst. Hele toppen er en knapp inn til tårnet. Tekstene testene leser («Opponents Lv …»,
   «Promotion round · …», «The League ladder») står som før. */
function ligRail() {
  const cur = divN(), best = divBest();
  return `<span class="lgc-rail" role="img" aria-label="Division ${cur} of ${DIVN}${best > cur ? `, best ${best}` : ''}">${Array.from({ length: DIVN }, (_, k) => { const i = k + 1; return `<i class="${i < cur ? 'on' : i === cur ? 'cur' : i <= best ? 'held' : ''}${DIVS[i].fl ? ' fl' : ''}" style="--c:${ligGlow(i)}"></i>`; }).join('')}<i class="g4${S.lad.g4w ? ' on' : ''}" style="--c:${ligGlow(LIGG4)}"></i></span>`;
}
function ligRow() {
  const L = S.lad, D0 = divOf(), i = D0.i, pro = divPromo(), T = ligTier(i), top = i >= DIVN, N = top ? null : ligTier(i + 1), g4 = Math.round(5 * DVPURSE * divRef(DIVN)), wk = L.dwk && L.dwk.b && L.dwk.w === divWk(L.day || dayKey()) ? L.dwk : null;
  return `<div class="lgc" style="--dc:${ligGlow(i)}">
    <button type="button" class="lgc-top" data-a="dladder" aria-label="${D0.n}: open the League ladder">${ligBadge(i, { s: 68 })}<span class="sp"><b class="lgc-n">${D0.n}</b><span class="sm tn">${i >= DIVN && L.td ? `${L.td} ${L.td > 1 ? 'titles' : 'title'} defended · ` : ''}${divOpp(D0)}</span><span class="lgc-st">${ligStars(L.ds | 0, i)}${L.dsh ? ligShield() : ''}</span></span><span class="lgc-go">${icn('chev')}</span></button>
    <div class="lgc-pz"><span><small>${tl("Tonight's prize")}</small>${ligCoin(T.purse)}</span><span class="lgc-ar">${icn('up')}</span><span class="nx"><small>${top ? 'The Final Four' : 'In ' + N.n}</small>${ligCoin(top ? g4 : N.purse)}</span></div>
    ${ligRail()}
    ${wk ? `<div class="lgc-ch">${ligChestIc(wk.b, 26)}<span class="sp sm">${tl("This week's chest")} · ${divOf(wk.b).n}</span>${ligCoin(Math.round(DVCHEST * DVPURSE * divRef(wk.b)))}</div>` : ''}
    <button type="button" class="btn sm2 dvlb" data-a="dladder">The League ladder</button>
    ${pro ? `<p class="sm dvpro">${i >= DIVN ? `Title defense round · the final is ${esc(divChampN())}` : `Promotion round · the final is the ${D0.n} champion`}</p>` : ''}</div>`;
}

/* ---------- STIGEN SOM ET STED: TÅRNET ----------
   Et eget lag over appen (#ligw, mørk sone): femten trinn oppover en lysstråle, hvert med merket sitt på en plattform, navnet og nivået til venstre og det
   trinnet betaler til høyre. Trinnene du har nådd, lyser i divisjonens farge, det neste blafrer, resten står som mørkt stål – men tallene står alltid i gull,
   så det synes hvor mye mer som venter. «De fire» står øverst, gulvene (Gold, Master, Champion) er stålbjelker du aldri faller under, og laget ditt står der
   du er. Bak går himmelen på et lerret (ligWorldFrame): åsene nederst, skyene, nordlyset og stjernene øverst, med parallakse. Alt som må stå stille mot
   merkene, er DOM (rulles av nettleseren selv), så ingenting henger etter fingeren. Et trykk på et trinn åpner alt det gir (ligTierOpen). */
const LIGTOP = 322, LIGBOT = 132;
const ligTh = () => (innerWidth < 350 ? 128 : innerHeight < 640 ? 132 : 148);
const ligY = (i, th) => LIGTOP + (DIVN - i) * th + th / 2;
function ligLadder() {
  ligClose(1); try { closeSheet(); } catch (_) {}
  const cur = divN(), best = divBest(), L = S.lad, th = ligTh(), lead = ligLead(), rows = [], sm = smFor('league'), first = !(S.tip && S.tip.lig);
  for (let i = DIVN; i >= 1; i--) {
    const T = ligTier(i), st = i === cur ? 'cur' : i < cur ? 'done' : i <= best ? 'held' : 'lock', nx = i === cur + 1, bs = i === cur ? (th < 140 ? 92 : 104) : th < 140 ? 70 : 78;
    rows.push(`<div class="lgt s-${st}${nx ? ' s-next' : ''}${T.fl ? ' fl' : ''}" style="--dc:${T.c};--dn:${ligGlow(Math.min(DIVN, i + 1))};--bw:${bs}px" data-i="${i}">
      <i class="lgt-bu${i < cur ? ' on' : ''}"></i><i class="lgt-bd${i <= cur ? ' on' : ''}"></i><i class="lgt-plat"></i>
      ${i === cur ? '<i class="lgt-halo"></i>' : ''}
      <button type="button" class="lgt-hit" data-a="ligtier" data-k="${i}" aria-label="${T.n}: opponents ${T.lv}, ${nb(T.purse)} coins a night${st === 'lock' ? ', not reached yet' : ''}">
        <span class="lgt-l">${i === cur ? '<i class="lgt-tag">You are here</i>' : nx ? '<i class="lgt-tag nx">Next</i>' : ''}<b>${T.n}</b><span class="tn">${T.lv}</span>${i === cur ? `<span class="lgt-st">${ligStars(L.ds | 0, i)}${L.dsh ? ligShield() : ''}</span>` : `<em>${esc(T.nw)}</em>`}</span>
        <span class="lgt-b">${ligBadge(i, { s: bs, lock: st === 'lock' })}</span>
        <span class="lgt-r">${ligCoin(T.purse)}<small>${i === cur ? tl('every night') : i > cur ? `<u>${ligX(T.x)}</u> ${tl('your prize')}` : tl('every night')}</small>${nx && i > best ? `<span class="lgt-pp">${tl('Promotion prize')} ${nb(T.promo)}</span>` : `<span class="lgt-k">${ligPk(i)}<i class="tn">${T.cards}</i>${T.leg >= 0.02 ? `<i class="tn lg">${dvPct(T.leg)}</i>` : ''}${T.opens ? `<i class="rd">${icn('spark')}</i>` : ''}</span>`}</span>
      </button>
      ${i === cur && lead ? `<span class="lgt-you">${spr(lead.id, { ani: 1, sh: lead.sh, mega: lead.mega, s: '46px' })}</span>` : ''}
      ${T.fl ? `<div class="lgt-fl${best >= i ? ' on' : ''}"><i></i><span>${icn('lock')}${best >= i ? `Floor · you never drop below ${T.n}` : `Floor`}</span><i></i></div>` : ''}</div>`);
  }
  const g4c = Math.round(5 * DVPURSE * divRef(DIVN)), g4on = !!L.g4, g4w = L.g4w | 0, g4n = g4on ? Math.min(DVG4.length, L.n | 0) : 0;
  const top = `<div class="lgt4${g4w ? ' won' : ''}${g4on ? ' on' : ''}" style="--dc:${ligGlow(LIGG4)};height:${LIGTOP}px"><i class="lgt4-ray"></i>
      <button type="button" class="lgt4-hit" data-a="ligtier" data-k="${LIGG4}" aria-label="The Final Four">${ligBadge(LIGG4, { s: 96, lock: !g4w && !g4on && best < DIVN })}
      <span class="lgt4-p">${DVG4.map((_, k) => `<i class="${g4w || k < g4n ? 'on' : ''}"></i>`).join('')}</span><b>The Final Four</b>
      <span class="sm">${tl('After a title in {d}: four battles in a row, the hardest in the League', { d: DIVS[DIVN].n })}</span><span class="lgt4-c">${ligCoin(g4c)}${g4w ? `<span class="pill tn au">Grandmaster ×${g4w}</span>` : ''}</span></button></div>`;
  const w = document.createElement('div'); w.id = 'ligw'; w.className = 'ligw dkz'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'The League ladder'); w.style.setProperty('--th', th + 'px');
  w.innerHTML = `<canvas class="lgw-cv" aria-hidden="true"></canvas>
    <div class="lgw-sc" id="lgwsc"><div class="lgw-in" style="height:${LIGTOP + DIVN * th + LIGBOT}px">${top}${rows.join('')}
      <div class="lgw-gr" style="height:${LIGBOT}px"><span class="sm">${tl('Every trainer starts here.')}</span></div></div></div>
    <div class="lgw-bar"><button type="button" class="lgw-x" data-a="ligclose" aria-label="Close">${icn('x')}</button><div class="sp"><b>The League ladder</b><span class="sm">${tl('Every step up pays more, every night.')}</span></div><span class="pill tn au">Coins ×${sm}</span></div>
    <div class="lgw-jump"><button type="button" data-a="ligjump" data-k="top" aria-label="To the top">${icn('up')}</button><button type="button" class="me" data-a="ligjump" data-k="me" aria-label="To your division" style="--dc:${ligGlow(cur)}"><i></i></button></div>
    <div class="lgw-d" id="lgwd" hidden></div>`;
  document.body.appendChild(w);
  const sc = w.querySelector('#lgwsc'), W = LIG.w = { el: w, sc, cv: w.querySelector('.lgw-cv'), th, cur, best, t0: performance.now(), raf: 0, last: 0, dirty: 1, near: cur, tw: 0, snd: 0 };
  ligWorldSize(W); W.seed = ligWorldSeed(W);
  const yMe = ligY(cur, th) - sc.clientHeight * 0.52, yMax = sc.scrollHeight - sc.clientHeight;
  W.yMe = Math.max(0, Math.min(yMax, yMe));
  /* Inn: første gang fra toppen og ned til deg (toppen er synlig, langt unna og fristende); siden bare et lite glid ovenfra. */
  if (calm()) sc.scrollTop = W.yMe;
  else { const from = first ? 0 : Math.max(0, W.yMe - th * 2.4); sc.scrollTop = from; W.tw = 1; setTimeout(() => ligScrollTo(W.yMe, first ? 2300 : 900, first ? 520 : 120), 30); }
  if (first) { S.tip = Object.assign({}, S.tip, { lig: 1 }); save(); }
  sc.addEventListener('scroll', () => { W.dirty = 1; ligNear(W); }, { passive: true });
  W.rs = () => { ligWorldSize(W); W.dirty = 1; }; addEventListener('resize', W.rs);
  W.key = ev => { if (ev.key === 'Escape') { if (!w.querySelector('#lgwd').hidden) ligTierClose(); else ligClose(); } }; document.addEventListener('keydown', W.key);
  ligWorldRun(W);
}
function ligClose(quiet) {
  const W = LIG.w; if (!W) return; LIG.w = null; cancelAnimationFrame(W.raf); removeEventListener('resize', W.rs); document.removeEventListener('keydown', W.key);
  if (quiet || calm()) return W.el.remove();
  W.el.classList.add('out'); setTimeout(() => W.el.remove(), 200);
}
/* Rull til y over ms millisekunder (etter wait), myk start og stopp. Fingeren tar over med en gang den rører skjermen. */
function ligScrollTo(y, ms, wait) {
  const W = LIG.w; if (!W) return; const sc = W.sc, id = W.tw = (W.tw | 0) + 1;
  if (calm() || !ms) { sc.scrollTop = y; W.tw = 0; return; }
  const stop = () => { if (W.tw === id) W.tw = 0; }; sc.addEventListener('touchstart', stop, { once: true, passive: true }); sc.addEventListener('wheel', stop, { once: true, passive: true });
  setTimeout(() => { const y0 = sc.scrollTop, t0 = performance.now();
    (function f(t) { if (LIG.w !== W || W.tw !== id) return; const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; sc.scrollTop = y0 + (y - y0) * e; if (k < 1) requestAnimationFrame(f); else W.tw = 0; })(t0); }, wait || 0);
}
/* Trinnet som står midt på skjermen (W.near). Rullingen er stille: Jazz 11.12 om tonene per trinn: «Når man går opp og ned ladder i league så fjern
   lyden. Unødvendig lyd kan være unaturlig.» */
function ligNear(W) { const mid = W.sc.scrollTop + W.sc.clientHeight * 0.5; W.near = Math.max(1, Math.min(DIVN, DIVN - Math.floor((mid - LIGTOP) / W.th))); }
/* Det trinnet gir, i et kort nederst: få ord, tall og ikoner. i = LIGG4 er «de fire». */
function ligTierOpen(i) {
  const W = LIG.w; if (!W) return; const d = W.el.querySelector('#lgwd'), cur = divN(), best = divBest();
  const row = (ic, a, b, cls) => `<div class="lgd-r${cls ? ' ' + cls : ''}"><span class="lgd-i">${ic}</span><span class="sp">${a}</span><b class="tn">${b}</b></div>`;
  let h;
  if (i >= LIGG4) { const c = Math.round(5 * DVPURSE * divRef(DIVN)), on = !!S.lad.g4;
    h = `<div class="lgd" style="--dc:${ligGlow(LIGG4)}"><div class="lgd-h">${ligBadge(LIGG4, { s: 78 })}<div class="sp"><span class="sm">${tl('Above the ladder')}</span><b>The Final Four</b><span class="sm">${on ? tl('They are waiting for you now.') : tl('Defend a title in {d}, and they open.', { d: DIVS[DIVN].n })}</span></div><button type="button" class="sh-x" data-a="ligdclose" aria-label="Close">${icn('x')}</button></div>
      <div class="lgd-g">${row(icn('sword'), tl('Four battles in a row'), tl('no rest'))}${row('<span class="coin"><i></i></span>', tl('All four beaten'), nb(c), 'au')}${row(itPic('candy', '22px'), 'Rare Candy', '10')}${row(ligPk(DIVN, 16), 'League Pack', '1')}${row(icn('star'), tl('The title'), 'Grandmaster' + (S.lad.g4w ? ' ×' + S.lad.g4w : ''))}${row(icn('gift'), tl('And more'), '?')}</div></div>`; }
  else { const T = ligTier(i), lock = i > best;
    h = `<div class="lgd" style="--dc:${T.c}"><div class="lgd-h">${ligBadge(i, { s: 78, lock })}<div class="sp"><span class="sm">${i === cur ? tl('Your division') : `Division ${i} of ${DIVN}`}</span><b>${T.n}</b><span class="sm tn">${divOpp(T.D0)}</span></div><button type="button" class="sh-x" data-a="ligdclose" aria-label="Close">${icn('x')}</button></div>
      ${T.nw ? `<p class="lgd-new">${icn('spark')}${esc(T.nw)}</p>` : ''}
      <div class="lgd-g">${row('<span class="coin"><i></i></span>', tl("Tonight's prize"), nb(T.purse) + (i > cur ? ` <u>${ligX(T.x)}</u>` : ''), 'au')}
        ${i > best ? row(icn('gift'), tl('The first time you get here'), `${nb(T.promo)} · ${T.pcandy} Rare Candy · League Pack`) : ''}
        ${row(ligPk(i, 16), 'League Pack', `${T.cards} Pokémon${T.leg ? ` · legendary ${dvPct(T.leg)}` : ''} · shiny ×${T.shm}`)}
        ${T.ace ? row(icn('star'), tl('In the pack now and then'), tl("a champion's ace")) : ''}
        ${row(icn('box'), tl('Weekly chest'), `${nb(T.chest)} · ${T.ccandy} Rare Candy · League Pack`)}
        ${T.fac > 1.001 ? row(icn('tower'), tl('Battle Frontier coins'), ligX(T.fac)) : ''}
        ${T.opens ? row(icn('spark'), tl('Legendary raids'), tl('more powerful from here')) : ''}
        ${row(icn('cap'), tl('Level cap'), 'Lv ' + T.cap)}
        ${T.fl ? row(icn('lock'), tl('Floor'), tl('you never drop below {d}', { d: T.n })) : ''}
        ${i < DIVN ? row(icn('up'), tl('To move up'), T.upn > 1 ? tl('three stars') : tl('win one lap')) : row(icn('up'), tl('At the top'), tl('defend your title'))}</div>
      ${T.upn > 1 && i < DIVN ? `<p class="sm lgd-f">${tl('A won lap is a star. Two laps in a row give two. A shield takes your first loss at zero.')}</p>` : ''}</div>`; }
  d.innerHTML = h; d.hidden = false; d.classList.remove('in'); void d.offsetWidth; d.classList.add('in'); sfx.open();
}
function ligTierClose() { const W = LIG.w; if (!W) return; const d = W.el.querySelector('#lgwd'); d.hidden = true; d.innerHTML = ''; }
actReg({ ligtier: el => ligTierOpen(+el.dataset.k), ligdclose: () => { sfx.close(); ligTierClose(); }, ligclose: () => { sfx.close(); ligClose(); },
  ligjump: el => { const W = LIG.w; if (!W) return; ligTierClose(); ligScrollTo(el.dataset.k === 'top' ? 0 : W.yMe, 900, 0); } }, { own: ['ligtier', 'ligdclose', 'ligclose', 'ligjump'] });

/* ---------- Himmelen bak tårnet (lerretet) ----------
   Verden er H høy (toppen y = 0). Kameraet er rullingen. Lagene har hver sin parallakse: stjernene nesten stille, skyene og åsene saktere enn trinnene.
   ligWorldSeed lager det faste (stjernene, skyene, støvet og de ferdigtegnede bitene), ligWorldFrame tegner ett bilde. 30 bilder i sekundet er nok. */
const ligHash = (n, s) => { const x = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
function ligSkyAt(a) { const st = ligSkin().world.sky; a = Math.max(0, Math.min(1, a)); for (let k = 1; k < st.length; k++) if (a <= st[k][0]) return ligMix(st[k - 1][1], st[k][1], (a - st[k - 1][0]) / Math.max(1e-6, st[k][0] - st[k - 1][0])); return st[st.length - 1][1]; }
function ligWorldSize(W) { const d = Math.min(2, devicePixelRatio || 1), w = W.el.clientWidth, h = W.el.clientHeight; W.W = w; W.VH = h; W.dpr = d; W.cv.width = Math.round(w * d); W.cv.height = Math.round(h * d); W.g = W.cv.getContext('2d'); W.H = LIGTOP + DIVN * W.th + LIGBOT; }
function ligWorldSeed(W) {
  const sk = ligSkin().world, mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const stars = Array.from({ length: 170 }, (_, k) => ({ x: ligHash(k, 1), y: Math.pow(ligHash(k, 2), 1.55), r: 0.5 + ligHash(k, 3) * 1.3, ph: ligHash(k, 4) * 6.28, sp: 0.6 + ligHash(k, 5) * 1.8, w: ligHash(k, 6) < 0.16 }));
  const clouds = Array.from({ length: 9 }, (_, k) => ({ x: ligHash(k, 11), y: 0.5 + ligHash(k, 12) * 0.36, s: 0.7 + ligHash(k, 13) * 0.9, v: 3 + ligHash(k, 14) * 7, a: 0.1 + ligHash(k, 15) * 0.1 }));
  const motes = Array.from({ length: 54 }, (_, k) => ({ x: (ligHash(k, 21) + ligHash(k, 22) + ligHash(k, 23) - 1.5) * 0.36, y: ligHash(k, 24), v: 10 + ligHash(k, 25) * 26, r: 0.8 + ligHash(k, 26) * 1.6, ph: ligHash(k, 27) * 6.28 }));
  const cloud = mk(320, 110, (g, w, h) => { for (let k = 0; k < 9; k++) { const cx = 50 + ligHash(k, 31) * 220, cy = 44 + ligHash(k, 32) * 26, r = 34 + ligHash(k, 33) * 30, gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, 'rgba(214,206,255,.5)'); gr.addColorStop(1, 'rgba(214,206,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
  const aur = sk.aurora.map(c => mk(8, 160, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, ligA(c, 0)); gr.addColorStop(0.35, ligA(c, 0.5)); gr.addColorStop(1, ligA(c, 0)); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
  return { stars, clouds, motes, cloud, aur };
}
function ligWorldFrame(W, t) {
  const g = W.g, w = W.W, vh = W.VH, H = W.H, st = W.sc.scrollTop, sk = ligSkin().world, Sd = W.seed, still = calm(), tt = still ? 0 : t - W.t0, bot = Math.max(0, H - vh - st), ac = 1 - (st + vh / 2) / H, cx = w / 2;
  g.setTransform(W.dpr, 0, 0, W.dpr, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const gr = g.createLinearGradient(0, 0, 0, vh); for (let k = 0; k <= 6; k++) gr.addColorStop(k / 6, ligSkyAt(1 - (st + vh * k / 6) / H)); g.fillStyle = gr; g.fillRect(0, 0, w, vh);
  /* Lyset fra toppen: en glød bak «de fire» med to brede stråler som dreier sakte, og et svakt skjær ned langs midten hele veien. */
  { const sy = 176 - st, a = Math.max(0, 1 - Math.max(0, sy + 200) / (vh * 1.6)); g.globalCompositeOperation = 'lighter';
    const v = g.createLinearGradient(cx - 90, 0, cx + 90, 0); v.addColorStop(0, 'rgba(255,233,168,0)'); v.addColorStop(0.5, `rgba(255,233,168,${0.035 + 0.05 * Math.max(0, ac)})`); v.addColorStop(1, 'rgba(255,233,168,0)'); g.fillStyle = v; g.fillRect(cx - 90, 0, 180, vh);
    if (sy > -520) { const r = 300, rg = g.createRadialGradient(cx, sy, 0, cx, sy, r); rg.addColorStop(0, 'rgba(255,236,180,.42)'); rg.addColorStop(0.4, 'rgba(255,214,140,.14)'); rg.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = rg; g.fillRect(cx - r, sy - r, r * 2, r * 2);
      for (let k = 0; k < 2; k++) { const an = tt * 0.00012 + k * Math.PI + 0.5; g.save(); g.translate(cx, sy); g.rotate(an); const bg = g.createLinearGradient(0, 0, 520, 0); bg.addColorStop(0, 'rgba(255,236,180,.16)'); bg.addColorStop(1, 'rgba(255,236,180,0)'); g.fillStyle = bg; g.beginPath(); g.moveTo(0, 0); g.lineTo(520, -64); g.lineTo(520, 64); g.closePath(); g.fill(); g.restore(); } }
    g.globalAlpha = 1; void a; }
  /* Stjernene: flest øverst, nesten stille (parallakse 0,3), og noen få blinker. */
  { g.globalCompositeOperation = 'lighter'; const p = 0.3, span = vh + (H - vh) * p; g.fillStyle = sk.star;
    for (const s of Sd.stars) { const sy = s.y * span - st * p; if (sy < -4 || sy > vh + 4) continue; const alt = 1 - (st + sy) / H, af = Math.max(0, Math.min(1, (alt - 0.1) / 0.45)); if (af <= 0) continue;
      const tw = s.w && !still ? 0.45 + 0.55 * Math.sin(tt * 0.001 * s.sp + s.ph) : 0.85; g.globalAlpha = af * tw * (0.35 + 0.5 * (s.r / 1.8)); g.beginPath(); g.arc(s.x * w, sy, s.r, 0, 6.283); g.fill();
      if (s.r > 1.5) { g.globalAlpha *= 0.5; g.fillRect(s.x * w - s.r * 3, sy - 0.4, s.r * 6, 0.8); g.fillRect(s.x * w - 0.4, sy - s.r * 3, 0.8, s.r * 6); } } }
  /* Nordlyset høyt oppe: tre bånd som bølger. */
  { const a = Math.max(0, Math.min(1, (ac - 0.36) / 0.24)); if (a > 0) { g.globalCompositeOperation = 'lighter';
      Sd.aur.forEach((im, k) => { g.globalAlpha = a * (0.3 - k * 0.06); const base = vh * (0.16 + 0.19 * k) + (0.5 - ac) * 260 * (0.6 + 0.2 * k);
        for (let x = -8; x < w + 8; x += 4) { const y = base + Math.sin(x * 0.0105 + tt * 0.00033 + k * 2.1) * 30 + Math.sin(x * 0.027 - tt * 0.00021 + k) * 12, h = 120 + 54 * Math.sin(x * 0.0061 + tt * 0.00019 + k * 4); g.drawImage(im, x, y, 4, h); } }); } }
  /* Skyene midt i tårnet. */
  { g.globalCompositeOperation = 'source-over'; const p = 0.72;
    for (const c of Sd.clouds) { const wy = c.y * H, sy = vh / 2 + (wy - (st + vh / 2)) * p; if (sy < -140 || sy > vh + 40) continue; const cw = 320 * c.s, x = ((c.x * (w + cw) + tt * 0.001 * c.v) % (w + cw)) - cw; g.globalAlpha = c.a; g.drawImage(Sd.cloud, x, sy - 55 * c.s, cw, 110 * c.s); } }
  /* Bakken: skumringen i horisonten og to rekker åser. */
  if (bot < vh * 1.7) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; const hy = vh + bot * 0.86 - 26, hr = Math.max(w, 420) * 0.95, hg = g.createRadialGradient(cx, hy, 0, cx, hy, hr); hg.addColorStop(0, ligA(sk.horizon, 0.5)); hg.addColorStop(0.45, ligA(sk.haze, 0.2)); hg.addColorStop(1, ligA(sk.haze, 0)); g.fillStyle = hg; g.fillRect(0, hy - hr, w, hr * 2);
    g.globalCompositeOperation = 'source-over';
    [[0.56, 96, '#3a2c57', 1], [0.8, 58, '#1d1731', 2]].forEach(([p, hh, col, sd]) => { const by = vh + bot * p; g.fillStyle = col; g.beginPath(); g.moveTo(0, vh + 2); for (let x = 0; x <= w + 12; x += 12) { const n = Math.sin(x * 0.013 + sd * 1.7) * 0.5 + Math.sin(x * 0.031 + sd * 4.1) * 0.3 + Math.sin(x * 0.071 + sd) * 0.2; g.lineTo(x, by - hh * (0.55 + 0.45 * n)); } g.lineTo(w, vh + 2); g.closePath(); g.fill(); }); }
  /* Støvet som stiger langs strålen: farget av trinnet det passerer når du har nådd det. */
  { g.globalCompositeOperation = 'lighter';
    for (const m of Sd.motes) { const wy = H - ((m.y * H + tt * 0.001 * m.v) % H), sy = wy - st; if (sy < -6 || sy > vh + 6) continue; const i = Math.max(1, Math.min(DIVN, DIVN - Math.floor((wy - LIGTOP) / W.th))), on = i <= W.best && wy > LIGTOP;
      g.globalAlpha = (on ? 0.75 : 0.22) * (0.6 + 0.4 * Math.sin(tt * 0.002 + m.ph)); g.fillStyle = on ? ligGlow(i) : '#cfd4ff'; const x = cx + m.x * w + Math.sin(tt * 0.0007 + m.ph) * 9; g.beginPath(); g.arc(x, sy, m.r, 0, 6.283); g.fill(); } }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function ligWorldRun(W) {
  ligWorldFrame(W, performance.now());
  const step = ts => { if (LIG.w !== W || !W.el.isConnected) return; if (document.visibilityState === 'visible' && (calm() ? W.dirty : ts - W.last > 30)) { W.last = ts; W.dirty = 0; ligWorldFrame(W, ts); } W.raf = requestAnimationFrame(step); };
  W.raf = requestAnimationFrame(step);
}

/* ---------- Lydene ----------
   Alt lages i kode med tone, noise og swell fra ui.js (de følger lydbryteren og lydstyrken selv). Jazz 11.12, tre notater:
   «Unødvendig lyd kan være unaturlig», «hver ting har sin funksjon» og «Alle du lyse plingelydene osv for penger og effekter kan også bli alt for mye».
   Derfor: bare det som skjer på skjermen, har en lyd, og alt som står igjen, er dypt og mykt (ingenting over rundt 1 kHz bærer en lyd her, og støyen er
   mørk). Mynter, premier, brikker, linjer, tall, glimt og fyrverkeri er stille. Tårnet er stille.
   Igjen: stjernen som tennes (en myk tone), metallet som smelter og kjøles, hammerslaget (et dumpt slag med et drønn, ikke en klang), navnet (én dyp
   akkord, og så seierslåta), porten, kista som lander, lades og åpnes, en raidkiste som åpnes, sprekkene, fallet, skjoldet og to hjerteslag.
   ligLow(i) = grunntonen for divisjon i: G2 i Rookie, og en kvint opp til D3 øverst, så høyere divisjoner fortsatt låter litt lysere uten å bli lyse. */
const ligLow = i => 98 * Math.pow(2, (Math.max(1, Math.min(16, i)) - 1) / 15 * 7 / 12);
const ligSnd = {
  /* Stjernene: G4, B4 og D5 for plass 1, 2 og 3, som rene, myke toner. */
  star: j => { tone([392, 494, 587][Math.max(0, Math.min(2, j))], 0, 0.28, 0.04, 'sine'); },
  melt: () => { swellN(0, 0.5, 0.03, 220, 1100, 1); },
  /* Slaget: et dumpt «tonk» som glir litt ned, et dypt drønn under og et mørkt støt av støy. Det siste slaget er tyngre og klinger lenger. */
  strike: (k, n, last) => { tone(640 + k * 22, 0, last ? 0.5 : 0.22, 0.032, 'triangle', 540 + k * 20); tone(last ? 68 : 86, 0, last ? 0.6 : 0.26, last ? 0.15 : 0.11, 'sine', last ? 30 : 44); noise(0, last ? 0.22 : 0.1, 0.06, 1500, 220); },
  cool: () => { noise(0, 0.9, 0.028, 2200, 420); },
  /* Navnet: én dyp akkord (grunntone, kvint, oktav og tolvte) og et dypt støt. */
  name: i => { const f = ligLow(i); [1, 1.5, 2, 3].forEach((m, k) => tone(f * m, k * 0.04, 1.2 - k * 0.12, 0.05 - k * 0.008, k < 2 ? 'triangle' : 'sine')); tone(55, 0, 0.6, 0.13, 'sine', 34); noise(0, 0.4, 0.035, 900, 180); },
  gate: () => { noise(0, 0.24, 0.12, 480, 90); tone(66, 0, 0.45, 0.15, 'sine', 36); },
  crack: k => { noise(0, 0.07, 0.09, 1700 - k * 200, 380); tone(150 - k * 18, 0, 0.1, 0.07, 'triangle', 70); },
  shatter: () => { noise(0, 0.28, 0.08, 2600, 500); tone(120, 0, 0.16, 0.07, 'sine', 60); },
  fall: () => { tone(160, 0, 0.46, 0.07, 'sine', 44); noise(0.44, 0.3, 0.13, 320, 60); tone(52, 0.44, 0.5, 0.15, 'sine', 30); },
  /* Kista: den rister før den spretter (dype, myke dunk som tetner), smellet når lokket går opp, og lokket på en raidkiste. */
  charge: () => { for (let k = 0; k < 7; k++) tone(110 + k * 14, k * 0.07, 0.06, 0.035, 'triangle'); swellN(0, 0.52, 0.025, 300, 1500, 1); },
  burst: i => { const f = ligLow(i); noise(0, 0.45, 0.09, 1500, 220); tone(60, 0, 0.6, 0.15, 'sine', 32); [1, 1.5, 2].forEach((m, k) => tone(f * m, 0.03 + k * 0.05, 1, 0.045 - k * 0.008, 'triangle')); },
  lid: () => { tone(150, 0, 0.14, 0.07, 'sine', 70); noise(0, 0.1, 0.05, 700, 180); },
  /* Silhuetten: to hjerteslag mens du gjetter. */
  heart: () => { for (const t of [0, 0.8]) { tone(62, t, 0.16, 0.14, 'sine', 40); tone(58, t + 0.14, 0.2, 0.1, 'sine', 36); } }
};

/* ---------- SCENEN: motoren til seremoniene ----------
   Et eget lag over alt (#ligc, mørk sone) med et lerret for bildet og vanlig DOM for teksten. Scenen har partikler (gnister, glør, damp, skår),
   rist etter «trauma»-modellen (forskyvning = maks × trauma², faller jevnt, støy i stedet for tilfeldig), frys på treff (hold), blink med tak (høyst tre i
   sekundet, og aldri tettere enn 300 ms: ligFlash), og en tidslinje av løfter: wait, tween og tapOr (et trykk eller en frist), så en seremoni kan skrives
   rett ned som en fortelling. skip = spol til slutten (alt settes til sluttverdiene), still = calm(): ingen løkke, bare sluttbildet.
   Lyden lages i kode (ligSnd under). Vibrasjon: buzz (Android); på iPhone er det trykket selv som er tikket. */
const ligEase = { out: k => 1 - Math.pow(1 - k, 3), in: k => k * k * k, io: k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, back: k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }, lin: k => k };
const ligNoise = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return ligHash(i, s) + (ligHash(i + 1, s) - ligHash(i, s)) * u; };
const LIGGS = {};
const ligGlowSpr = c => { if (LIGGS[c]) return LIGGS[c]; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, ligA(c, 1)); gr.addColorStop(0.35, ligA(c, 0.42)); gr.addColorStop(1, ligA(c, 0)); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return (LIGGS[c] = cv); };
const ligRR = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); };
function ligStageOpen(o = {}) {
  ligStageClose(1);
  const el = document.createElement('div'); el.id = 'ligc'; el.className = 'ligc dkz' + (o.cls ? ' ' + o.cls : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', o.label || 'The League');
  el.innerHTML = '<div class="lgs-sh"><canvas class="lgs-cv" aria-hidden="true"></canvas><div class="lgs-ui"></div></div><i class="lgs-fl" aria-hidden="true"></i>';
  document.body.appendChild(el);
  const St = LIG.c = { el, sh: el.firstChild, cv: el.querySelector('.lgs-cv'), ui: el.querySelector('.lgs-ui'), fle: el.querySelector('.lgs-fl'), P: [], tr: 0, hold: 0, sp: 1, t: 0, fl: [], tm: [], tw: [], V: {}, scene: null, dead: 0, skip: 0, still: calm(), tapw: null, ontap: null, raf: 0 };
  St.size = () => { const d = Math.min(2, devicePixelRatio || 1); St.W = el.clientWidth; St.H = el.clientHeight; St.dpr = d; St.cv.width = Math.round(St.W * d); St.cv.height = Math.round(St.H * d); St.g = St.cv.getContext('2d'); if (St.lay) St.lay(St); if (St.still) St.paint(); };
  St.paint = () => { const g = St.g; g.setTransform(St.dpr, 0, 0, St.dpr, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, St.W, St.H); if (St.scene) St.scene(St, g); ligPartsDraw(St, g); };
  St.wait = ms => St.skip || St.still ? Promise.resolve() : new Promise(ok => St.tm.push(setTimeout(ok, ms)));
  St.tween = (obj, key, to, ms, e) => { if (St.skip || St.still || !ms) { obj[key] = to; return Promise.resolve(); } return new Promise(ok => St.tw.push({ obj, key, a: obj[key], b: to, t: 0, ms, e: e || ligEase.out, ok })); };
  St.tapOr = ms => St.skip || St.still ? Promise.resolve(false) : new Promise(ok => { const t = setTimeout(() => { St.tapw = null; ok(false); }, ms); St.tm.push(t); St.tapw = () => { clearTimeout(t); St.tapw = null; ok(true); }; });
  St.shake = v => { if (!St.still && !St.skip) St.tr = Math.min(1, St.tr + v); };
  St.freeze = ms => { if (!St.still && !St.skip) St.hold = performance.now() + ms; };
  St.flash = (a, ms, c) => ligFlash(St, a, ms, c);
  St.emit = (k, x, y, n, q) => ligEmit(St, k, x, y, n, q);
  St.down = ev => { if (St.dead || ev.target.closest('[data-a]')) return; if (St.tapw) St.tapw(); else if (St.ontap) St.ontap(ev); };
  el.addEventListener('pointerdown', St.down);
  St.rs = () => St.size(); addEventListener('resize', St.rs);
  St.size(); if (!St.still) ligStageRun(St);
  return St;
}
function ligStageClose(quiet) {
  const St = LIG.c; if (!St) return; LIG.c = null; St.dead = 1; cancelAnimationFrame(St.raf); St.tm.forEach(clearTimeout); removeEventListener('resize', St.rs);
  const fin = LIG.fin; LIG.fin = null; if (fin) { try { fin(); } catch (_) {} }
  if (quiet || calm()) return St.el.remove();
  St.el.classList.add('out'); setTimeout(() => St.el.remove(), 260);
}
/* Et blink over hele skjermen. Høyst tre i sekundet og aldri tettere enn 300 ms (grensen i briefene); med calm() aldri. Gir true når det ble blinket. */
function ligFlash(St, a, ms, c) {
  if (St.still || St.skip || St.dead) return false; const now = performance.now(); St.fl = St.fl.filter(t => now - t < 1000);
  if (St.fl.length >= 3 || (St.fl.length && now - St.fl[St.fl.length - 1] < 300)) return false; St.fl.push(now); LIG.fl.push(now);
  const f = St.fle; f.style.transition = 'none'; f.style.background = c || '#fff'; f.style.opacity = a; void f.offsetWidth; f.style.transition = `opacity ${ms || 220}ms ease-out`; f.style.opacity = 0; return true;
}
function ligStageRun(St) {
  let last = performance.now();
  const step = now => {
    if (St.dead) return; const dR = Math.min(50, now - last); last = now; const dt = now < St.hold ? 0 : dR * St.sp; St.t += dt;
    for (let k = St.tw.length - 1; k >= 0; k--) { const w = St.tw[k]; w.t += dt; const f = Math.min(1, w.t / w.ms); w.obj[w.key] = w.a + (w.b - w.a) * w.e(f); if (f >= 1) { St.tw.splice(k, 1); w.ok(); } }
    ligParts(St, dt / 1000);
    St.tr = Math.max(0, St.tr - 1.7 * dR / 1000); const q = St.tr * St.tr;
    St.sh.style.transform = q > 0.0005 ? `translate(${((ligNoise(now * 0.031, 1) * 2 - 1) * 12 * q).toFixed(2)}px,${((ligNoise(now * 0.037, 2) * 2 - 1) * 12 * q).toFixed(2)}px) rotate(${((ligNoise(now * 0.029, 3) * 2 - 1) * 2.2 * q).toFixed(3)}deg)` : '';
    if (document.visibilityState === 'visible') St.paint();
    St.raf = requestAnimationFrame(step);
  };
  St.raf = requestAnimationFrame(step);
}
/* Partiklene. k: 'sp' gnist (en strek i fartsretningen), 'dot' glo, 'puff' damp, 'sh' skår, 'st' glimt. q: a0 og spread (retning og vifte, radianer),
   v (fart), g (tyngde), dr (luftmotstand), life (sekunder), r (størrelse), c og c2 (fargen først og sist), jx/jy (spredning i startpunktet). */
function ligEmit(St, k, x, y, n, q = {}) {
  if (St.still || St.skip || St.dead) return;
  for (let j = 0; j < n; j++) { const a = (q.a0 || 0) + (Math.random() - 0.5) * (q.spread != null ? q.spread : 6.283), v = (q.v != null ? q.v : 300) * (0.3 + Math.random() * 0.95);
    St.P.push({ k, x: x + (Math.random() - 0.5) * (q.jx || 0), y: y + (Math.random() - 0.5) * (q.jy || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: q.g != null ? q.g : 900, dr: q.dr != null ? q.dr : 1.3, life: (q.life || 0.7) * (0.55 + Math.random() * 0.75), t: -(q.delay || 0) * Math.random(), r: (q.r || 1.4) * (0.6 + Math.random() * 0.8), c: q.c || '#ffe9b0', c2: q.c2 || q.c || '#ff6a1e', rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * (q.vr != null ? q.vr : 14), a: q.a != null ? q.a : 1 }); }
  if (St.P.length > 1100) St.P.splice(0, St.P.length - 1100);
}
function ligParts(St, dt) {
  if (!dt) return; const P = St.P;
  for (let k = P.length - 1; k >= 0; k--) { const p = P[k]; p.t += dt; if (p.t < 0) continue; if (p.t >= p.life) { P.splice(k, 1); continue; } const d = Math.exp(-p.dr * dt); p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
}
function ligPartsDraw(St, g) {
  const P = St.P; if (!P.length) return; g.save(); g.lineCap = 'round';
  for (const p of P) { if (p.t < 0) continue; const f = p.t / p.life;
    if (p.k === 'sp') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = p.a * (1 - f * f); g.strokeStyle = f < 0.45 ? p.c : p.c2; g.lineWidth = p.r * (1 - f * 0.5); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.028, p.y - p.vy * 0.028); g.stroke(); }
    else if (p.k === 'dot') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = p.a * (f < 0.15 ? f / 0.15 : 1 - (f - 0.15) / 0.85); g.fillStyle = f < 0.5 ? p.c : p.c2; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill(); }
    else if (p.k === 'puff') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = p.a * 0.2 * (1 - f) * Math.min(1, f * 6); const r = p.r * (1 + 3.4 * f); g.drawImage(ligGlowSpr(p.c), p.x - r, p.y - r, r * 2, r * 2); }
    else if (p.k === 'sh') { g.globalCompositeOperation = 'source-over'; g.globalAlpha = p.a * (1 - f * f); g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.beginPath(); g.moveTo(-p.r, -p.r * 0.6); g.lineTo(p.r * 1.1, -p.r * 0.2); g.lineTo(-p.r * 0.2, p.r); g.closePath(); g.fill(); g.globalAlpha *= 0.5; g.fillStyle = p.c2; g.beginPath(); g.moveTo(-p.r, -p.r * 0.6); g.lineTo(p.r * 1.1, -p.r * 0.2); g.lineTo(p.r * 0.1, 0.1 * p.r); g.closePath(); g.fill(); g.restore(); }
    else if (p.k === 'st') { g.globalCompositeOperation = 'lighter'; const s = Math.sin(Math.PI * f) * p.r; g.globalAlpha = p.a * Math.sin(Math.PI * f); g.fillStyle = p.c; ligStar4(g, p.x, p.y, s * 3.2, s * 0.5); } }
  g.restore();
}
const ligStar4 = (g, x, y, R, r) => { g.beginPath(); g.moveTo(x, y - R); g.quadraticCurveTo(x + r * 0.5, y - r * 0.5, x + R, y); g.quadraticCurveTo(x + r * 0.5, y + r * 0.5, x, y + R); g.quadraticCurveTo(x - r * 0.5, y + r * 0.5, x - R, y); g.quadraticCurveTo(x - r * 0.5, y - r * 0.5, x, y - R); g.closePath(); g.fill(); };

/* ---------- SMIA: scenen der merket blir til ----------
   St.V: C = midten av merket, B = størrelsen, i0/i1 = merket som smelter og det som smis, a0/a1 (alfa), h0/h1 (glød 0–1), s0/s1 (skala), y1 (løft),
   amb (lyset i rommet), mix (fargen fra gammel til ny divisjon), rays (strålene bak det ferdige merket), bloom + bc (gløden og fargen), anv (ambolten og
   hammeren, 0–1), ham (slaget: 0 = løftet, 1 = nede), ring (sjokkringen etter et slag, 0–1), glint (glimtet, 0–1), gate (porten under gulvene, 0–1),
   gray (fargene tappet, nedrykket), cr (sprekker: [[x, y] …] i merkets rutenett), dy0 (fallet), sil (stripene bak en silhuett, 0–1). */
function ligForgeScene(St, g) {
  const V = St.V, W = St.W, H = St.H, C = V.C, B = V.B, t = St.t, c0 = ligGlow(V.i0 || V.i1), c1 = ligGlow(V.i1), col = ligMix(c0, c1, V.mix || 0);
  g.fillStyle = '#06050d'; g.fillRect(0, 0, W, H);
  /* Rommet: et skjær i divisjonens farge bak merket, og mørke kanter. */
  { const r = Math.max(W, H) * 0.8, gr = g.createRadialGradient(C.x, C.y, 0, C.x, C.y, r), a = (V.amb != null ? V.amb : 1); gr.addColorStop(0, ligA(ligGray(col, V.gray || 0), 0.34 * a)); gr.addColorStop(0.45, ligA(ligGray(col, V.gray || 0), 0.1 * a)); gr.addColorStop(1, ligA(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  /* Stripene bak en silhuett (esset): loddrette lysstriper som flytter seg og flimrer. */
  if (V.sil > 0) { g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 7; k++) { const x = ((k * 0.17 + t * 0.00042) % 1.2 - 0.1) * W, fl = Math.floor(t / 133 + k * 3) % 4 === 0 ? 0.4 : 1, w = 26 + (k % 3) * 22, gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, ligA(col, 0)); gr.addColorStop(0.5, ligA(col, 0.16 * V.sil * fl)); gr.addColorStop(1, ligA(col, 0)); g.fillStyle = gr; g.fillRect(x, 0, w, H); } g.globalCompositeOperation = 'source-over'; }
  /* Strålene bak det ferdige merket. */
  if (V.rays > 0) { g.save(); g.translate(C.x, C.y + (V.y1 || 0)); g.rotate(t * 0.00016); g.globalCompositeOperation = 'lighter'; const n = 14, R = Math.max(W, H) * 0.72;
    for (let k = 0; k < n; k++) { const a = k / n * 6.283, w = (k % 2 ? 0.07 : 0.115), gr = g.createLinearGradient(0, 0, Math.cos(a) * R, Math.sin(a) * R); gr.addColorStop(0, ligA(col, 0.34 * V.rays)); gr.addColorStop(1, ligA(col, 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * R, Math.sin(a - w) * R); g.lineTo(Math.cos(a + w) * R, Math.sin(a + w) * R); g.closePath(); g.fill(); }
    g.restore(); g.globalCompositeOperation = 'source-over'; }
  /* Ambolten. */
  if (V.anv > 0) { const w = B * 0.94, h = B * 0.3, ax = C.x, ay = C.y + B * 0.47; g.save(); g.globalAlpha = V.anv; g.translate(ax, ay);
    const p = new Path2D(`M${-0.5 * w},0 L${0.42 * w},0 L${0.5 * w},${0.1 * h} L${0.2 * w},${0.36 * h} L${0.16 * w},${0.64 * h} L${0.3 * w},${0.82 * h} L${0.34 * w},${h} L${-0.34 * w},${h} L${-0.3 * w},${0.82 * h} L${-0.16 * w},${0.64 * h} L${-0.2 * w},${0.38 * h} Q${-0.38 * w},${0.34 * h} ${-0.66 * w},${0.07 * h} Q${-0.56 * w},0 ${-0.5 * w},0 Z`);
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#565c7a'); gr.addColorStop(0.16, '#2d3046'); gr.addColorStop(1, '#0e0f1c'); g.fillStyle = gr; g.fill(p); g.strokeStyle = 'rgba(160,170,210,.35)'; g.lineWidth = 1; g.stroke(p);
    const hot = Math.max(V.h1 || 0, V.h0 || 0) * (V.a1 > 0.5 || V.a0 > 0.5 ? 1 : 0); if (hot > 0) { g.globalCompositeOperation = 'lighter'; const hg = g.createLinearGradient(0, 0, 0, h * 0.5); hg.addColorStop(0, `rgba(255,170,70,${0.75 * hot})`); hg.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = hg; g.fillRect(-0.44 * w, 0, 0.84 * w, h * 0.5); }
    g.restore(); g.globalCompositeOperation = 'source-over'; }
  /* Gløden. */
  if (V.bloom > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, V.bloom); const r = B * (1.15 + 0.5 * Math.min(2, V.bloom)); g.drawImage(ligGlowSpr(V.bc || '#ffb24a'), C.x - r, C.y + (V.y1 || 0) - r, r * 2, r * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  /* Merkene: det gamle (smelter, eller tappes for farge og sprekker) og det nye (glødende, så kaldt). */
  if (V.a0 > 0.01 && V.i0) { const sg = 1 - 0.06 * (V.h0 || 0); ligBadgeCv(g, V.i0, C.x, C.y + (V.dy0 || 0) + B * 0.03 * (V.h0 || 0), B * (V.s0 || 1) * sg, { a: V.a0, heat: V.h0 || 0, gray: V.gray || 0, rot: V.r0 || 0 });
    if (V.cr && V.cr.length) { const k = B * (V.s0 || 1) / 100; g.save(); g.translate(C.x, C.y + (V.dy0 || 0)); g.rotate(V.r0 || 0); g.scale(k, k); g.translate(-50, -50); g.lineJoin = 'round'; g.lineCap = 'round';
      for (const cr of V.cr) { g.beginPath(); cr.forEach((q, j) => j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.globalAlpha = V.a0; g.strokeStyle = '#05040a'; g.lineWidth = 2.4; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 0.6; g.stroke(); } g.restore(); } }
  if (V.a1 > 0.01) ligBadgeCv(g, V.i1, C.x, C.y + (V.y1 || 0), B * (V.s1 || 1), { a: V.a1, heat: V.h1 || 0, gray: V.g1 || 0 });
  /* Sjokkringen etter et slag. */
  if (V.ring > 0 && V.ring < 1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - V.ring) * 0.9; g.strokeStyle = V.rc || '#ffe2a8'; g.lineWidth = 7 * (1 - V.ring) + 1; g.beginPath(); g.arc(C.x, C.y, B * (0.28 + 0.95 * V.ring), 0, 6.283); g.stroke(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  /* Hammeren: skaftet fra et punkt nede til høyre, hodet treffer merket ovenfra. */
  if (V.anv > 0 && V.hamA > 0) { const L = B * 0.93, hw = L * 0.2, hh = L * 0.36, a1 = -158 * Math.PI / 180, a0 = -124 * Math.PI / 180, ix = C.x + B * 0.08, iy = C.y - B * 0.1;
    const px = ix - (L * Math.cos(a1) + hh / 2 * Math.sin(a1)), py = iy - (L * Math.sin(a1) - hh / 2 * Math.cos(a1)), bob = Math.sin(t / 260) * 0.035 * (1 - (V.ham || 0)), an = a0 + (a1 - a0) * (V.ham || 0) + bob - (V.wind || 0) * 0.3;
    g.save(); g.globalAlpha = V.anv * V.hamA; g.translate(px, py); g.rotate(an);
    const hg = g.createLinearGradient(0, -L * 0.03, 0, L * 0.03); hg.addColorStop(0, '#c79a63'); hg.addColorStop(0.5, '#8d6236'); hg.addColorStop(1, '#4a2f18'); g.fillStyle = hg; ligRR(g, L * 0.1, -L * 0.03, L * 0.86, L * 0.06, L * 0.028); g.fill();
    g.fillStyle = '#2c1c10'; for (let k = 0; k < 3; k++) g.fillRect(L * (0.14 + k * 0.05), -L * 0.03, L * 0.018, L * 0.06);
    const mg = g.createLinearGradient(L - hw / 2, 0, L + hw / 2, 0); mg.addColorStop(0, '#59607e'); mg.addColorStop(0.35, '#e9edfb'); mg.addColorStop(0.6, '#9aa2be'); mg.addColorStop(1, '#3c415a'); g.fillStyle = mg; ligRR(g, L - hw / 2, -hh / 2, hw, hh, hw * 0.16); g.fill();
    g.fillStyle = 'rgba(20,22,36,.55)'; g.fillRect(L - hw / 2, -hh * 0.1, hw, hh * 0.2); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(L - hw * 0.42, -hh / 2 + 1, hw * 0.84, 2);
    g.restore(); }
  /* Glimtet: ett firtakket glimt, alltid på samme sted. */
  if (V.glint > 0 && V.glint < 1) { const k = Math.sin(Math.PI * V.glint), x = C.x + B * 0.2, y = C.y + (V.y1 || 0) - B * 0.22; g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; g.fillStyle = '#ffffff'; g.save(); g.translate(x, y); g.rotate(V.glint * 0.7); ligStar4(g, 0, 0, B * 0.33 * k, B * 0.018); g.rotate(Math.PI / 4); g.globalAlpha = k * 0.6; ligStar4(g, 0, 0, B * 0.13 * k, B * 0.012); g.restore(); g.globalAlpha = k * 0.6; const r = B * 0.22 * k; g.drawImage(ligGlowSpr(c1), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  /* Porten under et gulv: to stålbjelker som smeller igjen, med en lås i midten. */
  if (V.gate > 0) { const gy = V.gy || (C.y + B * 0.7), k = ligEase.in(Math.min(1, V.gate)), hw2 = W / 2, x = hw2 * (1 - k); g.save();
    for (const sd of [-1, 1]) { const x0 = sd < 0 ? -x - 2 : hw2 + x - 2, gr = g.createLinearGradient(0, gy - 9, 0, gy + 9); gr.addColorStop(0, '#fff3c9'); gr.addColorStop(0.5, '#d9ad52'); gr.addColorStop(1, '#6b4a12'); g.fillStyle = gr; ligRR(g, x0, gy - 8, hw2 + 4, 16, 4); g.fill(); g.fillStyle = 'rgba(60,40,8,.6)'; for (let r = 0; r < 5; r++) { g.beginPath(); g.arc(x0 + (sd < 0 ? hw2 - 14 - r * 34 : 18 + r * 34), gy, 2.2, 0, 6.283); g.fill(); } }
    if (V.gate >= 1) { g.fillStyle = '#2a1d06'; ligRR(g, hw2 - 13, gy - 14, 26, 28, 7); g.fill(); g.strokeStyle = '#ffe9a8'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(hw2, gy - 2, 4, 0, 6.283); g.fill(); g.fillRect(hw2 - 1.6, gy - 1, 3.2, 9); }
    g.restore(); }
}
/* Midten og størrelsen på merket følger hullet i teksten (.lgs-hole), så lerretet og DOM er enige. */
function ligForgeLay(St) { const h = St.ui.querySelector('.lgs-hole'), V = St.V; if (!h) return; const r = h.getBoundingClientRect(), e = St.el.getBoundingClientRect(); V.B = Math.min(r.width * 0.6, r.height * 0.84, 240); V.C = { x: r.left - e.left + r.width / 2, y: r.top - e.top + r.height * 0.5 }; }

/* ---------- SEREMONIENE ----------
   ligShow(res) velger: opprykk (ligPromo: smia), tittelforsvar i Zenith (ligTitle), «de fire» slått (ligGrand: Grandmaster) og nedrykk (ligDemote).
   Alle bruker scenen og smia over, og samme lille oppskrift: merket øverst (hullet i teksten), navnet som slår inn, linjer som ruller inn med 160 ms
   mellomrom, og premien til slutt. Et trykk er et hammerslag (det er trykket som gir kicket); uten trykk slår hammeren selv. «Skip» spoler til sluttbildet.
   Lengden følger hvor sjeldent det er: tre slag til og med Diamond, fem fra Master, sju i Zenith og for Grandmaster. Mesterens ess (res.ace) avsløres som en
   silhuett til slutt (ligAceShow). Seierslåta («Hall of Fame») holdes igjen til navnet slår inn (ligHook: fameSong), så stillheten før smellet er ekte. */
const ligRowEl = (ic, a, b, cls) => `<div class="lgs-row${cls ? ' ' + cls : ''}"><span class="lgs-ri">${ic}</span><span class="sp">${a}</span><b class="tn">${b}</b></div>`;
const ligChip = (ic, tx, id) => `<span class="lgs-chip">${ic}<b class="tn"${id ? ` id="${id}"` : ''}>${tx}</b></span>`;
function ligStageUi(St, o = {}) {
  /* TIKKET PÅ IPHONE (lig4): Safari har ikke navigator.vibrate, og bare et ekte trykk på en ekte bryter gir et tikk (researchen, «Haptikk på iPhone»).
     Derfor ligger en usynlig <input type="checkbox" switch> i en label over teksten og under knappene. Den tar bare trykk mens scenen venter på et slag eller
     på at kista skal åpnes (klassen tapon, satt av tapOr), så hvert hammerslag er fingerens eget tikk. Andre nettlesere ser en vanlig, usynlig avkrysning,
     og trykket går til scenen som før (pointerdown bobler opp til St.down). Ikke prøvd på en iPhone. */
  St.ui.innerHTML = `<label class="lgs-hap" aria-hidden="true"><input type="checkbox" switch tabindex="-1" aria-hidden="true"></label><button type="button" class="lgs-skip" data-a="ligskip">Skip</button><div class="lgs-k" id="lgsk">${o.k || ''}</div><div class="lgs-hole"></div><div class="lgs-mid" id="lgsmid">${o.mid || ''}</div>
    <div class="lgs-nm" id="lgsn"></div><div class="lgs-rows" id="lgsr"></div><div class="lgs-sp"></div><div class="acts lgs-end" id="lgse"></div>`;
  St.q = x => St.ui.querySelector(x); St.lay = ligForgeLay; St.scene = ligForgeScene; ligForgeLay(St);
  St.snd = f => { if (!St.skip && !St.still && !St.dead) f(); };
  /* Linjer inn én og én, uten lyd. rows = HTML-biter; mellomrommet er 160 ms (150 i researchen). */
  St.rows = async rows => { const box = St.q('#lgsr'); for (let k = 0; k < rows.length; k++) { if (!rows[k]) continue; box.insertAdjacentHTML('beforeend', rows[k]); await St.wait(160); } };
  St.name = (small, big) => { const n = St.q('#lgsn'); n.innerHTML = `<small>${small}</small><b>${big}</b><i></i>`; n.classList.toggle('lg', String(big).replace(/<[^>]*>/g, '').length > 11); n.classList.remove('in'); void n.offsetWidth; n.classList.add('in'); };
  /* «Continue» nederst: løftet blir ferdig når den trykkes. Skip-knappen skjules, og spolingen er over. */
  St.gate = (label, plain) => new Promise(ok => { St.skip = 0; const sk = St.q('.lgs-skip'); if (sk) sk.hidden = true; St.q('#lgse').innerHTML = `<button type="button" class="btn${plain ? '' : ' gold'}" data-a="ligcont">${label || 'Continue'}</button>`; St.cont = () => { St.cont = null; St.q('#lgse').innerHTML = ''; ok(); }; if (St.still) St.paint(); });
}
/* Spol til slutten: alt som venter, blir ferdig nå, og resten av fortellingen går uten effekter til den stopper ved «Continue». */
function ligSkip() { const St = LIG.c; if (!St || St.skip) return; St.skip = 1; St.P.length = 0; St.tr = 0; St.hold = 0; St.tm.forEach(clearTimeout); const tw = St.tw.splice(0); for (const w of tw) { w.obj[w.key] = w.b; w.ok(); } if (St.tapw) St.tapw(); if (St.flush) St.flush(); }
/* wait og tapOr må kunne spoles: de som venter, meldes her. */
function ligWaits(St) {
  const pend = new Set();
  St.wait = ms => St.skip || St.still ? Promise.resolve() : new Promise(ok => { const q = { ok }; pend.add(q); St.tm.push(setTimeout(() => { pend.delete(q); ok(); }, ms)); });
  const tap = on => St.el.classList.toggle('tapon', !!on);   /* bryteren under trykket tar bare trykk mens scenen venter på ett */
  St.tapOr = ms => St.skip || St.still ? Promise.resolve(false) : new Promise(ok => { const q = { ok: () => { tap(0); ok(false); } }; pend.add(q); tap(1); const t = setTimeout(() => { pend.delete(q); St.tapw = null; tap(0); ok(false); }, ms); St.tm.push(t); St.tapw = () => { clearTimeout(t); pend.delete(q); St.tapw = null; tap(0); ok(true); }; });
  St.flush = () => { const l = [...pend]; pend.clear(); St.tapw = null; tap(0); l.forEach(q => q.ok()); };
}
/* SMIA (felles for opprykk og Grandmaster): stjernene fylles, det gamle merket smelter, n slag på trykk eller av seg selv, kjøling, glimt, og navnet.
   c = { i0, i1, n (slag), k (linja øverst), ds0 og dsn (stjerner før og plassene), small og big (navnet) }. Gir scenen ferdig til linjene. */
async function ligForge(St, c) {
  const V = St.V, i1 = c.i1, col = ligGlow(i1), seen = !!(S.tip && S.tip.ligf);
  Object.assign(V, { i0: c.i0, i1, a0: 1, a1: 0, h0: 0, h1: 1, s0: 0.84, s1: 1, y1: 0, amb: 0.75, mix: 0, rays: 0, bloom: 0, bc: '#ffb24a', anv: 0, ham: 0, hamA: 1, wind: 0, ring: 1, glint: 0, gate: 0 });
  ligStageUi(St, { k: c.k, mid: c.dsn ? ligStars(c.ds0 | 0, c.i0, { lg: 1 }) : '' }); ligWaits(St); St.el.style.setProperty('--dc', col);
  const C = () => V.C, B = () => V.B, mid = St.q('#lgsmid');
  await St.wait(380);
  /* 1. Stjernene som manglet, tennes én og én. */
  if (c.dsn) { const st = [...mid.querySelectorAll('.dvs i')]; for (let j = c.ds0 | 0; j < st.length; j++) { st[j].classList.add('on', 'pop'); St.snd(() => { ligSnd.star(j); buzz(12); }); if (!St.skip && !St.still) ligBurst(st[j], 10, '#ffd27a'); await St.wait(240); } await St.wait(260); }
  /* 2. Innpust: lyset ned og stille. Så smelter det gamle merket, og det nye ligger hvitglødende på ambolten. */
  mid.classList.add('out'); St.q('#lgsk').style.opacity = 0;
  await St.tween(V, 'amb', 0.28, 260);
  St.snd(() => ligSnd.melt()); St.tween(V, 'bloom', 0.95, 430); St.tween(V, 'anv', 1, 380); St.tween(V, 's0', 1, 430);
  St.emit('dot', C().x, C().y + B() * 0.26, 30, { a0: Math.PI / 2, spread: 1.1, v: 150, g: 620, dr: 0.6, life: 0.62, r: 2.3, c: '#ffe9a8', c2: '#ff6a1e', jx: B() * 0.5, delay: 0.35 });
  await St.tween(V, 'h0', 1, 430, ligEase.in);
  St.tween(V, 'a0', 0, 230); await St.tween(V, 'a1', 1, 230);
  /* 3. Slagene. Det første venter lengst (første gang: til du har sett «Tap to strike»); siden slår hammeren selv etter 0,6 s. */
  mid.classList.remove('out'); mid.innerHTML = `<span class="lgs-pips">${Array.from({ length: c.n }, () => '<i></i>').join('')}</span><span class="lgs-hint on">Tap to strike</span>`;
  const pips = [...mid.querySelectorAll('.lgs-pips i')];
  for (let k = 0; k < c.n; k++) { const last = k === c.n - 1;
    await St.tapOr(k === 0 ? (seen ? 1000 : 2600) : 600);
    V.wind = 1; await St.tween(V, 'ham', 1, 78, ligEase.in); V.wind = 0;
    const ix = C().x + B() * 0.08, iy = C().y - B() * 0.1;
    St.freeze(last ? 120 : 60); St.shake(last ? 0.72 : 0.36); St.flash(last ? 0.9 : 0.26, last ? 420 : 140);
    St.emit('sp', ix, iy, last ? 150 : 46, { a0: -Math.PI / 2, spread: 3.4, v: last ? 780 : 600, g: 1400, dr: 1.1, life: last ? 0.95 : 0.7, r: 1.7, c: '#fff6d8', c2: '#ff7a1e' });
    St.emit('dot', ix, iy, last ? 26 : 8, { v: 240, g: 500, life: 0.8, r: 2, c: '#ffd27a', c2: '#ff5a1e' });
    St.snd(() => { ligSnd.strike(k, c.n, last); buzz(last ? 80 : 30); });
    V.ring = 0; St.tween(V, 'ring', 1, last ? 620 : 420, ligEase.out); V.bloom = last ? 1.9 : 1.35; St.tween(V, 'bloom', 0.85, 380);
    V.h1 = 1 - 0.45 * (k + 1) / c.n; V.s1 = 0.9; St.tween(V, 's1', 1, 230, ligEase.back);
    if (pips[k]) pips[k].classList.add('on');
    await St.tween(V, 'ham', 0, last ? 230 : 140, ligEase.out); }
  S.tip = Object.assign({}, S.tip, { ligf: 1 });
  /* 4. Kjølingen: fra glødende til divisjonens farge, med damp. Rommet skifter farge med merket. */
  mid.classList.add('out'); St.tween(V, 'hamA', 0, 260); St.tween(V, 'anv', 0, 520);
  St.snd(() => ligSnd.cool()); V.bc = col;
  St.emit('puff', C().x, C().y, 16, { a0: -Math.PI / 2, spread: 1.1, v: 95, g: -70, dr: 0.7, life: 1.25, r: B() * 0.13, c: '#dfe6ff', jx: B() * 0.6, jy: B() * 0.45, delay: 0.5 });
  St.tween(V, 'mix', 1, 680); St.tween(V, 'amb', 1, 680); St.tween(V, 'bloom', 0.42, 680); St.tween(V, 'y1', -B() * 0.03, 680, ligEase.io);
  await St.tween(V, 'h1', 0, 680, ligEase.io);
  /* 5. Glimtet, og 6. navnet. Seierslåta slippes løs her. */
  St.emit('st', C().x, C().y, 7, { v: B() * 1.5, g: 0, dr: 3, life: 0.9, r: 2.6, c: '#ffffff', jx: B() * 0.5, jy: B() * 0.5 });
  await St.tween(V, 'glint', 1, 400, ligEase.lin);
  mid.innerHTML = ''; mid.classList.remove('out'); St.name(c.small, c.big);
  St.snd(() => { ligSnd.name(Math.min(DIVN, i1)); buzz([20, 40, 90]); }); St.shake(0.3); St.flash(0.3, 320, col); St.tween(V, 'rays', 1, 700);
  St.emit('sp', C().x, C().y, 70, { v: 520, g: 260, dr: 1.6, life: 1.1, r: 1.5, c: '#ffffff', c2: col });
  if (LIG.fame) { const f = LIG.fame; LIG.fame = null; f(); }
  await St.wait(560);
}
/* Fyrverkeriet for de øverste: n raketter med 80 gnister hver, i divisjonens farge og hvitt. */
async function ligRockets(St, n, col) { for (let k = 0; k < n; k++) { if (St.skip || St.still) return; const x = St.W * (0.2 + 0.6 * Math.random()), y = St.H * (0.12 + 0.2 * Math.random()); St.emit('sp', x, y, 80, { v: 420, g: 240, dr: 1.9, life: 1.3, r: 1.5, c: k % 2 ? '#ffffff' : col, c2: col }); St.emit('st', x, y, 5, { v: 120, g: 0, dr: 2, life: 0.8, r: 2.2, c: '#fff' }); await St.wait(300); } }
/* Premien: myntene (tallet med myntikonet, som ellers i appen), Rare Candy og pakken, én brikke om gangen. Jazz 10.–11.12: «Alt for mye penge effekter …
   alt for inspirert av gambling effekter» og «Behold coinsene»: tallet står stille med en gang, uten opptelling, tikk eller mynter som flyr. Premien kommer uten lyd
   (Jazz 11.12: «Alle du lyse plingelydene osv for penger og effekter kan også bli alt for mye»). */
async function ligPrize(St, title, pz, extra) {
  if (!pz) return; const box = St.q('#lgsr'); box.insertAdjacentHTML('beforeend', `<div class="lgs-pz"><small>${title}</small><div class="lgs-pzr" id="lgspz"></div></div>`); const r = St.q('#lgspz');
  await St.wait(220);
  r.insertAdjacentHTML('beforeend', ligChip('<span class="coin"><i></i></span>', nb(pz.coins))); await St.wait(260);
  if (pz.candy) { r.insertAdjacentHTML('beforeend', ligChip(itPic('candy', '22px'), '×' + pz.candy)); await St.wait(240); }
  if (pz.pk && PACKS[pz.pk]) { r.insertAdjacentHTML('beforeend', ligChip(ligPk(divBest(), 16), 'League Pack')); await St.wait(240); }
  for (const x of extra || []) { r.insertAdjacentHTML('beforeend', ligChip(x[0], x[1])); await St.wait(240); }
}
async function ligPromo(res) {
  const o = res.div, i0 = o.dv0, i1 = o.dv, D1 = DIVS[i1], T0 = ligTier(i0), T1 = ligTier(i1), first = !!o.first, St = ligStageOpen({ cls: 'promo', label: 'Promoted to ' + D1.n }), V = St.V;
  await ligForge(St, { i0, i1, n: i1 >= DIVN ? 7 : i1 >= 7 ? 5 : 3, k: `${T0.n} · lap won`, ds0: o.ds0, dsn: dvUpN(i0), small: first ? 'Promoted' : 'Promoted again', big: D1.n });
  if (i1 >= 13) ligRockets(St, i1 >= DIVN ? 3 : 2, ligGlow(i1));
  const small = St.H < 780, tiny = St.H < 640;
  await St.rows([
    ligRowEl('<span class="coin"><i></i></span>', tl("Tonight's prize"), `<s>${nb(T0.purse)}</s>${icn('arrow')} ${nb(T1.purse)}`, 'au'),
    first ? ligRowEl(icn('cap'), tl('Level cap'), `Lv ${o.cap || D1.cap}${o.lvs ? ` · +${o.lvs} ${o.lvs > 1 ? 'levels' : 'level'}` : ''}`) : ligRowEl(icn('shield'), tl('Back up'), tl('with a new shield')),
    o.pkup ? ligRowEl(ligPk(i1, 15), 'League Pack', esc(o.pkup.replace(/^League Pack grew: /, '').replace(/ and /, ' · '))) : '',
    small ? '' : ligRowEl(icn('sword'), tl('Opponents'), T1.lv),
    first && T1.opens && !tiny ? ligRowEl(icn('spark'), tl('Legendary raids'), tl('more powerful from here')) : '' ]);
  /* Gulvet: porten smeller igjen under deg. */
  if (D1.fl && first) { V.gy = St.q('.lgs-hole').getBoundingClientRect().bottom - St.el.getBoundingClientRect().top - 12; await St.tween(V, 'gate', 1, 240, ligEase.lin); St.freeze(60); St.shake(0.5); St.snd(() => { ligSnd.gate(); buzz(120); });
    St.emit('sp', St.W / 2, V.gy, 34, { a0: -Math.PI / 2, spread: 3.2, v: 300, g: 900, life: 0.6, c: '#fff3c9', c2: '#d9ad52' });
    await St.rows([ligRowEl(icn('lock'), tl('Floor'), tl('you never drop below {d}', { d: D1.n }), 'au')]); await St.wait(200); }
  if (first && o.prize) await ligPrize(St, 'Promotion prize', o.prize);
  await St.gate();
  if (res.ace) await ligAceShow(St, res);
}
async function ligGrand(res) {
  const o = res.div, St = ligStageOpen({ cls: 'promo grand', label: 'Grandmaster' }), col = ligGlow(LIGG4);
  await ligForge(St, { i0: DIVN, i1: LIGG4, n: 7, k: 'The Final Four · beaten', ds0: 0, dsn: 0, small: 'The League is yours', big: 'Grandmaster' });
  ligRockets(St, 4, col);
  await St.rows([ligRowEl(icn('star'), tl('The title'), 'Grandmaster' + (o.g4 > 1 ? ' ×' + o.g4 : ''), 'au'), ligRowEl(icn('sword'), tl('Four in a row'), tl('the hardest in the League'))]);
  await ligPrize(St, 'Grandmaster prize', o.prize, [[itPic('master', '22px'), 'Master Ball'], ['<span class="lgs-qm">?</span>', tl('A shiny legendary raid')]]);
  await St.gate();
}
/* Tittelforsvaret i Zenith: merket står (det er ditt), stjernene fylles, og tittelen stemples. Så åpner «de fire». */
async function ligTitle(res) {
  const o = res.div, St = ligStageOpen({ cls: 'promo', label: 'Title defended' }), V = St.V, col = ligGlow(DIVN), g4c = Math.round(5 * DVPURSE * divRef(DIVN));
  Object.assign(V, { i0: 0, i1: DIVN, a0: 0, a1: 1, h0: 0, h1: 0, s1: 0.9, y1: 0, amb: 0.8, mix: 1, rays: 0.25, bloom: 0.3, bc: col, anv: 0, ring: 1, glint: 0, gate: 0 });
  ligStageUi(St, { k: `${DIVS[DIVN].n} · title defense`, mid: ligStars(o.ds0 | 0, DIVN, { lg: 1 }) }); ligWaits(St); St.el.style.setProperty('--dc', col);
  const mid = St.q('#lgsmid'), st = [...mid.querySelectorAll('.dvs i')]; await St.wait(420);
  for (let j = o.ds0 | 0; j < st.length; j++) { st[j].classList.add('on', 'pop'); St.snd(() => { ligSnd.star(j); buzz(12); }); if (!St.skip && !St.still) ligBurst(st[j], 10, '#ffd27a'); await St.wait(260); }
  await St.wait(300); mid.classList.add('out'); await St.tween(V, 'amb', 0.35, 260);
  St.freeze(110); St.shake(0.6); St.flash(0.85, 420); V.ring = 0; St.tween(V, 'ring', 1, 620); V.bloom = 1.6; St.tween(V, 'bloom', 0.45, 520); V.s1 = 1.12; St.tween(V, 's1', 1, 300, ligEase.back); St.tween(V, 'amb', 1, 400); St.tween(V, 'rays', 1, 700);
  St.emit('sp', V.C.x, V.C.y, 130, { v: 700, g: 300, dr: 1.5, life: 1.1, r: 1.6, c: '#ffffff', c2: col });
  St.snd(() => { ligSnd.strike(4, 5, 1); ligSnd.name(DIVN); buzz([20, 40, 90]); });
  mid.innerHTML = ''; mid.classList.remove('out'); St.name(o.td > 1 ? `${o.td} times` : 'For the first time', 'Title defended');
  if (LIG.fame) { const f = LIG.fame; LIG.fame = null; f(); }
  ligRockets(St, 3, col); await St.wait(600);
  await ligPrize(St, 'Title prize', o.prize);
  if (o.g4open) { await St.rows([`<div class="lgs-row g4">${ligBadge(LIGG4, { s: 46 })}<span class="sp"><b>The Final Four</b><span class="sm">${tl('They are waiting: four battles in a row on your next League day.')}</span></span><b class="tn au">${nb(g4c)}</b></div>`]); }
  await St.gate();
  if (res.ace) await ligAceShow(St, res);
}
/* NEDRYKKET SOM SVIR: fargene tappes, merket sprekker tre ganger og faller, og så er det stille. Det som står igjen, er sant og konkret: hva kvelden nå
   betaler, at taket og ligapakken står, og veien tilbake (én vunnet runde nederst, tre stjerner fra Diamond, og du lander med én). Ingen partikler i stillheten.
   Tall: Valorant lander deg på 70 av 100; her lander du med én stjerne av tre (reglene, divRound). */
async function ligDemote(res) {
  const o = res.div, i0 = o.dv0, i1 = o.dv, T0 = ligTier(i0), T1 = ligTier(i1), St = ligStageOpen({ cls: 'demo', label: 'Relegated to ' + T1.n }), V = St.V, up1 = dvUpN(i1), fl = divFloor() >= i1;
  Object.assign(V, { i0, i1, a0: 1, a1: 0, h0: 0, h1: 0, s0: 1, s1: 0.94, y1: 0, amb: 0.9, mix: 0, rays: 0, bloom: 0, anv: 0, gray: 0, g1: 0.92, cr: [], dy0: 0, r0: 0, ring: 1, glint: 0, gate: 0 });
  ligStageUi(St, { k: `${T0.n} · lap lost`, mid: ligStars(0, i0, { lg: 1 }) }); ligWaits(St); St.el.style.setProperty('--dc', ligGray(ligGlow(i1), 0.6));
  const mid = St.q('#lgsmid'), C = () => V.C, B = () => V.B; await St.wait(520);
  St.tween(V, 'amb', 0.42, 640); await St.tween(V, 'gray', 0.9, 640, ligEase.io);
  const CR = [[[38, 22], [44, 34], [40, 44], [49, 55], [45, 66], [52, 82]], [[68, 30], [59, 40], [63, 50], [54, 58], [57, 66]], [[30, 56], [40, 61], [46, 58], [50, 66], [62, 63]]];
  for (let k = 0; k < 3; k++) { V.cr.push(CR[k]); St.freeze(40); St.shake(0.22); St.snd(() => { ligSnd.crack(k); buzz(15); });
    St.emit('sh', C().x + (CR[k][2][0] - 50) / 100 * B(), C().y + (CR[k][2][1] - 50) / 100 * B(), 6, { v: 190, g: 800, life: 0.7, r: 4, c: '#8f8ea0', c2: '#d6d5e2' }); await St.wait(250); }
  await St.wait(180); mid.classList.add('out'); St.q('#lgsk').style.opacity = 0;
  St.snd(() => ligSnd.fall()); St.tween(V, 'r0', 0.42, 460, ligEase.in); await St.tween(V, 'dy0', St.H * 0.9, 460, ligEase.in);
  V.a0 = 0; St.shake(0.5); St.snd(() => buzz(120));
  /* Stillheten: merket under kommer til syne, grått og urørlig. */
  await St.wait(380); await St.tween(V, 'a1', 1, 620, ligEase.io);
  mid.innerHTML = ''; mid.classList.remove('out'); St.name('Relegated', T1.n);
  await St.wait(900);
  await St.rows([
    ligRowEl('<span class="coin"><i></i></span>', tl("Tonight's prize"), `<s>${nb(T0.purse)}</s>${icn('arrow')} ${nb(T1.purse)}`, 'red'),
    ligRowEl(icn('cap'), tl('Level cap'), `Lv ${lvCap()} · ${tl('stays')}`),
    ligRowEl(ligPk(divBest(), 15), 'League Pack', tl('stays as it is')),
    ligRowEl(icn('up'), tl('The way back'), up1 > 1 ? tl('two stars to {d}', { d: T0.n }) : tl('win one lap'), 'au'),
    fl ? ligRowEl(icn('lock'), tl('Floor'), tl('{d} holds from here', { d: T1.n })) : '' ]);
  await St.wait(500); await St.gate('Continue', 1);
  /* Et lite håp på vei ut: fargen kommer tilbake i merket. */
  St.tween(V, 'amb', 0.9, 500); await St.tween(V, 'g1', 0, 500, ligEase.io);
}
/* STJERNEN (dvv1, Jazz 19.12): en vunnet runde uten opprykk. Merket står, de tomme stjernene står under, og den nye (eller de to nye, to runder på rad) flyr
   inn én og én med en myk tone, gnister og litt lys. Så navnet («+1 star»), seierslåta, og linjene: stjernene, hvor langt det er igjen, og kveldens premie. */
async function ligStar(res) {
  const o = res.div, i = o.dv, D1 = DIVS[i], k = dvUpN(i), n1 = Math.min(o.ds | 0, k), n0 = Math.max(0, Math.min(o.ds0 | 0, n1)), col = ligGlow(i);
  const St = ligStageOpen({ cls: 'promo star', label: `${D1.n}: +${o.d} ${o.d > 1 ? 'stars' : 'star'}` }), V = St.V;
  Object.assign(V, { i0: 0, i1: i, a0: 0, a1: 1, h0: 0, h1: 0, s1: 0.86, y1: 0, amb: 0.7, mix: 1, rays: 0.15, bloom: 0.25, bc: col, anv: 0, ring: 1, glint: 0, gate: 0 });
  ligStageUi(St, { k: `${D1.n} · lap won`, mid: ligStars(n0, i, { lg: 1 }) }); ligWaits(St); St.el.style.setProperty('--dc', col);
  const mid = St.q('#lgsmid'), st = [...mid.querySelectorAll('.dvs i')]; await St.wait(520);
  for (let j = n0; j < n1; j++) { const q = st[j]; if (!q) continue; q.classList.add('on', 'pop'); St.snd(() => { ligSnd.star(j); buzz(15); });
    if (!St.skip && !St.still) ligBurst(q, 16, '#ffd27a'); St.shake(0.18); V.bloom = 0.75; St.tween(V, 'bloom', 0.3, 520); await St.wait(440); }
  St.emit('sp', V.C.x, V.C.y, 40, { v: 380, g: 260, dr: 1.4, life: 0.9, r: 1.3, c: '#fff3c9', c2: col });
  St.name(D1.n, `+${o.d} ${o.d > 1 ? 'stars' : 'star'}`);
  if (LIG.fame) { const f = LIG.fame; LIG.fame = null; f(); }
  await St.wait(500);
  const left = Math.max(0, k - n1), up = i < DIVN ? ligName(i + 1) : '', togo = `${left} ${left === 1 ? tl('star to go') : tl('stars to go')}`;
  await St.rows([
    o.d > 1 ? ligRowEl(icn('flame'), tl('Two laps in a row'), '+2', 'au') : '',
    ligRowEl(icn('star'), tl('Stars'), `${n1} / ${k}`),
    up ? (divPromo() ? ligRowEl(icn('up'), tl('Next lap'), tl('promotion round to {d}', { d: up }), 'au') : ligRowEl(icn('up'), up, togo)) : ligRowEl(icn('up'), tl('Title defense'), divPromo() ? tl('next lap') : togo),
    o.purse ? ligRowEl('<span class="coin"><i></i></span>', tl("Tonight's prize"), nb(o.purse), 'au') : '' ]);
  await St.gate();
  if (res.ace) await ligAceShow(St, res);
}
/* DIVISJONEN UNDER TOPPSTRIPA (dvv1, Jazz 19.12: «får heller ikke til å se hvilken liga jeg er i, det må legges til»): merket, navnet, stjernene og
   skjoldet, alltid synlig når du har spilt ligaen. Trykk: stigen. Nøkkel: localStorage 'fokusdex.dvv' = '0' tar den bort. */
const DVV = (() => { try { return typeof localStorage !== 'undefined' && localStorage.getItem('fokusdex.dvv') === '0' ? 0 : 1; } catch (_) { return 1; } })();
function dvTop() {
  const L = typeof S !== 'undefined' && S && S.lad; if (!DVV || !L || !((L.dr | 0) > 0 || (L.dv | 0) > 1)) return '';
  const d = divN(), k = dvUpN(d), n = Math.min(L.ds | 0, k), up = d < DIVN ? DIVS[d + 1].n : '';
  const lab = `League: ${DIVS[d].n}, ${n} of ${k} ${k > 1 ? 'stars' : 'star'}${up ? ` to ${up}` : ''}${L.dsh ? ', with a shield' : ''}. Open the League ladder.`;
  return `<button type="button" class="dvtop" data-a="dladder" style="--dc:${ligGlow(d)}" aria-label="${lab}">${ligBadge(d, { s: 22 })}<b>${DIVS[d].n}</b>${ligStars(n, d)}${L.dsh ? ligShield() : ''}</button>`;
}
/* MESTERENS ESS: en silhuett i 1,5 s med lysstriper bak (hjernen gjetter), så ett hvitt bilde, og den står der i farger med skriket og navnet. */
async function ligAceShow(St, res) {
  const A = res.ace, V = St.V, tr = (BT.B && BT.B.tr) || {}, m = A.u ? monBy(A.u) : null, big = Math.round(Math.min(St.W * 0.5, 190));
  Object.assign(V, { a0: 0, a1: 0, rays: 0, bloom: 0, gate: 0, glint: 0, sil: 0, amb: 0.5 }); St.P.length = 0;
  ligStageUi(St, { k: `${esc(tr.cn || 'Champion')} ${esc(A.by)}` }); ligWaits(St);
  const hole = St.q('.lgs-hole'); hole.innerHTML = `<span class="lgs-spr sil" style="--s:${big}px">${spr(A.id, { ani: 1, sh: A.sh, s: big + 'px' })}</span>`;
  St.name('hands you', 'an ace'); St.q('#lgsn').classList.add('sm2');
  try { preSpr(A.id, { ani: 1, sh: A.sh }); } catch (_) {}
  St.snd(() => ligSnd.heart()); St.tween(V, 'sil', 1, 400); St.tween(V, 'bloom', 0.5, 1200); V.bc = ligGlow(Math.min(DIVN, divN()));
  await St.wait(1500);
  St.flash(0.95, 260); St.shake(0.4); St.freeze(50); hole.querySelector('.lgs-spr').classList.remove('sil'); St.tween(V, 'sil', 0, 300); St.tween(V, 'rays', 1, 500); V.bloom = 1.2; St.tween(V, 'bloom', 0.5, 500);
  St.emit('sp', V.C.x, V.C.y, 90, { v: 560, g: 260, dr: 1.6, life: 1, r: 1.5, c: '#ffffff', c2: V.bc });
  St.snd(() => { try { cry(A.id, 0, 0.42); } catch (_) {} ligSnd.name(Math.min(DIVN, divN())); buzz([30, 40, 120]); });
  if (A.sh && !St.skip && !St.still) setTimeout(() => { const e = St.el.isConnected && hole.querySelector('.lgs-spr'); if (e) shinyFx(e); }, 420);
  St.q('#lgsn').classList.remove('sm2'); St.name(`From ${esc(A.by)}`, esc(D(A.id)[0]));
  await St.wait(420);
  await St.rows(A.raid ? [ligRowEl(icn('spark'), tl('A legendary raid'), tl('one attempt'), 'au')] : [ligRowEl(icn('star'), 'Lv ' + A.lv, tl('fully trained'), 'au'), ligRowEl(icn('gym'), 'IVs', '31 × 6'), A.item && HELD[A.item] ? ligRowEl(icn('gift'), tl('Holds'), esc(HELD[A.item].n)) : '', m ? ligRowEl(icn('box'), tl('Waiting in your box'), icn('check')) : '']);
  await St.gate();
}
/* Hvilke rundeutfall som får en hel seremoni, og selve visningen. Etterpå spilles resultatskjermen inn på nytt (den sto skjult bak scenen første gang). */
/* window.__ligOff (testene, pw/lib.js): ingen seremoni tar skjermen, så tester som spiller en runde ferdig, når resultatskjermen som før. */
/* dvv1 (Jazz 19.12: «Fikk ingen animasjon eller noe som viste det»): en vunnet runde uten opprykk får også en scene (ligStar), bak nøkkelen LIGSTAR. */
const LIGSTAR = (() => { try { return typeof localStorage !== 'undefined' && localStorage.getItem('fokusdex.ligstar') === '0' ? 0 : 1; } catch (_) { return 1; } })();
const ligBig = res => !!res && res.mode === 'league' && !!res.div && !!(res.div.up || res.div.td || res.div.g4 || res.div.down || (LIGSTAR && res.div.won && res.div.d > 0)) && !(typeof window !== 'undefined' && window.__ligOff);
async function ligShow(res) {
  const o = res.div; if (!o || LIG.c) return;
  /* Slutten (LIG.fin) kjøres av ligStageClose, også når scenen lukkes utenfra: seierslåta slippes, og resultatskjermen spilles inn på nytt om den står der. */
  LIG.fin = () => { if (LIG.fame) { const f = LIG.fame; LIG.fame = null; f(); } save(); if (BT.res === res && document.querySelector('#ov .hof') && !(BT.B && !BT.B.over)) { res.shown = 0; LIG.o.overview(); } };
  try { if (o.g4) await ligGrand(res); else if (o.up) await ligPromo(res); else if (o.td) await ligTitle(res); else if (o.down) await ligDemote(res); else if (o.won && o.d > 0) await ligStar(res); } catch (e) { try { console.error('lig', e); } catch (_) {} }
  ligStageClose();
}
/* ---------- Kortet på resultatskjermen (divResEl) ----------
   Etter en seremoni: et kort som husker det som skjedde (med «se den igjen»). For de små utfallene skjer alt på kortet: stjernen som tennes eller sprekker,
   skjoldet som knuses, gulvet som holder. Første gang tegnes kortet slik det var før utfallet (pre), og ligResAnim spiller forandringen. */
function ligResEl(res) {
  const o = res && res.div; if (!o) return '';
  const D1 = divOf(o.dv), c = ligGlow(o.dv), pre = !o._a && !calm() && !ligBig(res);
  const pz = o.prize ? `<p class="sm au">${o.td ? 'Title prize' : o.g4 ? 'Grandmaster prize' : 'Promotion prize'}: ${nb(o.prize.coins)} coins, ${o.prize.candy} Rare Candy${o.prize.pk ? ' and ' + aN(PACKS[o.prize.pk].n) : ''}${o.g4 ? ', a Master Ball and a shiny legendary raid' : ''}.</p>` : '';
  const purse = o.purse ? `<p class="sm au">Tonight's ${divOf(o.dv0).n} prize: ${nb(o.purse)} coins.</p>` : '';
  const re = calm() ? '' : `<button type="button" class="lgr-re" data-a="ligreplay" aria-label="See it again">${icn('swap')}</button>`;
  if (o.g4) return `<div class="card dvres lgr up" style="--dc:${ligGlow(LIGG4)}"><div class="dvr-h">${ligBadge(LIGG4, { s: 64 })}<div class="sp"><div class="sm">The Final Four are beaten</div><b class="dvr-n">Grandmaster</b>${o.g4 > 1 ? `<span class="sm tn">${o.g4} times</span>` : ''}</div>${re}</div>${pz}${purse}</div>`;
  if (o.g4lost) return `<div class="card dvres lgr" style="--dc:${ligGlow(LIGG4)}"><div class="dvr-h">${ligBadge(LIGG4, { s: 54, lock: 1 })}<div class="sp"><div class="sm">The Final Four hold</div><b>${tl('Defend your title again to face them')}</b></div>${ligStars(o.ds, o.dv)}</div>${purse}</div>`;
  if (o.up) return `<div class="card dvres lgr up" style="--dc:${c}"><div class="dvr-h">${ligBadge(o.dv, { s: 64 })}<div class="sp"><div class="sm">Promoted</div><b class="dvr-n">${D1.n}</b></div>${ligStars(o.ds, o.dv)}${ligShield()}${re}</div>
    ${o.pkup ? `<p class="sm au">${esc(o.pkup)}.</p>` : ''}<p class="sm">${o.first ? `Your level cap is now Lv ${o.cap || D1.cap}.${o.lvs ? ` Saved XP gave your Pokémon ${o.lvs} ${o.lvs > 1 ? 'levels' : 'level'}.` : ''}` : 'Back up, with a new shield.'} ${divOpp(D1)}.</p>${pz}${o.first ? divOpens(o.dv) : ''}${purse}</div>`;
  if (o.td) return `<div class="card dvres lgr up" style="--dc:${c}"><div class="dvr-h">${ligBadge(o.dv, { s: 64 })}<div class="sp"><div class="sm">${D1.n}</div><b class="dvr-n">Title defended</b><span class="sm tn">${o.td} ${o.td > 1 ? 'times' : 'time'}</span></div>${ligStars(o.ds, o.dv)}${re}</div>${pz}${o.g4open ? `<p class="sm au">${tl('The Final Four are waiting: four battles in a row on your next League day.')}</p>` : ''}${purse}</div>`;
  if (o.down) return `<div class="card dvres lgr down" style="--dc:${ligGray(c, 0.5)}"><div class="dvr-h">${ligBadge(o.dv, { s: 54 })}<div class="sp"><div class="sm">Back to ${D1.n}</div><b>Your cap stays at Lv ${lvCap()}</b></div>${ligStars(o.ds, o.dv)}${re}</div><p class="sm">${dvUpN(o.dv) > 1 ? tl('Two more stars take you back up.') : tl('Win one lap, and you are back up.')}</p>${purse}</div>`;
  const msg = o.won ? `+${o.d} ${o.d > 1 ? 'stars: two laps in a row' : 'star'}` : o.sh ? 'Your shield took this loss' : o.floor ? `${D1.n} holds: you stay` : '−1 star';
  const k = dvUpN(o.dv), left = k - o.ds, hint = o.won ? (divPromo() ? tl('Next lap is a promotion round.') : `${left} ${left > 1 ? 'stars' : 'star'} ${tl('to')} ${ligName(Math.min(DIVN, o.dv + 1))}`) : o.sh ? (o.dv > divFloor() ? tl('No shield now: a lost lap at zero stars takes you down.') : '') : o.floor ? tl('This is your floor: you cannot fall below it.') : (o.ds === 0 && !o.dsh && o.dv > divFloor() ? tl('Zero stars and no shield: the next lost lap takes you down.') : '');
  return `<div class="card dvres lgr${o.won ? ' win' : o.sh ? ' shb' : o.floor ? ' flr' : ' los'}" style="--dc:${c}" data-lgr="${pre ? 1 : 0}"><div class="dvr-h">${ligBadge(o.dv, { s: 54 })}<div class="sp"><div class="sm">${D1.n}</div><b>${msg}</b></div>${ligStars(pre ? o.ds0 | 0 : o.ds, o.dv)}${o.dsh || (pre && o.sh) ? ligShield() : ''}</div>${hint && o.dv < DIVN ? `<p class="sm lgr-h">${hint}</p>` : ''}${purse}</div>`;
}
/* Forandringen på kortet: stjernen(e) som flyr inn, stjernen som sprekker, skjoldet som knuses, gulvet som holder. */
function ligResAnim(res) {
  const o = res && res.div; if (!o || o._a) return; o._a = 1; if (calm()) return;
  const card = () => document.querySelector('#ov .lgr[data-lgr="1"]'), ok = () => BT.res === res && !!card();
  setTimeout(() => { if (!ok()) return; const el = card(), st = [...el.querySelectorAll('.dvs i')], sh = el.querySelector('.dvsh');
    if (o.won && o.d > 0) { for (let j = 0; j < o.d; j++) setTimeout(() => { if (!ok()) return; const q = st[(o.ds0 | 0) + j]; if (!q) return; q.classList.add('on', 'pop'); ligBurst(q, 12, '#ffd27a'); ligSnd.star((o.ds0 | 0) + j); buzz(15); }, j * 300); }
    else if (o.sh && sh) { sh.classList.add('brk'); ligBurst(sh, 10, '#bfe6f7', { d: 44, sq: 1 }); ligSnd.shatter(); buzz([15, 40, 15]); el.classList.add('jolt'); }
    else if (o.floor) { el.classList.add('hold'); ligSnd.gate(); buzz(50); }
    else if (o.d < 0) { const q = st[Math.max(0, (o.ds0 | 0) - 1)]; if (q) { q.classList.add('crk'); ligSnd.crack(0); buzz(15); setTimeout(() => { if (q.isConnected) q.classList.remove('on', 'crk'); }, 620); } el.classList.add('jolt'); }
  }, 900);
}
/* Små gnister i DOM rundt et element (stjernen som tennes, skjoldet som knuses). o.d = hvor langt, o.sq = kantete biter (skår). */
function ligBurst(el, n, col, o = {}) {
  if (!el || calm()) return; const r = el.getBoundingClientRect(), w = document.createElement('span'); w.className = 'lgbst' + (o.sq ? ' sq' : ''); w.style.cssText = `left:${(r.left + r.width / 2).toFixed(1)}px;top:${(r.top + r.height / 2).toFixed(1)}px;--c:${col}`;
  w.innerHTML = Array.from({ length: n }, (_, k) => { const a = k / n * 6.283 + Math.random() * 0.6, d = (o.d || 34) * (0.5 + Math.random() * 0.8); return `<i style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d + (o.sq ? 14 : 0))}px;--z:${(0.5 + Math.random()).toFixed(2)};--r:${Math.round(Math.random() * 360)}deg"></i>`; }).join('');
  document.body.appendChild(w); setTimeout(() => w.remove(), 900);
}
actReg({ ligskip: () => ligSkip(), ligcont: () => { const St = LIG.c; if (St && St.cont) { sfx.tap(); St.cont(); } }, ligreplay: () => { if (BT.res && BT.res.div) ligShow(BT.res); } }, { own: ['ligskip', 'ligcont', 'ligreplay'] });

/* ---------- Stilen ----------
   Settes inn herfra (som dblCss i dblui.js), så style.css ikke får flere blokker som kolliderer mellom øktene. */
const LIGCSS = `
.lgb{display:inline-block;flex:none;width:var(--s);height:var(--s);line-height:0;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.5)) drop-shadow(0 0 calc(var(--s)*.14) color-mix(in srgb,var(--dc) 50%,transparent))}
.lgb svg{width:100%;height:100%;display:block;overflow:visible}
.lgb.lk{filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.55)) drop-shadow(0 0 calc(var(--s)*.1) var(--dc))}
.dvs.lgs{gap:4px}.dvs.lgs i{width:17px;height:17px;background:var(--track);filter:none}
.dvs.lgs i.on{background:linear-gradient(160deg,#fff6cf,var(--gold) 55%,color-mix(in srgb,var(--gold) 60%,#7a4a00));filter:drop-shadow(0 0 4px color-mix(in srgb,var(--gold) 70%,transparent))}
.dvs.lgs.lg i{width:30px;height:30px}
.dvsh.lgsh{width:15px;height:17px;background:linear-gradient(160deg,#e9f7ff,#8fc3dc 55%,#4d7f9c);filter:drop-shadow(0 0 4px #9fd6f080)}
.dvsh.lgsh.lg{width:26px;height:30px}
/* Ligakortet */
.lgc{display:grid;gap:10px}
.lgc-top{position:relative;display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:10px 12px 10px 8px;border-radius:22px;overflow:hidden;background:radial-gradient(130% 150% at 0 50%,color-mix(in srgb,var(--dc) 30%,transparent),transparent 64%),var(--card2);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dc) 42%,var(--line));transition:transform .12s ease}
.lgc-top:active{transform:scale(.98)}
.lgc-top .sp{min-width:0;display:flex;flex-direction:column;gap:2px}
.lgc-n{font-size:22px;font-weight:800;letter-spacing:-.015em;line-height:1.1;color:color-mix(in srgb,var(--dc) 62%,var(--ink))}
.lgc-st{display:flex;align-items:center;gap:8px;margin-top:4px}
.lgc-go{color:var(--ink2);font-size:18px;line-height:0}
.lgc-pz{display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:8px;padding:0 6px}
.lgc-pz small{display:block;font-size:11.5px;color:var(--ink2);margin-bottom:1px;white-space:nowrap}
.lgc-pz .coin{font-size:17px;font-weight:750}
.lgc-pz .nx{text-align:right}.lgc-pz .nx .coin{color:var(--gold);justify-content:flex-end}
.lgc-ar{color:var(--gold);font-size:13px;line-height:0;padding-bottom:6px;transform:rotate(90deg)}
.lgc-rail{display:flex;align-items:center;gap:3px;height:14px;padding:0 4px}
.lgc-rail i{position:relative;flex:1;height:5px;border-radius:3px;background:var(--track)}
.lgc-rail i.on{background:var(--c)}
.lgc-rail i.held{background:color-mix(in srgb,var(--c) 38%,var(--track))}
.lgc-rail i.cur{height:11px;border-radius:4px;background:var(--c);box-shadow:0 0 0 1.5px var(--panel),0 0 0 3px var(--c),0 0 10px var(--c)}
.lgc-rail i.fl::after{content:"";position:absolute;left:0;right:0;bottom:-4px;height:2px;border-radius:1px;background:var(--ink3)}
.lgc-rail i.g4{flex:none;width:9px;height:9px;margin-left:3px;border-radius:2px;transform:rotate(45deg);background:var(--track)}
.lgc-rail i.g4.on{background:var(--c);box-shadow:0 0 8px var(--c)}
.lgc .dvlb{margin-top:0}.lgc .dvpro{margin-top:0}
/* Tårnet */
.ligw{position:absolute;inset:0;z-index:70;overflow:hidden;background:#05050d;color:var(--ink);animation:fade .22s ease;--page:#05050d}
.ligw.out{opacity:0;transition:opacity .2s ease}
.lgw-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.lgw-sc{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:none}
.lgw-sc::-webkit-scrollbar{display:none}
.lgw-in{position:relative;width:100%;max-width:480px;margin:0 auto;overflow:hidden}
.lgt{position:relative;height:var(--th)}
.lgt-bu,.lgt-bd{position:absolute;left:50%;width:2px;margin-left:-1px;height:50%;background:repeating-linear-gradient(rgba(255,255,255,.26) 0 5px,transparent 5px 12px)}
.lgt-bu{top:0}.lgt-bd{top:50%}
.lgt.s-held .lgt-bu,.lgt.s-held .lgt-bd,.lgt.s-cur .lgt-bu{background:repeating-linear-gradient(color-mix(in srgb,var(--dc) 70%,transparent) 0 5px,transparent 5px 12px)}
.lgt-bu.on,.lgt-bd.on{width:5px;margin-left:-2.5px;border-radius:3px;overflow:hidden;box-shadow:0 0 14px 2px color-mix(in srgb,var(--dc) 75%,transparent),0 0 50px 12px color-mix(in srgb,var(--dc) 26%,transparent)}
.lgt-bu.on{background:linear-gradient(var(--dn),var(--dc))}.lgt-bd.on{background:var(--dc)}
.lgt-bu.on::after,.lgt-bd.on::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent,#fff,transparent) 0 0/100% 74px repeat-y;opacity:.55;animation:lgflow 2.6s linear infinite}
@keyframes lgflow{from{background-position:0 74px}to{background-position:0 0}}
.lgt-plat{position:absolute;left:50%;top:50%;width:168px;height:40px;margin:calc(var(--bw)*.36) 0 0 -84px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--dc) 78%,#fff) 0,color-mix(in srgb,var(--dc) 42%,transparent) 46%,transparent 100%);opacity:.62}
.lgt-plat::after{content:"";position:absolute;inset:9px 28px;border-radius:50%;box-shadow:0 0 0 1.5px color-mix(in srgb,var(--dc) 80%,#fff),0 0 12px color-mix(in srgb,var(--dc) 80%,transparent)}
.lgt.s-lock .lgt-plat{background:radial-gradient(closest-side,rgba(255,255,255,.16),transparent);opacity:.7}.lgt.s-lock .lgt-plat::after{box-shadow:0 0 0 1px rgba(255,255,255,.2)}
.lgt.s-held .lgt-plat{opacity:.3}
.lgt.s-next .lgt-plat{animation:lgflick 3.1s steps(1) infinite}
.lgt.s-next.s-lock .lgt-b{animation:lgwake 3.1s steps(1) infinite}
@keyframes lgwake{0%,100%{filter:none}7%{filter:brightness(1.5)}11%{filter:none}14%{filter:brightness(1.7)}19%{filter:none}58%{filter:none}61%{filter:brightness(1.6)}65%{filter:none}}
@keyframes lgflick{0%,100%{opacity:.62}7%{opacity:.25}11%{opacity:.7}14%{opacity:.3}19%{opacity:.62}58%{opacity:.62}61%{opacity:.3}65%{opacity:.62}}
.lgt-halo{position:absolute;left:50%;top:50%;width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,color-mix(in srgb,var(--dc) 50%,transparent),transparent 70%)}
.lgt-halo::after{content:"";position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--dc) 34%,transparent) 0 7deg,transparent 7deg 24deg);-webkit-mask-image:radial-gradient(closest-side,#000 22%,transparent 72%);mask-image:radial-gradient(closest-side,#000 22%,transparent 72%);animation:lgspin 26s linear infinite}
@keyframes lgspin{to{transform:rotate(360deg)}}
.lgt-tag{display:inline-block;margin-bottom:4px;font-style:normal;text-shadow:none;font-size:10.5px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;white-space:nowrap;padding:3px 9px;border-radius:9px;color:#14101e;background:var(--dc);box-shadow:0 0 14px color-mix(in srgb,var(--dc) 70%,transparent)}
.lgt-tag.nx{color:var(--gold);background:rgba(10,9,20,.82);box-shadow:inset 0 0 0 1px var(--gold)}
.lgt-hit{position:absolute;inset:4px 6px;display:grid;grid-template-columns:minmax(0,1fr) var(--bw) minmax(0,1fr);align-items:center;gap:14px;border-radius:24px;z-index:1}
.lgt-hit:active .lgt-b{transform:scale(.95)}
.lgt-b{display:block;line-height:0;transition:transform .12s ease}
.lgt-l{display:flex;flex-direction:column;align-items:flex-end;text-align:right;gap:1px;min-width:0;text-shadow:0 1px 8px rgba(0,0,0,.75)}
.lgt-l b{font-size:17px;font-weight:800;letter-spacing:-.01em;line-height:1.15;color:color-mix(in srgb,var(--dc) 70%,#fff)}
.lgt-l .tn{font-size:12.5px;color:#d5d1e6;white-space:nowrap}
.lgt-l em{font-style:normal;font-size:11px;line-height:1.25;color:#9d98b4;max-width:128px}
.lgt-st{display:flex;align-items:center;gap:7px;margin-top:5px}
.lgt-r{display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-width:0;text-shadow:0 1px 8px rgba(0,0,0,.75)}
.lgt-r .coin{font-size:17px;font-weight:800;color:var(--gold);gap:5px}
.lgt-r small{font-size:11px;color:#9d98b4;white-space:nowrap}.lgt-r small u{text-decoration:none;font-weight:800;color:var(--gold)}
.lgt-k{display:flex;align-items:center;gap:5px;margin-top:4px}
.lgt-k i{font-style:normal;font-size:11.5px;font-weight:700;color:#d5d1e6}.lgt-k i.lg{color:#f0c987;padding:1px 6px;border-radius:8px;background:rgba(240,201,135,.14)}.lgt-k i.rd{color:#c79bff;line-height:0;font-size:13px}
.lgt-pp{margin-top:4px;font-size:11px;font-weight:700;color:var(--gold);line-height:1.2}
.pk-ic.lgpk{width:var(--pw);height:calc(var(--pw)*1.3);border-radius:3px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.3),0 1px 3px rgba(0,0,0,.5)}
.pk-ic.lgpk i{width:calc(var(--pw)*.42);height:calc(var(--pw)*.42);box-shadow:0 0 0 1px #1b1b1f}
.lgt.s-lock .lgt-l b{color:color-mix(in srgb,var(--dc) 38%,#b4b0c8)}.lgt.s-lock .lgt-l .tn{color:#8f8aa6}.lgt.s-lock .lgt-l em{color:#6f6a86}
.lgt.s-done .lgt-l,.lgt.s-done .lgt-r{opacity:.72}
.lgt.s-held .lgt-b{opacity:.55}
.lgt.s-cur .lgt-l b{font-size:21px;color:#fff}
.lgt.s-cur .lgt-r .coin{font-size:20px}
.lgt-you{position:absolute;left:50%;top:50%;margin:8px 0 0 calc(var(--bw)*-.5 - 30px);z-index:2;pointer-events:none;filter:drop-shadow(0 3px 4px rgba(0,0,0,.6))}
.lgt-you .sprb{--s:46px}
.lgt.s-cur .lgt-l{padding-right:22px}.lgt.s-cur .lgt-tag{margin-right:-22px;letter-spacing:.06em}
.lgt-fl{position:absolute;left:8px;right:8px;bottom:-10px;height:20px;z-index:2;display:flex;align-items:center;gap:6px;pointer-events:none}
.lgt-fl i{flex:1;height:5px;border-radius:3px;background:linear-gradient(#8e96b4,#454b68 60%,#23263a);box-shadow:0 1px 0 rgba(0,0,0,.7),inset 0 0 0 1px rgba(255,255,255,.12)}
.lgt-fl span{display:inline-flex;align-items:center;gap:5px;font-size:10px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;white-space:nowrap;padding:3px 9px;border-radius:9px;color:#aeb5d0;background:rgba(9,9,20,.86);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}
.lgt-fl.on i{background:linear-gradient(#fff3c9,#d9ad52 55%,#7a5718);box-shadow:0 0 10px rgba(240,201,135,.45),0 1px 0 rgba(0,0,0,.7)}
.lgt-fl.on span{color:#f6dca0;box-shadow:inset 0 0 0 1px rgba(240,201,135,.6)}
.lgt4{position:relative;display:flex;align-items:flex-end;justify-content:center;padding-bottom:16px}
.lgt4-ray{position:absolute;left:50%;top:130px;width:340px;height:340px;margin:-170px 0 0 -170px;border-radius:50%;pointer-events:none;background:repeating-conic-gradient(from 8deg,rgba(255,233,168,.2) 0 5deg,transparent 5deg 20deg);-webkit-mask-image:radial-gradient(closest-side,#000 18%,transparent 70%);mask-image:radial-gradient(closest-side,#000 18%,transparent 70%);animation:lgspin 40s linear infinite reverse}
.lgt4-hit{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;padding:0 26px;text-shadow:0 1px 8px rgba(0,0,0,.75)}
.lgt4-hit b{font-size:22px;font-weight:800;letter-spacing:.02em;color:#fff3cf}
.lgt4-hit .sm{color:#bdb8d2;max-width:300px}
.lgt4-p{display:flex;gap:9px;margin:2px 0 4px}
.lgt4-p i{width:9px;height:9px;border-radius:2px;transform:rotate(45deg);background:rgba(255,255,255,.2)}
.lgt4-p i.on{background:#ffe9a8;box-shadow:0 0 9px #ffe9a8}
.lgt4-c{display:flex;align-items:center;gap:8px;margin-top:2px}.lgt4-c .coin{font-size:17px;font-weight:800;color:var(--gold)}
.lgw-gr{display:flex;align-items:flex-end;justify-content:center;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px));text-align:center}
.lgw-gr .sm{color:#a39cbd;text-shadow:0 1px 6px rgba(0,0,0,.8)}
.lgw-bar{position:absolute;left:0;right:0;top:0;z-index:4;display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 22px;background:linear-gradient(rgba(5,5,13,.92) 30%,rgba(5,5,13,0));pointer-events:none}
.lgw-bar>*{pointer-events:auto}
.lgw-bar .sp{min-width:0;display:flex;flex-direction:column}.lgw-bar .sp b{font-size:16px}.lgw-bar .sm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lgw-x,.lgw-jump button{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:17px;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.lgw-jump button{width:36px;height:36px;font-size:15px}
.lgw-jump{position:absolute;left:12px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:4;display:flex;flex-direction:column;gap:8px}
.lgw-jump .me i{width:13px;height:13px;border-radius:50%;background:var(--dc);box-shadow:0 0 10px var(--dc)}
.lgw-d{position:absolute;left:0;right:0;bottom:0;z-index:6;padding:0 8px calc(10px + env(safe-area-inset-bottom,0px));display:flex;justify-content:center}
.lgw-d.in .lgd{animation:up .26s cubic-bezier(.2,.8,.2,1)}
.lgd{width:100%;max-width:464px;border-radius:26px;padding:14px 16px 16px;background:linear-gradient(color-mix(in srgb,var(--dc) 13%,#17162a),#12111f);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dc) 45%,rgba(255,255,255,.1)),0 -18px 50px -12px rgba(0,0,0,.8);max-height:76vh;overflow-y:auto}
.lgd-h{display:flex;align-items:center;gap:12px}.lgd-h .sp{min-width:0;display:flex;flex-direction:column;gap:1px}.lgd-h b{font-size:23px;font-weight:800;line-height:1.1;color:color-mix(in srgb,var(--dc) 60%,#fff)}
.lgd-h .sh-x{align-self:flex-start;flex:none}
.lgd-new{display:flex;align-items:center;gap:7px;margin:10px 0 0;padding:7px 11px;border-radius:13px;font-size:13px;font-weight:650;color:color-mix(in srgb,var(--dc) 55%,#fff);background:color-mix(in srgb,var(--dc) 13%,transparent)}
.lgd-g{display:grid;gap:1px;margin-top:10px;border-radius:16px;overflow:hidden}
.lgd-r{display:flex;align-items:center;flex-wrap:wrap;gap:2px 10px;padding:9px 12px;background:rgba(255,255,255,.05);font-size:13.5px}
.lgd-r .sp{flex:1 0 auto;color:#c9c5dc;white-space:nowrap}.lgd-r b{flex:0 1 auto;margin-left:auto;text-align:right;font-weight:700;font-size:13px}.lgd-r b u{text-decoration:none;color:var(--gold);margin-left:4px}
.lgd-r.au b{color:var(--gold);font-size:15px}
.lgd-i{flex:none;width:24px;display:grid;place-items:center;font-size:16px;color:color-mix(in srgb,var(--dc) 60%,#fff);line-height:0}
.lgd-f{margin-top:9px}
.dvs.lgs i.pop{animation:lgstar .42s cubic-bezier(.2,1.7,.4,1)}
@keyframes lgstar{0%{transform:scale(.2) rotate(-40deg)}60%{transform:scale(1.5) rotate(8deg)}100%{transform:none}}
.dvs.lgs i.crk{animation:lgcrk .6s ease-in forwards}
@keyframes lgcrk{0%{transform:none}18%{transform:rotate(-14deg) scale(1.1)}100%{transform:translateY(22px) rotate(50deg) scale(.7);opacity:0}}
.dvsh.lgsh.brk{animation:lgbrk .5s ease-out forwards}
@keyframes lgbrk{0%{transform:none}30%{transform:scale(1.35);filter:brightness(2.2)}100%{transform:scale(1.7);opacity:0}}
.lgbst{position:fixed;z-index:95;width:0;height:0;pointer-events:none}
.lgbst i{position:absolute;left:-2.5px;top:-2.5px;width:5px;height:5px;border-radius:50%;background:var(--c);box-shadow:0 0 6px var(--c);animation:lgbst .7s cubic-bezier(.1,.7,.3,1) forwards}
.lgbst.sq i{border-radius:1px;width:6px;height:8px;clip-path:polygon(0 0,100% 30%,40% 100%)}
@keyframes lgbst{from{transform:scale(var(--z))}to{transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(0);opacity:0}}
.lgch{display:inline-block;flex:none;width:var(--s);height:calc(var(--s)*.92);line-height:0;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5)) drop-shadow(0 0 7px color-mix(in srgb,var(--dc) 55%,transparent))}.lgch svg{width:100%;height:100%;display:block}
.dvchest.lgcc{background:radial-gradient(120% 140% at 0 50%,color-mix(in srgb,var(--dc) 26%,transparent),transparent 62%),var(--card);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dc) 55%,var(--line)),0 0 26px -10px var(--dc)}
.lgcc .lgch{animation:lgwob 2.6s ease-in-out infinite}
@keyframes lgwob{0%,84%,100%{transform:none}87%{transform:rotate(-7deg)}90%{transform:rotate(6deg)}93%{transform:rotate(-4deg)}96%{transform:rotate(2deg)}}
.lgc-ch{display:flex;align-items:center;gap:9px;padding:6px 10px 6px 8px;border-radius:14px;background:var(--card2)}.lgc-ch .sp{min-width:0}.lgc-ch .coin{font-size:14px;color:var(--gold)}
.rch-g.lgrc .rch-c{overflow:visible}
.lgrc-r{position:absolute;inset:-30% -24%;border-radius:50%;pointer-events:none;background:repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--gc) 78%,transparent) 0 9deg,transparent 9deg 30deg);-webkit-mask-image:radial-gradient(closest-side,#000 22%,transparent 72%);mask-image:radial-gradient(closest-side,#000 22%,transparent 72%);opacity:.55}
.lgrc .rch-c.open .lgrc-r,.lgrc .rch-c.miss .lgrc-r{display:none}
.lgrc .rch-c.open .in{animation:lgpop .4s cubic-bezier(.2,1.6,.4,1) both}
.lgrc .rch-c.big{filter:drop-shadow(0 0 14px #ffe9a8)}
/* Kortet på resultatskjermen */
.dvres.lgr{position:relative;overflow:hidden;background:radial-gradient(120% 130% at 0 0,color-mix(in srgb,var(--dc) 20%,transparent),transparent 62%),var(--card);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dc) 40%,var(--line))}
.dvres.lgr.up{box-shadow:inset 0 0 0 1.5px var(--dc),0 0 30px -8px var(--dc)}
.dvres.lgr .dvr-h{gap:12px}.dvres.lgr .dvr-n{font-size:24px;font-weight:800;line-height:1.1;color:color-mix(in srgb,var(--dc) 62%,var(--ink))}
.dvres.lgr.down{opacity:1}.dvres.lgr.down .lgb{filter:grayscale(.5) drop-shadow(0 1px 1.5px rgba(0,0,0,.5))}
.dvres.lgr p{margin-top:6px}.lgr-h{color:var(--ink2)}
.lgr-re{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:15px;color:var(--ink2);background:var(--soft)}
.dvres.lgr.jolt{animation:lgjolt .4s ease}.dvres.lgr.hold{animation:lgjolt .3s ease;box-shadow:inset 0 0 0 1.5px var(--gold),0 0 22px -8px var(--gold)}
@keyframes lgjolt{20%{transform:translateX(-5px)}45%{transform:translateX(4px)}70%{transform:translateX(-2px)}}
/* Rekordene på resultatskjermen (recEl i bui.js): stempelet slår ned. */
.card.recb{animation:lgstamp .42s cubic-bezier(.2,1.5,.4,1) .15s both}
.recb .recb-h{background:linear-gradient(100deg,var(--gold),#fff6cf 45%,var(--gold) 70%);-webkit-background-clip:text;background-clip:text;color:transparent;background-size:220% 100%;animation:lgshine 2.6s linear infinite}
@keyframes lgstamp{0%{transform:scale(1.5) rotate(-3deg);opacity:0}60%{opacity:1}100%{transform:none}}
@keyframes lgshine{from{background-position:120% 0}to{background-position:-100% 0}}
/* Scenen */
.ligc{position:absolute;inset:0;z-index:80;overflow:hidden;background:#06050d;color:#f3f1f8;animation:fade .25s ease;--page:#06050d;--dc:#ffe9a8;touch-action:manipulation;-webkit-user-select:none;user-select:none}
.ligc.out{opacity:0;transition:opacity .26s ease}
.lgs-sh{position:absolute;inset:0}
.lgs-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.lgs-fl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:3}
.lgs-ui{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;scrollbar-width:none;display:flex;flex-direction:column;align-items:center;max-width:480px;margin:0 auto;padding:calc(14px + env(safe-area-inset-top,0px)) 18px calc(18px + env(safe-area-inset-bottom,0px));text-align:center}
.lgs-skip{position:absolute;left:14px;top:calc(12px + env(safe-area-inset-top,0px));z-index:2;min-height:34px;padding:0 14px;border-radius:17px;font-size:13px;font-weight:600;color:#cfcbe0;background:rgba(255,255,255,.1)}
.lgs-hap{position:absolute;inset:0;z-index:1;display:block;margin:0;opacity:0;pointer-events:none;overflow:hidden}
.lgs-hap input{display:block;width:100%;height:100%;margin:0;opacity:0}
.ligc.tapon .lgs-hap{pointer-events:auto}
.lgs-k{min-height:20px;margin-top:8px;font-size:12px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:color-mix(in srgb,var(--dc) 55%,#fff);transition:opacity .25s ease;text-shadow:0 1px 8px rgba(0,0,0,.7)}
.lgs-hole{position:relative;flex:0 0 auto;width:100%;height:min(33vh,280px);display:grid;place-items:center}
.lgs-mid{min-height:44px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;transition:opacity .22s ease,transform .22s ease}
.lgs-mid.out{opacity:0;transform:scale(.8)}.lgs-mid:empty{min-height:6px}
.lgs-pips{display:flex;gap:9px;justify-content:center}.lgs-pips i{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.2);transition:background .1s}.lgs-pips i.on{background:#ffd27a;box-shadow:0 0 10px #ffb24a}
.lgs-hint{font-size:14.5px;font-weight:750;letter-spacing:.05em;color:#fff;text-shadow:0 1px 8px rgba(0,0,0,.8)}
.lgs-hint.on{animation:lghint 1s ease-in-out infinite}
@keyframes lghint{50%{transform:scale(1.09);opacity:.65}}
.lgs-nm small{display:block;margin-top:6px;font-size:12px;font-weight:800;letter-spacing:.22em;text-transform:uppercase;color:#fff;opacity:.9;text-shadow:0 1px 8px rgba(0,0,0,.7)}
.lgs-nm b{display:block;padding:0 4px;font-size:clamp(32px,11.5vw,50px);font-weight:900;letter-spacing:.01em;line-height:1.08;text-transform:uppercase;background:linear-gradient(180deg,#fff 12%,color-mix(in srgb,var(--dc) 70%,#fff) 58%,var(--dc));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 12px color-mix(in srgb,var(--dc) 60%,transparent))}
.lgs-nm i{display:block;height:3px;border-radius:2px;margin:7px auto 0;width:72%;background:linear-gradient(90deg,transparent,#fff,transparent);transform:scaleX(0)}
.lgs-nm:empty{display:none}
.lgs-nm.in b{animation:lgslam .36s cubic-bezier(.2,1.5,.4,1) both}
.lgs-nm.in small{animation:fade .3s ease .1s both}
.lgs-nm.in i{animation:lgwipe .5s ease .22s forwards}
.lgs-nm.sm2 b{font-size:clamp(24px,8vw,34px);text-transform:none}.lgs-nm.lg b{font-size:clamp(25px,8.4vw,38px);white-space:nowrap}
.ligc.demo .lgs-nm.in b{animation:fade .9s ease both}.ligc.demo .lgs-nm b{background:linear-gradient(180deg,#e9e7f2,#8d8aa0);-webkit-background-clip:text;background-clip:text;filter:none}
.ligc.demo .lgs-nm small{color:#ff9c8c}
@keyframes lgslam{0%{transform:scale(1.9);opacity:0}55%{opacity:1}100%{transform:scale(1)}}
@keyframes lgwipe{to{transform:scaleX(1)}}
.lgs-rows{width:100%;display:grid;gap:5px;margin-top:12px}
.lgs-row{display:flex;align-items:center;gap:10px;padding:8px 13px;border-radius:14px;background:rgba(255,255,255,.075);box-shadow:inset 0 0 0 1px rgba(255,255,255,.07);font-size:13.5px;text-align:left;animation:lgrow .28s cubic-bezier(.2,.9,.3,1) both}
.lgs-row .sp{min-width:0;color:#cfcbe0;display:flex;flex-direction:column}.lgs-row .sp b{margin:0;text-align:left;font-size:15px;color:#fff3cf}.lgs-row>b{margin-left:auto;text-align:right;font-weight:750;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.lgs-row>b s{text-decoration:none;font-weight:500;color:#9d98b4}.lgs-row>b .icn{font-size:12px;opacity:.7}
.lgs-row.au>b{color:var(--gold)}.lgs-row.red>b{color:#ff9c8c}.lgs-row.red>b s{color:#b9b5cc}
.lgs-row.g4{background:linear-gradient(90deg,rgba(255,233,168,.18),rgba(255,255,255,.06));box-shadow:inset 0 0 0 1px rgba(255,233,168,.5)}
.lgs-ri{flex:none;width:22px;display:grid;place-items:center;line-height:0;font-size:16px;color:color-mix(in srgb,var(--dc) 55%,#fff)}
@keyframes lgrow{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}
.lgs-pz{width:100%;margin-top:4px;padding:9px 10px 11px;border-radius:18px;background:linear-gradient(rgba(240,201,135,.17),rgba(240,201,135,.06));box-shadow:inset 0 0 0 1px rgba(240,201,135,.55);animation:lgrow .3s ease both}
.lgs-pz small{display:block;font-size:11px;font-weight:800;letter-spacing:.15em;text-transform:uppercase;color:#f0c987;margin-bottom:8px}
.lgs-pzr{display:flex;justify-content:center;gap:7px;flex-wrap:wrap}
.lgs-chip{display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:14px;background:rgba(0,0,0,.4);font-size:15px;animation:lgpop .34s cubic-bezier(.2,1.6,.4,1) both}
.lgs-chip b{font-weight:750;color:#fff3cf}.lgs-chip .coin i{width:15px;height:15px}
.lgs-qm{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;font-size:13px;font-weight:900;color:#2a2109;background:linear-gradient(160deg,#fff6cf,#f0c987 60%,#b9862e)}
@keyframes lgpop{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}
.lgs-sp{flex:1 1 0;min-height:4px}
.lgs-end{position:relative;z-index:2;width:100%;margin-top:10px;min-height:54px}
.lgs-end .btn{animation:lgrow .3s ease both}
.lgs-spr{display:block;line-height:0;filter:drop-shadow(0 6px 10px rgba(0,0,0,.6));transition:filter .12s linear}
.lgs-spr .sprb{--s:inherit}
.lgs-spr.sil{filter:brightness(0) drop-shadow(0 0 10px color-mix(in srgb,var(--dc) 80%,transparent)) drop-shadow(0 0 2px #fff);animation:lgsil 1.5s ease-in both}
@keyframes lgsil{from{transform:scale(.9)}to{transform:scale(1.04)}}
@media (max-height:700px){.lgs-hole{height:min(31vh,230px)}.lgs-row{padding:6px 12px;font-size:12.5px}.lgs-rows{gap:4px;margin-top:8px}.lgs-chip{padding:6px 10px;font-size:14px}.lgs-nm b{font-size:clamp(28px,10vw,40px)}}
@media (max-width:350px){.lgt.s-cur .lgt-l{padding-right:24px}.lgt.s-cur .lgt-tag{margin-right:-24px}.lgt-st{gap:4px}.lgt-st .dvs.lgs{gap:2px}.lgt-st .dvs.lgs i{width:13px;height:13px}.lgt-st .dvsh.lgsh{width:12px;height:14px}.lgt-tag{font-size:9.5px;letter-spacing:.03em!important;padding:3px 7px}.lgt-hit{gap:8px;inset:4px 3px}.lgt-l b{font-size:15px}.lgt.s-cur .lgt-l b{font-size:18px}.lgt-r .coin{font-size:15px}.lgt.s-cur .lgt-r .coin{font-size:17px}.lgt-l em{font-size:10.5px;max-width:104px}.lgt-plat{width:140px;margin-left:-70px}.lgc-n{font-size:20px}.lgc-pz .coin{font-size:15.5px}.lgd-r{font-size:12.5px;padding:8px 10px}.lgd-r b{font-size:12px}}
`;
function ligCss() { if (document.getElementById('ligcss')) return; const st = document.createElement('style'); st.id = 'ligcss'; st.textContent = LIGCSS; document.head.append(st); }

/* ---------- MANDAGSKISTA (lig2) ----------
   Kista for forrige ukes beste divisjon (reglene: divWeek og divChest i league.js) åpnes som et øyeblikk, ikke som en toast: den faller ned, strålene bak
   sier hvor mye som venter (sterkere jo høyere divisjon), et trykk lader den i et halvt sekund, og så spretter lokket: lyssøyle, gnister og premien brikke
   for brikke (ingen mynter som flyr: Jazz 10.12). Premien er gitt i det du trykker «Open» (divChest), så ingenting går tapt om appen lukkes midt i. ligChestIc = kista som et lite ikon (kortet
   på forsiden og linja «This week's chest» på ligakortet, som viser hva uka alt har sikret deg). */
function ligChestIc(i, s) {
  i = Math.max(1, Math.min(DIVN, i | 0 || 1)); const c = ligCol(i), d = ligMix(c, '#1a1020', 0.55), id = 'lk' + (++LIG.uid);
  return `<span class="lgch" style="--s:${s || 34}px;--dc:${ligGlow(i)}" aria-hidden="true"><svg viewBox="0 0 48 44"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ligMix(c, '#ffffff', 0.4)}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs><path d="M6,19 Q6,6 24,6 Q42,6 42,19 Z" fill="url(#${id})" stroke="#f2c14a" stroke-width="2" stroke-linejoin="round"/><rect x="6" y="19" width="36" height="19" rx="3" fill="${d}" stroke="#f2c14a" stroke-width="2"/><rect x="21" y="7" width="6" height="30" fill="#f2c14a" opacity=".9"/><rect x="18.500" y="15" width="11" height="9.500" rx="2" fill="#fff3b8" stroke="#8f5c14" stroke-width="1"/><circle cx="24" cy="19.700" r="2.500" fill="${ligSkin().gem(i)}" stroke="#8f5c14" stroke-width=".6"/></svg></span>`;
}
function ligChestCard() { const C = S.lad.chest; if (!C || !C.b) return ''; return `<div class="card dvchest lgcc" style="--dc:${ligGlow(C.b)}"><div class="dvrow">${ligChestIc(C.b, 48)}<span class="sp"><b>Your weekly chest</b><span class="sm tn">Best division last week: ${divOf(C.b).n}</span></span><button type="button" class="btn gold sm2" data-a="dchest">Open</button></div></div>`; }
/* Kista på lerretet. St.V: i (divisjonen), y (fallet), open (lokket 0–1), rat (rister), glow (lyset i sprekken), beam (lyssøylen), rays, amb. */
function ligChestScene(St, g) {
  const V = St.V, W = St.W, H = St.H, C = V.C, B = V.B, t = St.t, col = ligGlow(V.i), mc = ligCol(V.i), dk = ligMix(mc, '#160d1c', 0.58), lt = ligMix(mc, '#ffffff', 0.32), op = V.open || 0;
  g.fillStyle = '#06050d'; g.fillRect(0, 0, W, H);
  { const r = Math.max(W, H) * 0.8, gr = g.createRadialGradient(C.x, C.y, 0, C.x, C.y, r); gr.addColorStop(0, ligA(col, 0.32 * (V.amb || 0))); gr.addColorStop(0.45, ligA(col, 0.1 * (V.amb || 0))); gr.addColorStop(1, ligA(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  if (V.rays > 0) { g.save(); g.translate(C.x, C.y); g.rotate(t * 0.0002 * (1 + (V.rat || 0) * 3)); g.globalCompositeOperation = 'lighter'; const n = 14, R = Math.max(W, H) * 0.7;
    for (let k = 0; k < n; k++) { const a = k / n * 6.283, w = k % 2 ? 0.07 : 0.115, gr = g.createLinearGradient(0, 0, Math.cos(a) * R, Math.sin(a) * R); gr.addColorStop(0, ligA(col, 0.32 * Math.min(1, V.rays))); gr.addColorStop(1, ligA(col, 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * R, Math.sin(a - w) * R); g.lineTo(Math.cos(a + w) * R, Math.sin(a + w) * R); g.closePath(); g.fill(); }
    g.restore(); g.globalCompositeOperation = 'source-over'; }
  g.save(); g.translate(C.x, C.y + (V.y || 0)); g.rotate((V.rat || 0) * Math.sin(t / 26) * 0.06 * (0.3 + (V.glow || 0)));
  /* Lyssøylen opp av kista. */
  if (V.beam > 0) { g.globalCompositeOperation = 'lighter'; const bg = g.createLinearGradient(0, 0, 0, -H * 0.8); bg.addColorStop(0, `rgba(255,244,200,${0.7 * V.beam})`); bg.addColorStop(1, 'rgba(255,244,200,0)'); g.fillStyle = bg; g.beginPath(); g.moveTo(-B * 0.42, 0); g.lineTo(-B * 0.9, -H * 0.8); g.lineTo(B * 0.9, -H * 0.8); g.lineTo(B * 0.42, 0); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over'; }
  /* Lokket bak (når det er oppe ser du innsiden), så kroppen, så lokket foran når det er igjen. */
  const lid = inner => { g.save(); g.translate(0, -op * B * 0.3); g.scale(1, 1 - 0.7 * op); const p = new Path2D(`M${-B * 0.5},0 Q${-B * 0.5},${-B * 0.34} 0,${-B * 0.34} Q${B * 0.5},${-B * 0.34} ${B * 0.5},0 Z`), gr = g.createLinearGradient(0, -B * 0.34, 0, 0); gr.addColorStop(0, inner ? '#2a1a12' : lt); gr.addColorStop(1, inner ? '#140b08' : dk); g.fillStyle = gr; g.fill(p); g.strokeStyle = '#f2c14a'; g.lineWidth = B * 0.03; g.lineJoin = 'round'; g.stroke(p);
    if (!inner) { g.fillStyle = 'rgba(242,193,74,.9)'; g.fillRect(-B * 0.07, -B * 0.335, B * 0.14, B * 0.335); g.fillStyle = '#fff3b8'; ligRR(g, -B * 0.11, -B * 0.13, B * 0.22, B * 0.17, B * 0.03); g.fill(); g.strokeStyle = '#8f5c14'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = ligSkin().gem(V.i); g.beginPath(); g.arc(0, -B * 0.045, B * 0.045, 0, 6.283); g.fill(); } g.restore(); };
  if (op > 0.5) lid(1);
  { const gr = g.createLinearGradient(0, 0, 0, B * 0.48); gr.addColorStop(0, ligMix(mc, '#160d1c', 0.4)); gr.addColorStop(1, ligMix(mc, '#0c0710', 0.72)); g.fillStyle = gr; ligRR(g, -B * 0.5, 0, B, B * 0.48, B * 0.05); g.fill(); g.strokeStyle = '#f2c14a'; g.lineWidth = B * 0.03; g.stroke();
    g.fillStyle = 'rgba(242,193,74,.9)'; g.fillRect(-B * 0.07, 0, B * 0.14, B * 0.48); for (const sx of [-0.42, 0.42]) for (const sy of [0.08, 0.4]) { g.fillStyle = '#fff3b8'; g.beginPath(); g.arc(B * sx, B * sy, B * 0.022, 0, 6.283); g.fill(); }
    ligBadgeCv(g, V.i, 0, B * 0.25, B * 0.36, {}); }
  if (op > 0) { g.globalCompositeOperation = 'lighter'; const rg = g.createRadialGradient(0, 0, 0, 0, 0, B * 0.5); rg.addColorStop(0, `rgba(255,250,224,${op})`); rg.addColorStop(0.6, `rgba(255,214,120,${0.7 * op})`); rg.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(0, 0, B * 0.47, B * 0.12 * op, 0, 0, 6.283); g.fill(); g.globalCompositeOperation = 'source-over'; }
  if (op <= 0.5) lid(0);
  if (V.glow > 0 && op < 0.5) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = V.glow; const r = B * 0.5; g.drawImage(ligGlowSpr('#ffe9a8'), -r, -r * 0.22, r * 2, r * 0.44); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  g.restore();
}
async function ligChest() {
  const c = divChest(); if (!c) return render(); save(); render();
  const line = `Weekly chest · ${c.n}: ${nb(c.coins)} coins, ${c.candy} Rare Candy${c.pk ? ' and ' + aN(PACKS[c.pk].n) : ''}.`;
  if (calm() || LIG.c || (typeof window !== 'undefined' && window.__ligOff)) return toast(line);
  const i = Math.max(1, Math.min(DIVN, c.b | 0 || 1)), col = ligGlow(i), St = ligStageOpen({ cls: 'promo chest', label: 'Weekly chest' }), V = St.V;
  Object.assign(V, { i, y: 0, open: 0, rat: 0, glow: 0, beam: 0, rays: 0, amb: 0.6 });
  ligStageUi(St, { k: 'Weekly chest' }); ligWaits(St); St.el.style.setProperty('--dc', col); St.scene = ligChestScene;
  St.lay = q => { const h = q.ui.querySelector('.lgs-hole'), r = h.getBoundingClientRect(), e = q.el.getBoundingClientRect(); q.V.B = Math.min(r.width * 0.5, r.height * 0.62, 190) * (0.86 + 0.012 * i); q.V.C = { x: r.left - e.left + r.width / 2, y: r.top - e.top + r.height * 0.56 }; }; St.lay(St);
  const C = V.C, B = V.B; V.y = -St.H * 0.7; St.name('Best division last week', c.n);
  await St.wait(250); await St.tween(V, 'y', 0, 400, ligEase.in);
  St.shake(0.4); St.snd(() => { ligSnd.gate(); buzz(40); }); St.emit('puff', C.x, C.y + B * 0.45, 8, { a0: -Math.PI / 2, spread: 2.6, v: 120, g: -20, dr: 1.5, life: 0.9, r: B * 0.2, c: '#cfc7e6', jx: B }); St.tween(V, 'rays', 0.45 + 0.035 * i, 700);
  const mid = St.q('#lgsmid'); mid.innerHTML = '<span class="lgs-hint on">Tap to open</span>';
  await St.tapOr(7000);
  /* Ladingen: kista rister og lyset presser seg ut av sprekken. Så smellet. */
  mid.innerHTML = ''; V.rat = 1; St.snd(() => ligSnd.charge()); await St.tween(V, 'glow', 1, 520, ligEase.in); V.rat = 0;
  St.freeze(80); St.shake(0.72); St.flash(0.85, 400); St.snd(() => { ligSnd.burst(i); buzz([30, 40, 120]); });
  St.tween(V, 'open', 1, 320, ligEase.back); St.tween(V, 'beam', 1, 280); St.tween(V, 'rays', 1, 500); St.tween(V, 'amb', 1, 400);
  St.emit('dot', C.x, C.y - B * 0.04, 26, { a0: -Math.PI / 2, spread: 1.1, v: 260, g: -40, dr: 0.9, life: 1.6, r: 2.2, c: '#fff6d8', c2: col, jx: B * 0.6 });
  St.emit('sp', C.x, C.y, 110, { a0: -Math.PI / 2, spread: 2.4, v: 700, g: 500, dr: 1.4, life: 1.1, r: 1.6, c: '#ffffff', c2: col });
  await St.wait(650); St.tween(V, 'beam', 0.45, 900);
  await ligPrize(St, `Weekly chest · ${c.n}`, { coins: c.coins, candy: c.candy, pk: c.pk });
  await St.gate(); ligStageClose();
}
/* ---------- RAIDKISTENE (rchSheet) ----------
   De ni kistene etter et raid (reglene: raidChests og rchPick i league.js) står nå i lys: stråler i karakterens farge bak hver lukket kiste (stille: ingenting
   rører seg før du velger), og et smell med gnister når du velger. Det sjeldne (Master Ball, ligapakken) får gull, flere gnister og en egen klang. Egen handling
   (ligrch), så den gamle rchp med lyden som ikke finnes (sfx.pkgold), aldri kalles herfra. */
function ligRchSheet(re) {
  const C = S.rch; if (!C) return; const l = rchLeft(), done = !l;
  const html = `<div class="shead"><div class="sp"><div class="pn">Raid chests${C.id ? ' · ' + esc(D(C.id)[0]) : ''}</div><div class="sm tn rch-n">${done ? 'All your picks are open' : `Pick ${l === 1 ? 'one more' : l}`}</div></div></div>
    ${rchGradeEl(C)}<div class="rch-g lgrc" style="--gc:${RCHC[C.g]}">${C.c.map((x, i) => { const op = C.o.includes(i), ms = done && !op; return `<button type="button" class="rch-c${op ? ' open' : ''}${ms ? ' miss' : ''}" data-a="ligrch" data-k="${i}" style="--d:${((i * 0.37) % 1).toFixed(2)}"${op || done ? ' disabled' : ''} aria-label="${op || ms ? rchTx(x) : 'A closed chest'}"><i class="lgrc-r"></i><span class="bx"><i class="kh"></i></span><span class="ld"></span><span class="in">${op || ms ? rchIc(x) + `<b class="tn">${rchTx(x)}</b>` : ''}</span></button>`; }).join('')}</div>
    <p class="sm">${tl('The grade decides how many you open: C one, B two, A three, S four. What is inside was set when you won.')}</p>
    <div class="acts">${done ? '<button type="button" class="btn gold" data-a="rchdone">Done</button>' : '<button type="button" class="btn nf" data-a="close">Later</button>'}</div>`;
  re ? reSheet(html) : openSheet(html);
}
actReg({ ligrch: el => { const i = +el.dataset.k, x = rchPick(i); if (!x) return; const big = x.k === 'master' || x.k === 'pack', inn = el.querySelector('.in');
    if (inn) inn.innerHTML = rchIc(x) + `<b class="tn">${rchTx(x)}</b>`; el.classList.add('open'); if (big) el.classList.add('big'); el.disabled = true; el.setAttribute('aria-label', rchTx(x));
    ligBurst(el, big ? 24 : 12, big ? '#ffe9a8' : RCHC[S.rch.g], { d: big ? 76 : 46 });
    if (big) { ligSnd.lid(); ligSnd.name(10); buzz([20, 40, 90]); } else { ligSnd.lid(); buzz(20); }
    const l = rchLeft(), h = document.querySelector('#sheet .rch-n'); if (h) h.textContent = l ? `Pick ${l === 1 ? 'one more' : l}` : 'All your picks are open';
    if (!l) setTimeout(() => { if (document.querySelector('#sheet .rch-g')) rchSheet(1); }, big ? 1500 : 900); } }, { own: ['ligrch'] });
/* ---------- Simulert runde ----------
   «Simulate» gir stjerneutfallet simuleringen fikk (simAccept kopierer det). Endte det i et opprykk eller et nedrykk, får det den samme seremonien, uten
   premien (simuleringen gir ingen: bare en del av myntene). */
function ligSimDiff(d0, s0, b0) {
  const d1 = divN(); if (d1 === d0 || LIG.c || calm() || (typeof window !== 'undefined' && window.__ligOff)) return;
  ligShow({ mode: 'league', sim: 1, div: d1 > d0 ? { dv0: d0, ds0: s0, dv: d1, ds: S.lad.ds | 0, dsh: 1, up: 1, won: 1, first: d1 > b0 ? 1 : 0, cap: lvCap(), sim: 1 } : { dv0: d0, ds0: 0, dv: d1, ds: S.lad.ds | 0, down: 1, sim: 1 } });
}

/* ---------- Norsk (LNO) ----------
   Forklaringene i liga.js på norsk (S.lang = 'no'). Navn, knapper og titler står på engelsk, som ellers i appen. Finnes en tekst fra før, står den. */
const LIGNO = { "Tonight's prize": 'Kveldens premie', "a champion's ace": 'esset til en mester', 'A legendary raid': 'Et legendarisk raid', 'A shiny legendary raid': 'Et legendarisk shiny-raid',
  'A won lap is a star. Two laps in a row give two. A shield takes your first loss at zero.': 'En vunnet runde er en stjerne. To runder på rad gir to. Et skjold tar det første tapet på null.',
  'Above the ladder': 'Over stigen', 'All four beaten': 'Alle fire slått', 'And more': 'Og mer', 'At the top': 'På toppen', 'Back up': 'Oppe igjen', 'Battle Frontier coins': 'Mynter i Battle Frontier',
  'Defend a title in {d}, and they open.': 'Forsvar en tittel i {d}, så åpner de.', 'Defend your title again to face them': 'Forsvar tittelen igjen for å møte dem', 'Every step up pays more, every night.': 'Hvert trinn opp betaler mer, hver kveld.',
  'Every trainer starts here.': 'Alle trenere starter her.', 'Floor': 'Gulv', 'Four battles in a row': 'Fire kamper på rad', 'Four in a row': 'Fire på rad', 'Holds': 'Holder', 'In the pack now and then': 'I pakken av og til',
  'Legendary raids': 'Legendariske raid', 'Level cap': 'Nivåtak', 'Next lap is a promotion round.': 'Neste runde er en opprykksrunde.', 'No shield now: a lost lap at zero stars takes you down.': 'Ikke noe skjold nå: en tapt runde på null stjerner sender deg ned.',
  'Opponents': 'Motstandere', 'Promotion prize': 'Opprykkspremie', 'The Final Four are waiting: four battles in a row on your next League day.': 'De fire venter: fire kamper på rad på din neste ligadag.',
  'The first time you get here': 'Første gang du kommer hit', 'The title': 'Tittelen', 'The way back': 'Veien tilbake', 'They are waiting for you now.': 'De venter på deg nå.',
  'They are waiting: four battles in a row on your next League day.': 'De venter: fire kamper på rad på din neste ligadag.', 'This is your floor: you cannot fall below it.': 'Dette er gulvet ditt: du kan ikke falle under det.',
  'To move up': 'For å rykke opp', 'Two more stars take you back up.': 'To stjerner til, så er du oppe igjen.', 'Waiting in your box': 'Venter i boksen din', 'Weekly chest': 'Ukeskiste', "This week's chest": 'Ukas kiste', 'Win one lap, and you are back up.': 'Vinn én runde, så er du oppe igjen.',
  'Your division': 'Din divisjon', 'Zero stars and no shield: the next lost lap takes you down.': 'Null stjerner og ikke noe skjold: neste tapte runde sender deg ned.', 'defend your title': 'forsvar tittelen', 'every night': 'hver kveld',
  'fully trained': 'fullt trent', 'more powerful from here': 'mektigere herfra', 'no rest': 'ingen hvile', 'one attempt': 'ett forsøk', 'stays as it is': 'står som den er', 'stays': 'står', 'the hardest in the League': 'de hardeste i ligaen',
  'three stars': 'tre stjerner', 'to': 'til', 'two stars to {d}': 'to stjerner til {d}', 'win one lap': 'vinn én runde', 'with a new shield': 'med et nytt skjold', 'you never drop below {d}': 'du faller aldri under {d}', 'your prize': 'premien din', '{d} holds from here': '{d} holder herfra' };
if (typeof LNO !== 'undefined') for (const k in LIGNO) if (LNO[k] == null) LNO[k] = LIGNO[k];

/* ---------- Krokene ----------
   Fila lastes etter bui.js: funksjonene der byttes ut her (function-navn er vanlige globale navn), og const-navnene (divBadge, divStars, divShield) spør
   liga.js selv (tre linjer i bui.js). Ingenting her kjører før noe tegnes. */
function ligHook() {
  if (LIG.on) return; LIG.on = 1; ligCss();
  LIG.o = { divRow, divLadder, divResEl, overview, fameSong, rchSheet, simok: BA.simok };
  rchSheet = function (re) { try { return ligRchSheet(re); } catch (e) { return LIG.o.rchSheet.apply(this, arguments); } };
  BA.simok = function () { const d0 = divN(), s0 = S.lad.ds | 0, b0 = divBest(), r = LIG.o.simok.apply(this, arguments); try { ligSimDiff(d0, s0, b0); } catch (e) {} return r; };
  divRow = function () { try { return ligRow(); } catch (e) { return LIG.o.divRow.apply(this, arguments); } };
  divLadder = function () { try { return ligLadder(); } catch (e) { ligClose(1); return LIG.o.divLadder.apply(this, arguments); } };
  divResEl = function (res) { try { return ligResEl(res); } catch (e) { return LIG.o.divResEl.apply(this, arguments); } };
  /* Resultatskjermen: første gang den tegnes etter et rundeutfall i ligaen, tar scenen over (de store) eller kortet spiller forandringen (de små).
     Lyden til en ny rekord holdes igjen mens scenen dekker skjermen; den kommer når resultatskjermen spilles inn på nytt etterpå. */
  overview = function () {
    const res = BT.res, first = !!res && !res.shown && res.mode === 'league' && !!res.div && !res._lig, big = first && ligBig(res) && !calm();
    if (big) { const rk = sfx.rank; sfx.rank = () => {}; setTimeout(() => { sfx.rank = rk; }, 780); }
    const r = LIG.o.overview.apply(this, arguments);
    if (first) { res._lig = 1; try { if (big) ligShow(res); else { if (ligBig(res)) res.div._a = 1; ligResAnim(res); } } catch (e) {} }
    return r;
  };
  /* Seierslåta venter på navnet når en seremoni kommer (ligForge slipper den løs; ligShow gjør det uansett til slutt). */
  fameSong = function (res) { if (ligBig(res) && !calm() && !res._lig) { LIG.fame = () => LIG.o.fameSong(res); return; } return LIG.o.fameSong.apply(this, arguments); };
}
if (typeof document !== 'undefined' && typeof divRow === 'function') ligHook();
