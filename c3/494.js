'use strict';
/* Fokusdex – Victini i 3D (steg 5.9, bygget av Fable 11.12 etter work/FABLE.md, work/raids3d/research/fromsoft.md og Jazz 11.12: «søte små pokemons kan ha det mye
   mer lyst og koselig»). Hentes av G3C.load(494).
   'c3:494'  introen «Fyrvokteren». En liten gressøy i gyllen time. Fyret har stått mørkt i to hundre år. Victini står og døser i den siste solflekken ved foten av det.
             Sola går ned, skyggen klatrer oppover tårnet, og den våkner i skumringen og ser opp på det mørke lykthuset. Så tar den sats (låta kommer inn), lader
             V-create gjennom trommevirvelen, og på låtas slipp kaster den seg oppover langs tårnet som en pil av ild og tenner fyret. Ildkula tar en seiersrunde over
             havet og lander i gresset foran oss, vinduene i tårnet tennes ett for ett, og den gjør V-tegnet under fyrlyset som sveiper.
   'c3:494a' arenaen i kampen: øya slik filmen sluttet. Skumring, fyret tent til venstre, åpen himmel og hav bak Victini.
   1 enhet = 1 m. Tårnet står i origo, gressflaten er y = 0 og havet y = −5. Victini er 0,4 m i Pokédex og 0,62 m til øretuppene her (SC); målestokken er tårnet (26 m),
   døra (2 m), gresstråene (0,2–0,4 m) og måkene.
   KROPPEN: modellen (3DS, en Blender-eksport: y opp, ansiktet mot +z, 40 enheter høy) har ingen animasjoner. Alt skrives her, i figurens egne akser (X.rig): holdningene
   er tabeller i grader, hoppene er baner med sammenpressing (roten står i føttene), og øynene og munnen er ruter i hvert sitt atlas.
   Det som er bygget, prinsippene fra researchen, klagene og det som er åpent: work/raids3d/victini/fable.md. Dreieboka: work/raids3d/victini/dreiebok.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const alt = () => String((G3D.alt && G3D.alt[494]) || ''), dbg = () => typeof window !== 'undefined' ? window : {};
  const pls = (t, t0, up, dn) => t < t0 ? 0 : t < t0 + up ? sm5((t - t0) / up) : Math.exp(-(t - t0 - up) / dn);   /* et slag: opp på up sekunder, og ut med tidskonstanten dn */
  const bump = x => x <= 0 || x >= 1 ? 0 : 4 * x * (1 - x);

  /* ---------- TIDENE: én tabell. Låta er kamplåta fra starten (målt 11.12, work/raids3d/victini/dreiebok.md): opptakten 0,31 · 0,66 · 1,00 · 1,35, bassen 2,0,
     stortromma 3,10, skarptrommene fra 5,17 og slippet på takt 4 (8,59). Filmens klokke starter PRE sekunder før låta (def.at = −PRE): forspillet har bare stedets lyder. */
  const PRE = 13.5, BAR = 240 / 175, s2t = s => PRE + s, bar = k => PRE + 3.10 + BAR * k;
  const Q = { PICK: [0.31, 0.66, 1.00, 1.35].map(s2t), BASS: s2t(2.0), K1: s2t(2.40), K2: s2t(2.75), KICK: s2t(3.10), LAND: bar(1), ARMS: s2t(4.81), ROLL: s2t(5.17),
    SNARE: [5.17, 5.50, 5.85, 6.19, 6.54, 6.87, 7.22, 7.56, 7.91, 8.25, 8.43].map(s2t), VOPEN: s2t(8.25), DIP: s2t(8.43), DROP: bar(4), HIT: bar(5), BEAM: bar(6), PASS: bar(8), TOUCH: bar(9), SIT: bar(10),
    WIN: [bar(10), bar(10.5), bar(11), bar(11.5)], DOOR: bar(12), UP: bar(13), VSIGN: bar(14), FILL: bar(15), NAME: bar(16) };
  Q.LEN = Q.NAME + 2.6;

  /* ---------- MÅLENE ---------- */
  const SC = 0.0155, MIDY = 9.2 * SC;            /* figurens skala (40,3 enheter til øretuppene blir 0,62 m), og kroppens midte over føttene */
  const HOME = [6.0, 0, 9.0], DOZE = [5.0, 0, 7.5], LAMP = [0, 23.15, 0], SEAY = -5.0;
  const SUN = (() => { const l = Math.hypot(0.35, 0.937); return [0.35 / l, -0.937 / l]; })();   /* retningen mot sola langs bakken (x, z) */
  const DAZ = 33.7 * RAD, DLAMP = [sin(DAZ) * 3.75, 2.62, cos(DAZ) * 3.75];                       /* døra vender mot HOME; lampa over døra */
  const twR = y => y < 1.75 ? 3.5 - 0.17 * y : 3.2 - 0.88 * (y - 1.75) / 18.65;                    /* tårnets radius i høyden y */
  const islH = (x, z) => { const r = Math.hypot(x, z), a = Math.atan2(x, z), n = 0.5 * sin(a * 3 + 1.3) + 0.3 * sin(a * 5 - 0.7) + 0.2 * sin(a * 9 + 2.1), R0 = 15 + 1.5 * n, R1 = 31 + 2.6 * n, k = sm5((r - R0) / (R1 - R0));
    return -5.9 * k + 0.05 * sin(x * 0.9) * sin(z * 0.8) * (1 - k); };

  /* ---------- KROPPEN: riggen i figurens egne akser (X venstre, Y opp, Z fram). Vinkler i grader. ---------- */
  const mkRig = (T, f, sc) => { sc = sc || SC; const midy = 9.2 * sc, R = X.rig(f), AX = { x: new T.Vector3(1, 0, 0), y: new T.Vector3(0, 1, 0), z: new T.Vector3(0, 0, 1) }, e0 = new T.Euler(), v0 = new T.Vector3();
    const G = { R, begin() { R.reset(); return G; }, rot(n, ax, deg) { if (deg) R.rot(n, AX[ax], deg * RAD); return G; },
      /* føttene i p, kursen psi (0 = ansiktet mot +z), sq = sammenpressingen (1 = ingen; under 1 = lav og bred), lean = fram, roll = til siden */
      stand(p, psi, sq, lean, roll) { const s = sq == null ? 1 : sq, w = 1 / Math.sqrt(s); e0.set((lean || 0) * RAD, psi * RAD, (roll || 0) * RAD, 'YXZ'); f.root.quaternion.setFromEuler(e0); f.root.scale.set(sc * w, sc * s, sc * w); f.root.position.set(p[0], p[1], p[2]); return G; },
      /* i lufta: kroppens midte i c, hodet mot retningen d, buken mot ref (så langt den kan), og dreid spin grader om kroppens akse */
      fly(c, d, ref, spin) { const y = v0.set(d[0], d[1], d[2]).normalize().clone(), z = new T.Vector3(ref[0], ref[1], ref[2]); z.addScaledVector(y, -z.dot(y)); if (z.lengthSq() < 1e-6) z.set(0, 0, 1); z.normalize(); const x = new T.Vector3().crossVectors(y, z);
        f.root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); if (spin) f.root.quaternion.multiply(new T.Quaternion().setFromAxisAngle(AX.y, spin * RAD)); f.root.scale.setScalar(sc);
        v0.set(0, midy, 0).applyQuaternion(f.root.quaternion); f.root.position.set(c[0] - v0.x, c[1] - v0.y, c[2] - v0.z); return G; } };
    return G; };
  /* Holdningene, etter bevegelseskortet fra spillene (work/raids3d/victini/bevegelse_kort.md på steg-7-pakker): står på de korte beina med armene ut og ned, døser med
     lukkede øyne og armene ned, hopper med armene og beina spredt (SwSh), og i oppspillet til V-create står armene rett ut og beina er trukket opp (3DS: det er modellens
     hvilestilling). V-tegnet er fra den offisielle tegningen.
     spx ryggen fram · hdx hodet ned · earS ørene ut · earB ørene bakover · armD armene ned fra rett ut · armF armene fram · fore albuen · thF låret (minus = fram og opp) ·
     thS beina ut · ftF foten · feel vingene bak · fgA–C fingrene krummet */
  const POSE = {
    rest:   { spx: 0, hdx: 0, earS: 0, earB: 0, armD: 0, armF: 0, fore: 0, thF: 0, thS: 0, ftF: 0, feel: 0, fgA: 0, fgB: 0, fgC: 0 },
    stand:  { spx: 5, hdx: -3, earS: 0, earB: 0, armD: 40, armF: 10, fore: 20, thF: 0, thS: 0, ftF: 0, feel: 0, fgA: 0, fgB: 0, fgC: 0 },
    doze:   { spx: 10, hdx: 15, earS: -5, earB: 12, armD: 74, armF: 6, fore: 8, thF: 0, thS: 0, ftF: 0, feel: -12, fgA: 20, fgB: 20, fgC: 20 },
    look:   { spx: -12, hdx: -36, earS: 0, earB: -6, armD: 58, armF: -8, fore: 12, thF: 0, thS: 2, ftF: 0, feel: 4, fgA: 0, fgB: 0, fgC: 0 },
    firm:   { spx: 7, hdx: 5, earS: 3, earB: 0, armD: 52, armF: 22, fore: 78, thF: 0, thS: 9, ftF: 0, feel: 8, fgA: 60, fgB: 60, fgC: 60 },
    air:    { spx: -7, hdx: -9, earS: 7, earB: 6, armD: -36, armF: 0, fore: 0, thF: -14, thS: 24, ftF: 12, feel: 20, fgA: 0, fgB: 0, fgC: 0 },
    crouch: { spx: 16, hdx: -8, earS: -3, earB: 8, armD: 64, armF: -26, fore: 28, thF: 0, thS: 6, ftF: 0, feel: -8, fgA: 40, fgB: 40, fgC: 40 },
    tee:    { spx: -2, hdx: 2, earS: 4, earB: 0, armD: 0, armF: 0, fore: 0, thF: -64, thS: 4, ftF: 30, feel: 14, fgA: 0, fgB: 0, fgC: 0 },
    dart:   { spx: -4, hdx: -40, earS: -8, earB: 22, armD: 70, armF: -24, fore: 6, thF: 16, thS: 2, ftF: 40, feel: -16, fgA: 0, fgB: 0, fgC: 0 },
    skid:   { spx: -18, hdx: 8, earS: 6, earB: -14, armD: -8, armF: 34, fore: 8, thF: -28, thS: 16, ftF: -12, feel: 22, fgA: 0, fgB: 0, fgC: 0 },
    sit:    { spx: 11, hdx: 10, earS: -7, earB: 10, armD: 68, armF: 10, fore: 10, thF: -84, thS: 14, ftF: -8, feel: -18, fgA: 10, fgB: 10, fgC: 10 },
    vsign:  { spx: -5, hdx: -5, earS: 5, earB: 0, armD: -24, armF: 34, fore: 52, thF: 0, thS: 5, ftF: 0, feel: 16, fgA: -14, fgB: 14, fgC: 84 },
    cheer:  { spx: -9, hdx: -15, earS: 9, earB: 4, armD: -50, armF: 6, fore: 8, thF: -20, thS: 28, ftF: 14, feel: 26, fgA: 0, fgB: 0, fgC: 0 } };
  const PK = Object.keys(POSE.rest), lerpP = (a, b, k) => { const o = {}; for (const q of PK) o[q] = mix(a[q], b[q], k); return o; };
  /* Setter kroppen. o = holdningen, e = tillegg: hy/hx/hz hodet (gir mot venstre, nikk, skakke), sy ryggen vridd, aL/aR armene ([ned, fram, albue]),
     lL/lR beina ([lår, ut]), eL/eR ørene (ut), fl vingene */
  const setBody = (S, o, e) => { const G = S.G; e = e || {}; G.begin();
    G.rot('Spine', 'y', e.sy || 0).rot('Spine', 'x', o.spx).rot('Spine', 'z', e.sz || 0);
    G.rot('Head', 'y', e.hy || 0).rot('Head', 'x', o.hdx + (e.hx || 0)).rot('Head', 'z', e.hz || 0);
    for (const sd of [1, -1]) { const s = sd > 0 ? 'L' : 'R', a = (sd > 0 ? e.aL : e.aR) || [0, 0, 0], er = (sd > 0 ? e.eL : e.eR) || 0, lg = (sd > 0 ? e.lL : e.lR) || [0, 0];
      G.rot(s + 'Ear', 'z', -sd * (o.earS + er)).rot(s + 'Ear', 'x', -o.earB);
      G.rot(s + 'Arm', 'y', -sd * (o.armF + a[1])).rot(s + 'Arm', 'z', -sd * (o.armD + a[0]));
      G.rot(s + 'ForeArm', 'y', -sd * (o.fore + a[2]));
      for (const [fn, k] of [['A', o.fgA], ['B', o.fgB], ['C', o.fgC]]) if (k) { G.rot(s + 'Finger' + fn + '1', 'y', -sd * k * 0.55); G.rot(s + 'Finger' + fn + '2', 'y', -sd * k * 0.45); }
      G.rot(s + 'Thigh', 'x', o.thF + lg[0]).rot(s + 'Thigh', 'z', sd * (o.thS + lg[1])); G.rot(s + 'Foot', 'x', o.ftF);
      G.rot(s + 'Feeler1', 'x', o.feel + (e.fl || 0)); G.rot(s + 'Feeler2', 'x', 0.6 * (o.feel + (e.fl || 0))); }
    return G; };
  /* Ansiktet: øynene (Eye1) og munnen (Mouth1) er atlas på 2 × 4 ruter. v går oppover i teksturen, så en rad ned er +¾. */
  const EYE = { open: [0, 0], half: [0, 0.75], shut: [0, 0.5], tight: [0, 0.25], firm: [0.5, 0], glad: [0.5, 0.75], sad: [0.5, 0.5] };
  const MTH = { shut: [0, 0], smile: [0, 0.75], big: [0, 0.5], flat: [0, 0.25], o: [0.5, 0], frown: [0.5, 0.75] };
  const face = (S, ey, mo, emis) => { const f = S.f, a = EYE[ey] || EYE.open, m = MTH[mo] || MTH.shut; f.eye(a[0], a[1], emis == null ? 0.35 : emis); const mm = f.mats.Mouth1; if (mm) mm.uniforms.uUvOff.value.set(m[0], m[1]); };
  /* Figurens skyggelegger får et punktlys (ilden under den, lampa over døra) og gløden i V-en på hodet (uVg: bare mens den bruker V-create). */
  const figPatch = (T, f) => { const U = { uPl: K.uv(new T.Vector4(0, 1, 0, 0)), uPlC: K.uv(new T.Vector3(1, 0.5, 0.16)), uVg: K.uv(0) }, a = 'vec3 col = base * lit;';
    for (const k in f.mats) { const m = f.mats[k]; if (m.fragmentShader.indexOf(a) < 0 || m.fragmentShader.indexOf('void main(){') < 0) continue;
      m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec4 uPl; uniform vec3 uPlC; uniform float uVg;\nvoid main(){')
        .replace(a, a + ` { vec3 dq = uPl.xyz - vW; float lq = max(dot(N, normalize(dq)) * .75 + .25, 0.) * uPl.w / (1. + dot(dq, dq) * .5); col += base * uPlC * (step(.12, lq) * .3 + step(.4, lq) * .5); }
        { float og = smoothstep(.34, .5, base.r - base.b) * step(base.g, .66) * step(.6, base.r) * smoothstep(20., 26., vO.y); col += vec3(1., .78, .22) * og * uVg; }`);
      Object.assign(m.uniforms, U); m.needsUpdate = true; } return U; };

  /* ---------- Skyggeleggerne i stedet (omgivelsene tegnes mykt) ----------
     LIT er lyset alle deler: sola (retning, farge, hvor mye som når bakken, og skyggelinja som klatrer oppover det som er høyt), himmelens lys ovenfra og nedenfra,
     ilden (uFire: der den er og hvor sterk), fyrlykta (uLamp), fyrstrålens vinkel (uBm), lampa over døra (uDoor), ringene som går gjennom gresset (uRing),
     der Victini står (uVic) og svimerket (uScorch). */
  const LIT = `uniform vec3 uSunD, uSunC, uSkyA, uSkyB; uniform vec4 uSk, uFire, uLamp, uBm, uDoor, uScorch, uVic; uniform vec4 uRing[4]; uniform float uShY, uSunG, uRgl;
const vec3 FIREC = vec3(1., .47, .13), LAMPC = vec3(1., .84, .5);
vec3 ambL(vec3 N){ return mix(uSkyB, uSkyA, .5 + .5 * N.y); }
vec3 fireL(vec3 w, vec3 N){ vec3 d = uFire.xyz - w; float l2 = dot(d, d); return FIREC * uFire.w * max(dot(N, d * inversesqrt(l2 + 1e-4)) * .6 + .4, 0.) / (1. + l2 * .03); }
vec3 lampL(vec3 w, vec3 N){ vec3 d = uLamp.xyz - w; float l2 = dot(d, d); return LAMPC * uLamp.w * max(dot(N, d * inversesqrt(l2 + 1e-4)) * .5 + .5, 0.) / (1. + l2 * .006); }
vec3 doorL(vec3 w, vec3 N){ vec3 d = uDoor.xyz - w; float l2 = dot(d, d); return LAMPC * uDoor.w * max(dot(N, d * inversesqrt(l2 + 1e-4)) * .7 + .3, 0.) / (1. + l2 * .1); }
float towSh(vec2 w){ vec2 sd = normalize(uSunD.xz); return smoothstep(3.4, 2.5, abs(w.x * sd.y - w.y * sd.x)) * smoothstep(0., 3., -dot(w, sd)); }
vec3 flameC(float k){ vec3 c = vec3(.30, .015, .03); c = mix(c, vec3(.92, .2, .04), smoothstep(.08, .32, k)); c = mix(c, vec3(1., .56, .10), smoothstep(.3, .58, k)); return mix(c, vec3(1., .84, .40), smoothstep(.58, .86, k)); }
`;
  /* Himmelen (delt av himmelkula, havet og glasset): fra gyllen time (uSk.x = 0) til en lysende skumring (1). Oransje lavt mot sola, turkis og blått over, lave skyer
     som fanger lyset nedenfra, slør høyt oppe, og de første stjernene (uSk.z). Solskiva er en stripe i horisonten til den er nede. */
  const SKYG = `vec3 skyC(vec3 d){ d = normalize(d); float h = d.y, hh = max(h, 0.), az = atan(d.x, -d.z), du = uSk.x;
  float sw = .5 + .5 * dot(normalize(d.xz + vec2(1e-5)), normalize(uSunD.xz));
  vec3 zen = mix(vec3(.17, .34, .62), vec3(.085, .15, .37), du), mid = mix(vec3(.50, .62, .76), vec3(.20, .33, .57), du);
  vec3 hor = mix(mix(vec3(.80, .70, .66), vec3(1., .62, .26), sw * sw), mix(vec3(.40, .42, .62), vec3(1., .52, .30), sw * sw * sw), du);
  vec3 c = mix(mix(hor, mid, smoothstep(0., .22 + .1 * du, hh)), zen, smoothstep(.1, .7, hh));
  float sd = max(dot(d, uSunD), 0.);
  c += vec3(1., .5, .18) * pow(sd, 5.) * (.17 - .07 * du) + vec3(1., .8, .5) * pow(sd, 48.) * .28 * (1. - du);
  float cl = smoothstep(.48, .78, fbm(vec2(az * 3.2 + uTime * .004, hh * 16. + 2.))) * smoothstep(.01, .06, hh) * (1. - smoothstep(.16, .34, hh));
  vec3 cc = mix(mix(vec3(.78, .56, .56), vec3(1., .78, .46), sw), mix(vec3(.20, .20, .36), vec3(.80, .32, .26), sw * sw * sw), du);
  c = mix(c, cc, cl * .8);
  float ci = smoothstep(.55, .9, fbm(vec2(az * 1.3 + 7., hh * 5. - az * .7))) * smoothstep(.2, .45, hh) * (1. - smoothstep(.6, .9, hh));
  c += mix(vec3(.5, .3, .3), vec3(.16, .13, .26), du) * ci * .5;
  { vec3 q = d * 110., i3 = floor(q), f3 = fract(q) - .5; float r = hs(dot(i3, vec3(1., 57., 113.))); c += vec3(.85, .9, 1.) * step(.9968, r) * smoothstep(.3, .05, length(f3)) * (.5 + .5 * hs(r * 91.)) * smoothstep(.25, .65, h) * uSk.z; }
  c = mix(c, vec3(1.35, .98, .58), smoothstep(.99955, .99972, dot(d, uSunD)) * (1. - du * .5));
  if (h < 0.) c *= mix(1., .93, smoothstep(0., -.01, h));
  return c; }
`;
  const SKYF = `varying vec3 vW;
${CO}
${LIT}
${SKYG}
void main(){ gl_FragColor = vec4(skyC(vW - cameraPosition), 1.); }`;
  /* Havet: rolige dønninger som speiler himmelen, glitter i solstripa, skum mot øya, og lysstier under ilden, fyrlykta og strålen som sveiper. */
  const SEAF = `varying vec3 vW;
${CO}
${LIT}
${SKYG}
float hW(vec2 p){ return vn(p * .35 + uTime * vec2(.11, .05)) * .6 + vn(p * .9 - uTime * vec2(.14, .09)) * .3 + vn(p * 2.4 + uTime * .22) * .1; }
float spk(vec2 p, float sc){ vec2 g = floor(p * sc), f = fract(p * sc) - .5, o = h22(g) - .5; float r = length(f - o * .6), tw = .6 + .4 * sin(uTime * (1.2 + 2.2 * h21(g + 3.)) + 40. * h21(g)); return smoothstep(.2, .03, r) * step(.45, h21(g + 7.)) * tw; }
void main(){ vec3 Vv = cameraPosition - vW; float dc = length(Vv); vec3 V = Vv / dc; vec2 w = vW.xz; float r = length(w), az = atan(w.x, w.y);
  float lod = 1. - smoothstep(80., 500., dc), e = .4, h0 = hW(w); vec2 gr = vec2(hW(w + vec2(e, 0.)) - h0, hW(w + vec2(0., e)) - h0) / e;
  vec3 N = normalize(vec3(-gr.x * .55 * lod, 1., -gr.y * .55 * lod)), R = reflect(-V, N); R.y = abs(R.y) + .004; R = normalize(R);
  float F = .03 + .97 * pow(1. - max(dot(N, V), 0.), 5.);
  vec3 col = mix(vec3(.03, .11, .16), vec3(.012, .035, .085), uSk.x) * (1. - F) + skyC(R) * F * .95;
  float rs = max(dot(R, uSunD), 0.), s1 = spk(w, .9) * (1. - smoothstep(30., 260., dc)) + spk(w, .22) * smoothstep(40., 150., dc);
  col += uSunC * uSunG * (pow(rs, 90.) * .6 + pow(rs, 12.) * s1 * 1.5);
  { float q = sin(az - uBm.x) * r / (1.6 + .05 * r); col += LAMPC * uBm.y * exp(-q * q) * smoothstep(28., 60., r) * (.16 + .9 * s1) / (1. + r * .006); }
  { vec3 Lf = uFire.xyz - vW; float df = length(Lf); col += FIREC * uFire.w * (pow(max(dot(R, Lf / df), 0.), 40.) * (.5 + s1) * .6) / (1. + df * .01); }
  { vec3 Ll = normalize(uLamp.xyz - vW); col += LAMPC * uLamp.w * pow(max(dot(R, Ll), 0.), 120.) * (.3 + s1) * .5; }
  { float rr = r - (26.3 + 2.3 * (.5 * sin(az * 3. + 1.3) + .3 * sin(az * 5. - .7) + .2 * sin(az * 9. + 2.1)) + .5 * sin(uTime * .6 + az * 6.));
    float fo = smoothstep(3.2, 0., rr) * smoothstep(-.8, 0., rr) * (.3 + .7 * smoothstep(.38, .62, fbm(w * .7 + vec2(uTime * .12, 0.)))); col = mix(col, (ambL(vec3(0., 1., 0.)) * 1.5 + uSunC * .6) * .8, fo * .75); }
  col = mix(col, skyC(vec3(-V.x, .004, -V.z)) * .93, smoothstep(240., 770., dc));
  gl_FragColor = vec4(col, 1.); }`;
  /* Øya: gress på flata, stein der det er bratt, vått ved havet. Tårnets lange skygge i gyllen time, ringene fra oppspillet, og svimerket der den tok av. */
  const GRF = `varying vec3 vW, vN;
${CO}
${LIT}
void main(){ vec3 N = normalize(vN); vec2 w = vW.xz; float slope = 1. - N.y, n1 = fbm(w * .35), n2 = fbm(w * 2.3 + 9.), n3 = vn(w * 9.);
  vec3 grass = mix(vec3(.15, .29, .08), vec3(.33, .44, .12), n1) * (.75 + .5 * n2); grass = mix(grass, vec3(.42, .40, .16), smoothstep(.5, .8, n2 * n1 * 2.2) * .5);
  vec3 rock = mix(vec3(.26, .24, .23), vec3(.42, .38, .33), n2) * (.7 + .5 * n3);
  vec3 alb = mix(grass, rock, smoothstep(.10, .26, slope + (n2 - .5) * .12)); alb = mix(alb, rock * .45, smoothstep(-4.2, -5.2, vW.y));
  float sc = uScorch.w * (1. - smoothstep(uScorch.z * .45, uScorch.z, distance(w, uScorch.xy) + (n2 - .5) * 1.3)); alb = mix(alb, vec3(.085, .06, .04), sc * .6);
  vec3 lit = ambL(N) + uSunC * max(dot(N, uSunD) * .6 + .4, 0.) * uSunG * (1. - towSh(w)) + min(fireL(vW, N) * .45, vec3(1.5)) + lampL(vW, N) * .6 + doorL(vW, N);
  vec3 col = alb * lit + FIREC * sc * smoothstep(.6, .82, fbm(w * 5. + uTime * .04)) * (.5 + .3 * sin(uTime * 1.7 + n3 * 20.));
  for (int i = 0; i < 4; i++) { float q = (distance(w, uRing[i].xy) - uRing[i].z) / .4; col += FIREC * uRing[i].w * uRgl * exp(-q * q) * .45 * (1. - smoothstep(.1, .3, slope)); }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Gresset nær oss: ett strå per flate (aP: x, z, høyde, frø; aY: bakken). Det vaier i vinden, legger seg for ringene og viker for Victini, og sola skinner gjennom det. */
  const BLV = `attribute vec4 aP; attribute float aY; varying vec3 vW; varying float vY, vSd; uniform float uTime; uniform vec4 uRing[4], uVic; uniform vec3 uWind;
void main(){ float y = position.y, sd = aP.w, h = aP.z; vec3 b = vec3(aP.x, aY, aP.y);
  float ph = uTime * (1.4 + .5 * sd) + b.x * .55 + b.z * .35 + sd * 6.28, sway = sin(ph) * .5 + sin(ph * 2.3 + 1.) * .2;
  vec2 bend = uWind.xy * (uWind.z * (1. + .6 * sway));
  for (int i = 0; i < 4; i++) { vec2 dv = b.xz - uRing[i].xy; float dd = length(dv), q = (dd - uRing[i].z) / (.5 + .12 * uRing[i].z); bend += dv / max(dd, .05) * uRing[i].w * exp(-q * q) * 1.5; }
  { vec2 dv = b.xz - uVic.xy; float dd = length(dv); bend += dv / max(dd, .05) * uVic.w * exp(-dd * dd / (uVic.z * uVic.z)); }
  float ang = min(length(bend), 1.3), c = cos(sd * 40.), s = sin(sd * 40.), wd = .010 + .011 * fract(sd * 7.3); vec2 bd = bend / max(length(bend), 1e-4);
  vec3 p = b + vec3(c, 0., s) * position.x * wd * (1. - y * y) * 2.; p.xz += bd * sin(ang) * h * y * y; p.y += h * y * mix(1., cos(ang), y);
  vW = p; vY = y; vSd = sd; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const BLF = `varying vec3 vW; varying float vY, vSd;
${CO}
${LIT}
void main(){ if (distance(cameraPosition, vW) < .5 + .3 * fract(vSd * 13.)) discard; vec3 base = mix(vec3(.11, .24, .06), vec3(.46, .58, .17), vY) * (.8 + .4 * fract(vSd * 3.7)); base = mix(base, vec3(.62, .56, .24), step(.8, fract(vSd * 11.3)) * vY * .7);
  vec3 N = vec3(0., 1., 0.), V = normalize(cameraPosition - vW); float back = pow(max(dot(-V, uSunD), 0.), 3.);
  float sc = uScorch.w * (1. - smoothstep(uScorch.z * .4, uScorch.z * .9, distance(vW.xz, uScorch.xy))); base = mix(base, vec3(.11, .08, .045), sc * .55);
  vec3 lit = ambL(N) * (.55 + .45 * vY) + uSunC * uSunG * (1. - towSh(vW.xz)) * (.55 + 1.3 * back * vY) + min(fireL(vW, N) * (.5 + .5 * vY) * .45, vec3(1.5)) + lampL(vW, N) * .5 + doorL(vW, N);
  gl_FragColor = vec4(mix(base * lit, uFogC, fogK(vW)), 1.); }`;
  /* Det som har sin egen plass (steinene, trappa, galleriet, rekkverket, taket): farge med korn, og eget lys (uEm) for lampa over døra. */
  const VSI = `varying vec3 vW, vN, vO; varying vec2 vUv;
void main(){ vUv = uv; vO = position;
  #ifdef USE_INSTANCING
  mat4 mm = modelMatrix * instanceMatrix;
  #else
  mat4 mm = modelMatrix;
  #endif
  vN = normalize(mat3(mm) * normal); vec4 w = mm * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const OBF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uC; uniform float uEm, uNz;
${CO}
${LIT}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N; float nz = vn(vW.xz * 2.3 + vW.y * 1.9), n2 = vn(vW.xy * 9. + vW.z * 7.);
  vec3 alb = uC * (1. - uNz + uNz * (.6 + .5 * nz + .25 * n2));
  float sun = max(dot(N, uSunD) * .7 + .3, 0.) * smoothstep(uShY - 1.5, uShY + .5, vW.y) * mix(uSunG, 1., smoothstep(0., 3., vW.y));
  vec3 col = alb * (ambL(N) + uSunC * sun + fireL(vW, N) + lampL(vW, N) + doorL(vW, N)) + LAMPC * uEm;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Tårnet: hvit puss med et bredt rødt belte, kvaderstein nederst, renner av vær. Sola står bare over skyggelinja (uShY), og ilden lyser veggen når den farer forbi. */
  const TWF = `varying vec3 vW, vN;
${CO}
${LIT}
void main(){ vec3 N = normalize(vN); float y = vW.y, az = atan(vW.x, vW.z), pl = fbm(vec2(az * 6., y * 1.3)), st = fbm(vec2(az * 40., y * .35));
  vec3 white = vec3(.88, .83, .74) * (.86 + .2 * pl) * (.9 + .12 * st), red = vec3(.68, .17, .10) * (.8 + .3 * pl);
  vec3 alb = mix(white, red, smoothstep(8.4, 8.5, y) * (1. - smoothstep(12.7, 12.8, y)));
  if (y < 1.72) { vec2 q = vec2(az * 7., y * 2.4); q.x += floor(q.y) * .5; vec2 f = fract(q); float mort = smoothstep(0., .06, f.x) * smoothstep(1., .94, f.x) * smoothstep(0., .1, f.y) * smoothstep(1., .9, f.y); alb = mix(vec3(.2, .19, .18), vec3(.46, .43, .40) * (.8 + .3 * h21(floor(q))), mort); }
  alb *= (.8 + .2 * smoothstep(0., 2.5, y)) * (1. - .28 * smoothstep(19.9, 20.4, y) * (1. - smoothstep(20.5, 20.9, y)));
  float sun = max(dot(N, uSunD) * .75 + .25, 0.) * smoothstep(uShY - 2., uShY + .6, y);
  vec3 lit = ambL(N) + uSunC * sun + fireL(vW, N) * 1.3 + lampL(vW, N) * .35 + doorL(vW, N) * 1.6;
  gl_FragColor = vec4(mix(alb * lit, uFogC, fogK(vW)), 1.); }`;
  /* Lykthuset: åtte ruter mellom sprosser. Mørkt speiler glasset himmelen. Tent (uLit) ser vi linsa bak: ringer av lys, og et varmere felt som følger strålen rundt.
     uFin: ilden inne i glasset idet Victini treffer. */
  const GLF = `varying vec3 vW, vN; uniform float uLit, uFin;
${CO}
${LIT}
${SKYG}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float y = vW.y, az = atan(vW.x, vW.z);
  float fr = (1. - smoothstep(.03, .045, abs(fract(az * 8. / 6.2832 + .5) - .5))) + (1. - smoothstep(.04, .07, abs(y - 23.2))) * .0 + step(y, 22.06) + step(24.24, y);
  vec3 gl = skyC(reflect(-V, N)) * .5 + vec3(.012, .02, .03);
  float ring = .62 + .38 * smoothstep(.15, .85, abs(fract((y - 22.) * 5.) - .5) * 2.), core = exp(-pow((y - 23.15) / .85, 2.));
  float bd = pow(abs(dot(normalize(N.xz), vec2(sin(uBm.x), cos(uBm.x)))), 14.);
  vec3 lens = LAMPC * (core * ring * 1.05 + .22 + bd * .7) * uLit;
  float fl = fbm(vec2(az * 3., y * 2.5 - uTime * 6.)); lens += flameC(.45 + .5 * fl) * uFin * (.7 + .6 * fl);
  vec3 col = mix(gl + lens, vec3(.10, .08, .075) * (ambL(N) + uSunC * .5 + LAMPC * uLit * .5), clamp(fr, 0., 1.));
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW) * (1. - .7 * uLit)), 1.); }`;
  /* Vinduene: en bue med sprosser. Mørke speiler de himmelen, tent (uOn) lyser de varmt innenfra. */
  const WNF = `varying vec3 vW, vN; varying vec2 vUv; uniform float uOn;
