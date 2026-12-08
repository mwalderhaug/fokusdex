'use strict';
/* Fokusdex – Palkia i 3D (steg 4.8, Fable 8.12). Hentes av G3C.load(484), etter c3/sp.js (Spear Pillar, delt med Dialga: G3C.DEPS).
   'c3:484'  introen «Avstanden», på introlåta (Lake Caverns) fra 66,0 (filmens tid = låtas − 66): det rolige partiet, så Dialga og Palkia aldri bruker samme del.
             Natt og tett, loddrett regn uten vind. Skipet står under en håndsbredd vann, og et menneske står i det. Langt inne står han i en klokke av regn som
             bøyer av rundt ham, med perlene som det ene lyset. For hvert slag går en ring over vannet. Vi ser overkroppen hans i tele (5,74): han ser opp i regnet,
             øyet åpnes på et slag (7,74), og han snur hodet mot oss. Han kommer aldri gående: når bandet kommer inn (14,76), trekker han avstanden inn, og mennesket
             står like stort mens alt bak vokser. Rommet får tre rifter (18,76 · 22,76 · 26,76) som kutter søylene og står som en trekant rundt ham, armen løftes og
             holdes mens bildet mørkner, og Spacial Rend (30,76) kutter rommet bak ham på ett bilde: verden deles i stive flak som glir langs kuttene, og riften blir
             stående åpen. Navnet på 38,76.
   'c3:484a' arenaen i kampen: det kuttede stedet (samme kamera som Dialgas arena, men natt, regn og kuttet åpent over himmelen).
   1 enhet = 1 m. Han står i origo på alteret (y = 0) og ser mot +z (skipet). Han er 13,2 m høy her (modellens egne mål). Vannet i skipet står i y = WY.
   Det som er bygget og det som er åpent: work/raids3d/palkia/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, SP = X.sp, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, bn = s => String(s || '').replace(/_\d+$/, ''), stp = (t, a, b) => t >= a && (b == null || t < b) ? 1 : 0;

  /* ---------- Tidene (filmens klokke = låtas − AT) ---------- */
  /* LEAD: bildet ligger 20 ms foran slaget i låta, så treffet står på bildet der lyden starter (30 bilder i sekundet), aldri etter. Slagene er målt i låta:
     det rolige partiet har ett slag i sekundet på 66,74 + n, bandet kommer inn på 80,76, og de tunge slagene ligger på 80,76 + 4n. */
  const LEAD = 0.02, AT = 66, Q = { T0: 0.74, S1B: 5.74, EYE: 7.74, S2: 9.74, LEAN: 12.74, GO: 14.76, L1: 18.76, L2: 22.76, L3: 26.76, REND: 30.76, S6: 34.76, NAME: 38.76 };
  for (const k in Q) Q[k] -= LEAD; Q.LEN = Q.NAME + 1.6;
  const WY = SP.NAVE + 0.22, PINK = '#ff5cc6', PEARL = '#ff7fd2';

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
      /* IK i to ledd: up → lo → end skal nå tgt (figurens ramme). pole = retningen kneet eller albuen peker. fri = 0: enden (foten) holdes som i hvile; fri = 1: enden følger leddet over (hånda). */
      ik(up, lo, end, tgt, pole, fri, er) { const U = N[up], L = N[lo], E = N[end], Dp = U.par ? U.par.D : ID, a = U.P, u0 = V3().subVectors(L.p, U.p), l0 = V3().subVectors(E.p, L.p), Lu = u0.length(), Ll = l0.length();
        const v = V3().subVectors(tgt, a), dist = min(max(v.length(), abs(Lu - Ll) + 1e-3), Lu + Ll - 1e-3), dir = v.normalize(), x = (Lu * Lu - Ll * Ll + dist * dist) / (2 * dist), y = Math.sqrt(max(Lu * Lu - x * x, 0));
        const pp = V3().copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize(), e = V3().copy(dir).multiplyScalar(x).addScaledVector(pp, y);
        const Du = new T.Quaternion().setFromUnitVectors(V3().copy(u0).normalize().applyQuaternion(Dp), V3().copy(e).normalize()).multiply(Dp);
        const Dl = new T.Quaternion().setFromUnitVectors(V3().copy(l0).normalize().applyQuaternion(Du), V3().copy(dir).multiplyScalar(dist).sub(e).normalize()).multiply(Du);
        U.d.copy(Dp).invert().multiply(Du); L.d.copy(Du).invert().multiply(Dl); if (fri) E.d.identity(); else E.d.copy(Dl).invert(); if (er) E.d.multiply(er); return G; },
      at(n, p, out) { const q = N[n]; return (out || V3()).copy(p).sub(q.p).applyQuaternion(q.D).add(q.P); } };
    f.late = () => G.write(); return G; };

  /* ---------- Regnet: streker i en boks rundt kameraet, på regnets klokke (uW). Hver strek går mellom to punkter på dråpens bane, og banen bøyes av rommet:
     innenfor klokka (uBell) skyves den ut til skallet og følger det ned, så regnet aldri treffer ham. uLean er vinden nå (strekenes retning), uOff veien vinden
     har flyttet regnet (integralet, regnet ut i act), så regnet kan helle uten å hoppe. uTan = tan(fov / 2): nært regn tones ut når linsa er lang. ---------- */
  const RNV = `attribute vec3 aP; attribute vec4 aS; varying vec2 vQ; varying float vA; varying vec3 vC, vW;
uniform float uW, uLen, uWd, uTan, uDiaR, uA, uLit, uY0; uniform vec3 uBox, uCen, uVel, uLean, uOff, uDiaC, uAmb; uniform vec4 uDia, uBell;
vec3 bell(vec3 p){ vec3 r = p - uBell.xyz; float d = length(r); if (uBell.w > 0. && d < uBell.w) p = uBell.xyz + r / max(d, 1e-3) * (uBell.w + .5 * (aS.w - .3)); return p; }
void main(){ vec3 vel = uVel * (.8 + .4 * aS.z), p = aP * uBox + vel * uW + uOff * (.75 + .5 * aS.x);
  p = mod(p - uCen + .5 * uBox, uBox) - .5 * uBox + uCen; vec3 v = vel + uLean * (.75 + .5 * aS.x), a = bell(p), b = bell(p + v * uLen);
  vec4 ma = viewMatrix * vec4(a, 1.), mb = viewMatrix * vec4(b, 1.), mv = mix(ma, mb, position.y + .5); vec2 d2 = mb.xy / max(-mb.z, .05) - ma.xy / max(-ma.z, .05); float dl = length(d2); vec2 dir = dl > 1e-6 ? d2 / dl : vec2(0., 1.);
  float dz = max(-mv.z, .05), px = dz * uTan / 192., wd = max(uWd * (.6 + .8 * aS.y), px * .55); mv.xy += vec2(-dir.y, dir.x) * position.x * wd; gl_Position = projectionMatrix * mv; vQ = position.xy * 2.; vW = mix(a, b, position.y + .5);
  vec3 L = uDia.xyz - vW; float pl = uDia.w / (1. + dot(L, L) / (uDiaR * uDiaR)), sh = length(a - p) > .01 ? 1. : 0.;
  vC = uAmb * (.5 + .5 * aS.x) + uDiaC * pl * uLit * (1. + 1.6 * sh);
  vA = uA * (.55 + .45 * aS.w) * smoothstep(.9, 2.6, dz * uTan * 2.2) * min(1., uWd * (.6 + .8 * aS.y) / wd * 1.6) * step(uY0, vW.y); }`;
  const RNF = `varying vec2 vQ; varying float vA; varying vec3 vC, vW;
${K.GLSL.COMMON}
void main(){ float a = (1. - vQ.x * vQ.x) * (1. - vQ.y * vQ.y * vQ.y * vQ.y) * vA * (1. - .9 * fogK(vW)); gl_FragColor = vec4(vC * a, a); }`;
  const mkRain = (T, o) => { const n = o.n, g = new T.InstancedBufferGeometry(), A = new Float32Array(n * 3), S = new Float32Array(n * 4), sd = o.seed || 0;
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    for (let i = 0; i < n; i++) { A.set([rnd(i, sd + 1), rnd(i, sd + 2), rnd(i, sd + 3)], i * 3); S.set([rnd(i, sd + 4), rnd(i, sd + 5) * rnd(i, sd + 6), rnd(i, sd + 7), rnd(i, sd + 8)], i * 4); }
    g.setAttribute('aP', new T.InstancedBufferAttribute(A, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(S, 4)); g.instanceCount = n;
    const us = o.u, u = { uW: o.uW || K.uv(0), uDia: us.uDia, uDiaC: us.uDiaC, uDiaR: us.uDiaR, uBox: K.uv(new T.Vector3(...o.box)), uCen: K.uv(new T.Vector3()), uVel: K.uv(new T.Vector3(...(o.vel || [0, -11, 0]))), uLean: K.uv(new T.Vector3()), uOff: K.uv(new T.Vector3()),
      uBell: o.bell || K.uv(new T.Vector4()), uLen: K.uv(o.len || 0.05), uWd: K.uv(o.wd || 0.02), uTan: K.uv(0.4), uA: K.uv(o.a == null ? 1 : o.a), uLit: K.uv(o.lit == null ? 1 : o.lit), uAmb: K.uv(K.u3(o.amb || '#39415a')), uY0: K.uv(o.y0 == null ? -1e4 : o.y0) };
    const m = new T.Mesh(g, K.shader(RNV, RNF, u, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = 4; m.u = u; return m; };

  /* ---------- Vannet i skipet: en mørk flate som speiler himmelen og perlene (to lange gjenskinn mot kameraet), med ringer fra regnet og ringene som går ut fra
     ham, én per slag (uRg = sentrum xz, farten, styrken; uRt = klokka, bølgelengden, hvor langt fronten er kommet). uFl = strømmen (z) når avstanden trekkes inn. ---------- */
  const WF = `varying vec3 vW; uniform vec4 uP1, uP2, uRg, uRt, uRf; uniform vec3 uPC, uSkZ, uSkH, uRfC; uniform float uW, uRn, uFl, uGl;
${K.GLSL.COMMON}
float hgt(vec2 q){ return .6 * vn(q * 2.1 + vec2(uW * .32, -uW * .21)) + .4 * vn(q * 5.3 + vec2(-uW * .45, uW * .38)) + .2 * vn(q * 11. + uW * .7); }
float drops(vec2 q, float sc, float sd){ vec2 g = q * sc, i = floor(g), f = fract(g) - .5; float h = h21(i + sd), ph = fract(uW * (.9 + .6 * h) + h * 7.), r = length(f - (h22(i + sd + 3.) - .5) * .5); return smoothstep(.07, 0., abs(r - ph * .42)) * (1. - ph) * (1. - ph); }
vec3 glint(vec3 Rv, vec4 P, float nn){ vec3 L = normalize(P.xyz - vW); float s = max(dot(Rv, L), 0.); return uPC * P.w * (pow(s, 260.) * 1.4 + pow(s, 26.) * .1) * nn; }
void main(){ vec3 V = normalize(vW - cameraPosition); float dist = length(vW - cameraPosition); vec2 q = vW.xz + vec2(0., uFl); float e = .14, h0 = hgt(q), amp = .1 / (1. + dist * .02);
  vec3 N = vec3(-(hgt(q + vec2(e, 0.)) - h0), 0., -(hgt(q + vec2(0., e)) - h0)) * (amp / e);
  vec2 rr = vW.xz - uRg.xy; float r = length(rr) + 1e-3, ph = (r - uRg.z * uRt.x) / uRt.y, cr = pow(.5 + .5 * cos(6.2832 * ph), 9.), sl = -sin(6.2832 * ph) * pow(.5 + .5 * cos(6.2832 * ph), 4.), gate = uRg.w * smoothstep(uRt.z, uRt.z - 9., r) * smoothstep(3., 12., r) * (.35 + .65 / (1. + r * .02));
  N.xz += rr / r * sl * gate * 1.3; float dr = (drops(vW.xz, .9, 0.) + drops(vW.xz, 1.7, 9.) + drops(vW.xz, .45, 17.)) * uRn * smoothstep(1.5, 7., dist) / (1. + dist * .03); N.xz += (h22(floor(vW.xz * 6.)) - .5) * dr * .5;
  N = normalize(N + vec3(0., 1., 0.)); float fr = .025 + .6 * pow(1. - max(dot(-V, N), 0.), 4.); vec3 Rv = reflect(V, N);
  vec3 sky = mix(uSkH, uSkZ, clamp(Rv.y * 2.4, 0., 1.)) * (1. + .6 * max(-Rv.z, 0.) * (1. - clamp(Rv.y * 3., 0., 1.)));
  vec3 col = vec3(.012, .014, .022) * (1. - fr) + sky * fr * 1.15; float nn = .55 + .9 * vn(q * 2.3 + uW * .9);
  col += (glint(Rv, uP1, nn) + glint(Rv, uP2, nn)) * uGl * smoothstep(2., 16., dist); col += uPC * cr * min(gate, 1.6) * .34 * min(uP1.w + .25, 1.3) * smoothstep(3., 13., dist) + (sky * .8 + vec3(.1, .11, .17)) * dr;
  if (uRf.w > 0.) { vec3 L = normalize(uRf.xyz - vW); float s = max(dot(Rv, L), 0.); col += uRfC * uRf.w * (pow(s, 140.) + pow(s, 14.) * .05) * nn; }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Riftene: hårtynne linjer av lys som henger i rommet bak ham (et bånd mellom to punkter, vendt mot kameraet), og kuttet som åpner seg til en rift.
     uGrow = hvor langt linja er kommet (0–1), uOpen = halve åpningen i meter (0 = bare en linje), uGw = glødens bredde i piksler, uFlash = glimtet i det kuttet går.
     Inne i riften ser vi rommet ved siden av vårt: mørkt fiolett med årer av lys, festet til bildet (det er uendelig langt borte). ---------- */
  const LV = `uniform vec3 uA, uB; uniform float uTanL, uOpen, uGw; varying vec2 vQ; varying float vPx, vOp;
void main(){ float x = position.x + .5; vec3 P = mix(uA, uB, x); vec4 mv = viewMatrix * vec4(P, 1.), ma = viewMatrix * vec4(uA, 1.), mb = viewMatrix * vec4(uB, 1.);
  vec2 d2 = normalize(mb.xy / max(-mb.z, .1) - ma.xy / max(-ma.z, .1)); float dz = max(-mv.z, .1), px = dz * uTanL / 192., op = uOpen * pow(max(sin(3.14159 * x), 0.), .7), hw = op + uGw * px;
  mv.xy += vec2(-d2.y, d2.x) * position.y * 2. * hw; gl_Position = projectionMatrix * mv; vQ = vec2(x, position.y * 2. * hw); vPx = px; vOp = op; }`;
  const LF = `uniform float uGrow, uK, uFlash, uPs; uniform vec3 uC; varying vec2 vQ; varying float vPx, vOp;
${K.GLSL.COMMON}
void main(){ float e = abs(vQ.y) - vOp, gr = smoothstep(uGrow, uGrow - .015, vQ.x) * step(.001, uGrow), tip = exp(-pow((vQ.x - uGrow) / .03, 2.)) * step(uGrow, .995);
  float core = exp(-pow(e / (vPx * .95), 2.)), halo = exp(-max(e, 0.) / (vPx * 5.)) * .13; vec3 hot = mix(uC, vec3(1., .86, .96), .65), col = (uC * halo + hot * core) * uK * (1. + 2. * tip); float al = 0.;
  if (e < 0. && vOp > 1e-4) { vec2 g = gl_FragCoord.xy / (384. * uPs); float n = fbm(g * 4.5 + vec2(uTime * .03, -uTime * .02)), n2 = fbm(g * 12. - uTime * .045 + 5.);
    vec3 deep = mix(vec3(.05, .0, .1), vec3(.5, .06, .42), smoothstep(.3, .8, n)) + vec3(1., .55, .88) * pow(smoothstep(.5, .9, n2), 3.) * .6;
    deep = mix(deep, vec3(1., .8, .94), uFlash); col = deep + hot * exp(-pow(e / (vPx * 2.4), 2.)) * uK; al = 1.; }
  gl_FragColor = vec4(col * gr, al * gr); }`;
  /* Linjene: a → b i verden (de henger bak ham, z rundt −18), når de kommer (t0), hvor mange piksler verden glir langs dem før kuttet (s0) og etter (s1),
     og hvor langt de åpner seg i kuttet (w1, halve bredden i meter). Den siste er selve kuttet: den følger armslaget fra oppe til venstre og ned til høyre. */
  const LN = [{ a: [-36, 2, -22], b: [32, 14, -18], t0: Q.L1, s0: 5, s1: 6, w1: 0.07 }, { a: [-20, -5, -15], b: [3, 38, -21], t0: Q.L2, s0: 4, s1: 6, w1: 0.09 },
    { a: [1, 42, -21], b: [22, -7, -16], t0: Q.L3, s0: 4, s1: 5, w1: 0.07 }, { a: [-32, 25, -17], b: [31, -7, -15], t0: Q.REND, s0: 0, s1: 12, w1: 2.3, main: 1 }];
  const drift = t => 1 - Math.exp(-max(0, t - Q.REND) / 9), brk = t => t < Q.REND ? 0 : 0.6 + 0.4 * (1 - Math.exp(-(t - Q.REND) / 0.35));
  const slip = (q, t) => t < q.t0 ? 0 : t < Q.REND ? q.s0 * (1 + 1.3 * Math.exp(-(t - q.t0) / 0.25)) : q.s1 * (brk(t) + 0.25 * drift(t));
  const mkLine = (T, q) => { const u = { uA: K.uv(new T.Vector3(...q.a)), uB: K.uv(new T.Vector3(...q.b)), uTanL: K.uv(0.4), uOpen: K.uv(0), uGw: K.uv(10), uGrow: K.uv(0), uK: K.uv(0), uFlash: K.uv(0), uC: K.uv(K.u3(PINK)) };
    const m = new T.Mesh(new T.PlaneGeometry(1, 1, 40, 1), K.shader(LV, LF, u, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = 3; m.u = u; m.visible = false; return m; };

  /* ---------- Stedet: Spear Pillar (c3/sp.js) med Palkias lag oppå: natt, vann i skipet, regn som faller loddrett, og klokka av regn rundt ham ---------- */
  const ENV = { rim: '#9fb0dd', glow: '#000000', fog: '#161927', glowH: 1, y: 0, ink: '#05050b' }, BELL = [0, 0.5, -0.5, 14], P1 = [2.75, 8.3, 0.6], P2 = [-2.75, 8.3, 0.6], RC = [0, 13.5], RSP = 3;   /* RC: ringenes sentrum i vannet, RSP: farten (m/s) og bølgelengden (m): ett slag = én ring */
  const TR1 = [-1.2, SP.NAVE, 60], TR2 = [-1.6, SP.NAVE, 23.4], TR3 = [2.3, SP.NAVE, 27.4], HK = 0.58;   /* mennesket: 1,8 m (modellen er 3,1) */
  const place = (T, S) => { const P = S.P = SP.place(T, { snow: 0, dia: PEARL, diaR: 15, stA: '#20242d', stB: '#474d5c', snC: '#2f3646' }); S.scene.add(P.group);
    S.sky = SP.sky(T, { uW: P.u.uW, zen: '#0c0f1a', hor: '#2e344e', cl: '#07080e', mt: '#06070b' }); S.scene.add(S.sky);
    const wu = S.wu = { uP1: K.uv(new T.Vector4(P1[0], P1[1], P1[2], 1)), uP2: K.uv(new T.Vector4(P2[0], P2[1], P2[2], 1)), uPC: K.uv(K.u3(PEARL)), uSkZ: K.uv(K.u3('#05060a')), uSkH: K.uv(K.u3('#1a1d2c')), uRg: K.uv(new T.Vector4(RC[0], RC[1], RSP, 1)), uRt: K.uv(new T.Vector4(0, RSP, 400, 0)),
      uRf: K.uv(new T.Vector4(0, 9, -16, 0)), uRfC: K.uv(K.u3(PINK)), uW: K.uv(0), uRn: K.uv(1), uFl: K.uv(0), uGl: K.uv(1) };
    S.water = new T.Mesh(new T.PlaneGeometry(520, 520).rotateX(-PI / 2), K.shader(null, WF, wu)); S.water.position.set(0, WY, 30); S.water.frustumCulled = false; S.scene.add(S.water);
    const uW = S.uWr = K.uv(0), bell = S.uBell = K.uv(new T.Vector4(BELL[0], BELL[1], BELL[2], BELL[3]));
    S.rainN = mkRain(T, { n: 3600, box: [26, 20, 26], u: P.u, uW, bell, len: 0.055, wd: 0.014, a: 0.5, seed: 0, amb: '#47506c' });
    S.rainF = mkRain(T, { n: 8000, box: [76, 44, 150], u: P.u, uW, bell, len: 0.075, wd: 0.03, a: 0.4, seed: 40, amb: '#333a52' });
    S.spray = mkRain(T, { n: 1800, box: [44, 1.1, 120], u: P.u, uW, bell: K.uv(new T.Vector4()), vel: [0, -0.4, 0], len: 0.05, wd: 0.05, a: 0, seed: 80, amb: '#3a425c', lit: 0.5, y0: WY - 0.02 });
    S.scene.add(S.rainF); S.scene.add(S.rainN); S.scene.add(S.spray); S.cpv = new T.Vector3();
    S.ln = LN.map(q => { const m = mkLine(T, q); S.scene.add(m); return m; });
    /* steinstøvet der hver rift går gjennom en søyle på alteret, sett fra kameraet som viser den: det blir hengende lenge */
    S.uWp = K.uv(0); const CAMS = [[-0.4, SP.NAVE + 1.3, 26.4], [-6.9, 3.5, 11.2], [0.6, WY + 1.6, 32], [0.6, WY + 1.6, 32]];
    S.dusts = LN.map((q, li) => { const Cm = CAMS[li], ax = q.a[0] - Cm[0], ay = q.a[1] - Cm[1], az = q.a[2] - Cm[2], bx = q.b[0] - Cm[0], by = q.b[1] - Cm[1], bz = q.b[2] - Cm[2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, pts = [];
      for (const c of P.cols.slice(0, 4)) { const y = Cm[1] - (nx * (c.x - Cm[0]) + nz * (c.z - Cm[2])) / ny; if (y > c.y0 + 0.8 && y < c.top + 0.6) pts.push([c.x, y, c.z]); } if (!pts.length) pts.push([0, -90, 0]);
      const m = K.pts(q.main ? 380 : 150, i => { const c = pts[i % pts.length], a = rnd(i, 1 + li) * TAU, k = 0.5 + 2.8 * rnd(i, 2) * rnd(i, 3); return { p: [c[0] + (rnd(i, 4) - 0.5) * 2.3, c[1] + (rnd(i, 5) - 0.5) * 0.7, c[2] + (rnd(i, 6) - 0.5) * 2.3], v: [cos(a) * k, 0.4 + 2.2 * rnd(i, 7), sin(a) * k + 1], b: 0.25 * rnd(i, 8), l: 3 + 3 * rnd(i, 9), z: 1.1 + 2.4 * rnd(i, 10) }; },
        { t0: 1e5, g: 0.9, drag: 0.9, px: 250, c: ['#5a3a5e', '#3a2742', '#1e1626'], fade: 0.3, a: 0.22, sway: 0.25, sz0: 0.4, sz1: 2.0 }); m.material.uniforms.uTime = S.uWp; m.frustumCulled = false; m.renderOrder = 5; S.scene.add(m); return m; }); };

  /* ---------- Tidslinjene: regnets helling (vinden mot ham, m/s), perlenes lys, mørket før kuttet ---------- */
  const pullE = t => { const a = t - Q.GO; return a < 0 ? -0.07 * sm5((t - Q.LEAN) / 1.9) : -0.07 * Math.exp(-a / 0.12) + 1 - (1 + 2.6 * a) * Math.exp(-2.6 * a); };   /* inntrekkingen: 0 → 1 (et lite oppspill motsatt vei først) */
  const HOLD = Q.L3 + 1.85, dark = t => t < Q.REND ? 0.8 * sm5((t - (Q.L3 + 1.1)) / 2.5) : 0, fl = (t, t0, d, k) => t < t0 ? 0 : k * Math.exp(-(t - t0) / d);
  const leanK = t => { if (t < Q.LEAN) return 0; if (t < Q.GO) return 2.4 * sm5((t - Q.LEAN) / 1.9); const a = t - Q.GO, pull = 2.4 * Math.exp(-a / 0.4) + 27 * 2.718 * 2.6 * a * Math.exp(-2.6 * a);
    return pull + (t < Q.REND ? 5 * sm5((t - (Q.L3 + 0.7)) / 2.6) : 5 * Math.exp(-(t - Q.REND) / 0.12)); };
  const offZ = (() => { const dt = 1 / 60, n = Math.ceil((Q.LEN + 40) / dt), a = new Float64Array(n + 1); for (let i = 0; i < n; i++) a[i + 1] = a[i] + dt * leanK((i + 0.5) * dt); return t => { const x = c01(t / (n * dt)) * n, i = min(n - 1, floor(x)); return -mix(a[i], a[i + 1], x - i); }; })();
  const di = t => { if (t >= Q.REND) return 1.2 + 2.0 * Math.exp(-(t - Q.REND) / 0.6) + 0.1 * sin(TAU * (t - Q.REND) / 4.2);
    return (0.5 + 0.05 * sin(TAU * t / 6.3) + fl(t, Q.EYE, 1.4, 0.3) + 0.3 * sm5((t - Q.LEAN) / 2) + fl(t, Q.GO, 1.2, 1.2) + 0.1 * stp(t, Q.GO) + fl(t, Q.L1, 0.8, 0.8) + fl(t, Q.L2, 0.8, 0.8) + fl(t, Q.L3, 0.8, 0.8) + 0.1 * (stp(t, Q.L1) + stp(t, Q.L2))) * (1 - 0.88 * dark(t)); };

  /* ---------- Verden for hvert bilde ---------- */
  const world = (S, t, o) => { const U = K.U(), u = S.P.u, wu = S.wu, d = o.di == null ? di(t) : o.di, dk = o.dk == null ? dark(t) : o.dk, aft = o.aft == null ? (t >= Q.REND ? 1 - Math.exp(-(t - Q.REND) / 0.5) : 0) : o.aft, lk = o.lean == null ? leanK(t) : o.lean, oz = o.off == null ? offZ(t) : o.off;
    S.uWr.value = o.w == null ? t : o.w; u.uW.value = t; wu.uW.value = t; S.uWp.value = t; u.uDia.value.set(o.hx || 0, 8.9, (o.hz || 0) + 1.2, d); u.uDiaR.value = 15;
    const am = (1 - 0.5 * dk) * (o.amb == null ? 1 : o.amb); u.uAmbC.value.setRGB(0.085 * am, 0.105 * am, 0.165 * am); u.uKyC.value.setRGB((0.05 + 0.34 * aft) * am, (0.065 + 0.1 * aft) * am, (0.11 + 0.24 * aft) * am); u.uJt.value.set(0, 0, 0, 0);
    U.uKey.value.set(-0.25, 0.5, -0.83).normalize(); U.uFog.value.set(46, 260, 0.94); U.uGlow.value = 0; S.sky.u.uSk.value.set(0.012, 0.92, 1 - 0.15 * dk, 0.1);
    wu.uP1.value.set(S.p1.x, S.p1.y, S.p1.z, d); wu.uP2.value.set(S.p2.x, S.p2.y, S.p2.z, d); wu.uRt.value.set(t, RSP, 400, 0); wu.uFl.value = oz * 1.4; wu.uRn.value = 1; wu.uGl.value = (o.gl == null ? 1 : o.gl) * (1 - 0.6 * c01(lk / 12));   /* gjenskinnet dempes mens vannet strømmer (blinkgrensen) */ wu.uRf.value.w = 0.3 * aft;
    wu.uRg.value.w = o.rk == null ? (t < Q.GO ? 1 : 0.7) + fl(t, Q.GO + 1.1, 1.6, 2.2) + fl(t, Q.REND, 1.8, 1.8) : o.rk;
    for (const m of [S.rainN, S.rainF, S.spray]) { m.u.uLean.value.set(0, 0, -lk); m.u.uOff.value.set(0, 0, oz); } S.spray.u.uA.value = 0.9 * c01(lk / 9); S.uBell.value.w = BELL[3];
    S.ln.forEach((m, i) => { const q = LN[i], on = o.ln ? o.ln[i] : t >= q.t0; m.visible = !!on; if (!on) return; const a = o.ln ? 9 : t - q.t0, c = o.ln ? 9 : t - Q.REND, br = o.ln ? 1 : brk(t), mu = m.u;
      mu.uGrow.value = q.main ? 1 : c01(a / 0.3); mu.uOpen.value = q.w1 * br * (1 + 0.3 * (o.ln ? 1 : drift(t))) * (o.wk || 1); mu.uFlash.value = q.main && c >= 0 ? Math.exp(-c / 0.1) : 0;
      mu.uK.value = (c >= 0 ? (q.main ? 0.8 + 1.5 * Math.exp(-c / 0.4) : 0.34 + 0.6 * Math.exp(-c / 0.3)) : (0.42 + 1.3 * Math.exp(-a / 0.35)) * (1 - 0.55 * dk)) * (o.lk || 1); });
    S.dusts.forEach((m, i) => { m.material.uniforms.uT0.value = o.dust == null ? LN[i].t0 : o.dust; }); };
  /* figurenes lys: mørke kropper med smal kant; perlene og linjene er lyset. Etter kuttet kommer kanten fra riften (rosa). */
  const figLook = (S, t, o) => { const U = K.U(), d = o.di, k = o.body == null ? 1 : o.body, rp = o.rimP || 0;
    U.uKeyC.value.setRGB((0.15 + 0.05 * d) * k, (0.17 + 0.035 * d) * k, (0.27 + 0.05 * d) * k); U.uShC.value.setRGB(0.032 * k, 0.036 * k, 0.062 * k); U.uRimK.value = (o.rim == null ? 0.8 : o.rim) + 0.25 * rp; U.uRimC.value.setRGB(mix(0.62, 1, rp), mix(0.69, 0.5, rp), mix(0.87, 0.84, rp));
    S.mP.uniforms.uCrack.value = o.pearl; S.mP.uniforms.uCrackC.value.setRGB(1, 0.42, 0.8); S.mL.uniforms.uCrack.value = o.line; S.mL.uniforms.uCrackC.value.setRGB(1, 0.3, 0.76);
    S.f.eye(0, o.eye === 2 ? 0 : o.eye === 1 ? 0.75 : 0.5, o.eye ? 0.7 + 0.5 * (o.ek || 0) : 0); S.f.set('uFlK', 0);
    if (S.hm) { const hk = o.hk == null ? 1 : o.hk, pk = min(1.3, 0.45 + 0.35 * d); for (const m of S.hm) { const q = m.uniforms; q.uShC.value.setRGB(0.02 * hk, 0.02 * hk, 0.036 * hk); q.uKeyC.value.setRGB(0.036 * hk, 0.036 * hk, 0.062 * hk); q.uRimC.value.setRGB(pk, 0.5 * pk, 0.84 * pk); q.uRimK.value = 1.5; } } };

  /* ---------- Figurene ---------- */
  const LINE = (r, g, b) => r - g > 0.14 && b - g > 0.1 ? c01((r - g - 0.1) / 0.2) : 0, PRL = (r, g, b) => r > 0.75 && r - b > 0.1 && g < 0.85 ? 1 : r - g > 0.14 && b - g > 0.1 ? 0.3 : 0;
  const mkFig = (S, K, T) => { const gl = K.model('palkia'); if (!gl) throw new Error('palkia.glb mangler i pakken');
    const f = K.figure(gl, { glow: [[/BodyB1/, PRL], [/BodyA1/, LINE], [/BodyC/, () => 1]] }); S.scene.add(f.root); S.figs.push(f); S.f = f; S.rg = mkRig(T, f);
    const mP = S.mP = f.mats.mask, mL = S.mL = f.mats.mask_BodyA1 || f.mats.mask; for (const m of [mP, mL]) { m.uniforms.uCrack = { value: 0 }; m.uniforms.uCrackC = { value: new T.Color(1, 0.4, 0.8) }; }
    if (f.mats.mask_BodyC) { f.mats.mask_BodyC.uniforms.uCrack = mP.uniforms.uCrack; f.mats.mask_BodyC.uniforms.uCrackC = mP.uniforms.uCrackC; }
    const V = (x, y, z) => new T.Vector3(x, y, z); S.AX = { X: V(1, 0, 0), Y: V(0, 1, 0), Z: V(0, 0, 1) }; S.p1 = V(P1[0], P1[1], P1[2]); S.p2 = V(P2[0], P2[1], P2[2]); S.pr1 = V(2.75, 7.27, 0.59); S.pr2 = V(-2.75, 7.27, 0.59);
    S.e0 = V(0, 10.36, 3.5); S.eyeP = V(0, 11, 4); S.headP = V(0, 11, 3); S.tg = V(0, 0, 0); S.plv = V(0, 0, 0); S.claw = V(0, 0, 0); f.set('uKf', [0.42, 0.46, 0.66]);
    /* mennesket: trenermodellen i pakken (Brendan), 1,8 m. Det brukes annerledes enn hos Rayquaza (Brendan med lykt, liten under kjempen): her er det forgrunnen
       avstanden måles mot, bare sett bakfra og stort, som et svart omriss uten eget lys (perlene tegner kanten). Uten modellen går filmen uten menneske. */
    const gb = K.model('brendan'); if (gb) { const h = K.figure(gb, { id: 230 }); h.root.scale.setScalar(HK); S.scene.add(h.root); S.figs.push(h); S.h = h; S.hr = mkRig(T, h); S.hm = Object.values(h.mats);
      for (const m of S.hm) { m.uniforms.uShC = { value: new T.Color() }; m.uniforms.uKeyC = { value: new T.Color() }; m.uniforms.uRimC = { value: new T.Color() }; m.uniforms.uRimK = { value: 1 }; m.uniforms.uRim = { value: V(0, 0.55, -0.83).normalize() }; } }
    return f; };

  /* ---------- Stillingen og skuespillet. Modellen står i bindestillingen (beina rett ut, armene rett fram, hodet mot himmelen), så hele stillingen settes her:
     føttene trekkes inn under kroppen (IK), armene henger foran brystet (IK, hånda følger underarmen), halen løftes fra bakken, og hodet ser ned mot oss.
     Skuespillet: han ser opp i regnet og har det for seg selv; øyet åpnes og hodet snur (EYE); han ser ned på oss; hånda åpnes (L2); armen løftes (L3) og holdes
     høyt mens brystet og finnene åpner seg; ett slag fra hoften (REND), et skjelv som vandrer gjennom kroppen, og roen etterpå. ---------- */
  const PZ = G3D.pz484 = { wy: 1, fx: 2.1, fz: 0.6, kx: 0.6, kz: 0.8, tail: 0.3 };
  const wuK = t => t < Q.REND - 0.1 ? sm5((t - (Q.L3 + 0.15)) / 1.7) + 0.06 * seg(t, HOLD, Q.REND - 0.1) : 0, slK = (t, d) => { const a = t - (Q.REND - 0.1) + (d || 0); return a < 0 ? 0 : 1 - (1 + 14 * a) * Math.exp(-14 * a); }, recK = t => sm5((t - (Q.REND + 2.4)) / 2.8);
  const dip = (t, d) => { const a = t - Q.REND - (d || 0); return a < 0 ? 0 : Math.exp(-3.2 * a) * sin(8.5 * a); };
  const headT = t => t < Q.EYE ? [0.16, 0.6] : t < Q.L1 + 0.1 ? [0.62, 0.06] : t < Q.L2 + 0.1 ? [1.05, -0.15] : t < Q.L3 + 0.1 ? [0.92, -0.5] : t < Q.REND - 0.06 ? [0.42, 0.12] : t < Q.REND + 1.7 ? [0.98, -0.06] : t < Q.S6 + 0.2 ? [0.8, 0] : [0.86, -0.22];
  const HSP = X.follow(headT, { f: 0.5, z: 0.95, t0: Q.EYE - 0.5 }), THR = X.follow(t => stp(t, Q.REND - 0.03, Q.REND + 1.4), { f: 2.4, z: 0.6, t0: Q.REND - 0.5 }), JSP = X.follow(t => t >= Q.REND - 0.03 ? (t < Q.REND + 1.9 ? 1 : 0.06) : 0, { f: 5, z: 0.8, t0: Q.REND - 0.5 });
  const HND = X.follow(t => stp(t, Q.L2 + 0.15, Q.L3 + 0.1), { f: 0.6, z: 1, t0: Q.L2 }), R0 = [-2.2, 5.7, 3.3], RH = [-2.9, 6.9, 3.9], RU = [-4.0, 12.4, -0.2], RC1 = [-5.0, 8.4, 2.4], RD = [1.0, 5.3, 4.4], RC2 = [-1.6, 10.4, 5.8], L0 = [2.2, 5.7, 3.3], LW = [2.6, 6.6, 3.6], LS = [3.3, 6.0, 0.9];
  const bez = (a, c, b, u) => a.map((v, i) => (1 - u) * (1 - u) * v + 2 * u * (1 - u) * c[i] + u * u * b[i]), lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const rArm = t => { const base = lerp3(R0, RH, HND(t)); if (t < Q.REND - 0.1) return bez(base, RC1, RU, min(1.06, wuK(t))); const top = bez(R0, RC1, RU, 1.06); return lerp3(bez(top, RC2, RD, slK(t)), R0, recK(t)); };
  const TAIL = ['Tail1', 'Tail2', 'Tail3', 'Tail4', 'Tail5'], tailD = t => { const w = wuK(t), s = slK(t) * (1 - recK(t)); return [-0.08 * w + 0.14 * s + 0.12 * dip(t, 0.1), 0.03 * sin(TAU * t / 9) + 0.32 * w - 0.55 * s, 0]; };
  const TCH = X.chain({ bones: TAIL, drive: tailD, f: 0.7, fo: 0.82, z: 0.5, lim: 0.5, t0: 0 });
  const TUP = X.follow(t => stp(t, Q.GO + 0.2) * 1 + 0.5 * stp(t, Q.EYE), { f: 0.7, z: 1, t0: Q.EYE - 0.2 }), TFL = X.follow(t => stp(t, Q.REND - 0.02, Q.REND + 0.9), { f: 3, z: 0.7, t0: Q.REND - 0.4 });   /* mennesket: ser opp, og krymper seg i kuttet */
  const pose = (S, t) => { const rg = S.rg, AX = S.AX, b = sin(TAU * t / 5.2), z = PZ, h = HSP(t), w = wuK(t), r = recK(t), s = slK(t) * (1 - r), sh = slK(t, 0.035) * (1 - r), ss = slK(t, 0.018) * (1 - r), th = THR(t), d0 = dip(t, 0), tl = TCH.at(t), td = tailD(t); rg.reset();
    /* kroppen: pusten; oppspillet (opp og bak, brystet åpnes, høyre skulder bak); slaget (hoften først, så ryggen, fram og ned); skjelvet */
    rg.move('Waist', 0.22 * s - 0.1 * w, z.wy + 0.05 * b + 0.3 * w - 0.5 * s + 0.2 * d0, -0.45 * w + 0.8 * s); rg.rot('Waist', AX.Y, -0.14 * w + 0.17 * sh);
    rg.rot('Spine1', AX.X, -0.012 * b - 0.07 * w + 0.12 * s).rot('Spine1', AX.Y, -0.16 * w + 0.2 * ss).rot('Spine2', AX.X, -0.01 * b - 0.07 * w + 0.1 * s + 0.05 * dip(t, 0.05)).rot('Spine2', AX.Y, -0.16 * w + 0.2 * ss);
    rg.rot('RShoulder', AX.Z, -0.24 * w + 0.1 * s).rot('LShoulder', AX.Z, -0.08 * w);
    const pit = h[0] + 0.02 * b - 0.08 * w + 0.12 * th + 0.1 * dip(t, 0.09), yaw = h[1] + 0.1 * w - 0.12 * s;
    rg.rot('Neck1', AX.Y, 0.25 * yaw).rot('Neck1', AX.X, 0.3 * pit).rot('Neck2', AX.Y, 0.25 * yaw).rot('Neck2', AX.X, 0.25 * pit).rot('Neck3', AX.Y, 0.2 * yaw).rot('Neck3', AX.X, 0.2 * pit).rot('Head', AX.Y, 0.3 * yaw).rot('Head', AX.X, 0.25 * pit);
    rg.rot('Jaw', AX.X, 0.5 * max(0, JSP(t)) + 0.01 * (1 + b));
    rg.rot('Tail1', AX.X, z.tail + td[0] + tl[0][0]).rot('Tail1', AX.Y, td[1] + tl[0][1]); for (let i = 1; i < 5; i++) rg.rot(TAIL[i], AX.X, [0.5, 0.3, 0.2, 0.1][i - 1] * z.tail + tl[i][0]).rot(TAIL[i], AX.Y, tl[i][1]);
    const fin = z.fin != null ? z.fin : 0.5 * w * (1 - slK(t)) + 0.85 * fl(t, Q.REND, 1.3, 1) * slK(t) + 0.22 * stp(t, Q.REND) + 0.08 * dip(t, 0.07) + 0.03 * b;
    rg.rot('LFeeler', AX.Y, 0.5 * fin).rot('RFeeler', AX.Y, -0.5 * fin).rot('LFeeler', AX.X, -0.4 * fin).rot('RFeeler', AX.X, -0.4 * fin);
    rg.solve(); const tg = S.tg, pl = S.plv, ra = z.ra || rArm(t), la = z.la || L0.map((v, i) => v + (LW[i] - v) * w * (1 - slK(t)) + (LS[i] - v) * s);
    rg.ik('LThigh', 'LLeg', 'LFootSub', tg.set(z.fx, 1.45, z.fz), pl.set(z.kx, 0.25, z.kz).normalize()).ik('RThigh', 'RLeg', 'RFootSub', tg.set(-z.fx, 1.45, z.fz), pl.set(-z.kx, 0.25, z.kz).normalize());
    rg.ik('LArmA', 'LForeArm', 'LHand', tg.set(la[0], la[1], la[2]), pl.set(1, 0.1, -0.5).normalize(), 1).ik('RArmA', 'RForeArm', 'RHand', tg.set(ra[0], ra[1], ra[2]), pl.set(-1, 0.15 - 0.5 * w, -0.5).normalize(), 1);
    rg.solve(); rg.at('LArmB', S.pr1, S.p1); rg.at('RArmB', S.pr2, S.p2); rg.at('Head', S.e0, S.eyeP); S.headP.copy(rg.N.Head.P); S.claw.copy(rg.N.RHand.P);
    if (S.h) { const p = t < Q.L1 ? TR1 : t < Q.L3 ? TR2 : TR3, hr = S.hr, up = TUP(t), fz = TFL(t); S.h.root.visible = S.hv == null ? t >= Q.S2 && t < Q.S6 : !!S.hv; S.h.root.position.set(p[0], p[1], p[2]); S.h.root.rotation.y = PI + (t < Q.L1 ? 0 : t < Q.L3 ? -0.12 : 0.1); hr.reset();
      hr.rot('LArmA', AX.Z, -1.22 + 0.25 * fz).rot('RArmA', AX.Z, 1.22 - 0.25 * fz).rot('LForeArm', AX.Z, -0.1 - 0.5 * fz).rot('RForeArm', AX.Z, 0.1 + 0.5 * fz).rot('Neck', AX.X, -0.08 - 0.1 * up + 0.2 * fz).rot('Head', AX.X, -0.1 - 0.22 * up + 0.3 * fz)
        .rot('Spine1', AX.X, 0.16 * fz).rot('Spine2', AX.X, -0.03 - 0.05 * up + 0.01 * sin(TAU * t / 3.7) + 0.12 * fz); hr.solve(); } };

  /* ---------- Kameraene ---------- */
  const aimW = (S, c) => { S.fov = c[6]; const cp = S.cpv.set(c[0], c[1], c[2]), tn = Math.tan(c[6] * RAD / 2); S.sky.position.copy(cp);
    const dx = c[3] - c[0], dy = c[4] - c[1], dz = c[5] - c[2], dl = Math.hypot(dx, dy, dz) || 1, fx = dx / dl, fy = dy / dl, fz = dz / dl;
    S.rainN.u.uCen.value.set(cp.x + fx * 9, cp.y + fy * 9 + 3, cp.z + fz * 9); S.rainF.u.uCen.value.set(cp.x * 0.5, 14, cp.z + fz * 62); S.spray.u.uCen.value.set(cp.x * 0.5, WY + 0.55, cp.z + fz * 50);
    for (const m of [S.rainN, S.rainF, S.spray]) m.u.uTan.value = tn; for (const m of S.ln) m.u.uTanL.value = tn; K.U().uRim.value.set(fx, fy + 0.45, fz).normalize(); };
  const setC = (S, c) => { K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); aimW(S, c); };
  const lv = (c, t, sd, rig) => X.liv(c, t, { fov: c[6], rig: rig || 'stativ', seed: sd });
  /* avstanden trekkes inn: mennesket holdes like stort og på samme sted i bildet (hodet i sx, sy) mens kameraet kjører bakover og linsa blir lang */
  const ots = t => { const e = pullE(t), d = 3.2 * Math.pow(6.25, e), th = 2.41 / d, cx = -0.2, cy = SP.NAVE + 0.95, cz = TR1[2] + d, tx = TR1[0] - cx, ty = SP.NAVE + 1.72 - cy, yT = Math.atan2(tx, d), pT = Math.atan2(ty, Math.hypot(tx, d)), yC = yT + Math.atan(0.5 * th), pC = pT + Math.atan(0.43 * th);
    return [cx, cy, cz, cx + 60 * sin(yC) * cos(pC), cy + 60 * sin(pC), cz - 60 * cos(yC) * cos(pC), 2 * Math.atan(th) / RAD]; };
  const SH = { water: t => { const u = sm5((t - 1.5) / 3.8), k = t / 5.7; return [-4.7 + 0.7 * u, WY + 0.5 + 1.1 * u, 71.2 - 1.3 * k, mix(-3.7, -0.7, u), mix(WY - 0.35, 2.4, u), mix(63.5, 30, u), 44]; },
    tele: t => { const u = (t - Q.S1B) / 4; return [-3.6 + 0.3 * u, SP.NAVE + 1.5, 64 - 1.5 * u, 0.2, 11.0 + 0.5 * sm5((t - Q.EYE) / 1.8), 1.2, 9.5]; },
    ots, low: t => { const u = (t - Q.L1) / 4; return [-0.4 - 0.15 * u, SP.NAVE + 1.3, 26.4 - 0.25 * u, 0.9, 8.2 + 0.3 * sm5(u * 1.4), 0, 54]; },
    arm: t => { const u = sm5((t - Q.L2) / 3.6); return [-6.9 + 0.4 * u, 3.5 + 0.3 * u, 11.2 - 0.4 * u, -1.9, 8.5 + 0.7 * u, 1.9, 40]; },
    wide: t => [0.6, WY + 1.6, 32, -0.2, 5.6, 0, 50],
    near: t => { const u = (t - Q.S6) / 4; return [-5.0 + 0.5 * u, -1.5 + 0.1 * u, 17.8 - 1.2 * u, 0.2, 9.4, 0.8, 42]; },
    name: t => { const u = c01((t - Q.NAME) / 24); return [1.6 - 0.3 * u, WY + 1.7, 30.5 - 0.5 * u, -0.3, 6.0, 0, 50]; } };
  const shot = (S, name, sd, t, rig) => { const d = G3D.dp484; setC(S, d ? d.slice(0, 7) : lv(SH[name](t), t, sd, rig)); S.shot = name; }, ringAt = (S, t, x, z) => { S.wu.uRt.value.x = t - Q.T0 + Math.hypot(x - RC[0], z - RC[1]) / RSP; };   /* en ring er akkurat her på hvert slag */
  G3D.def('c3:484', { get live() { return !!G3D.dp484; }, len: Q.LEN, hold: 1, R: Q.REND, at: AT, fig: 2, models: ['palkia', 'brendan'], edge: null, env: ENV,
    mus: { song: 'Lake Caverns', auto: 62.75, bar: [14.76, 4], next: { fade: 0.6, gap: 0.4, at: 0, hit: 0.32 } },
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(S, K, T); return S; },
    act(S, t, o) { pose(S, t); const d = di(t), dk = dark(t), aft = t >= Q.REND ? 1 : 0; world(S, t, {});
      figLook(S, t, { di: d, pearl: 0.2 + 0.1 * min(d, 3), line: t < Q.GO ? 0.07 * sm5((t - Q.GO + 0.6) / 0.6) : t < Q.REND ? (0.1 + 0.16 * sm5((t - Q.L2) / 2.5) + 0.2 * fl(t, Q.L2, 1.2, 1)) * (1 - 0.9 * dk) : 0.22 + 0.5 * Math.exp(-(t - Q.REND) / 0.8),
        eye: t < Q.EYE ? 0 : t >= Q.REND - 0.03 && t < Q.REND + 2.2 ? 2 : 1, ek: hit(t, Q.EYE, 1.2) + aft * Math.exp(-(t - Q.REND) / 1.5), body: (1 - 0.5 * dk) * (0.5 + 0.5 * sm5((t - Q.GO) / 1.5)), rim: 0.8 + 0.35 * dk, rimP: aft * (1 - Math.exp(-(t - Q.REND) / 0.3)) });
      if (G3D.dq484) G3D.dq484(S, K, t); },   /* dq484: prøvekrok (dreieboka); gjør ingenting i appen */
    shots: [[0, (S, u, a, t) => { shot(S, 'water', 3, t, 'kran'); ringAt(S, t, -3.9, 66.5); S.post.fade = 1 - sm5((t - 0.12) / 0.6); S.post.vig = 0.55; }],
      [Q.S1B, (S, u, a, t) => { shot(S, 'tele', 4, t, 'kran'); K.U().uFog.value.x = 150; S.post.vig = 0.55; }],
      [Q.S2, (S, u, a, t) => { shot(S, 'ots', 5, t); ringAt(S, t, TR1[0], TR1[2]); K.U().uFog.value.x = 46 + 70 * c01(pullE(t)); S.post.vig = 0.5; S.post.sh = X.hk(S, t, Q.GO, 1.5, 0.7, 'p'); }],
      [Q.L1, (S, u, a, t) => { shot(S, 'low', 7, t); S.post.vig = 0.5; }],
      [Q.L2, (S, u, a, t) => { shot(S, 'arm', 9, t, 'kran'); S.post.vig = 0.5; }],
      [Q.L3, (S, u, a, t) => { shot(S, 'wide', 11, t); S.post.vig = 0.48; S.post.sh = X.hk(S, t, Q.REND, 0.5, 1.1, 's', [0, 9, -16]); }],
      [Q.S6, (S, u, a, t) => { shot(S, 'near', 13, t, 'kran'); S.post.vig = 0.5; }],
      [Q.NAME, (S, u, a, t) => { shot(S, 'name', 15, t); S.post.vig = 0.5; }]] });

  /* ---------- Det som ligger oppå bildet: forskyvningen langs riftene (et kart til etterbehandlingen), perlenes og øyets lys, og sporet etter kloa ---------- */
  /* Kartet (256 × 192, rødt og grønt rundt 128): hver linje deler bildet i to halvplan. Siden der han står, står stille, og den andre glir langs linja; kuttet dreier den også litt,
     så regnet faller i ulik vinkel på hver side. Over kroppen hans er forskyvningen null (rommet kuttes, ikke han som står i det). */
  const WA = 96; let wcv = null;
  const warpMap = (S, t, P, L, ref) => { const act = L.filter(q => q.s > 0.05 || q.th); if (!act.length) return; if (!wcv) { wcv = document.createElement('canvas'); wcv.width = 256; wcv.height = 192; wcv._v = 0; }
    const x = wcv.getContext('2d'), k = 127 / WA, rgb = (r, g) => 'rgb(' + Math.round(max(0, r)) + ',' + Math.round(max(0, g)) + ',0)'; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    const half = (q, sg) => { const tx = q.tx, ty = q.ty, nx = -ty * sg, ny = tx * sg, ax = q.x / 2, ay = q.y / 2; x.beginPath(); x.moveTo(ax - tx * 700, ay - ty * 700); x.lineTo(ax + tx * 700, ay + ty * 700); x.lineTo(ax + tx * 700 + nx * 700, ay + ty * 700 + ny * 700); x.lineTo(ax - tx * 700 + nx * 700, ay - ty * 700 + ny * 700); x.closePath(); };
    /* fargene legges sammen ('lighter'), så bunnen (128 minus alt som trekker ned) må holde seg over null: går regnestykket ikke opp, krympes alt (sc) */
    const build = sc => { const fills = []; let br = 128, bg = 128;
      for (const q of act) { const mv = (ref[0] - q.x) * -q.ty + (ref[1] - q.y) * q.tx > 0 ? -1 : 1, cx = -2 * q.s * q.tx * k * mv * sc, cy = -2 * q.s * q.ty * k * mv * sc;   /* siden der han står, står stille; den andre viser bildet flyttet langs linja (den henter fra motsatt vei) */
        if (cx >= 0) fills.push([q, mv, rgb(cx, 0)]); else { br += cx; fills.push([q, -mv, rgb(-cx, 0)]); } if (cy >= 0) fills.push([q, mv, rgb(0, cy)]); else { bg += cy; fills.push([q, -mv, rgb(0, -cy)]); }
        if (q.th) { const th = q.th * mv * 2 * sc, y0 = th * q.y * k, y1 = -th * (384 - q.y) * k, m = max(0, -min(y0, y1)), x0 = -th * q.x * k, x1 = th * (512 - q.x) * k, mx = max(0, -min(x0, x1)); br -= m; bg -= mx; fills.push([q, -mv, rgb(m, 0)], [q, -mv, rgb(0, mx)]);   /* dreiningen om linjas midtpunkt: d = θ · (−(y − cy), x − cx), som to jevne overganger */
          const gy = x.createLinearGradient(0, 0, 0, 192); gy.addColorStop(0, rgb(m + y0, 0)); gy.addColorStop(1, rgb(m + y1, 0)); fills.push([q, mv, gy]); const gx = x.createLinearGradient(0, 0, 256, 0); gx.addColorStop(0, rgb(0, mx + x0)); gx.addColorStop(1, rgb(0, mx + x1)); fills.push([q, mv, gx]); } }
      return br < 1 || bg < 1 ? null : [fills, br, bg]; }, B = build(1) || build(0.7) || build(0.45); if (!B) return;
    x.fillStyle = rgb(B[1], B[2]); x.fillRect(0, 0, 256, 192); x.globalCompositeOperation = 'lighter';
    for (const f of B[0]) { half(f[0], f[1]); x.fillStyle = f[2]; x.fill(); }
    x.globalCompositeOperation = 'source-over'; for (const e of S.prot || []) { x.save(); x.translate(e[0] / 2, e[1] / 2); x.scale(e[2] / 2, e[3] / 2); const g = x.createRadialGradient(0, 0, 0.62, 0, 0, 1); g.addColorStop(0, 'rgba(128,128,0,1)'); g.addColorStop(1, 'rgba(128,128,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, TAU); x.fill(); x.restore(); }
    if (S.plate) { const g = x.createLinearGradient(0, 138, 0, 150); g.addColorStop(0, 'rgba(128,128,0,0)'); g.addColorStop(1, 'rgba(128,128,0,1)'); x.fillStyle = g; x.fillRect(0, 138, 256, 54); }
    wcv._v++; P.warp = { map: wcv, a: WA }; };
  /* linjene i bildet: hvor de står på skjermen nå (et punkt og retningen), med gliden og dreiningen */
  const lineScr = (S, t, o) => { const out = []; LN.forEach((q, i) => { const on = o && o.ln ? o.ln[i] : t >= q.t0; if (!on) return; const A = S.ln[i].u.uA.value, B = S.ln[i].u.uB.value, a = K.proj(A.x, A.y, A.z), b = K.proj(B.x, B.y, B.z); if (!(a.z < 1) || !(b.z < 1)) return; const dx = b.x - a.x, dy = b.y - a.y, dl = Math.hypot(dx, dy) || 1;
      out.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, tx: dx / dl, ty: dy / dl, s: o && o.ln ? q.s1 * 1.25 : slip(q, t), th: q.main ? 0.03 * (o && o.ln ? 1.2 : brk(t) + 0.2 * drift(t)) : 0, main: q.main, ax: a.x, ay: a.y, bx: b.x, by: b.y }); }); return out; };
  const protect = (S, tr) => { const fov = S.fov || 45, cp = K.camPos(), L = [], one = (x, y, z, hgt, kx, ky) => { const p = K.proj(x, y, z); if (!(p.z < 1)) return; const d = Math.hypot(cp.x - x, cp.y - y, cp.z - z), h = hgt * 384 / (2 * d * Math.tan(fov * RAD / 2)); L.push([p.x, p.y, h * kx, h * ky]); };
    one(0, 7.4, 0.5, 14.5, 0.46, 0.66); S.prot = L; };
  const glows = (S, t, d, eyeOn, ek) => { const cp = K.camPos(), fov = S.fov || 45, pxm = (x, y, z) => 384 / (2 * max(2, Math.hypot(cp.x - x, cp.y - y, cp.z - z)) * Math.tan(fov * RAD / 2));
    for (const [p, sx] of [[S.p1, 1], [S.p2, -1]]) { const q = K.proj(p.x + 0.25 * sx, p.y, p.z); if (!(q.z < 1)) continue; const vx = cp.x - p.x, vz = cp.z - p.z, vl = Math.hypot(vx, vz) || 1, face = c01(0.55 + 0.9 * (vx * sx) / vl + 0.25 * vz / vl), px = pxm(p.x, p.y, p.z), k = min(d, 3.2); if (face < 0.02) continue;
      const nr = min(1, 12 / px); C.blob(q.x, q.y, max(2.2, 0.55 * px) * (0.8 + 0.25 * k), '#ffd9f2', (0.26 + 0.14 * k) * face * nr, 1); C.blob(q.x, q.y, max(7, 2.8 * px) * (0.7 + 0.3 * k), PEARL, (0.13 + 0.09 * k) * face * (0.4 + 0.6 * nr), 1); }
    if (eyeOn) { const e = S.eyeP, sd = cp.x >= 0 ? 1 : -1, q = K.proj(e.x + 0.42 * sd, e.y, e.z); if (q.z < 1 && cp.z > e.z) { const px = pxm(e.x, e.y, e.z); C.blob(q.x, q.y, max(1.8, 0.42 * px), '#ff4a5e', 0.42 + 0.5 * ek, 1); } } };
  const TXT = 'Palkia has noticed you.', EXP = 2.15, SKIN = { bg: '#0b0612', top: '#ff9ad8', bot: '#5e1f6e', cap: '#f0b8e8', grad: ['#fff4fc', '#ff9ad8', '#b848c8'], lv: '#ffe0f4', ink: [10, 4, 16] };
  /* ---------- Lydene: plassholdere av pakkens egne, med dyp bass fra tonegeneratoren (søkeordene til de riktige står i work/raids3d/palkia/fable.md) ---------- */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.pkregn = k => { pks('Rain Dance', k ? 0.1 : 0.17, { rate: 0.7, len: 7.5, fade: 3 }); return [6]; };
  X.snd.pkring = k => { if (hasT()) { tone(56, 0, 0.55, 0.04 + 0.004 * (k || 0), 'sine', 42); noise(0, 0.3, 0.008, 700, 260); } return [8]; };
  X.snd.pkoye = () => { pks('Mean Look', 0.13, { rate: 0.7, len: 1.4, fade: 1 }); if (hasT()) tone(1320, 0, 0.7, 0.016, 'sine', 1290); return [20, 40, 20]; };
  X.snd.pksug = () => { pks('Cosmic Power', 0.18, { rate: 0.55, len: 2.1, fade: 0.2 }); if (hasT()) tone(38, 0, 2.0, 0.09, 'sine', 76); return [10, 30, 14, 30, 20]; };
  X.snd.pkdra = () => { pks('Gravity', 0.5, { rate: 0.6, len: 3.2, fade: 2 }); pks('Whirlpool', 0.3, { rate: 0.6, len: 3, fade: 2 }); if (hasT()) { tone(36, 0, 2.8, 0.3, 'sine', 25); noise(0, 1.8, 0.09, 420, 90); } return [160, 40, 220]; };
  X.snd.pkrift = k => { pks('Light Screen', 0.3, { rate: 0.8 + 0.08 * (k || 0), len: 1.2, fade: 0.8 }); pks('Psycho Cut', 0.2, { rate: 0.7, len: 0.8, fade: 0.5 }); if (hasT()) { tone(52, 0, 0.9, 0.17, 'sine', 34); tone(1900 + 300 * (k || 0), 0, 0.5, 0.012, 'triangle', 900); } return [70, 30, 40]; };
  X.snd.pklad = () => { pks('Charge', 0.13, { rate: 0.5, len: 2.4, fade: 1.6 }); return [14, 30, 14]; };
  X.snd.pkloft = () => { pks('Dragon Dance', 0.13, { rate: 0.5, len: 1.8, fade: 1.2 }); if (hasT()) tone(62, 0, 1.6, 0.06, 'sine', 98); return [16]; };
  X.snd.pkhold = () => { pks('Cosmic Power', 0.22, { rate: 0.5, len: 2.1, fade: 0.2 }); if (hasT()) tone(30, 0, 2.05, 0.13, 'sine', 60); return [10, 20, 14, 20, 20, 20, 30]; };
  X.snd.pkrend = () => { pks('Spacial Rend', 0.8, { rate: 0.7, len: 4.5, fade: 3 }); pks('Night Slash', 0.4, { rate: 0.55, len: 1.4, fade: 1 }); pks('Hyper Voice', 0.3, { rate: 0.45, len: 3.4, fade: 2.4 }); if (hasT()) { tone(36, 0, 3.6, 0.36, 'sine', 22); tone(72, 0, 2.2, 0.13, 'triangle', 48); noise(0, 0.9, 0.15, 3000, 120); } return [300, 40, 300, 40, 200]; };
  X.snd.pktxt = () => { if (hasT()) { tone(880, 0, 0.03, 0.02); tone(1320, 0.02, 0.02, 0.01, 'triangle'); } return [4]; };
  X.snd.pkglass = () => { pks('Reflect', 0.2, { rate: 0.6, len: 2, fade: 1.4 }); return [30, 20, 30]; };
  X.snd.pkdunk = k => { if (hasT()) { tone(k ? 40 : 46, 0, 1.4, 0.2, 'sine', 28); if (k) tone(1760, 0, 0.9, 0.012, 'sine', 1740); } return [k ? 80 : 50]; };
  X.sfx.push('Rain Dance', 'Mean Look', 'Cosmic Power', 'Gravity', 'Whirlpool', 'Light Screen', 'Psycho Cut', 'Charge', 'Dragon Dance', 'Spacial Rend', 'Night Slash', 'Hyper Voice', 'Reflect');
  const CUES = [0.03, 5.6, 11.2, 16.8, 22.4, 28, 33.6, 39.2, 44.8, 50.4, 56].map((v, i) => [v - LEAD, 'pkregn', i === 4 ? 1 : 0]).concat(Array.from({ length: 14 }, (_, i) => [Q.T0 + i, 'pkring', i]),
    [[Q.EYE, 'pkoye'], [Q.EYE + 0.15, 'pktxt'], [Q.EYE + 0.32, 'pktxt'], [Q.EYE + 0.49, 'pktxt'], [Q.EYE + 0.66, 'pktxt'], [Q.LEAN, 'pksug'], [Q.GO, 'pkdra'], [Q.L1, 'pkrift', 0], [Q.L2, 'pkrift', 1], [Q.L2 + 0.12, 'pklad'], [Q.L3, 'pkrift', 2], [Q.L3 + 0.15, 'pkloft'], [HOLD, 'pkhold'], [Q.REND, 'pkrend'], [Q.REND, 'cry'], [Q.REND + 0.3, 'pkglass'], [Q.S6, 'pkdunk', 0], [Q.NAME, 'pkdunk', 1]])
    .map(c => [c[0] + LEAD].concat(c.slice(1))).sort((a, b) => a[0] - b[0]);   /* lydene på slagene selv (bildet ligger LEAD foran) */

  const REG = { spid: 484, skin: SKIN, cues: CUES,
    look(S, t, P, q) { const d = di(t), dk = dark(t), a = t - Q.REND, ex = G3D.dp484 && G3D.dp484[7];
      P.bloom = 0.36 + 0.08 * min(d, 3); P.bloomT = 0.6; P.vig = q.vig == null ? 0.5 : q.vig; P.vigc = '#020104'; P.grain = 0; P.grade = { tint: '#eef0ff', sat: 1.08, con: 1.06, exp: ex || EXP * (1 - 0.2 * dk + (a >= 0 ? 0.22 * Math.exp(-a / 0.4) : 0)) }; },
    over: (x, t, o) => { const a = t - Q.EYE - 0.15; if (a >= 0 && t < Q.S2) { const f = C.fontN(), n = Math.ceil(TXT.length * c01(a / 0.7)); x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = `${f[1]}8px ${f[0]}`; x.globalAlpha = c01((Q.S2 - t) / 0.3); x.fillStyle = '#ffe0f4'; x.fillText(TXT.slice(0, n), 128 - Math.round(x.measureText(TXT).width / 2), 172); x.globalAlpha = 1; return true; }
      return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Palkia', skin: SKIN })); },
    fx(S, t, P, q) { const d = di(t), a = t - Q.REND, g = C.g; glows(S, t, d, t >= Q.EYE, hit(t, Q.EYE, 1.2) + (a >= 0 ? Math.exp(-a / 1.5) : 0));
      /* avstanden trekkes inn: bildet klemmes mot ham mens det skjer */
      if (S.shot === 'ots' && t >= Q.GO - 0.3) { const p = K.proj(0, 6, 0), v = 2.718 * 2.6 * max(0, t - Q.GO) * Math.exp(-2.6 * max(0, t - Q.GO)); if (p.z < 1) P.bulge = { x: p.x, y: p.y, r: 330, a: -0.2 * v - 0.03 * hit(t, Q.GO, 0.25) }; }
      const L = lineScr(S, t); S.plate = t >= Q.NAME - 0.05; if (L.length) { protect(S); const f = K.proj(0, 0, 3); warpMap(S, t, P, L, [f.x, f.y]); }
      if (a >= -0.06 && a < 0.5) { const m = L.find(l => l.main);
        /* sporet etter kloa: buen hånda har gått de siste tidelene, og kuttet selv som én linje gjennom hele bildet i det det går */
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const N = 9; for (let i = 0; i < N; i++) { const t0 = t - i * 0.018, t1 = t0 - 0.018; if (t1 < Q.REND - 0.1) break; const p0 = rArm(t0), p1 = rArm(t1), s0 = K.proj(p0[0], p0[1], p0[2]), s1 = K.proj(p1[0], p1[1], p1[2]), k = (1 - i / N) * c01(1 - a / 0.4);
          g.strokeStyle = 'rgba(255,170,225,' + (0.5 * k).toFixed(3) + ')'; g.lineWidth = 5 * k + 1; g.beginPath(); g.moveTo(s0.x, s0.y); g.lineTo(s1.x, s1.y); g.stroke(); }
        if (m && a >= 0) { const k = Math.exp(-a / 0.1); g.strokeStyle = 'rgba(255,205,238,' + (0.85 * k).toFixed(3) + ')'; g.lineWidth = 1.5 + 3 * k; g.beginPath(); g.moveTo(m.x - m.tx * 700, m.y - m.ty * 700); g.lineTo(m.x + m.tx * 700, m.y + m.ty * 700); g.stroke();
          g.strokeStyle = 'rgba(255,92,198,' + (0.3 * k).toFixed(3) + ')'; g.lineWidth = 14 * k + 2; g.stroke(); }
        g.restore(); }
      if (a >= 0 && a < 0.9) { const sk = P.shock || (P.shock = []), c = K.proj(0, 9, -16); if (c.z < 1) sk.push({ x: c.x, y: c.y, r: 20 + 760 * a, w: 30 + 50 * a, a: 22 * (1 - a / 0.9) }); } } };
  X.reg('c3:484', REG);

  /* ---------- Arenaen i kampen ('c3:484a'): det kuttede stedet. Samme sted og kamera som Dialgas arena, men natt og regn: vannet står i skipet, perlene er lyset, og
     kuttet står åpent over himmelen (flyttet opp, så ingenting står bak ham og konkurrerer). Verden er forskjøvet langs kuttet, og regnet faller i ulik vinkel på
     hver side. Når stedet slår til, flerrer kuttet opp; i raseriet åpner det seg videre, og regnet heller mot ham. Uten 3D: et enkelt bilde i 2D. ---------- */
  const AH = [1.5, 0, -1], ACB = [-2.5, 3.2, 47, 2, 6.2, 0, 40], ARF = [[-44, 4, -18], [8, 27, -17]], ALN = [0, 0, 0, 1];
  if (typeof ARENA !== 'undefined') ARENA.def(484, { yh: 198, use: [], pose: { cz: 1, k: 1, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#07070d'); gr.addColorStop(0.75, '#14152a'); gr.addColorStop(1, '#2a2b48'); g.fillStyle = gr; g.fillRect(0, 0, 512, 200);
      const gf = g.createLinearGradient(0, 198, 0, 384); gf.addColorStop(0, '#191a2c'); gf.addColorStop(1, '#08080f'); g.fillStyle = gf; g.fillRect(0, 198, 512, 186);
      for (const q of [[120, 214, 20, 150], [236, 206, 15, 96], [470, 210, 22, 170]]) { const gp = g.createLinearGradient(q[0] - q[2] / 2, 0, q[0] + q[2] / 2, 0); gp.addColorStop(0, '#1c1d30'); gp.addColorStop(1, '#0b0b15'); g.fillStyle = gp; g.fillRect(q[0] - q[2] / 2, q[1] - q[3], q[2], q[3]); }
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,92,198,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 18); g.lineTo(500, 92); g.stroke(); g.restore(); C.blob(377, 146, 56, PEARL, 0.22 + 0.08 * sin(TAU * S.t / 4.2), 1); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.5, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Spacial Rend']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(484, { home: AH, foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    cam: () => ({ fv: ACB[6], cp: ACB.slice(0, 3), kq: 0.08, tg: ACB.slice(3, 6) }),
    place(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); S.p1 = new T.Vector3(AH[0] + 2.75, 8.3, AH[2] + 0.6); S.p2 = new T.Vector3(AH[0] - 2.75, 8.3, AH[2] + 0.6);
      S.uBell.value.set(AH[0], 0.5, AH[2] - 0.5, BELL[3]); S.ln[3].u.uA.value.set(ARF[0][0], ARF[0][1], ARF[0][2]); S.ln[3].u.uB.value.set(ARF[1][0], ARF[1][1], ARF[1][2]); for (const m of S.dusts) m.visible = false; return S; },
    dress(S, K, T, fig, m) { /* det din Pokémon står på: en søylestubbe som stikker opp av vannet i skipet (eller en plint, hvis den står på alteret) */
      const P = S.P, alt = m.z < SP.PZ1 && abs(m.x) < SP.PX, y0 = alt ? 0 : SP.NAVE, h = 0.42 - y0, d = new T.Mesh(P.geo.cyl, P.mat.col); d.scale.set(SP.DR * 1.3, h, SP.DR * 1.3); d.position.set(m.x, y0 + h / 2, m.z); d.rotation.y = 0.7; d.frustumCulled = false; S.scene.add(d);
      const b = new T.Mesh(P.geo.box, P.mat.block); b.scale.set(3.6, 0.7, 3.6); b.position.set(m.x, y0 + 0.35, m.z); b.rotation.y = 0.2; b.frustumCulled = false; S.scene.add(b); },
    state(S, t, o, st) { const { p2, fT } = st, fa = fT < 98 ? fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 1.5) : 0, rg = sm5(p2), pu = 0.5 + 0.5 * sin(TAU * t / 4.2), cp = S.cp, tg = S.tg;
      world(S, t, { w: t, di: 1 + 0.12 * pu + 0.4 * rg + 1.2 * zap, dk: 0, aft: 1, lean: 1.6 * rg + 5 * zap, off: -1.6 * rg * t, rk: 0.4 + 1.6 * zap, ln: ALN, wk: 1 + 0.35 * rg + 0.25 * zap, lk: 0.8 + 0.3 * rg + 1.2 * zap, dust: 1e5, hx: AH[0], hz: AH[2], gl: 0.08 + 0.2 * zap });
      aimW(S, [cp[0], cp[1], cp[2], tg[0], tg[1], tg[2], S.fv]); S.zap = zap; S.rgk = rg; S.pu = pu; },
    scene(As, S3, sn, q) { const P = q.P, zap = S3.zap || 0, rg = S3.rgk || 0, pu = S3.pu || 0, fk = As.fk || 1;
      /* perlene lyser på ham og på din Pokémon forfra */
      C.blob(As.foe[0], As.foe[1] - 56 * fk, 50 * fk, PEARL, 0.13 + 0.07 * pu + 0.2 * zap + 0.1 * rg, 1);
      C.lightSet({ amb: C.blend('#5e5a86', '#7a5a92', rg), sat: 0.98, lift: '#06040c', lights: [{ col: '#ff7fd2', a: 0.22 + 0.1 * pu + 0.3 * zap + 0.12 * rg, h: 0.55 }], rim: [{ col: '#ff9ad8', dx: -0.6, dy: -0.8, a: 0.5 + 0.2 * rg }, { col: '#9fb0dd', dx: 0.5, dy: -1, a: 0.35 }],
        me: { amb: '#716c98', sat: 1, lights: [{ col: '#ff8fd6', a: 0.18 + 0.1 * pu + 0.3 * zap, h: 0.45 }], rim: [{ col: '#ffa8de', dx: 0.3, dy: -1, a: 0.5 }] } });
      C.contact(As.foe[0] + 2, As.foe[1] - 3, 60 * fk, { a: 0.75, col: '#020108', sy: 0.15 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.5, col: '#020108', sy: 0.2 });
      /* verden er forskjøvet langs kuttet (ikke de som står i den) */
      S3.prot = null; S3.plate = 0;
      const L = lineScr(S3, 0, { ln: ALN }); for (const l of L) { l.s *= 1 + 0.3 * rg + 0.4 * zap; } if (L.length) warpMap(S3, 0, P, L, [As.foe[0], As.foe[1]]);
      P.bloom = 0.36 + 0.15 * zap; P.bloomT = 0.6; P.vig = 0.42; P.vigc = '#020104'; P.grain = 0; P.grade = { tint: '#eef0ff', sat: 1.08, con: 1.06, exp: EXP }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.2 * zap; } });
})();
