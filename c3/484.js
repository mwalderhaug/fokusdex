'use strict';
/* Fokusdex – Palkia i 3D (steg 4.8, Fable 8.12; runde 2 «Brettet», bevegelsen i runde 3–5 av Opus 8.12, og runde 6 av Fable 8.12: bølgen gjennom kroppen, bretten i skipet og riften som revner). Hentes av G3C.load(484), etter c3/sp.js (Spear Pillar, delt med Dialga: G3C.DEPS).
   'c3:484'  introen «Brettet», på introlåta (Lake Caverns) fra 66,0 (filmens tid = låtas − 66): det rolige partiet Dialga lot stå. Natt og tett, loddrett regn.
             ROMMET ER ET STOFF, OG HAN TAR I DET MED HENDENE. Himmelen over trappa er en dør: en sprekk av lys som står på gløtt og gir etter for hvert slag i låta.
             Klørne kommer gjennom (6,74 og 7,74), øyet ser oss gjennom sprekken (10,74: «Palkia has noticed you.»), og når bandet kommer inn (14,76), river han
             døra opp og går ut i vårt rom. Han går ned trappa (16,76), stamper foten i vannet (18,76) og vasser mot oss (20,76 · 22,76): gulvet duver under
             hvert steg som en flytebru, rad for rad. Han strekker fram venstre hånd, griper rommet og vrir skipet som en klut (26,76); regnet og vannet følger
             rommet de hører til. Han slipper, løfter høyre arm og holder den i låtas eget hull, og Spacial Rend (30,76) kutter stedet i to: alt over kuttet glir
             langs det, og riften blir stående åpen i himmelen. Navnet på 38,76.
   'c3:484a' arenaen i kampen: det kuttede stedet, sett fra skipet.
   De gamle utgavene ligger bak nøklene i G3D.alt[484]: 'v1' «Avstanden» (c3/484v1.js), 'r2' runde 2 med Fables bevegelse (c3/484r2.js; 'stiv' gjør det samme) 'r3' runde 3
   (c3/484r3.js), 'r4' runde 4 (c3/484r4.js) og 'r5' runde 5 (c3/484r5.js); filene hentes bare da.
   1 enhet = 1 m. Alteret er y = 0, skipet y = −3, vannet står i y = WY. Han ser mot +z (skipet). HOLDNINGEN: modellens hvilestilling har beina rett ut til sidene,
   føttene 40° opp og armene rett fram. Her står han som på det offisielle bildet (runde 3): lent fram med bøyde knær, sålene flate (målt på modellen), armene foran med klørne åpne og halen bak.
   ROMMET: skipet er delt i 13 rader (10 m dype, 40 m brede) som kan rulle om skipets akse, stampe og løftes; steinen, vannet og regnet over en rad følger raden.
   Kuttet er et plan: alt på den ene siden tegnes en gang til, flyttet og dreid. Døra er to trekantede klaffer i en vegg som er malt som himmelen bak.
   Det som er bygget og det som er åpent: work/raids3d/palkia/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, SP = X.sp, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K, CO = K.GLSL.COMMON;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, sm3 = k => { k = c01(k); return k * k * (3 - 2 * k); }, bn = s => String(s || '').replace(/_\d+$/, ''), stp = (t, a, b) => t >= a && (b == null || t < b) ? 1 : 0;
  const fl = (t, t0, d, k) => t < t0 ? 0 : k * Math.exp(-(t - t0) / d), lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), bez = (a, c, b, u) => a.map((v, i) => (1 - u) * (1 - u) * v + 2 * u * (1 - u) * c[i] + u * u * b[i]);

  /* ---------- Tidene (filmens klokke = låtas − AT) ---------- */
  /* LEAD: bildet ligger 20 ms foran slaget i låta, så treffet står på bildet der lyden starter (30 bilder i sekundet), aldri etter. Slagene er målt i låta:
     det rolige partiet har ett slag i sekundet på 66,74 + n, bandet kommer inn på 80,76, og de tunge slagene ligger på 80,76 + 4n. */
  const LEAD = 0.02, AT = 66, Q = { T0: 0.74, S2: 5.74, RH: 6.74, LH: 7.74, H1: 8.74, S3: 9.74, EYE: 10.74, S4: 12.74, BACK: 13.74, GO: 14.76, ST2: 16.76, W1: 18.76, W2: 20.76, W3: 22.76, TW: 26.76, REND: 30.76, S9: 34.76, NAME: 38.76 };
  for (const k in Q) Q[k] -= LEAD; Q.LEN = Q.NAME + 1.6; Q.S5 = Q.W1 - 0.5; Q.S6 = Q.W2 - 0.55; Q.S6B = Q.W3 + 0.25; Q.S7 = 24.9; Q.S8 = 28.6; Q.REL = 28.3; Q.CLS = 20.9; Q.DET = Q.REND + 0.5;
  const WY = SP.NAVE + 0.3, PINK = '#ff5cc6', PEARL = '#ff7fd2', ZD = 6.5, DW = 8.5, DH = 21, NR = 13, TF = 1.1, TH = 2.6;   /* TF, TH (runde 7): klaffenes og karmens tykkelse */

  /* en jevn kurve gjennom nøkler [[t, v, (stigning)], …]: kubisk, uten knekk; stigningen kan låses (0 = et hold) */
  const spl = Ks => { const n = Ks.length, m = Ks.map((k, i) => k[2] != null ? k[2] : i === 0 || i === n - 1 ? 0 : (Ks[i + 1][1] - Ks[i - 1][1]) / (Ks[i + 1][0] - Ks[i - 1][0]));
    return t => { if (t <= Ks[0][0]) return Ks[0][1]; if (t >= Ks[n - 1][0]) return Ks[n - 1][1]; let i = 0; while (t > Ks[i + 1][0]) i++; const h = Ks[i + 1][0] - Ks[i][0], u = (t - Ks[i][0]) / h, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * Ks[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * Ks[i + 1][1] + (u3 - u2) * h * m[i + 1]; }; };

  /* ---------- Riggen (som Dialgas): alle navngitte noder under figuren, dreid om akser i FIGURENS ramme i hvile (X venstre, Y opp, Z fram). ---------- */
  const mkRig = (T, f) => { f.late = null; f.clear(); f.apply(); f.root.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(f.root.matrixWorld).invert(), M = new T.Matrix4(), N = {}, order = [], ID = new T.Quaternion(), tq = new T.Quaternion(), tv = new T.Vector3(), V3 = () => new T.Vector3();
    const wq = o => { const p = V3(), q = new T.Quaternion(), s = V3(); M.multiplyMatrices(inv, o.matrixWorld).decompose(p, q, s); return [p, q, s.x]; };
    f.root.traverse(o => { const n = bn(o.name); if (!n || o.isMesh || o === f.root || N[n]) return; let pa = o.parent; while (pa && pa !== f.root && !N[bn(pa.name)]) pa = pa.parent;
      const w = wq(o), pw = wq(o.parent); N[n] = { o, n, par: pa && pa !== f.root ? N[bn(pa.name)] : null, p: w[0], PR: pw[1], PRi: pw[1].clone().invert(), ps: pw[2], L: o.quaternion.clone(), lp: o.position.clone(), d: new T.Quaternion(), D: new T.Quaternion(), P: w[0].clone(), off: null }; order.push(N[n]); });
    const G = { N, order,
      reset() { for (const q of order) { q.d.identity(); q.off = null; } return G; },
      rot(n, ax, ang) { const q = N[n]; if (q && ang) q.d.multiply(tq.setFromAxisAngle(ax, ang)); return G; },
      move(n, x, y, z) { const q = N[n]; if (q) q.off = (q.off || V3()).add(tv.set(x, y, z)); return G; },
      solve() { for (const q of order) { const pa = q.par; if (pa) { q.D.copy(pa.D).multiply(q.d); q.P.copy(q.p).sub(pa.p).applyQuaternion(pa.D).add(pa.P); } else { q.D.copy(q.d); q.P.copy(q.p); } if (q.off) q.P.add(tv.copy(q.off).applyQuaternion(pa ? pa.D : ID)); } return G; },
      write() { for (const q of order) { q.o.quaternion.copy(q.PRi).multiply(q.d).multiply(q.PR).multiply(q.L); if (q.off) q.o.position.copy(tv.copy(q.off).applyQuaternion(q.PRi).multiplyScalar(1 / q.ps)).add(q.lp); else q.o.position.copy(q.lp); } },
      /* IK i to ledd: up → lo → end skal nå tgt (figurens ramme). pole = retningen kneet eller albuen peker. fri = 0: enden (foten) holdes som i hvile (dreid med er);
         fri = 1: enden følger leddet over (hånda), dreid med er om sin egen akse. */
      ik(up, lo, end, tgt, pole, fri, er) { const U = N[up], L = N[lo], E = N[end], Dp = U.par ? U.par.D : ID, a = U.P, u0 = V3().subVectors(L.p, U.p), l0 = V3().subVectors(E.p, L.p), Lu = u0.length(), Ll = l0.length();
        const v = V3().subVectors(tgt, a); U.ext = v.length() / (Lu + Ll); const dist = min(max(v.length(), abs(Lu - Ll) + 1e-3), Lu + Ll - 1e-3), dir = v.normalize(), x = (Lu * Lu - Ll * Ll + dist * dist) / (2 * dist), y = Math.sqrt(max(Lu * Lu - x * x, 0));
        const pp = V3().copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize(), e = V3().copy(dir).multiplyScalar(x).addScaledVector(pp, y);
        const Du = new T.Quaternion().setFromUnitVectors(V3().copy(u0).normalize().applyQuaternion(Dp), V3().copy(e).normalize()).multiply(Dp);
        const Dl = new T.Quaternion().setFromUnitVectors(V3().copy(l0).normalize().applyQuaternion(Du), V3().copy(dir).multiplyScalar(dist).sub(e).normalize()).multiply(Du);
        U.d.copy(Dp).invert().multiply(Du); L.d.copy(Du).invert().multiply(Dl); if (fri) E.d.identity(); else E.d.copy(Dl).invert(); if (er) E.d.multiply(er); return G; },
      at(n, p, out) { const q = N[n]; return (out || V3()).copy(p).sub(q.p).applyQuaternion(q.D).add(q.P); } };
    f.late = () => G.write(); return G; };

  /* ---------- ROMMET i skyggerne. Alt regnes først i det FLATE stedet (slik det ligger i ro), og flyttes så med raden det hører til (rull om skipets akse,
     stamp om radens midtlinje, løft), og til slutt med kuttet (alt på B-siden av planet flyttes og dreies som ett stivt flak). Mønstrene i steinen og vannet
     følger det flate stedet, så de sitter fast i biten; lyset og disen følger der biten er nå. ---------- */
  const SPC = `
#define NR 13
uniform vec4 uRow[NR]; uniform float uRowG[NR]; uniform vec4 uCutP, uCutT, uLayQ[3]; uniform vec3 uCutO, uCutM, uCutE, uLayA, uLayG, uLayC[3]; uniform float uDoor;
vec3 qrot(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
float rowOf(vec3 p){ float i = floor((p.z - 25.) / 10.); return (abs(p.x) < 20. && i >= 0. && i < 13.) ? i : -1.; }
vec3 rowR(vec3 q, vec4 r){ float c = cos(r.y), s = sin(r.y); q = vec3(q.x, q.y * c - q.z * s, q.y * s + q.z * c); c = cos(r.x); s = sin(r.x); return vec3(q.x * c - q.y * s, q.x * s + q.y * c, q.z); }
vec3 rowX(vec3 p, float row){ if (row < -.5) return p; vec4 r = uRow[int(row + .5)]; vec3 o = vec3(0., -3., 30. + 10. * row); return rowR(p - o, r) + o + vec3(0., r.z, 0.); }
vec3 rowN(vec3 n, float row){ if (row < -.5) return n; return rowR(n, uRow[int(row + .5)]); }
float cutS(vec3 p){ return dot(uCutP.xyz, p) + uCutP.w; }
float cutA(vec3 p){ return atan(cutS(p), dot(p - uCutO, uCutM)); }
float layOf(vec3 p){ if (uCutT.w < .5 || cutS(p) <= 0.) return -1.; float a = cutA(p); return a < uLayA.x ? 0. : a < uLayA.y ? 1. : 2.; }
vec3 layX(vec3 p, float l){ return qrot(uLayQ[int(l + .5)], p - uCutO) + uCutO + uCutT.xyz; }
float cutG(vec3 p, float w){ vec3 v = p - uCutO; float cs = cutS(p), f = dot(v, uCutM), a = atan(cs, f), r = length(vec2(cs, f)); return uCutT.w * smoothstep(1.5, 7., r) * dot(uLayG, exp(-abs(vec3(a, a - uLayA.x, a - uLayA.y)) * r / w)); }
`;
  /* mellomrommet (rommet ved siden av vårt): mørkt fiolett med folder og årer av lys, uendelig langt borte (bare retningen teller). Trenger COMMON. */
  const BTW = `
vec3 between(vec3 d, float t){ vec2 g = d.xy / (abs(d.z) + .7) + vec2(0., .2 * d.z); float n = fbm(g * 2.2 + vec2(t * .016, -t * .012)), n2 = fbm(g * 6.5 - t * .03 + 5.), f = .5 + .5 * sin(dot(g, vec2(3.1, 1.7)) + 5. * n);
  vec3 c = mix(vec3(.03, .0, .065), vec3(.3, .035, .27), smoothstep(.35, .82, n) * (.55 + .45 * f)); c += vec3(1., .5, .86) * pow(smoothstep(.56, .9, n2), 3.) * .45; return c; }
`;
  /* runde 6 (Nightreign, Heolstor: «hver rift viser himmelen fra en annen nattherres arena»): tre steder bak riftene. 0 = hans eget rom: et stjernedyp med en galakse,
     1 = en kald himmel med en blek måne, 2 = en glødende skumring. Mørke, mettede farger uten hvitt (FABLE prinsipp 8). */
  /* ---------- RUNDE 7 (Fable max 11.12, etter gjennomgangen 10.12: «flate former med neonkant»): ROMMET HAR DYBDE. Alt han åpner, er et vindu inn i et sted med lag som
     glir i ulik fart. HANS EGET ROM er det samme stedet tre ganger: inni perlene, bak døra og bak den brede riften (realm): et stjernedyp med en galakse på skrå, slør av
     lysende støv og drivende rester av steder han har tatt (mørke søylestykker med lys på kanten mot kjernen). Mørkt og mettet, uten hvite flater (FABLE prinsipp 1 og 8).
     d = retningen vi ser, par = hvor kameraet står i forhold til åpningen (lagene nærmest flytter seg mest). Trenger COMMON. ---------- */
  const dirAE = (az, el) => [sin(az * RAD) * cos(el * RAD), sin(el * RAD), -cos(az * RAD) * cos(el * RAD)], nrm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return v.map(x => x / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const RGZ = dirAE(13, 23), RGXv = nrm(crs(RGZ, [0, 1, 0])), RGYv = crs(RGXv, RGZ), v3s = v => 'vec3(' + v.map(x => x.toFixed(5)).join(', ') + ')';   /* galaksens kjerne står oppe til høyre bak ham, sett fra skipet */
  /* NØKLENE for runde 7 (G3D.alt[484]): hver større del kan vises slik den var i runde 6. 'grift' riftene, 'gdor' døra, 'gperle' perlene og øynene, 'gskaar' skårene og gnistene,
     'gbrett' bretten, 'ghale' halen og brølet. 'r6' spiller hele runde 6 (c3/484r6.js). */
  const OLDK = k => new RegExp('(^|[^a-z0-9])' + k + '([^a-z0-9]|$)').test(String((G3D.alt && G3D.alt[484]) || ''));
  const RLM = `
float zig(float x){ float i = floor(x), f = fract(x); return mix(hs(i * 12.9898 + 1.3), hs(i * 12.9898 + 14.2898), f); }
mat2 r2(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float strs(vec2 g, float sc){ vec2 c = floor(g * sc), f = fract(g * sc) - .5; float h = fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); vec2 o = vec2(fract(h * 17.3), fract(h * 41.7)) - .5; return step(.8, h) * smoothstep(.1, .0, length(f - o * .7)) * (.4 + .6 * fract(h * 91.)); }
/* drivende rester av steder han har tatt (Heolstor: «hver rift viser et annet sted»): ruter der noen har en bit som dreier langsomt. De fleste er søylestykker (mørke,
   med riller og lys på kanten mot kjernen); noen er biter av andre steder: et kaldt hav under nordlys og en blek måne, eller en glødende skumring over sanddyner.
   Gir fargen i rgb og dekningen i a. lt = retningen mot kjernen. */
vec4 drv(vec2 u, float t, vec2 lt, float dim){ vec2 i = floor(u), f = fract(u) - .5; float h = h21(i + 3.1); if (h > .34) return vec4(0.);
  vec2 hh = h22(i + 7.7); float kd = fract(h * 97.); mat2 R = r2(h * 40. + t * (hh.x - .5) * .3); vec2 p = R * (f - (hh - .5) * .5); p.x += (hh.x - .5) * 1.1 * p.y;
  vec2 b = kd < .64 ? vec2(.08 + .2 * hh.y, .028 + .05 * hh.x) : vec2(.13 + .09 * hh.y, .1 + .06 * hh.x), q = abs(p) - b;
  float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .012; if (d > .012) return vec4(0.);
  vec2 n = (q.x > q.y ? vec2(sign(p.x), 0.) : vec2(0., sign(p.y))) * R, w = p / b; float rim = smoothstep(-.022, .0, d) * max(dot(n, lt), 0.), el = w.y + .15; vec3 c;
  if (kd < .64) c = vec3(.03, .011, .05) * dim * (.6 + .4 * step(.32, abs(fract(w.y * 1.7 + .5) - .5) * 2.)) + vec3(.9, .42, .78) * rim * .35;
  else if (kd < .83) { float m = length(w - vec2(.35, .42));
    c = el > 0. ? mix(vec3(.02, .1, .12), vec3(.0, .012, .03), el / 1.15) + vec3(.1, .6, .5) * smoothstep(.2, .7, vn(vec2(w.x * 3. + t * .2, 7. * h))) * exp(-el * 2.6) * .7 + vec3(.6, .8, .85) * smoothstep(.17, .11, m) * .7
      : vec3(.0, .018, .028) + vec3(.3, .7, .7) * step(.62, vn(vec2(w.x * 9., w.y * 30. - t))) * exp(-abs(w.x - .35) * 6.) * .6;
    c = c * (.5 + .5 * dim) + vec3(.5, .9, .85) * rim * .25; }
  else { float sd = length(w - vec2(-.3, -.12));
    c = el > 0. ? mix(vec3(.4, .1, .015), vec3(.03, .005, .003), el / 1.15) * (1. - .6 * smoothstep(.45, .7, vn(vec2(w.x * 2. - t * .05, w.y * 9.)))) + vec3(.9, .3, .07) * smoothstep(.24, .18, sd) * .8
      : vec3(.03, .007, .003) + vec3(.5, .13, .03) * smoothstep(.07, .0, abs(el + .12 * (1. + sin(w.x * 5. + h * 9.)) + .05)) * .6;
    c = c * (.5 + .5 * dim) + vec3(1., .6, .3) * rim * .25; }
  return vec4(c, smoothstep(.012, -.004, d)); }
const vec3 RGX = ${v3s(RGXv)}, RGY = ${v3s(RGYv)}, RGZ = ${v3s(RGZ)};
vec3 realm(vec3 d, float t, vec2 par){ float dz = dot(d, RGZ); vec2 g = vec2(dot(d, RGX), dot(d, RGY)) / (.55 + max(dz, -.35)), gp = g + par * .004;
  float n = fbm(gp * 3.1 + vec2(t * .011, -t * .008)), n2 = fbm(gp * 7.3 - vec2(t * .02, 0.) + 5.);
  vec3 c = mix(vec3(.012, .002, .034), vec3(.12, .017, .16), smoothstep(.42, .86, n) * (.55 + .45 * n2)); c = mix(c, vec3(.018, .028, .1), smoothstep(.5, .8, n2) * .55);
  vec2 q = r2(.5) * gp * vec2(1., 2.25); float r = length(q) + 1e-4, an = atan(q.y, q.x), arm = .5 + .5 * cos(2. * an - 7.5 * log(r + .03) - t * .04), dsk = exp(-r * 5.5), lane = smoothstep(.45, .75, fbm(q * 11. + 2.));
  c += vec3(.5, .15, .47) * dsk * (.12 + .95 * arm * arm) * (1. - .75 * lane) * .62;
  c += vec3(1., .72, .92) * (exp(-r * 70.) * .6 + exp(-r * 16.) * .1);
  c += vec3(1., .84, .96) * (strs(gp, 34.) + .7 * strs(gp * 1.37 + 3.3, 52.)) * (1. - .5 * lane * dsk);
  vec2 gm = g + par * .01 + vec2(t * .006, t * .002); c += vec3(.5, .13, .5) * pow(smoothstep(.5, .9, fbm(gm * 4.4 + 9.)), 2.) * .3;
  vec2 lt = normalize(-g + vec2(1e-4, 0.));
  vec4 a1 = drv(g * 8.5 + par * .05 + vec2(t * .034, t * .012) + 4., t, lt, 1.); c = mix(c, a1.rgb, a1.a);
  vec4 a2 = drv(g * 4.6 + par * .11 + vec2(-t * .06, t * .021) + 11., t, lt, .55); c = mix(c, a2.rgb, a2.a);
  return c; }
/* det samme rommet, billig (speilingen i vannet og skårene): uten restene og med ett lag stjerner */
vec3 realmLo(vec3 d, float t){ float dz = dot(d, RGZ); vec2 g = vec2(dot(d, RGX), dot(d, RGY)) / (.55 + max(dz, -.35));
  vec3 c = mix(vec3(.012, .002, .034), vec3(.15, .02, .19), smoothstep(.4, .8, vn(g * 5.3 + vec2(t * .011, -t * .008)) * .65 + vn(g * 12.1 + 3.) * .35));
  vec2 q = r2(.5) * g * vec2(1., 2.25); float r = length(q) + 1e-4, arm = .5 + .5 * cos(2. * atan(q.y, q.x) - 7.5 * log(r + .03) - t * .04), dsk = exp(-r * 5.5);
  c += vec3(.5, .15, .47) * dsk * (.12 + .95 * arm * arm) * .62 + vec3(1., .72, .92) * (exp(-r * 70.) * .6 + exp(-r * 16.) * .1) + vec3(1., .84, .96) * strs(g, 34.); return c; }
`;
  /* RIFTENE (runde 7). Før var de tre kiler om samme akse: parallelle bånd, like rette og like brede. Nå: (s, a) = vinkelen langs og på tvers av kuttet, sett fra der
     kameraet sto (C8). HOVEDRIFTEN er kuttet selv: knivskarp ved kloa (s = 0), og flerret, takket og bredere utover; den åpner seg oppover (B-siden) til hans dyp er
     himmelen. Ved lagenes grenser går to sprekker (der flakene glir fra hverandre), og fra underkanten greiner tynne sprekker seg ned i natta (Y-er).
     uRift = (åpningen i radianer, lysstyrken, kantlyset, sprekkene 0–1), uRf2 = (–, –, flakene, lynet). */
  const RFT = `
uniform vec4 uRift, uRf2; uniform float uOldR;
vec2 saOf(vec3 d){ float f = dot(d, uCutM); return vec2(atan(dot(d, uCutE), f), atan(dot(d, uCutP.xyz), f)); }
float rgh(float s){ return .2 + .8 * smoothstep(.04, .45, abs(s)); }
vec2 eMain(vec2 sa, float t){ float s = sa.x, rg = rgh(s), k = clamp(uRift.x / .06, 0., 1.);
  float lo = -k * (.004 + rg * (.03 * zig(s * 8. + 1.7) + .012 * zig(s * 27. + 5.1 + .03 * t) + .004 * zig(s * 90. + 2.)));
  float hi = uRift.x * (.4 + .6 * smoothstep(-.75, .5, s)) * (.7 + .6 * zig(s * 4.3 + 9.)) + k * rg * (.014 * zig(s * 21. + 2.3 - .03 * t) + .005 * zig(s * 77. + 4.));
  float a = sa.y - lo, b = hi - sa.y; return vec2(min(a, b), step(b, a)); }
float eCrk(vec2 sa, float t){ float s = sa.x, rg = rgh(s), e = -1.; if (uRift.w <= 0.) return e;
  for (int i = 0; i < 2; i++) { float fi = float(i), c = (i == 0 ? uLayA.x : uLayA.y) + .014 * (zig(s * 12. + 3. + 7. * fi) - .5) * rg, w = uRift.w * (.0025 + .017 * zig(s * 5.3 + 11. * fi + .02 * t) * (.25 + .75 * smoothstep(-.7, .35, s))); e = max(e, w - abs(sa.y - c)); }
  for (int i = 0; i < 4; i++) { float fi = float(i), s0 = -.44 + .29 * fi + .06 * hs(fi * 3.1 + 1.), L = (.06 + .1 * hs(fi * 5.7 + 2.)) * uRift.w, y = -sa.y; if (y < 0. || y > L) continue;
    float x = s - s0 - (hs(fi * 9.3 + 3.) - .5) * 1.5 * y - .025 * (zig(y * 55. + fi * 7.) - .5) * smoothstep(0., .02, y); e = max(e, .005 * (1. - y / L) - abs(x)); }
  return e; }
`;
  /* himmelens del: stedene bak, flakene som løsner, kantens tykkelse, lyset i leppa og lynet langs kanten. uGlC = artens lys. */
  const RFS = `
vec3 riftSky(vec3 col, vec3 d, float t, vec2 par){ if (dot(d, uCutM) < .05) return col;
  vec2 sa = saOf(d), em = eMain(sa, t); float ec = eCrk(sa, t), e = max(em.x, ec), s = sa.x;
  if (e <= 0.) return col + uGlC * exp(e / .012) * (.06 + .07 * uRift.z) * step(.001, uRift.x);   /* skyene nær kanten tar lyset */
  vec3 c = realm(d, t, par) * uRift.y;
  if (uRf2.z > 0. && em.x > 0. && em.x < .1) { vec3 v = voro(vec2(s * 11., em.x * 30. - t * .22)); float thr = mix(.06, .85, em.x / .1) + .6 * (1. - uRf2.z), b = v.y - v.x;   /* flak av himmelen løsner fra kanten og driver innover mens de krymper */
    if (v.z > .42 && b > thr) c = mix(col * .8, uGlC * (.5 + .5 * v.z), (1. - smoothstep(thr, thr + .045, b)) * .55); }
  float th = .011 * clamp(uRift.x / .06, 0., 1.); if (em.y > .5 && em.x < th && em.x >= ec) { float u = em.x / th; c = vec3(.035, .014, .06) * (.55 + .45 * step(.5, fract(u * 2.6 + 3. * zig(s * 37.)))) + uGlC * .22 * u * u; }   /* den øvre kantens tykkelse: himmelen er et skall, og vi ser bruddflaten nedenfra */
  c += vec3(1., .72, .93) * smoothstep(.0024, .0, e) * (.06 + .94 * pow(zig(s * 3.7 + t * .06), 3.)) * (.4 + .45 * uRift.z) + uGlC * exp(-e / .014) * .08 * uRift.z;   /* lyset i leppa: ingen jevn strek */
  if (uRf2.w > 0.) { float ph = t * 2.4, fr = floor(ph), xf = smoothstep(.82, 1., fract(ph));   /* lynet langs kanten: tynne, knekte kanaler. Formen skifter 2,4 ganger i sekundet med en overgang over to bilder, og livet er energi som kryper langs kanalen (kontrollen 11.12) */
    for (int j = 0; j < 2; j++) { float f2 = fr + float(j), on = step(.62, hs(floor(s * 7. + f2 * .37) * 7.3 + f2 * 1.7)), y = .005 + (zig(s * 64. + f2 * 13.) - .5) * .008 + (zig(s * 19. + f2 * 5.) - .5) * .012;
      c += vec3(1., .7, .92) * on * smoothstep(.0019, .0005, abs(e - y)) * uRf2.w * .7 * (j == 0 ? 1. - xf : xf) * (.4 + .6 * pow(.5 + .5 * sin(s * 80. - t * 11.), 2.)); } }
  return c; }
`;
  const PLC = `
vec3 place(vec3 d, float t, float k){ vec2 g = d.xy / (abs(d.z) + .7) + vec2(0., .2 * d.z); float n = fbm(g * 2.2 + vec2(t * .016, -t * .012) + 7. * k);
  if (k < .5) { vec2 q = (g - vec2(.05, .36)) * vec2(1., 2.3); float r = length(q), sp = .5 + .5 * sin(atan(q.y, q.x) * 2. + 11. * r - t * .06);
    vec3 c = mix(vec3(.008, .0, .026), vec3(.13, .015, .16), smoothstep(.45, .9, n)); c += vec3(1., .8, .95) * (strs(g, 30.) + .8 * strs(g + 3.3, 61.)); c += vec3(1., .62, .9) * exp(-r * 9.) * .8 + vec3(.6, .14, .5) * exp(-r * 4.5) * sp * .4; return c; }
  if (k < 1.5) { vec3 c = mix(vec3(.0, .018, .04), vec3(.03, .2, .24), smoothstep(.3, .85, n)); c *= .7; c += vec3(.75, .95, 1.) * strs(g + 9.1, 34.) * .6; c += vec3(.06, .34, .3) * pow(fbm(vec2(g.x * 7., g.y * 1.3 + t * .02)), 3.) * 1.6; return c; }
  vec3 c = mix(vec3(.035, .004, .0), vec3(.3, .075, .02), smoothstep(.35, .8, n) * (.5 + .5 * smoothstep(.2, .9, fbm(g * 5.5 - t * .03)))); c += vec3(1., .55, .2) * strs(g + vec2(0., t * .02), 18.) * .5; return c; }
`;
  const rep = (s, a, b) => { if (s.indexOf(a) < 0) throw new Error('484: c3/sp.js er endret (' + a.slice(0, 40) + ')'); return s.replace(a, b); };
  /* steinen (c3/sp.js, kroken o.gl): radene, kuttet (to pass: A og B), hullet i gulvet under radene, innsidene som kuttflater, dørens lys og lyset i sømmene */
  const stoneGL = (vs, fs) => {
    vs = rep(vs, 'varying vec3 vW, vN, vP;', 'varying vec3 vW, vN, vP, vX, vC; varying float vRow; attribute float aRow; uniform float uSide;' + SPC);
    vs = rep(vs, 'vP = position; vN = normalize(mat3(modelMatrix) * n); vec4 w = modelMatrix * p; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;',
      'vP = position; vec4 w = modelMatrix * p; vW = w.xyz; vec3 nn = rowN(normalize(mat3(modelMatrix) * n), aRow), x = rowX(w.xyz, aRow); vC = x; if (uSide < 0.) { x = layX(x, -uSide - 1.); nn = qrot(uLayQ[int(-uSide - .5)], nn); } vX = x; vN = nn; vRow = aRow; gl_Position = projectionMatrix * viewMatrix * vec4(x, 1.);');
    fs = rep(fs, 'varying vec3 vW, vN, vP;', 'varying vec3 vW, vN, vP, vX, vC; varying float vRow; uniform float uSide; uniform vec4 uDr; uniform vec3 uDrC;' + SPC);
    fs = rep(fs, 'void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;', BTW + `void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  float lay = layOf(vC); if (uSide > 0. ? lay > -.5 : abs(lay + uSide + 1.) > .5) discard; if (uDoor > .5 && vW.z < 6.5) discard;
  bool base = uKind < .5 && vRow < -.5, foot = abs(vW.x) < 20. && vW.z > 25. && vW.z < 155.;
  if (base && foot && gl_FrontFacing && N.y > .5) discard;
  if (!gl_FrontFacing) { vec3 c0 = vec3(.022, .012, .04) + (base && foot ? between(normalize(vX - cameraPosition), uTime) * .22 : vec3(0.)) + uDiaC * (cutG(vC, .5) * .4 + cutG(vC, .09) * 1.0);
    gl_FragColor = vec4(mix(c0, uFogC, fogK(vX) * .6), 1.); return; }`);
    fs = rep(fs, 'vec3 L = uDia.xyz - vW;', 'vec3 L = uDia.xyz - vX;');
    fs = rep(fs, 'gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }', `{ vec3 Ld = uDr.xyz - vX; float dd = length(Ld); col += alb * uDrC * uDr.w * .55 * max(dot(N, Ld / dd) * .7 + .3, 0.) / (1. + dd * dd / 700.); }
  if (vRow > -.5 && uKind < .5) { float zr = (vW.z - 25.) / 10. - vRow, ed = vP.y > .49 ? max(min(min(zr, 1. - zr) * 10., 20. - abs(vW.x)), 0.) : (.5 - vP.y) * 1.6; col += uDiaC * uRowG[int(vRow + .5)] * (exp(-ed / .13) + .16 * exp(-ed / 1.0)); }
  if (lay > -.5) col *= uLayC[int(lay + .5)]; col += uDiaC * (cutG(vC, .08) * 1.5 + cutG(vC, .7) * .1);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vX)), 1.); }`);
    return [vs, fs]; };
  /* himmelen (c3/sp.js, kroken o.gl): B-siden av kuttet er dreid, og riften står åpen langs kuttet. Den samme skyggeren maler veggen døra står i (uWall = 1,
     med et trekantet hull) og de to klaffene (uWall = 2): de er malt som himmelen bak, så de ikke synes før de åpner seg. */
  let SKYGL = null;
  const skyGL = (vs, fs) => {
    vs = rep(vs, 'varying vec3 vD; void main(){ vD = position;', 'varying vec3 vD, vWp; void main(){ vD = position; vWp = position;');
    fs = rep(fs, 'float rdg(vec2 c, float k, float s)', SPC + BTW + RLM + PLC + 'varying vec3 vWp; uniform float uWall; uniform vec4 uDoorG; uniform vec3 uGlC;\n' + RFT + RFS + 'float rdg(vec2 c, float k, float s)');
    fs = rep(fs, 'void main(){ vec3 d = normalize(vD); float el = d.y;', 'void main(){ vec3 d = normalize(vD), d0 = d, Pc = cameraPosition + d * 700.; float lay = layOf(Pc); if (lay > -.5) { vec4 lq = uLayQ[int(lay + .5)]; d = qrot(vec4(-lq.xyz, lq.w), d); } float el = d.y;');
    fs = rep(fs, 'gl_FragColor = vec4(col, 1.); }', `if (lay > -.5) col *= mix(vec3(1.), uLayC[int(lay + .5)], uOldR > .5 ? 1. : .1);
  if (uCutT.w > .5 && uWall < .5 && uOldR < .5) col = riftSky(col, d0, uTime, cameraPosition.xy - uCutO.xy);
  if (uCutT.w > .5 && uWall < .5 && uOldR > .5) { float ca = cutA(Pc), nz = .75 + .5 * vn(d0.xz * 9. + uTime * .2); vec3 da = abs(vec3(ca, ca - uLayA.x, ca - uLayA.y)), ww = vec3(1., .42, .5) * uRift.x * nz * step(.01, uLayG);
    { vec2 vg = d0.xy / (abs(d0.z) + .7); float vv = pow(1. - abs(2. * fbm(vg * 4.5 + 3.) - 1.), 36.) * dot(uLayG, exp(-abs(da - ww) / .1)); col += uGlC * vv * (.16 + .55 * uRift.w); }
    if (da.x < ww.x) col = place(d0, uTime, 0.) * uRift.y; else if (da.y < ww.y) col = place(d0, uTime, 1.) * uRift.y; else if (da.z < ww.z) col = place(d0, uTime, 2.) * uRift.y; col += uGlC * (dot(uLayG, exp(-abs(da - ww) / .0016)) * uRift.z + uLayG.x * exp(-da.x / .035) * uRift.w); }
  if (uWall > .5 && uWall < 1.5) { if (vWp.y > -.5 && vWp.y < ${DH}. && abs(vWp.x) < ${DW} * (1. - vWp.y / ${DH}.)) discard; }
  if (uWall > 1.5) { float ex = abs(vWp.x), eg = exp(-ex / .1) + .16 * exp(-ex / 1.0) + .3 * exp(-max(vWp.y, 0.) / .1);
    if (uDoorG.y < .5) { if (!gl_FrontFacing) col = between(d0, uTime) * .07 + vec3(.008, .0, .018); col += uGlC * eg * uDoorG.x; }
    else { bool sh = !gl_FrontFacing || vWp.z < ${ZD} - .01;   /* runde 7: klaffene er tykke heller av himmelskallet. Baksiden og kantene er mørk stein i lag, lyst opp fra åpningen (sterkest ved hengselen); lyset i sprekken står bare mens den er en sprekk */
      if (sh) { float dH = (${(DW * DH).toFixed(2)} - ${DH}. * ex - ${DW} * vWp.y) / ${Math.hypot(DW, DH).toFixed(3)}, nn = vn(vWp.xy * 1.3 + 3.), st = step(.5, fract(vWp.y * .55 + .5 * nn)); col = vec3(.03, .014, .055) * (.55 + .5 * nn) * (.78 + .22 * st) + uGlC * uDoorG.x * (.012 + .1 * exp(-max(dH, 0.) / 1.6)); }
      col += uGlC * eg * uDoorG.x * uDoorG.z * (sh ? .3 : 1.); } }
  gl_FragColor = vec4(col, 1.); }`);
    return (SKYGL = [vs, fs]); };
  /* RIFTEN SPRENGES (runde 4, Jazz: «etter det rosa strekene etter special rend så eksploderer det rosa fra dette eller noe action»): flak av rom, trekanter med mørk kjerne
     (mellomrommet) og rosa kant, slynges ut fra kuttet og de to sprekkene til begge sider og snurrer, og krymper til de er borte. aO: der flaket starter (på kuttets plan),
     aV: farten, aAx: aksen det snurrer om, aS: (start, levetid, størrelse, snurr). */
  const FKV = `attribute vec3 aO, aV, aAx, bary; attribute vec4 aS; attribute vec2 aQ; uniform float uT, uT0, uSzK; varying vec3 vB, vW; varying float vA, vK;
vec3 rotA(vec3 v, vec3 a, float g){ float c = cos(g), s = sin(g); return v * c + cross(a, v) * s + a * dot(a, v) * (1. - c); }
void main(){ float a = uT - uT0 - aS.x, k = clamp(a / aS.y, 0., 1.), b = max(a, 0.); vA = step(0., a) * step(a, aS.y); vK = k;
  vec3 p = aO + aV * (1. - exp(-1.3 * b)) / 1.3 + vec3(0., -1.1, 0.) * b * b;
  float sz = aS.z * mix(1., uSzK, step(.64, fract(abs(aS.w) * 3.7))) * smoothstep(0., .05, a) * (1. - k * k * k); vec3 lp = rotA(position * vec3(aQ, 1.) * sz, normalize(aAx), aS.w * b);
  vec4 w = vec4(p + lp, 1.); vW = w.xyz; vB = bary; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FKF = `varying vec3 vB, vW; varying float vA, vK; uniform vec3 uFkR, uFkC; uniform float uT, uNy;
${CO}
${RLM}
void main(){ if (vA < .5) discard; float e = min(min(vB.x, vB.y), vB.z), rim = 1. - smoothstep(.0, .16, e), gl = rim * (1. - .75 * vK);
  vec3 c = mix(uFkC, uFkR, gl);
  if (uNy > .5) { vec3 d = normalize(vW - cameraPosition); c = realmLo(normalize(d + vec3(.4 * (vB.y - .33), .4 * (vB.z - .33), 0.)), uT) * 1.25 + vec3(1., .72, .93) * (1. - smoothstep(.0, .06, vB.x)) * (1. - .6 * vK) * .8; } gl_FragColor = vec4(mix(c, uFogC, fogK(vW) * .6), 1.); }`;
  const DVS = `varying vec3 vD, vWp; void main(){ vWp = position; vD = position - cameraPosition; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`;

  /* ---------- Regnet: streker i en boks rundt kameraet, på regnets klokke (uW). Hver strek går mellom to punkter på dråpens bane, og banen følger rommet:
     regnet over en rad faller mot radens gulv, og regnet på B-siden av kuttet er flyttet med den. uSk suger regnet mot døra, og uBell skyver det ut i et
     skall (lufta som slår ut når døra rives opp). uLean er vinden nå, uOff veien vinden har flyttet regnet. uTan = tan(fov / 2). ---------- */
  const RNV = `attribute vec3 aP; attribute vec4 aS; varying vec2 vQ; varying float vA; varying vec3 vC, vW;
uniform float uW, uLen, uWd, uTan, uDiaR, uA, uLit, uY0; uniform vec3 uBox, uCen, uVel, uLean, uOff, uDiaC, uAmb, uDrC; uniform vec4 uDia, uBell, uSk, uDr;
${SPC}
vec3 bend(vec3 p){ vec3 r = p - uBell.xyz; float d = length(r); if (uBell.w > 0. && d < uBell.w) p = uBell.xyz + r / max(d, 1e-3) * (uBell.w + .6 * (aS.w - .3));
  if (uSk.w > 0.) { vec3 s = uSk.xyz - p; float sd = length(s), k = uSk.w * exp(-sd / 13.) * (.5 + .5 * aS.z); p += s * min(k, .96); } return p; }
void main(){ vec3 vel = uVel * (.8 + .4 * aS.z), p = aP * uBox + vel * uW + uOff * (.75 + .5 * aS.x);
  p = mod(p - uCen + .5 * uBox, uBox) - .5 * uBox + uCen; vec3 v = vel + uLean * (.75 + .5 * aS.x); float row = rowOf(p);
  vec3 a = rowX(bend(p), row), b = rowX(bend(p + v * uLen), row); float lay = layOf(a); vec3 tint = vec3(1.); if (lay > -.5) { a = layX(a, lay); b = layX(b, lay); tint = uLayC[int(lay + .5)]; }
  vec4 ma = viewMatrix * vec4(a, 1.), mb = viewMatrix * vec4(b, 1.), mv = mix(ma, mb, position.y + .5); vec2 d2 = mb.xy / max(-mb.z, .05) - ma.xy / max(-ma.z, .05); float dl = length(d2); vec2 dir = dl > 1e-6 ? d2 / dl : vec2(0., 1.);
  float dz = max(-mv.z, .05), px = dz * uTan / 192., wd = max(uWd * (.6 + .8 * aS.y), px * .55); mv.xy += vec2(-dir.y, dir.x) * position.x * wd; gl_Position = projectionMatrix * mv; vQ = position.xy * 2.; vW = mix(a, b, position.y + .5);
  vec3 L = uDia.xyz - vW, Ld = uDr.xyz - vW; float pl = uDia.w / (1. + dot(L, L) / (uDiaR * uDiaR));
  vC = uAmb * (.5 + .5 * aS.x) + uDiaC * pl * uLit + uDrC * uDr.w * .7 / (1. + dot(Ld, Ld) / 260.) + uDiaC * uRowG[int(max(row, 0.) + .5)] * step(-.5, row) * .12; vC *= tint;
  vA = uA * (.55 + .45 * aS.w) * smoothstep(.9, 2.6, dz * uTan * 2.2) * min(1., uWd * (.6 + .8 * aS.y) / wd * 1.6) * step(uY0, vW.y) * step(-3.05, p.y) * (uDoor > .5 ? step(6.6, a.z) : 1.); }`;
  const RNF = `varying vec2 vQ; varying float vA; varying vec3 vC, vW;
${CO}
void main(){ float a = (1. - vQ.x * vQ.x) * (1. - vQ.y * vQ.y * vQ.y * vQ.y) * vA * (1. - .9 * fogK(vW)); gl_FragColor = vec4(vC * a, a); }`;
  const mkRain = (T, S, o) => { const n = o.n, g = new T.InstancedBufferGeometry(), A = new Float32Array(n * 3), Sd = new Float32Array(n * 4), sd = o.seed || 0;
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    for (let i = 0; i < n; i++) { A.set([rnd(i, sd + 1), rnd(i, sd + 2), rnd(i, sd + 3)], i * 3); Sd.set([rnd(i, sd + 4), rnd(i, sd + 5) * rnd(i, sd + 6), rnd(i, sd + 7), rnd(i, sd + 8)], i * 4); }
    g.setAttribute('aP', new T.InstancedBufferAttribute(A, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(Sd, 4)); g.instanceCount = n;
    const us = S.P.u, u = Object.assign({ uW: S.uWr, uDia: us.uDia, uDiaC: us.uDiaC, uDiaR: us.uDiaR, uBox: K.uv(new T.Vector3(...o.box)), uCen: K.uv(new T.Vector3()), uVel: K.uv(new T.Vector3(...(o.vel || [0, -11, 0]))), uLean: K.uv(new T.Vector3()), uOff: K.uv(new T.Vector3()),
      uBell: S.uBell, uSk: S.uSk, uLen: K.uv(o.len || 0.05), uWd: K.uv(o.wd || 0.02), uTan: K.uv(0.4), uA: K.uv(o.a == null ? 1 : o.a), uLit: K.uv(o.lit == null ? 1 : o.lit), uAmb: K.uv(K.u3(o.amb || '#39415a')), uY0: K.uv(o.y0 == null ? -1e4 : o.y0) }, S.su, S.lu);
    const m = new T.Mesh(g, K.shader(RNV, RNF, u, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = 4; m.u = u; return m; };

  /* ---------- Vannet i skipet: en mørk flate som speiler himmelen, perlene og døra. Hvert slag mot døra og hvert fotslag sender en ring over vannet (uImp:
     x, z, når, styrken). Vannet over en rad følger raden. ---------- */
  const WV = `attribute float aRow; varying vec3 vW, vX, vC; varying float vRow; uniform float uSide;
${SPC}
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vec3 x = rowX(w.xyz, aRow); vC = x; if (uSide < 0.) x = layX(x, -uSide - 1.); vX = x; vRow = aRow; gl_Position = projectionMatrix * viewMatrix * vec4(x, 1.); }`;
  const WF = `varying vec3 vW, vX, vC; varying float vRow; uniform float uSide; uniform vec4 uP1, uP2, uRf, uImp[6]; uniform vec3 uPC, uSkZ, uSkH, uRfC; uniform float uW, uRn, uGl;
${SPC}
${CO}
${RLM}
${RFT}
float hgt(vec2 q){ return .6 * vn(q * 2.1 + vec2(uW * .32, -uW * .21)) + .4 * vn(q * 5.3 + vec2(-uW * .45, uW * .38)) + .2 * vn(q * 11. + uW * .7); }
float drops(vec2 q, float sc, float sd){ vec2 g = q * sc, i = floor(g), f = fract(g) - .5; float h = h21(i + sd), ph = fract(uW * (.9 + .6 * h) + h * 7.), r = length(f - (h22(i + sd + 3.) - .5) * .5); return smoothstep(.07, 0., abs(r - ph * .42)) * (1. - ph) * (1. - ph); }
vec3 glint(vec3 Rv, vec4 P, float nn){ vec3 L = normalize(P.xyz - vX); float s = max(dot(Rv, L), 0.); return uPC * P.w * (pow(s, 260.) * 1.4 + pow(s, 26.) * .1) * nn; }
void main(){ float lay = layOf(vC); if (uSide > 0. ? lay > -.5 : abs(lay + uSide + 1.) > .5) discard; if (vRow < -.5 && abs(vW.x) < 20. && vW.z > 25. && vW.z < 155.) discard;
  vec3 V = normalize(vX - cameraPosition); float dist = length(vX - cameraPosition); vec2 q = vW.xz; float e = .14, h0 = hgt(q), amp = .1 / (1. + dist * .02), crest = 0.;
  vec3 N = vec3(-(hgt(q + vec2(e, 0.)) - h0), 0., -(hgt(q + vec2(0., e)) - h0)) * (amp / e);
  for (int i = 0; i < 6; i++) { vec4 I = uImp[i]; float a = uW - I.z; if (I.w <= 0. || a <= 0.) continue; vec2 rr = vW.xz - I.xy; float r = length(rr) + 1e-3, sg = 1.2 + .25 * a, x = (r - 7.5 * a) / sg, env = exp(-x * x) * I.w * exp(-a / 3.4) / (1. + r * .04) * smoothstep(0., .2, a);
    N.xz += rr / r * (-sin(x * 2.6)) * env * 1.3; crest += pow(max(cos(x * 2.6), 0.), 3.) * env; }
  float dr = (drops(vW.xz, .9, 0.) + drops(vW.xz, 1.7, 9.) + drops(vW.xz, .45, 17.)) * uRn * smoothstep(1.5, 7., dist) / (1. + dist * .03); N.xz += (h22(floor(vW.xz * 6.)) - .5) * dr * .5;
  N = rowN(normalize(N + vec3(0., 1., 0.)), vRow); if (uSide < 0.) N = qrot(uLayQ[int(-uSide - .5)], N); float fr = .025 + .6 * pow(1. - max(dot(-V, N), 0.), 4.); vec3 Rv = reflect(V, N);
  vec3 sky = mix(uSkH, uSkZ, clamp(Rv.y * 2.4, 0., 1.)) * (1. + .6 * max(-Rv.z, 0.) * (1. - clamp(Rv.y * 3., 0., 1.)));
  if (uCutT.w > .5 && uOldR < .5 && dot(Rv, uCutM) > .05) { vec2 sa = saOf(Rv); float e = max(eMain(sa, uTime).x, eCrk(sa, uTime)); if (e > 0.) sky = mix(sky, realmLo(Rv, uTime) * uRift.y * 1.25, smoothstep(0., .012, e)); }   /* runde 7: hans dyp speiler seg i vannet */
  vec3 col = vec3(.012, .014, .022) * (1. - fr) + sky * fr * 1.15; float nn = .55 + .9 * vn(q * 2.3 + uW * .9);
  col += (glint(Rv, uP1, nn) + glint(Rv, uP2, nn)) * uGl * smoothstep(2., 16., dist); col += (uPC * min(uP1.w, 1.3) * .2 + uRfC * uRf.w * .3 + sky * .5) * min(crest, 1.6) * smoothstep(3., 13., dist) + (sky * .8 + vec3(.1, .11, .17)) * dr;
  if (uRf.w > 0.) { vec3 L = normalize(uRf.xyz - vX); float s = max(dot(Rv, L), 0.); col += uRfC * uRf.w * (pow(s, 90.) * .8 + pow(s, 12.) * .06) * nn; }
  if (vRow > -.5) { float zr = (vW.z - 25.) / 10. - vRow, ed = min(min(zr, 1. - zr) * 10., 20. - abs(vW.x)); col += uPC * uRowG[int(vRow + .5)] * (exp(-max(ed, 0.) / .13) + .16 * exp(-max(ed, 0.) / 1.0)); }
  if (lay > -.5) col *= uLayC[int(lay + .5)]; col += uPC * (cutG(vC, .08) * 1.4 + cutG(vC, .7) * .08);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vX)), 1.); }`;

  /* ---------- Stedet: Spear Pillar (c3/sp.js) med Palkias lag oppå: natt, vann i skipet, loddrett regn, radene, døra over trappa og kuttet ---------- */
  const ENV = { rim: '#9fb0dd', glow: '#000000', fog: '#161927', glowH: 1, y: 0, ink: '#05050b' }, TOP = [0, DH, ZD];
  const place = (T, S) => { const V4 = () => new T.Vector4(), V3 = (x, y, z) => new T.Vector3(x, y, z), gone = [0, -90, 0], z3 = [0, 0, 0];
    const su = S.su = { uRow: K.uv(Array.from({ length: NR }, V4)), uRowG: K.uv(new Array(NR).fill(0)), uCutP: K.uv(new T.Vector4(0, 1, 0, -900)), uLayQ: K.uv([0, 1, 2].map(() => new T.Vector4(0, 0, 0, 1))), uCutT: K.uv(V4()), uCutO: K.uv(V3(0, 0, 0)), uCutM: K.uv(V3(0, 0, -1)), uCutE: K.uv(V3(1, 0, 0)), uLayA: K.uv(V3(0.13, 0.3, 0)), uLayG: K.uv(V3(0, 0, 0)), uLayC: K.uv([0, 1, 2].map(() => V3(1, 1, 1))), uDoor: K.uv(0) };
    const lu = S.lu = { uDr: K.uv(new T.Vector4(0, 8, ZD + 1.5, 0)), uDrC: K.uv(K.u3('#c450b4')) }, sideA = K.uv(1); let SG = null;
    const P = S.P = SP.place(T, { snow: 0, dia: PEARL, diaR: 15, stA: '#20242d', stB: '#474d5c', snC: '#2f3646', gl: (vs, fs) => (SG = stoneGL(vs, fs)), un: Object.assign({ uSide: sideA }, su, lu), mo: { side: T.DoubleSide } }); S.scene.add(P.group);
    /* alteret bak døra er tomt (søylene, plintene og brystningen der tas bort): bak døra er mellomrommet, og når døra er lukket, er det bare himmel bak ham */
    P.DL.forEach((q, i) => { if (q.p[2] < ZD || (q.col == null && q.r && abs(q.r[0] - PI / 2) < 0.3 && q.p[0] > 7 && q.p[0] < 15.5 && q.p[2] > 18 && q.p[2] < 28)) P.drum(i, gone, z3, 0); });   /* og en falt trommel som lå foran kameraet i gangen */ P.TL.forEach((q, i) => { if (q.p[2] < ZD) P.top(i, gone, z3, 0); }); P.BL.forEach((q, i) => { if (q.p[2] < ZD && q.p[1] > -1) P.block(i, gone, z3, 0); });
    /* hver flate hører til en rad (eller til grunnen, −1) */
    const rowAt = (x, z) => { const i = floor((z - 25) / 10); return abs(x) < 20 && i >= 0 && i < NR ? i : -1; };
    const tag = (m, L) => { const g = m.geometry = m.geometry.clone(), a = new Float32Array(m.count); for (let i = 0; i < m.count; i++) a[i] = L ? rowAt(L[i].p[0], L[i].p[2]) : -1; g.setAttribute('aRow', new T.InstancedBufferAttribute(a, 1)); };
    tag(P.floor, null); tag(P.blocks, P.BL); tag(P.drums, P.DL); tag(P.tops, P.TL);
    /* radenes gulv: 13 heller som ligger der grunnen har et hull */
    const sg = P.geo.box.clone(), sa = new Float32Array(NR), slabs = new T.InstancedMesh(sg, P.mat.floor, NR), M4 = new T.Matrix4(); for (let i = 0; i < NR; i++) { sa[i] = i; slabs.setMatrixAt(i, M4.makeScale(40, 1.6, 10).setPosition(0, SP.NAVE - 0.8, 30 + 10 * i)); }
    sg.setAttribute('aRow', new T.InstancedBufferAttribute(sa, 1)); slabs.frustumCulled = false; P.group.add(slabs);
    /* B-siden av kuttet: de samme flatene en gang til, med sidens flytting (synes bare når kuttet er gått) */
    S.bpass = []; for (let L = 0; L < 3; L++) { const sd = K.uv(-1 - L), MB = [0, 1, 2].map(k => K.shader(SG[0], SG[1], Object.assign({ uKind: K.uv(k), uSide: sd }, P.u, su, lu), { side: T.DoubleSide }));
      for (const [m, k] of [[P.floor, 0], [slabs, 0], [P.blocks, 2], [P.drums, 1], [P.tops, 1]]) { const b = new T.InstancedMesh(m.geometry, MB[k], m.count); b.instanceMatrix = m.instanceMatrix; b.frustumCulled = false; b.visible = false; P.group.add(b); S.bpass.push(b); } }
    /* himmelen, veggen døra står i, de to klaffene og mellomrommet bak */
    const ru = S.ru = { uRift: K.uv(V4()), uRf2: K.uv(V4()), uOldR: K.uv(0) };   /* runde 7: riftene (himmelen og speilingen i vannet deler dem) */
    const su2 = S.sku = Object.assign({ uWall: K.uv(0), uDoorG: K.uv(V4()), uGlC: K.uv(K.u3(PINK)) }, ru);
    S.sky = SP.sky(T, { uW: P.u.uW, zen: '#0c0f1a', hor: '#2e344e', cl: '#07080e', mt: '#06070b', gl: skyGL, un: Object.assign({}, su, su2) }); S.scene.add(S.sky);
    const du = k => Object.assign({}, S.sky.u, { uWall: K.uv(k) });
    S.wall = new T.Mesh(new T.PlaneGeometry(300, 170).translate(0, 72, ZD), K.shader(DVS, SKYGL[1], du(1))); S.wall.frustumCulled = false; S.scene.add(S.wall);
    S.fl = [1, -1].map(sg => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(sg > 0 ? [0, 0, ZD, DW, 0, ZD, 0, DH, ZD] : [-DW, 0, ZD, 0, 0, ZD, 0, DH, ZD]), 3));
      const m = new T.Mesh(g, K.shader(DVS, SKYGL[1], du(2), { side: T.DoubleSide })); m.matrixAutoUpdate = false; m.frustumCulled = false; m.ax = V3(sg * DW, -DH, 0).normalize(); m.sg = sg; m.q = new T.Quaternion(); m.phi = 0; S.scene.add(m);
      /* runde 7: klaffen med tykkelse (forsiden, baksiden og de tre kantene) */
      { const z0 = ZD, z1 = ZD - TF, A = [0, 0], B = [sg * DW, 0], Cc = [0, DH], v = (q, z) => [q[0], q[1], z], tri = (a, b, c) => a.concat(b, c), quad = (a, b, c, d) => a.concat(b, c, a, c, d);
        const pos = (sg > 0 ? tri(v(A, z0), v(B, z0), v(Cc, z0)) : tri(v(B, z0), v(A, z0), v(Cc, z0))).concat(sg > 0 ? tri(v(Cc, z1), v(B, z1), v(A, z1)) : tri(v(Cc, z1), v(A, z1), v(B, z1)), quad(v(A, z0), v(Cc, z0), v(Cc, z1), v(A, z1)), quad(v(A, z0), v(A, z1), v(B, z1), v(B, z0)), quad(v(B, z0), v(B, z1), v(Cc, z1), v(Cc, z0)));
        m.gO = g; m.gN = new T.BufferGeometry(); m.gN.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); }
      return m; });
    /* runde 7: karmen. Hullet i himmelen har tykkelse (himmelen er et skall): to flater går TH meter innover langs de skrå kantene, mørk stein i lag, lyst opp innenfra */
    { const pos = []; for (const sg of [1, -1]) { const B0 = [sg * DW, -0.5 * 0, ZD], C0 = [0, DH, ZD], C1 = [0, DH, ZD - TH], B1 = [sg * DW, 0, ZD - TH]; pos.push(...B0, ...C0, ...C1, ...B0, ...C1, ...B1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
      S.karm = new T.Mesh(g, K.shader('varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', `varying vec3 vW; uniform vec4 uDoorG; uniform vec3 uGlC;\n${CO}\nvoid main(){ float dp = (${ZD} - vW.z) / ${TH}, nn = vn(vW.yz * vec2(.7, 2.3) + 3.), st = step(.5, fract(dp * 3.2 + .3 * nn));
  vec3 c = vec3(.03, .014, .055) * (.55 + .5 * nn) * (.75 + .25 * st) + uGlC * uDoorG.x * (.02 + .17 * dp * dp); gl_FragColor = vec4(mix(c, uFogC, fogK(vW) * .6), 1.); }`, { uDoorG: su2.uDoorG, uGlC: su2.uGlC }, { side: T.DoubleSide })); S.karm.frustumCulled = false; S.karm.visible = false; S.scene.add(S.karm); }
    S.bk = new T.Mesh(new T.PlaneGeometry(320, 190).translate(0, 60, ZD - 70), K.shader('varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', `varying vec3 vW; uniform float uBk;\n${CO}\n${BTW}\nvoid main(){ gl_FragColor = vec4(between(normalize(vW - cameraPosition), uTime) * uBk, 1.); }`, { uBk: K.uv(1) })); S.bk.frustumCulled = false; S.scene.add(S.bk);
    /* runde 7: bak døra er HANS ROM (det samme som bak riften og i perlene), dreid så galaksens kjerne står over hodet hans når han står i åpningen. Lagene flytter seg med kameraet. */
    { const dz = dirAE(-2, 31), dx = nrm(crs(dz, [0, 1, 0])), dy = crs(dx, dz);
      S.bkM = [S.bk.material, K.shader('varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', `varying vec3 vW; uniform float uBk;\n${CO}\n${RLM}\nvoid main(){ vec3 d = normalize(vW - cameraPosition), dd = RGX * dot(d, ${v3s(dx)}) + RGY * dot(d, ${v3s(dy)}) + RGZ * dot(d, ${v3s(dz)}); gl_FragColor = vec4(realm(dd, uTime, cameraPosition.xy - vec2(0., 8.)) * uBk, 1.); }`, { uBk: S.bk.material.uniforms.uBk })]; }
    /* runde 7 (Nightreign: døra åpnes, og mørk tåke strømmer ut før nattherren; en tyngdestrøm med lober): lufta fra rommet hans velter over terskelen, ned trappa og ut over
       vannet mens han går ut, og blir liggende rundt føttene hans til rommet revner. Tre lave lag som følger bakken, mørke i kjernen og lyst opp av døra og perlene. */
    { const pos = [], hh = [], zs = []; for (let z = 6.5; z <= 25.01; z += 0.5) zs.push(z); const yy = z => (z < 9 ? 0 : z < 13.95 ? -3 * (z - 9) / 4.95 : WY);
      for (let k = 0; k < 3; k++) { const h = [0.22, 0.6, 1.15][k]; for (let i = 0; i + 1 < zs.length; i++) { const z0 = zs[i], z1 = zs[i + 1], y0 = yy(z0) + h, y1 = yy(z1) + h; pos.push(-26, y0, z0, 26, y0, z0, -26, y1, z1, 26, y0, z0, 26, y1, z1, -26, y1, z1); for (let j = 0; j < 6; j++) hh.push(k); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('aH', new T.BufferAttribute(new Float32Array(hh), 1));
      S.mist = new T.Mesh(g, K.shader('attribute float aH; varying vec3 vW; varying float vH; void main(){ vW = position; vH = aH; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', `varying vec3 vW; varying float vH; uniform float uMt, uMa, uDiaR; uniform vec4 uDia, uDr; uniform vec3 uDiaC, uDrC;\n${CO}