${CO}
${LIT}
${SKYG}
void main(){ vec2 q = vUv * 2. - 1.; q.x *= .62; float arch = q.y > .25 ? length(vec2(q.x, q.y - .25)) - .62 : abs(q.x) - .62; if (arch > 0. || q.y < -.98) discard;
  float fr = smoothstep(-.13, -.09, arch) + step(q.y, -.86) + (1. - smoothstep(.03, .055, abs(q.x))) + (1. - smoothstep(.03, .055, abs(q.y - .2)));
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
  vec3 col = mix(mix(skyC(reflect(-V, N)) * .32 + vec3(.012, .016, .024), LAMPC * (1.2 - .3 * length(q)), uOn), vec3(.17, .12, .09) * (ambL(N) + uSunC * .5 * smoothstep(uShY - 1., uShY + .5, vW.y) + LAMPC * uOn * .4), clamp(fr, 0., 1.));
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Døra: mørkt tre i en bue, med planker, jernbånd og et lite vindu. */
  const DRF = `varying vec3 vW, vN; varying vec2 vUv;
${CO}
${LIT}
void main(){ vec2 q = vUv * 2. - 1.; q.x *= .55; float arch = q.y > .45 ? length(vec2(q.x, q.y - .45)) - .55 : abs(q.x) - .55; if (arch > 0.) discard;
  float pk = smoothstep(.0, .04, abs(fract(q.x * 4.5) - .5)), band = (1. - smoothstep(.035, .05, abs(q.y - .25))) + (1. - smoothstep(.035, .05, abs(q.y + .55)));
  vec3 N = normalize(vN), alb = mix(vec3(.10, .07, .05), vec3(.30, .19, .11) * (.75 + .4 * vn(vec2(q.x * 30., q.y * 3.))), pk); alb = mix(alb, vec3(.07, .07, .08), clamp(band, 0., 1.)); alb = mix(alb, vec3(.5, .42, .36), smoothstep(-.06, -.03, arch));
  gl_FragColor = vec4(mix(alb * (ambL(N) + uSunC * .5 * uSunG + fireL(vW, N) + doorL(vW, N) * 2.2), uFogC, fogK(vW)), 1.); }`;
  /* Ilden: bånd av flamme (instanser: aRt rota, aAx retningen og lengden, aWf bredden, hvor langt den er foldet ut, styrken og hvor mye den dør). Hvert bånd vender
     bredsiden mot kameraet. Formen er tunger med mørke mellomrom, mørk rød kant som dekker det bak, og en varm kjerne som legges oppå (aldri hvit). */
  const RBV = `attribute vec3 aRt; attribute vec4 aAx, aWf; attribute float aSd; varying vec2 vQ; varying vec4 vF;
void main(){ float v = position.y, u = position.x * 2.; vec3 ax = normalize(aAx.xyz + vec3(0., 1e-5, 0.)), c = aRt + ax * v * aAx.w, vd = normalize(cameraPosition - c), sd = normalize(cross(ax, vd));
  vec3 w = c + sd * u * aWf.x * .5; vQ = vec2(u, v); vF = vec4(aWf.y, aWf.z, aSd, aWf.w); gl_Position = aAx.w > .001 ? projectionMatrix * viewMatrix * vec4(w, 1.) : vec4(2., 2., 2., 1.); }`;
  const RBF = `varying vec2 vQ; varying vec4 vF;
${CO}
${LIT}
void main(){ float u = vQ.x, v = vQ.y, t = uTime, n = fbm(vec2(u * 2.2 + vF.z * 7., v * 5. - t * 3.4)), n2 = fbm(vec2(u * 5. - 3., v * 11. - t * 5.2 + vF.z * 3.));
  float env = (1. - pow(v, 2.2)) * (.5 + .5 * smoothstep(0., .16, v)), edge = env * (.6 + .5 * n), d = abs(u + (n2 - .5) * .4 * v);
  float a = smoothstep(edge, edge - .22, d) * smoothstep(vF.x, vF.x - .14, v + (n - .5) * .12);
  float core = 1. - d / max(edge, .01); a *= smoothstep(.3, .48, n2 + core * .5 + .1 - vF.w * .95);
  if (a < .01) discard;
  float k = (pow(core, 1.5) * (.5 + .62 * n) * (1. - .4 * v) + .07) * vF.y * .9; vec3 c = flameC(k);
  gl_FragColor = vec4(c * a * (.58 + .3 * k), a * mix(.93, .62, smoothstep(.3, .9, k))); }`;
  /* Båndene som vikler seg rundt kroppen i oppspillet (Jazz sitt bilde av en virvel av ild rundt den): to skruelinjer. uSwC = midten og styrken, uSwP = radius, høyde, vindinger, fase. */
  const SWV = `varying vec2 vQ; uniform vec4 uSwC, uSwP; uniform float uTime;
void main(){ float s = position.y, a = s * uSwP.z * 6.2832 + uSwP.w + uTime * 5.5, r = uSwP.x * (1. + .18 * sin(s * 11. + uTime * 3.)) * (.55 + .9 * sin(3.1416 * s));
  vec3 c = uSwC.xyz + vec3(cos(a) * r, (s - .5) * uSwP.y, sin(a) * r), w = c + vec3(0., 1., 0.) * position.x * .2 * sin(3.1416 * s);
  vQ = vec2(position.x * 2., s); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const SWF = `varying vec2 vQ; uniform vec4 uSwC;
${CO}
${LIT}
void main(){ float e = 1. - abs(vQ.x), n = fbm(vec2(vQ.y * 9. - uTime * 2., vQ.x * 2.)), a = smoothstep(.15, .6, e * (.5 + n)) * sin(3.1416 * vQ.y) * uSwC.w * smoothstep(.3, .55, fbm(vec2(vQ.y * 6. - uTime * 3., 3.))); if (a < .01) discard;
  gl_FragColor = vec4(flameC(e * (.3 + .75 * n)) * a * .8, a * .7); }`;
  /* Glørne: streker strukket langs farten (aP: plass og fødsel, aV: fart og levetid, aS: frø, størrelse, luftmotstand, tyngde; aL: sløyfe). De kjøles fra gult til rødt og dør. */
  const EMV = `attribute vec4 aP, aV, aS; attribute float aL; varying vec2 vQ, vK; uniform float uTime;
void main(){ float age = uTime - aP.w; if (aL > 0.) age = mod(age, aL); float k = age / aV.w;
  if (age < 0. || k > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float dr = aS.z, ex = exp(-dr * age), e = (1. - ex) / dr; vec3 g = vec3(0., -9.8 * aS.w, 0.);
  vec3 p = aP.xyz + aV.xyz * e + g * (age - e) / dr + vec3(sin(age * 2.3 + aS.x * 40.), sin(age * 1.7 + aS.x * 17.) * .4, cos(age * 2. + aS.x * 29.)) * .22 * min(age, 1.5);
  vec3 vel = aV.xyz * ex + g * (1. - ex) / dr;
  vec4 mv = viewMatrix * vec4(p, 1.); vec3 vv = (viewMatrix * vec4(vel, 0.)).xyz; float sp = length(vv.xy), dist = -mv.z; vec2 dir = sp > 1e-3 ? vv.xy / sp : vec2(0., 1.);
  float wid = max(aS.y, .0017 * dist), ln = clamp(sp * .035, wid, wid * 10.);
  mv.xy += dir * position.y * ln + vec2(-dir.y, dir.x) * position.x * wid; vQ = position.xy * 2.; vK = vec2(k, aS.x); gl_Position = projectionMatrix * mv; }`;
  const EMF = `varying vec2 vQ, vK;
void main(){ float sh = (1. - abs(vQ.x)) * (1. - smoothstep(.2, 1., abs(vQ.y))); if (sh < .05) discard; float k = vK.x;
  vec3 c = mix(vec3(1., .86, .45), vec3(1., .42, .08), smoothstep(0., .45, k)); c = mix(c, vec3(.55, .06, .02), smoothstep(.45, 1., k));
  gl_FragColor = vec4(c * sh * (1. - smoothstep(.75, 1., k)) * (.75 + .25 * sin(k * 40. + vK.y * 30.)) * 1.3, 0.); }`;
  /* Støvet der den lander (aE: x, z, tidspunkt, styrke; aQ: retning, fart, frø, størrelse): flak med ujevn kant som ruller utover langs bakken, lyst av det som lyser. */
  const DSV = `attribute vec4 aE, aQ; varying vec2 vQ; varying vec3 vD; uniform float uTime;
void main(){ float age = uTime - aE.z; if (age < 0. || age > 1.1) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float ou = aQ.y * (1. - exp(-3.2 * age)) * aE.w; vec2 dir = vec2(cos(aQ.x), sin(aQ.x));
  vec3 c = vec3(aE.x + dir.x * (.12 + ou), .04 + (.05 + .16 * aQ.z) * aE.w * (1. - exp(-2. * age)), aE.y + dir.y * (.12 + ou));
  float sz = aQ.w * (.55 + .45 * aE.w) * (.3 + .9 * (1. - exp(-4. * age)));
  vec3 rt = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 w = c + (rt * position.x * 1.5 + up * position.y * .5) * sz; vQ = position.xy * 2.; vD = vec3(age / 1.1, aQ.z, aE.w); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const DSF = `varying vec2 vQ; varying vec3 vD;
${CO}
${LIT}
void main(){ float r = length(vQ), n = fbm(vQ * 1.7 + vD.y * 20. + vec2(0., -uTime * .3)), sh = 1. - smoothstep(.2 + .4 * n, .75 + .4 * n, r); if (sh < .02) discard;
  float a = sh * (1. - smoothstep(.05, 1., vD.x)) * .22 * (.5 + .7 * n);
  vec3 lit = ambL(vec3(0., 1., 0.)) * 3.0 + uSunC * uSunG * (.5 + .5 * smoothstep(-.4, .6, vQ.y)) + FIREC * uFire.w * .12;
  gl_FragColor = vec4(vec3(.78, .72, .62) * lit * (.7 + .5 * smoothstep(-.6, .7, vQ.y + (n - .5))) * a, a); }`;
  /* Fyrstrålene: to lange kjegler av lys i disen, som alltid vender bredsiden mot kameraet (aA: 0 og π). Peker en stråle rett mot oss, tones den bort (da kommer blinket). */
  const BMV = `attribute float aA; varying vec2 vQ; varying float vK; uniform vec4 uBm, uLamp;
void main(){ float a = uBm.x + aA; vec3 ax = normalize(vec3(sin(a), -.012, cos(a))), c = uLamp.xyz + ax * (1.3 + position.y * 520.);
  vec3 vd = normalize(cameraPosition - c), sd = cross(ax, vd); float sl = length(sd); sd /= max(sl, 1e-4);
  vec3 w = c + sd * position.x * (2.4 + 46. * position.y); vQ = vec2(position.x * 2., position.y); vK = smoothstep(.03, .3, sl); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const BMF = `varying vec2 vQ; varying float vK;
${CO}
${LIT}
void main(){ float x = 1. - abs(vQ.x), v = vQ.y, hz = .7 + .3 * fbm(vec2(v * 60. - uTime * .2, vQ.x * 1.5));
  gl_FragColor = vec4(LAMPC * pow(x, 1.6) / (1. + v * 9.) * (1. - smoothstep(.6, 1., v)) * hz * uBm.y * vK * .9, 0.); }`;
  /* Måkene (aG: midten x, z, radius, høyde; aH: fart, fase, størrelse, frø): to vinger som slår og glir, i rolige sirkler rundt tårnet. uGu.x = de skvetter. */
  const GUV = `attribute vec4 aG, aH; varying float vS; uniform float uTime; uniform vec4 uGu;
void main(){ float a = aH.y + uTime * aH.x, r = aG.z * (1. + .9 * uGu.x), fl = sin(uTime * (5.5 + 3. * aH.w) + aH.w * 40.) * (.3 + .7 * step(.5, fract(uTime * .13 + aH.w)) + uGu.x);
  vec3 c = vec3(aG.x + cos(a) * r, aG.w + 1.2 * sin(a * 2. + aH.w * 9.) + 7. * uGu.x, aG.y + sin(a) * r), tg = vec3(-sin(a), 0., cos(a)) * sign(aH.x), up = vec3(0., 1., 0.), sd = cross(tg, up);
  vec3 w = c + (sd * position.x + up * abs(position.x) * fl * .55 + tg * position.z) * aH.z; vS = abs(position.x); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const GUF = `varying float vS; uniform vec4 uGu;
${CO}
${LIT}
void main(){ vec3 c = vec3(.86, .85, .83) * (1. - .45 * smoothstep(.6, 1., vS)) * (ambL(vec3(0., 1., 0.)) * 1.25 + uSunC * .8 + LAMPC * uGu.y * .5); gl_FragColor = vec4(c, 1.); }`;

  /* ---------- STEDET ---------- */
  const WINS = [[18, 11.4], [40, 8.6], [22, 5.8], [12, 3.3], [30, 17.4]];   /* vinduene: [asimut i grader fra +z mot +x, høyde]. De fire første tennes nedover i takt, det siste (øverst) med lykta. */
  const NBL = 36000, BLC = [6.0, 10.5];
  const inst = (T, g0, n, attrs) => { const g = new T.InstancedBufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); if (g0.index) g.setIndex(g0.index);
    for (const k in attrs) g.setAttribute(k, new T.InstancedBufferAttribute(attrs[k][0], attrs[k][1])); g.instanceCount = n; return g; };
  const place = (T, S) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z);
    const LU = S.LU = { uSunD: K.uv(V3(SUN[0], 0.02, SUN[1]).normalize()), uSunC: K.uv(V3(1, 0.7, 0.4)), uSkyA: K.uv(V3(0.4, 0.45, 0.6)), uSkyB: K.uv(V3(0.3, 0.27, 0.2)), uSk: K.uv(V4(0, 0, 0, 0)), uFire: K.uv(V4(HOME[0], 1, HOME[2], 0)),
      uLamp: K.uv(V4(LAMP[0], LAMP[1], LAMP[2], 0)), uBm: K.uv(V4(0, 0, 0, 0)), uDoor: K.uv(V4(DLAMP[0], DLAMP[1], DLAMP[2], 0)), uScorch: K.uv(V4(HOME[0], HOME[2], 1.5, 0)), uVic: K.uv(V4(HOME[0], HOME[2], 0.4, 0)),
      uRing: K.uv([0, 1, 2, 3].map(() => V4(0, 0, 0, 0))), uShY: K.uv(-9), uSunG: K.uv(1), uRgl: K.uv(0) };
    const sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, LU), o), addM = (g, m, par) => { const q = new T.Mesh(g, m); q.frustumCulled = false; (par || S.scene).add(q); return q; };
    S.sky = addM(new T.SphereGeometry(700, 40, 24), sh(VSD, SKYF, {}, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.renderOrder = -10;
    S.sea = addM(new T.PlaneGeometry(1560, 1560).rotateX(-PI / 2), sh(VSD, SEAF, {})); S.sea.position.y = SEAY;
    /* øya */
    { const NR = 44, NA = 128, P = [], I = []; for (let i = 0; i <= NR; i++) { const r = 35 * Math.pow(i / NR, 0.85); for (let j = 0; j <= NA; j++) { const a = j / NA * TAU, x = sin(a) * r, z = cos(a) * r; P.push(x, islH(x, z), z); } }
      for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); S.isl = addM(g, sh(VSD, GRF, {}, { side: T.DoubleSide })); }
    /* gresset */
    { const L = [], Y = []; for (let i = 0; Y.length < NBL && i < NBL * 2; i++) { const a = rnd(i, 1) * TAU, r = 10.5 * Math.sqrt(rnd(i, 2)), x = BLC[0] + cos(a) * r, z = BLC[1] + sin(a) * r; if (Math.hypot(x, z) < 3.85 || Math.hypot(x, z) > 15.5) continue;
        L.push(x, z, (0.08 + 0.17 * rnd(i, 3)) * (0.6 + 0.4 * rnd(i, 5)), rnd(i, 4)); Y.push(islH(x, z) - 0.01); }
      S.BU = { uWind: K.uv(V3(0.8, 0.6, 0.1)) }; S.blades = addM(inst(T, new T.PlaneGeometry(1, 1, 1, 3).translate(0, 0.5, 0), Y.length, { aP: [new Float32Array(L), 4], aY: [new Float32Array(Y), 1] }), sh(BLV, BLF, S.BU, { side: T.DoubleSide })); }
    /* steinene */
    const ob = (c, o) => sh(VSI, OBF, { uC: K.uv(K.u3(c)), uEm: K.uv((o && o.em) || 0), uNz: K.uv(o && o.nz != null ? o.nz : 0.6) }, { side: T.DoubleSide });
    { const rock = ob('#6a635a'); for (let i = 0; i < 26; i++) { const a = rnd(i, 21) * TAU, r = 16.5 + 14.5 * rnd(i, 22), x = sin(a) * r, z = cos(a) * r, sz = (0.4 + 1.5 * rnd(i, 23)) * (r > 25 ? 1.3 : 0.55); if (Math.hypot(x - 7, z - 13) < 8.5) continue;
        const m = K.boulder(sz, 60 + i, { d: 1, j: 0.2, sy: 0.62, flat: 1, mat: rock }); m.position.set(x, islH(x, z) - 0.12 * sz, z); m.rotation.y = rnd(i, 24) * 6; m.frustumCulled = false; S.scene.add(m); } }
    /* tårnet */
    { const V2 = (r, y) => new T.Vector2(r, y), tw = new T.LatheGeometry([V2(3.5, -0.3), V2(3.5, 0), V2(3.2, 1.75), V2(2.32, 20.4), V2(2.8, 20.75), V2(2.86, 21.05), V2(0.01, 21.05)], 72); S.tower = addM(tw, sh(VSD, TWF, {}, { side: T.DoubleSide }));
      const red = ob('#a3271a', { nz: 0.35 }), iron = ob('#2a2624', { nz: 0.3 }), stone = ob('#7d766c');
      addM(new T.CylinderGeometry(3.34, 3.18, 0.24, 56), stone).position.y = 21.17; addM(new T.CylinderGeometry(1.78, 1.78, 0.76, 40), red).position.y = 21.67;
      S.GL = { uLit: K.uv(0), uFin: K.uv(0) }; addM(new T.CylinderGeometry(1.62, 1.62, 2.3, 48, 1, true), sh(VSD, GLF, S.GL, { side: T.DoubleSide })).position.y = 23.15;
      addM(new T.ConeGeometry(2.06, 1.85, 40, 1, true), red).position.y = 25.22; addM(new T.SphereGeometry(0.27, 14, 10), iron).position.y = 26.32;
      for (const y of [22.3, 21.84]) addM(new T.TorusGeometry(3.2, 0.035, 5, 64).rotateX(PI / 2), iron).position.y = y;
      { const n = 22, m = new T.InstancedMesh(new T.CylinderGeometry(0.028, 0.028, 1.02, 5), iron, n), d = new T.Object3D(); for (let i = 0; i < n; i++) { const a = i / n * TAU; d.position.set(sin(a) * 3.2, 21.8, cos(a) * 3.2); d.updateMatrix(); m.setMatrixAt(i, d.matrix); } m.frustumCulled = false; S.scene.add(m); }
      /* værhanen: en pil som snur seg etter vinden */
      { const G = S.vane = new T.Group(); G.position.y = 26.75; S.scene.add(G); addM(new T.CylinderGeometry(0.02, 0.02, 0.7, 5), iron, G).position.y = -0.2; addM(new T.BoxGeometry(0.03, 0.03, 1.1), iron, G); const fl = addM(new T.BoxGeometry(0.02, 0.3, 0.34), iron, G); fl.position.z = -0.5; const ar = addM(new T.ConeGeometry(0.09, 0.26, 5).rotateX(PI / 2), iron, G); ar.position.z = 0.62; }
      /* vinduene */
      S.win = WINS.map(([azd, y]) => { const a = azd * RAD, r = twR(y) + 0.03, U = { uOn: K.uv(0) }, m = addM(new T.PlaneGeometry(0.78, 1.28), sh(VSD, WNF, U, { side: T.DoubleSide })); m.position.set(sin(a) * r, y, cos(a) * r); m.rotation.y = a; m.rotation.order = 'YXZ'; m.rotation.x = -0.047; return U; });
      /* døra, trappa og lampa over døra */
      { const r = twR(1.1) + 0.11, d = addM(new T.PlaneGeometry(1.25, 2.2), sh(VSD, DRF, {}, { side: T.DoubleSide })); d.position.set(sin(DAZ) * r, 1.22, cos(DAZ) * r); d.rotation.order = 'YXZ'; d.rotation.y = DAZ; d.rotation.x = -0.12;
        for (let i = 0; i < 2; i++) { const st = addM(new T.BoxGeometry(1.9 - 0.3 * i, 0.16, 0.7 - 0.25 * i), stone); st.position.set(sin(DAZ) * (3.55 + 0.25 - 0.12 * i), 0.06 + 0.15 * i, cos(DAZ) * (3.55 + 0.25 - 0.12 * i)); st.rotation.y = DAZ; }
        const arm = addM(new T.BoxGeometry(0.04, 0.04, 0.55), iron); arm.position.set(sin(DAZ) * 3.45, 2.86, cos(DAZ) * 3.45); arm.rotation.y = DAZ;
        S.dlM = ob('#3a2c1c', { em: 0, nz: 0.2 }); const lb = addM(new T.CylinderGeometry(0.1, 0.075, 0.24, 6), S.dlM); lb.position.set(DLAMP[0], DLAMP[1], DLAMP[2]); addM(new T.ConeGeometry(0.15, 0.1, 6), iron).position.set(DLAMP[0], DLAMP[1] + 0.17, DLAMP[2]); } }
    /* ilden */
    { const NRB = 48, A = { aRt: [new Float32Array(NRB * 3), 3], aAx: [new Float32Array(NRB * 4), 4], aWf: [new Float32Array(NRB * 4), 4], aSd: [new Float32Array(NRB).map((_, i) => rnd(i, 77)), 1] }, g = inst(T, new T.PlaneGeometry(1, 1, 2, 14).translate(0, 0.5, 0), NRB, A);
      for (const k of ['aRt', 'aAx', 'aWf']) g.attributes[k].setUsage(T.DynamicDrawUsage);
      S.rib = addM(g, sh(RBV, RBF, {}, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthTest: true }))); S.rib.renderOrder = 6; S.RB = { n: NRB, rt: g.attributes.aRt, ax: g.attributes.aAx, wf: g.attributes.aWf, k: 0 }; }
    S.SWC = K.uv(V4(HOME[0], 1, HOME[2], 0)); S.swirl = [0, PI].map(ph => { const m = addM(new T.PlaneGeometry(1, 1, 1, 44).translate(0, 0.5, 0), sh(SWV, SWF, { uSwC: S.SWC, uSwP: K.uv(V4(0.46, 1.05, 1.6, ph)) }, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthTest: true }))); m.renderOrder = 7; return m; });
    /* glørne: filmens (fødslene ligger på filmens klokke) og de som alltid lever (svimerket, og de som daler fra lykta) */
    { const mk = L => { const n = L.length, P = new Float32Array(n * 4), V = new Float32Array(n * 4), Sd = new Float32Array(n * 4), Lp = new Float32Array(n); L.forEach((q, i) => { P.set(q.p.concat([q.b]), i * 4); V.set(q.v.concat([q.l]), i * 4); Sd.set([rnd(i, 41), q.z, q.dr, q.g], i * 4); Lp[i] = q.lp || 0; });
        const m = addM(inst(T, new T.PlaneGeometry(1, 1), n, { aP: [P, 4], aV: [V, 4], aS: [Sd, 4], aL: [Lp, 1] }), K.shader(EMV, EMF, {}, Object.assign(K.blend.add(), { side: T.DoubleSide, depthTest: true }))); m.renderOrder = 8; return m; };
      const L = [], sph = (i, s) => { const a = rnd(i, s) * TAU, y = rnd(i, s + 1) * 2 - 1, r = Math.sqrt(1 - y * y); return [cos(a) * r, y, sin(a) * r]; };
      for (let i = 0; i < 170; i++) { const a = rnd(i, 51) * TAU, r = 1.45 + 0.4 * rnd(i, 52); L.push({ p: [HOME[0] + cos(a) * r, 0.05, HOME[2] + sin(a) * r], b: Q.ROLL + 0.2 + 3.2 * Math.pow(rnd(i, 53), 0.7), v: [-sin(a) * 1.3 - cos(a) * 0.6, 1.6 + 1.6 * rnd(i, 54), cos(a) * 1.3 - sin(a) * 0.6], l: 0.9 + 0.8 * rnd(i, 55), z: 0.011 + 0.012 * rnd(i, 56), dr: 0.6, g: -0.25 }); }
      for (let i = 0; i < 280; i++) { const d = sph(i, 61), sp = 4 + 11 * rnd(i, 63); L.push({ p: [HOME[0] + d[0] * 0.3, 0.3 + 0.5 * rnd(i, 64), HOME[2] + d[2] * 0.3], b: Q.DROP + 0.12 * rnd(i, 65), v: [d[0] * sp, abs(d[1]) * sp * 0.9 + 1.5, d[2] * sp], l: 0.8 + 1.5 * rnd(i, 66), z: 0.014 + 0.028 * rnd(i, 67), dr: 1.3, g: 0.5 }); }
      for (let i = 0; i < 210; i++) { const tb = Q.DROP + 0.05 + (Q.HIT - Q.DROP - 0.05) * rnd(i, 71), p = launchP(tb), d = sph(i, 72); L.push({ p: [p[0] + d[0] * 0.3, p[1] + d[1] * 0.3, p[2] + d[2] * 0.3], b: tb, v: [d[0] * 1.6, d[1] * 1.6 - 3, d[2] * 1.6], l: 0.7 + 0.9 * rnd(i, 74), z: 0.02 + 0.03 * rnd(i, 75), dr: 1.2, g: 0.25 }); }
      for (let i = 0; i < 340; i++) { const d = sph(i, 81), sp = 3 + 9 * rnd(i, 83); L.push({ p: [d[0] * 1.3, LAMP[1] + 0.5 + abs(d[1]) * 1.5, d[2] * 1.3], b: Q.HIT + 0.3 * rnd(i, 84), v: [d[0] * sp, abs(d[1]) * sp * 0.8 + 2, d[2] * sp], l: 4 + 8 * rnd(i, 85), z: 0.03 + 0.04 * rnd(i, 86), dr: 1.5, g: 0.07 }); }
      for (let i = 0; i < 240; i++) { const tb = Q.BEAM + (Q.TOUCH - Q.BEAM) * rnd(i, 91), p = cometP(tb), d = sph(i, 92); L.push({ p: [p[0] + d[0] * 0.3, p[1] + d[1] * 0.3, p[2] + d[2] * 0.3], b: tb, v: [d[0] * 1.3, d[1] * 1.3, d[2] * 1.3], l: 0.8 + 1.3 * rnd(i, 94), z: 0.02 + 0.03 * rnd(i, 95), dr: 1.2, g: 0.3 }); }
      for (let i = 0; i < 130; i++) { const d = sph(i, 101), sp = 1.5 + 4.5 * rnd(i, 103); L.push({ p: [TD[0], 0.1, TD[2]], b: Q.TOUCH + 0.08 * rnd(i, 104), v: [-0.54 * sp + d[0] * 1.6, 1 + 3 * rnd(i, 105), 0.84 * sp + d[2] * 1.6], l: 0.5 + 0.9 * rnd(i, 106), z: 0.012 + 0.018 * rnd(i, 107), dr: 1.4, g: 0.9 }); }
      S.emb = mk(L);
      const L2 = []; for (let i = 0; i < 46; i++) { const a = rnd(i, 111) * TAU, r = 1.6 * Math.sqrt(rnd(i, 112)); L2.push({ p: [HOME[0] + cos(a) * r, 0.04, HOME[2] + sin(a) * r], b: 9 * rnd(i, 113), v: [0.25 * (rnd(i, 114) - 0.5), 0.5 + 0.5 * rnd(i, 115), 0.25 * (rnd(i, 116) - 0.5)], l: 1.6 + 1.6 * rnd(i, 117), z: 0.008 + 0.008 * rnd(i, 118), dr: 0.5, g: -0.02, lp: 9 }); }
      for (let i = 0; i < 90; i++) { const a = rnd(i, 121) * TAU, r = 2 + 15 * rnd(i, 122); L2.push({ p: [cos(a) * r, 16 + 12 * rnd(i, 123), sin(a) * r], b: 16 * rnd(i, 124), v: [0.8 * (rnd(i, 125) - 0.5), -0.2, 0.8 * (rnd(i, 126) - 0.5)], l: 9 + 6 * rnd(i, 127), z: 0.03 + 0.03 * rnd(i, 128), dr: 1.5, g: 0.09, lp: 16 }); }
      S.emb2 = mk(L2); }
    /* støvet */
    { const E = [], Qq = []; DUST.forEach((ev, ei) => { const n = ev[3] > 1.5 ? 22 : ev[3] > 0.8 ? 14 : 8; for (let k = 0; k < n; k++) { const i = ei * 31 + k; E.push(ev[1], ev[2], ev[0], ev[3]); Qq.push((k + rnd(i, 131)) / n * TAU, (1.1 + 1.3 * rnd(i, 132)) * (ev[3] > 1.5 ? 2.2 : 1), rnd(i, 133), 0.34 + 0.3 * rnd(i, 134)); } });
      S.dust = addM(inst(T, new T.PlaneGeometry(1, 1), E.length / 4, { aE: [new Float32Array(E), 4], aQ: [new Float32Array(Qq), 4] }), sh(DSV, DSF, {}, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthTest: true }))); S.dust.renderOrder = 5; }
    /* verktøykassa (c3/fx.js, runde 0): støvet der den lander og i kastet (ringer av dis med form, lyst av stedet og ilden), og gressrusket som rives opp i kastet.
       Kassas ild og gnister ble for store og hvite i denne målestokken (prøvd 14.12): flammene og glørne er artens egne bånd og streker. */
    if (X.fx) { const F = S.fx = X.fx.kit(T, S), hp = [HOME[0], 0, HOME[2]], dus = { farge: '#d2c8ba', skygge: '#6c6474', liv: [0.7, 1.6] };
      S.rLand = F.ring('dis', Object.assign({ p: hp, R: 2.4, hoyde: 0.3, tf: 0.2 }, dus)); S.rDrop = F.ring('dis', { p: hp, R: 11, hoyde: 1.5, tf: 0.42, farge: '#e0a676', skygge: '#5c3424', liv: [1.2, 2.6] });
      S.rTouch = F.ring('dis', Object.assign({ p: [TD[0], 0, TD[2]], R: 3.2, hoyde: 0.45, tf: 0.24 }, dus));
      S.blad = F.korn('blader', { n: 90, loop: 0, liv: [1.4, 3.2], kilde: { p: hp, r: [1.7, 0.1, 1.7], form: 'ring' }, fart: { dir: [0, 1, 0], v: [3, 10], spre: 1.1, opp: 3 }, farger: ['#b9d06a', '#6f9a34', '#3a641a', '#142c0a'], str: [0.035, 0.08] }); }
    /* fyrstrålene */
    S.beam = addM(inst(T, new T.PlaneGeometry(1, 1, 1, 1).translate(0, 0.5, 0), 2, { aA: [new Float32Array([0, PI]), 1] }), sh(BMV, BMF, {}, Object.assign(K.blend.add(), { side: T.DoubleSide, depthTest: true }))); S.beam.renderOrder = 4;
    /* måkene */
    { const n = 18, G = new Float32Array(n * 4), H = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const far = i > 9; G.set([far ? 30 * (rnd(i, 141) - 0.5) : 0, far ? -30 - 40 * rnd(i, 142) : 0, far ? 14 + 20 * rnd(i, 143) : 9 + 16 * rnd(i, 143), far ? 6 + 14 * rnd(i, 144) : 19 + 13 * rnd(i, 144)], i * 4); H.set([(0.16 + 0.14 * rnd(i, 145)) * (rnd(i, 146) > 0.5 ? 1 : -1), rnd(i, 147) * TAU, 0.75 + 0.4 * rnd(i, 148), rnd(i, 149)], i * 4); }
      const g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0.26, 0, 0, -0.2, -1, 0, -0.06, 0, 0, 0.26, 1, 0, -0.06, 0, 0, -0.2]), 3));
      S.GU = { uGu: K.uv(V4(0, 0, 0, 0)) }; S.gulls = addM(inst(T, g0, n, { aG: [G, 4], aH: [H, 4] }), sh(GUV, GUF, S.GU, { side: T.DoubleSide })); }
  };

  const ENV = { rim: '#ffc060', glow: '#ff7a1e', fog: '#c9a488', glowH: 1.5, y: 0, ink: '#2a140e' };
  const mkFig = (K, T, S) => { const gl = K.model('victini'); if (!gl) throw new Error('victini.glb mangler i pakken');
    const f = K.figure(gl, { hide: /Aura|BodyB/ }); S.scene.add(f.root); S.figs.push(f); S.f = f; S.FU = figPatch(T, f); S.G = mkRig(T, f); };

  /* ---------- VICTINI: der den er og hva den gjør, som rene funksjoner av tiden ---------- */
  const spl = Kk => { const n = Kk.length, D = Kk[0].length - 1; return t => { if (t <= Kk[0][0]) return Kk[0].slice(1); if (t >= Kk[n - 1][0]) return Kk[n - 1].slice(1); let i = 0; while (t > Kk[i + 1][0]) i++;
      const a = Kk[i], b = Kk[i + 1], p0 = Kk[max(0, i - 1)], p3 = Kk[min(n - 1, i + 2)], h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u, o = [];
      for (let d = 1; d <= D; d++) { const m0 = (b[d] - p0[d]) / (b[0] - p0[0]), m1 = (p3[d] - a[d]) / (p3[0] - a[0]); o.push((2 * u3 - 3 * u2 + 1) * a[d] + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * b[d] + (u3 - u2) * h * m1); } return o; }; };
  const TDIR = nrm([-HOME[0], 0, -HOME[2]]), YAWT = Math.atan2(TDIR[0], TDIR[2]) / RAD + 360, YAWS = Math.atan2(SUN[0], SUN[1]) / RAD, YAWD = -10, YAWC = -11 + 720;   /* kursene: mot tårnet, mot sola, mens den døser, og mot oss til slutt */
  const HOPB = Q.PICK.map(q => [q - 0.25, q]), JH = 1.7, HOVY = 0.62, TD = [6.9, 0, 7.6], P0 = [HOME[0], HOVY + MIDY, HOME[2]], YAWL = -32.7 + 360;
  const backK = t => { let k = 0; for (const [a, b] of HOPB) k += 0.23 * io(seg(t, a, b)); return k + 0.08 * io(seg(t, Q.BASS - 0.28, Q.BASS)); };
  /* kastet: fra toppen av oppspillet til lykta på én takt, i en svak bue mot oss, og fortere og fortere */
  const LAG = 0.2, launchP = t => { const u = c01((t - Q.DROP - LAG) / (Q.HIT - Q.DROP - LAG)), s = mix(u * u, u, 0.3); return [mix(P0[0], LAMP[0], s) + 0.9 * sin(PI * s), mix(P0[1], LAMP[1], s), mix(P0[2], LAMP[2], s) + 1.4 * sin(PI * s)]; };
  /* seiersrunden: opp av taket, ut mot oss og østover over havet, rundt bak øya, og så inn fra nordøst forbi tårnet og ned i gresset mot kameraet */
  const LAP = spl([[Q.BEAM - 0.2, 0, 25.4, 0], [Q.BEAM, 0, 26.9, 0], [Q.BEAM + 0.45, 6, 31, 4], [Q.BEAM + 1.0, 24, 29, 16], [Q.BEAM + 1.6, 43, 23, 6], [Q.BEAM + 2.2, 46, 18, -14], [Q.PASS, 19, 15, -27], [Q.PASS + 0.45, 14, 10.5, -12.5], [Q.PASS + 0.9, 9.6, 5.5, -0.5], [Q.PASS + 1.15, 7.6, 2.4, 4.6], [Q.TOUCH, TD[0], MIDY, TD[2]], [Q.TOUCH + 0.3, 6.5, MIDY, 8.2]]);
  const cometP = t => LAP(t);
  const flyP = t => t < Q.HIT ? launchP(t) : t < Q.BEAM ? LAMP.slice() : cometP(t), flyD = t => t < Q.DROP + LAG + 0.03 ? nrm(sub(launchP(Q.DROP + LAG + 0.06), P0)) : nrm(sub(flyP(t + 0.025), flyP(t - 0.025)));
  /* støvet: [tidspunkt, x, z, styrke] */
  const DUST = (() => { const L = [], at = k => [mix(DOZE[0], HOME[0], k), mix(DOZE[2], HOME[2], k)]; Q.PICK.forEach((q, i) => { const p = at(0.23 * (i + 1)); L.push([q, p[0], p[1], 0.32]); });
    L.push([Q.BASS, HOME[0], HOME[2], 0.5], [Q.KICK, HOME[0], HOME[2], 0.55], [Q.LAND, HOME[0], HOME[2], 1.0], [Q.DROP, HOME[0], HOME[2], 2.2], [Q.TOUCH, TD[0], TD[2], 1.3], [Q.TOUCH + 0.14, 6.6, 8.1, 0.7], [Q.TOUCH + 0.3, 6.3, 8.55, 0.6], [Q.SIT, HOME[0], HOME[2], 0.3], [Q.UP + 0.36, HOME[0], HOME[2], 0.35], [Q.NAME + 0.82, HOME[0], HOME[2], 0.6]);
    return L; })();
  /* holdningene gjennom filmen: [fra, holdning, overgang i sekunder], lagt etter hverandre */
  const PKEY = [[0, 'doze', 0.01], [7.8, 'stand', 0.5], [10.15, 'look', 0.7], [12.3, 'firm', 0.4], [13.5, 'stand', 0.2], [Q.BASS, 'firm', 0.25], [Q.K1 - 0.05, 'crouch', 0.3], [Q.KICK, 'air', 0.14], [Q.LAND - 0.1, 'crouch', 0.1], [Q.LAND + 0.1, 'firm', 0.22],
    [Q.ARMS - 0.2, 'rest', 0.34], [Q.ROLL, 'tee', 0.7], [Q.DROP, 'dart', 0.12], [Q.TOUCH - 0.22, 'skid', 0.2], [Q.TOUCH + 0.7, 'stand', 0.3], [Q.SIT - 0.14, 'sit', 0.2], [Q.UP - 0.12, 'crouch', 0.12], [Q.UP, 'air', 0.1], [Q.UP + 0.3, 'stand', 0.2],
    [Q.VSIGN - 0.3, 'crouch', 0.16], [Q.VSIGN - 0.1, 'vsign', 0.16], [Q.FILL + 0.1, 'crouch', 1.0], [Q.NAME - 0.04, 'cheer', 0.1], [Q.NAME + 0.78, 'stand', 0.3]];
  const poseAt = t => { let o = POSE[PKEY[0][1]]; for (const [t0, n, d] of PKEY) { if (t < t0) break; const k = sm5((t - t0) / d); o = k >= 1 ? POSE[n] : lerpP(o, POSE[n], k); } return o; };
  /* ansiktet gjennom filmen: [fra, øyne, munn] */
  const FKEY = [[0, 'shut', 'shut'], [7.62, 'tight', 'flat'], [7.98, 'half', 'flat'], [8.2, 'open', 'shut'], [9.0, 'shut', 'shut'], [9.1, 'open', 'shut'], [10.5, 'open', 'o'], [11.9, 'shut', 'o'], [12.0, 'open', 'flat'], [12.45, 'firm', 'flat'], [Q.KICK, 'firm', 'big'], [Q.LAND, 'tight', 'flat'], [Q.LAND + 0.2, 'firm', 'flat'],
    [Q.ROLL - 0.12, 'half', 'flat'], [Q.ROLL + 0.1, 'shut', 'shut'], [Q.VOPEN, 'firm', 'big'], [Q.TOUCH - 0.1, 'tight', 'big'], [Q.TOUCH + 0.75, 'half', 'o'], [Q.SIT, 'sad', 'o'], [Q.SIT + 0.75, 'shut', 'o'], [Q.SIT + 0.87, 'sad', 'o'], [Q.WIN[2] + 0.3, 'open', 'o'],
    [Q.DOOR + 0.12, 'glad', 'smile'], [Q.DOOR + 1.0, 'open', 'smile'], [Q.UP + 0.32, 'tight', 'flat'], [Q.UP + 0.74, 'open', 'smile'], [Q.VSIGN - 0.08, 'open', 'big'], [Q.VSIGN + 0.6, 'glad', 'big'], [Q.VSIGN + 1.0, 'open', 'big'], [Q.FILL + 0.25, 'firm', 'flat'], [Q.NAME - 0.04, 'glad', 'big'], [Q.NAME + 1.1, 'open', 'big'], [Q.NAME + 1.9, 'glad', 'smile']];
  const faceAt = t => { let q = FKEY[0]; for (const k of FKEY) { if (t < k[0]) break; q = k; } return q; };
  const snare = t => { let s = 0; Q.SNARE.forEach((q, i) => { s += pls(t, q, 0.03, 0.16) * (0.6 + 0.04 * i); }); return s; };
  /* Alt om Victini på tiden t */
  const vicAt = t => { const M = { e: {}, sq: 1, lean: 0, roll: 0, fly: 0, vis: 1 }, e = M.e, fq = faceAt(t); M.o = poseAt(t); M.eye = fq[1]; M.mo = fq[2];
    if (t < Q.DROP) {
      const k = backK(t), p = [mix(DOZE[0], HOME[0], k), 0, mix(DOZE[2], HOME[2], k)], uj = (t - Q.KICK) / (Q.LAND - Q.KICK); let y = JH * bump(uj) + 0.07 * bump((t - Q.BASS + 0.28) / 0.28); for (const [a, b] of HOPB) y += 0.15 * bump((t - a) / (b - a));
      const hv = t > Q.ROLL ? HOVY * sm5((t - Q.ROLL) / 1.15) + 0.025 * sin(TAU * (t - Q.ROLL) / 1.1) * sm5((t - Q.ROLL) / 1) - 0.13 * sm5((t - Q.DIP) / 0.12) : 0; M.hov = hv;
      p[1] = islH(p[0], p[2]) + y + hv; M.p = p; M.yaw = (t < 9.9 ? mix(YAWD, YAWS, io(seg(t, 8.05, 9.35))) : mix(YAWS, YAWT, io(seg(t, 9.9, 10.5)))) + (uj > 0 && uj < 1 ? 360 * sm5(uj) : 0);
      let sq = 1 + 0.012 * sin(TAU * t / 3.2); for (const [a, b] of HOPB) sq += 0.07 * bump((t - a) / (b - a)) - 0.13 * X.sq(t, b, 22, 9);
      if (t < Q.KICK) sq -= 0.1 * sm5((t - Q.K1 + 0.06) / 0.12) + 0.15 * sm5((t - Q.K2 + 0.06) / 0.12); else sq += 0.2 * Math.exp(-(t - Q.KICK) / 0.16) * (t < Q.LAND ? 1 : 0);
      sq -= 0.32 * X.sq(t, Q.LAND, 15, 6) + 0.1 * sm5((t - Q.DIP) / 0.1); M.sq = sq; M.lean = -9 * sm5((t - Q.DIP) / 0.12);
      /* døser: vugger sakte, hodet duver; våkner med et grøss; ser seg om */
      const dz = 1 - sm5((t - 7.55) / 0.3); M.roll = 3.2 * sin(TAU * t / 3.6) * dz; e.hx = 3 * sin(TAU * t / 3.6 + 1) * dz; e.hz = 5 * sin(TAU * t / 3.6) * dz;
      const sv = pls(t, 7.62, 0.04, 0.22) * (t < 8.3 ? 1 : 0); M.roll += 2.4 * sin(t * 70) * sv; e.eL = 9 * sv; e.eR = 9 * sv; e.fl = 14 * sin(t * 60) * sv;
      e.hy = -26 * sm5((t - 8.25) / 0.3) * (1 - sm5((t - 8.75) / 0.3)) + 22 * sm5((t - 8.75) / 0.3) * (1 - sm5((t - 9.25) / 0.4));
      /* ørene følger det den hører og gjør; vingene bak vifter litt når den er våken */
      e.fl = (e.fl || 0) + (t > 8 ? 5 * sin(TAU * t / 0.9) * (1 - sm5((t - Q.ROLL) / 0.5)) : 0);
      /* knebøyene fra spillet når den står og venter (7 % på 1,56 s) */
      if (t > 8.3 && t < Q.PICK[0] - 0.3) M.sq -= 0.035 * (0.5 - 0.5 * cos(TAU * (t - 8.3) / 1.56));
    } else if (t < Q.TOUCH) {
      const d = flyD(t); M.fly = 1; M.c = flyP(t); M.vis = t >= Q.HIT - 0.03 && t < Q.BEAM ? 0 : 1; M.p = M.c; M.vd = d;
      if (t < Q.HIT) { M.d = nrm(mix3([-TDIR[0] * 0.16, 1, -TDIR[2] * 0.16], d, sm5((t - Q.DROP - LAG) / 0.12))); M.ref = TDIR; M.spin = 360 * sm5((t - Q.DROP - LAG - 0.15) / (Q.HIT - Q.DROP - LAG - 0.15)); }   /* kastet: fra bakoverlent til pil på tre bilder, og én rull rundt sin egen akse på vei opp */
      else { const k = sm5((t - Q.TOUCH + 0.4) / 0.36), tr = nrm([d[0], 0, d[2]]); M.d = nrm(mix3(d, [-0.25 * tr[0], 1, -0.25 * tr[2]], k)); M.ref = mix3([0, -1, 0], tr, k); M.spin = 0; }   /* seiersrunden: buken ned som en fugl, og rett opp med føttene fram rett før den lander */
    } else {
      const k = eo(seg(t, Q.TOUCH, Q.TOUCH + 0.6)), p = [mix(TD[0], HOME[0], k), 0, mix(TD[2], HOME[2], k)], uj = (t - Q.UP) / 0.34, uv = (t - Q.VSIGN + 0.14) / 0.14, un = (t - Q.NAME) / 0.82; p[1] = islH(p[0], p[2]) + 0.22 * bump(uj) + 0.07 * bump(uv) + 0.8 * bump(un) - 0.062 * sm5((t - Q.SIT + 0.14) / 0.2) * (1 - sm5((t - Q.UP + 0.12) / 0.12)); M.p = p;
      M.yaw = mix(YAWL, YAWC - 360, eo(seg(t, Q.TOUCH, Q.TOUCH + 0.95))) + (un > 0 && un < 1 ? 0 : 0);
      let sq = 1 - 0.3 * X.sq(t, Q.TOUCH, 15, 6) - 0.16 * X.sq(t, Q.SIT, 16, 7) - 0.14 * X.sq(t, Q.UP + 0.34, 18, 8) - 0.1 * X.sq(t, Q.VSIGN, 20, 9) - 0.26 * X.sq(t, Q.NAME + 0.82, 15, 6);
      sq -= 0.2 * sm5((t - Q.FILL - 0.1) / 1.1) * (t < Q.NAME ? 1 : 0) - 0.16 * Math.exp(-(t - Q.NAME) / 0.18) * (t >= Q.NAME && un < 1 ? 1 : 0);
      if (t > Q.NAME + 1.3) sq -= 0.035 * (0.5 - 0.5 * cos(TAU * (t - Q.NAME - 1.3) / 1.56)); M.sq = sq;
      M.lean = -14 * (1 - k) * (t < Q.TOUCH + 0.6 ? 1 : 0);
      /* svimmel: hodet går i ring, så faller det til ro; så ser den seg tilbake over skulderen på tårnet som tennes */
      const dzy = sm5((t - Q.TOUCH - 0.6) / 0.3) * (1 - sm5((t - Q.WIN[1] - 0.2) / 0.9)); e.hx = 9 * sin(TAU * t / 0.86) * dzy; e.hz = 11 * cos(TAU * t / 0.86) * dzy; M.roll = 4 * sin(TAU * t / 0.86 + 0.6) * dzy * (t < Q.SIT ? 1 : 0.35);
      const bk = sm5((t - Q.WIN[2] - 0.25) / 0.35) * (1 - sm5((t - Q.DOOR - 0.9) / 0.4)); e.hy = -66 * bk; e.sy = -30 * bk; e.eL = 8 * bk; e.eR = 8 * bk;
      /* rister av seg sota idet den reiser seg */
      const shk = pls(t, Q.UP + 0.36, 0.03, 0.2) * (t < Q.UP + 0.9 ? 1 : 0); M.roll += 7 * sin(t * 46) * shk; e.hy += 12 * sin(t * 46 + 1) * shk;
      e.hz = (e.hz || 0) + 7 * sm5((t - Q.VSIGN) / 0.2) * (1 - sm5((t - Q.FILL) / 0.3)); e.fl = 6 * sin(TAU * t / 0.8) * sm5((t - Q.UP) / 0.5);
      M.soot = sm5((t - Q.TOUCH) / 0.1) * (1 - sm5((t - Q.UP - 0.36) / 0.3));
    }
    return M; };

  /* ---------- Det som skjer i stedet, som rene funksjoner av tiden ---------- */
  const BANG = t => (14.35 + 360 * (t - Q.NAME) / (4 * BAR)) * RAD;   /* fyrstrålens vinkel: en runde på fire takter, og en stråle rett mot kampens kamera annenhver takt (også på navnet) */
  const WT = Q.WIN.concat([Q.BEAM + 0.55]);
  /* arena: 0 = filmen, 1 = kampen (stedet slik filmen sluttet; A = hendelsene) */
  const stage = (S, t, arena, A) => { const U = K.U(), f = S.f, LU = S.LU, M = arena ? null : vicAt(t); A = A || {}; S.M = M;
    /* sola, himmelen og lyset */
    const du = arena ? 1 : sm5((t - 3.5) / 8.5), fr = arena ? 0 : 1 - sm5((t - 2.5) / 5.5), el = arena ? -3 : -1.7 + 2.4 * fr - 1.2 * sm5((t - 8) / 4), late = arena ? 0 : 1 - sm5((t - 9.4) / 3.1);   /* el: solas høyde i grader; fr: hvor mye av skiva som er oppe; late: lyset på det høye */
    LU.uSunD.value.set(SUN[0] * cos(el * RAD), sin(el * RAD), SUN[1] * cos(el * RAD)).normalize(); LU.uSunC.value.set(1.25 * late, mix(0.40, 0.78, fr) * late, mix(0.12, 0.42, fr) * late); LU.uSunG.value = Math.pow(fr, 1.2);
    LU.uShY.value = arena ? 99 : t < 7.0 ? -9 : mix(0, 27.5, sm5((t - 7.0) / 5.0));
    const chg = arena ? 0 : sm5((t - Q.ROLL) / 2.6) * (1 - sm5((t - Q.DROP) / 0.5)), dk = 1 - 0.36 * chg, lampK = arena ? 1 : t < Q.HIT ? 0 : t < Q.BEAM ? 0.5 * sm5((t - Q.HIT) / 0.5) : 1 + 0.8 * Math.exp(-(t - Q.BEAM) / 0.5);
    LU.uSkyA.value.set(mix(0.46, 0.30, du) * dk, mix(0.50, 0.36, du) * dk, mix(0.62, 0.56, du) * dk); LU.uSkyB.value.set(mix(0.36, 0.17, du) * dk + 0.05 * lampK, mix(0.31, 0.17, du) * dk + 0.035 * lampK, mix(0.22, 0.25, du) * dk + 0.015 * lampK);
    LU.uSk.value.set(du, 0, arena ? 0.8 : 0.8 * sm5((t - 9) / 7), 0); U.uFog.value.set(70, 760, 0.62); U.uFogC.value.setRGB(mix(0.80, 0.34, du) * dk, mix(0.64, 0.36, du) * dk, mix(0.52, 0.54, du) * dk);
    S.du = du; S.fr = fr; S.dk = dk; S.lampK = lampK;
    /* fyret */
    const ba = BANG(arena ? Q.NAME + t : t), bk = arena ? 1 : t < Q.BEAM ? 0 : min(1, (t - Q.BEAM) / 0.08) * (1 + 0.7 * Math.exp(-(t - Q.BEAM) / 0.4)); LU.uLamp.value.w = lampK; LU.uBm.value.set(ba, bk, 0, 0); S.ba = ba; S.bk = bk;
    S.GL.uLit.value = lampK; S.GL.uFin.value = arena ? 0 : pls(t, Q.HIT, 0.04, 0.5); S.win.forEach((u, i) => { u.uOn.value = arena ? 1 : sm5((t - WT[i]) / 0.22); });
    const dl = arena ? 1 : sm5((t - Q.DOOR) / 0.2) * (1 + 0.5 * Math.exp(-(t - Q.DOOR) / 0.3)); LU.uDoor.value.w = dl; S.dlM.uniforms.uEm.value = 1.4 * dl; S.dl = dl;
    S.vane.rotation.y = 0.6 + 0.12 * sin(t * 0.7) + (arena ? 0.3 * sin(t * 0.4) : 14 * eo(c01((t - Q.BEAM) / 5)));
    LU.uScorch.value.w = arena ? 0.8 : sm5((t - Q.DROP) / 0.25); S.beam.visible = bk > 0.01;
    S.BU.uWind.value.set(0.8, 0.6, 0.1 + 0.05 * sin(t * 0.5) + (arena ? 0.25 * (A.zap || 0) : 0)); S.GU.uGu.value.set(arena ? 0 : pls(t, Q.DROP, 0.2, 2.2), lampK, 0, 0);
    /* Victini */
    let fpos = [HOME[0], 0.4, HOME[2]];
    if (M) { setBody(S, M.o, M.e); face(S, M.eye, M.mo); f.root.visible = !!M.vis;
      if (M.fly) { S.G.fly(M.c, M.d, M.ref, M.spin); fpos = M.c; } else { S.G.stand(M.p, M.yaw, M.sq, M.lean, M.roll); fpos = [M.p[0], M.p[1] + MIDY * M.sq, M.p[2]]; } }
    /* ilden: ringen i gresset, båndene rundt kroppen, V-en, pilen, søyla i lykta og seiersrunden */
    const RB = S.RB; RB.k = 0; RB.ax.array.fill(0);
    const rib = (rt, ax, ln, wd, op, st, die) => { const i = RB.k++; if (i >= RB.n || !(ln > 0.01)) return; RB.rt.array.set(rt, i * 3); RB.ax.array.set([ax[0], ax[1], ax[2], ln], i * 4); RB.wf.array.set([wd, op, st, die || 0], i * 4); };
    const sn = arena ? 0 : snare(t), ringK = arena ? (A.fa >= 0 ? 1.5 * Math.exp(-A.fa / 0.7) * sm5(A.fa / 0.12) : 0) + 0.5 * (A.rg || 0) : t < Q.ROLL ? 0 : t < Q.DROP ? sm5((t - Q.ROLL) / 2.4) * (0.75 + 0.5 * sn) : 1.7 * Math.exp(-(t - Q.DROP) / 0.35);
    if (ringK > 0.02) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rnd(i, 3), r = 1.45 + 0.35 * rnd(i, 4), x = HOME[0] + cos(a) * r, z = HOME[2] + sin(a) * r; rib([x, islH(x, z) - 0.03, z], [0.08 * sin(t * 3 + i), 1, 0.08 * cos(t * 2.3 + i * 1.7)], (0.35 + 0.8 * rnd(i, 5)) * ringK, 0.3 + 0.22 * rnd(i, 6), 1.2, 0.7 + 0.3 * min(1, ringK), 0); }
    let fireW = 2.3 * min(1.3, ringK), firP = [HOME[0], 0.5, HOME[2]], vg = 0, swK = 0;
    if (M && !arena) { const yr = YAWT * RAD, Lf = [cos(yr), 0, -sin(yr)], Fw = [sin(yr), 0, cos(yr)], up = [0, 1, 0];
      swK = sm5((t - Q.ROLL - 0.2) / 1.2) * (1 - sm5((t - Q.DROP) / 0.15)); vg = t < Q.ARMS ? 0 : t < Q.VOPEN ? 0.45 * sm5((t - Q.ARMS) / 1.2) : t < Q.TOUCH ? 1.2 : 1.2 * (1 - sm5((t - Q.TOUCH) / 0.5));
      if (t >= Q.VOPEN && t < Q.HIT) { const fl = t >= Q.DROP + LAG, u = c01((t - Q.DROP - LAG) / (Q.HIT - Q.DROP - LAG)), d = fl ? M.vd : up, ga = (fl ? mix(33, 152, sm5((t - Q.DROP - LAG) / 0.22)) : 33) * RAD, ln = fl ? mix(15, 7, sm5(u * 1.5)) : (12 + 3 * sm5((t - Q.DROP + 0.03) / 0.1)) * eo(c01((t - Q.VOPEN) / 0.22)) * (1 + 0.03 * sin(t * 9));
        const rt = fl ? M.c : M.fly ? [M.c[0], M.c[1] + 0.25, M.c[2]] : [M.p[0], M.p[1] + 0.37, M.p[2]], op = fl ? 1.3 : 0.25 + 1.05 * sm5((t - Q.VOPEN) / 0.26);
        for (const sd of [1, -1]) rib(rt, nrm([d[0] * cos(ga) + sd * Lf[0] * sin(ga) - Fw[0] * 0.06, d[1] * cos(ga) - 0, d[2] * cos(ga) + sd * Lf[2] * sin(ga) - Fw[2] * 0.06]), ln, t >= Q.DROP ? mix(3.4, 1.9, u) : mix(0.7, 1.5, sm5((t - Q.VOPEN) / 0.3)), op, t >= Q.DROP ? 1 : 0.86, 0);
        if (fl) rib(M.c, mul(M.vd, -1), mix(2, 9, sm5(u * 4)), 2.0, 1.3, 0.92, 0);
        fireW = t >= Q.DROP ? 7 : 3.4; firP = fl ? M.c : [HOME[0], 1.2, HOME[2]]; }
      else if (t >= Q.HIT && t < Q.BEAM + 0.7) { const a = t - Q.HIT, die = sm5((a - 0.9) / 1.0), g = 35 * RAD; rib([0, LAMP[1] - 0.9, 0], up, 10.5 * eo(c01(a / 0.2)), 3.4, 1.3, 1, die);
        for (const sd of [1, -1]) rib([0, 25.2, 0], nrm([sd * 0.56 * sin(g), cos(g), sd * 0.83 * sin(g)]), 8 * eo(c01((a - 0.08) / 0.24)), 2.4, 1.3, 0.95, die);
        fireW = 2 + 8 * Math.exp(-a / 0.6); firP = [0, LAMP[1] + 1.5, 0]; }
      if (t >= Q.BEAM && t < Q.TOUCH + 0.35) { const die = sm5((t - Q.TOUCH + 0.12) / 0.45), d = M.fly ? M.vd : nrm([-0.54, -0.1, 0.84]), c = M.fly ? M.c : fpos, sdv = nrm([d[2], 0, -d[0]]), ga = 152 * RAD, gr = sm5((t - Q.BEAM) / 0.3);
        const far = 1 + 0.9 * sm5((Math.hypot(c[0] - 5, c[2] - 11) - 12) / 30);   /* langt ute over havet er den større, så den leses */
        for (const sd of [1, -1]) rib(c, nrm([d[0] * cos(ga) + sd * sdv[0] * sin(ga), d[1] * cos(ga), d[2] * cos(ga) + sd * sdv[2] * sin(ga)]), 4.6 * gr * far, 1.4 * far, 1.3, 1, die);
        rib(c, mul(d, -1), 8 * gr * far, 1.6 * far, 1.3, 0.95, die); fireW = max(fireW, 4.5 * (1 - die)); firP = c; }
      if (t >= Q.TOUCH) fireW = max(fireW, 3 * Math.exp(-(t - Q.TOUCH) / 0.4)); }
    RB.rt.needsUpdate = RB.ax.needsUpdate = RB.wf.needsUpdate = true; S.rib.visible = RB.k > 0;
    if (S.fx) { const F = S.fx; F.bilde(t); F.lys(0, firP, '#ff7a1e', 12, min(1.6, fireW / 4)); F.lys(1, LAMP, '#ffd690', 46, 0.7 * lampK); F.lys(2, DLAMP, '#ffcf8a', 7, dl);
      if (arena) { S.rDrop.t0(A.fa >= 0 ? t - A.fa : -1e5); for (const q of [S.blad, S.rLand, S.rTouch]) q.t0(-1e5); }
      else { S.rLand.t0(Q.LAND); S.rDrop.t0(Q.DROP); S.rTouch.t0(Q.TOUCH); S.blad.t0(Q.DROP); } }
    LU.uFire.value.set(firP[0], firP[1], firP[2], fireW); LU.uRgl.value = arena ? 0.35 : t > Q.ROLL && t < Q.DROP + 2.6 ? 1 : 0; S.fireW = fireW; S.firP = firP; S.ringK = ringK;
    S.SWC.value.set(fpos[0], fpos[1] + 0.12, fpos[2], swK); for (const m of S.swirl) m.visible = swK > 0.01;
    /* ringene gjennom gresset: de fire sterkeste av trommeslagene, landingene og kastet */
    { const R = []; const put = (x, z, r, s) => { if (s > 0.01) R.push([x, z, r, s]); };
      if (!arena) { Q.SNARE.forEach((q, i) => { const a = t - q; if (a > 0 && a < 0.85) put(HOME[0], HOME[2], 0.5 + 6.5 * a, 0.55 * (1 - a / 0.85) * (0.6 + 0.05 * i)); });
        for (const [q, p, s] of [[Q.LAND, HOME, 0.9], [Q.TOUCH, TD, 0.9], [Q.NAME + 0.82, HOME, 0.6]]) { const a = t - q; if (a > 0 && a < 0.7) put(p[0], p[2], 0.3 + 5 * a, s * (1 - a / 0.7)); }
        { const a = t - Q.DROP; if (a > 0 && a < 2.4) put(HOME[0], HOME[2], 0.8 + 15 * Math.pow(a, 0.75), 1.8 * Math.exp(-a * 1.6)); } }
      else if (A.fa >= 0 && A.fa < 1.6) put(HOME[0], HOME[2], 0.6 + 9 * A.fa, 1.1 * (1 - A.fa / 1.6));
      R.sort((a, b) => b[3] - a[3]); for (let i = 0; i < 4; i++) { const q = R[i]; if (q) LU.uRing.value[i].set(q[0], q[1], q[2], q[3]); else LU.uRing.value[i].set(0, 0, 1, 0); } }
    if (M) { const hov = t > Q.ROLL && t < Q.DROP ? sm5((t - Q.ROLL) / 1) : 0; LU.uVic.value.set(M.p[0], M.p[2], M.fly ? 0.3 : mix(0.55, 1.25, hov), M.fly ? 0 : mix(0.9, 0.5 + 0.4 * sn, hov)); } else LU.uVic.value.set(HOME[0], HOME[2], 0.4, 0);
    S.emb.visible = !arena; S.dust.visible = !arena && !S.fx; S.emb2.visible = arena || t > Q.DROP + 0.4;
    /* figurens lys: himmelen ovenfra og forfra, sola eller etterglødet i kanten, ilden nedenfra i oppspillet, og lykta og dørlampa til slutt */
    if (f) { const fk = arena ? 0 : min(1, fireW / 5), kc = mix3(mix3([0.98, 0.90, 0.76], [0.88, 0.82, 0.84], du), [1.0, 0.74, 0.46], fk), sc = mix3(mix3([0.60, 0.50, 0.54], [0.45, 0.41, 0.54], du), [0.42, 0.20, 0.22], fk), lw = 0.12 * lampK;
      U.uKeyC.value.setRGB((kc[0] + lw) * dk, (kc[1] + lw * 0.8) * dk, (kc[2] + lw * 0.4) * dk); U.uShC.value.setRGB(sc[0] * dk + lw * 0.5, sc[1] * dk + lw * 0.4, sc[2] * dk + lw * 0.2);
      U.uRim.value.set(SUN[0], 0.3, SUN[1]).normalize(); const rc = mix3(mix3([1.0, 0.74, 0.34], [0.96, 0.52, 0.42], du), [1.0, 0.62, 0.2], fk); U.uRimC.value.setRGB(rc[0], rc[1], rc[2]); U.uRimK.value = max(0.9 * fr + 0.4 * (1 - du) + 0.3, fk);
      U.uLavaC.value.setRGB(1.0, 0.48, 0.12); U.uGlow.value = arena ? 0 : 1.2 * min(1.2, ringK) * (t < Q.DROP ? 1 : 0);
      if (M && !M.fly) { const yr = M.yaw * RAD; f.set('uKf', nrm([sin(yr) * 0.45 + cos(yr) * 0.2, 0.8, cos(yr) * 0.45 - sin(yr) * 0.2])); } else f.set('uKf', [0, 0, 0]);
      const so = M && M.soot ? M.soot : 0; f.set('uMul', [1 - 0.24 * so, 1 - 0.3 * so, 1 - 0.34 * so]);
      S.FU.uVg.value = vg; if (ringK > 0.05 && !arena) S.FU.uPl.value.set(HOME[0], 0.15, HOME[2], 1.3 * min(1.2, ringK)); else S.FU.uPl.value.set(DLAMP[0], DLAMP[1], DLAMP[2], 5 * dl); S.FU.uPlC.value.set(1, ringK > 0.05 ? 0.5 : 0.8, ringK > 0.05 ? 0.16 : 0.46); } };

  /* ---------- Kameraene: [px, py, pz, tx, ty, tz, fov] som funksjon av tiden ---------- */
  const ACAM = [4.9, 0.9, 15.0, 5.2, 0.24, 8.0, 30];   /* kampens vinkel */
  const CUT = [0, 5.2, 9.5, 12.3, PRE, Q.ROLL, Q.DROP, Q.HIT, Q.BEAM, Q.PASS, Q.UP - 0.2, Q.FILL];
  const SRC = [
    /* 0 stedet: øya og fyret mot solstripa, sett lavt fra sjøen. Victini er en prikk i den siste solflekken */
    t => { const k = t / 5.2; return [-12 + 1.5 * k, 2.4 + 0.3 * k, 74 - 4 * k, 2, 8, 0, 34]; },
    /* 1 tett på og lavt i gresset: den døser i motlyset, sola går ned bak den, og den våkner */
    t => { const k = sm5((t - 5.2) / 4.3); return [4.32 - 0.1 * k, 0.36, 9.45 - 0.2 * k, 5.0, 0.33, 7.5, 30]; },
    /* 2 over skulderen og opp langs tårnet: det siste lyset dør på lykthuset */
    t => { const k = sm5((t - 9.5) / 2.8); return [6.5, 0.2, 9.25, 1.1, mix(4.7, 5.5, k), 1.3, 72]; },
    /* 3 ansiktet: den bestemmer seg */
    t => { const k = sm5((t - 12.3) / 1.2); return [4.3 + 0.06 * k, 0.3, 6.2 + 0.1 * k, 5.0, 0.33, 7.5, 30]; },
    /* 4 satsen: fire hopp bakover, ned i knærne, og det høye hoppet */
    t => { const M = vicAt(t), y = M.p[1], k = backK(t); return [4.2, 0.4, 6.0, mix(5.2, 5.9, k), 0.4 + 0.5 * y, mix(7.8, 8.85, k), mix(mix(36, 27, sm5(k * 1.1)), 44, sm5((t - Q.K2) / 0.5))]; },
    /* 5 oppspillet: lavt og stille, sakte innover, mens ilden reiser seg rundt den og skumringen mørkner */
    t => { const k = (t - Q.ROLL) / (Q.DROP - Q.ROLL); return [mix(4.35, 4.75, k), mix(0.3, 0.34, k), mix(6.3, 7.0, k), 6.0, mix(0.9, 1.25, sm5(k * 1.6)), 9.0, mix(40, 42, sm5((t - Q.VOPEN) / 0.3))]; },
    /* 6 kastet: lavt og vidt bak den, hele tårnet i bildet. Kameraet står */
    t => [10.2, 0.3, 15.6, 3.6, 8.2, 4.6, 64],
    /* 7 lykthuset: den treffer, ilden står i glasset og går opp gjennom taket */
    t => { const k = (t - Q.HIT) / (Q.BEAM - Q.HIT); return [10.5 + 0.6 * k, 22.5 + 0.2 * k, 13.5 + 0.8 * k, 0, 23.9, 0, 30]; },
    /* 8 fyret tent, sett fra sjøen: strålene slår ut, og ildkula tar runden sin over havet. Kameraet følger den østover */
    t => { const k = (t - Q.BEAM) / (Q.PASS - Q.BEAM); return [34, 4.0, 70, mix(2, 24, sm5(k * 1.15)), mix(12.5, 15.5, sm5(k)), 0, 36]; },
    /* 9 landingen: den kommer inn forbi tårnet, rett mot oss, skrenser og setter seg. Bak den tennes vinduene nedover */
    t => { const k = sm5((t - Q.PASS) / 3.4); return [5.2, 0.25, 11.0, 4.5, mix(2.7, 3.5, k), 1.02, 60]; },
    /* 10 nærmere: den reiser seg, rister seg og gjør V-tegnet, med dørlampa og tårnet bak til venstre */
    t => { const k = sm5((t - Q.UP + 0.2) / 2.4); return [6.75 - 0.1 * k, 0.5, 12.4 - 0.3 * k, 6.0, 0.3, 9.0, 30]; },
    /* 11 navnet: lavere og videre, så spretten får plass over skiltet */
    t => { const M = vicAt(t), k = sm5((t - Q.FILL) / 1.3); return [6.1, 0.32, mix(12.0, 11.8, k), 6.0, 0.25 + 0.22 * (M.p[1] - islH(HOME[0], HOME[2])), 9.0, 40]; }];
  const RIG = ['kran', 'hand', 'stativ', 'hand', 'hand', 'stativ', 'stativ', 'heli', 'kran', 'hand', 'hand', 'stativ'];
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 5 + 7 * i, f: 1.6, z: 1, amp: i === 1 || i === 3 || i === 10 ? 0.4 : 0.7 }));
  const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { const q = S.db ? S.dbc : LIVE[i](t); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; S.sky.position.copy(K.camPos()); const P = S.post; P.vig = 0.35; if (S.db) return;
    if (i === 0) P.fade = 1 - seg(t, 0.1, 1.6);
    if (i === 4) P.sh = X.hk(S, t, Q.LAND, 0.4, 0.7, 'f', HOME);
    if (i === 5) P.sh = X.rk(S, 0.16 * sm5((t - Q.VOPEN) / 0.2), 2.6);
    if (i === 6) P.sh = X.hk(S, t, Q.DROP, 1.0, 2.0, 'e', HOME);
    if (i === 7) P.sh = X.hk(S, t, Q.HIT, 0.8, 1.4, 'e', LAMP);
    if (i === 9) P.sh = X.hk(S, t, Q.TOUCH, 0.5, 1.0, 'f', TD);
    if (i === 11) P.sh = X.hk(S, t, Q.NAME + 0.82, 0.3, 0.4, 'f', HOME); }]);

  /* ---------- Prøvekroken (gjør ingenting i appen): window.VICP = { list: [{ W: 'stand' | { stand: 1, … }, e, yaw, eye, mo, cam: [asimut, høyde, avstand, fov], sq }] }.
     Filmens tid velger raden (t = 0, 1, 2 …), så et kontaktark viser holdningene side om side. VICT = en fast filmtid, VICC = et fast kamera. ---------- */
  const poseDbg = (S, t, P) => { const q = P.list[min(P.list.length - 1, floor(t + 1e-3))] || {}, U = K.U(); stage(S, q.t == null ? 2 : q.t, 0);
    let o = POSE.rest; if (typeof q.W === 'string') o = POSE[q.W] || POSE.rest; else if (q.W) { o = lerpP(POSE.rest, POSE.rest, 0); for (const k of PK) { o[k] = 0; for (const n in q.W) o[k] += POSE[n][k] * q.W[n]; } }
    setBody(S, Object.assign({}, o, q.o || {}), q.e || {}); face(S, q.eye || 'open', q.mo || 'shut'); S.f.root.visible = true; const p = [0, 60, 0]; S.G.stand(p, q.yaw || 0, q.sq == null ? 1 : q.sq, q.lean || 0, q.roll || 0);
    U.uKeyC.value.setRGB(1, 0.96, 0.92); U.uShC.value.setRGB(0.56, 0.5, 0.56); U.uGlow.value = 0; U.uRimK.value = 0; U.uFog.value.set(60, 300, 0); S.f.set('uKf', [0.3, 0.75, 0.6]); S.f.set('uMul', [1, 1, 1]); S.FU.uVg.value = q.vg || 0; S.FU.uPl.value.w = 0;
    const c = q.cam || [25, 8, 1.9, 30], az = c[0] * RAD, el = c[1] * RAD, cy = p[1] + 0.31; S.dbc = [p[0] + sin(az) * cos(el) * c[2], cy + sin(el) * c[2], p[2] + cos(az) * cos(el) * c[2], p[0], cy, p[2], c[3] || 30]; S.db = 1; for (const m of S.scene.children) if (m !== S.f.root && m !== S.sky) m.visible = false; };

  G3D.def('c3:494v1', { len: Q.LEN, hold: 1, R: Q.NAME, at: -PRE, mus: { get bed() { return iPakken(BED) ? BED : ''; } }, fig: 2, models: ['victini'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(K, T, S); return S; },
    act(S, t, o) { const W = dbg(); S.db = 0; for (const m of S.scene.children) m.visible = true; if (W.VICP) return poseDbg(S, t, W.VICP); stage(S, W.VICT != null ? W.VICT : t, 0); if (W.VICC) { S.db = 2; S.dbc = W.VICC; } },
    shots: SHOTS });

  /* ---------- Lydene: lydsengen (stedets egne lyder, klippet av naturlydene i pakken med work/raids3d/victini/lyd/bed.py) følger filmens klokke når den finnes.
     Uten den går plassholderne under (pakkens angrepslyder og toner). Tekstlinja har korte blipp. ---------- */
  const BED = 'sfx/natur/victini_intro.mp3', iPakken = f => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !!(m && m.sfx) && Object.values(m.sfx).indexOf(f) >= 0; } catch (_) { return false; } };
  const LINE = 'The lighthouse has been dark for 200 years.', CPS = 20, LT0 = 1.2, LOUT = 4.6;
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.vitekst = () => { if (hasT()) { let k = 0; for (let i = 0; i < LINE.length; i++) { if (LINE[i] === ' ') continue; if (k++ % 2 === 0) tone(i % 5 === 0 ? 523 : 440, i / CPS, 0.04, 0.035, 'triangle'); } } return []; };
  X.snd.vihop = k => { if (hasT()) tone(k ? 147 : 131, 0, 0.07, 0.05, 'sine', k ? 98 : 87); return [8]; };
  X.snd.visats = () => { pks('Bounce', 0.25, { rate: 1.2, len: 0.7, fade: 0.4 }); return [20]; };
  X.snd.viland = k => { pks('Stomp', 0.22 + 0.1 * (k || 0), { rate: 1.3, len: 0.5, fade: 0.3 }); if (hasT()) tone(70, 0, 0.25, 0.1, 'sine', 40); return [30]; };
  X.snd.vilad = () => { pks('Fire Spin', 0.3, { rate: 0.8, len: 3.4, fade: 0.5 }); pks('Flame Charge', 0.22, { rate: 0.7, len: 3.2, fade: 0.4 }); return [10, 20, 10, 20, 10, 20, 10]; };
  X.snd.vivaap = () => { pks('Flame Burst', 0.4, { rate: 1.1, len: 0.6, fade: 0.3 }); return [40]; };
  X.snd.vicreate = () => { pks('V create', 0.8, { rate: 1, len: 3, fade: 1.2 }); if (hasT()) { tone(46, 0, 1.4, 0.26, 'sine', 30); tone(92, 0, 0.6, 0.1, 'triangle', 50); } return [180, 40, 120]; };
  X.snd.vitreff = () => { pks('Overheat', 0.55, { rate: 0.9, len: 2.2, fade: 1.2 }); if (hasT()) tone(54, 0, 1.0, 0.2, 'sine', 34); return [120, 30, 90]; };
  X.snd.vifyr = () => { pks('Morning Sun', 0.36, { rate: 0.7, len: 2.6, fade: 1.6 }); if (hasT()) tone(98, 0, 1.6, 0.1, 'sine', 73); return [30, 30, 60]; };
  X.snd.viforbi = () => { pks('Flame Wheel', 0.45, { rate: 1.2, len: 1.0, fade: 0.5 }); return [40]; };
  X.snd.vivindu = k => { if (hasT()) { const f = [196, 175, 165, 147, 131][k || 0]; tone(f, 0, 0.3, 0.07, 'sine', f * 0.94); tone(f * 2, 0, 0.12, 0.018, 'triangle'); } return [6]; };
  X.sfx.push('Bounce', 'Stomp', 'Fire Spin', 'Flame Charge', 'Flame Burst', 'V create', 'Overheat', 'Morning Sun', 'Flame Wheel');
  const CUES = [[LT0, 'vitekst']].concat(Q.PICK.map((q, i) => [q, 'vihop', i % 2]), [[Q.KICK, 'visats'], [Q.LAND, 'viland', 1], [Q.ROLL, 'vilad'], [Q.VOPEN, 'vivaap'], [Q.DROP, 'vicreate'], [Q.HIT, 'vitreff'], [Q.BEAM, 'vifyr'], [Q.PASS - 0.12, 'viforbi'], [Q.TOUCH, 'viland', 2]],
    Q.WIN.map((q, i) => [q, 'vivindu', i]), [[Q.DOOR, 'vivindu', 4], [Q.NAME, 'cry']]);

  /* ---------- Filmen i CINE: lyset, det som tegnes oppå, navnet og lydene ---------- */
  const SKIN = { bg: '#1a0c08', top: '#ffb347', bot: '#8a2f12', cap: '#ffd9a0', grad: ['#fff6d8', '#ffc24a', '#f2621e'], lv: '#ffe9c4', ink: [26, 10, 6] };
  const lineDraw = (x, t) => { const a = t - LT0; if (a < 0 || t > LOUT + 0.4) return; const f = C.fontN(), n = min(LINE.length, floor(a * CPS) + 1), n0 = t > LOUT ? floor((t - LOUT) / 0.4 * LINE.length) : 0; if (n0 >= n) return;
    x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = `${f[1]}12px ${f[0]}`; const ws = [...LINE].map(c => x.measureText(c).width + 1), Wd = ws.reduce((p, q) => p + q, 0) - 1; let xx = Math.round(128 - Wd / 2);
    x.fillStyle = '#fff2dc'; for (let i = 0; i < n; i++) { if (i >= n0) x.fillText(LINE[i], xx, 176); xx += ws[i]; } };
  const lookOf = (S, P, q) => { const du = S.du || 0, dk = S.dk == null ? 1 : S.dk; P.bloom = 0.3 - 0.06 * (1 - du); P.bloomT = 0.66 + 0.1 * min(1, (S.fireW || 0) / 4); P.vig = (q == null ? 0.35 : q) * (0.5 + 0.5 * du); P.vigc = '#0a0612'; P.grain = 0.025;
    P.grade = { tint: du < 0.5 ? '#fff6ea' : '#f0f0ff', sat: 1.08, con: 1.03, lift: du < 0.5 ? '#100a06' : '#060812', exp: mix(0.78, 1.08, du) * (0.5 + 0.5 * dk) }; };
  /* lysene som har en kilde: solskiva, lykta, dørlampa og ilden. Små og tette (ingen store kuler), og bare når kilden er i bildet */
  const glows = (S, t, P, arena) => { const cp = K.camPos(), zf = 0.5 / Math.tan((S.fov || 40) * RAD / 2), pxAt = p => 384 * zf / max(0.5, Math.hypot(cp.x - p[0], cp.y - p[1], cp.z - p[2]));
    { const fr = S.fr || 0, D = S.LU.uSunD.value, p = K.proj(cp.x + D.x * 600, cp.y + D.y * 600, cp.z + D.z * 600); if (fr > 0.02 && p.z < 1) { C.blob(p.x, p.y, 46, '#ffb866', 0.16 * fr, 1); C.blob(p.x, p.y + 4, 190, '#ff8a3a', 0.05 * fr, 1, 0.3); } }
    { const lk = S.lampK || 0, p = K.proj(LAMP[0], LAMP[1], LAMP[2]), px = pxAt(LAMP); if (lk > 0.02 && p.z < 1) { C.blob(p.x, p.y, min(60, max(5, 1.5 * px)), '#ffe6b0', 0.5 * min(1.3, lk), 1); C.blob(p.x, p.y, min(230, max(16, 6 * px)), '#ffb45a', 0.12 * min(1.5, lk), 1);
        /* strålen som sveiper forbi oss: et kort, varmt blaff (høyst ett annenhver takt) */
        const dv = Math.atan2(cp.x, cp.z), dd = abs(sin(dv - S.ba)), fl = Math.exp(-dd * dd / 0.0032) * (S.bk || 0) * (cos(dv - S.ba) > 0 || true ? 1 : 0); if (fl > 0.02) { C.blob(p.x, p.y, min(300, max(50, 20 * px)), '#fff0c8', 0.22 * min(1, fl), 1); P.fl = max(P.fl || 0, 0.08 * min(1, fl)); P.fc = '#ffe9c0'; } } }
    { const dl = S.dl || 0, p = K.proj(DLAMP[0], DLAMP[1], DLAMP[2]), px = pxAt(DLAMP); if (dl > 0.02 && p.z < 1) { C.blob(p.x, p.y, min(16, max(2.5, 0.22 * px)), '#ffe9b8', 0.75 * min(1, dl), 1); C.blob(p.x, p.y, min(90, max(8, 1.3 * px)), '#ffa84a', 0.16 * min(1.2, dl), 1); } }
    { const w = S.fireW || 0, q = S.firP || HOME, p = K.proj(q[0], q[1], q[2]), px = pxAt(q); if (w > 0.1 && p.z < 1) C.blob(p.x, p.y, min(220, max(14, 2.2 * px)), '#ff6a1c', 0.03 * min(6, w) * (arena ? 0.6 : 1), 1); } };
  X.reg('c3:494v1', { spid: 494, skin: SKIN, get cues() { return iPakken(BED) ? [[LT0, 'vitekst'], [Q.NAME, 'cry']] : CUES; }, roar: () => -99,
    look(S, t, P, q) { if (S.db === 1) { P.vig = 0; return; } lookOf(S, P, q.vig); },
    over: (x, t, o) => { if (dbg().VICP) return false; lineDraw(x, t); return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Victini', cap: 'Victory Pokémon', skin: SKIN })); },
    fx(S, t, P, q) { if (S.db === 1) return; glows(S, t, P, 0);
      /* kastet: lufta slår ut fra den som en ring, og varmen dirrer over gresset */
      { const u = t - Q.DROP; if (u >= 0 && u < 0.8) { const p = K.proj(HOME[0], 1.0, HOME[2]); if (p.z < 1) { const sk = P.shock || (P.shock = []); sk.push({ x: p.x, y: p.y, r: 16 + u * 700, w: 26 + 50 * u, a: 24 * (1 - u / 0.8) }); } }
        const h = S.ringK || 0; if (h > 0.1 && t < Q.DROP + 1) { P.heat = 0.5 * min(1.4, h); P.heatY = 250; } }
      { const u = t - Q.HIT; if (u >= 0 && u < 0.7) { const p = K.proj(LAMP[0], LAMP[1], LAMP[2]); if (p.z < 1) { const sk = P.shock || (P.shock = []); sk.push({ x: p.x, y: p.y, r: 10 + u * 520, w: 20 + 40 * u, a: 22 * (1 - u / 0.7) }); } } } } });

  /* ---------- Arenaen i kampen ('c3:494a'): øya slik filmen sluttet. Skumring, fyret tent til venstre med strålene som sveiper, og åpen himmel og hav bak Victini
     (ingenting rett bak bildet av den). Din Pokémon står i gresset foran. Når stedet slår til («Scorched Earth»), reiser flammeringen fra oppspillet seg rundt svimerket.
     I raseriet ulmer ringen hele tiden. Uten 3D (ingen pakke) er kampen som før. ---------- */
  const ARENAV1 = false;   /* runde 2: arenaen er pulten (v2, nederst). v1 sin arena står her urørt, men meldes ikke inn */
  if (ARENAV1 && typeof ARENA !== 'undefined' && G3D.src) ARENA.def(494, { yh: 196, use: [], pose: { cz: 1, k: 1.3, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#0b1640'); gr.addColorStop(0.6, '#2a3a72'); gr.addColorStop(0.92, '#f07a48'); gr.addColorStop(1, '#3a3a66'); g.fillStyle = gr; g.fillRect(0, 0, 512, 200);
      g.fillStyle = '#12203c'; g.fillRect(0, 196, 512, 44); const gf = g.createLinearGradient(0, 236, 0, 384); gf.addColorStop(0, '#22361c'); gf.addColorStop(1, '#101c10'); g.fillStyle = gf; g.fillRect(0, 236, 512, 148); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Fire Spin']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  if (ARENAV1) X.arena(494, { home: [HOME[0], 0, HOME[2]], foe: [358, 236], me: [176, 372], models: [], edge: null, env: ENV,
    cam: f => ({ fv: ACAM[6], cp: ACAM.slice(0, 3), kq: 0.02, tg: ACAM.slice(3, 6) }),
    place(K, T, fig) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); return S; },
    dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT - 0.45 : -1, zap = fa >= 0 ? Math.exp(-fa * 1.6) : 0;
      stage(S, t, 1, { fa, rg, zap }); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]); S.rg = rg; S.zap = zap; S.fov = S.fv; },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, zap = S3.zap || 0, dv = Math.atan2(S3.cp[0], S3.cp[2]), dd = abs(sin(dv - (S3.ba || 0))), bf = Math.exp(-dd * dd / 0.02);
      C.lightSet({ amb: C.blend('#cfc6d4', '#d8b8a8', 0.5 * rg + 0.5 * zap), sat: 1, lift: '#070812', lights: [{ col: '#ffd9a0', a: 0.1 + 0.22 * bf + 0.1 * rg, h: 0.5 }, { col: '#ff8a3a', a: 0.3 * zap + 0.12 * rg, h: 0.2 }], rim: [{ col: '#ff9a6a', dx: 0.35, dy: -0.8, a: 0.55 + 0.2 * rg }, { col: '#ffe2a8', dx: -0.8, dy: -0.5, a: 0.35 + 0.4 * bf }],
        me: { amb: '#b4aec6', sat: 0.98, lights: [{ col: '#ffd9a0', a: 0.12 + 0.2 * bf + 0.25 * zap, h: 0.6, top: 1 }], rim: [{ col: '#ff9a6a', dx: 0.5, dy: -0.8, a: 0.45 }] } });
      C.contact(As.foe[0], As.foe[1] + 2, 40 * As.fk, { a: 0.5, col: '#05060c', sy: 0.2 }); C.contact(As.me[0], As.me[1] - 3, 58 * As.mk, { a: 0.42, col: '#05060c', sy: 0.2 });
      glows(S3, As.t, P, 1); lookOf(S3, P, 0.3 + 0.1 * rg); if (zap > 0.5) P.sh = (P.sh || 0) + 0.9 * zap; } });

  /* =====================================================================================================================================================================
     RUNDE 2 (Fable 14.12): 'c3:494' er «Haken», og v1 «Fyrvokteren» ligger over som filmen 'c3:494v1'. Jazz om v1: «Victini likte jeg ikke i det hele tatt. Den også
     trenger ikke å være så lang. Fiks bevegelsene også.» og «få bedre kvalitet men kortere video». Koordinatoren valgte retning B i dreieboka.
     «Haken»: pulten din om natta. En liten Victini titter fram bak bokstabelen, spretter bort til arket ditt og setter en V av ild i den siste ruta (en V er en hake:
     ferdig, vunnet). Så spretter den opp i vinduskarmen, og V-create går ut over byen og tegner en kjempe-V på himmelen. Byen tennes, og den lander på arket igjen.
     21 s: forspill 4,6 s (rommet), låta fra starten, V-en på arket på stortromma (7,70), kastet på slippet (13,19), V-en ferdig på himmelen (15,93), navnet 18,67.
     1 enhet = 10 cm. Victini er 26 cm til øretuppene (på størrelse med et pennal); målestokken er arket, blyanten, koppen og bøkene. Pulten er y = 0, veggen z = −4,5.
     ===================================================================================================================================================================== */
  { const PRE = 4.6, s2t = s => PRE + s, bar = k => PRE + 3.10 + BAR * k, U2 = 0.0645, MID2 = 9.2 * U2, HB = 0.686;
    const Q = { PEEK: 1.4, FACE: 2.3, UPB: 3.3, PICK: [0.31, 0.66, 1.00, 1.35].map(s2t), BASS: s2t(2.0), DRAW: s2t(3.10), DRAW2: s2t(3.44), DONE: s2t(3.92), VS: bar(1), ROLL: s2t(5.17), SILL: s2t(5.17) + 3 * HB, VOPEN: s2t(8.25), DROP: bar(4), SKY: bar(4.75), APEX: bar(5.25), VDONE: bar(6), BACK: bar(7), NAME: bar(8) }; Q.LEN = Q.NAME + 2.4;
    const BK = [-5.3, 2.1, -1.5], HID = [-5.4, 0, -3.0], B4 = [-0.5, 0, 2.3], LD = [-0.9, 0, 1.6], SL = [0.5, 1.2, -3.9], LP = [-2.6, 5.0, 0.9], PPOS = [1.3, 0.02, 1.2], PROT = 0.12, SKA = [-34, 50, -150], SKB = [2, 14, -150], SKC = [50, 66, -150], LAG2 = 0.14;
    const VA = [0.33, 1.13], VB = [0.46, 0.96], VC = [0.74, 1.36], pw = q => { const x = q[0] - 1.5, z = 2.1 - q[1]; return [PPOS[0] + x * cos(PROT) + z * sin(PROT), 0.03, PPOS[2] - x * sin(PROT) + z * cos(PROT)]; };   /* V-en i arkets mål, og punktet i verden */
    const LB = `uniform vec4 uLp, uFr; uniform vec3 uAmb;
const vec3 LAMPW = vec3(1., .78, .5), FIRW = vec3(1., .47, .13);
vec3 litB(vec3 w, vec3 N){ vec3 d = uLp.xyz - w; float l2 = dot(d, d); vec3 dn = d * inversesqrt(l2);
  vec3 l = uAmb * (.6 + .4 * N.y) + LAMPW * uLp.w * (max(dot(N, dn), 0.) * smoothstep(.1, .7, dn.y) * 34. / (7. + l2) + .1);
  vec3 f = uFr.xyz - w; float f2 = dot(f, f); return l + min(FIRW * uFr.w * max(dot(N, f * inversesqrt(f2 + 1e-4)) * .6 + .4, 0.) / (1. + f2 * .012), vec3(.95, .5, .16)); }
`;
    /* rommet: uKind 0 = en ting med farge, 1 = pulten (tre med årer), 2 = veggen (med hullet der vinduet er) */
    const ROOMF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uC; uniform float uKind, uEm;
${CO}
${LB}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N; vec3 alb = uC;
  if (uKind > 1.5) { if (abs(vW.x) < 4.5 && vW.y > 1.2 && vW.y < 9.6) discard; alb *= .9 + .12 * vn(vW.xy * 3.); }
  else if (uKind > .5) { float g = fbm(vec2(vW.x * .5, vW.z * 6.) + vn(vW.xz * .8) * 1.5); alb *= .72 + .5 * g; alb *= 1. - .22 * smoothstep(.55, .6, fract(vW.z * .45 + g * .3)); }
  else alb *= .85 + .3 * vn(vW.xy * 4. + vW.z * 3.);
  gl_FragColor = vec4(alb * litB(vW, N) + LAMPW * uEm, 1.); }`;
    /* arket: linjer, ruter og skrift fra et lerret, og V-en som brennes inn (uV.x = hvor mye som er tegnet, 0–2; uV.y = gløden) */
    const PAPF = `varying vec3 vW, vN; varying vec2 vUv; uniform sampler2D tP; uniform vec2 uV;
${CO}
${LB}
float sg(vec2 p, vec2 a, vec2 b, float k){ vec2 pa = p - a, ba = (b - a) * k; float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0., 1.); return length(pa - ba * h); }
void main(){ vec3 base = texture2D(tP, vUv).rgb; vec2 p = vUv * vec2(3., 4.2); float d = 9.;
  if (uV.x > 0.) d = sg(p, vec2(${VA[0]}, ${VA[1]}), vec2(${VB[0]}, ${VB[1]}), min(uV.x, 1.)); if (uV.x > 1.) d = min(d, sg(p, vec2(${VB[0]}, ${VB[1]}), vec2(${VC[0]}, ${VC[1]}), uV.x - 1.));
  float n = vn(p * 40.), burn = 1. - smoothstep(.02, .042 + .012 * n, d), glow = exp(-d * d / .006) * uV.y;
  vec3 col = mix(base * litB(vW, vec3(0., 1., 0.)) * .84, vec3(.13, .05, .025), burn * .92) + FIRW * (burn * (.35 + .5 * n) + glow * .8) * (.4 + uV.y);
  gl_FragColor = vec4(col, 1.); }`;
    /* byen bak vinduet: nattehimmel med byens skjær, stjerner, to rekker hus med vinduer som tennes i en bølge ut fra V-en (uCi.x), og ildens lys på himmelen (uCi.y) */
    const CITYF = `varying vec3 vW; uniform vec4 uCi;