void main(){ float a = uMt, x = vW.x, z = vW.z; if (a <= 0.) discard;
  float zf = 6.5 + 34. * (1. - exp(-a / 2.2)) + 5. * (fbm(vec2(x * .16 + 3., a * .12)) - .5) - .012 * x * x, lat = 1. - smoothstep(7. + .7 * (z - 6.5), 10. + .9 * (z - 6.5), abs(x));
  float n = fbm(vec2(x * .22, z * .3 - a * .55) + vH * 3.), n2 = vn(vec2(x * .9 + a * .2, z * 1.1 - a * 1.1)), head = smoothstep(zf, zf - 1.2, z) * (1. + .8 * exp(-max(zf - z, 0.) / 2.5));
  float D = head * lat * smoothstep(.42, .78, n * .7 + n2 * .3 + .1 * vH) * (1. - smoothstep(21., 25., z)) * smoothstep(6.4, 7.6, z), al = clamp(D, 0., 1.) * uMa * (vH < .5 ? .42 : vH < 1.5 ? .3 : .2);
  vec3 L = uDia.xyz - vW, Ld = uDr.xyz - vW; float pl = uDia.w / (1. + dot(L, L) / (uDiaR * uDiaR));
  vec3 c = vec3(.028, .02, .06) * (.6 + .5 * vH) + uDrC * uDr.w * .1 / (1. + dot(Ld, Ld) / 200.) * (.3 + .4 * vH) + uDiaC * pl * .12; al *= 1. - .8 * fogK(vW); gl_FragColor = vec4(c * al, al); }`,
        { uMt: K.uv(0), uMa: K.uv(1), uDia: P.u.uDia, uDiaC: P.u.uDiaC, uDiaR: P.u.uDiaR, uDr: lu.uDr, uDrC: lu.uDrC }, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); S.mist.frustumCulled = false; S.mist.renderOrder = 5; S.mist.visible = false; S.scene.add(S.mist); }
    /* vannet: grunnen (med hullet under radene) og én flate per rad, og det samme en gang til for B-siden */
    const wu = S.wu = Object.assign({ uSide: sideA, uP1: K.uv(V4()), uP2: K.uv(V4()), uPC: K.uv(K.u3(PEARL)), uSkZ: K.uv(K.u3('#05060a')), uSkH: K.uv(K.u3('#1a1d2c')), uRf: K.uv(new T.Vector4(0, 9, ZD, 0)), uRfC: K.uv(K.u3(PINK)), uW: K.uv(0), uRn: K.uv(1), uGl: K.uv(1), uImp: K.uv(Array.from({ length: 6 }, V4)) }, su, ru);
    { const pos = [], row = [], idx = [], quad = (x0, x1, z0, z1, r) => { const n = pos.length / 3; pos.push(x0, WY, z0, x1, WY, z0, x0, WY, z1, x1, WY, z1); row.push(r, r, r, r); idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); };
      quad(-260, 260, -230, 290, -1); for (let i = 0; i < NR; i++) quad(-20, 20, 25 + 10 * i, 35 + 10 * i, i);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('aRow', new T.BufferAttribute(new Float32Array(row), 1)); g.setIndex(idx);
      S.water = new T.Mesh(g, K.shader(WV, WF, wu)); S.water.frustumCulled = false; S.scene.add(S.water);
      for (let L = 0; L < 3; L++) { const wb = new T.Mesh(g, K.shader(WV, WF, Object.assign({}, wu, { uSide: K.uv(-1 - L) }))); wb.frustumCulled = false; wb.visible = false; S.scene.add(wb); S.bpass.push(wb); } }
    /* regnet */
    S.uWr = K.uv(0); S.uBell = K.uv(V4()); S.uSk = K.uv(V4());
    S.rainN = mkRain(T, S, { n: 3600, box: [26, 20, 26], len: 0.055, wd: 0.014, a: 0.5, seed: 0, amb: '#47506c' });
    S.rainF = mkRain(T, S, { n: 9000, box: [80, 46, 150], len: 0.075, wd: 0.03, a: 0.4, seed: 40, amb: '#333a52' });
    S.scene.add(S.rainF); S.scene.add(S.rainN); S.cpv = V3(0, 0, 0);
    /* spruten: en krone og en dis der hver fot treffer vannet (W1 er stampet), og støvet der foten treffer steinen */
    S.spl = STEPS.filter(e => e.w || e.dust).map((e, k) => { const big = e.hold ? 1.5 : e.w ? 1 : 0.5, y0 = e.w ? WY : gnd(e.z) + 0.1, n = e.w ? 300 : 110;
      const m = K.pts(n, i => { const a = rnd(i, 1 + k) * TAU, mist = i % 4 === 0, r = (0.5 + 1.5 * rnd(i, 2 + k)) * big, sp = (mist ? 1.2 + 2 * rnd(i, 3) : 3 + 6.5 * rnd(i, 3) * rnd(i, 4)) * big, up = (mist ? 0.8 + 1.4 * rnd(i, 5) : 4.5 + 9 * rnd(i, 5) * rnd(i, 6)) * big * (e.w ? 1 : 0.35);
        return { p: [e.x + cos(a) * r * 0.9, y0, e.z + 0.7 + sin(a) * r * 1.3], v: [cos(a) * sp, up, sin(a) * sp + 1.2 * big], b: 0.12 * rnd(i, 7), l: mist ? 2.2 + 2.6 * rnd(i, 8) : 0.9 + 1.4 * rnd(i, 8), z: mist ? 2.2 + 2.4 * rnd(i, 9) : 0.35 + 0.8 * rnd(i, 9) }; },
        { t0: 1e5, g: e.w ? 15 : 3, drag: 0.7, px: 250, c: e.w ? ['#6d77a6', '#454d76', '#20243c'] : ['#4a4660', '#2f2d44', '#181624'], fade: 0.35, a: e.w ? 0.13 : 0.1, sway: 0.15, sz0: 0.3, sz1: 1.8, floor: y0 - 0.05 }); m.frustumCulled = false; m.renderOrder = 5; m.t0 = e.t; S.scene.add(m); return m; });
    /* vannet som vris ut av skipet: det renner av radenes kanter der de løftes (langs sømmene) */
    S.gush = K.pts(560, i => { const r = i % 6, sd = rnd(i, 21) < 0.5 ? -1 : 1, x = sd * (7 + 12.5 * rnd(i, 22)), zs = 25 + 10 * r + (rnd(i, 23) < 0.5 ? 0.3 : 9.7), up = max(0, x * sin(TWA(r))) ;
        return { p: [x * cos(TWA(r)), SP.NAVE + 0.3 + abs(x) * sin(TWA(r)) * (x > 0 ? 1 : -0.2), zs], v: [-sd * (0.5 + 1.5 * rnd(i, 24)), 0.6 * rnd(i, 25), (rnd(i, 26) - 0.5) * 1.6], b: 0.15 + 0.045 * r + 1.5 * rnd(i, 27), l: 1.1 + 0.9 * rnd(i, 28), z: 0.5 + 1.1 * rnd(i, 29) }; },
      { t0: 1e5, g: 14, drag: 0.3, px: 250, c: ['#6d77a6', '#454d76', '#20243c'], fade: 0.3, a: 0.12, sway: 0.1, sz0: 0.6, sz1: 1.5 }); S.gush.frustumCulled = false; S.gush.renderOrder = 5; S.scene.add(S.gush);
    /* steinstøvet der kuttene går gjennom søylene i skipet: det blir hengende lenge */
    { const pts = []; [0, 0.13, 0.3].forEach((al, k) => { const nk = CUT0.n.map((v, i) => v * cos(al) - CUT0.m[i] * sin(al)); for (const c of P.cols) { if (c.z < 15 || c.z > 45) continue; const y = CUT0.C[1] - (nk[0] * (c.x - CUT0.C[0]) + nk[2] * (c.z - CUT0.C[2])) / nk[1]; if (y > c.y0 + 1 && y < c.top + 0.4) pts.push([c.x, y, c.z, LD[k]]); } }); if (!pts.length) pts.push([0, -90, 0, 0]);
      S.dust = K.pts(pts.length * 70, i => { const c = pts[i % pts.length], a = rnd(i, 31) * TAU, k = 0.5 + 2.6 * rnd(i, 32) * rnd(i, 33); return { p: [c[0] + (rnd(i, 34) - 0.5) * 2.3, c[1] + (rnd(i, 35) - 0.5) * 0.6, c[2] + (rnd(i, 36) - 0.5) * 2.3], v: [cos(a) * k + 1.2, 0.3 + 1.6 * rnd(i, 37), sin(a) * k], b: c[3] + 0.2 * rnd(i, 38), l: 3 + 3.5 * rnd(i, 39), z: 1.0 + 2.2 * rnd(i, 40) }; },
        { t0: 1e5, g: 0.8, drag: 0.9, px: 250, c: ['#5a3a5e', '#3a2742', '#1e1626'], fade: 0.3, a: 0.2, sway: 0.25, sz0: 0.4, sz1: 2.0 }); S.dust.frustumCulled = false; S.dust.renderOrder = 5; S.scene.add(S.dust); }
    /* riften sprenges (runde 4): flak av rom og gnister slynges ut fra kuttet og de to sprekkene (på kuttenes plan, fra 12 til 42 m fra kameraet som står forfra) */
    { const LA = [0, 0.13, 0.3], pl = (L, d, u, off) => { const al = LA[L], mm = CUT0.m.map((v, j) => v * cos(al) + CUT0.n[j] * sin(al)), nn = CUT0.n.map((v, j) => v * cos(al) - CUT0.m[j] * sin(al)); return { mm, nn, p: [0, 1, 2].map(j => CUT0.C[j] + mm[j] * d + CUT0.e2[j] * u + nn[j] * off) }; };
      const n = 230, g = new T.InstancedBufferGeometry(), O = new Float32Array(n * 3), Vv = new Float32Array(n * 3), Ax = new Float32Array(n * 3), Sx = new Float32Array(n * 4), Qs = new Float32Array(n * 2);
      g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.55, -0.42, 0, 0.62, -0.5, 0.05, 0.05, 0.78, -0.04]), 3)); g.setAttribute('bary', new T.BufferAttribute(new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), 3));
      for (let i = 0; i < n; i++) { const L = i % 3, d = 12 + 30 * rnd(i, 51), u = (rnd(i, 52) - 0.5) * 1.15 * d, sd = rnd(i, 53) < 0.5 ? -1 : 1, sp = 2 + 8 * rnd(i, 54) * rnd(i, 55), P = pl(L, d, u, sd * 0.25 * rnd(i, 56)); Qs.set([0.5 + 1.1 * rnd(i, 69), 0.4 + 1.2 * rnd(i, 70)], i * 2);
        for (let j = 0; j < 3; j++) { O[i * 3 + j] = P.p[j]; Vv[i * 3 + j] = P.nn[j] * sd * sp + CUT0.e2[j] * (rnd(i, 57) - 0.5) * 5 + P.mm[j] * (rnd(i, 58) - 0.5) * 3 + (j === 1 ? 1 + 2.5 * rnd(i, 59) : 0); Ax[i * 3 + j] = rnd(i, 60 + j) - 0.5; }
        Sx.set([LD[L] + 0.05 * rnd(i, 63), 0.7 + 1.0 * rnd(i, 64), (0.2 + 1.15 * rnd(i, 65) * rnd(i, 66)) * (0.7 + d / 40), (rnd(i, 67) < 0.5 ? -1 : 1) * (2 + 9 * rnd(i, 68))], i * 4); }
      g.setAttribute('aO', new T.InstancedBufferAttribute(O, 3)); g.setAttribute('aV', new T.InstancedBufferAttribute(Vv, 3)); g.setAttribute('aAx', new T.InstancedBufferAttribute(Ax, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(Sx, 4)); g.setAttribute('aQ', new T.InstancedBufferAttribute(Qs, 2)); g.instanceCount = n;
      S.flak = new T.Mesh(g, K.shader(FKV, FKF, { uT: K.uv(0), uT0: K.uv(1e5), uFkR: K.uv(K.u3('#ff6fd0')), uFkC: K.uv(K.u3('#14051f')), uNy: K.uv(0), uSzK: K.uv(1) }, { side: T.DoubleSide })); S.flak.frustumCulled = false; S.flak.renderOrder = 5; S.scene.add(S.flak);
      S.gnist = K.pts(900, i => { const L = i % 3, d = 10 + 32 * rnd(i, 71), u = (rnd(i, 72) - 0.5) * 1.15 * d, sd = rnd(i, 73) < 0.5 ? -1 : 1, sp = 8 + 22 * rnd(i, 74) * (0.4 + 0.6 * rnd(i, 75)), P = pl(L, d, u, 0);
          return { p: P.p, v: [0, 1, 2].map(j => P.nn[j] * sd * sp + CUT0.e2[j] * (rnd(i, 76) - 0.5) * 9 + (j === 1 ? 2 * rnd(i, 77) : 0)), b: LD[L] + 0.06 * rnd(i, 78), l: 0.25 + 0.5 * rnd(i, 79), z: 0.25 + 0.5 * rnd(i, 80) }; },
        { t0: 1e5, g: 3, drag: 2.4, px: 250, c: ['#ffd2ef', '#ff6fd0', '#7a2470'], fade: 0.2, a: 0.42, sway: 0, sz0: 0.55, sz1: 0.1 }); S.gnist.frustumCulled = false; S.gnist.renderOrder = 6; S.scene.add(S.gnist); }
    /* døra rives opp (runde 5, Jazz: «Mer pang og effekter i det han åpner døra»): flak av rom og gnister slynges ut fra sprekken, mot oss og til sidene */
    { const n = 170, g = new T.InstancedBufferGeometry(), O = new Float32Array(n * 3), Vv = new Float32Array(n * 3), Ax = new Float32Array(n * 3), Sx = new Float32Array(n * 4), Qs = new Float32Array(n * 2);
      g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.55, -0.42, 0, 0.62, -0.5, 0.05, 0.05, 0.78, -0.04]), 3)); g.setAttribute('bary', new T.BufferAttribute(new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), 3));
      for (let i = 0; i < n; i++) { const y = 0.6 + 18 * Math.pow(rnd(i, 121), 0.85), sd = rnd(i, 122) < 0.5 ? -1 : 1, x = sd * 0.3 * rnd(i, 123);
        O.set([x, y, ZD + 0.15], i * 3); Vv.set([sd * (9 + 24 * rnd(i, 124)), (rnd(i, 125) - 0.45) * 9, 3 + 9 * rnd(i, 126)], i * 3); Ax.set([rnd(i, 127) - 0.5, rnd(i, 128) - 0.5, rnd(i, 129) - 0.5], i * 3);
        Sx.set([0.04 * rnd(i, 130), 0.7 + 1.0 * rnd(i, 131), 0.3 + 1.4 * rnd(i, 132) * rnd(i, 133), (rnd(i, 134) < 0.5 ? -1 : 1) * (4 + 12 * rnd(i, 135))], i * 4); Qs.set([0.5 + 1.1 * rnd(i, 136), 0.4 + 1.2 * rnd(i, 137)], i * 2); }
      g.setAttribute('aO', new T.InstancedBufferAttribute(O, 3)); g.setAttribute('aV', new T.InstancedBufferAttribute(Vv, 3)); g.setAttribute('aAx', new T.InstancedBufferAttribute(Ax, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(Sx, 4)); g.setAttribute('aQ', new T.InstancedBufferAttribute(Qs, 2)); g.instanceCount = n;
      S.flakD = new T.Mesh(g, K.shader(FKV, FKF, { uT: K.uv(0), uT0: K.uv(1e5), uFkR: K.uv(K.u3('#ff6fd0')), uFkC: K.uv(K.u3('#14051f')), uNy: K.uv(0), uSzK: K.uv(1) }, { side: T.DoubleSide })); S.flakD.frustumCulled = false; S.flakD.renderOrder = 5; S.scene.add(S.flakD);
      S.gnistD = K.pts(700, i => { const y = 0.6 + 18.5 * rnd(i, 141), sd = rnd(i, 142) < 0.5 ? -1 : 1, sp = 14 + 28 * rnd(i, 143);
          return { p: [sd * 0.2 * rnd(i, 144), y, ZD + 0.2], v: [sd * sp * (0.5 + 0.5 * rnd(i, 145)), (rnd(i, 146) - 0.4) * 6, sp * (0.1 + 0.35 * rnd(i, 147))], b: 0.04 * rnd(i, 148), l: 0.25 + 0.5 * rnd(i, 149), z: 0.25 + 0.5 * rnd(i, 150) }; },
        { t0: 1e5, g: 3, drag: 2.2, px: 250, c: ['#ffe3f5', '#ff6fd0', '#7a2470'], fade: 0.2, a: 0.6, sway: 0, sz0: 0.85, sz1: 0.12 }); S.gnistD.frustumCulled = false; S.gnistD.renderOrder = 6; S.scene.add(S.gnistD); }
    S.M4 = M4; S.tq = new T.Quaternion(); S.tv = V3(0, 0, 0); S.topV = V3(TOP[0], TOP[1], TOP[2]); S.impF = IMP.concat(IMPC, STEPS.filter(e => e.w).map(e => [e.x, e.z + 0.8, e.t, 1.6 * e.w])).sort((a, b) => a[2] - b[2]); S.imp = S.impF; S.don = true; S.phi = 0; S.dvis = 1; S.dl = 0; };

  /* ---------- Tidslinjene: døra, radene, kuttet, perlenes lys og mørket før kuttet. Alt er rene funksjoner av filmens tid. ---------- */
  /* døra: vinkelen på klaffene (0 = lukket). Hvert slag i den stille delen er et støt innenfra: klaffene gir etter og blir stående litt mer åpne. Klørne
     kommer gjennom, han bender (H1, EYE, S4), trekker seg tilbake (BACK) og river den opp (GO). Den faller igjen bak ham (CLS). */
  const KNK = [2, 4].map(i => Q.T0 + i), PRE = [[-9, 0.07], [Q.T0 + 2, 0.17], [Q.T0 + 4, 0.3],   /* runde 5 (Jazz: «Kutt noen av de lydene helt i starten»): to banker i stedet for seks */ [Q.RH, 0.37], [Q.LH, 0.42], [Q.H1, 0.6], [Q.EYE, 0.74], [Q.S4, 1.0], [Q.BACK, 0.86]];
  const PUSH = KNK.concat([Q.RH, Q.LH, Q.H1, Q.EYE, Q.S4]), doorTg = t => { let v = PRE[0][1]; for (const k of PRE) if (t >= k[0]) v = k[1]; for (const k of KNK) v += fl(t, k, 0.09, 0.26); return v; };
  const DSP = X.follow(doorTg, { f: 2.1, z: 0.3, t0: -1 }), PHO = 2.5;
  const doorA = t => { if (t < Q.GO) return DSP(t); const p0 = DSP(Q.GO), a = t - Q.GO, op = PHO - (PHO - p0) * Math.exp(-7 * a) * (cos(11 * a) + 0.64 * sin(11 * a)); if (t < Q.CLS) return op; const b = (t - Q.CLS) / 1.15, c = (b - 1) * 1.15; return b < 1 ? op * (1 - sm5(b)) : 0.05 * Math.exp(-7 * c) * abs(sin(13 * c)); };
  const doorOn = t => t < Q.CLS + 1.9, burst = t => fl(t, Q.GO, 0.5, 1);
  /* vridningen: grepet (TWS: 0 → 1 på TW, tilbake på REL, med et lite oppspill motsatt vei og et utsving), og hvor mye hver rad vris (mest nærmest ham; den fjerne enden sitter fast) */
  const TWS = X.follow(t => t < Q.TW - 0.45 ? 0 : t < Q.TW ? -0.1 * sm3((t - Q.TW + 0.45) / 0.4) : t < Q.REL ? 1 : 0, { f: 1.5, z: 0.4, t0: Q.TW - 1 }), TWA = i => 0.95 * max(0, 1 - i / 6);
  /* runde 6 (Jazz: «plattformen han snur kan gjøres litt annerledes»): han vrir ikke skipet som en planke, han løfter det som et teppe. Radene stiger én etter én og vippes
     etter stigningen, så den fjerne enden av skipet bretter seg opp mot himmelen som en bølge av stein og vann, og faller tilbake når han slipper. FOLD(i) = [løft, vipp]. */
  const FLH = i => 1.1 * Math.pow(i, 1.55), FOLD = i => [FLH(i), Math.atan((FLH(i + 1) - FLH(max(0, i - 1))) / (i ? 20 : 10)) * 1.25];
  /* radene: rull (vridningen, én rad etter den andre), og duvingen etter hvert fotslag i vannet (en bølge som vandrer utover skipet) */
  const rowsAt = (S, t, o) => { const R = S.su.uRow.value, G = S.su.uRowG.value, gk = o.gk == null ? 1 : o.gk;
    for (let i = 0; i < NR; i++) { const zc = 30 + 10 * i; let roll = 0, pit = 0, dy = 0;
      if (!o.flat) { const tw = TWS(t - 0.06 * i), fo = FOLD(i); roll = 0.05 * (i % 2 ? 1 : -1) * min(1, i / 2) * tw; pit = -fo[1] * tw; dy = fo[0] * tw; for (const e of STEPS) { if (!e.w) continue; const dist = zc - e.z, a = t - e.t - dist / 24; if (a <= 0 || a > 5) continue; const k = e.w * Math.exp(-dist / 60) * Math.exp(-a / 0.6); dy -= 0.5 * k * sin(TAU * 1.1 * a); pit += 0.03 * k * cos(TAU * 1.1 * a) * (1 - Math.exp(-a / 0.1)); } }
      R[i].set(roll, pit, dy, 0); }
    for (let i = 0; i < NR; i++) { const a = R[i], b = i ? R[i - 1] : null, c = i + 1 < NR ? R[i + 1] : null, df = q => q ? abs(a.x - q.x) * 3 + abs(a.z - q.z) * 1.2 + abs(a.y - q.y) * 6 : 0; G[i] = min(1.4, max(b ? df(b) : abs(a.x) * 3 + abs(a.z) * 1.2 + abs(a.y) * 6, df(c))) * gk; } };
  /* kuttet: et plan gjennom kameraet som står der (C8), brystet hans (H) og armslagets retning (e2: fra oppe til venstre og ned til høyre i bildet), så kuttet er én rett
     linje gjennom hele bildet. A-siden (der føttene hans står) står stille. B-siden glir langs linja, løftes litt fra den og dreies litt, og blir drivende. */
  const mkPlane = (Cm, Pa, Pb, foot) => { const e1 = [Pa[0] - Cm[0], Pa[1] - Cm[1], Pa[2] - Cm[2]], f = [Pb[0] - Cm[0], Pb[1] - Cm[1], Pb[2] - Cm[2]]; let n = [e1[1] * f[2] - e1[2] * f[1], e1[2] * f[0] - e1[0] * f[2], e1[0] * f[1] - e1[1] * f[0]]; const l = Math.hypot(n[0], n[1], n[2]); n = n.map(v => v / l);
    let w = -(n[0] * Cm[0] + n[1] * Cm[1] + n[2] * Cm[2]); if (n[0] * foot[0] + n[1] * foot[1] + n[2] * foot[2] + w > 0) { n = n.map(v => -v); w = -w; } const e = [Pb[0] - Pa[0], Pb[1] - Pa[1], Pb[2] - Pa[2]], el = Math.hypot(e[0], e[1], e[2]); const e2 = e.map(v => v / el), H = [(Pa[0] + Pb[0]) / 2, (Pa[1] + Pb[1]) / 2, (Pa[2] + Pb[2]) / 2]; let m = [e2[1] * n[2] - e2[2] * n[1], e2[2] * n[0] - e2[0] * n[2], e2[0] * n[1] - e2[1] * n[0]]; if (m[0] * (H[0] - Cm[0]) + m[1] * (H[1] - Cm[1]) + m[2] * (H[2] - Cm[2]) < 0) m = m.map(v => -v); return { n, w, H, e2, m, C: Cm }; };
  const C8 = [1.0, WY + 1.6, 47], CUT0 = mkPlane(C8, [-8.94, 9.67, 19.6], [8.94, 0.73, 19.6], [0, SP.NAVE, 19.6]);
  /* flakene over kuttet: kuttet går (0), og så sprekker rommet over det i to flak til (LD: 0,12 og 0,26 s etter), som glir hver sin vei langs kuttet. Hvert flak dreies om
     kuttets normal gjennom kameraet som sto der, så alt i flaket (stein, regn og himmel) glir like langt i bildet, nært og fjernt. */
  const LD = [0, 0.5, 0.6], LK = [0.105, -0.078, 0.12], LC = [[1.14, 1.0, 1.2], [1.42, 1.16, 1.46], [0.74, 0.72, 0.92]], layAng = (a, k) => { let th = 0; for (let i = 0; i < 3; i++) { const b = a - LD[i]; if (b > 0) th += LK[i] * k * (0.8 * (1 - Math.exp(-b / 0.09)) + 0.2 * (1 - Math.exp(-b / 7))); if (i === 0) th0 = th; if (i === 1) th1 = th; } return th; }; let th0 = 0, th1 = 0;
  const cutAt = (S, t, o) => { const u = S.su, a = o.cut != null ? o.cut : t - Q.REND, on = a >= 0, CUT = o.plane || CUT0; for (const b of S.bpass) b.visible = on; if (!on) { u.uCutP.value.set(0, 1, 0, -900); u.uCutT.value.set(0, 0, 0, 0); u.uLayG.value.set(0, 0, 0); S.ru.uRift.value.set(0, 0, 0, 0); S.ru.uRf2.value.set(0, 0, 0, 0); return; }
    const k = o.cutK == null ? 1 : o.cutK, n = CUT.n, th2 = layAng(a, k), TH = [th0, th1, th2], lift = 0.45 * (1 - Math.exp(-a / 0.3)) * k;
    u.uCutP.value.set(n[0], n[1], n[2], CUT.w); u.uCutO.value.set(CUT.C[0], CUT.C[1], CUT.C[2]); u.uCutM.value.set(CUT.m[0], CUT.m[1], CUT.m[2]); u.uCutE.value.set(CUT.e2[0], CUT.e2[1], CUT.e2[2]); u.uCutT.value.set(n[0] * lift, n[1] * lift, n[2] * lift, 1);
    for (let i = 0; i < 3; i++) { const s = sin(TH[i] / 2); u.uLayQ.value[i].set(n[0] * s, n[1] * s, n[2] * s, cos(TH[i] / 2)); } u.uLayG.value.set(1, a > LD[1] ? 0.7 : 0, a > LD[2] ? 0.7 : 0); for (let i = 0; i < 3; i++) { const kk = sm3((a - LD[i]) / 0.25); u.uLayC.value[i].set(mix(1, LC[i][0], kk), mix(1, LC[i][1], kk), mix(1, LC[i][2], kk)); }
    const rk = o.riftK == null ? 1 : o.riftK, ru = S.ru, b = a - 0.5;
    if (!OLDK('grift')) { /* runde 7: riften er en hårstrek mens den suger (0–0,5 s), spretter opp når rommet revner, og vokser så til hans dyp er himmelen (fra S9 til navnet) */
      const W = o.cut != null ? 0.17 * rk : a < 0.5 ? 0.004 + 0.005 * sm3(a / 0.08) - 0.004 * sm3((a - 0.3) / 0.2) : 0.005 + 0.15 * (1 - Math.exp(-b / 0.1) * cos(13 * b)) + 0.05 * (1 - Math.exp(-b / 2.5)) + 0.4 * sm5((a - 3.9) / 3.9) + 0.004 * sin(TAU * a / 5.5);
      ru.uRift.value.set(W, 1, 0.5 + 1.5 * Math.exp(-a / 0.3) + (b > 0 ? 1.2 * Math.exp(-b / 0.5) : 0), b > 0 ? 1 - Math.exp(-b / 0.3) : 0);
      ru.uRf2.value.set(0, 0, sm3(b / 0.4), b > 0 ? 0.35 + 0.65 * Math.exp(-b / 1.5) : 0); ru.uOldR.value = 0; return; }
    ru.uOldR.value = 1; ru.uRf2.value.set(0, 0, 0, 0);
    ru.uRift.value.set((0.006 + 0.012 * (1 - Math.exp(-a / 0.2)) + 0.062 * (a > 0.5 ? 1 - Math.exp(-(a - 0.5) / 0.45) : 0) + 0.003 * sin(TAU * a / 5.5) + (o.cut == null ? 0.007 * (fl(t, Q.S9, 0.9, 1) + fl(t, Q.NAME, 0.9, 1)) : 0)) * rk, 1.0, 0.55 + 1.6 * Math.exp(-a / 0.3) + (a > 0.5 ? 1.4 * Math.exp(-(a - 0.5) / 0.5) : 0), 0.05 + 0.5 * Math.exp(-a / 0.25) + (a > 0.5 ? 0.6 * Math.exp(-(a - 0.5) / 0.7) : 0)); };
  /* perlenes lys, og mørket før kuttet (bildet er mørkest rett før) */
  const HOLD = 29.65, dark = t => t < Q.REND ? 0.8 * sm5((t - 28.9) / 1.4) : 0;
  const di = t => { if (t >= Q.REND) return OLDK('gperle') ? 1.2 + 2.0 * Math.exp(-(t - Q.REND) / 0.6) + 0.1 * sin(TAU * (t - Q.REND) / 4.2) + fl(t, Q.S9, 0.9, 0.5) + fl(t, Q.NAME, 1.1, 0.8) : 0.45 + 2.6 * Math.exp(-(t - Q.REND) / 0.7) + 0.05 * sin(TAU * (t - Q.REND) / 4.2) + fl(t, Q.S9, 0.9, 0.2) + 0.5 * sm5((t - Q.NAME + 0.1) / 0.5);   /* runde 7: perlene er brukt opp etter kuttet, og tennes igjen ved navnet */
    let s = 0.5 + 0.05 * sin(TAU * t / 6.3) + fl(t, Q.EYE, 1.4, 0.3) + fl(t, Q.GO, 1.2, 1.3) + 0.12 * stp(t, Q.GO) + fl(t, Q.TW, 1.0, 1.0) + 0.3 * stp(t, Q.TW, Q.REL) + 0.25 * sm5((t - 24.5) / 1.6) * stp(t, 0, Q.TW);
    for (const e of STEPS) if (e.w) s += fl(t, e.t, 0.7, 0.5 * e.w); return s * (1 - 0.9 * dark(t)) + 1.4 * chL(t) * (0.8 + 0.2 * sin(TAU * t * 2.6)); };   /* ladningen (runde 4): perlene lades i mørket før kuttet */
  /* ringene i vannet: støtene mot døra (fra trappefoten) og fotslagene */
  const IMPC = [29.15, 29.55, 29.85].map((t, i) => [0.5, 20.2, t, 0.35 + 0.15 * i]);   /* ladningen: ringer går ut fra føttene hans */
  const IMP = KNK.map((t, i) => [0, 14.2, t, 0.45 + 0.1 * i]).concat([[0, 14.2, Q.RH, 0.4], [0, 14.2, Q.LH, 0.4], [0, 14.2, Q.H1, 0.7], [0, 14.2, Q.EYE, 0.8], [0, 14.2, Q.S4, 0.9], [0, 14.2, Q.GO, 2.1], [-1.5, 14.2, Q.ST2, 1.2], [0.5, 20.2, Q.DET, 2.8], [0.5, 20.2, Q.DET + 0.3, 1.6]]);
  const impSet = (S, t) => { const U = S.wu.uImp.value; let n = 0; for (let i = S.imp.length - 1; i >= 0 && n < 6; i--) { const e = S.imp[i]; if (t >= e[2] && t - e[2] < 10) U[n++].set(e[0], e[1], e[2], e[3]); } for (; n < 6; n++) U[n].set(0, 0, 0, 0); };
  const flapSet = (S, m, phi) => { m.q.setFromAxisAngle(m.ax, -m.sg * phi); m.matrix.makeRotationFromQuaternion(m.q); const v = S.tv.set(TOP[0], TOP[1], TOP[2]).applyQuaternion(m.q); m.matrix.setPosition(TOP[0] - v.x, TOP[1] - v.y, TOP[2] - v.z); m.matrixWorldNeedsUpdate = true; m.phi = phi; };
  /* et punkt på klaffens kant mot sprekken (høyden h i ro), slik klaffen står nå */
  const flapPt = (S, m, h, out) => out.set(m.sg * 0.02, h, ZD).sub(S.topV).applyQuaternion(m.q).add(S.topV);
  /* hvor åpen sprekken er i høyden h (halve bredden i meter), og om et punkt bak døra synes gjennom den fra kameraet (0–1) */
  const gapAt = (phi, h) => DW * max(0, DH - h) / Math.hypot(DW, DH) * 0.927 * (1 - cos(min(phi, PI * 0.5)));
  const doorSee = (S, p, phi) => { if (p.z >= ZD || !S.don) return 1; const c = S.cpv, k = (c.z - ZD) / (c.z - p.z), x = c.x + (p.x - c.x) * k, y = c.y + (p.y - c.y) * k; if (y < 0 || y > DH) return 0; const g = phi > PI * 0.5 ? DW * (1 - y / DH) : gapAt(phi, y); return c01((g - abs(x)) / 0.5 + 0.5); };

  /* ---------- Verden for hvert bilde ---------- */
  const world = (S, t, o) => { const U = K.U(), u = S.P.u, wu = S.wu, su = S.su, d = o.di == null ? di(t) : o.di, dk = o.dk == null ? dark(t) : o.dk, phi = o.phi == null ? doorA(t) : o.phi, don = o.door == null ? doorOn(t) : o.door, opn = c01((1 - cos(min(phi, 1.7))) / 0.95), a = t - Q.REND, aft = o.aft == null ? (a >= 0 ? 1 - Math.exp(-a / 0.5) : 0) : o.aft, bu = o.door == null ? burst(t) : 0;
    S.uWr.value = o.w == null ? t : o.w; u.uW.value = t; wu.uW.value = t; S.don = don; S.phi = phi;
    const pv = S.root.z + 0.6 < ZD && don ? 0.25 + 0.75 * opn : 1; S.dvis = pv;
    u.uDia.value.set((S.p1.x + S.p2.x) / 2, (S.p1.y + S.p2.y) / 2 + 0.4, (S.p1.z + S.p2.z) / 2 + 0.9, d * pv); u.uDiaR.value = 15;
    const am = (1 - 0.5 * dk) * (o.amb == null ? 1 : o.amb); u.uAmbC.value.setRGB(0.085 * am, 0.105 * am, 0.165 * am); u.uKyC.value.setRGB((0.05 + 0.3 * aft) * am, (0.065 + 0.09 * aft) * am, (0.11 + 0.21 * aft) * am); u.uJt.value.set(0, 0, 0, 0);
    U.uKey.value.set(-0.25, 0.5, -0.83).normalize(); U.uFog.value.set(46, 260, 0.94); U.uGlow.value = 0; S.sky.u.uSk.value.set(0.012, 0.92, 1 - 0.15 * dk, 0.1);
    /* døra: klaffene, veggen, mellomrommet bak, lyset som faller ut, og suget i regnet */
    su.uDoor.value = don ? 1 : 0; S.wall.visible = S.bk.visible = don; for (const m of S.fl) m.visible = don;
    const nd = !OLDK('gdor'); S.bk.material = S.bkM[nd ? 1 : 0]; S.karm.visible = don && nd; for (const m of S.fl) m.geometry = nd ? m.gN : m.gO;
    if (don) { flapSet(S, S.fl[0], phi); flapSet(S, S.fl[1], o.phi == null ? 0.97 * doorA(t - 0.035) : phi); S.sku.uDoorG.value.set((0.55 + 0.9 * opn + 1.2 * bu) * (1 - 0.5 * dk), nd ? 1 : 0, 1 - 0.92 * opn, 0); S.bk.material.uniforms.uBk.value = nd ? 0.7 + 0.35 * opn + 0.5 * bu : 0.62 + 0.25 * opn + 0.7 * bu; }
    S.mist.visible = nd && o.door == null && t > Q.GO && t < Q.DET + 0.5; if (S.mist.visible) { S.mist.material.uniforms.uMt.value = t - Q.GO; S.mist.material.uniforms.uMa.value = (1 - 0.4 * sm5((t - Q.GO - 10) / 5)) * (1 - sm3((t - Q.DET) / 0.45)); }
    let kf = 0; if (o.door == null && t < Q.GO) for (const k of PUSH) kf += fl(t, k, 0.16, 0.45); const dl = don ? (0.12 + 1.5 * Math.pow(opn, 0.8) + 1.4 * bu + kf) * (t > Q.GO + 1.5 ? 1 - 0.45 * sm5((t - Q.GO - 1.5) / 3) : 1) : 0; S.lu.uDr.value.w = o.dl == null ? dl : o.dl; wu.uRf.value.set(0, 7.5, ZD, 0.8 * (o.dl == null ? dl : o.dl)); S.dl = dl;
    S.uSk.value.set(0, 7, ZD - 2, don && o.door == null ? (t < Q.GO ? 0.3 + 0.75 * Math.pow(opn, 0.7) : 0.9 * Math.exp(-(t - Q.GO) / 0.35)) : 0);
    { const a = t - Q.REND; if (o.spl == null && o.door == null && a > 0 && a < 0.56) S.uSk.value.set(CUT0.H[0], CUT0.H[1], CUT0.H[2], 0.5 * sm3(a / 0.12) * (1 - sm3((a - 0.44) / 0.1))); }   /* runde 6: riften suger regnet til seg før rommet revner */
    { const b = t - Q.GO; let kb = -1; if (o.door == null && t < Q.GO) for (const k of PUSH) { const c = t - k; if (c > 0 && c < 0.55) kb = c; }
      const bd = t - Q.DET; if (o.spl == null && o.door == null && bd > 0 && bd < 1.7) S.uBell.value.set(CUT0.H[0], CUT0.H[1], CUT0.H[2], 75 * (1 - Math.exp(-bd / 0.5)));   /* rommet revner: regnet blåses ut i et skall over hele stedet */
      else if (o.door == null && b > 0 && b < 1.5) S.uBell.value.set(0, 5, ZD + 1, 50 * (1 - Math.exp(-b / 0.42))); else if (kb > 0) S.uBell.value.set(0, 7, ZD + 0.5, (6 + 9 * opn) * (1 - Math.exp(-kb / 0.16)) * (1 - sm3((kb - 0.3) / 0.25))); else S.uBell.value.set(0, 0, 0, 0); }   /* lufta som slår ut: et lite puff i regnet for hvert støt, og et stort når døra rives opp */
    /* regnet og vannet */
    wu.uP1.value.set(S.p1.x, S.p1.y, S.p1.z, d * pv); wu.uP2.value.set(S.p2.x, S.p2.y, S.p2.z, d * pv); wu.uRn.value = 1; wu.uGl.value = o.gl == null ? 1 : o.gl; S.imp = o.imp || S.impF; impSet(S, t);
    { const ns = !OLDK('gskaar'); for (const [m, n0, n1] of [[S.flak, 230, 90], [S.flakD, 170, 70]]) { if (!m) continue; m.geometry.instanceCount = n0; m.material.uniforms.uNy.value = ns ? 1 : 0; m.material.uniforms.uSzK.value = ns ? 2.3 : 1; } for (const m of [S.gnist, S.gnistD]) if (m) m.material.uniforms.uPx.value = ns ? 210 : 500; }   /* gnistene: små korn, ikke kuler */
    if (S.flak) { S.flak.material.uniforms.uT.value = t; S.flak.material.uniforms.uT0.value = o.spl == null ? Q.DET : 1e5; S.gnist.material.uniforms.uT0.value = o.spl == null ? Q.DET : 1e5; }
    if (S.flakD) { S.flakD.material.uniforms.uT.value = t; S.flakD.material.uniforms.uT0.value = o.spl == null ? Q.GO : 1e5; S.gnistD.material.uniforms.uT0.value = o.spl == null ? Q.GO : 1e5; }
    for (const m of S.spl) m.material.uniforms.uT0.value = o.spl == null ? m.t0 : 1e5; S.gush.material.uniforms.uT0.value = o.spl == null ? Q.TW : 1e5; S.dust.material.uniforms.uT0.value = o.spl == null ? Q.REND : 1e5;
    rowsAt(S, t, o); cutAt(S, t, o); };
  /* figurens lys: en mørk kropp med smal kant; perlene og linjene er lyset. Bak døra og etter kuttet kommer kanten fra mellomrommet (rosa). */
  const figLook = (S, t, o) => { const U = K.U(), d = o.di, k = o.body == null ? 1 : o.body, rp = o.rimP || 0;
    U.uKeyC.value.setRGB((0.15 + 0.05 * d) * k, (0.17 + 0.035 * d) * k, (0.27 + 0.05 * d) * k); U.uShC.value.setRGB(0.032 * k, 0.036 * k, 0.062 * k); U.uRimK.value = (o.rim == null ? 0.8 : o.rim) + 0.3 * rp; U.uRimC.value.setRGB(mix(0.62, 1, rp), mix(0.69, 0.48, rp), mix(0.87, 0.84, rp));
    S.mP.uniforms.uCrack.value = o.pearl; S.mP.uniforms.uCrackC.value.setRGB(1, 0.42, 0.8); S.mL.uniforms.uCrack.value = o.line; S.mL.uniforms.uCrackC.value.setRGB(1, 0.3, 0.76);
    S.f.eye(0, o.eye === 2 ? 0 : o.eye === 1 ? 0.75 : 0.5, o.eye ? 0.7 + 0.5 * (o.ek || 0) : 0); S.f.set('uFlK', 0);
    /* runde 7 (kontrollen 11.12: «tegn øyelyset i øyet selv»): øyet selv er lyset, rødt som artens, og like sterkt inne i døra og ute i regnet. Ingen C.blob. */
    { const k = OLDK('gperle') || !o.eye ? 0 : c01((o.ek || 0) / 0.6); for (const m of S.f.eyes) m.uniforms.uMul.value.setRGB(mix(1, 1.55, k), mix(1, 0.3, k), mix(1, 0.42, k)); } };

  /* ---------- Figuren ---------- */
  const LINE = (r, g, b) => r - g > 0.14 && b - g > 0.1 ? c01((r - g - 0.1) / 0.2) : 0, PRL = (r, g, b) => r > 0.75 && r - b > 0.1 && g < 0.85 ? 1 : 0;
  const mkFig = (S, K, T) => { const gl = K.model('palkia'); if (!gl) throw new Error('palkia.glb mangler i pakken');
    const f = K.figure(gl, { glow: [[/BodyB1/, PRL], [/BodyA1/, LINE], [/BodyC/, () => 1]] }); S.scene.add(f.root); S.figs.push(f); S.f = f; S.rg = mkRig(T, f); mkFeet(S, T, f);
    const mP = S.mP = f.mats.mask, mL = S.mL = f.mats.mask_BodyA1 || f.mats.mask; for (const m of [mP, mL]) { m.uniforms.uCrack = { value: 0 }; m.uniforms.uCrackC = { value: new T.Color(1, 0.4, 0.8) }; }
    if (f.mats.mask_BodyC) { f.mats.mask_BodyC.uniforms.uCrack = mP.uniforms.uCrack; f.mats.mask_BodyC.uniforms.uCrackC = mP.uniforms.uCrackC; }
    const V = (x, y, z) => new T.Vector3(x, y, z); S.AX = { X: V(1, 0, 0), Y: V(0, 1, 0), Z: V(0, 0, 1) }; S.root = f.root.position;
    S.pr1 = V(2.75, 7.27, 0.59); S.pr2 = V(-2.75, 7.27, 0.59); S.p1 = V(0, 0, 0); S.p2 = V(0, 0, 0); S.e0 = V(0, 10.36, 3.5); S.eyeP = V(0, 11, 4); S.eL0 = V(0.41, 10.36, 3.45); S.eR0 = V(-0.41, 10.36, 3.45); S.enL = V(0, 0, 1); S.enR = V(0, 0, 1); S.eyeL = V(0, 11, 4); S.eyeR = V(0, 11, 4); S.ft = {}; S.v3 = V(0, 0, 0); S.headP = V(0, 11, 3); S.clawL = V(0, 0, 0); S.clawR = V(0, 0, 0);
    S.tg = V(0, 0, 0); S.plv = V(0, 0, 0); S.q1 = new T.Quaternion(); S.eu = new T.Euler(); S.v1 = V(0, 0, 0); S.v2 = V(0, 0, 0); f.set('uKf', [0.42, 0.46, 0.66]); return f; };

  /* ---------- HOLDNINGEN, FØTTENE OG GANGEN (runde 3, Opus 5.5 8.12). Jazz om runde 2: «Han står alt for rakrygget, han skal stå slik som på bilde 6» (det offisielle
     bildet: lent fram, knærne bøyd, armene foran og halen bak), «gangen må være mer smooth», og føttene og hendene var stive som hos Dialga.
     HOLDNINGEN er det offisielle bildets: lent fram fra hofta (ln, s1, s2), knærne bøyd og pekende fram (hoften står lavere: hy), halsen reist og hodet vannrett,
     armene foran brystet med albuene ned og bak og klørne oppe, og halen ut bak som motvekt.
     FØTTENE står flatt. Dreiningen FQ er målt på modellen (work/raids3d/palkia/verktoy/fot.py: den største flaten på fotens skrog ligger på bakken, tåa 8° ut), og
     ankelen står akkurat så høyt at sålen ligger i bakken (FD.h, regnet av modellens egne punkter når figuren lages, mkFeet). En fot som bærer, står helt stille.
     De siste 0,45 s før den letter, ruller den over tåa: hælen løftes og tåa blir liggende (tåleddet står stille). Så svinger den med myk start og stopp, folder seg,
     løfter tåa rett før den lander, og settes ned flatt. I trappa ligger sålen langs trinnkantene. Ingen del av foten går gjennom bakken (loQ).
     GANGEN er en ren funksjon av tiden: kroppen går jevnt, vekten flyttes over foten som står (XB), hoftene og skuldrene dreier mot hverandre, og kroppen synker ned i
     hvert bein som lander og retter seg langsomt opp (sinkS). Halsen, halen, armene og fingrene henger etter (forsinkelser og fjærer). ---------- */
  const ST = G3D.pz484 = { hy: 5.8, ln: 0.32, s1: 0.07, s2: 0.06, nk: -0.35, arc: 0.38, hp: 0.15, fx: 1.55, kx: 0.05, tail: 0.18, curl: 0.07, ax: 2.0, ay: 6.1, az: 3.4, px: 0.15, py: -1, pz: -0.35,
    wp: -0.5, wy: 0.5, wr: 0, spr: 0.7, cu: 0, fin: 0.14, sx: 1.6, sb: 1.3 };
  /* kvaternioner som tall [x, y, z, w] (fotens dreining regnes uten three, så den kan brukes før figuren finnes) */
  const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const qa = (ax, an) => { const s = sin(an / 2); return [ax[0] * s, ax[1] * s, ax[2] * s, cos(an / 2)]; }, qi = q => [-q[0], -q[1], -q[2], q[3]], X1 = [1, 0, 0];
  const qv = (q, v) => { const x = q[0], y = q[1], z = q[2], w = q[3], ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2];
    return [ix * w - iw * x - iy * z + iz * y, iy * w - iw * y - iz * x + ix * z, iz * w - iw * z - ix * y + iy * x]; };
  /* den flate foten (venstre; høyre er speilet), og aksen foten ruller og folder seg om (på tvers av foten) */
  const FQL = [0.3713, -0.125, -0.3133, 0.8651], GA = 8 * RAD, FQ = { L: FQL, R: [FQL[0], -FQL[1], -FQL[2], FQL[3]] }, LAT = { L: [cos(GA), 0, -sin(GA)], R: [cos(GA), 0, sin(GA)] };
  const FD = { h: 1.52, TO: [0.645, 0.096, 0.963], V: [], VT: [], ok: 0 };
  const FEET0 = { L: [1.6, -9.0], R: [-1.6, -7.4] };
  /* stegene: når foten lander (t, på slaget), hvor (ankelen: x, z), svingens lengde (sw) og løft (up). Fire bak døra (vi hører dem og ser perlene komme), ett for hver hånd
     gjennom sprekken, spenntaket (S4), gjennom døra (GO), ned trappa (ST2), stampet i vannet (W1: foten holdes i lufta og slås ned), og to til (W2, W3: han står bredt, med
     venstre fot foran, som på det offisielle bildet). */
  const STEPS = [{ t: Q.T0, f: 'L', x: 1.6, z: -3.8, sw: 1.25, up: 0.75 }, { t: Q.T0 + 2, f: 'R', x: -1.6, z: -0.6, sw: 1.3, up: 0.8 }, { t: Q.T0 + 4, f: 'L', x: 1.6, z: 2.2, sw: 1.3, up: 0.8 },
    { t: Q.RH, f: 'R', x: -1.6, z: 3.0, sw: 1.0, up: 0.45 }, { t: Q.S4, f: 'R', x: -1.62, z: 3.6, sw: 0.9, up: 0.5 }, { t: Q.GO, f: 'L', x: 1.6, z: 7.0, sw: 0.85, up: 0.9, dust: 1 },
    /* runde 5 (Jazz: «Vet ikke om det er farta er så treg også. Og måten han går ut av portealen på også»): ett steg på hvert slag i låta, med raske svinger */
    { t: Q.GO + 1, f: 'R', x: -1.6, z: 9.6, sw: 0.9, up: 0.75 }, { t: Q.ST2, f: 'L', x: 1.6, z: 12.3, sw: 0.8, up: 0.7, dust: 1 }, { t: Q.ST2 + 1, f: 'R', x: -1.62, z: 13.5, sw: 0.75, up: 0.55 },
    { t: Q.W1, f: 'L', x: 1.62, z: 15.2, sw: 0.95, up: 1.0, hold: 1, w: 1.7, dk: 0.26 }, { t: Q.W1 + 1, f: 'R', x: -1.62, z: 17.0, sw: 0.8, up: 0.65, w: 0.7 },
    { t: Q.W2, f: 'L', x: 1.62, z: 18.6, sw: 0.8, up: 0.65, w: 1.0 }, { t: Q.W2 + 1, f: 'R', x: -1.62, z: 19.2, sw: 0.75, up: 0.5, w: 0.6 }, { t: Q.W3, f: 'L', x: 1.62, z: 21.0, sw: 0.8, up: 0.6, w: 0.8 }];
  const gnd = z => z < 9 ? 0 : z < 13.95 ? -3 * (z - 9) / 4.95 : SP.NAVE;   /* grunnen under kroppen: en jevn rampe over trappa */
  const NOS = 0.25 / 0.45, GP = Math.atan(NOS), onSt = z => z > 9.5 && z < 13.7, tread = z => z < 9 ? 0 : z < 13.95 ? -0.25 * (floor((z - 9) / 0.45) + 1) : SP.NAVE;   /* trappa: 12 trinn à 0,25 × 0,45 m fra z = 9 */
  const HO = 0.45, ARL = 0.5, HOV = 1.5, PLG = 0.2;   /* hælen løftes de siste 0,45 s til 0,5 rad; stampet: foten holdes 1,5 m over bunnen og slås ned på 0,2 s */
  /* der en fot står: ankelen (A) og hvor mye sålen heller med grunnen (gp, tåa ned) */
  const plant = (f, x, z) => { const h = FD.h; return onSt(z) ? { A: [x, h / cos(GP) - NOS * (z - 9), z], gp: GP } : { A: [x, tread(z) + h, z], gp: 0 }; };
  /* en fot som står, og rullen over tåa (a): tåleddet står stille, foten dreies om det, og tåa blir liggende */
  const standS = (f, P, a) => { const qg = qm(qa(X1, P.gp), FQ[f]); if (!a) return { A: P.A, q: qg, qt: qg, air: 0 };
    const sg = f === 'L' ? 1 : -1, Tg = qv(qg, [sg * FD.TO[0], FD.TO[1], FD.TO[2]]), R = qa(qv(qa(X1, P.gp), LAT[f]), a), d = qv(R, Tg);
    return { A: [P.A[0] + Tg[0] - d[0], P.A[1] + Tg[1] - d[1], P.A[2] + Tg[2] - d[2]], q: qm(R, qg), qt: qg, air: 0 }; };
  /* det laveste punktet på foten og tåa under ankelen, for fotens og tåas dreining (modellens egne punkter, et grovt skrog) */
  const loQ = (f, q, qt) => { const sg = f === 'L' ? 1 : -1, tj = qv(q, [sg * FD.TO[0], FD.TO[1], FD.TO[2]]); let m = 1e9;
    for (const v of FD.V) m = min(m, qv(q, [sg * v[0], v[1], v[2]])[1]); for (const v of FD.VT) m = min(m, tj[1] + qv(qt, [sg * v[0], v[1], v[2]])[1]); return -m; };
  /* svingen: fra tåa slapp til neste avtrykk. pp = fotens helling (tåa ned +), bb = tåas bøy mot foten. Stampet (hold): løftes høyt, holdes og slås ned flatt. */
  const swingS = (f, t, s, lite) => { const u = c01((t - s.t + s.sw) / s.sw), R0 = s.R0, A1 = s.P1.A; let x, y, z, pp, bb;
    if (!s.hold) { const e = sm5(u), w = Math.pow(u, 0.85); x = mix(R0.A[0], A1[0], e); z = mix(R0.A[2], A1[2], e); y = mix(R0.A[1], A1[1], sm5(c01((u - 0.08) / 0.84))) + s.up * 4 * w * (1 - w); pp = s.PP(u); bb = s.PB(u); }
    else { /* stampet: kneet løftes høyt og foten holdes foran kroppen (følger den mens den går fram), så slås den ned der den skal stå */
      const u1 = 0.42, u2 = 1 - PLG / s.sw, hov = tt => [min(A1[2] - 0.3, ZB(tt) + zMod(tt) + 1.6), max(A1[1] + HOV, YG(tt) + ST.hy - 3.1)], H = hov(t);
      if (u < u1) { const a = u / u1, w = Math.pow(a, 0.8), e = sm5(a); x = mix(R0.A[0], A1[0], e); z = mix(R0.A[2], H[0], e); y = mix(R0.A[1], H[1], sm5(c01((a - 0.1) / 0.9))) + 1.2 * w * (1 - w); pp = mix(s.a0, 0.38, sm5(a)); bb = mix(-s.a0, 0.12, sm3(a / 0.6)); }
      else if (u < u2) { const a = (u - u1) / (u2 - u1); x = A1[0]; z = H[0]; y = H[1] + 0.16 * sin(PI * a) * (1 - 0.3 * a) + 0.3 * sm3((a - 0.45) / 0.55); pp = 0.38 - 0.1 * sm3(a) + 0.03 * sin(TAU * a * 2.2); bb = 0.12 - 0.05 * sm3(a); }
      else { const a = (u - u2) / (1 - u2), H2 = hov(s.t - PLG); x = A1[0]; z = mix(H2[0], A1[2], sm3(a)); y = mix(H2[1] + 0.3, A1[1], a * a); pp = 0.28 * (1 - a * a); bb = 0.07 * (1 - a); } }
    const gq = qa(X1, mix(s.P0.gp, s.P1.gp, sm3(u))), L = qv(gq, LAT[f]), qg = qm(gq, FQ[f]), q = qm(qa(L, pp), qg), qt = qm(qa(L, pp + bb), qg);
    /* aldri gjennom bakken (ikke rett ved et trinn i trappa, der sålen skal ligge langs kantene) */
    const cl = (onSt(s.P0.A[2]) ? sm3(c01(u / 0.25)) : 1) * (onSt(A1[2]) ? 1 - sm3(c01((u - 0.75) / 0.25)) : 1); if (cl > 0 && !lite) y += cl * max(0, tread(z) + loQ(f, q, qt) - y);
    return { A: [x, y, z], q, qt, air: 1 }; };
  const footS = (f, t, lite) => { let P = FD.P0[f], nx = null;
    for (const s of STEPS) { if (s.f !== f) continue; if (t < s.t - s.sw) { nx = s; break; } if (t >= s.t) { P = s.P1; continue; } return swingS(f, t, s, lite); }
    return standS(f, P, nx ? nx.a0 * sm3((t - (nx.t - nx.sw - HO)) / HO) : 0); };
  /* stegenes faste tall, når foten er målt: der foten står før og etter, hvor langt (k: korte steg løftes lavere og ruller mindre), rullen, svingens kurver og hvor dypt kroppen synker */
  let WHF = null;
  const prepFeet = () => { FD.P0 = { L: plant('L', FEET0.L[0], FEET0.L[1]), R: plant('R', FEET0.R[0], FEET0.R[1]) }; const last = { L: FEET0.L, R: FEET0.R };
    for (const s of STEPS) { const p = last[s.f], d = Math.hypot(s.x - p[0], s.z - p[1]); s.P0 = plant(s.f, p[0], p[1]); s.P1 = plant(s.f, s.x, s.z); s.k = c01(d / 2.6); s.a0 = ARL * s.k; s.R0 = standS(s.f, s.P0, s.a0);
      s.PP = spl([[0, s.a0], [0.2, s.a0 + 0.22 * s.k], [0.55, 0.1 * s.k], [0.86, -0.15 * s.k], [1, 0]]); s.PB = spl([[0, -s.a0], [0.3, 0.02], [0.5, 0.12 * s.k], [0.84, -0.12 * s.k], [1, 0]]);
      s.dk = s.hold ? 0.42 : onSt(s.z) ? 0.3 : 0.22 * (0.35 + 0.65 * s.k); last[s.f] = [s.x, s.z]; } WHF = null; FD.ok = 1; };
  /* føttene: modellens egne punkter for fotbenet og tåa (figurens ramme i hvile, fra leddet), og et grovt skrog av dem: punktet lengst ut i hver av 64 retninger */
  const mkFeet = (S, T, f) => { const N = S.rg.N, inv = new T.Matrix4().copy(f.root.matrixWorld).invert(), VS = { LFootSub: [], LToe: [] }, seen = new Set(), v = new T.Vector3();
    f.root.updateMatrixWorld(true);
    f.root.traverse(o => { if (!o.isSkinnedMesh || seen.has(o.geometry)) return; seen.add(o.geometry); const g = o.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, B = o.skeleton.bones;
      for (let i = 0; i < P.count; i++) { let bi = -1, bw = 0; for (let k = 0; k < 4; k++) { const w = SW.getComponent(i, k); if (w > bw) { bw = w; bi = SI.getComponent(i, k); } } const n = B[bi] && bn(B[bi].name); if (!VS[n]) continue;
        v.fromBufferAttribute(P, i); if (o.applyBoneTransform) o.applyBoneTransform(i, v); else o.boneTransform(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv).sub(N[n].p); VS[n].push([v.x, v.y, v.z]); } });
    const hull = A => { const o = new Set(); for (let i = 0; i < 64; i++) { const y = 1 - 2 * (i + 0.5) / 64, r = Math.sqrt(1 - y * y), ph = i * 2.39996, d = [r * cos(ph), y, r * sin(ph)]; let b = -1, bv = -1e9;
      A.forEach((p, j) => { const s = p[0] * d[0] + p[1] * d[1] + p[2] * d[2]; if (s > bv) { bv = s; b = j; } }); if (b >= 0) o.add(b); } return [...o].map(j => A[j]); };
    if (!VS.LFootSub.length || !VS.LToe.length) { prepFeet(); return; }
    FD.TO = [N.LToe.p.x - N.LFootSub.p.x, N.LToe.p.y - N.LFootSub.p.y, N.LToe.p.z - N.LFootSub.p.z]; FD.V = hull(VS.LFootSub); FD.VT = hull(VS.LToe); FD.h = loQ('L', FQL, FQL); prepFeet(); };

  /* ---------- Kroppen i gangen: z, x (vekten over støttefoten), giringen (hoften følger svingbeinet) og grunnen under den ---------- */
  const ZB0 = spl([[-1.2, -8.2], [Q.T0, -5.6], [1.7, -3.9], [Q.T0 + 2, -2.2], [3.7, -0.6], [Q.T0 + 4, 0.8], [5.7, 2.0], [Q.RH, 2.45], [7.6, 2.6], [12.0, 2.65], [Q.S4, 3.25], [13.6, 3.45], [Q.GO, 5.2], [15.25, 6.6], [Q.GO + 1, 7.9], [16.24, 9.2], [Q.ST2, 10.4], [17.24, 11.5], [Q.ST2 + 1, 12.4], [18.3, 13.0, 0.7], [Q.W1, 13.7], [19.24, 14.8], [Q.W1 + 1, 15.9], [20.24, 16.9], [Q.W2, 17.8], [21.24, 18.4], [Q.W2 + 1, 18.9], [22.24, 19.3], [Q.W3, 19.6], [23.6, 19.95]]);
  /* runde 6 (Jazz: «gangen må bedre», «mer elegante»): hofta glir jevnt framover i gangen (farten glattes over 0,6 s; føttene står der de sto), i stedet for å stoppe og starte i hvert steg */
  const ZB = t => { const k = sm3((t - Q.GO + 0.2) / 0.6) * (1 - sm3((t - 23.9) / 0.6)); if (k <= 0) return ZB0(t); const v = ZB0(t); return v + k * ((ZB0(t - 0.3) + 2 * ZB0(t - 0.15) + 3 * v + 2 * ZB0(t + 0.15) + ZB0(t + 0.3)) / 9 - v); };
  const XB = spl([[-1, -0.45], [0.55, -0.45], [1.5, 0.45], [2.6, 0.45], [3.5, -0.45], [4.6, -0.45], [5.6, 0.4], [6.6, 0.4], [7.7, 0], [11.6, 0], [12.25, 0.42], [12.9, 0.3], [13.7, -0.5], [14.5, -0.4], [15.04, 0.4], [16.04, -0.4], [17.04, 0.38], [18.0, -0.5], [18.6, -0.45], [19.04, 0.45], [20.04, -0.38], [21.04, 0.36], [22.04, -0.3], [23.04, 0.2], [23.8, 0.1]]);
  const YAW = spl([[-0.6, 0], [Q.T0, -0.13, 0], [Q.T0 + 2, 0.13, 0], [Q.T0 + 4, -0.13, 0], [Q.RH, 0.1, 0], [7.8, 0], [12.0, 0], [Q.S4, 0.1, 0], [13.5, 0.02], [Q.GO, -0.14, 0], [Q.GO + 1, 0.12, 0], [Q.ST2, -0.12, 0], [Q.ST2 + 1, 0.12, 0], [Q.W1, -0.16, 0], [Q.W1 + 1, 0.11, 0], [Q.W2, -0.11, 0], [Q.W2 + 1, 0.08, 0], [Q.W3, -0.06, 0], [23.7, -0.03]]);   /* hoften dreier mot svingbeinet, med myk vending ved hvert fotslag */
  const YG = spl([[Q.GO + 0.5, 0], [Q.ST2, -0.6], [17.7, -1.4], [Q.W1 + 0.1, -2.7], [19.8, -3]]);
  const walkK = t => (1 - sm5((t - 5.4) / 1.6)) + sm5((t - 13.4) / 1.2) * (1 - sm5((t - 22.6) / 1.4));   /* 1 mens han går */
  /* runde 6 (Jazz: «hele kroppen følger bevegelsene»): gangens bølge. wv svinger én gang per to steg (side til side), wv2 én gang per steg (opp og ned); d er forsinkelsen
     for leddet, så hofta leder og ryggen, skuldrene, halsen, hodet, halen og finnene kommer etter hverandre. */
  const wg = t => sm5((t - Q.GO + 0.1) / 0.9) * (1 - sm5((t - 22.7) / 1.3)), wv = (t, d) => wg(t) * cos(PI * (t - Q.GO - d)), wv2 = (t, d) => wg(t) * cos(TAU * (t - Q.GO - d));
  /* hoftens helling (fram +) over standen: lent inn mot døra og inn i hvert støt, bak når han trekker seg tilbake (BACK), fram gjennom døra og i stampet, fram når han strekker seg etter rommet */
  const LNA = spl([[0, -0.02], [5.5, 0.0], [Q.RH - 0.3, 0.06], [Q.H1 - 0.35, -0.02], [Q.H1 + 0.12, 0.1], [Q.S3, 0.06], [Q.EYE - 0.35, 0.14], [Q.S4 - 0.45, 0.07], [Q.S4 + 0.15, 0.14], [Q.BACK + 0.25, -0.12], [Q.GO + 0.34, 0.13], [15.7, 0.03], [16.2, -0.05], [Q.ST2, 0.02], [17.6, 0.05], [18.5, -0.06], [Q.W1 + 0.1, 0.14], [19.8, 0.03], [22.6, 0.01], [23.6, -0.02], [Q.S7, -0.01], [24.3, 0], [25.9, 0.1], [Q.TW - 0.4, 0.06], [Q.TW + 0.15, -0.02], [Q.REL, 0.02], [28.6, 0]]);
  const HIPX = 1.30, HIPD = 1.58, LEGL = 4.17, GT0 = -1.5, GT1 = 25, GDT = 1 / 90;
  const lnT = t => ST.ln + LNA(t) + 0.04 * walkK(t);
  const hipLim = t => { const zb = ZB(t) + zMod(t), xb = XB(t), yw = YAW(t), ln = lnT(t), hz = -HIPD * sin(ln); let m = 1e9;
    for (const f of ['L', 'R']) { const sg = f === 'L' ? 1 : -1, F = footS(f, t), A = F.A, dh = Math.hypot(A[0] - xb - sg * HIPX * cos(yw) - hz * sin(yw), A[2] - zb + sg * HIPX * sin(yw) - hz * cos(yw)), r = (F.air ? 0.965 : 0.94) * LEGL;
      m = min(m, A[1] + Math.sqrt(max(1.2, r * r - dh * dh))); } return m + HIPD * cos(ln); };   /* hoftene sitter 1,58 m under Waist og følger hellingen */
  /* hoftens høyde (Waist i verden): standens høyde, men aldri høyere enn beina rekker, jevnet ut */
  const mkWH = () => { const n = Math.ceil((GT1 - GT0) / GDT), raw = new Float64Array(n + 1); for (let i = 0; i <= n; i++) { const t = GT0 + i * GDT; raw[i] = min(ST.hy - 0.08 * walkK(t) + YG(t), hipLim(t)); }
    let a = raw; for (let p = 0; p < 2; p++) { const b = new Float64Array(n + 1), w = 13; for (let i = 0; i <= n; i++) { let s = 0, c = 0; for (let j = max(0, i - w); j <= min(n, i + w); j++) { s += a[j]; c++; } b[i] = s / c; } a = b; }
    for (let i = 0; i <= n; i++) a[i] = min(a[i] - 0.03, raw[i]); return t => { const x = c01((t - GT0) / (n * GDT)) * n, i = min(n - 1, floor(x)); return mix(a[i], a[i + 1], x - i); }; };
  const WH = t => (WHF || (WHF = mkWH()))(t);
  /* kroppen synker ned i beinet som lander, og retter seg langsomt opp (etter slaget, aldri før) */
  const SINK = a => { if (a <= 0) return 0; const u = 1 - Math.exp(-a / 0.11); return u * u * u * Math.exp(-a / 0.5) * 2.2; }, sinkS = (t, d) => { let s = 0; for (const e of STEPS) { const a = t - e.t - (d || 0); if (a > 0 && a < 3) s += (e.dk || 0.13) * SINK(a); } return s; };
  const dipS = (t, d) => sinkS(t, d) / 0.3;
  const zMod = t => { let s = 0; for (const e of STEPS) { const a = t - e.t + 0.1; if (a > 0 && a < 4) s -= (e.hold ? 0.1 : 0.09 * (e.k == null ? 1 : e.k)) * (a / 0.35) * (a / 0.35) * Math.exp(2 * (1 - a / 0.35)); } return s * walkK(t); };   /* bremsen i hvert steg (null til sammen) */   /* det samme som et tall rundt 1 (til halsen, halen og armene) */
  /* armenes sving i gangen: armen går fram med foten på motsatt side, litt etter (en fjær) */
  const BODY = t => FD.ok ? [XB(t), WH(t) - sinkS(t), ZB(t) + zMod(t)] : [0, 0, 0], ALAG = X.follow(BODY, { f: 1.35, z: 0.38, t0: -2 });   /* der kroppen er, og en fjær som henger etter (armene får forskjellen) */
  const ASW = X.follow(t => { const k = walkK(t); if (k < 0.01 || !FD.ok) return [0, 0]; const zb = ZB(t), l = footS('L', t, 1).A[2] - zb, r = footS('R', t, 1).A[2] - zb; return [k * r * 0.2, k * l * 0.2]; }, { f: 1.1, z: 0.55, t0: -2 }), AWD = X.follow(t => ASW(t), { f: 1.0, z: 0.6, t0: -2 });   /* AWD: håndleddet henger etter armsvingen */

  /* ---------- Skuespillet. Hver bevegelse er et arbeid vi ser følgen av: klørne åpner døra, foten bøyer gulvet, hånda vrir skipet, armen kutter. ---------- */
  /* SPACIAL REND (runde 3: «alt for stiv»): slaget går fra hofta og ryggen gjennom skulderen og armen. Oppspillet (28,5–29,7) vrir hele kroppen: vekten over på høyre fot,
     hoften og brystet dreid bort, ryggen bøyd bakover, høyre arm høyt opp og bak og venstre arm fram mot målet. Holdet (til SL) lever: pusten, et skjelv i armen,
     klørne som spennes. Bruddet går ledd for ledd (WD: hofta først, så ryggen, brystet, skulderen, armen og hånda), vekten kastes over på venstre fot i et dypt utfall,
     og etterklangen er et skjelv som vandrer gjennom kroppen og halen. Så reiser han seg langsomt til holdningen (recK). */
  /* RUNDE 4 (Jazz: «hadde vært tøft om han hadde ladet litt opp og så hadde hele bevegelsen gått raskere»): LADNINGEN (28,9–30,0): han samler seg, kroppen synker, høyre arm
     trekkes ned og bak til hofta med knyttet klo, perlene og armen lades, og hodet senkes mot målet. OPPSPILLET (30,0–30,32) er kort: armen slynges opp og bak hodet mens kroppen
     reiser seg og vrir seg bort. TOPPEN (til bruddet) skjelver av full ladning. BRUDDET går ledd for ledd som før, men raskere og hardere (SK, WD). */
  const SL = Q.REND - 0.1, CH0 = 28.55, WU0 = 29.92, WD = { hip: -0.11, s1: -0.08, s2: -0.05, head: -0.04, sh: -0.025, arm: 0, hand: 0.02, fing: 0.035, tail: -0.1, larm: -0.05, drop: -0.05 }, SK = { hip: 17, s1: 21, s2: 25, head: 22, sh: 28, arm: 34, hand: 40, fing: 42, tail: 17, larm: 25, drop: 14 };
  /* runde 5 (Jazz: «rett før han tar special rend. Det skjer for lite»): ladningen går som en bølge opp gjennom kroppen, hofta først og hodet sist */
  const CD = { hip: 0, s1: 0.06, s2: 0.12, sh: 0.14, larm: 0.16, head: 0.22, tail: 0.1 };
  const chA = t => sm5((t - CH0) / 1.0), chK = t => chA(t) * (1 - sm5((t - WU0) / 0.32)), chL = t => t < Q.REND ? sm3((t - CH0) / 1.3) : 0;   /* ladningen: stillingen (chK) og lyset i perlene og armen (chL) */
  const wuK = t => sm5((t - WU0) / 0.32) * (1 + 0.08 * sm3((t - WU0 - 0.32) / 0.2) + 0.1 * sm3((t - SL + 0.26) / 0.18)), slK = (t, d, k) => { const a = (t - SL - (d || 0)) * (k || 24); return a <= 0 ? 0 : 1 - (1 + a + a * a / 2) * Math.exp(-a); }, recK = t => sm5((t - (Q.REND + 1.3)) / 2.9);
  const dip = (t, d) => { const a = t - Q.REND - (d || 0); return a < 0 ? 0 : (1 - Math.exp(-a / 0.05)) * Math.exp(-3.2 * a) * sin(8.5 * a); };
  const wuJ = (t, k) => wuK(t) * (1 - slK(t, WD[k], SK[k])), slJ = (t, k) => slK(t, WD[k], SK[k]) * (1 - recK(t)), chJ = (t, k) => chK(t - (CD[k] || 0)) * (1 - slK(t, WD[k], SK[k]));   /* oppspillet og slaget for ett ledd (med leddets forsinkelse) */
  /* hendene på døra: høyden de tar i, når de kommer gjennom sprekken, og når de slipper */
  const DH_ = { R: [7.3, Q.RH, 5.5], L: [8.2, Q.LH, 6.5] }, wDoor = (sd, t) => sm3((t - DH_[sd][2]) / 0.9) * (1 - sm3((t - (Q.GO + 0.04)) / 0.22)), thru = (sd, t) => sm3((t - (DH_[sd][1] - 0.3)) / 0.32), fling = t => sm3((t - Q.GO - 0.04) / 0.18) * (1 - sm3((t - Q.GO - 0.3) / 0.75));
  const pushK = t => { let s = 0; for (const k of [Q.H1, Q.EYE, Q.S4]) { const a = t - k + 0.3; if (a > 0) s += sm3(a / 0.3) * Math.exp(-max(0, a - 0.3) / 0.7); } return s; };   /* han legger vekten i døra på hvert av de tre store støtene (myk start, toppen på slaget) */   /* han legger vekten i døra på hvert av de tre store støtene */
  /* venstre hånd: strekkes fram (rch), åpnes, griper (grp), vrir (TWH: hånda går litt foran verden) og slipper (REL) */
  const rch = t => sm5((t - 24.3) / 1.5) * (1 - sm5((t - (Q.REL + 0.05)) / 1.0)), grp = t => sm3((t - 26.3) / 0.28) * (1 - sm3((t - Q.REL) / 0.22));
  const TWH = X.follow(t => t < Q.TW - 0.45 ? 0 : t < Q.TW ? -0.12 * sm3((t - Q.TW + 0.45) / 0.4) : t < Q.REL ? 1 : 0, { f: 2.3, z: 0.5, t0: Q.TW - 1 });
  const effort = t => sm3((t - Q.TW + 0.1) / 0.3) * (1 - sm3((t - Q.REL) / 0.15)), relK = t => { const a = t - Q.REL; return a < 0 ? 0 : (1 - Math.exp(-a / 0.05)) * Math.exp(-3.5 * a) * sin(9 * a); };   /* kraften i vridningen, og rekylen når han slipper */
  /* høyre hånds bane i slaget (figurens ramme over grunnen han står på): fra brystet opp og bak (RU), og ned over kroppen langs kuttets linje (RC1, RC2) til lavt på venstre side (RD) */
  const R0 = [-2.1, 7.0, 4.3], RH = [-3.1, 4.7, -0.5], RW1 = [-4.4, 9.8, 1.8], RU = [-4.1, 11.7, -1.3], RC1 = [-3.4, 13.4, 2.4], RC2 = [0.7, 8.4, 6.2], RD = [2.0, 4.4, 4.4];
  const bez3 = (a, b, c, d, u) => { const v = 1 - u; return a.map((x, i) => v * v * v * x + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]); };
  const rArm = t => { const w = wuK(t), s = slK(t, WD.arm, SK.arm), r = recK(t), ck = lerp3(R0, RH, chA(t)), up = w > 0 ? bez(ck, RW1, RU, min(1, w)) : ck; return s > 0 ? lerp3(bez3(up, RC1, RC2, RD, s), R0, r) : up; };
  const TAIL = ['Tail1', 'Tail2', 'Tail3', 'Tail4', 'Tail5', 'Tail6'], FNG = [['A', -1], ['B', -0.5], ['C', 0], ['D', 0.5], ['E', 1]];
  /* halen svinger mot hoften (motvekt) og får skjelvet fra stegene, stampet, vridningen og slaget; tuppen kommer sist */
  const tailD = t => { const w = wuJ(t, 'tail'), s = slJ(t, 'tail'), st = 1 - walkK(t), pz = (t0, d) => { const a = t - t0; return a <= 0 ? 0 : sm3(a / 0.15) * Math.exp(-max(0, a - 0.15) / d); }, fk = pz(Q.S9, 0.5) - pz(Q.NAME, 0.5); return [0.07 * dipS(t, 0.05) + 0.09 * wv2(t, 0.45) + 0.12 * chJ(t, 'tail') - 0.1 * w + 0.16 * s + 0.16 * dip(t, 0.1) + 0.06 * relK(t) + 0.05 * st * sin(TAU * t / 5.2 + 1), -1.5 * YAW(t) + 0.04 * sin(TAU * t / 7.3) + 0.09 * st * sin(TAU * t / 6.1) + 0.22 * fk + 0.38 * w - 0.62 * s + 0.22 * TWS(t) - 0.1 * effort(t) + 0.3 * chJ(t, 'tail') * sin(TAU * (t - CH0) * 0.8), 0]; };
  const TCH = X.chain({ bones: TAIL, drive: tailD, f: 0.8, fo: 0.84, z: 0.4, lim: 0.6, t0: -1 }), TCH7 = X.chain({ bones: TAIL, drive: tailD, f: 1.2, fo: 1.0, z: 0.7, lim: 0.6, t0: -1 }),   /* runde 7 (gjennomgangen: haletuppen sto stille i 4,4 s av gangen, og kom 1,7 s etter slaget; kontrollen 11.12: «bare etterslepet legges på Tail1»): kjeden gir bare hvor langt hvert ledd henger etter, så drivet selv (svingen mot hoftene, pisken i slaget) kom aldri fram. Nå legges drivet på Tail1 (i pose), og kjeden er stilt etter KORT (fo = 1, z = 0,7), så tuppen følger noen bilder etter roten */ SHY = X.follow(t => -0.75 * YAW(t), { f: 0.9, z: 0.7, t0: -1 });   /* skuldrene dreier mot hoften, litt etter */
  /* halsen og hodet: hodet holder blikket, halsen henger etter kroppen (nikker med hvert steg og hvert slag); blikket følger det han gjør */
  const NECK = spl([[0, 0.02], [Q.S2, 0.02], [Q.S3 + 0.4, 0.1], [Q.S4, 0.08], [Q.BACK + 0.2, -0.1], [Q.GO + 0.4, 0.06], [15.95, -0.05], [Q.S7, -0.03], [29.0, -0.04], [WU0, 0.02], [WU0 + 0.3, -0.16], [Q.REND + 0.4, -0.04], [Q.REND + 2.6, 0.0]]);   /* halsens base: senket i ladningen, reist i oppspillet, og tilbake i buen etterpå */
  const headT = t => t < Q.S2 ? [-0.07, 0] : t < Q.S3 ? [0, 0.1] : t < Q.S4 ? [0.2, 0.03] : t < Q.GO ? [0.03, 0] : t < 15.9 ? [-0.2, 0] : t < 17.2 ? [-0.04, 0.22] : t < Q.W1 ? [0.24, -0.05] : t < Q.W3 ? [0.1, 0] : t < Q.S7 ? [0.3, 0.03] : t < Q.S8 ? [0.18, 0.1] : t < WU0 ? [0.14, -0.08] : t < SL ? [-0.12, -0.18] : t < Q.REND + 1.8 ? [0.3, 0.06] : t < 34.9 ? [0.05, 0] : t < 37.0 ? [-0.3, 0.3] : t < Q.NAME - 0.3 ? [0.06, 0.42] : [0.1, -0.04];
  const HSP = X.follow(headT, { f: 0.7, z: 0.72, t0: 0 }), JSP = X.follow(t => t >= SL + 0.07 ? (t < Q.REND + 1.9 ? 1 : 0.06) : t >= Q.GO && t < Q.GO + 0.9 ? 0.35 : 0, { f: 5, z: 0.8, t0: Q.GO - 0.5 });
  const NCH = X.chain({ bones: ['Neck1', 'Neck2', 'Neck3', 'Head'], drive: t => [0.16 * dipS(t, 0.07) + 0.25 * (slJ(t, 's2') - slJ(t, 'head')) + 0.15 * dip(t, 0.06) + 0.08 * relK(t), -0.45 * (YAW(t) - YAW(t - 0.12)), 0], f: 0.9, fo: 0.9, z: 0.6, lim: 0.18, t0: -1 });
  /* fingrene: hver finger følger hånda litt etter den forrige (en bølge fra A til E), og klørne spennes og slappes langsomt når hånda hviler */
  const FLX = (t, i, sd) => 0.08 * sin(TAU * t / 2.3 + i * 1.1 + (sd === 'L' ? 0 : 2.1)) + 0.04 * sin(TAU * t / 0.93 + i * 2.3 + (sd === 'L' ? 1 : 0)) - 0.12 * dipS(t, 0.04 + 0.02 * i);
  const handK = (sd, t) => { const sg = sd === 'L' ? 1 : -1, w = wuJ(t, 'fing'), s = slJ(t, 'fing'), fg = fling(t), wd = wDoor(sd, t), th = thru(sd, t), pk = pushK(t);
    let spr = ST.spr + 0.4 * fg + 0.2 * wd * th - 0.12 * wd * th * pk, cu = ST.cu - 0.2 * fg + 0.42 * wd * th + 0.2 * wd * th * pk;
    if (sd === 'L') { const rc = rch(t), gp = grp(t), ef = effort(t); spr += 0.42 * rc * (1 - gp) - 0.1 * gp; cu += -0.2 * rc * (1 - gp) + 0.9 * gp + 0.12 * ef - 0.35 * max(0, relK(t)); spr += 0.15 * w - 0.2 * s; cu += 0.12 * s; }
    else { const c = chK(t); spr += 0.38 * w + 0.15 * s - 0.3 * c; cu += 0.65 * c + 0.12 * c * sin(TAU * t * 2.6) + -0.15 * w - 0.25 * s * (1 - sm3((t - Q.REND - 0.25) / 0.5)) + 0.35 * s * sm3((t - Q.REND - 0.25) / 0.5); }
    return [spr, cu]; };
  const HKL = X.follow(t => handK('L', t), { f: 2.6, z: 0.45, t0: -1 }), HKR = X.follow(t => handK('R', t), { f: 2.6, z: 0.45, t0: -1 });

  const pose = (S, t) => { if (!FD.ok) return; const rg = S.rg, AX = S.AX, z = ST, test = z.zb != null, b = sin(TAU * t / 5.2), tg = S.tg, pl = S.plv; rg.reset();
    const wk = test ? 0 : walkK(t), yw = test ? 0 : YAW(t), sy = test ? 0 : SHY(t), ds = test ? 0 : dipS(t, 0), tl = (OLDK('ghale') ? TCH : TCH7).at(t), nl = NCH.at(t), h = test ? [0, 0] : HSP(t), as = test ? [0, 0] : ASW(t);
    /* slaget, ledd for ledd: oppspillet (w…) og slaget (s…) for hofta, ryggen, brystet, hodet, skulderen og armen; etterklangen (d…) */
    const cH = test ? 0 : chJ(t, 'hip'), c1 = test ? 0 : chJ(t, 's1'), c2 = test ? 0 : chJ(t, 's2'), wH = test ? 0 : wuJ(t, 'hip'), sH = test ? 0 : slJ(t, 'hip'), sD = test ? 0 : slJ(t, 'drop'), up = test ? 0 : sH * (1 - sD), w1 = test ? 0 : wuJ(t, 's1'), s1 = test ? 0 : slJ(t, 's1'), w2 = test ? 0 : wuJ(t, 's2'), s2 = test ? 0 : slJ(t, 's2'), wS = test ? 0 : wuJ(t, 'sh'), sS = test ? 0 : slJ(t, 'sh');
    const d0 = test ? 0 : dip(t, 0), d1 = test ? 0 : dip(t, 0.05), hl = test ? 0 : sm3((t - CH0 - 0.3) / 0.5) * (1 - slK(t, WD.hip, SK.hip)), tr = hl * 0.6 * sin(TAU * t * 7.3) * sin(TAU * t * 1.7), bh = hl * 1.6 * sin(TAU * ((t - 29.2) / 1.0 + 0.18 * (t - 29.2) * (t - 29.2))), ab = test ? 0 : sm3((t - Q.REND - 0.5) / 0.5) * (1 - sm5((t - Q.REND - 3.2) / 1.6)) * sin(TAU * (t - Q.REND - 0.5) / 1.05);   /* holdet: skjelvet og den tunge pusten (1,25 s); etter slaget puster han tungt */   /* holdet: skjelvet i armen */
    const rc = test ? 0 : rch(t), tw = test ? 0 : TWS(t), twh = test ? 0 : TWH(t), gp = test ? 0 : grp(t), ef = test ? 0 : effort(t), rl = test ? 0 : relK(t), pk = test ? 0 : pushK(t), fg = test ? 0 : fling(t);
    const zb = test ? z.zb : ZB(t) + zMod(t), xb = test ? 0 : XB(t) + 0.09 * (1 - walkK(t)) * sin(TAU * t / 4.3), base = test ? z.hy + gnd(z.zb) : WH(t), wy = base - 5.393 + 0.04 * b - (test ? 0 : sinkS(t) + 0.07 * wg(t) * (0.5 + 0.5 * cos(TAU * (t - Q.GO)))) - 0.55 * cH + 0.38 * wH - 0.7 * sD + 0.22 * up + 0.15 * d0 + 0.07 * bh + 0.05 * ab + (test ? 0 : 0.2 * sin(PI * recK(t))) - 0.14 * rc - 0.08 * ef + 0.08 * rl - 0.06 * pk; S.root.set(0, 0, zb);
    /* hoften: vekten over støttefoten, giringen, hellingen; i slaget først bak og over på høyre fot, så fram og over på venstre i et dypt utfall */
    const ln = test ? z.ln : lnT(t) - 0.09 * max(tw, 0) + 0.03 * ds + 0.11 * cH - 0.2 * wH + 0.14 * sH + 0.06 * d0 + 0.04 * pk + 0.025 * bh + 0.03 * ab;
    rg.move('Waist', xb - 0.42 * wH + 0.55 * sH + 0.1 * rc, wy, -0.3 * wH + 0.7 * sH + 0.18 * rc - 0.12 * max(tw, 0)).rot('Waist', AX.Y, yw + (test ? 0 : 0.035 * (1 - walkK(t)) * sin(TAU * t / 4.3 + 1.2)) - 0.2 * cH - 0.26 * wH + 0.5 * sH + 0.08 * d0 - 0.05 * rc + 0.08 * ef).rot('Waist', AX.X, ln).rot('Waist', AX.Z, -0.12 * xb - 0.04 * wH + 0.05 * sH + (test ? 0 : 0.025 * (1 - walkK(t)) * sin(TAU * t / 4.3)));
    /* ryggen og brystet: skuldrene dreier mot hoften i gangen; oppspillet bøyer brystet bakover og bort, slaget kaster det fram og rundt, et ledd etter hofta */
    const yS = 0.5 * sy - 0.16 * c1 - 0.22 * w1 + 0.3 * s1 - 0.1 * rc - 0.12 * ef + 0.05 * d1, yS2 = 0.5 * sy - 0.2 * c2 - 0.24 * w2 + 0.34 * s2 - 0.1 * rc - 0.1 * ef + 0.08 * d1;
    const wS1 = test ? 0 : wv(t, 0.45), wS2 = test ? 0 : wv(t, 0.6), wN = test ? 0 : wv(t, 0.78), wP1 = test ? 0 : wv2(t, 0.14), wP2 = test ? 0 : wv2(t, 0.24), wPn = test ? 0 : wv2(t, 0.36);
    rg.rot('Spine1', AX.Z, 0.05 * wS1).rot('Neck1', AX.Z, -0.035 * wN).rot('Head', AX.Z, -0.05 * (test ? 0 : wv(t, 0.9)));
    rg.rot('Spine1', AX.Y, yS + 0.028 * tr).rot('Spine1', AX.X, z.s1 + 0.028 * wP1 - 0.025 * b - 0.035 * bh - 0.04 * ab + 0.04 * c1 - 0.15 * w1 + 0.08 * s1 + 0.05 * rc).rot('Spine2', AX.Y, yS2).rot('Spine2', AX.X, z.s2 + 0.022 * wP2 - 0.012 * b - 0.03 * bh - 0.035 * ab + 0.03 * (test ? 0 : dipS(t, 0.06)) - 0.17 * w2 + 0.1 * s2 + 0.05 * dip(t, 0.05) + 0.04 * rc + 0.03 * pk).rot('Spine2', AX.Z, 0.05 * xb + 0.055 * wS2 - 0.06 * w2 + 0.06 * s2 - 0.06 * tw + 0.018 * ef * sin(TAU * t * 3.7));
    rg.rot('RShoulder', AX.Z, -0.26 * wS + 0.12 * sS + 0.03 * b - 0.04 * bh + 0.04 * wS2).rot('LShoulder', AX.Z, -0.08 * wS + 0.14 * rc - 0.03 * b + 0.04 * bh + 0.04 * wS2);
    /* halsen og hodet (runde 3, Jazz 8.12: «Ligner ikke nok på slik palkia er med hele nakken mer bøyd frem, ikke bare øverste del»): halsen går opp fra brystet og
       bøyer seg fram i én jevn bue over alle leddene, som på det offisielle bildet (arc på hvert ledd), og hodet er vannrett. Blikket (pa) fordeles på alle leddene, så hele
       halsen bøyer seg når han ser opp eller ned, aldri bare toppen. Halsen henger etter kroppen (kjeden NCH), og hodet tar opp det meste av det, så blikket holder. */
    const pa = h[0] + 0.02 * b + 0.1 * d1 + 0.03 * wPn + hl * (0.025 * sin(TAU * t / 0.93) + 0.015 * sin(TAU * t / 0.41)) + 0.04 * ef * sin(TAU * t * 2.1) + 0.06 * tw,
      yaH = h[1] - yw - sy + 0.17 * w2 - 0.2 * s2 + 0.18 * rc, nk = test ? z.nk : z.nk + NECK(t), nc = nl[0][0] + nl[1][0] + nl[2][0];
    rg.rot('Neck1', AX.X, nk + 0.12 * pa + nl[0][0]).rot('Neck2', AX.X, z.arc + 0.6 * (nk - z.nk) + 0.22 * pa + nl[1][0]).rot('Neck1', AX.Y, 0.3 * yaH + nl[0][1]).rot('Neck2', AX.Y, 0.3 * yaH + nl[1][1])
      .rot('Neck3', AX.Y, 0.2 * yaH + nl[2][1]).rot('Neck3', AX.X, z.arc + 0.28 * pa + nl[2][0]).rot('Head', AX.Y, 0.2 * yaH + 0.5 * nl[3][1]).rot('Head', AX.X, z.hp + 0.38 * pa - 0.6 * nc + 0.5 * nl[3][0]);
    const rk7 = test || OLDK('ghale') ? 0 : sm3((t - SL - 0.07) / 0.15) * (1 - sm3((t - Q.REND - 1.5) / 0.6));   /* runde 7: brølet lever i kjeven og nakken (de sto stille 30,9–32,6) */
    if (rk7 > 0) rg.rot('Head', AX.X, rk7 * (0.022 * sin(TAU * t * 6.1) + 0.03 * sin(TAU * t * 2.3))).rot('Neck3', AX.Z, rk7 * 0.018 * sin(TAU * t * 5.3 + 1));
    rg.rot('Jaw', AX.X, 0.5 * max(0, test ? 0 : JSP(t)) * (1 + rk7 * (0.1 * sin(TAU * t * 7.3) + 0.08 * sin(TAU * t * 3.1))) + 0.01 * (1 + b) + 0.025 * (1 + bh) * hl + 0.04 * (1 + ab) * (test ? 0 : sm3((t - Q.REND - 1.9) / 0.4)));
    /* halen: ut bak som motvekt og opp mot tuppen; den svinger mot hoften, og tuppen kommer sist */
    const td = test || OLDK('ghale') ? [0, 0, 0] : tailD(t);   /* runde 7: drivet på roten, etterslepet utover */
    rg.rot('Tail1', AX.X, z.tail + td[0] + tl[0][0]).rot('Tail1', AX.Y, td[1] + tl[0][1]); for (let i = 1; i < 6; i++) rg.rot(TAIL[i], AX.X, z.curl + tl[i][0]).rot(TAIL[i], AX.Y, tl[i][1]);
    const fin = z.fin + 0.03 * b + 0.08 * abs(ds) + (test ? 0 : 0.55 * fl(t, Q.GO, 1.4, 1) + 0.3 * max(tw, 0) + 0.5 * wH + 0.85 * fl(t, Q.REND, 1.3, 1) * slK(t) + 0.2 * stp(t, Q.REND) + 0.08 * d1 + 0.12 * wg(t) * (0.5 + 0.5 * cos(TAU * (t - Q.GO - 0.55))) - 0.25 * chK(t) + 0.75 * min(1, wuK(t)) * (1 - sm3((t - Q.REND - 0.2) / 0.6)) * (0.9 + 0.1 * sin(TAU * t * 2.6)));
    const finS = fin > 0.8 ? 0.8 + 0.3 * Math.tanh((fin - 0.8) / 0.3) : fin;
    rg.rot('LFeeler', AX.Y, 0.5 * finS).rot('RFeeler', AX.Y, -0.5 * finS).rot('LFeeler', AX.X, -0.4 * finS).rot('RFeeler', AX.X, -0.4 * finS);
    rg.solve();
    /* beina: føttene står i verden (flate, med tåa), knærne peker fram og litt ut */
    for (const sd of ['L', 'R']) { const sg = sd === 'L' ? 1 : -1, F = test ? standS(sd, plant(sd, sg * z.fx, z.zb + (sd === 'L' ? z.sx : -z.sb)), 0) : footS(sd, t);
      rg.ik(sd + 'Thigh', sd + 'Leg', sd + 'FootSub', tg.set(F.A[0], F.A[1], F.A[2] - zb), pl.set(sg * z.kx, 0.1, 1).normalize(), 0, S.q1.set(F.q[0], F.q[1], F.q[2], F.q[3]));
      const dq = qm(qi(F.q), F.qt); rg.N[sd + 'Toe'].d.set(dq[0], dq[1], dq[2], dq[3]); S.ft[sd] = F; }
    /* armene: foran brystet med albuene ned og bak og klørne oppe (festet til brystet, med svingen i gangen), eller i arbeid: på dørens kanter, fram for å gripe og vri,
       opp og ned i slaget. Håndleddet og fingrene lever: de henger etter hånda og spennes og slappes. */
    const by = wy - (base - 5.393), HK = { L: test ? [z.spr, z.cu] : HKL(t), R: test ? [z.spr, z.cu] : HKR(t) };
    const lg = test ? [0, 0, 0] : ALAG(t), bp = test ? [0, 0, 0] : BODY(t), lag = [lg[0] - bp[0], lg[1] - bp[1], lg[2] - bp[2]];   /* armene henger etter kroppen: de dingler etter når den synker, går fram eller stopper */
    for (const sd of ['L', 'R']) { const sg = sd === 'L' ? 1 : -1, hd = rg.at('Spine2', S.v1.set(sg * z.ax, z.ay, z.az), tg); hd.y += 0.05 * b - 0.12 * ds + 0.9 * lag[1]; hd.z += 0.55 * lag[2]; hd.x += 0.5 * lag[0]; hd.z += (sd === 'L' ? as[0] : as[1]) * 2.2; hd.x += sg * 0.12 * (sd === 'L' ? as[0] : as[1]);
      const ad = test ? [0, 0] : AWD(t), sw0 = sd === 'L' ? as[0] : as[1], sw1 = sd === 'L' ? ad[0] : ad[1];
      hd.y += 0.9 * sw0 + 0.5 * (sw0 - sw1);   /* runde 5: albuen bøyes når hånda svinger fram og strekkes når den går bak (albuen sto låst i hele gangen) */
      let px = sg * z.px, py = z.py, pz = z.pz, roll = 0, wp = z.wp + 0.07 * sin(TAU * t / 2.6 + sg) + 0.035 * sin(TAU * t / 0.83 + 2 * sg) + 3.2 * (sw0 - sw1) + 0.16 * (test ? 0 : dipS(t, 0.1)), wyw = z.wy + 0.05 * sin(TAU * t / 3.4 + 1 + sg) - 1.4 * sg * (sw0 - sw1), wr = z.wr + 0.04 * sin(TAU * t / 4.1 + sg);
      if (!test) { const wd = S.fl ? wDoor(sd, t) : 0;
        if (fg > 0) { const q = rg.at('Spine2', S.v1.set(sg * 4.4, 7.6, 1.2), S.v2); hd.lerp(q, fg); wp -= 0.5 * fg; }
        /* hendene på døra (runde 4, Jazz: «litt rart at de kommer igjennom lufta»): hånda blir bak klaffen og griper kanten innenfra; bare klørne kommer fram i sprekken og
           krummer seg rundt kanten. Hånda følger klaffen når den gir etter (den står i klaffens ramme), så den aldri henger i lufta foran døra. */
        if (wd > 0) { const m = S.fl[sd === 'L' ? 0 : 1], th = thru(sd, t), q = S.v2.set(sg * mix(0.85, 0.32, th), DH_[sd][0], ZD - mix(1.1, 0.5, th)).sub(S.topV).applyQuaternion(m.q).add(S.topV);
          q.z -= S.root.z; hd.lerp(q, wd); py = mix(py, -0.4, wd); px = mix(px, sg * 0.8, wd); wp = mix(wp, 0.2 + 0.2 * pk, wd * th); wyw = mix(wyw, -0.55, wd * th); wr = mix(wr, 0.25, wd * th); }
        if (sd === 'L') { if (rc > 0) { const q = rg.at('Spine2', S.v1.set(2.7, 6.6, 4.1), S.v2); q.y += 0.12 * ef * sin(TAU * t * 3.9); hd.lerp(q, rc); roll = 0.5 * twh * rc; hd.y += 2.4 * twh * rc; hd.z -= 1.1 * twh * rc; px = mix(px, 1, rc); py = mix(py, -0.5, rc); wp += 0.25 * rc * (1 - gp) - 0.2 * gp; hd.z -= 0.5 * max(0, rl) * rc; }
          const w = max(wuJ(t, 'larm'), 0.75 * chJ(t, 'larm')), s = slJ(t, 'larm'); if (w > 0 || s > 0) { const q = S.v2.set(3.0 + xb, 7.3 + YG(t) + 0.4 * by, 5.4), q2 = rg.at('Spine2', S.v1.set(3.1, 5.9, 1.4), S.v3); hd.lerp(q, w * (1 - s)).lerp(q2, s); wp -= 0.3 * w; } }
        else { const w = wuJ(t, 'arm'), s = slJ(t, 'arm'), cA = chJ(t, 'arm'), k = max(sm3((t - CH0) / 0.35), 0) * (1 - recK(t)); if (k > 0) { const ra = rArm(t); const pa = t - Q.REND - 0.15, pd = pa > 0 ? (1 - Math.exp(-pa / 0.08)) * Math.exp(-1.6 * pa) * sin(4.2 * pa) : 0; hd.lerp(S.v2.set(ra[0] + xb + 0.35 * pd, ra[1] + by + YG(t) + 0.12 * tr - 0.6 * pd + 0.12 * ab, ra[2] - 0.05 * tr + 0.4 * pd), k);
            px = mix(px, -0.5, k * cA); py = mix(py, -0.4, k * cA); pz = mix(pz, -1, k * cA); wp += 0.35 * cA; px = mix(px, -1, k * w); py = mix(py, 0.15, k * w); pz = mix(pz, -0.3, k * w); py = mix(py, -1, s); px = mix(px, -0.5, s); wp += -0.55 * w * (1 - slK(t, WD.hand, SK.hand)) + 0.5 * slK(t, WD.hand, SK.hand) * (1 - recK(t)) + 0.15 * dip(t, 0.12); roll = -0.5 * w + 0.4 * s; } } }
      if (z['h' + sd]) hd.set(z['h' + sd][0], z['h' + sd][1], z['h' + sd][2]);
      { const A = rg.N[sd + 'ArmA'], Lm = S.armL || (S.armL = rg.N[sd + 'ForeArm'].p.distanceTo(A.p) + rg.N[sd + 'Hand'].p.distanceTo(rg.N[sd + 'ForeArm'].p)), v = S.v2.copy(hd).sub(A.P), r = v.length(), r0 = 0.85 * Lm, r1 = 0.95 * Lm;
        if (r > r0) hd.copy(A.P).addScaledVector(v, (r0 + (r1 - r0) * Math.tanh((r - r0) / (r1 - r0))) / r); }
      rg.ik(sd + 'ArmA', sd + 'ForeArm', sd + 'Hand', hd, pl.set(px, py, pz).normalize(), 1); if (roll) rg.rot(sd + 'ForeArm', AX.Z, roll);
      rg.rot(sd + 'Hand', AX.X, wp).rot(sd + 'Hand', AX.Y, sg * wyw).rot(sd + 'Hand', AX.Z, sg * wr);
      const hk0 = test ? null : handK(sd, t); FNG.forEach(([n, k], i) => { let lag = HK[sd]; if (!test && i) { const p = handK(sd, t - 0.03 * i); lag = [lag[0] + p[0] - hk0[0], lag[1] + p[1] - hk0[1]]; } const fx = FLX(t, i, sd) + 0.8 * (sw0 - sw1) * (0.6 + 0.2 * i); rg.rot(sd + 'Finger' + n, AX.X, k * lag[0] + 0.02 * fx).rot(sd + 'Finger' + n, AX.Y, -sg * (lag[1] + fx)); }); }
    rg.solve(); rg.at('LArmB', S.pr1, S.p1).add(S.root); rg.at('RArmB', S.pr2, S.p2).add(S.root); rg.at('Head', S.e0, S.eyeP).add(S.root); rg.at('Head', S.eL0, S.eyeL).add(S.root); rg.at('Head', S.eR0, S.eyeR).add(S.root); S.enL.set(0.72, 0.1, 0.69).applyQuaternion(rg.N.Head.D); S.enR.set(-0.72, 0.1, 0.69).applyQuaternion(rg.N.Head.D); S.headP.copy(rg.N.Head.P).add(S.root); S.clawL.copy(rg.N.LHand.P).add(S.root); S.clawR.copy(rg.N.RHand.P).add(S.root); };
  /* prøve: hvor strakt hvert bein og hver arm er (1 = helt rett), og hvor lavt foten går (under 0 = gjennom bakken) */
  G3D.dbg484 = { reWH() { WHF = null; }, at(S, t) { pose(S, t); const N = S.rg.N, F = S.ft.L; return { WH: WH(t), lim: hipLim(t), sink: sinkS(t), waist: N.Waist.P.toArray(), thigh: N.LThigh.P.toArray(), ank: [F.A[0], F.A[1], F.A[2] - S.root.z], ext: N.LThigh.ext, zb: S.root.z, ZB: ZB(t), zm: zMod(t), shR: N.RArmA.P.toArray(), shL: N.LArmA.P.toArray(), hR: N.RHand.P.toArray(), hL: N.LHand.P.toArray(), head: N.Head.P.toArray(), gY: YG(t) }; }, reach(S, t0, t1, dt) { const out = []; for (let t = t0; t <= t1 + 1e-6; t += dt) { pose(S, t); S.rg.solve(); const r = { t: +t.toFixed(2) };
      for (const sd of ['L', 'R']) { const F = S.ft[sd]; r[sd] = +S.rg.N[sd + 'Thigh'].ext.toFixed(3); r['a' + sd] = +S.rg.N[sd + 'ArmA'].ext.toFixed(3); r['g' + sd] = +(F.A[1] - loQ(sd, F.q, F.qt) - (onSt(F.A[2]) ? -9 : tread(F.A[2]))).toFixed(3); } out.push(r); } return out; } };

  /* ---------- Kameraene: lavt, der et menneske kunne stått, og stille i de store øyeblikkene ---------- */
  const aimW = (S, c) => { S.fov = c[6]; const cp = S.cpv.set(c[0], c[1], c[2]), tn = Math.tan(c[6] * RAD / 2); S.sky.position.copy(cp);
    const dx = c[3] - c[0], dy = c[4] - c[1], dz = c[5] - c[2], dl = Math.hypot(dx, dy, dz) || 1, fx = dx / dl, fy = dy / dl, fz = dz / dl;
    S.rainN.u.uCen.value.set(cp.x + fx * 9, cp.y + fy * 9 + 3, cp.z + fz * 9); S.rainF.u.uCen.value.set(cp.x * 0.5 + fx * 24, 17, cp.z + fz * 60);
    for (const m of [S.rainN, S.rainF]) m.u.uTan.value = tn; K.U().uRim.value.set(fx, fy + 0.45, fz).normalize(); };
  const setC = (S, c) => { K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); aimW(S, c); };
  const lv = (c, t, sd, rig) => X.liv(c, t, { fov: c[6], rig: rig || 'stativ', seed: sd });
  const SH = { est: t => { const u = sm5((t - 0.4) / 5.0); return [-4.6 + 1.0 * u, WY + 0.5 + 1.2 * u, 67 - 3.5 * u, mix(-2.4, -0.2, u), mix(1.6, 6.0, u), mix(40, 8, u), 40]; },
    med: t => { const u = (t - Q.S2) / 4; return [1.7 - 0.3 * u, WY + 0.6 + 0.3 * u, 18.4 + 0.5 * u, 0, 9.2, ZD, 52]; },
    gap: (t, S) => { const u = (t - Q.S3) / 3; return [-1.9 + 0.25 * u, WY + 1.5, 41.5, 0.15, S.eyeP.y - 0.5, ZD, 11.5]; },
    rev: t => { const u = sm5((t - Q.S4) / 1.8); return [1.2, WY + 1.5, 34.5 + 0.9 * u, 0, 6.8, 8, 46]; },
    foot: t => { const u = (t - Q.S5) / 2.4; return [5.2 - 0.2 * u, WY + 0.55, 25.4 + 0.3 * u, 1.5, WY + 2.5, 15.2, 50]; },
    wade: t => { const u = (t - Q.S6) / 2.8; return [16 - 0.3 * u, WY + 1.3, 25.8 + 0.3 * u, 0, 4.6, ZB(t) + 0.6, 52]; },
    look: t => { const u = sm5((t - Q.S6B) / 2.4); return [0.6, WY + 1.6, 48 - 0.8 * u, 0, 6.2 + 0.3 * u, 19.6, 27]; },
    ots: t => { const u = sm5((t - Q.S7) / 3.6); return [15.6 - 0.8 * u, 14.5 + 0.8 * u, 6.8 - 0.9 * u, -4, -3 + 7 * sm5((t - Q.TW + 0.1) / 1.1) * (1 - sm5((t - Q.REL) / 0.5)), 46, 55]; },   /* runde 6: kameraet tilter opp med bretten */
    front: t => [C8[0], C8[1], C8[2], 0, 4.7, 19.6, 46 + 4.5 * (1 - sm5((t - Q.S8) / 1.9))],   /* runde 5: zoomer sakte inn under ladningen (mer gir trappa i hjørnet) */
    after: t => { const u = (t - Q.S9) / 4; return [19 + 0.6 * u, 0.5 + 0.2 * u, 42 - 0.7 * u, -2, 5.5, 21, 46]; },
    name: t => { const u = c01((t - Q.NAME) / 24); return OLDK('gslutt') ? [-1.2 + 0.3 * u, WY + 1.7, 46.5 - 0.5 * u, 0.3, 5.3, 19.6, 46] : [-1.9 + 0.4 * u, WY + 1.2, 39.5 - 0.6 * u, 0.3, 3.5, 19.6, 47]; } };   /* 15.12: nærmere og siktet lavere, så han står stort over skiltet (før sto bare hodet og skuldrene over det; den gamle bak 'gslutt') */
  const shot = (S, name, sd, t, rig) => { const d = G3D.dp484; setC(S, d ? d.slice(0, 7) : lv(SH[name](t, S), t, sd, rig)); S.shot = name; };
  G3D.def('c3:484', { get live() { return !!G3D.dp484; }, len: Q.LEN, hold: 1, R: Q.REND, at: AT, fig: 2, models: ['palkia'], edge: null, env: ENV,
    mus: { song: 'Lake Caverns', auto: 62.75, bar: [14.76, 4], next: { fade: 0.6, gap: 0.4, at: 0, hit: 0.32 } },
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(S, K, T); return S; },
    act(S, t, o) { pose(S, t); const d = di(t), dk = dark(t), a = t - Q.REND, aft = a >= 0 ? 1 : 0, beh = S.root.z + 0.6 < ZD; world(S, t, {}); const dr = c01(S.dl / 1.6) * (t < Q.CLS + 1 ? 1 : 0);
      figLook(S, t, { di: d, pearl: 0.2 + 0.1 * min(d, 3), line: aft ? 0.22 + 0.5 * Math.exp(-a / 0.8) : (0.08 + 0.1 * dr + 0.22 * max(TWS(t), 0) + 0.12 * sm5((t - 24.5) / 1.6) * stp(t, 0, Q.REL) + 0.25 * fl(t, Q.GO, 1.2, 1)) * (1 - 0.9 * dk),
        eye: t < Q.EYE ? 0 : 1, ek: 0.6 * sm3((t - Q.EYE) / 0.25), body: (1 - 0.5 * dk) * (beh ? 0.5 : 0.75 + 0.25 * sm5((t - Q.GO) / 2)), rim: 0.8 + 0.35 * dk + 0.5 * dr + (beh ? 0.5 : 0), rimP: max(aft * (1 - Math.exp(-a / 0.3)), 0.85 * dr, beh ? 0.8 : 0) });
      if (G3D.dq484) G3D.dq484(S, K, t); },   /* dq484: prøvekrok; gjør ingenting i appen */
    shots: [[0, (S, u, a, t) => { shot(S, 'est', 3, t, 'kran'); S.post.fade = 1 - sm5((t - 0.1) / 0.6); S.post.vig = 0.55; }],
      [Q.S2, (S, u, a, t) => { shot(S, 'med', 4, t, 'kran'); S.post.vig = 0.52; S.post.sh = X.hk(S, t, Q.H1, 0.35, 0.35, 'f', [0, 6, ZD]); }],
      [Q.S3, (S, u, a, t) => { shot(S, 'gap', 5, t, 'kran'); K.U().uFog.value.x = 120; S.post.vig = 0.55; }],
      [Q.S4, (S, u, a, t) => { shot(S, 'rev', 6, t); S.post.vig = 0.5; S.post.sh = X.hk(S, t, Q.S4, 0.3, 0.3, 'f', [0, 6, ZD]) + X.hk(S, t, Q.GO, 0.7, 1.0, 'e', [0, 7, ZD]) + X.hk(S, t, Q.ST2, 0.4, 0.5, 'f', [0, 0, 11]); }],
      [Q.S5, (S, u, a, t) => { shot(S, 'foot', 7, t); S.post.vig = 0.5; S.post.sh = X.hk(S, t, Q.W1, 0.6, 1.3, 'f', [1.9, WY, 15.2]); }],
      [Q.S6, (S, u, a, t) => { shot(S, 'wade', 8, t, 'kran'); S.post.vig = 0.5; S.post.sh = X.hk(S, t, Q.W2, 0.45, 0.7, 'f', [-1.9, WY, 19.2]) + X.hk(S, t, Q.W3, 0.4, 0.5, 'f', [1.9, WY, 20]); }],
      [Q.S6B, (S, u, a, t) => { shot(S, 'look', 10, t, 'kran'); K.U().uFog.value.x = 90; S.post.vig = 0.55; }],
      [Q.S7, (S, u, a, t) => { shot(S, 'ots', 9, t, 'kran'); S.post.vig = 0.5; S.post.sh = X.hk(S, t, Q.TW, 1.1, 0.8, 'p', [0, 0, 40]); }],
      [Q.S8, (S, u, a, t) => { shot(S, 'front', 11, t); S.post.vig = 0.48; S.post.sh = X.hk(S, t, Q.REND, 0.35, 0.5, 's', [0, 5, 19.6]) + X.hk(S, t, Q.DET, 0.8, 1.4, 'e', [0, 5, 19.6]); }],
      [Q.S9, (S, u, a, t) => { shot(S, 'after', 13, t, 'kran'); S.post.vig = 0.5; }],
      [Q.NAME, (S, u, a, t) => { shot(S, 'name', 15, t); S.post.vig = 0.5; }]] });

  /* ---------- Det som ligger oppå bildet: perlenes og øyets lys (bare der de synes gjennom døra), lyset i sprekken, sporet etter kloa og kuttets linje ---------- */
  const glows = (S, t, d, eyeOn) => { const cp = K.camPos(), fov = S.fov || 45, pxm = (x, y, z) => 384 / (2 * max(2, Math.hypot(cp.x - x, cp.y - y, cp.z - z)) * Math.tan(fov * RAD / 2));
    for (const [p, sx] of [[S.p1, 1], [S.p2, -1]]) { const q = K.proj(p.x + 0.25 * sx, p.y, p.z); if (!(q.z < 1)) continue; const vx = cp.x - p.x, vz = cp.z - p.z, vl = Math.hypot(vx, vz) || 1, face = c01(0.55 + 0.9 * (vx * sx) / vl + 0.25 * vz / vl) * doorSee(S, p, S.phi), px = pxm(p.x, p.y, p.z), k = min(d, 3.2); if (face < 0.02) continue;
      const nr = min(1, 12 / px); if (OLDK('gperle')) { C.blob(q.x, q.y, max(2.2, 0.55 * px) * (0.8 + 0.25 * k), '#ffd9f2', (0.26 + 0.14 * k) * face * nr, 1); C.blob(q.x, q.y, max(7, 2.8 * px) * (0.7 + 0.3 * k), PEARL, (0.13 + 0.09 * k) * face * (0.4 + 0.6 * nr), 1); continue; }
      /* runde 7 (gjennomgangen: «perla er en lyskule som visker ut selve perla»): et lite, hardt glimt i perla, og glød bare når den lades (d over 1) */
      C.blob(q.x, q.y, max(1.5, 0.3 * px) * (0.85 + 0.15 * k), '#ffe6f6', (0.3 + 0.12 * k) * face * nr, 1); C.blob(q.x, q.y, max(4, 1.05 * px) * (0.7 + 0.25 * k), PEARL, (0.03 + 0.1 * max(0, k - 0.8)) * face * (0.4 + 0.6 * nr), 1); }
    /* øynene (runde 3, Jazz 8.12: «Øynene lyser ikke likt når han går ut fra portalen»): begge øynene, med samme farge og styrke i hele filmen fra han ser oss (10,74);
       hvert øye synes når det vender mot kameraet (og gjennom sprekken når han er bak døra) */
    if (eyeOn > 0) for (const [e, n] of [[S.eyeL, S.enL], [S.eyeR, S.enR]]) { const q = K.proj(e.x, e.y, e.z); if (!(q.z < 1)) continue; const vx = cp.x - e.x, vy = cp.y - e.y, vz = cp.z - e.z, vl = Math.hypot(vx, vy, vz) || 1,
      face = c01(0.2 + 1.3 * (n.x * vx + n.y * vy + n.z * vz) / vl), see = doorSee(S, e, S.phi), px = pxm(e.x, e.y, e.z); if (face * see < 0.02) continue; if (OLDK('gperle')) C.blob(q.x, q.y, min(26, max(2.2, 0.42 * px)), '#ff4a5e', 0.72 * eyeOn * face * see, 1); } };   /* runde 7 (kontrollen 11.12: «tegn øyelyset i øyet selv, og ta bort C.blob for øynene»): bare øyets egen tekstur lyser (emis i figLook), likt inne og ute */
  /* lyset som står i sprekken: en stripe langs kantene, sterkest der den er åpen */
  const slit = (S, t) => { if (!S.don || S.cpv.z < ZD + 2) return; const phi = S.phi, a = (0.1 + 0.5 * c01(phi / 1.2)) * (t < Q.GO ? 1 : Math.exp(-(t - Q.GO) / 2.5)) * (t > Q.CLS ? 1 - sm5((t - Q.CLS) / 1.2) : 1); if (a < 0.01) return;
    for (let i = 0; i < 7; i++) { const h = 1 + i * 2.9, g = gapAt(phi, h), q = K.proj(0, h, ZD + g * 0.9), px = 384 / (2 * Math.hypot(S.cpv.z - ZD, 1) * Math.tan((S.fov || 45) * RAD / 2)); if (!(q.z < 1)) continue; C.blob(q.x, q.y, max(5, (1.1 + g * 0.7) * px), PINK, a * (0.16 + 0.1 * rnd(i, floor(t * 3))), 1); } };
  /* trykkbølgen (runde 4 og 5): to myke bånd av lys som går ut fra et punkt, med mørk kjerne inni (lyset suges ut), på 0,6 s */
  const wave = (g, c, a, kk) => { if (!(c.z < 1)) return; for (const [d0, k0] of [[0, 1], [0.08, 0.6]]) { const b = a - d0; if (b <= 0 || b > 0.6 - d0) continue; const r = 18 + 560 * (1 - Math.exp(-b / 0.18)), f = c01(1 - b / (0.6 - d0)), al = kk * k0 * f * f;
      g.save(); const gr = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, r); gr.addColorStop(0, 'rgba(8,0,14,' + (0.55 * al).toFixed(3) + ')'); gr.addColorStop(0.75, 'rgba(8,0,14,' + (0.3 * al).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(8,0,14,0)'); g.fillStyle = gr; g.beginPath(); g.arc(c.x, c.y, r, 0, TAU); g.fill();
      g.globalCompositeOperation = 'lighter'; const w0 = r * (0.1 + 0.12 * f), bd = g.createRadialGradient(c.x, c.y, max(0, r - w0), c.x, c.y, r + w0 * 0.35); bd.addColorStop(0, 'rgba(255,92,198,0)'); bd.addColorStop(0.72, 'rgba(255,92,198,' + (0.42 * al).toFixed(3) + ')'); bd.addColorStop(0.9, 'rgba(255,210,240,' + (0.32 * al).toFixed(3) + ')'); bd.addColorStop(1, 'rgba(255,92,198,0)');
      g.fillStyle = bd; g.beginPath(); g.arc(c.x, c.y, r + w0 * 0.35, 0, TAU); g.fill(); g.restore(); } };
  /* suget før rommet revner (runde 6, Jazz: «eksplosjon … sånn i rommet»): ringer trekker seg sammen mot riften, og lyset i midten suges ut. Så kommer trykkbølgen (wave). */
  const suck = (g, c, a) => { if (!(c.z < 1)) return; const u = c01(a / 0.5), al = sm3(a / 0.1) * (1 - sm3((a - 0.43) / 0.07)); g.save();
    const R0 = 50 + 250 * u, gr = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, R0); gr.addColorStop(0, 'rgba(4,0,8,' + (0.8 * al).toFixed(3) + ')'); gr.addColorStop(0.6, 'rgba(4,0,8,' + (0.42 * al).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(4,0,8,0)'); g.fillStyle = gr; g.beginPath(); g.arc(c.x, c.y, R0, 0, TAU); g.fill();
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const an = TAU * rnd(i, 181), v = (a / 0.5 * (0.8 + 0.6 * rnd(i, 182)) + rnd(i, 183)) % 1, r1 = 30 + 330 * (1 - v) * (1 - v), r2 = r1 + 26 + 60 * (1 - v); g.strokeStyle = 'rgba(255,150,220,' + (0.4 * al * sin(PI * v)).toFixed(3) + ')'; g.lineWidth = 1 + 1.5 * (1 - v); g.beginPath(); g.moveTo(c.x + r2 * cos(an), c.y + r2 * sin(an)); g.lineTo(c.x + r1 * cos(an), c.y + r1 * sin(an)); g.stroke(); }
    g.restore(); };
  /* rommet sprekker rundt døra når den rives opp (runde 5): takkede sprekker av lys løper ut fra kantene på de oppbrettede flakene og ut i rommet,
     med greiner, smalere mot tuppen, og slukner. Flakene bretter seg om kantene av trekanten og ligger flatt i veggen: hjørnet på siden er (±XS, YS). */
  const XS = 2 * DW * DH * DH / (DW * DW + DH * DH), YS = 2 * DH - 2 * DH * DH * DH / (DW * DW + DH * DH);
  const cracks = (g, b) => { const al = sm3((b - 0.05) / 0.05) * (1 - sm3((b - 0.3) / 0.55)); if (al < 0.01) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
    const seg = (x, y, a0, n, w0, sd, i) => { let px = K.proj(x, y, ZD); for (let k = 0; k < n; k++) { const gr = sm3((b - 0.05 - 0.025 * k - 0.03 * rnd(i, 162)) / 0.07); if (gr <= 0) break;
        const a = a0 + (rnd(i * 9 + k, 164) - 0.5) * 1.1, L = (1.0 + 1.4 * rnd(i * 9 + k, 163)) * gr; x += cos(a) * L; y += sin(a) * L; const q = K.proj(x, y, ZD); if (!(q.z < 1) || !(px.z < 1)) break;
        const w = w0 * (1 - k / (n + 1)); g.strokeStyle = 'rgba(255,92,198,' + (0.2 * al).toFixed(3) + ')'; g.lineWidth = 5 * w; g.beginPath(); g.moveTo(px.x, px.y); g.lineTo(q.x, q.y); g.stroke();
        g.strokeStyle = 'rgba(255,225,245,' + (0.75 * al).toFixed(3) + ')'; g.lineWidth = w; g.beginPath(); g.moveTo(px.x, px.y); g.lineTo(q.x, q.y); g.stroke();
        if (k === 2 && i < 40) seg(x, y, a + sd * (rnd(i, 167) < 0.5 ? 0.6 : -0.6), 3, w * 0.7, sd, i + 40); px = q; } };
    for (let i = 0; i < 8; i++) { const sd = i % 2 ? 1 : -1; let x, y, a;
      if (i < 8) { const u = 0.12 + 0.76 * ((i >> 1) + rnd(i, 166)) / 4; x = sd * XS * u; y = DH + (YS - DH) * u; a = Math.atan2(XS, sd * (DH - YS)); }
      else { x = sd * XS; y = YS; a = sd > 0 ? 0.08 : PI - 0.08; }
      seg(x, y, a, 6, 1.9, sd, i); }
    g.restore(); };
  const TXT = 'Palkia has noticed you.', EXP = 2.28, SKIN = { bg: '#0b0612', top: '#ff9ad8', bot: '#5e1f6e', cap: '#f0b8e8', grad: ['#fff4fc', '#ff9ad8', '#b848c8'], lv: '#ffe0f4', ink: [10, 4, 16] };
  /* ---------- Lydene: plassholdere av pakkens egne, med dyp bass fra tonegeneratoren (søkeordene til de riktige står i work/raids3d/palkia/fable.md) ---------- */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.pkregn = k => { pks('Rain Dance', k === 2 ? 0.08 : k ? 0.1 : 0.17, { rate: 0.7, len: 7.5, fade: 3 }); return [6]; };
  X.snd.pkbank = k => { if (hasT()) { tone(44 + 2 * (k || 0), 0, 0.6, 0.11 + 0.02 * (k || 0), 'sine', 30); noise(0, 0.12, 0.02 + 0.006 * (k || 0), 300, 80); } return [12 + 4 * (k || 0)]; };   /* et støt mot døra innenfra */
  X.snd.pkklo = () => { pks('Metal Claw', 0.16, { rate: 0.55, len: 0.9, fade: 0.6 }); if (hasT()) tone(50, 0, 0.7, 0.12, 'sine', 34); return [30, 20, 20]; };
  X.snd.pkbend = k => { pks('Gravity', 0.2 + 0.03 * (k || 0), { rate: 0.5, len: 1.4, fade: 1.0 }); if (hasT()) { tone(40, 0, 1.1, 0.11 + 0.01 * (k || 0), 'sine', 58); noise(0, 0.4, 0.022, 500, 90); } return [40, 30, 40]; };
  X.snd.pkoye = () => { pks('Mean Look', 0.09, { rate: 0.7, len: 1.4, fade: 1 }); if (hasT() && OLDK('gpling')) tone(1320, 0, 0.7, 0.016, 'sine', 1290); return [20, 40, 20]; };   /* runde 7 (Jazz 11.12: lyd uten lyse pling): de høye tonene på øyet, grepet og navnet er ute, og tekstlyden er en dypere tikk; nøkkelen 'gpling' gir de gamle */
  X.snd.pktxt = () => { if (hasT()) { if (OLDK('gpling')) { tone(880, 0, 0.03, 0.02); tone(1320, 0.02, 0.02, 0.01, 'triangle'); } else tone(392, 0, 0.035, 0.022, 'triangle', 330); } return [4]; };
  X.snd.pksug = () => { pks('Cosmic Power', 0.2, { rate: 0.55, len: 1.1, fade: 0.15 }); if (hasT()) tone(34, 0, 1.0, 0.1, 'sine', 70); return [10, 30, 14, 30, 20]; };
  X.snd.pkriv = () => { pks('Brick Break', 0.42, { rate: 0.55, len: 1.2, fade: 0.8 }); pks('Explosion', 0.22, { rate: 0.6, len: 2.2, fade: 1.6 }); pks('Reflect', 0.24, { rate: 0.7, len: 1.6, fade: 1.2 }); pks('Spacial Rend', 0.45, { rate: 0.55, len: 2.6, fade: 1.8 }); pks('Stomp', 0.5, { rate: 0.55, len: 1.6, fade: 1.2 }); pks('Whirlwind', 0.25, { rate: 0.5, len: 2.4, fade: 1.8 }); if (hasT()) { tone(40, 0, 2.2, 0.32, 'sine', 24); noise(0, 1.1, 0.1, 900, 90); } return [260, 40, 200]; };
  X.snd.pksteg = k => { pks('Stomp', 0.4, { rate: 0.5, len: 1.4, fade: 1 }); if (hasT()) { tone(46, 0, 1.2, 0.24, 'sine', 27); noise(0, 0.3, 0.05, 500, 80); } return [k ? 120 : 160, 30, 60]; };
  X.snd.pkplask = k => { pks('Surf', 0.3 + 0.2 * (k || 0), { rate: 0.6, len: 2.6, fade: 2 }); pks('Stomp', 0.35 + 0.25 * (k || 0), { rate: 0.5, len: 1.4, fade: 1 }); if (hasT()) { tone(k ? 38 : 44, 0, 1.6, 0.22 + 0.12 * (k || 0), 'sine', 24); noise(0, 0.8, 0.06 + 0.05 * (k || 0), 1400, 120); } return [k ? 260 : 140, 30, 100]; };
  X.snd.pkdor = () => { if (hasT()) { tone(42, 0, 1.3, 0.2, 'sine', 26); noise(0, 0.25, 0.04, 400, 80); } return [90, 30, 40]; };
  X.snd.pkgrip = () => { pks('Light Screen', 0.24, { rate: 0.6, len: 1.0, fade: 0.7 }); if (hasT() && OLDK('gpling')) tone(1500, 0, 0.5, 0.012, 'triangle', 700); return [20, 20, 20]; };
  X.snd.pkvri = () => { pks('Gravity', 0.55, { rate: 0.45, len: 2.6, fade: 1.6 }); pks('Rock Slide', 0.3, { rate: 0.45, len: 2.2, fade: 1.6 }); pks('Whirlpool', 0.3, { rate: 0.6, len: 2.4, fade: 1.8 }); if (hasT()) { tone(34, 0, 2.2, 0.3, 'sine', 52); noise(0, 1.4, 0.08, 420, 90); } return [200, 40, 220, 40, 120]; };
  X.snd.pkslipp = () => { pks('Whirlpool', 0.22, { rate: 0.7, len: 1.6, fade: 1.2 }); if (hasT()) tone(52, 0, 1.2, 0.14, 'sine', 30); return [60, 30, 40]; };
  X.snd.pkloft = () => { pks('Dragon Dance', 0.13, { rate: 0.5, len: 1.8, fade: 1.2 }); if (hasT()) tone(62, 0, 1.2, 0.06, 'sine', 98); return [16]; };
  X.snd.pkladd = () => { pks('Focus Energy', 0.34, { rate: 0.85, len: 1.5, fade: 0.35 }); if (hasT()) tone(44, 0, 1.3, 0.12, 'sine', 120); return [10, 20, 12, 20, 16, 20, 24]; };   /* ladningen (runde 5): en kort oppladning */
  X.snd.pkvass = () => { pks('Surf', 0.16, { rate: 0.7, len: 1.4, fade: 1 }); if (hasT()) { tone(52, 0, 0.8, 0.12, 'sine', 30); noise(0, 0.4, 0.035, 1200, 120); } return [70, 30, 40]; };   /* et lett vassesteg */
  X.snd.pkhold = () => { pks('Cosmic Power', 0.22, { rate: 0.5, len: 1.1, fade: 0.15 }); if (hasT()) tone(30, 0, 1.05, 0.13, 'sine', 60); return [10, 20, 14, 20, 20]; };
  X.snd.pkrend = () => { pks('Spacial Rend', 0.8, { rate: 0.7, len: 3.3, fade: 2.1 }); pks('Night Slash', 0.4, { rate: 0.55, len: 1.4, fade: 1 }); pks('Hyper Voice', 0.3, { rate: 0.45, len: 2.6, fade: 1.8 }); if (hasT()) { tone(36, 0, 2.7, 0.36, 'sine', 22); tone(72, 0, 2.2, 0.13, 'triangle', 48); noise(0, 0.9, 0.15, 3000, 120); } return [300, 40, 300, 40, 200]; };
  /* runde 6 (Jazz: «eksplosjonslyd (ikke vanlig eksplosjonm men sånn i rommet)»): først suget (trykket faller, tonen glir ned), så en dyp, hul klang som blir stående: sub,
     en hul kvint over, og lydene fra biblioteket spilt langsomt, så de blir rom og ikke smell. Plassholdere til Jazz har valgt (forslagene står i fable.md). */
  X.snd.pkinn = () => { if (pks('Palkia Suck', 0.5, { len: 0.8, fade: 0.1 })) return [10, 10, 14, 10, 20, 10, 30]; pks('Vacuum Wave', 0.4, { rate: 0.5, len: 0.5, fade: 0.08 }); pks('Dark Void', 0.3, { rate: 0.8, len: 0.5, fade: 0.06 }); if (hasT()) { tone(96, 0, 0.47, 0.2, 'sine', 30); noise(0, 0.46, 0.05, 2600, 300); } return [10, 10, 14, 10, 20, 10, 30]; };
  X.snd.pkrift = () => { if (pks('Palkia Rift', 0.62, { len: 6, fade: 3 })) { pks('Dark Void', 0.18, { rate: 0.42, len: 2.2, fade: 1.6 }); return [420, 60, 320, 40, 200]; } pks('Doom Desire part2', 0.46, { rate: 0.5, len: 3, fade: 2.2 }); pks('Dark Void', 0.38, { rate: 0.42, len: 2.8, fade: 2.1 }); pks('Explosion', 0.26, { rate: 0.38, len: 2.8, fade: 2.2 }); pks('Mirror Coat', 0.12, { rate: 0.4, len: 2.2, fade: 1.7 });
    if (hasT()) { tone(31, 0, 3.2, 0.42, 'sine', 20); tone(55, 0.02, 2.5, 0.13, 'triangle', 41); tone(110, 0.02, 1.8, 0.04, 'sine', 82); noise(0, 1.3, 0.07, 420, 60); } return [420, 60, 320, 40, 200]; };
  X.snd.pkglass = () => { pks('Reflect', 0.15, { rate: 0.6, len: 1.6, fade: 1.1 }); return [30, 20, 30]; };
  X.snd.pkdunk = k => { if (hasT()) { tone(k ? 40 : 46, 0, 1.4, 0.2, 'sine', 28); if (k && OLDK('gpling')) tone(1760, 0, 0.9, 0.012, 'sine', 1740); } return [k ? 80 : 50]; };
  X.sfx.push('Palkia Suck', 'Palkia Rift', 'Vacuum Wave', 'Dark Void', 'Doom Desire part2', 'Mirror Coat', 'Brick Break', 'Explosion', 'Focus Energy', 'Rain Dance', 'Mean Look', 'Cosmic Power', 'Gravity', 'Whirlpool', 'Light Screen', 'Metal Claw', 'Stomp', 'Surf', 'Whirlwind', 'Rock Slide', 'Dragon Dance', 'Spacial Rend', 'Night Slash', 'Hyper Voice', 'Reflect');
  const CUES = [0.03, 5.6, 11.2, 16.8, 22.4, 28, 33.6, 39.2, 44.8, 50.4, 56].map((v, i) => [v - LEAD, 'pkregn', i === 4 ? 1 : i === 6 ? 2 : 0]).concat(KNK.map((t, i) => [t, 'pkbank', i]),
    [[Q.RH, 'pkklo'], [Q.LH, 'pkklo'], [Q.H1, 'pkbend', 0], [Q.EYE, 'pkbend', 1], [Q.EYE + 0.05, 'pkoye'], [Q.EYE + 0.2, 'pktxt'], [Q.EYE + 0.37, 'pktxt'], [Q.EYE + 0.54, 'pktxt'], [Q.EYE + 0.71, 'pktxt'], [Q.S4, 'pkbend', 2], [Q.BACK, 'pksug'], [Q.GO, 'pkriv'], [Q.GO + 1, 'pksteg', 0], [Q.ST2, 'pksteg', 1], [Q.ST2 + 1, 'pksteg', 0], [Q.W1 + 1, 'pkvass'], [Q.W2 + 1, 'pkvass'],
      [Q.W1, 'pkplask', 1], [Q.W2, 'pkplask', 0], [Q.CLS + 1.15, 'pkdor'], [Q.W3, 'pkplask', 0], [26.3, 'pkgrip'], [Q.TW, 'pkvri'], [Q.REL, 'pkslipp'], [CH0 + 0.05, 'pkladd'], [WU0, 'pkloft'], [Q.REND, 'pkrend'], [Q.REND, 'cry'], [Q.REND + 0.03, 'pkinn'], [Q.DET, 'pkrift'], [Q.DET + 0.2, 'pkglass'], [Q.S9, 'pkdunk', 0], [Q.NAME, 'pkdunk', 1]])
    .map(c => [c[0] + LEAD].concat(c.slice(1))).sort((a, b) => a[0] - b[0]);   /* lydene på slagene selv (bildet ligger LEAD foran) */

  const REG = { spid: 484, skin: SKIN, cues: CUES,
    look(S, t, P, q) { const d = di(t), dk = dark(t), a = t - Q.REND, ex = G3D.dp484 && G3D.dp484[7];
      P.bloom = 0.36 + 0.08 * min(d, 3); P.bloomT = 0.6; P.vig = q.vig == null ? 0.5 : q.vig; P.vigc = '#020104'; P.grain = 0; P.grade = { tint: '#eef0ff', sat: 1.08, con: 1.06, exp: ex || EXP * (1 - 0.2 * dk + (a >= 0 ? 0.22 * Math.exp(-a / 0.4) : 0)) }; },
    over: (x, t, o) => { const a = t - Q.EYE - 0.2; if (a >= 0 && t < Q.S4) { const f = C.fontN(), n = Math.ceil(TXT.length * c01(a / 0.7)); x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = `${f[1]}8px ${f[0]}`; x.globalAlpha = c01((Q.S4 - t) / 0.3); x.fillStyle = '#ffe0f4'; x.fillText(TXT.slice(0, n), 128 - Math.round(x.measureText(TXT).width / 2), 172); x.globalAlpha = 1; return true; }
      return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Palkia', skin: SKIN })); },
    fx(S, t, P, q) { const d = di(t) * S.dvis, a = t - Q.REND, g = C.g; slit(S, t); glows(S, t, d, c01((t - Q.EYE) / 0.25));
      /* ladningen (runde 4): høyre arm og kloa lades (lys som vokser langs underarmen), og energien strømmer fra perla til hånda */
      { const c = chL(t); if (c > 0.01 && S.rg) { const N = S.rg.N, cp = K.camPos(), fov = S.fov || 45, R = S.root, pxa = (x, y, z) => 384 / (2 * max(2, Math.hypot(cp.x - x, cp.y - y, cp.z - z)) * Math.tan(fov * RAD / 2)), pu = 0.82 + 0.18 * sin(TAU * t * 2.6);
          /* runde 6 (prinsipp 8; Godzilla: ladningen vandrer fra halen til hodet): et lys vandrer fra haletippen opp ryggen, gjennom skulderen og ut i hånda, om igjen til han slår */
          { const CHN = ['Tail5', 'Tail4', 'Tail3', 'Tail2', 'Tail1', 'Waist', 'Spine1', 'Spine2', 'RArmA', 'RForeArm', 'RHand'], u = (((t - CH0) / 0.62) % 1) * (CHN.length + 2) - 1;
            CHN.forEach((nd, j) => { const P = N[nd] && N[nd].P; if (!P) return; const e = Math.exp(-(u - j) * (u - j) / 2.2); if (e < 0.03) return; const x = P.x + R.x, y = P.y + R.y, z = P.z + R.z, q = K.proj(x, y, z); if (!(q.z < 1)) return; const px = pxa(x, y, z); C.blob(q.x, q.y, max(3, 0.9 * px), PINK, 0.4 * c * e, 1); C.blob(q.x, q.y, max(1.2, 0.26 * px), '#ffd9f2', 0.35 * c * e, 1); }); }
          for (const [nd, k] of [['RForeArm', 0.5], ['RHand', 1]]) { const P = N[nd].P, x = P.x + R.x, y = P.y + R.y, z = P.z + R.z, q = K.proj(x, y, z); if (!(q.z < 1)) continue; const px = pxa(x, y, z); C.blob(q.x, q.y, max(4, 1.15 * px) * (0.8 + 0.5 * c), PINK, 0.42 * c * k * pu, 1); C.blob(q.x, q.y, max(1.5, 0.3 * px), '#ffd9f2', 0.3 * c * k * pu, 1); }
          { const H = N.RHand.P, hq = K.proj(H.x + R.x, H.y + R.y, H.z + R.z); if (hq.z < 1) { const px = pxa(H.x + R.x, H.y + R.y, H.z + R.z);   /* runde 5: lyskorn som virvler inn mot hånda fra alle kanter, med en kort hale */
            for (let i = 0; i < 18; i++) { const sp = 0.8 + 0.5 * rnd(i, 171), u0 = ((t - CH0) * sp + rnd(i, 172)) % 1, R0 = (3 + 3.5 * rnd(i, 173)) * px, a0 = TAU * rnd(i, 174);
              for (let j = 0; j < 3; j++) { const u = u0 - 0.035 * j; if (u <= 0) break; const rr = R0 * Math.pow(1 - u, 1.4), an = a0 + 4.5 * u; C.blob(hq.x + rr * cos(an), hq.y + 0.8 * rr * sin(an), max(1.1, (0.16 - 0.04 * j) * px), j ? '#ff6fd0' : '#ffd2ef', (j ? 0.3 / j : 0.6) * c * sin(PI * u), 1); } } } }
          const A = S.p2, H = N.RHand.P; for (let i = 0; i < 8; i++) { const u = (t * 1.7 + i / 8) % 1, e = u * u, x = mix(A.x, H.x + R.x, e) + 0.35 * sin(TAU * (u + i * 0.37)), y = mix(A.y, H.y + R.y, e) + 0.6 * sin(PI * u), z = mix(A.z, H.z + R.z, e), q = K.proj(x, y, z); if (!(q.z < 1)) continue; C.blob(q.x, q.y, max(1.2, 0.18 * pxa(x, y, z)), '#ffe0f4', 0.5 * c * sin(PI * u), 1); } } }
      if (a >= -0.06 && a < 1.1 && S.shot === 'front') { const p0 = K.proj(CUT0.H[0], CUT0.H[1], CUT0.H[2]), p1 = K.proj(CUT0.H[0] + CUT0.e2[0] * 6, CUT0.H[1] + CUT0.e2[1] * 6, CUT0.H[2] + CUT0.e2[2] * 6), dx = p1.x - p0.x, dy = p1.y - p0.y, dl = Math.hypot(dx, dy) || 1, tx = dx / dl, ty = dy / dl;
        /* sporet etter kloa: buen hånda har gått de siste tidelene, og kuttet selv som én linje gjennom hele bildet i det det går */
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const N = 9, by = S.clawR.y, rz = S.root.z; for (let i = 0; i < N; i++) { const t0 = t - i * 0.018, t1 = t0 - 0.018; if (t1 < SL) break; const q0 = rArm(t0), q1 = rArm(t1), s0 = K.proj(q0[0], q0[1] - 3, q0[2] + rz), s1 = K.proj(q1[0], q1[1] - 3, q1[2] + rz), k = (1 - i / N) * c01(1 - a / 0.4);
          g.strokeStyle = 'rgba(255,170,225,' + (0.5 * k).toFixed(3) + ')'; g.lineWidth = 5 * k + 1; g.beginPath(); g.moveTo(s0.x, s0.y); g.lineTo(s1.x, s1.y); g.stroke(); }
        for (let L = 0; L < 3; L++) { const b = a - LD[L]; if (b < 0) continue; const k = Math.exp(-b / 0.1) * (L ? 0.6 : 1), al = L === 1 ? 0.13 : L === 2 ? 0.3 : 0, D = 30, cx = CUT0.C[0] + (CUT0.m[0] * cos(al) + CUT0.n[0] * sin(al)) * D, cy = CUT0.C[1] + (CUT0.m[1] * cos(al) + CUT0.n[1] * sin(al)) * D, cz = CUT0.C[2] + (CUT0.m[2] * cos(al) + CUT0.n[2] * sin(al)) * D, c = K.proj(cx, cy, cz);
          g.strokeStyle = 'rgba(255,205,238,' + (0.85 * k).toFixed(3) + ')'; g.lineWidth = 1.5 + 3 * k; g.beginPath(); g.moveTo(c.x - tx * 700, c.y - ty * 700); g.lineTo(c.x + tx * 700, c.y + ty * 700); g.stroke(); g.strokeStyle = 'rgba(255,92,198,' + (0.3 * k).toFixed(3) + ')'; g.lineWidth = 14 * k + 2; g.stroke(); }
        g.restore(); }
      /* trykkbølgen fra slaget (runde 4): to ringer slår ut fra der kloa krysser kuttet; inni dem suges lyset ut (en mørk kjerne), og kanten er rosa (FABLE prinsipp 8) */
      if (S.shot === 'front' && a >= 0 && a < 0.5) suck(g, K.proj(CUT0.H[0], CUT0.H[1], CUT0.H[2]), a);
      if (S.shot === 'front' && a >= 0.5 && a < 1.1) wave(g, K.proj(CUT0.H[0], CUT0.H[1], CUT0.H[2]), a - 0.5, 1.25);
      { const b = t - Q.GO; if (S.shot === 'rev' && b >= 0 && b < 0.9) { if (OLDK('gdor')) wave(g, K.proj(0, 7, ZD + 0.5), b, 0.85); cracks(g, b); } }
      /* lufta som slår ut: ringer som bøyer bildet (døra rives opp, stampet i vannet, vridningen, kuttet) */
      /* ringen i forvrengningen slukner før den når kanten av bildet (ellers trekkes kanten ut i striper, runde 5) */
      { const sk = P.shock || (P.shock = []); for (const e of [[Q.GO, [0, 7, ZD], 560, 20, 0.8], [Q.W1, [1.9, WY, 15.2], 420, 14, 0.6], [Q.TW, [S.clawL.x, S.clawL.y, S.clawL.z], 520, 16, 0.8], [Q.DET, [CUT0.H[0], CUT0.H[1], CUT0.H[2]], 820, 26, 0.9]]) { const b = t - e[0]; if (b < 0 || b > e[4] || sk.length >= 4) continue; const p = K.proj(e[1][0], e[1][1], e[1][2]), r = 14 + b * e[2], w = 28 + 50 * b, dE = min(p.x, 512 - p.x, p.y, 384 - p.y); if (p.z < 1) sk.push({ x: p.x, y: p.y, r, w, a: e[3] * (1 - b / e[4]) * c01((dE - r - 0.3 * w) / 40) }); } } } };

  /* ---------- De gamle utgavene bak nøklene: G3D.alt[484] = 'v1' spiller v1 «Avstanden» (c3/484v1.js), 'r2' runde 2 «Brettet» med Fables bevegelse (c3/484r2.js; 'stiv' gjør det
     samme) 'r3' runde 3 (c3/484r3.js) og 'r4' runde 4 (c3/484r4.js) i stedet; filene hentes bare da. De finnes også alene som 'c3:v1_484',
     'c3:r2_484', 'c3:r3_484' og 'c3:r4_484'. ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f484 = X.f484 || {}; X.r484 = (ver, d) => { X.f484[ver] = grab('c3:' + ver + '_484', d); };
  const altV = () => { const a = String((G3D.alt && G3D.alt[484]) || ''), m = /(^|[^a-z0-9])(v1|r2|r3|r4|r5|r6|stiv)([^a-z0-9]|$)/.exec(a); return m ? (m[2] === 'stiv' ? 'r2' : m[2]) : ''; }, altJ = {};
  const altLoad = v => altJ[v] || (altJ[v] = new Promise((res, rej) => { if (X.f484[v]) return res(true); const s = document.createElement('script'); s.src = X.base + '484' + v + '.js'; s.onload = () => res(true); s.onerror = () => { altJ[v] = null; rej(new Error('c3 484' + v)); }; document.head.appendChild(s); }));
  { const F = grab('c3:484', REG), draw0 = F.draw, pre0 = F.pre;
    F.pre = () => { const v = altV(); return v ? altLoad(v).then(() => G3D.ready('c3:' + v + '_484')) : pre0(); };
    F.draw = (t, P, cur) => { const v = altV(), A = v && X.f484[v]; return A && G3D.isReady('c3:' + v + '_484') ? A.draw(t, P, cur) : draw0(t, P, cur); }; }
  /* ---------- Arenaen i kampen ('c3:484a'): det kuttede stedet, slik filmen sluttet. Han står i vannet i skipet foran trappa, og kameraet står lenger ute i skipet.
     Natt og regn, perlene er lyset, døra er lukket, og kuttet står åpent over himmelen til venstre (ikke bak ham): alt over kuttet er forskjøvet langs det, og
     regnet faller i en annen vinkel der. Når stedet slår til, flerrer kuttet opp; i raseriet åpner det seg videre. Uten 3D: et enkelt bilde i 2D. ---------- */
  /* arenaens rammeverk regner med at bakken er y = 0 der hun står, så hele stedet er løftet 3 m i arenaen (skipets gulv ligger i y = 0) */
  const AH = [1.5, 0, 19.6], ACB = [-2.5, 3.2, 67.6, 2, 6.2, 20.6, 40], APL = mkPlane(ACB.slice(0, 3), [-44, 4, 1.6], [8, 27, 2.6], AH);
  if (typeof ARENA !== 'undefined') ARENA.def(484, { yh: 198, use: [], pose: { cz: 1, k: 1, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#07070d'); gr.addColorStop(0.75, '#14152a'); gr.addColorStop(1, '#2a2b48'); g.fillStyle = gr; g.fillRect(0, 0, 512, 200);
      const gf = g.createLinearGradient(0, 198, 0, 384); gf.addColorStop(0, '#191a2c'); gf.addColorStop(1, '#08080f'); g.fillStyle = gf; g.fillRect(0, 198, 512, 186);
      for (const q of [[120, 214, 20, 150], [236, 206, 15, 96], [470, 210, 22, 170]]) { const gp = g.createLinearGradient(q[0] - q[2] / 2, 0, q[0] + q[2] / 2, 0); gp.addColorStop(0, '#1c1d30'); gp.addColorStop(1, '#0b0b15'); g.fillStyle = gp; g.fillRect(q[0] - q[2] / 2, q[1] - q[3], q[2], q[3]); }
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,92,198,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 18); g.lineTo(500, 92); g.stroke(); g.restore(); C.blob(377, 146, 56, PEARL, 0.22 + 0.08 * sin(TAU * S.t / 4.2), 1); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.5, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Spacial Rend']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(484, { home: AH, foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    cam: () => ({ fv: ACB[6], cp: ACB.slice(0, 3), kq: 0.08, tg: ACB.slice(3, 6) }),
    place(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); S.scene.position.set(0, -SP.NAVE, 0); S.root = new T.Vector3(AH[0], 0, AH[2]); S.p1 = new T.Vector3(AH[0] + 2.75, 9.9, AH[2] + 0.6); S.p2 = new T.Vector3(AH[0] - 2.75, 9.9, AH[2] + 0.6); return S; },
    dress(S, K, T, fig, m) { /* det din Pokémon står på: en søylestubbe som stikker opp av vannet i skipet */
      const P = S.P, y0 = SP.NAVE, h = 0.62, d = new T.Mesh(P.geo.cyl, P.mat.col); d.geometry = P.drums.geometry; d.scale.set(SP.DR * 1.3, h, SP.DR * 1.3); d.position.set(m.x, y0 + h / 2, m.z); d.rotation.y = 0.7; d.frustumCulled = false; S.scene.add(d);
      const b = new T.Mesh(P.blocks.geometry, P.mat.block); b.scale.set(3.6, 0.7, 3.6); b.position.set(m.x, y0 + 0.35, m.z); b.rotation.y = 0.2; b.frustumCulled = false; S.scene.add(b); },
    state(S, t, o, st) { const { p2, fT } = st, fa = fT < 98 ? fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 1.5) : 0, rg = sm5(p2), pu = 0.5 + 0.5 * sin(TAU * t / 4.2), cp = S.cp, tg = S.tg;
      world(S, t, { w: t, di: 1 + 0.12 * pu + 0.4 * rg + 1.2 * zap, dk: 0, aft: 1, phi: 0, door: false, dl: 0, flat: 1, imp: [], spl: 0, gl: 0.08 + 0.2 * zap, plane: APL, cut: 30, cutK: 1 + 0.3 * rg + 0.4 * zap, riftK: 0.6 + 0.4 * rg + 0.7 * zap });
      for (const m of [S.rainN, S.rainF]) m.u.uLean.value.set(0, 0, -(1.6 * rg + 5 * zap)); aimW(S, [cp[0], cp[1], cp[2], tg[0], tg[1], tg[2], S.fv]); S.zap = zap; S.rgk = rg; S.pu = pu; },
    scene(As, S3, sn, q) { const P = q.P, zap = S3.zap || 0, rg = S3.rgk || 0, pu = S3.pu || 0, fk = As.fk || 1;
      /* perlene lyser på ham og på din Pokémon forfra */
      C.blob(As.foe[0], As.foe[1] - 56 * fk, 50 * fk, PEARL, 0.13 + 0.07 * pu + 0.2 * zap + 0.1 * rg, 1);
      C.lightSet({ amb: C.blend('#5e5a86', '#7a5a92', rg), sat: 0.98, lift: '#06040c', lights: [{ col: '#ff7fd2', a: 0.22 + 0.1 * pu + 0.3 * zap + 0.12 * rg, h: 0.55 }], rim: [{ col: '#ff9ad8', dx: -0.6, dy: -0.8, a: 0.5 + 0.2 * rg }, { col: '#9fb0dd', dx: 0.5, dy: -1, a: 0.35 }],
        me: { amb: '#716c98', sat: 1, lights: [{ col: '#ff8fd6', a: 0.18 + 0.1 * pu + 0.3 * zap, h: 0.45 }], rim: [{ col: '#ffa8de', dx: 0.3, dy: -1, a: 0.5 }] } });
      if (C.cur.sp) C.monRefl(As.foe[0], As.foe[1] + 1, 1.6 * fk, { box: 1, ft: As.ft, a: 0.26, len: 0.72, hq: 1 });   /* rf1: speilbildet i vannet */
      C.contact(As.foe[0] + 2, As.foe[1] - 3, 60 * fk, { a: 0.5, col: '#020108', sy: 0.15 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.5, col: '#020108', sy: 0.2 });
      P.bloom = 0.36 + 0.15 * zap; P.bloomT = 0.6; P.vig = 0.42; P.vigc = '#020104'; P.grain = 0; P.grade = { tint: '#eef0ff', sat: 1.08, con: 1.06, exp: EXP }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.2 * zap; } });
})();