${CO}
${LB}
void main(){ vec2 q = vW.xy; float h = q.y / 130.;
  vec3 c = mix(vec3(.16, .2, .42), vec3(.03, .045, .14), smoothstep(0., .8, h)) + vec3(.5, .3, .22) * exp(-max(h, 0.) * 7.) * .5;
  { vec2 g = floor(q / 2.6), f = fract(q / 2.6) - .5; float r = h21(g); c += vec3(.85, .9, 1.) * step(.975, r) * smoothstep(.2, .04, length(f)) * smoothstep(.15, .5, h) * (.5 + .5 * sin(uTime * (1. + 3. * r) + r * 40.)); }
  c += FIRW * uCi.y * exp(-distance(q, uCi.zw + vec2(8., 26.)) / 60.) * .35;
  for (int L = 0; L < 2; L++) { float fl = float(L), x = q.x / mix(9., 6., fl) + fl * 31.7, bx = floor(x), bh = (mix(34., 18., fl) + mix(30., 16., fl) * h21(vec2(bx, fl * 7.))) * (.6 + .4 * h21(vec2(floor(bx / 3.), 3. + fl)));
    if (q.y < bh) { vec2 wq = vec2(fract(x) * 4., q.y / 2.4), wi = floor(wq), wf = fract(wq); float on = h21(wi + vec2(bx * 7.3, fl * 19.));
      float lit = step(1. - mix(.14, .72, uCi.x * smoothstep(260., 0., distance(q, uCi.zw) - uCi.x * 300.)), on), wm = step(.2, wf.x) * step(wf.x, .8) * step(.25, wf.y) * step(wf.y, .8) * step(.5, wq.x) * step(wq.x, 3.5);
      c = mix(vec3(.035, .045, .09), vec3(.02, .026, .05), fl) + FIRW * uCi.y * .04 + mix(vec3(1., .74, .42), vec3(.7, .85, 1.), step(.86, h21(wi + 3.))) * lit * wm * (.55 + .45 * h21(wi + 9.)) * (1. - .3 * fl); } }
  gl_FragColor = vec4(c, 1.); }`;
    const mkPaper = T => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 716; const x = cv.getContext('2d'); x.fillStyle = '#f4efe2'; x.fillRect(0, 0, 512, 716);
      x.strokeStyle = '#b9c4d6'; x.lineWidth = 1; for (let y = 96; y < 700; y += 30) { x.beginPath(); x.moveTo(24, y); x.lineTo(488, y); x.stroke(); } x.strokeStyle = '#d58a8a'; x.beginPath(); x.moveTo(44, 0); x.lineTo(44, 716); x.stroke();
      const scr = (x0, y, w, sd, lw) => { x.strokeStyle = '#3a4a6a'; x.lineWidth = lw; x.beginPath(); for (let i = 0; i <= w; i += 4) { const yy = y + sin(i * 0.55 + sd) * 3.2 * sin(i * 0.13 + sd * 2) + (rnd(i, sd) - 0.5) * 2; if (i) x.lineTo(x0 + i, yy); else x.moveTo(x0, yy); } x.stroke(); };
      scr(70, 52, 250, 1, 4);
      for (let i = 0; i < 4; i++) { const y = 170 + 120 * i; x.strokeStyle = '#2c3654'; x.lineWidth = 4; x.strokeRect(58, y - 24, 48, 48); scr(130, y - 8, 300 - 30 * (i % 2), 3 + i, 2.5); scr(130, y + 16, 210 + 40 * (i % 2), 9 + i, 2.5);
        if (i < 3) { x.strokeStyle = '#4a5878'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(62, y - 2); x.lineTo(78, y + 16); x.lineTo(112, y - 30); x.stroke(); } }
      const t = new T.CanvasTexture(cv); t.anisotropy = 4; return t; };
    const placeB = (T, S) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z);
      const RU = S.RU = { uLp: K.uv(V4(LP[0], LP[1], LP[2], 1)), uFr: K.uv(V4(0, 1, 0, 0)), uAmb: K.uv(V3(0.17, 0.16, 0.23)) };
      const mat = (c, kind, em) => K.shader(VSI, ROOMF, Object.assign({ uC: K.uv(K.u3(c)), uKind: K.uv(kind || 0), uEm: K.uv(em || 0) }, RU), { side: T.DoubleSide }), addM = (g, m, par) => { const q = new T.Mesh(g, m); q.frustumCulled = false; (par || S.scene).add(q); return q; };
      const box = (w, h, d, c, x, y, z, ry, par) => { const m = addM(new T.BoxGeometry(w, h, d), mat(c), par); m.position.set(x, y, z); m.rotation.y = ry || 0; return m; };
      S.CU = { uCi: K.uv(V4(0, 0, SKB[0], SKB[1])) }; addM(new T.PlaneGeometry(760, 320), K.shader(VSD, CITYF, Object.assign(S.CU, RU), {})).position.set(0, 110, -160);
      addM(new T.PlaneGeometry(26, 17).rotateX(-PI / 2), mat('#6b4226', 1)).position.set(0, 0, 4); addM(new T.PlaneGeometry(60, 30), mat('#8a7a70', 2)).position.set(0, 8, -4.5);
      box(9.9, 0.26, 1.1, '#d8d2c8', 0, 1.07, -4.15); box(9.9, 0.3, 0.5, '#d8d2c8', 0, 9.75, -4.4); for (const sd of [-1, 1]) { box(0.3, 8.6, 0.5, '#d8d2c8', sd * 4.65, 5.4, -4.4); box(0.12, 8.2, 3.6, '#cfc8bc', sd * 5.1, 5.4, -6.2, sd * 0.5); }
      [['#2f6f78', 0.1], ['#c79a3a', -0.08], ['#a6453a', 0.16]].forEach(([c, r], i) => { box(3.4 - 0.2 * i, 0.7, 2.4 - 0.1 * i, c, -5.4 + 0.08 * i, 0.35 + 0.7 * i, -1.4, r); box(3.3 - 0.2 * i, 0.56, 0.06, '#efe8da', -5.4 + 0.08 * i + sin(r) * 1.2, 0.35 + 0.7 * i, -1.4 + cos(r) * (1.2 - 0.05 * i), r); });
      { const m = addM(new T.CylinderGeometry(0.045, 0.045, 1.9, 6).rotateZ(PI / 2), mat('#e2b53c')); m.position.set(3.2, 0.05, 2.9); m.rotation.y = 0.5; S.pen = m; const tp = addM(new T.ConeGeometry(0.045, 0.2, 6).rotateZ(-PI / 2), mat('#d9b98a'), m); tp.position.x = 1.05; }
      { const V2 = (r, y) => new T.Vector2(r, y); addM(new T.LatheGeometry([V2(0.001, 0), V2(0.42, 0), V2(0.46, 0.95), V2(0.41, 0.95), V2(0.38, 0.12), V2(0.001, 0.12)], 24), mat('#d9d3c8')).position.set(5.7, 0, -1.0); addM(new T.TorusGeometry(0.24, 0.05, 6, 14, PI).rotateZ(-PI / 2), mat('#d9d3c8')).position.set(6.15, 0.5, -1.0); }
      /* lampa: fot, arm og skjerm, og pæra som er det ene varme lyset */
      { box(1.8, 0.14, 1.2, '#22302c', -6.9, 0.07, 1.9, 0.3); const a = addM(new T.CylinderGeometry(0.05, 0.05, 4.9, 6), mat('#2c3a36')); a.position.set(-6.2, 2.5, 1.7); a.rotation.z = -0.28; const b = addM(new T.CylinderGeometry(0.05, 0.05, 3.2, 6), mat('#2c3a36')); b.position.set(-4.1, 5.3, 1.3); b.rotation.z = 1.45;
        const G = S.lampG = new T.Group(); G.position.set(LP[0], LP[1] + 0.55, LP[2]); S.scene.add(G); addM(new T.ConeGeometry(1.15, 1.1, 22, 1, true), mat('#2f6a5a'), G); S.bulb = mat('#fff0d0', 0, 1.5); addM(new T.SphereGeometry(0.3, 12, 8), S.bulb, G).position.y = -0.45; }
      S.PU = { tP: K.uv(mkPaper(T)), uV: K.uv(new T.Vector2(0, 0)) }; { const m = addM(new T.PlaneGeometry(3, 4.2).rotateX(-PI / 2), K.shader(VSD, PAPF, Object.assign(S.PU, RU), { side: T.DoubleSide })); m.position.set(PPOS[0], PPOS[1], PPOS[2]); m.rotation.y = PROT; }
      /* ilden og glørne (de samme båndene og strekene som i v1, i denne målestokken) */
      { const NRB = 16, A = { aRt: [new Float32Array(NRB * 3), 3], aAx: [new Float32Array(NRB * 4), 4], aWf: [new Float32Array(NRB * 4), 4], aSd: [new Float32Array(NRB).map((_, i) => rnd(i, 77)), 1] }, g = inst(T, new T.PlaneGeometry(1, 1, 2, 14).translate(0, 0.5, 0), NRB, A);
        for (const k of ['aRt', 'aAx', 'aWf']) g.attributes[k].setUsage(T.DynamicDrawUsage); S.rib = addM(g, K.shader(RBV, RBF, {}, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthTest: true }))); S.rib.renderOrder = 6; S.RB = { n: NRB, rt: g.attributes.aRt, ax: g.attributes.aAx, wf: g.attributes.aWf, k: 0 }; }
      S.SWC = K.uv(V4(0, 1, 0, 0)); S.swirl = [0, PI].map(ph => { const m = addM(new T.PlaneGeometry(1, 1, 1, 44).translate(0, 0.5, 0), K.shader(SWV, SWF, { uSwC: S.SWC, uSwP: K.uv(V4(1.9, 4.4, 1.6, ph)) }, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthTest: true }))); m.renderOrder = 7; return m; });
      { const L = [], sph = (i, s) => { const a = rnd(i, s) * TAU, y = rnd(i, s + 1) * 2 - 1, r = Math.sqrt(1 - y * y); return [cos(a) * r, y, sin(a) * r]; }, pen = t => { const k = seg(t, Q.DRAW, Q.DRAW2), k2 = seg(t, Q.DRAW2, Q.DONE); return pw(t < Q.DRAW2 ? [mix(VA[0], VB[0], k), mix(VA[1], VB[1], k)] : [mix(VB[0], VC[0], k2), mix(VB[1], VC[1], k2)]); };
        for (let i = 0; i < 50; i++) { const tb = Q.DRAW + (Q.DONE - Q.DRAW) * rnd(i, 51), p = pen(tb), d = sph(i, 52); L.push({ p, b: tb, v: [d[0] * 1.5, 2 + 3 * rnd(i, 54), d[2] * 1.5], l: 0.4 + 0.5 * rnd(i, 55), z: 0.035, dr: 2, g: 0.6 }); }
        for (let i = 0; i < 70; i++) { const a = rnd(i, 61) * TAU; L.push({ p: [SL[0] + cos(a) * 1.4, SL[1] + 0.1, SL[2] + sin(a) * 0.5], b: Q.SILL + 0.5 + (Q.DROP - Q.SILL - 0.5) * rnd(i, 63), v: [-sin(a) * 3, 5 + 6 * rnd(i, 64), cos(a) * 1], l: 0.5 + 0.5 * rnd(i, 65), z: 0.04, dr: 1, g: -0.3 }); }
        for (let i = 0; i < 150; i++) { const d = sph(i, 71), sp = 8 + 26 * rnd(i, 73); L.push({ p: [SL[0] + d[0], SL[1] + 1.6 + d[1], SL[2] + 0.3], b: Q.DROP + 0.12 * rnd(i, 74), v: [d[0] * sp * 0.6, abs(d[1]) * sp * 0.4 + 2, abs(d[2]) * sp + 6], l: 0.7 + 1.2 * rnd(i, 75), z: 0.04 + 0.05 * rnd(i, 76), dr: 1.6, g: 2.2 }); }
        for (let i = 0; i < 260; i++) { const u = rnd(i, 81), fa = u < 0.42, k = fa ? u / 0.42 : (u - 0.42) / 0.58, a = fa ? SKA : SKB, b = fa ? SKB : SKC, d = sph(i, 82); L.push({ p: [mix(a[0], b[0], k) + d[0] * 3, mix(a[1], b[1], k) + d[1] * 3, -150], b: (fa ? mix(Q.SKY, Q.APEX, k) : mix(Q.APEX, Q.VDONE, k)) + 0.3 * rnd(i, 84), v: [d[0] * 4, d[1] * 3, 0], l: 2 + 3.5 * rnd(i, 85), z: 0.3, dr: 1.2, g: 0.5 }); }
        for (let i = 0; i < 60; i++) { const d = sph(i, 91); L.push({ p: [LD[0], 0.3, LD[2]], b: Q.BACK + 0.06 * rnd(i, 92), v: [d[0] * 5 + 2, 3 + 6 * rnd(i, 93), d[2] * 5 + 4], l: 0.4 + 0.6 * rnd(i, 94), z: 0.035, dr: 1.6, g: 2.5 }); }
        const n = L.length, P = new Float32Array(n * 4), Vv = new Float32Array(n * 4), Sd = new Float32Array(n * 4); L.forEach((q, i) => { P.set(q.p.concat([q.b]), i * 4); Vv.set(q.v.concat([q.l]), i * 4); Sd.set([rnd(i, 41), q.z, q.dr, q.g], i * 4); });
        S.emb = addM(inst(T, new T.PlaneGeometry(1, 1), n, { aP: [P, 4], aV: [Vv, 4], aS: [Sd, 4], aL: [new Float32Array(n), 1] }), K.shader(EMV, EMF, {}, Object.assign(K.blend.add(), { side: T.DoubleSide, depthTest: true }))); S.emb.renderOrder = 8; } };
    const ENVB = { rim: '#8fa8ff', glow: '#ff7a1e', fog: '#0a0c18', glowH: 3, y: 0, ink: '#24120e' };

    /* ---------- Victini på pulten: hoppene er baner med sats, strekk og landing (spretten og lett, men med vekt: sammenpressingen følger høyden på hoppet) ---------- */
    const HOPS = [[Q.UPB, Q.UPB + 0.45, [-3.5, 0, -3.0], BK, 1.2], [PRE + 0.05, Q.PICK[1], BK, [-2.7, 0, 0.5], 1.0],
      [Q.PICK[1] + 0.1, Q.PICK[3], [-2.7, 0, 0.5], B4, 0.9],   /* to lange hopp på opptaktens andre og fjerde slag (fire korte ga fem blink i sekundet i ett felt) */ [Q.ROLL, Q.ROLL + 0.6, B4, [0.0, 0, 0.2], 1.7], [Q.ROLL + HB, Q.ROLL + HB + 0.6, [0.0, 0, 0.2], [0.35, 0, -2.0], 1.7], [Q.ROLL + 2 * HB, Q.SILL, [0.35, 0, -2.0], SL, 1.5]];
    const YK = [[0, 20], [2.2, 20], [2.8, 40], [Q.UPB - 0.05, 40], [Q.UPB + 0.1, -50], [Q.UPB + 0.45, -50], [Q.UPB + 0.85, 62], [PRE, 52], [Q.PICK[3], 52], [Q.PICK[3] + 0.3, 75], [Q.DONE, 75], [Q.DONE + 0.35, 43], [Q.ROLL - 0.05, 43], [Q.ROLL + 0.14, 168], [Q.SILL, 176], [Q.SILL + 0.2, 180], [99, 180]];
    const yawB = t => { let i = 0; while (i < YK.length - 2 && t > YK[i + 1][0]) i++; return mix(YK[i][1], YK[i + 1][1], sm5((t - YK[i][0]) / (YK[i + 1][0] - YK[i][0]))); };
    const PKB = (() => { const L = [[0, 'crouch', 0.01], [Q.PEEK, 'stand', 0.22]]; for (const h of HOPS) L.push([h[0] - 0.09, 'crouch', 0.08], [h[0], 'air', 0.1], [h[1] - 0.04, 'stand', 0.14]);
      L.push([Q.DONE, 'firm', 0.18], [Q.VS - 0.12, 'vsign', 0.14], [Q.ROLL - 0.1, 'crouch', 0.09]); L.sort((a, b) => a[0] - b[0]);
      return L.concat([[Q.SILL + 0.5, 'rest', 0.22], [Q.SILL + 0.62, 'tee', 0.28], [Q.DROP + LAG2, 'dart', 0.1], [Q.BACK - 0.2, 'skid', 0.15], [Q.BACK + 0.6, 'stand', 0.25], [Q.NAME - 0.42, 'crouch', 0.28], [Q.NAME - 0.06, 'vsign', 0.12]]); })();
    const poseB = t => { let o = POSE.crouch; for (const [t0, n, d] of PKB) { if (t < t0) break; const k = sm5((t - t0) / d); o = k >= 1 ? POSE[n] : lerpP(o, POSE[n], k); } return o; };
    const FKB = [[0, 'open', 'shut'], [2.9, 'shut', 'shut'], [3.02, 'open', 'o'], [Q.UPB + 0.5, 'open', 'smile'], [Q.BASS, 'glad', 'smile'], [Q.BASS + 0.5, 'open', 'shut'], [Q.DRAW, 'firm', 'flat'], [Q.DONE, 'glad', 'big'], [Q.ROLL, 'firm', 'smile'], [Q.SILL + 0.12, 'glad', 'big'], [Q.SILL + 0.6, 'shut', 'shut'],
      [Q.VOPEN, 'firm', 'big'], [Q.BACK - 0.1, 'tight', 'big'], [Q.BACK + 0.55, 'half', 'o'], [Q.BACK + 0.9, 'open', 'smile'], [Q.NAME - 0.06, 'glad', 'big'], [Q.NAME + 1.2, 'open', 'big']];
    const faceB = t => { let q = FKB[0]; for (const k of FKB) { if (t < k[0]) break; q = k; } return q; };
    const bez = (a, b, c, d, u) => { const v = 1 - u, o = []; for (let i = 0; i < 3; i++) o.push(v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]); return o; }, lerp3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
    const P0s = [SL[0], SL[1] + 0.35 + MID2, SL[2]], END = [LD[0], MID2, LD[2]];
    const flyB = t => t < Q.SKY ? (u => bez(P0s, [1.5, 5, -12], [-10, 34, -90], SKA, mix(u * u, u, 0.35)))(c01((t - Q.DROP - LAG2) / (Q.SKY - Q.DROP - LAG2))) : t < Q.APEX ? lerp3(SKA, SKB, seg(t, Q.SKY, Q.APEX)) : t < Q.VDONE ? lerp3(SKB, SKC, seg(t, Q.APEX, Q.VDONE))
      : bez(SKC, [80, 88, -120], [14, 20, -30], END, (u => mix(u, u * u * (3 - 2 * u), 0.5))(seg(t, Q.VDONE, Q.BACK)));
    const vicB = t => { const M = { e: {}, sq: 1, lean: 0, roll: 0, fly: 0, vis: 1 }, e = M.e, fq = faceB(t); M.o = poseB(t); M.eye = fq[1]; M.mo = fq[2];
      if (t < Q.DROP + LAG2) { let p = [mix(HID[0], -3.5, sm5((t - Q.FACE) / 0.45)), 0.3 * bump((t - Q.PEEK) / 0.3), HID[2]], sq = t < Q.PEEK ? 0.7 : 1 - 0.3 * Math.exp(-(t - Q.PEEK) / 0.07);
        M.roll = -13 * sm5((t - Q.FACE) / 0.4) * (1 - sm5((t - Q.UPB + 0.25) / 0.2)); e.hy = 20 * sm5((t - Q.FACE - 0.2) / 0.3) * (1 - sm5((t - Q.UPB) / 0.2)); e.eL = e.eR = 10 * pls(t, Q.PEEK + 0.1, 0.05, 0.25);
        for (const [a, b, A, B, h] of HOPS) { if (t < a) break; const u = c01((t - a) / (b - a)), k = mix(u, u * u * (3 - 2 * u), 0.3); p = [mix(A[0], B[0], k), mix(A[1], B[1], u) + h * bump(u), mix(A[2], B[2], k)];
          sq = 1 + 0.14 * bump(u) - (0.1 + 0.09 * h) * X.sq(t, b, 21, 8) * (u >= 1 ? 1 : 0); M.lean = 10 * bump(u); }
        for (const h of HOPS) sq -= 0.16 * sm5((t - h[0] + 0.1) / 0.07) * (t < h[0] ? 1 : 0);
        /* på arket: ser på oss, tegner V-en med hele kroppen (ned på første strek, opp og fram på den andre), og er fornøyd */
        const lk = sm5((t - Q.BASS) / 0.2) * (1 - sm5((t - Q.BASS - 0.6) / 0.25)); e.hy = (e.hy || 0) - 38 * lk; e.hz = 9 * lk;
        const pt = sm5((t - Q.DRAW + 0.5) / 0.3) * (1 - sm5((t - Q.DONE) / 0.2)), s1 = io(seg(t, Q.DRAW, Q.DRAW2)), s2 = io(seg(t, Q.DRAW2, Q.DONE - 0.06)); e.aR = [-46 * pt + 34 * pt * (s1 - s2 * 1.3), 46 * pt + 16 * pt * s2, -18 * pt]; e.hx = 16 * pt * (1 - s2); e.sy = -14 * pt + 22 * pt * s2;
        if (pt > 0) { sq -= 0.1 * pt * s1 * (1 - s2) - 0.06 * pt * s2; M.lean = 12 * pt * (s1 - 0.6 * s2); }
        if (t > Q.DONE && t < Q.ROLL) { const a = t - Q.DONE; p[1] += 0.35 * bump(a / 0.3) + 0.22 * bump((a - 0.36) / 0.26); sq -= 0.12 * X.sq(t, Q.DONE + 0.3, 22, 9) + 0.1 * X.sq(t, Q.DONE + 0.62, 22, 9); }   /* to små gledeshopp */
        /* i karmen: et blikk tilbake på oss, og så oppspillet (kort: armene ut, beina opp, øynene igjen) */
        const bk = sm5((t - Q.SILL - 0.05) / 0.14) * (1 - sm5((t - Q.SILL - 0.42) / 0.14)); e.hy = (e.hy || 0) + 105 * bk; e.sy = (e.sy || 0) + 40 * bk;
        const hv = t > Q.SILL + 0.55 ? 0.35 * sm5((t - Q.SILL - 0.55) / 0.4) - 0.12 * sm5((t - Q.DROP + 0.1) / 0.1) : 0; p[1] += hv; M.hov = hv; if (t > Q.DROP - 0.1) { sq -= 0.1 * sm5((t - Q.DROP + 0.1) / 0.1); M.lean = -10; }
        e.fl = t > Q.PEEK ? 7 * sin(TAU * t / 0.7) : 0; M.p = p; M.sq = sq; M.yaw = yawB(t);
      } else if (t < Q.BACK) { const c = flyB(t), c2 = flyB(t + 0.03), d = nrm(sub(c2, c)), k = sm5((t - Q.BACK + 0.3) / 0.27), tr = nrm([d[0], 0, d[2]]); M.fly = 1; M.c = c; M.p = c; M.vd = d;
        M.d = nrm(mix3(d, [-0.25 * tr[0], 1, -0.25 * tr[2]], k)); M.ref = mix3([0, -1, 0], tr, k); M.spin = 360 * sm5((t - Q.DROP - 0.2) / 0.8) + 360 * sm5((t - Q.VDONE) / 0.9) * (1 - k);
      } else { const k = eo(seg(t, Q.BACK, Q.BACK + 0.45)), p = [mix(LD[0], B4[0], k), 0, mix(LD[2], B4[2], k)], a = t - Q.NAME; M.p = p; M.yaw = 30 + 360 * eo(seg(t, Q.BACK, Q.BACK + 0.6)) - 10 * sm5((t - Q.BACK - 0.6) / 0.3);
        M.sq = 1 - 0.3 * X.sq(t, Q.BACK, 16, 6) - 0.16 * sm5((t - Q.NAME + 0.42) / 0.3) * (t < Q.NAME ? 1 : 0) + 0.1 * (a > 0 ? Math.exp(-a / 0.12) : 0) - 0.14 * X.sq(t, Q.NAME + 0.34, 20, 8); p[1] += 0.55 * bump(a / 0.34);
        M.lean = -12 * (1 - k); const dz = sm5((t - Q.BACK - 0.45) / 0.15) * (1 - sm5((t - Q.BACK - 0.95) / 0.25)); e.hx = 8 * sin(TAU * t / 0.5) * dz; e.hz = 10 * cos(TAU * t / 0.5) * dz; e.hz += 8 * sm5(a / 0.2); e.fl = 8 * sin(TAU * t / 0.7);
        if (t > Q.NAME + 1.0) M.sq -= 0.035 * (0.5 - 0.5 * cos(TAU * (t - Q.NAME - 1.0) / 1.56)); }
      return M; };
    const stageB = (S, t, arena, A) => { const U = K.U(), f = S.f, RU = S.RU, M = arena ? null : vicB(t); A = A || {}; S.M = M; U.uFog.value.set(300, 900, 0);
      const kA = arena ? 1 : seg(t, Q.SKY, Q.APEX), kB = arena ? 1 : seg(t, Q.APEX, Q.VDONE), skyK = arena ? 0.45 + 0.4 * (A.zap || 0) : kA > 0 ? (0.5 + 0.5 * kB) * (1 - 0.45 * sm5((t - Q.NAME) / 2.2)) : 0, dieS = arena ? 0.5 - 0.2 * (A.zap || 0) : 0.4 * sm5((t - Q.NAME + 0.6) / 2.6);
      const dr = arena ? 2 : io(seg(t, Q.DRAW, Q.DRAW2)) + io(seg(t, Q.DRAW2, Q.DONE - 0.06)), roll = arena ? 0 : sm5((t - Q.ROLL) / 3) * (t < Q.DROP ? 1 : 0), fl0 = arena ? 0 : pls(t, Q.DROP, 0.04, 0.5);
      S.PU.uV.value.set(dr, arena ? 0.55 + 0.15 * sin(t * 2.1) + 1.2 * (A.zap || 0) : dr <= 0 ? 0 : t < Q.DONE ? 1.6 : 0.5 + 0.16 * sin(t * 5) + 0.7 * roll + 1.6 * fl0 + 0.35 * skyK);
      S.CU.uCi.value.set(arena ? 0.78 : 0.82 * sm5((t - Q.APEX) / 2.8), skyK, SKB[0], SKB[1]); RU.uAmb.value.set(0.17 + 0.1 * skyK + 0.25 * fl0, 0.16 + 0.045 * skyK + 0.1 * fl0, 0.23 + 0.02 * fl0);
      { const a = t - Q.DROP, sw = arena || a < 0 ? 0 : Math.exp(-a / 1.1) * sin(a * 7); S.lampG.rotation.z = 0.14 * sw; S.pen.position.x = 3.2 + (arena || a < 0 ? 0 : 0.5 * (1 - Math.exp(-a / 0.5))); S.pen.rotation.x = arena || a < 0 ? 0 : 9 * (1 - Math.exp(-a / 0.5)); }
      let fpos = [B4[0], MID2, B4[2]];
      if (M) { setBody(S, M.o, M.e); face(S, M.eye, M.mo); f.root.visible = true; if (M.fly) { S.G.fly(M.c, M.d, M.ref, M.spin); fpos = M.c; } else { S.G.stand(M.p, M.yaw, M.sq, M.lean, M.roll); fpos = [M.p[0], M.p[1] + MID2 * M.sq, M.p[2]]; } }
      const RB = S.RB; RB.k = 0; RB.ax.array.fill(0); const rib = (rt, ax, ln, wd, op, st, die) => { const i = RB.k++; if (i >= RB.n || !(ln > 0.01)) return; RB.rt.array.set(rt, i * 3); RB.ax.array.set([ax[0], ax[1], ax[2], ln], i * 4); RB.wf.array.set([wd, op, st, die || 0], i * 4); };
      if (kA > 0) rib(SKA, sub(SKB, SKA), len(sub(SKB, SKA)) * kA * 1.22, 12, 1.3, 1, dieS); if (kB > 0) rib(SKB, sub(SKC, SKB), len(sub(SKC, SKB)) * kB * 1.04, 15, 1.3, 1, dieS);
      let fw = 0, fp = fpos, vg = 0, swK = 0;
      if (M) { const up = [0, 1, 0];
        if (t >= Q.DRAW - 0.25 && t < Q.DONE + 0.1) { const pp = pw(t < Q.DRAW2 ? lerp3(VA.concat([0]), VB.concat([0]), io(seg(t, Q.DRAW, Q.DRAW2))) : lerp3(VB.concat([0]), VC.concat([0]), io(seg(t, Q.DRAW2, Q.DONE - 0.06)))); rib(pp, [0.1 * sin(t * 30), 1, 0], 0.55 * sm5((t - Q.DRAW + 0.25) / 0.2), 0.34, 1.3, 0.95, 0); fw = 0.5; fp = [pp[0], 0.4, pp[2]]; vg = 0.2; }
        swK = sm5((t - Q.SILL - 0.6) / 0.5) * (1 - sm5((t - Q.DROP - LAG2) / 0.12)); if (t > Q.ROLL) vg = max(vg, 0.9 * roll); if (t >= Q.VOPEN) vg = 1.2 * (1 - sm5((t - Q.BACK) / 0.5));
        if (t >= Q.VOPEN && t < Q.BACK + 0.3) { const fl = t >= Q.DROP + LAG2, d = M.fly ? M.vd : fl ? [0.5, 0, 0.87] : up, ga = (fl ? mix(33, 152, sm5((t - Q.DROP - LAG2) / 0.2)) : 33) * RAD, far = 1 + len(sub(fpos, [0.4, 2, 5])) / 22, sdv = fl ? nrm([d[2], 0, -d[0]]) : [1, 0, 0], die = sm5((t - Q.BACK + 0.1) / 0.4);
          const ln = fl ? 4.2 * far : (8 + 2.5 * sm5((t - Q.DROP + 0.03) / 0.1)) * eo(c01((t - Q.VOPEN) / 0.22)), rt = fl ? fpos : [fpos[0], fpos[1] + 1.3, fpos[2]];
          for (const sd of [1, -1]) rib(rt, nrm([d[0] * cos(ga) + sd * sdv[0] * sin(ga), d[1] * cos(ga), d[2] * cos(ga) + sd * sdv[2] * sin(ga)]), ln, (fl ? 1.3 * far : t >= Q.DROP ? 2.6 : mix(0.7, 1.5, sm5((t - Q.VOPEN) / 0.3))), 1.3, t >= Q.DROP ? 1 : 0.86, die);
          if (fl) rib(fpos, mul(d, -1), 6 * far, 1.4 * far, 1.3, 0.95, die); fw = t >= Q.DROP ? 3.4 * (1 - die) : 2.2; fp = fpos; }
        else if (swK > 0.02) { fw = 1.5 * swK; } }
      RB.rt.needsUpdate = RB.ax.needsUpdate = RB.wf.needsUpdate = true; S.rib.visible = RB.k > 0; RU.uFr.value.set(fp[0], fp[1], fp[2], fw); S.fw = fw; S.fp = fp; S.skyK = skyK;
      S.SWC.value.set(fpos[0], fpos[1] + 0.6, fpos[2], swK); for (const m of S.swirl) m.visible = swK > 0.01; S.emb.visible = !arena;
      if (f) { const fk = min(1, fw / 4 + 0.5 * skyK * (M && M.fly ? 0 : 1) * 0.4), kc = mix3([1.0, 0.88, 0.70], [1.0, 0.74, 0.46], fk), sc = mix3([0.42, 0.38, 0.55], [0.44, 0.24, 0.26], fk); U.uKeyC.value.setRGB(kc[0], kc[1], kc[2]); U.uShC.value.setRGB(sc[0], sc[1], sc[2]);
        U.uRim.value.set(0, 0.3, -1).normalize(); U.uRimC.value.setRGB(mix(0.5, 1, fk), mix(0.62, 0.6, fk), mix(0.95, 0.25, fk)); U.uRimK.value = 0.7; U.uGlow.value = 0; f.set('uKf', nrm(sub(LP, fpos))); f.set('uMul', [1, 1, 1]); S.FU.uVg.value = vg; S.FU.uPl.value.set(fp[0], fp[1], fp[2], M && !M.fly ? 0.8 * fw : 0); S.FU.uPlC.value.set(1, 0.5, 0.16); } };

    const CUT = [0, PRE, Q.BASS - 0.25, Q.ROLL, Q.DROP, Q.BACK + 0.55];
    const SRC = [
      /* 0 pulten din: lampa, arket, bøkene, og byen bak vinduet. Noe rører seg bak bokstabelen */
      t => { const k = sm5(t / 4.6); return [mix(1.2, 0.2, k), mix(5.0, 4.2, k), mix(11.5, 9.6, k), mix(-0.5, -1.6, k), 1.7, -1.2, 40]; },
      /* 1 to lange hopp ned fra bøkene og bort til arket: kameraet panorerer rolig etter */
      t => { const k = sm5((t - PRE) / 1.5); return [1.9, 1.7, 8.2, mix(-3.6, -1.0, k), 1.0, mix(-0.4, 1.8, k), 36]; },
      /* 2 arket: den ser på oss, og tegner V-en i den siste ruta */
      t => { const k = sm5((t - Q.BASS) / 3); return [2.3 - 0.2 * k, 2.6, 5.3, 0.15, 0.8, 2.3, 30]; },
      /* 3 bak den: tre store hopp opp i vinduskarmen, blikket tilbake, og oppspillet mot byen */
      t => { const k = sm5((t - Q.ROLL) / 2.2); return [1.9, 2.3, 6.6, mix(0.2, 0.5, k), mix(1.4, 3.7, k), mix(1.2, -4.0, k), 42]; },
      /* 4 kastet og V-en på himmelen: kameraet står. Så følger det den ned på arket igjen */
      t => { const k = sm5((t - Q.VDONE - 0.45) / 0.9); return [mix(0.4, 1.5, k), mix(2.0, 2.8, k), mix(5.2, 8.6, k), mix(0.5, -0.5, k), mix(5.2, 1.1, k), mix(-4.5, 1.9, k), mix(46, 40, k)]; },
      /* 5 navnet: Victini på arket ved haken sin, lampa, og V-en over byen bak */
      t => [2.3, 1.9, 10.2, 0.0, 0.62, 2.3, 32]];
    const RIGB = ['kran', 'hand', 'hand', 'hand', 'stativ', 'stativ'], LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIGB[i], seed: 9 + 5 * i, f: 1.6, z: 1, amp: 0.5 }));
    const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { const q = S.db ? S.dbc : LIVE[i](t); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; const P = S.post; P.vig = 0.45; if (S.db) return;
      if (i === 0) P.fade = 1 - seg(t, 0.05, 1.1); if (i === 4) P.sh = X.hk(S, t, Q.DROP, 0.8, 1.6, 'e', SL) + X.hk(S, t, Q.BACK, 0.4, 0.8, 'f', LD); }]);
    G3D.def('c3:494', { len: Q.LEN, hold: 1, R: Q.NAME, at: -PRE, mus: { get bed() { return iPakken(BED2) ? BED2 : ''; } }, fig: 2, models: ['victini'], edge: null, env: ENVB,
      make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; placeB(T, S); const gl = K.model('victini'); if (!gl) throw new Error('victini.glb mangler i pakken'); const f = K.figure(gl, { hide: /Aura|BodyB/ }); S.scene.add(f.root); S.figs.push(f); S.f = f; S.FU = figPatch(T, f); S.G = mkRig(T, f, U2); return S; },
      act(S, t, o) { const W = dbg(); S.db = 0; stageB(S, W.VICT != null ? W.VICT : t, 0); if (W.VICC) { S.db = 2; S.dbc = W.VICC; } }, shots: SHOTS });
    const BED2 = 'sfx/natur/victini_pult.mp3';
    X.snd.vitegn = () => { pks('Ember', 0.22, { rate: 0.75, len: 0.9, fade: 0.5 }); return [10, 10, 20]; }; X.sfx.push('Ember');
    const CUESB = [[Q.PEEK, 'vihop', 0], [Q.UPB + 0.45, 'vihop', 1], [Q.PICK[1], 'vihop', 0], [Q.PICK[3], 'vihop', 1]].concat([[Q.DRAW, 'vitegn'], [Q.ROLL + 0.6, 'vihop', 0], [Q.ROLL + HB + 0.6, 'vihop', 1], [Q.SILL, 'vihop', 0], [Q.SILL + 0.6, 'vilad'], [Q.VOPEN, 'vivaap'], [Q.DROP, 'vicreate'], [Q.VDONE, 'vifyr'], [Q.BACK, 'viland', 1], [Q.NAME, 'cry']]);
    const lookB = (S, P, q) => { P.bloom = 0.3; P.bloomT = 0.66 + 0.1 * min(1, (S.fw || 0) / 4); P.vig = q == null ? 0.45 : q; P.vigc = '#05040c'; P.grain = 0.025; P.grade = { tint: '#fff4e8', sat: 1.08, con: 1.03, lift: '#080610', exp: 1.1 }; };
    const glowB = (S, t, P) => { const cp = K.camPos(), zf = 0.5 / Math.tan((S.fov || 40) * RAD / 2), px = p => 384 * zf / max(0.5, Math.hypot(cp.x - p[0], cp.y - p[1], cp.z - p[2]));
      { const p = K.proj(LP[0], LP[1] + 0.1, LP[2]), k = px(LP); if (p.z < 1) { C.blob(p.x, p.y, min(34, max(4, 0.5 * k)), '#ffe9c0', 0.5, 1); C.blob(p.x, p.y + 0.6 * k, min(150, max(12, 2.6 * k)), '#ffb060', 0.1, 1, 0.6); } }
      { const w = S.fw || 0, q = S.fp || B4, p = K.proj(q[0], q[1], q[2]), k = px(q); if (w > 0.1 && p.z < 1) C.blob(p.x, p.y, min(200, max(10, 2.2 * k)), '#ff6a1c', 0.035 * min(6, w), 1); } };
    X.reg('c3:494', { spid: 494, skin: SKIN, get cues() { return iPakken(BED2) ? [[Q.NAME, 'cry']] : CUESB; }, roar: () => -99,
      look(S, t, P, q) { lookB(S, P, q.vig); }, over: (x, t, o) => X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Victini', cap: 'Victory Pokémon', skin: SKIN })),
      fx(S, t, P, q) { glowB(S, t, P); const u = t - Q.DROP; if (u >= 0 && u < 0.7) { const p = K.proj(SL[0], SL[1] + 2, SL[2]); if (p.z < 1) (P.shock || (P.shock = [])).push({ x: p.x, y: p.y, r: 14 + u * 640, w: 24 + 46 * u, a: 22 * (1 - u / 0.7) }); } } });

    /* ---------- Arenaen i kampen ('c3:494a'): pulten slik filmen sluttet. Victini står på arket ved haken sin, lampa lyser, og V-en henger over byen bak vinduet.
       Din Pokémon står på pulten foran. Når stedet slår til, blusser haken på arket og V-en på himmelen opp. Uten 3D (ingen pakke) er kampen som før. ---------- */
    if (typeof ARENA !== 'undefined' && G3D.src) ARENA.def(494, { yh: 196, use: [], pose: { cz: 1, k: 1.3, km: 1.9 },
      scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#0a0e2a'); gr.addColorStop(1, '#3a3050'); g.fillStyle = gr; g.fillRect(0, 0, 512, 200); const gf = g.createLinearGradient(0, 196, 0, 384); gf.addColorStop(0, '#6b4226'); gf.addColorStop(1, '#2a180e'); g.fillStyle = gf; g.fillRect(0, 196, 512, 188); },
      ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Ember']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
    X.arena(494, { home: [B4[0], 0, B4[2]], foe: [352, 236], me: [176, 372], models: [], edge: null, env: ENVB,
      cam: f => ({ fv: 34, cp: [2.6, 2.8, 12.6], kq: 0.02, tg: [0.4, 0.9, 1.0] }),
      place(K, T, fig) { const S = { scene: new T.Scene(), figs: [], T }; placeB(T, S); return S; }, dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
      state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT - 0.45 : -1, zap = fa >= 0 ? Math.exp(-fa * 1.6) : 0; stageB(S, t, 1, { zap: zap + 0.3 * rg }); S.rg = rg; S.zap = zap; S.fov = S.fv; },
      scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, zap = S3.zap || 0;
        C.lightSet({ amb: C.blend('#b9aec8', '#d8b8a8', 0.5 * rg + 0.5 * zap), sat: 1, lift: '#070610', lights: [{ col: '#ffd9a0', a: 0.26 + 0.1 * rg, h: 0.6, top: 1 }, { col: '#ff8a3a', a: 0.3 * zap + 0.1 * rg, h: 0.2 }], rim: [{ col: '#8fa8ff', dx: 0.2, dy: -1, a: 0.5 }, { col: '#ffb060', dx: -0.8, dy: -0.4, a: 0.4 + 0.3 * zap }],
          me: { amb: '#a8a0c0', sat: 0.98, lights: [{ col: '#ffd9a0', a: 0.24 + 0.2 * zap, h: 0.6, top: 1 }], rim: [{ col: '#8fa8ff', dx: 0.4, dy: -0.9, a: 0.4 }] } });
        C.contact(As.foe[0], As.foe[1] + 2, 40 * As.fk, { a: 0.5, col: '#120a06', sy: 0.2 }); C.contact(As.me[0], As.me[1] - 3, 58 * As.mk, { a: 0.45, col: '#120a06', sy: 0.2 }); glowB(S3, As.t, P); lookB(S3, P, 0.4 + 0.1 * rg); if (zap > 0.5) P.sh = (P.sh || 0) + 0.7 * zap; } }); }
})();
