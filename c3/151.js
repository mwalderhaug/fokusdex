'use strict';
/* Fokusdex – Mew i 3D (steg 5.3, bygget av Fable 10.12 etter work/FABLE.md, work/raids3d/research/fromsoft.md og svevende.md). Hentes av G3C.load(151).
   'c3:151'  introen «Den første». Natt i en lagune i urskogen, sett fra en uthulet kano med en lykt i baugen. Noe usynlig leker i vannet: morilden tegner sporet,
             bregnene bøyer seg, lykta slukner. Det er Mew, alene, slik den har vært lenge før oss. Den viser seg, oppdager oss og tenner lykta for å se hvem vi er.
             Så blåser den lykta ut, og alt som lever i skogen begynner å slå i takt med hjertet dens: ring for ring blir morilden rosa, øyne åpner seg i mørket
             mellom røttene og høyt oppe i trærne, og til slutt slår hele skogen ut i lys. Den har genene til alle, og alle svarer.
   'c3:151a' arenaen i kampen: lagunen slik filmen sluttet, med kanoen i forgrunnen og skogen som puster i takt med den.
   1 enhet = 1 m. Mew svever over midten av lagunen (origo), vannflaten er y = 0, og kameraet i kampen ser mot −z. Mew er 0,4 m i Pokédex og rundt 0,85 m her
   (kanoen er 4,6 m lang og lykta 0,3 m høy: de er målestokken).
   KROPPEN: modellen (3DS) har ingen animasjoner. Alt skrives her, i figurens egne akser (X.rig: X venstre, Y opp, Z fram): kroppen dreies om tyngdepunktet,
   halen er en kjede av fjærer som følger kroppens bane, og øynene (lokkene i et atlas, irisen som egen flate) og munnen (atlas) styres hver for seg.
   Det som er bygget, prinsippene fra researchen, klagene og det som er åpent: work/raids3d/mew/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const alt = () => String((G3D.alt && G3D.alt[151]) || ''), dbg = () => typeof window !== 'undefined' ? window : {};
  /* Runde 2 (Jazz 11.12: «Kan gjøre det lysere med han … mye mer lyst og koselig», «øynene ga ikke helt mening», «når han treffer vannet»). Nøkkelen v1 gir forrige utgave:
     den mørke natta, øynene i mørket og banen nede i vannflaten. */
  const V1 = () => /(^|[^a-z0-9])v1([^a-z0-9]|$)/.test(alt());
  /* Runde 3 (Jazz 14.12: «likte egentlig bedre at det var mørkere, men gjør det rosa og lysende mye tøffere og mer lyst, litt som avatar vibes på naturlig sci-fi
     opplysning»). Nøkkelen v2 gir blåtimen fra runde 2 hel. Standard (3) er natta fra v1 med selvlysende natur: cyan og lilla i ro, rosa når skogen svarer, og en Mew
     som lyser selv. BRT = himmelens og vannets lyshet, AMB = nattelyset på tingene, GLW = hvor sterkt det som lever, lyser. */
  const V2 = () => /(^|[^a-z0-9])v2([^a-z0-9]|$)/.test(alt()), VER = () => V1() ? 1 : V2() ? 2 : 3, BRT = { 1: 0, 2: 1, 3: 0.2 }, AMB = { 1: 1, 2: 3.0, 3: 1.35 }, GLW = { 1: 1, 2: 1, 3: 1.9 };
  const pls = (t, t0, up, dn) => t < t0 ? 0 : t < t0 + up ? sm5((t - t0) / up) : Math.exp(-(t - t0 - up) / dn);   /* et slag: opp på up sekunder, og så ut med tidskonstanten dn */

  /* ---------- TIDENE: én tabell. SONG er tidene i «Mew's Theme» (målt i 10 ms-steg: work/raids3d/mew/fable.md, «Låta»); filmens klokke starter PRE sekunder før låta
     (def.at = −(PRE + BATTLE)): forspillet har bare stedets egne lyder. Kamplåta kommer inn på BATTLE, mens navnet står, og går videre inn i kampen. ---------- */
  const PRE = 9.0, s2t = s => PRE + s;
  const SONG = { BELL: 0.7, DIP: 7.0, WARM: 9.3, BASS: 10.26, SEE: 12.5, LAMP: 13.3, GAP: 15.1, PULSE: [15.86, 16.99, 18.20, 19.41, 20.60, 21.78, 22.95, 24.17], HUSH: 24.72, SWELL: 25.39, BLOOM: 25.81, PEAK: 26.15, NAME: 27.28, BATTLE: 28.0, FULL: 29.17 };
  const Q = {}; for (const k in SONG) Q[k] = Array.isArray(SONG[k]) ? SONG[k].map(s2t) : s2t(SONG[k]);
  Q.LEN = Q.FULL + 0.9;

  /* ---------- MÅLENE ---------- */
  const SC = 0.8;                         /* figurens skala: modellens 1,09 enheter til øretuppene blir 0,87 m */
  const MID = [0, 0.56, 0.02];            /* tyngdepunktet i modellens mål (mellom brystet og det store hodet): kroppen dreies om det (svevende.md 3) */
  const HOME = [1.3, 1.55, 4.0];             /* der den svever når filmen slutter, og i kampen */

  /* ---------- KROPPEN: riggen i figurens egne akser. Vinkler i grader. Om X: pluss = det som peker opp, bøyes fram. Om Y: pluss = mot venstre. Om Z: pluss = venstre side opp.
     Høyre side speiles i setBody (y og z snur). ---------- */
  const TAILN = ['Tail1', 'Tail2', 'Tail3', 'Tail4', 'Tail5', 'Tail6', 'Tail7'];
  const mkRig = (T, f) => { const R = X.rig(f), B = R.B, AX = { x: new T.Vector3(1, 0, 0), y: new T.Vector3(0, 1, 0), z: new T.Vector3(0, 0, 1) }, q0 = new T.Quaternion(), e0 = new T.Euler(), v0 = new T.Vector3();
    const TL = TAILN.map((n, i) => i < 6 ? B[TAILN[i + 1]].p.distanceTo(B[n].p) : B[n].p.distanceTo(B[TAILN[5]].p) * 0.9);   /* leddenes lengder (det siste er dotten) */
    const G = { R, B, TL, T0: B.Tail1.p.clone(), begin() { R.reset(); return G; }, rot(n, ax, deg) { if (deg) R.rot(n, AX[ax], deg * RAD); return G; },
      /* roten: tyngdepunktet settes i p (verden) med kursen psi (om loddlinja, 0 = ansiktet mot +z), stigningen th (pluss = nesen ned) og rullen ph */
      place(p, psi, th, ph, sc) { e0.set(th * RAD, psi * RAD, ph * RAD, 'YXZ'); f.root.quaternion.setFromEuler(e0); f.root.scale.setScalar(sc || SC);
        v0.set(MID[0], MID[1], MID[2]).multiplyScalar(sc || SC).applyQuaternion(f.root.quaternion); f.root.position.set(p[0] - v0.x, p[1] - v0.y, p[2] - v0.z); G.q = f.root.quaternion; G.sc = sc || SC; return G; },
      /* figurens ramme → verden (et punkt i modellens mål), og en retning i verden → figurens ramme */
      toW(x, y, z) { v0.set(x, y, z).multiplyScalar(G.sc).applyQuaternion(f.root.quaternion).add(f.root.position); return [v0.x, v0.y, v0.z]; },
      dirF(d) { v0.set(d[0], d[1], d[2]).applyQuaternion(q0.copy(f.root.quaternion).invert()); return v0.clone(); },
      /* halen: retningen for hvert ledd i figurens ramme (R.chain peker leddene dit) */
      tail(dirs) { R.chain(TAILN, dirs); return G; } };
    return G; };

  /* Holdningene. Tallene er grader per ledd (se setBody). Fasiten er kampbildet (work/raid/spr/151.png), X/Y-modellens ansikt og de offisielle tegningene: og
     bevegelseskortet fra spillene (SV, SwSh, 3DS, Snap): den svever oppreist med beina hengende, flyr vannrett som en svømmer, snur i løkker, og sitter i lufta når den er nysgjerrig.
     hov   svever i ro, som i spillene (work/raids3d/mew/bevegelse_kort.md): oppreist og litt fram, beina rett ned med tærne ned, armene samlet foran brystet,
           halen fra roten ned og ut i en lang bue og opp igjen mot tuppen
     curl  krøllet sammen i lufta med knærne mot brystet (Psychic i spillene: slik står den når ringene går ut; også loopen)
     open  armene ut til sidene i skulderhøyde med bøyde albuer og hodet kastet bakover (Psychic i spillene: oppspillet)
     dart  i fart: strukket, armene inn, beina bak
     tall  rak og stille (den mektige): nesten loddrett, armene ned og litt ut, føttene hengende
     peek  nysgjerrig: hodet fram og på skakke, armene samlet under haken */
  const POSE = {
    hov:  { th: 14, sp1: 6, sp2: 4, nk: -8, hd: -8, hip: -8, thigh: -12, knee: 20, foot: 44, armY: 58, armZ: 26, armX: 0, fore: 62, hand: 10, ear: 0, tail: [-62, 10, 18, 24, 24, 16, -10] },
    curl: { th: 62, sp1: 26, sp2: 22, nk: 16, hd: 14, hip: -58, thigh: -84, knee: 104, foot: 20, armY: 70, armZ: 34, armX: 10, fore: 96, hand: 20, ear: -14, tail: [-70, -45, -45, -45, -45, -40, -35] },
    open: { th: -10, sp1: -14, sp2: -10, nk: -14, hd: -18, hip: 6, thigh: -6, knee: 16, foot: 44, armY: 4, armZ: -14, armX: 0, fore: 50, hand: 0, ear: 10, tail: [-30, 20, 24, 20, 10, 0, -10] },
    dart: { th: 74, sp1: 4, sp2: 2, nk: -30, hd: -34, hip: 8, thigh: 16, knee: 22, foot: 58, armY: 30, armZ: 50, armX: 20, fore: 40, hand: 0, ear: -18, tail: [-2, -4, -2, 2, 4, 3, -4] },
    tall: { th: 6, sp1: 2, sp2: 0, nk: -4, hd: -4, hip: -6, thigh: -16, knee: 30, foot: 40, armY: 12, armZ: 44, armX: 0, fore: 22, hand: 6, ear: 4, tail: [-64, 12, 20, 24, 22, 12, -14] },
    peek: { th: 30, sp1: 12, sp2: 8, nk: -14, hd: -8, hip: -24, thigh: -70, knee: 64, foot: 16, armY: 72, armZ: 16, armX: 6, fore: 84, hand: 14, ear: 12, tail: [-6, 14, 26, 28, 24, 30, 38] } };
  const PK = ['th', 'sp1', 'sp2', 'nk', 'hd', 'hip', 'thigh', 'knee', 'foot', 'armY', 'armZ', 'armX', 'fore', 'hand', 'ear'];
  const blend = W => { const o = { tail: [0, 0, 0, 0, 0, 0, 0] }; let s = 0; for (const k of PK) o[k] = 0; for (const k in W) s += W[k];
    for (const k in W) { const p = POSE[k], w = W[k] / (s || 1); if (!p || !w) continue; for (const q of PK) o[q] += p[q] * w; for (let i = 0; i < 7; i++) o.tail[i] += p.tail[i] * w; } return o; };
  /* Setter kroppen. o = holdningen (blend), p = tyngdepunktet i verden, psi/th/ph = kursen, stigningen (lagt til holdningens th) og rullen, og e = tillegg:
     hy/hx/hz hodet (gir, nikk, skakke), sy brystet vridd, al/ar armene (ekstra: [fram, ut, bøy]), ll/lr beina (ekstra: [lår, kne]), ears [venstre, høyre],
     tw: [[gir, stigning], …] halens ledd i tillegg (grader), td: [dx, dy, dz] per ledd i VERDEN (etterslepet fra fjærene, se tailAt) */
  const setBody = (S, o, p, psi, th, ph, e) => { const G = S.G, T = S.T; e = e || {}; G.begin(); G.place(p, psi, o.th + (th || 0), ph || 0, e.sc);
    G.rot('Hips', 'x', o.hip); G.rot('Spine1', 'y', e.sy || 0).rot('Spine1', 'x', o.sp1); G.rot('Spine2', 'x', o.sp2);
    G.rot('Neck', 'y', 0.4 * (e.hy || 0)).rot('Neck', 'x', o.nk + 0.4 * (e.hx || 0)); G.rot('Head', 'y', 0.6 * (e.hy || 0)).rot('Head', 'x', o.hd + 0.6 * (e.hx || 0)).rot('Head', 'z', e.hz || 0);
    for (const sd of [1, -1]) { const s = sd > 0 ? 'L' : 'R', a = (sd > 0 ? e.al : e.ar) || [0, 0, 0], l = (sd > 0 ? e.ll : e.lr) || [0, 0], er = e.ears ? e.ears[sd > 0 ? 0 : 1] : 0;
      G.rot(s + 'Arm', 'y', -sd * (o.armY + a[0])).rot(s + 'Arm', 'z', -sd * (o.armZ + a[1])).rot(s + 'Arm', 'x', o.armX); G.rot(s + 'ForeArm', 'y', -sd * (o.fore + a[2])); G.rot(s + 'Hand', 'y', -sd * o.hand);
      G.rot(s + 'Thigh', 'x', o.thigh + l[0]).rot(s + 'Thigh', 'z', sd * 6); G.rot(s + 'Leg', 'x', o.knee + l[1]); G.rot(s + 'Foot', 'x', o.foot);
      G.rot(s + 'Ear', 'z', sd * (o.ear + er)); }
    if (e.raw) for (const r of e.raw) G.rot(r[0], r[1], r[2]);
    /* halen: hvert ledd peker dit holdningen sier (stigningen lagt sammen ledd for ledd fra «rett bak»), pluss tillegget og etterslepet. Formen står i bærerammen (kursen, loopens
       stigning og rullen), ikke i den lente kroppens, så halen henger og slepes likt uansett hvor mye holdningen lener kroppen */
    { const dirs = [], qC = S.qC || (S.qC = new T.Quaternion()), eC = S.eC || (S.eC = new T.Euler()), d = S.vC || (S.vC = new T.Vector3()); eC.set((th || 0) * RAD, psi * RAD, (ph || 0) * RAD, 'YXZ'); qC.setFromEuler(eC); let pit = 0, yaw = 0;
      for (let i = 0; i < 7; i++) { pit += o.tail[i] + (e.tw ? e.tw[i][1] : 0); yaw += e.tw ? e.tw[i][0] : 0; const cp = cos(pit * RAD); d.set(sin(yaw * RAD) * cp, sin(pit * RAD), -cos(yaw * RAD) * cp).applyQuaternion(qC);
        if (e.td) { d.x += e.td[i][0]; d.y += e.td[i][1]; d.z += e.td[i][2]; d.normalize(); } dirs.push(G.dirF([d.x, d.y, d.z])); } G.tail(dirs); }
    return G; };

  /* Ansiktet. Øyelokkene er et atlas på 2 × 4 ruter (Eye1): åpent (0, 0), halvt (0, ¾), lukket (0, ½), knepet (0, ¼), strengt (½, 0), glad (½, ¾) (v går oppover i teksturen, så en rad ned er −¼). Irisen er en egen flate
     foran (Iris1) som flyttes med blikket (ix, iy i teksturens mål) og skjules når lokket er nede. Munnen er et atlas på 2 × 4 (Mouth1): lukket (0, 0), liten o (0, ¾),
     åpen (½, 0), stor (0, ½). lid: 0 åpent · 1 halvt · 2 lukket · 3 glad. */
  const LID = [[0, 0], [0, 0.75], [0, 0.5], [0.5, 0.75]], MTH = [[0, 0], [0, 0.75], [0.5, 0], [0, 0.5]];
  const face = (S, lid, ix, iy, mouth, emis) => { const f = S.f, l = LID[lid || 0], m = MTH[mouth || 0]; f.eye(l[0], l[1], emis == null ? 0.35 : emis);
    const ir = f.mats.Iris1, mo = f.mats.Mouth1; if (ir) { ir.uniforms.uUvOff.value.set(-(ix || 0), -(iy || 0)); ir.uniforms.uIris.value = lid === 2 || lid === 3 ? 0 : lid === 1 ? 0.5 : 1; } if (mo) mo.uniforms.uUvOff.value.set(m[0], m[1]); };

  /* Figurens skyggelegger får det filmen trenger i tillegg (lappet inn i motorens, som Kyurem gjør): et punktlys (lykta), Mews eget lys (uOwn: en rosa glød i tre trinn
     innenfra, sterkest i brystet og haletippen), oppløsningen (uVis: fronten som går fra haletippen til hodet når den blir synlig; pikslene kommer i raster, med en lys
     kant på fronten) og irisens alfa. Kantlyset og lyset nedenfra er motorens egne (uRimC, uLavaC). */
  const figPatch = (T, f) => { const U = { uPl: K.uv(new T.Vector4(0, 1, 0, 0)), uPlC: K.uv(new T.Vector3(1, 0.62, 0.28)), uOwn: K.uv(new T.Vector4(0, 0, 0, 0)), uOwnC: K.uv(new T.Vector3(1, 0.45, 0.72)), uVis: K.uv(new T.Vector4(9, 0.25, 0, 0)), uIris: K.uv(1) }, a = 'vec3 col = base * lit;';
    for (const k in f.mats) { const m = f.mats[k]; if (m.fragmentShader.indexOf(a) < 0 || m.fragmentShader.indexOf('void main(){') < 0) continue;
      m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec4 uPl, uOwn, uVis; uniform vec3 uPlC, uOwnC; uniform float uIris;\nvoid main(){')
        .replace('vec3 base = tx.rgb;', 'vec3 base = tx.rgb; ' + (k === 'Iris1' ? 'if (tx.a < .5 || uIris < .25) discard; if (uIris < .75 && fract(vUv.y * 4.) < .0) discard; ' : '') +
          '/* oppløsningen: fronten uVis.x går langs kroppen fra haletippen (−2) gjennom hoftene og opp til ørene (+1,3) */ float vz = vO.z + max(vO.y - .35, 0.) * 1.15 + (vn3(vO * 9.) - .5) * .22, vd = uVis.x - vz; if (uVis.z > .5 && vd < 0.) { if (vd < -uVis.y || bayer(gl_FragCoord.xy) > 1. + vd / uVis.y) discard; }')
        .replace(a, a + ` { vec3 dq = uPl.xyz - vW; float lq = max(dot(N, normalize(dq)) * .8 + .2, 0.) * uPl.w / (1. + dot(dq, dq) * 1.6); col += base * uPlC * (step(.1, lq) * .34 + step(.32, lq) * .62); }
        { float ow = uOwn.x * (.35 + .65 * smoothstep(.9, .2, distance(vO, vec3(0., .55, .05)))) + uOwn.y * smoothstep(.5, .0, distance(vO, vec3(0., .02, -1.72))); col += base * uOwnC * (step(.12, ow) * .2 + step(.4, ow) * .3 + step(.75, ow) * .45) + uOwnC * step(.92, ow) * .25; }
        if (uVis.z > .5) { float ve = smoothstep(.16, 0., abs(vd + .02)); col = mix(col, uOwnC * 1.25 + .2, ve * uVis.w); }`);
      Object.assign(m.uniforms, U); m.needsUpdate = true; } return U; };

  /* ---------- Skyggeleggerne i stedet (omgivelsene tegnes mykt) ----------
     LIFE er det alle deler: der Mew er (uMew: plassen og hvor sterkt den selv lyser), morilden (uTeal: styrken, og radien den lever innenfor), det rosa riket
     (uLife: radien skogen har svart innenfor, kantens bredde, hvor sterkt det puster, og utslaget til slutt), hjerteslagenes fronter (uFr: radius, styrke, bredde)
     og lykta (uLamp). Avstanden d3 regnes langs vannet og opp stammene (høyden teller 0,8), så en front går over lagunen og klatrer opp i trærne. */
  const LIFE = `uniform vec4 uMew, uLife, uLamp, uFr[4]; uniform vec3 uLampC; uniform vec2 uTeal; uniform float uAmb, uMir, uBr, uGl;
const vec3 TEAL = vec3(.07, .72, .62), PINK = vec3(1., .25, .56), HOT = vec3(1., .74, .88), VIOL = vec3(.46, .26, 1.);
float d3(vec3 w){ return length(vec2(distance(w.xz, uMew.xz), max(w.y, 0.) * .8)); }
vec3 life(vec3 w){ float d = d3(w), dom = 1. - smoothstep(uLife.x - uLife.y, uLife.x, d), fr = 0.;
  for (int i = 0; i < 4; i++) { float q = (d - uFr[i].x) / uFr[i].z; fr += uFr[i].y * exp(-q * q); }
  return vec3(uTeal.x * (1. - smoothstep(uTeal.y - 6., uTeal.y, d)) * (1. - dom), dom * uLife.z + uLife.w, fr); }
vec3 lifeC(vec3 l){ return (TEAL * l.x + PINK * l.y + mix(PINK, HOT, .55) * l.z) * uGl; }
vec3 lampL(vec3 w, vec3 N, float wrap){ vec3 dq = uLamp.xyz - w; float l2 = dot(dq, dq); return uLampC * uLamp.w * max(dot(N, dq * inversesqrt(l2)) * (1. - wrap) + wrap, 0.) / (1. + l2 * .55); }
vec3 mewL(vec3 w, vec3 N){ vec3 dq = uMew.xyz - w; float l2 = dot(dq, dq); return PINK * uMew.w * max(dot(N, dq * inversesqrt(l2)) * .6 + .4, 0.) / (1. + l2 * .12); }
vec3 nightL(vec3 N){ return vec3(.34, .46, .62) * uAmb * (.6 + .4 * N.y); }
`;
  /* Himmelen og den fjerne skogveggen (delt av himmelkula og speilingen i vannet): overskyet natt uten måne og stjerner, litt lysere mot kanten så trærne står som
     silhuetter, og veggen av skog langt borte som et mørkt bånd med det som lever i den (prikker og årer som tennes når livet når dit). */
  const SKYG = `float wallH(float az){ return .12 + .07 * fbm(vec2(az * 2.6, 1.)) + .025 * fbm(vec2(az * 11., 4.)); }
vec3 skyC(vec3 d){ float h = d.y, az = atan(d.x, -d.z);
  vec3 c = mix(vec3(.075, .115, .16), vec3(.016, .026, .046), smoothstep(-.02, .5, h));
  c += vec3(.045, .065, .085) * smoothstep(.35, .8, fbm(vec2(az * 2.2 + uTime * .004, h * 5.))) * smoothstep(.02, .22, h) * (1. - smoothstep(.3, .8, h));
  /* runde 2: blåtimen. Lys, grønnblå himmel lavt, dyp blå øverst, skyer som fanger lyset og noen få stjerner høyt oppe */
  { vec3 b = mix(vec3(.3, .5, .56), vec3(.05, .1, .24), smoothstep(-.02, .6, h)); b += vec3(.1, .16, .2) * smoothstep(.35, .8, fbm(vec2(az * 2.2 + uTime * .004, h * 5.))) * smoothstep(.02, .3, h);
    vec3 q = d * 90., i3 = floor(q), f3 = fract(q) - .5; float r = hs(dot(i3, vec3(1., 57., 113.))); b += vec3(.8, .9, 1.) * step(.992, r) * smoothstep(.25, .04, length(f3)) * smoothstep(.25, .6, h) * .5; c = mix(c, b, uBr); }
  float wh = wallH(az), k = smoothstep(wh + .006, wh - .006, h); if (k <= 0.) return c;
  vec3 wc = mix(vec3(.003, .005, .007), vec3(.022, .06, .07), uBr), wp = cameraPosition + d * (70. / max(length(d.xz), .25)); wp.y = max(h, 0.) * 70.; vec3 l = life(wp);
  vec2 g = vec2(az * 90., h * 70.); float dots = step(.9, h21(floor(g))) * smoothstep(.45, .1, length(fract(g) - .5)), veins = smoothstep(.05, 0., abs(fbm(vec2(az * 30., h * 4.)) - .5));
  wc += lifeC(vec3(l.x * .6, l.y * 1.5, l.z * 1.5)) * (dots * .9 + veins * .4) * smoothstep(0., .03, h);
  return mix(c, wc, k); }
`;
  const SKYF = `varying vec3 vW;
${CO}
${LIFE}
${SKYG}
void main(){ gl_FragColor = vec4(skyC(normalize(vW - cameraPosition)), 1.); }`;
  /* Vannet: en svart flate som speiler himmelen og skogveggen, med små dønninger og ringene under hjerteslagene. Morilden er lyspunkter som tennes der vannet
     røres: i sporet etter Mew (uWk: x, z, alder, styrke, fra banen), langs alt som står i vannet, og over hele lagunen når skogen svarer. Lykta og Mews eget lys
     ligger som glitterstier, og speilbildet av figuren og det nære (tRf, tegnet fra et speilet kamera) legges oppå med dønningenes uro. */
  const NW = 24;
  const WATF = `varying vec3 vW; uniform vec4 uWk[${NW}], uSp[2]; uniform sampler2D tRf; uniform vec3 uRf; uniform float uPs;
${CO}
${LIFE}
${SKYG}
float hW(vec2 p){ return vn(p * 1.1 + uTime * vec2(.11, .07)) * .6 + vn(p * 2.9 - uTime * vec2(.16, .1)) * .3 + vn(p * 7.3 + uTime * .3) * .1; }
float spk(vec2 p, float sc, float dens){ vec2 g = floor(p * sc), f = fract(p * sc) - .5, o = h22(g) - .5; float r = length(f - o * .7), td = mix(.32, .1, step(1.5, uGl)), tw = 1. - td + td * sin(uTime * (.8 + 1.7 * h21(g + 3.)) * mix(1., .6, step(1.5, uGl)) + 40. * h21(g)); return smoothstep(.13, .02, r) * step(1. - dens, h21(g + 7.)) * tw; }
void main(){ vec2 w = vW.xz; vec3 Vv = cameraPosition - vW; float dc = length(Vv); vec3 V = Vv / dc; float lod = 1. - smoothstep(14., 50., dc), lod2 = 1. - smoothstep(40., 120., dc);
  float e = .12, h0 = hW(w); vec2 gr = vec2(hW(w + vec2(e, 0.)) - h0, hW(w + vec2(0., e)) - h0) / e;
  float dM = distance(w, uMew.xz), rp = 0.; for (int i = 0; i < 4; i++) { float q = dM - uFr[i].x; rp += uFr[i].y * sin(q * 2.2) * exp(-q * q * .12); }
  gr += (w - uMew.xz) / max(dM, .01) * rp * 1.4;
  float wk = 0., wr = 0.; for (int i = 0; i < ${NW}; i++) { vec4 q = uWk[i]; if (q.w <= 0.) continue; vec2 dv = w - q.xy; float r = .3 + .22 * q.z, g2 = q.w * exp(-dot(dv, dv) / (r * r)); wk += g2 * exp(-q.z * .5); wr += g2 * sin(length(dv) * 9. - q.z * 6.) * exp(-q.z * 1.2); }
  gr += vec2(dFdx(wr), dFdy(wr)) * 0. + wr * .6;
  float sg = 0.; for (int i = 0; i < 2; i++) { vec4 q = uSp[i]; if (q.w <= 0.) continue; float ds = distance(w, q.xy) - 2.2 * q.z, e2 = exp(-ds * ds * 1.6) * exp(-q.z * 1.5) * q.w; gr += normalize(w - q.xy + 1e-4) * sin(ds * 8.) * e2 * 2.; sg += exp(-ds * ds * 30.) * exp(-q.z * 1.7) * q.w; }   /* plasket: en ring som går ut fra der den landet */
  vec3 N = normalize(vec3(-gr.x * .16 * lod2, 1., -gr.y * .16 * lod2)), R = reflect(-V, N); R.y = abs(R.y) + .002; R = normalize(R);
  float F = .02 + .98 * pow(1. - max(dot(N, V), 0.), 5.);
  vec3 col = mix(vec3(.002, .005, .006), vec3(.012, .06, .07), uBr) * (1. - F) + skyC(R) * F;
  if (uRf.z > 0.) { vec2 suv = gl_FragCoord.xy / (vec2(512., 384.) * uPs); suv.y = 1. - suv.y; suv += N.xz * vec2(.22, .5) * (.25 + .75 * lod2); vec4 rf = texture2D(tRf, suv); float kf = min(1., F * 1.25 + .1) * uRf.z; col = col * (1. - rf.a * kf) + rf.rgb * kf; }
  vec3 l = life(vec3(w.x, 0., w.y));
  float s1 = spk(w, 7., .5) * lod * smoothstep(1.5, 5., dc) + spk(w, 2.6, .4) * .8 * smoothstep(6., 16., dc), s2 = spk(w + 3.7, 15., .45) * lod + spk(w + 1.3, 31., .4) * (1. - smoothstep(4., 9., dc)), body = fbm(w * .35 + uTime * .02);
  col += (TEAL * min(wk, 2.2) * (.12 + 1.1 * s1 + .7 * s2) * .6 + TEAL * sg * (.5 + 1.5 * s1 + s2)) * mix(1., .22 + .78 * smoothstep(1., 5.5, dc), step(1.5, uGl));   /* runde 3: sporet og plasket dempes tett på linsa (blinkene) */
  col += lifeC(vec3(l.x * .22, l.y * .85, 0.)) * (s1 * .8 + s2 * .5) * (.35 + .65 * body) + mix(TEAL, VIOL, smoothstep(.45, .7, fbm(w * .13 + 5.))) * l.x * (s1 * .55 + s2 * .45) * body * smoothstep(2.5, 8., dc) * max(uGl - 1., 0.);   /* ikke tett på linsa: der blir glitringen blink (målt 4 i sekundet i ett felt) */
  col += mix(PINK, HOT, .5) * l.z * (.22 + 1.2 * s1 + .9 * s2);
  { vec3 Ll = uLamp.xyz - vW; float dl = length(Ll); col += uLampC * uLamp.w * (pow(max(dot(R, Ll / dl), 0.), 80.) * 1.5 + .012 / (1. + dl * dl * .2)) / (1. + dl * .05); }
  { vec3 Lm = normalize(uMew.xyz - vW); col += PINK * uMew.w * pow(max(dot(R, Lm), 0.), 50.) * .9; }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW) * .6), 1.); }`;
  /* Kjempetrærne: stammer som står i vannet, med plankerøtter som brer seg ut nederst (aP: x, z, høyde, radius; aS: frø). Barken er nesten svart. Det som lever i
     dem: kjuker nær vannet som lyser svakt blågrønt, og årer oppover stammen som tennes når livet når dit, med lys som vandrer oppover i dem. */
  const TRV = `attribute vec4 aP; attribute float aS; varying vec3 vW, vN; varying vec2 vQ; varying float vSd;
void main(){ float y = position.y, az = atan(position.x, position.z), hh = y * aP.z;
  float fl = 1. + 1.25 * exp(-hh / 2.2) * (.5 + .5 * sin(az * 5. + aS * 20.)) + .25 * exp(-hh / 9.), tp = mix(1., .6, y) * (1. + .07 * sin(y * 9. + aS * 30.)), r = aP.w * fl * tp;
  vec3 p = vec3(position.x * r + sin(y * 2.3 + aS * 12.) * .7 * y * aP.w, hh, position.z * r + cos(y * 1.9 + aS * 7.) * .7 * y * aP.w);
  vec3 w = vec3(aP.x, -1.5, aP.y) + p; vW = w; vN = normalize(vec3(position.x, 0., position.z)); vQ = vec2(az, hh); vSd = aS; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const TRF = `varying vec3 vW, vN; varying vec2 vQ; varying float vSd;
${CO}
${LIFE}
void main(){ if (uMir > .5 && vW.y < -.02) discard; vec3 Nf = normalize(cross(dFdx(vW), dFdy(vW))), N = normalize(mix(Nf, normalize(vN), .45)), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N;
  float az = vQ.x, y = vQ.y, bark = fbm(vec2(az * 9. + vSd * 5., y * .5)), moss = smoothstep(6., 0., y) * smoothstep(.4, .7, fbm(vec2(az * 6. + vSd, y * .7)));
  vec3 alb = mix(vec3(.05, .052, .055) * (.5 + .9 * bark), vec3(.025, .07, .045), moss * .7);
  vec3 col = alb * (nightL(N) + lampL(vW, N, .25) * 5. + mewL(vW, N) * 3.);
  float vl = abs(fbm(vec2(az * 5. + vSd * 3. + fbm(vec2(y * .22, vSd)) * 1.6, y * .07)) - .5), vl2 = abs(fbm(vec2(az * 11. + vSd * 7. + fbm(vec2(y * .4, vSd + 3.)) * 1.2, y * .11 + 4.)) - .5), vein = smoothstep(.034, 0., vl) * (.4 + .6 * smoothstep(.3, .6, fbm(vec2(az * 2., y * .15 + 7.)))) + smoothstep(.02, 0., vl2) * .55;
  vec3 cv = voro(vec2(az * 6., y * 1.3) + vSd); float fg = smoothstep(.2, .1, cv.x) * step(.62, cv.z) * smoothstep(10., 1., y);
  vec3 l = life(vW); float run = .55 + .45 * sin(y * .9 - uTime * 3. + vSd * 9.);
  col += TEAL * l.x * (fg * .75 + vein * .1) + lifeC(vec3(0., l.y, l.z)) * (vein * run * 2.4 + fg * 1.1) + mix(TEAL, VIOL, step(.8, cv.z)) * l.x * (fg * 1.3 + vein * run * .55) * max(uGl - 1., 0.);
  col += lifeC(l) * pow(1. - max(dot(N, V), 0.), 3.) * .04;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Det som har sin egen plass i scenen (røttene, holmene, kanoen): mørkt og vått, med korn. uC = fargen, uEm = eget lys (lyktas glass), uMs = mose på det som vender opp,
     uLn = en åre langs toppen som lever med skogen (røttene). */
  const VSI = `varying vec3 vW, vN, vO; varying vec2 vUv;
void main(){ vUv = uv; vO = position;
  #ifdef USE_INSTANCING
  mat4 mm = modelMatrix * instanceMatrix;
  #else
  mat4 mm = modelMatrix;
  #endif
  vN = normalize(mat3(mm) * normal); vec4 w = mm * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const OBF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uC; uniform float uEm, uMs, uLn;
${CO}
${LIFE}
void main(){ if (uMir > .5 && vW.y < -.02) discard; vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N; float nz = vn(vW.xz * 2.3 + vW.y * 1.9), n2 = vn(vW.xy * 9. + vW.z * 7.);
  vec3 alb = uC * (.6 + .5 * nz + .25 * n2); alb = mix(alb, vec3(.03, .085, .05), smoothstep(.35, .7, N.y + (nz - .5) * .6) * uMs);
  vec3 col = alb * (nightL(N) + lampL(vW, N, .2) * 3.2 + mewL(vW, N) * 3.);
  col += uLampC * uEm * uLamp.w * (.6 + .4 * n2);
  vec3 l = life(vW); float ln = smoothstep(.1, .0, abs(vUv.y - .25)) * uLn * (.55 + .45 * sin(vUv.x * 30. - uTime * 3.));
  col += TEAL * l.x * ln * (.1 + .35 * max(uGl - 1., 0.)) + lifeC(vec3(0., l.y, l.z)) * (ln * 1.1 + .03 * (1. - uLn)) + lifeC(l) * alb * .5;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Nøkkerosebladene: store, flate blader på vannet (aP: x, z, radius, frø), med et hakk, en oppbrettet kant og årer ut fra midten som tennes med livet. */
  const PDV = `attribute vec4 aP; varying vec3 vW; varying vec2 vL; varying float vSd; uniform float uTime;
void main(){ float c = cos(aP.w * 40.), s = sin(aP.w * 40.); vec2 q = mat2(c, -s, s, c) * position.xz; vL = position.xz; vSd = aP.w;
  vec3 w = vec3(aP.x + q.x * aP.z, .025 + .012 * sin(uTime * .9 + aP.w * 30.) + .05 * smoothstep(.86, 1., length(position.xz)), aP.y + q.y * aP.z); vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const PDF = `varying vec3 vW; varying vec2 vL; varying float vSd;
${CO}
${LIFE}
void main(){ float r = length(vL), th = atan(vL.y, vL.x); if (abs(th) < .13 * smoothstep(.1, .3, r) && r > .12) discard;
  float rim = smoothstep(.86, .97, r), vn1 = smoothstep(.09, 0., abs(fract(th * 9. / 6.2832 + .5) - .5) * r * 4.5) * smoothstep(.04, .2, r), vn2 = smoothstep(.06, 0., abs(fract(th * 27. / 6.2832) - .5) * r * 2.5) * smoothstep(.45, .7, r) * .5;
  vec3 N = vec3(0., 1., 0.), alb = mix(vec3(.02, .06, .04), vec3(.035, .05, .03), vn(vL * 5. + vSd * 9.)) * (1. - .4 * rim);
  vec3 col = alb * (nightL(N) + lampL(vW, N, .1) * 6. + mewL(vW, N) * 3.);
  vec3 l = life(vW); float v = max(vn1, vn2) + rim * .7;
  col += TEAL * l.x * (rim * .42 + vn1 * .14) + lifeC(vec3(0., l.y, l.z)) * v * (1.1 + .3 * sin(r * 14. - uTime * 3.)) + TEAL * l.x * (rim * .55 + vn1 * .35) * max(uGl - 1., 0.);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Bregnene: ett blad per flate (aP: x, y, z, dreining; aQ: lengde, helling, frø, bredde), bøyd i en bue, med småbladene skåret ut i skyggeleggeren. De bøyer seg unna
     Mew når den er nær, legger seg for vinden i hver front, og tippene tennes der den har vært (uWk) og når livet når dem. */
  const FNV = `attribute vec4 aP, aQ; varying vec3 vW; varying vec2 vUv; varying float vSd, vTc; uniform float uTime; uniform vec4 uMew, uFr[4]; uniform vec4 uWk[${NW}];
void main(){ float y = position.y, L = aQ.x, th = aQ.y * (.3 + .7 * y) + .05 * sin(uTime * (1.1 + aQ.z) + aQ.z * 40.) * y, c = cos(aP.w), s = sin(aP.w);
  vec3 b = aP.xyz; vec2 dm = b.xz - uMew.xz; float dd = length(dm), near = exp(-dd * dd / 2.2) * smoothstep(2.4, .3, abs(uMew.y - b.y - .5)), gust = 0.;
  for (int i = 0; i < 4; i++) { float q = (dd - uFr[i].x) / 3.; gust += uFr[i].y * exp(-q * q); }
  vec3 p = vec3(position.x * aQ.w * L * (1. - .92 * pow(y, 1.6)), L * y * cos(th), L * y * sin(th)); p.xz = mat2(c, s, -s, c) * p.xz;
  p.xz += dm / max(dd, .05) * (near * .55 + gust * .3) * y * y * L; p.y -= (near * .3 + gust * .14) * y * y * L;
  float tc = 0.; for (int i = 0; i < ${NW}; i++) { vec4 q = uWk[i]; vec2 dv = b.xz - q.xy; tc += exp(-dot(dv, dv) / 1.6) * exp(-q.z * .45) * step(.001, q.w + q.z); }
  vec3 w = b + p; vW = w; vUv = vec2(position.x, y); vSd = aQ.z; vTc = min(tc, 1.5); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FNF = `varying vec3 vW; varying vec2 vUv; varying float vSd, vTc;
${CO}
${LIFE}
void main(){ float u = abs(vUv.x) * 2., v = vUv.y, lf = fract(v * 15. - u * 1.3), rach = step(u, .09);
  float leaf = step(lf, .62) * step(u, 1. - .9 * pow(abs(lf / .62 - .5) * 2., 2.)) * step(.04, v); if (rach + leaf < .5) discard;
  vec3 N = normalize(cross(dFdx(vW), dFdy(vW))), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N;
  vec3 alb = vec3(.018, .055, .03) * (.7 + .6 * h21(vec2(floor(v * 15. - u * 1.3), vSd)));
  vec3 col = alb * (nightL(N) + lampL(vW, N, .4) * 6. + mewL(vW, N) * 3.5);
  vec3 l = life(vW); float tip = smoothstep(.45, 1., u) * leaf + rach * .5;
  col += TEAL * (vTc * (.25 + .9 * tip) + l.x * tip * .05) + lifeC(vec3(0., l.y, l.z)) * (tip * .9 + .08) + mix(TEAL, VIOL, step(.6, vSd)) * l.x * tip * .6 * max(uGl - 1., 0.);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Lianene (aP: x, z, toppen, lengden; aS: frø): tynne tau ned fra løvtaket, med perler av lys som klatrer når livet når dem. */
  const LNV = `attribute vec4 aP; attribute float aS; varying vec3 vW; varying float vY, vSd; uniform float uTime;
void main(){ float y = position.y, sw = sin(uTime * (.5 + aS * .4) + aS * 30.) * .25 * y * y; vec3 w = vec3(aP.x + position.x * .05 + sw, aP.z - y * aP.w, aP.y + position.z * .05 + sw * .6 + sin(y * 3. + aS * 9.) * .4);
  vW = w; vY = y * aP.w; vSd = aS; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const LNF = `varying vec3 vW; varying float vY, vSd;
${CO}
${LIFE}
void main(){ vec3 l = life(vW); float bead = smoothstep(.3, .08, abs(fract(vY * .55 + vSd * 7. + uTime * .5) - .5)) * step(.3, h21(vec2(floor(vY * .55 + vSd * 7. + uTime * .5), vSd)));
  vec3 col = vec3(.012, .016, .014) + lifeC(vec3(l.x * .08, l.y, l.z)) * bead * 1.2 + VIOL * l.x * bead * .9 * max(uGl - 1., 0.); gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Løvtaket (aP: x, y, z, radius; aS: frø): mørke masser av løv med frynset omriss, og prikker på undersiden som tennes sist, når fronten har klatret helt opp. */
  const CNV = `attribute vec4 aP; attribute float aS; varying vec3 vW, vN; varying float vSd; uniform float uTime; uniform vec4 uMew, uFr[4];
float hs3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
void main(){ vec3 n = normalize(position); float k = 1. + .45 * (hs3(floor(n * 4. + aS * 9.)) - .5) + .25 * (hs3(floor(n * 9. + 3.)) - .5);
  vec3 c0 = aP.xyz; float dd = length(vec2(distance(c0.xz, uMew.xz), c0.y * .8)), gust = 0.; for (int i = 0; i < 4; i++) { float q = (dd - uFr[i].x) / 5.; gust += uFr[i].y * exp(-q * q); }
  vec3 w = c0 + position * aP.w * k * vec3(1., .5, 1.) + vec3(sin(uTime * .6 + aS * 20.), 0., cos(uTime * .5 + aS * 11.)) * (.12 + .5 * gust) * (n.y + 1.2);
  vW = w; vN = n; vSd = aS; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const CNF = `varying vec3 vW, vN; varying float vSd;
${CO}
${LIFE}
void main(){ vec3 N = normalize(vN); float nz = vn3(vW * .9 + vSd * 5.);
  vec3 col = vec3(.008, .016, .012) * (.5 + .9 * nz) * (.6 + .4 * N.y) * (1. + uAmb);
  vec3 l = life(vW); float under = smoothstep(.3, -.5, N.y); vec3 g = floor(vW * 1.6); float dot1 = step(.9, fract(sin(dot(g, vec3(12.9898, 78.233, 37.719))) * 43758.5453)) * smoothstep(.5, .15, length(fract(vW * 1.6) - .5));
  col += lifeC(vec3(0., l.y, l.z)) * (dot1 * (.5 + .5 * under) * 1.6 + .04) + mix(TEAL, VIOL, .5 + .5 * sin(vSd * 40.)) * l.x * dot1 * 1.0 * max(uGl - 1., 0.);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Øynene i mørket (aP: x, y, z, størrelse; aQ: rekkefølge 0–1, frø, pupill, avstand mellom øynene): et par per flate, vendt mot kameraet. De åpnes etter tur når
     uEye.x stiger forbi rekkefølgen deres, blunker hver for seg, og blunker alle sammen når uEye.y går mot 1. uEye.z = hvor vidt åpne (1 vanlig, 1,35 i utslaget). */
  const EYV = `attribute vec4 aP, aQ; varying vec2 vQ; varying vec3 vE; varying float vF; uniform vec4 uEye; uniform float uTime;
void main(){ vec3 rt = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float op = clamp((uEye.x - aQ.x) * 7., 0., 1.), bl = step(.985, fract(sin(floor(uTime * 1.3 + aQ.y * 50.) * 91.7 + aQ.y * 13.) * 43758.5453));
  op *= (1. - uEye.y) * (1. - bl) * uEye.z; vQ = position.xy * 2.; vE = vec3(op, aQ.z, aQ.w); vF = aQ.y;
  vec3 w = aP.xyz + (rt * position.x * 2.6 + up * position.y * 1.3) * aP.w; vec4 mv = viewMatrix * vec4(w, 1.); mv.z += .6; gl_Position = projectionMatrix * mv; }`;
  const EYF = `varying vec2 vQ; varying vec3 vE; varying float vF; uniform vec3 uEyeC;
void main(){ float op = vE.x; if (op < .02) discard; vec3 c = vec3(0.);
  for (int i = 0; i < 2; i++) { float sx = i == 0 ? -1. : 1.; vec2 e = vec2((vQ.x * 1.3 - sx * vE.z) * 1.9, vQ.y); e = vec2(e.x + e.y * .22 * sx, e.y - e.x * .2 * sx);
    float sh = 1. - e.x * e.x - pow(abs(e.y) / max(.72 * op * (1. - .3 * e.x * e.x), .02), 2.); if (sh <= 0.) { c += uEyeC * exp(-dot(e, e) * 2.2) * .07 * op; continue; }
    float pu = vE.y > .5 ? smoothstep(.1, .22, abs(e.x)) : smoothstep(.2, .34, length(e)); c += (uEyeC * (.45 + .4 * smoothstep(0., .3, sh)) + vec3(.5) * smoothstep(.5, 1., sh) * .5) * (.25 + .75 * pu); }
  gl_FragColor = vec4(c, 0.); }`;
  /* Fiskene: små lysende kropper i vannflaten (aS: frø, bane, størrelse, fase). De kretser i stim under Mew (uSc: midten x, z, fasen, hvor samlet), og når uSc2.x går mot 1,
     stanser de og peker alle mot den. */
  const FSV = `attribute vec4 aS; varying vec2 vQ; varying float vK; uniform vec4 uSc, uSc2; uniform float uTime;
void main(){ float an = aS.x * 6.2832 + uSc.z * (.6 + .8 * aS.y) * (aS.w > .5 ? 1. : -1.), r = (.35 + 2.3 * aS.y) * uSc.w + .3 * sin(uTime * .7 + aS.x * 30.);
  vec2 c0 = uSc.xy + vec2(cos(an), sin(an)) * r, tg = vec2(-sin(an), cos(an)) * (aS.w > .5 ? 1. : -1.), tw = normalize(uSc2.yz - c0 + 1e-4); tg = normalize(mix(tg, tw, uSc2.x));
  float wg = sin(uTime * 9. + aS.x * 50. - position.x * 3.) * .12 * (.5 - position.x) * (1. - uSc2.x * .7); vec2 nr = vec2(-tg.y, tg.x);
  vec2 q = c0 + tg * position.x * .34 * aS.z + nr * (position.z * .34 * aS.z + wg * aS.z); vQ = position.xz * 2.; vK = uSc2.w;
  gl_Position = projectionMatrix * viewMatrix * vec4(q.x, .012, q.y, 1.); }`;
  const FSF = `varying vec2 vQ; varying float vK; uniform vec3 uScC;
void main(){ float b = 1. - (vQ.x * vQ.x + vQ.y * vQ.y * 9.) ; float t = (1. - smoothstep(.0, .5, abs(vQ.y) * 2.4 - (-.9 - vQ.x) * 1.6)) * step(vQ.x, -.55); float a = max(smoothstep(0., .5, b), t * .6); if (a < .02) discard; gl_FragColor = vec4(uScC * a * vK, 0.); }`;
  /* Nøkkerosene (runde 2, i stedet for øynene i mørket; aP: x, z, størrelse, frø): en blomst på hvert blad og noen for seg selv. De åpner seg når livet når dem (uLife),
     lukker seg i stillheten og slår ut i utslaget. Lys oppå, sett fra siden: en vifte av kronblader og et lyst hjerte. */
  const LLV = `attribute vec4 aP; varying vec2 vQ; varying float vO2; uniform vec4 uMew, uLife; uniform vec2 uTeal; uniform float uTime, uGl;
void main(){ vec3 rt = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); float d = distance(aP.xy, uMew.xz), op = max((1. - smoothstep(uLife.x - 3., uLife.x, d)) * min(1., uLife.z * 2.5), .22 * uTeal.x * step(1.5, uGl)), sz = aP.z * (.35 + .65 * op);
  vQ = vec2(position.x * 2., position.y); vO2 = op; vec3 w = vec3(aP.x, .06 + .012 * sin(uTime * .9 + aP.w * 30.), aP.y) + rt * position.x * sz * 1.6 + vec3(0., 1., 0.) * position.y * sz;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const LLF = `varying vec2 vQ; varying float vO2;
void main(){ if (vO2 < .02) discard; float r = length(vQ), th = atan(vQ.x, vQ.y), sp = .35 + .75 * vO2, pet = smoothstep(.1, 0., abs(fract(th / (.5 * sp) + .5) - .5) * r * sp) * step(abs(th), 1.25 * sp + .1) * smoothstep(1., .7, r) * smoothstep(0., .2, r);
  float core = exp(-r * r * 9.); float ro = smoothstep(.25, .6, vO2); vec3 c = mix(mix(vec3(.5, .3, 1.), vec3(1., .35, .62), ro), vec3(1., .86, .92), core * ro) * (pet * .8 + core * .9) * max(vO2, .55 * step(.1, vO2)); gl_FragColor = vec4(c, 0.); }`;
  /* Fuglene som letter (aP: x, y, z, forsinkelse; aV: fart x, y, z, frø): mørke vinger som slår, sett mot det som lyser bak dem. uBd.x = sekunder siden de lettet. */
  const BDV = `attribute vec4 aP, aV; varying float vA; uniform vec4 uBd;
void main(){ float a = uBd.x - aP.w, on = step(0., a) * step(a, 7.); vec3 rt = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 c0 = aP.xyz + aV.xyz * a * (1. + .25 * a) + vec3(sin(a * 1.7 + aV.w * 20.), 0., cos(a * 1.3 + aV.w * 9.)) * .8;
  float fl = sin(a * (11. + 5. * aV.w) + aV.w * 40.), sz = .55 + .5 * aV.w; vec3 w = c0 + (rt * position.x * (1. - .25 * abs(fl)) + up * (position.y + abs(position.x) * fl * .8)) * sz;
  vA = on; gl_Position = on > .5 ? projectionMatrix * viewMatrix * vec4(w, 1.) : vec4(2., 2., 2., 1.); }`;
  const BDF = `varying float vA; void main(){ if (vA < .5) discard; gl_FragColor = vec4(.006, .005, .008, 1.); }`;
  /* Lyktas flamme (lys oppå): en liten dråpe som blafrer. uFl = (høyde, bredde, styrke, uro). */
  const FLV = `varying vec2 vQ; uniform vec4 uFl; void main(){ vQ = position.xy; vec3 rt = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); vec3 w = (modelMatrix * vec4(0., 0., 0., 1.)).xyz + rt * position.x * uFl.y + vec3(0., 1., 0.) * position.y * uFl.x; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FLF = `varying vec2 vQ; uniform vec4 uFl;
${CO}
void main(){ float y = vQ.y, x = vQ.x * 2. + (vn(vec2(y * 3. - uTime * 6., 1.)) - .5) * .5 * y * uFl.w, wd = (1. - y) * (.55 + .45 * y) * 1.6 * smoothstep(0., .12, y), sh = 1. - smoothstep(wd * .4, wd, abs(x));
  sh *= 1. - smoothstep(.7, 1., y); vec3 c = mix(vec3(1., .42, .1), vec3(1., .86, .5), sh * (1. - y)); gl_FragColor = vec4(c * sh * uFl.z, 0.); }`;
  /* Mew som glass (i omgivelsenes lag, mykt): når den er usynlig, ser vi bare kanten av kroppen fange lyset rundt (morilden nedenfra, lykta), tynt og med et skjær av farger. */
  const GHV = `#include <common>
#include <skinning_pars_vertex>
varying vec3 vW, vN;
void main(){
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 w = modelMatrix * vec4(transformed, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * objectNormal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const GHF = `varying vec3 vW, vN; uniform vec4 uGh;
${CO}
${LIFE}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float fr = 1. - abs(dot(N, V)), rim = smoothstep(.55, .95, fr), up = .5 - .5 * N.y;
  vec3 c = mix(TEAL, vec3(.55, .5, 1.), smoothstep(.7, 1., fr)) * (uGh.y * (.35 + .65 * up)) + lampL(vW, N, .0) * 2.5 + vec3(.3, .42, .5) * uGh.z;
  gl_FragColor = vec4(c * rim * uGh.x, 0.); }`;

  /* ---------- STEDET ---------- */
  const LANT = [-1.52, 1.0, 9.36];                 /* lyktas flamme */
  const CAN = { p: [-1.1, 0, 11.6], a: -0.17 };    /* kanoen: midten og kursen (baugen mot −z, litt mot venstre) */
  const ISL = [[-5.6, 5.0, 1.7], [6.6, -1.8, 2.3], [-8.2, -7.5, 2.7]];   /* holmene: x, z, radius */
  const HERO = [15.5, -13.5, 50, 2.7, 0.37], GIANT = [10.6, 15.5, -21.5];   /* treet kranbildet følger, og de store øynene i mørket bak det */
  const TREES = (() => { const L = [HERO, [-14.5, 9.5, 44, 2.2, 0.11], [15.5, 8.0, 46, 2.0, 0.63], [-17, -10, 48, 2.5, 0.83], [24, -22, 46, 2.4, 0.21], [-9, -30, 44, 2.1, 0.47], [21, -37, 47, 2.3, 0.71], [-24, 0, 45, 2.4, 0.93]];
    for (let i = 0; L.length < 44 && i < 600; i++) { const a = rnd(i, 1) * TAU, r = 25 + 30 * Math.pow(rnd(i, 2), 0.8), x = cos(a) * r, z = sin(a) * r - 5;
      if (z < -16 && x > -7 && x < 11) continue; if (z > 2 && abs(x + 1) < 17) continue; if (Math.hypot(x - 1.3, z - 4) < 21) continue; if (z < 4 && abs(x - (1.3 + (4 - z) * 0.34)) < 4 + 0.2 * (4 - z)) continue;   /* ingenting rett bak Mew sett fra kampens kamera (en kile som blir bredere bakover) */ if (L.some(q => Math.hypot(q[0] - x, q[1] - z) < 6.5)) continue;
      L.push([x, z, 36 + 14 * rnd(i, 3), 1.1 + 1.4 * rnd(i, 4), rnd(i, 5)]); } return L; })();
  const PADS = (() => { const L = [[2.6, 6.8, 0.95, 0.2], [3.9, 5.2, 0.7, 0.5], [-3.4, 2.5, 1.05, 0.8], [5.2, 1.5, 0.8, 0.35], [-2.2, -4.5, 1.1, 0.6], [1.5, 8.6, 0.6, 0.9]];
    for (let i = 0; L.length < 26 && i < 300; i++) { const a = rnd(i, 11) * TAU, r = 4 + 17 * rnd(i, 12), x = cos(a) * r, z = sin(a) * r - 2; if (Math.hypot(x - 0.6, z) < 3.2 || (abs(x + 1.1) < 1.6 && z > 8.5)) continue;
      if (L.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + 1.3)) continue; L.push([x, z, 0.55 + 0.6 * rnd(i, 13), rnd(i, 14)]); } return L; })();
  const inst = (T, g0, n, attrs) => { const g = new T.InstancedBufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); if (g0.index) g.setIndex(g0.index);
    for (const k in attrs) g.setAttribute(k, new T.InstancedBufferAttribute(attrs[k][0], attrs[k][1])); g.instanceCount = n; return g; };
  const pack = (L, n) => { const A = new Float32Array(L.length * n); L.forEach((q, i) => { for (let j = 0; j < n; j++) A[i * n + j] = q[j]; }); return A; };

  const place = (T, S) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z);
    const LU = S.LU = { uMew: K.uv(V4(HOME[0], HOME[1], HOME[2], 0)), uLife: K.uv(V4(0, 4, 0, 0)), uLamp: K.uv(V4(LANT[0], LANT[1], LANT[2], 1)), uLampC: K.uv(V3(1, 0.6, 0.26)), uFr: K.uv([0, 1, 2, 3].map(() => V4(0, 0, 1, 0))), uTeal: K.uv(new T.Vector2(1, 400)), uAmb: K.uv(1), uMir: K.uv(0), uBr: K.uv(1), uGl: K.uv(1),
      uWk: K.uv(Array.from({ length: NW }, () => V4(0, 0, 0, 0))) };
    const sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, LU), o), addM = (g, m, par) => { const q = new T.Mesh(g, m); q.frustumCulled = false; (par || S.scene).add(q); return q; };
    S.sky = addM(new T.SphereGeometry(300, 32, 20), sh(VSD, SKYF, {}, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.renderOrder = -10;
    S.rf = K.rt(384, 288); S.rcam = new T.PerspectiveCamera(40, 512 / 384, 0.5, 900); S.WU = { tRf: K.uv(S.rf.texture), uRf: K.uv(V3(512, 384, 0)), uSp: K.uv([V4(0, 0, 0, 0), V4(0, 0, 0, 0)]) }; S.wat = addM(new T.PlaneGeometry(900, 900).rotateX(-PI / 2), sh(VSD, WATF, S.WU));
    /* trærne */
    { const n = TREES.length; S.trees = addM(inst(T, new T.CylinderGeometry(1, 1, 1, 14, 12, true).translate(0, 0.5, 0), n, { aP: [pack(TREES, 4), 4], aS: [new Float32Array(TREES.map(q => q[4])), 1] }), sh(TRV, TRF, {}, { side: T.DoubleSide })); }
    /* røttene: buer fra stammene ut i vannet, og langs holmene */
    const ob = (c, o) => sh(VSI, OBF, { uC: K.uv(K.u3(c)), uEm: K.uv((o && o.em) || 0), uMs: K.uv((o && o.ms) || 0), uLn: K.uv((o && o.ln) || 0) }, { side: T.DoubleSide });
    { const L = [], d = new T.Object3D(); TREES.forEach((q, ti) => { const dl = Math.hypot(q[0] - HOME[0], q[1] - HOME[2]), n = dl < 46 ? 10 : 4; for (let k = 0; k < n; k++) { const a = Math.atan2(HOME[2] - q[1], HOME[0] - q[0]) + (rnd(ti * 11 + k, 21) - 0.5) * 3.6, R = 0.55 + 1.25 * rnd(ti * 11 + k, 22), h = 0.4 + 1.2 * rnd(ti * 11 + k, 23);
          L.push([q[0] + cos(a) * (q[3] * 1.7 + R * 0.8), q[1] + sin(a) * (q[3] * 1.7 + R * 0.8), a, R, h, 0.05]); } });
      ISL.forEach((q, ii) => { for (let k = 0; k < 5; k++) { const a = rnd(ii * 7 + k, 31) * TAU; L.push([q[0] + cos(a) * q[2] * 0.9, q[1] + sin(a) * q[2] * 0.9, a + PI / 2, 0.5 + 0.5 * rnd(ii * 7 + k, 32), 0.3 + 0.5 * rnd(ii * 7 + k, 33), 0.04]); } });
      const m = new T.InstancedMesh(new T.TorusGeometry(1, 1, 5, 14, PI), ob('#141310', { ms: 0.6, ln: 1 }), L.length); m.frustumCulled = false;
      L.forEach((q, i) => { d.position.set(q[0], -0.05, q[1]); d.rotation.set(0, -q[2], 0); d.scale.set(q[3], q[4], 1); d.updateMatrix(); const e = d.matrix.elements, tb = q[5] / q[3]; m.setMatrixAt(i, d.matrix); });
      /* torusens rør er 1 tykt i geometrien: den krympes i hjørnene her, så buen er R bred, h høy og røret noen centimeter */
      { const g = m.geometry, p = g.attributes.position, nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rr = Math.hypot(x, y) || 1, cx = x / rr, cy = y / rr; p.setXYZ(i, cx + (x - cx) * 0.06, cy + (y - cy) * 0.06, z * 0.06); } p.needsUpdate = true; g.computeVertexNormals(); }
      S.scene.add(m); S.roots = m; }
    /* holmene */
    ISL.forEach((q, i) => { const m = K.boulder(q[2], 40 + i, { d: 2, j: 0.14, sy: 0.22, flat: 1, mat: ob('#0e120e', { ms: 1 }) }); m.position.set(q[0], 0.02, q[1]); m.frustumCulled = false; S.scene.add(m); });
    /* nøkkerosebladene */
    S.pads = addM(inst(T, new T.CircleGeometry(1, 22).rotateX(-PI / 2), PADS.length, { aP: [pack(PADS, 4), 4] }), sh(PDV, PDF, {}, { side: T.DoubleSide }));
    /* bregnene: på holmene og ved røttene til de nærmeste trærne */
    { const L = [], Q = []; ISL.forEach((q, ii) => { const n = 9 + ii * 3; for (let k = 0; k < n; k++) { const a = k / n * TAU + rnd(ii * 20 + k, 41), r = q[2] * (0.15 + 0.6 * rnd(ii * 20 + k, 42)); L.push([q[0] + cos(a) * r, 0.2, q[1] + sin(a) * r, a + PI / 2 + (rnd(ii * 20 + k, 43) - 0.5)]); Q.push([0.8 + 0.9 * rnd(ii * 20 + k, 44), 0.7 + 0.7 * rnd(ii * 20 + k, 45), rnd(ii * 20 + k, 46), 0.34]); } });
      TREES.forEach((q, ti) => { if (Math.hypot(q[0], q[1]) > 40) return; for (let k = 0; k < 5; k++) { const a = Math.atan2(-q[1], -q[0]) + (rnd(ti * 5 + k, 51) - 0.5) * 2.6, r = q[3] * (2.0 + 1.2 * rnd(ti * 5 + k, 52)); L.push([q[0] + cos(a) * r, 0.25 + 0.9 * rnd(ti * 5 + k, 53), q[1] + sin(a) * r, PI / 2 - a + (rnd(ti * 5 + k, 54) - 0.5)]); Q.push([1.1 + 1.3 * rnd(ti * 5 + k, 55), 0.8 + 0.6 * rnd(ti * 5 + k, 56), rnd(ti * 5 + k, 57), 0.32]); } });
      S.ferns = addM(inst(T, new T.PlaneGeometry(1, 1, 2, 10).translate(0, 0.5, 0), L.length, { aP: [pack(L, 4), 4], aQ: [pack(Q, 4), 4] }), sh(FNV, FNF, {}, { side: T.DoubleSide })); }
    /* lianene */
    { const L = []; for (let i = 0; L.length < 110 && i < 700; i++) { const a = rnd(i, 61) * TAU, r = 14 + 30 * rnd(i, 62), x = HOME[0] + cos(a) * r, z = HOME[2] + sin(a) * r - 6; if (z > 7 && abs(x) < 10) continue; if (abs(x - HOME[0]) < 5 && z < HOME[2] && r < 34) continue; const top = 24 + 14 * rnd(i, 63); L.push([x, z, top, top - 1.5 - 9 * rnd(i, 64), rnd(i, 65)]); }
      S.lian = addM(inst(T, new T.CylinderGeometry(1, 1, 1, 4, 10, true).translate(0, 0.5, 0), L.length, { aP: [pack(L, 4), 4], aS: [new Float32Array(L.map(q => q[4])), 1] }), sh(LNV, LNF, {}, { side: T.DoubleSide })); }
    /* løvtaket */
    { const L = []; TREES.forEach((q, ti) => { for (let k = 0; k < 4; k++) { const a = rnd(ti * 4 + k, 71) * TAU, r = (k ? 5 + 6 * rnd(ti * 4 + k, 72) : 0); L.push([q[0] + cos(a) * r, q[2] - 6 - 7 * rnd(ti * 4 + k, 73) + (k ? 0 : 3), q[1] + sin(a) * r, 6 + 6 * rnd(ti * 4 + k, 74), rnd(ti * 4 + k, 75)]); } });
      for (let i = 0; i < 26; i++) { const a = rnd(i, 81) * TAU, r = 15 + 12 * rnd(i, 82); L.push([cos(a) * r, 27 + 10 * rnd(i, 83), sin(a) * r - 4, 5 + 5 * rnd(i, 84), rnd(i, 85)]); }
      S.canopy = addM(inst(T, new T.IcosahedronGeometry(1, 2), L.length, { aP: [pack(L, 4), 4], aS: [new Float32Array(L.map(q => q[4])), 1] }), sh(CNV, CNF, {})); }
    /* øynene: mellom røttene nær vannet, i mørket mellom stammene, oppe i trærne, og det ene store paret */
    { const L = [], Qq = [], put = (x, y, z, sz, ord, sd) => { L.push([x, y, z, sz]); Qq.push([ord, sd, sd > 0.6 ? 1 : 0, 0.42 + 0.14 * rnd(L.length, 97)]); };
      TREES.forEach((q, ti) => { const dl = Math.hypot(q[0] - HOME[0], q[1]); if (dl > 52) return; const n = dl < 34 ? 5 : 3; for (let k = 0; k < n; k++) { const a = Math.atan2(-q[1], HOME[0] - q[0]) + (rnd(ti * 6 + k, 91) - 0.5) * 2.2, r = q[3] * (1.6 + 2.2 * rnd(ti * 6 + k, 92)), y = k < 2 ? 0.35 + 1.1 * rnd(ti * 6 + k, 93) : 2 + 16 * Math.pow(rnd(ti * 6 + k, 93), 1.5), x = q[0] + cos(a) * r, z = q[1] + sin(a) * r;
          if (z < 4 && abs(x - (1.3 + (4 - z) * 0.34)) < 4 + 0.2 * (4 - z)) continue; put(x, y, z, (k < 2 ? 0.2 : 0.26 + 0.4 * rnd(ti * 6 + k, 94)) * (1 + dl / 45), c01(0.12 + 0.62 * (Math.hypot(dl, y * 0.8) - 20) / 40 + 0.14 * rnd(ti * 6 + k, 95)), rnd(ti * 6 + k, 96)); } });
      [[12.6, 0.55, -10.4, 0.2, 0.13, 0.2], [11.5, 1.2, -9.6, 0.17, 0.16, 0.7], [13.6, 1.7, -9.9, 0.24, 0.18, 0.4], [12.1, 0.4, -8.6, 0.15, 0.19, 0.9], [14.3, 0.8, -8.9, 0.2, 0.15, 0.1], [12.9, 4.6, -11.2, 0.36, 0.26, 0.5], [11.6, 7.8, -12.6, 0.44, 0.3, 0.8], [14.9, 10.5, -10.6, 0.5, 0.34, 0.3],
        [-6.5, 2.2, -21, 0.5, 0.55, 0.2], [-3.2, 5.6, -24, 0.6, 0.72, 0.7], [-9.5, 1.0, -17, 0.34, 0.5, 0.5], [-1.2, 0.9, -19, 0.3, 0.62, 0.3], [10.5, 3.4, -16, 0.5, 0.58, 0.9], [13.2, 1.2, -9.2, 0.3, 0.52, 0.4], [-12, 4.5, -12, 0.5, 0.66, 0.1], [1.5, 7.5, -30, 0.7, 0.8, 0.6], [16.5, 5.5, -22, 0.6, 0.86, 0.2], [-4.8, 0.7, -12.5, 0.24, 0.93, 0.8]].forEach(q => put(q[0], q[1], q[2], q[3], q[4], q[5]));
      put(GIANT[0], GIANT[1], GIANT[2], 1.9, 0.46, 0.3); S.eyeN = L.length;
      S.EU = { uEye: K.uv(V4(0, 0, 1, 0)), uEyeC: K.uv(V3(0.3, 0.68, 1)) }; S.eyes = addM(inst(T, new T.PlaneGeometry(1, 1), L.length, { aP: [pack(L, 4), 4], aQ: [pack(Qq, 4), 4] }), K.shader(EYV, EYF, S.EU, Object.assign(K.blend.add(), { side: T.DoubleSide, depthTest: true }))); S.eyes.renderOrder = 8; }
    /* fiskene */
    { const n = 46, A = new Float32Array(n * 4); for (let i = 0; i < n; i++) A.set([rnd(i, 101), rnd(i, 102), 0.6 + 0.8 * rnd(i, 103), rnd(i, 104)], i * 4);
      S.FS = { uSc: K.uv(V4(0, 0, 0, 1)), uSc2: K.uv(V4(0, 0, 0, 1)), uScC: K.uv(V3(0.07, 0.72, 0.62)) }; S.fish = addM(inst(T, new T.PlaneGeometry(1, 1).rotateX(-PI / 2), n, { aS: [A, 4] }), K.shader(FSV, FSF, S.FS, Object.assign(K.blend.add(), { side: T.DoubleSide, depthTest: true }))); S.fish.renderOrder = 4; }
    /* nøkkerosene og dråpene (runde 2) */
    { const L = PADS.map(q => [q[0] + 0.2 * q[2], q[1] - 0.15 * q[2], 0.42 * q[2] + 0.12, q[3]]); for (let i = 0; L.length < 64 && i < 500; i++) { const a = rnd(i, 121) * TAU, r = 5 + 21 * rnd(i, 122), x = HOME[0] + cos(a) * r, z = HOME[2] + sin(a) * r - 5; if (abs(x - CAN.p[0]) < 1.4 && z > 8.6 && z < 14.5) continue; L.push([x, z, 0.2 + 0.24 * rnd(i, 123), rnd(i, 124)]); }
      S.lil = addM(inst(T, new T.PlaneGeometry(1, 1).translate(0, 0.5, 0), L.length, { aP: [pack(L, 4), 4] }), K.shader(LLV, LLF, { uMew: LU.uMew, uLife: LU.uLife, uTeal: LU.uTeal, uGl: LU.uGl }, Object.assign(K.blend.add(), { side: T.DoubleSide, depthTest: true }))); S.lil.renderOrder = 5; }
    S.drops = K.pts(40, i => { const a = rnd(i, 131) * TAU, r = 0.1 + 0.25 * rnd(i, 132), v = 0.5 + 1.3 * rnd(i, 133); return { p: [cos(a) * r, 0.02, sin(a) * r], v: [cos(a) * v, 1.6 + 2.2 * rnd(i, 134), sin(a) * v], l: 0.55 + 0.4 * rnd(i, 135), z: 0.6 + 0.8 * rnd(i, 136) }; }, { add: 1, g: 9.8, c: ['#bffff2', '#3fe0c8', '#0f8f80'], px: 26, fade: 0.5, floor: -0.02 }); S.drops.frustumCulled = false; S.scene.add(S.drops);
    /* fuglene: letter fra løvtaket over treet kranbildet følger, og fra hele skogen i utslaget */
    { const n = 70, P = new Float32Array(n * 4), Vv = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const hero = i < 40, a = rnd(i, 111) * TAU, r = hero ? 7 * rnd(i, 112) : 18 + 22 * rnd(i, 112), cx = hero ? HERO[0] - 2 : 0, cz = hero ? HERO[1] : -6;
        P.set([cx + cos(a) * r, (hero ? 30 : 26) + 8 * rnd(i, 113), cz + sin(a) * r, (hero ? 0 : 0.2) + 0.9 * rnd(i, 114)], i * 4); Vv.set([(rnd(i, 115) - 0.5) * 5 - (hero ? 2.5 : 0), 2.2 + 2.5 * rnd(i, 116), (rnd(i, 117) - 0.5) * 5, rnd(i, 118)], i * 4); }
      const g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 0, 0.16, 0, 0, -0.14, 0, 1, 0, 0, 0, -0.14, 0, 0, 0.16, 0]), 3));
      S.BD = { uBd: K.uv(V4(-99, 0, 0, 0)) }; S.birds = addM(inst(T, g0, n, { aP: [P, 4], aV: [Vv, 4] }), K.shader(BDV, BDF, S.BD, { side: T.DoubleSide })); }
    /* kanoen: en uthulet stamme med to tofter, en åre, og lykta på en krok i baugen */
    { const G = S.canoe = new T.Group(); G.position.set(CAN.p[0], 0, CAN.p[2]); G.rotation.y = -CAN.a; S.scene.add(G); const wood = ob('#2a1d14'), dark = ob('#120d0a'), N = 22, M = 9, P = [], I = [], Lh = 2.3;
      for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, wd = 0.44 * Math.pow(1 - Math.pow(abs(u), 2.4), 0.55), dp = 0.36 * Math.pow(1 - Math.pow(abs(u), 3.2), 0.5), yg = 0.3 + 0.2 * Math.pow(abs(u), 3);
        for (let j = 0; j <= M; j++) { const a = j / M * PI; P.push(cos(a) * wd, yg - sin(a) * dp, u * Lh); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
      const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); hg.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); hg.setIndex(I); hg.computeVertexNormals(); addM(hg, wood, G);
      for (const z of [-0.75, 0.85]) { const m = addM(new T.BoxGeometry(0.8, 0.035, 0.16), wood, G); m.position.set(0, 0.25, z); }
      { const m = addM(new T.CylinderGeometry(0.018, 0.018, 1.7, 6), wood, G); m.position.set(0.12, 0.3, 0.15); m.rotation.set(PI / 2 - 0.08, 0, 0.3); const b = addM(new T.BoxGeometry(0.17, 0.02, 0.5), wood, G); b.position.set(0.37, 0.24, -0.86); b.rotation.set(-0.08, -0.3, 0); }
      /* kroken og lykta (lyktas plass i kanoens ramme regnes fra LANT) */
      const lp = (() => { const dx = LANT[0] - CAN.p[0], dz = LANT[2] - CAN.p[2], c = cos(CAN.a), s = sin(CAN.a); return [dx * c + dz * s, LANT[1], -dx * s + dz * c]; })();
      { const m = addM(new T.CylinderGeometry(0.014, 0.02, 0.95, 5), dark, G); m.position.set(lp[0], 0.78, lp[2] + 0.2); m.rotation.x = -0.22; const k = addM(new T.TorusGeometry(0.1, 0.012, 4, 8, PI), dark, G); k.position.set(lp[0], 1.24, lp[2]); k.rotation.y = PI / 2; }
      const LG = S.lant = new T.Group(); LG.position.set(lp[0], lp[1] + 0.16, lp[2]); G.add(LG); S.lp = lp;
      addM(new T.CylinderGeometry(0.075, 0.085, 0.03, 8), dark, LG).position.y = -0.24; addM(new T.ConeGeometry(0.1, 0.08, 8), dark, LG).position.y = -0.0;
      S.glass = ob('#3a2a16', { em: 0.55 }); addM(new T.CylinderGeometry(0.062, 0.07, 0.19, 8, 1, true), S.glass, LG).position.y = -0.135;
      S.FL = { uFl: K.uv(V4(0.11, 0.07, 1, 1)) }; S.flame = addM(new T.PlaneGeometry(1, 1, 1, 6).translate(0, 0.5, 0), K.shader(FLV, FLF, S.FL, Object.assign(K.blend.add(), { side: T.DoubleSide, depthTest: true })), LG); S.flame.position.y = -0.2; S.flame.renderOrder = 6; }
  };

  const ENV = { rim: '#3fd0c0', glow: '#2fd8c8', fog: '#02060a', glowH: 2.2, y: 0, ink: '#0a0410' };
  const mkFig = (K, T, S) => { const gl = K.model('mew'); if (!gl) throw new Error('mew.glb mangler i pakken');
    const f = K.figure(gl, {}); S.scene.add(f.root); S.figs.push(f); S.f = f; S.FU = figPatch(T, f); S.G = mkRig(T, f);
    /* glasskroppen: den samme flaten en gang til, i omgivelsenes lag */
    S.GH = { uGh: K.uv(new T.Vector4(0, 1, 0.15, 0)) }; const gm = K.shader(GHV, GHF, Object.assign(S.GH, S.LU), Object.assign(K.blend.add(), { side: T.DoubleSide, depthTest: true })), L = [];
    f.root.traverse(q => { if (q.isSkinnedMesh && q.userData.mn === 'Body1') L.push(q); });
    for (const q of L) { const g = new T.SkinnedMesh(q.geometry, gm); g.bindMode = q.bindMode; g.bind(q.skeleton, q.bindMatrix); g.frustumCulled = false; g.layers.set(0); g.renderOrder = 7; q.add(g); S.ghost = g; } };

  /* ---------- BANEN: der Mew er, som en ren funksjon av tiden ----------
     En jevn kurve gjennom nøkler [tid, x, y, z] (kubisk, med farten i hver nøkkel fra naboene), så banen er rund og farten aldri hopper. */
  const spl = Kk => { const n = Kk.length, D = Kk[0].length - 1; return t => { if (t <= Kk[0][0]) return Kk[0].slice(1); if (t >= Kk[n - 1][0]) return Kk[n - 1].slice(1); let i = 0; while (t > Kk[i + 1][0]) i++;
      const a = Kk[i], b = Kk[i + 1], p0 = Kk[max(0, i - 1)], p3 = Kk[min(n - 1, i + 2)], h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u, o = [];
      for (let d = 1; d <= D; d++) { const m0 = (b[d] - p0[d]) / (b[0] - p0[0]), m1 = (p3[d] - a[d]) / (p3[0] - a[0]); o.push((2 * u3 - 3 * u2 + 1) * a[d] + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * b[d] + (u3 - u2) * h * m1); } return o; }; };
  const bump = x => x <= 0 || x >= 1 ? 0 : 4 * x * (1 - x);
  const PLAY0 = Q.BELL - 0.7, PLAY1 = Q.DIP, PC = [0.9, 2.3];   /* leken: en spiral som snevrer seg inn, med to hopp på melodiens topper */
  const SPL = [s2t(2.61) + 0.48, s2t(5.33) + 0.48];   /* der den lander etter hoppene: plasket */
  const HOPS = [s2t(2.61), s2t(5.33)], RISE = [1.0, 1.25, 2.6], ATL = [LANT[0] + 0.82, LANT[1] + 0.06, LANT[2] - 0.38];   /* der den stiger opp av vannet · der den svever ved lykta */
  const playP = t => { const a = t - PLAY0, an = 2.5 + 2.25 * a - 0.105 * a * a, r = max(0.85, 3.1 - 0.31 * a); let y = 0.3; for (const h of HOPS) y += 0.8 * bump((t - h + 0.42) / 0.9); return [PC[0] + cos(an) * r, y, PC[1] + sin(an) * r]; };
  const PATH = (() => { const L = [[-2, 3, 0.32, -56], [1.2, 3, 0.32, -50], [3.4, 2.2, 0.3, -18], [4.7, 1.1, 0.3, 0.5], [5.4, 0.3, 0.36, 6.6], [5.85, -0.55, 0.7, 8.35], [6.2, -1.25, 1.02, 8.72], [6.5, -2.05, 1.06, 9.1], [6.8, -2.3, 0.9, 9.9], [7.1, -2.9, 0.6, 9.3], [7.6, -4.6, 0.5, 6.6], [8.05, -5.5, 0.62, 5.0], [8.5, -4.3, 0.4, 3.2]];
    for (let t = 9.0; t <= PLAY1 + 1e-6; t += 0.2) L.push([t].concat(playP(t)));
    L.push([16.55, RISE[0] + 0.25, 0.42, RISE[2] - 0.2], [17.25, RISE[0], 1.12, RISE[2]], [17.9, RISE[0], RISE[1], RISE[2]], [19.0, RISE[0], RISE[1], RISE[2]], [Q.SEE, RISE[0], RISE[1], RISE[2]], [Q.SEE + 0.34, RISE[0], RISE[1] + 0.02, RISE[2] + 0.05], [Q.SEE + 0.62, 0.55, 1.2, 5.2],
      [Q.LAMP - 0.28, -0.2, 1.1, 7.9], [Q.LAMP, ATL[0], ATL[1], ATL[2]], [Q.LAMP + 0.9, ATL[0] - 0.05, ATL[1] + 0.03, ATL[2] + 0.04], [Q.GAP, ATL[0], ATL[1], ATL[2]], [Q.GAP + 0.2, -0.2, 1.2, 7.0], [Q.GAP + 0.42, 0.35, 1.42, 2.4], [Q.GAP + 0.6, 0.58, 1.5, 0.3], [Q.PULSE[0], HOME[0], HOME[1], HOME[2]],
      [Q.PULSE[1], HOME[0], HOME[1], HOME[2]], [Q.SWELL, HOME[0], HOME[1], HOME[2]], [Q.BLOOM, HOME[0], HOME[1] + 0.22, HOME[2]], [Q.BLOOM + 0.25, HOME[0], HOME[1] + 0.34, HOME[2]], [Q.NAME, HOME[0], HOME[1] + 0.06, HOME[2]], [Q.NAME + 1.4, HOME[0], HOME[1], HOME[2]], [Q.LEN + 30, HOME[0], HOME[1], HOME[2]]);
    return spl(L); })();
  /* loopen (et baklengs kast i lufta, som i spillene): u 0–1, th = stigningen den legger til, og sirkelen kroppen følger */
  const LOOP = [s2t(11.15), s2t(12.25)], loopU = t => { const u = seg(t, LOOP[0], LOOP[1]); return u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u) * 0.5 + u * 0.5; };
  const FACE0 = -32;   /* kursen når den svever over lagunen: mot kanoen og litt mot venstre i bildet (ansiktet mot +z er 0) */
  const posAt = t => { const p = PATH(t), u = loopU(t); if (!V1()) p[1] += 0.3 * (1 - sm5((t - Q.DIP) / 0.6));   /* runde 2: kroppen svever over vannet mens den leker (før lå den i flaten), og halen når ned */ if (u > 0 && u < 1) { const a = TAU * u, R = 0.33, f = [sin(FACE0 * RAD), cos(FACE0 * RAD)]; p[0] -= f[0] * sin(a) * R; p[1] += (1 - cos(a)) * R; p[2] -= f[1] * sin(a) * R; } return p; };
  const velAt = t => { const a = posAt(t - 0.04), b = posAt(t + 0.04); return [(b[0] - a[0]) / 0.08, (b[1] - a[1]) / 0.08, (b[2] - a[2]) / 0.08]; };
  const VF = X.follow(velAt, { f: 2.4, z: 0.5, t0: -1.5 }), VS = X.follow(velAt, { f: 0.95, z: 0.38, t0: -1.5 });   /* farten slik halen kjenner den: roten raskt, tuppen tregt og forbi */
  /* hva den ser på: [tid, x, y, z, hvor mye hodet følger]. Kameraet i kanoen er rundt (0, 1.2, 12.4). */
  const EYEC = [0.1, 1.2, 12.4], LOOK = spl([[0, 0, 0, 0, 0], [17.3, RISE[0], 0, RISE[2], 0], [17.9, RISE[0] + 0.3, 0, RISE[2] + 0.6, 0.8], [Q.BASS + 0.4, RISE[0] + 0.3, 0.1, RISE[2] + 0.8, 0.8], [Q.BASS + 0.8, RISE[0], 1.4, RISE[2] + 2, 0], [Q.SEE - 0.1, RISE[0], 1.2, RISE[2] + 2, 0],
    [Q.SEE + 0.12, EYEC[0], EYEC[1], EYEC[2], 1], [Q.LAMP - 0.3, LANT[0], LANT[1], LANT[2], 1], [Q.LAMP + 0.55, LANT[0], LANT[1] - 0.05, LANT[2], 1], [Q.LAMP + 0.85, EYEC[0], EYEC[1], EYEC[2], 1], [Q.GAP - 0.25, EYEC[0], EYEC[1], EYEC[2], 1], [Q.GAP - 0.1, LANT[0], LANT[1], LANT[2], 1], [Q.GAP + 0.15, LANT[0], LANT[1], LANT[2], 0.6],
    [Q.GAP + 0.6, EYEC[0], EYEC[1], EYEC[2], 0.5], [Q.PULSE[0], EYEC[0], EYEC[1], EYEC[2], 1], [Q.LEN + 30, EYEC[0], EYEC[1], EYEC[2], 1]]);
  const LOOKF = X.follow(t => LOOK(t), { f: 2.6, z: 0.55, t0: 16 }), LOOKB = X.follow(t => LOOK(t), { f: 1.0, z: 0.85, t0: 16 });   /* runde 3: hodet leder (raskt), kroppen kommer etter (tregt) */
  const wrap = a => Math.atan2(sin(a), cos(a));
  const BLINK = [Q.BASS + 0.55, s2t(11.0), Q.SEE + 0.5, Q.LAMP + 0.42, Q.LAMP + 1.2, Q.FULL];
  const beatAt = t => { let b = 0; for (const q of Q.PULSE) b += pls(t, q, 0.05, 0.42) + 0.55 * pls(t, q + 0.35, 0.05, 0.36); return min(1.3, b); };
  /* Alt om Mew på tiden t: plassen, kursen, stigningen, rullen, holdningen, ansiktet og lyset. */
  const mewAt = t => { const p = posAt(t), v = velAt(t), sp = len(v), M = { p, v, sp };
    const lk = LOOKF(t), tgt = [lk[0], lk[1], lk[2]], lw = c01(lk[3]);
    /* kursen: langs farten når den flyr, og mot det den ser på når den svever */
    const wv = sm5((sp - 0.5) / 1.6), ua = loopU(t), inLoop = ua > 0 && ua < 1;
    const lb = V1() || V2() ? tgt : LOOKB(t), kp = t < Q.SEE ? FACE0 * RAD : Math.atan2(lb[0] - p[0], lb[2] - p[2]), dv = [sin(kp), cos(kp)], fv = sp > 0.05 ? [v[0] / (Math.hypot(v[0], v[2]) || 1), v[2] / (Math.hypot(v[0], v[2]) || 1)] : dv;
    const wk2 = t > Q.GAP && t < Q.PULSE[0] ? 0 : inLoop ? 0 : wv * (t < 16.4 ? 1 : 1 - sm5((t - 16.4) / 0.6)), dx = mix(dv[0], fv[0], wk2), dz = mix(dv[1], fv[1], wk2); M.psi = Math.atan2(dx, dz) / RAD;
    /* stigningen og rullen: nesen følger banen opp og ned, og kroppen legger seg inn i svingene */
    const ac = (() => { const a = velAt(t - 0.07), b = velAt(t + 0.07); return [(b[0] - a[0]) / 0.14, (b[2] - a[2]) / 0.14]; })(), lat = (ac[0] * cos(M.psi * RAD) - ac[1] * sin(M.psi * RAD));
    M.ph = max(-38, min(38, -lat * 3.2)) * wk2; M.th = -Math.atan2(v[1], max(1.2, Math.hypot(v[0], v[2]))) / RAD * 0.7 * wk2 - 360 * ua * (inLoop ? 1 : 0);
    /* holdningen */
    const W = { hov: 1 }, e = { al: [0, 0, 0], ar: [0, 0, 0], ll: [8, -10], lr: [-6, 8] }; M.W = W; M.e = e;
    const fast = sm5((sp - 1.4) / 3.2); W.dart = 1.6 * fast; W.hov = 1 - 0.8 * fast;
    if (inLoop) { W.curl = 0.9 * bump(ua); e.al = [0, -14 * bump(ua), 0]; e.ar = e.al; }
    const str = pls(t, Q.BASS + 0.25, 0.3, 0.3) * (t < Q.BASS + 1 ? 1 : 0); if (str > 0) { W.open = 0.7 * str; }   /* strekker seg når den er blitt hel */
    const see = sm5((t - Q.SEE) / 0.25) * (1 - sm5((t - Q.GAP - 0.1) / 0.3)); if (see > 0) W.peek = 1.5 * see;
    const still = sm5((t - Q.PULSE[0] + 0.25) / 0.4); if (still > 0) { W.tall = 3 * still; }
    /* oppspillet og utløsningen, som Psychic i spillene: armene ut og hodet bakover i stillheten før, og sammen som en ball på et øyeblikk idet ringen går ut (som et hjerte som trekker seg sammen) */
    const cu = sm5((t - Q.HUSH - 0.1) / 0.5) * (t < Q.BLOOM ? 1 : 0), op = OPEN(t); if (cu > 0) W.open = 6 * cu; if (op > 0.001) { W.curl = 9 * op; W.open = 0; }
    /* pusten: to sinuser (svevende.md 6); mye når den leker, nesten ingenting når den står som den mektige */
    const bob = (sin(TAU * t / 2.0) + 0.4 * sin(TAU * t / 0.87 + 1)) * mix(0.03, 0.006, still) * (1 - fast); p[1] += bob; M.bob = bob;
    /* Runde 3 (Jazz 14.12: «han må finjusteres på hos bevegelsene»; kortet: mer flyt og vekt). Vekt: kroppen dupper og nikker når den stanser (der den har steget, ved
       lykta, over lagunen) og når den lander etter hoppene, med knærne som gir etter, og den dukker seg før hvert hopp. Flyt: i svevet glir den sakte sidelengs, brystet
       puster, og beina, armene og ørene henger etter pusten hver i sin takt. */
    if (!V1() && !V2()) { const hov = (1 - fast) * (1 - 0.7 * still), dsin = (a, A0, d, f0) => a <= 0 ? 0 : A0 * Math.exp(-d * a) * sin(f0 * a);
      let dip = 0, bend = 0; for (const q of [[17.9, 0.05], [Q.LAMP, 0.045], [Q.PULSE[0], 0.075], [SPL[0], 0.07], [SPL[1], 0.07]]) { const a = t - q[0]; dip += dsin(a, q[1], 5, 9); if (a > 0 && a < 0.6) bend += q[1] * 300 * Math.exp(-6 * a) * sin(PI * min(1, a / 0.35)); }
      for (const h of HOPS) dip += 0.06 * bump((t - h + 0.66) / 0.26);
      p[1] -= dip; p[0] += 0.02 * sin(TAU * t / 5.3 + 1) * hov; M.th += 1.8 * sin(TAU * t / 2.0 - 0.9) * hov + dip * 80;
      e.ll = [e.ll[0] + 5 * sin(TAU * t / 2.0 - 1.4) * hov, e.ll[1] + bend]; e.lr = [e.lr[0] + 5 * sin(TAU * t / 2.0 - 1.7) * hov, e.lr[1] + bend];
      e.al = [e.al[0] + 3 * sin(TAU * t / 2.0 - 0.7) * hov, e.al[1], e.al[2]]; e.ar = [e.ar[0] + 3 * sin(TAU * t / 2.0 - 0.9) * hov, e.ar[1], e.ar[2]]; e.ears = [3 * sin(t * 1.3), 3 * sin(t * 1.3 + 0.6)]; }
    /* hodet: mot det den ser på, så langt nakken rekker. Resten tar øynene. */
    { const dxh = tgt[0] - p[0], dyh = tgt[1] - (p[1] + 0.25), dzh = tgt[2] - p[2], yw = wrap(Math.atan2(dxh, dzh) - M.psi * RAD) / RAD, pt = Math.atan2(dyh, Math.hypot(dxh, dzh)) / RAD;
      e.hy = max(-62, min(62, yw)) * lw * (inLoop ? 0 : 1) + (V1() || V2() ? 0 : max(-26, min(26, lat * 2.2)) * wk2);   /* runde 3: i flukt ser hodet inn i svingen før kroppen legger seg */ e.hx = max(-30, min(34, -pt)) * lw * (inLoop ? 0 : 1); M.ix = max(-1, min(1, (yw - e.hy) / 40)) * lw; M.iy = max(-1, min(1, (-pt - e.hx) / 30)) * lw;
      e.hz = 13 * sin(TAU * (t - Q.LAMP - 0.35) / 1.5) * sm5((t - Q.LAMP - 0.35) / 0.3) * (1 - sm5((t - Q.GAP + 0.25) / 0.2)) - 9 * sm5((t - Q.SEE - 0.05) / 0.2) * (1 - sm5((t - Q.SEE - 0.5) / 0.3)); }
    /* halen: bølgen som alltid går i den, og slepet fra farten (roten kjenner den raskt, tuppen sent) */
    { const vf = VF(t), vs = VS(t), tw = [], td = []; for (let i = 0; i < 7; i++) { const k = i / 6, am = (2 + 7 * k) * (1 - 0.6 * still) * (1 - 0.5 * fast);
        tw.push([am * 1.5 * sin(t * 1.7 - i * 0.75), am * sin(t * 1.25 - i * 0.6 + 1)]); const q = mix3(vf, vs, k), g = (0.035 + 0.075 * k) * (1 - 0.5 * cu); td.push([-q[0] * g, -q[1] * g - (!V1() && t > 8.6 && t < Q.DIP + 0.6 && p[1] < 0.95 ? 0.6 * k * k : 0), -q[2] * g]); } e.tw = tw; e.td = td; }
    /* halen rører lykta (tenner den), og holder om den når den ser på oss */
    M.touch = p[1] < 0.72 && t < Q.WARM ? 1 : 0;
    /* synligheten: usynlig (glass) til WARM, så kommer fargen fra haletippen til ørene, og er hel på bassen */
    M.gh = t < Q.WARM ? 1 : 1 - sm5((t - Q.WARM) / (Q.BASS - Q.WARM)); M.vis = t < Q.WARM ? -9 : t < Q.BASS + 0.1 ? mix(-2.2, 1.5, sm5((t - Q.WARM) / (Q.BASS - Q.WARM + 0.05))) : 9;
    /* ansiktet */
    let lid = 0; for (const b of BLINK) { const a = t - b; if (a >= 0 && a < 0.2) lid = a < 0.05 || a > 0.15 ? 1 : 2; }
    if (t > Q.GAP - 0.62 && t < Q.GAP - 0.2) lid = 3;
    M.lid = lid; M.mouth = t > Q.GAP - 0.2 && t < Q.GAP + 0.05 ? 1 : cu > 0.6 ? 2 : t >= Q.BLOOM && t < Q.BLOOM + 0.5 ? 3 : 0;
    /* lyset: det den selv lyser med (brystet, haletippen) */
    const bt = beatAt(t), hush = sm5((t - Q.HUSH) / 0.45) * (t < Q.SWELL ? 1 : 0), sw = sm5((t - Q.SWELL) / (Q.BLOOM - Q.SWELL)), bl = t < Q.BLOOM ? 0 : 1;
    M.own = t < Q.PULSE[0] ? (VER() === 3 ? 0.62 : 0.16) * sm5((t - Q.BASS + 0.4) / 0.6) * (1 - (VER() === 3 ? 0.45 : 0.6) * sm5((t - Q.SEE) / 0.4)) : (0.16 + 0.75 * bt) * (1 - hush) * (1 - sw) * (1 - bl) + 1.1 * sw * (1 - bl) + bl * (0.45 + 1.0 * Math.exp(-(t - Q.BLOOM) / 0.8));
    M.beat = bt; M.still = still; M.cu = cu; M.op = op; return M; };
  /* utløsningen: sammen på tre bilder, litt forbi, og sakte ut igjen til den svever oppreist med hendene foran brystet */
  const OPEN = X.follow(t => t >= Q.BLOOM && t < Q.BLOOM + 0.62 ? 1 : 0, { f: 4.2, z: 0.5, t0: Q.BLOOM - 0.5 });

  /* ---------- Det som skjer i stedet, som rene funksjoner av tiden ---------- */
  const REACH = [9, 15, 26, 36, 48, 62, 85, 120], PV = 24;   /* hvor langt hvert hjerteslag når (i d3), og frontens fart (m/s) */
  const lampAt = t => t < 6.35 ? 1 + 0.05 * X.noise(t, 3, 7) : t < 6.95 ? max(0, (1 - (t - 6.35) / 0.6) * (0.55 + 0.45 * sin(t * 43))) : t < Q.LAMP ? 0 : t < Q.GAP - 0.06 ? min(1.25, (t - Q.LAMP) / 0.12) * (1 + 0.25 * Math.exp(-(t - Q.LAMP) / 0.3)) * (0.96 + 0.05 * X.noise(t, 3, 7)) : t < Q.GAP + 0.06 ? max(0, 1 - (t - Q.GAP + 0.06) / 0.12) : 0;
  const FISHC = X.follow(t => { const p = posAt(t); return [p[0], p[2]]; }, { f: 0.7, z: 0.8, t0: 8 });
  /* arena: 0 = filmen, 1 = kampen (stedet slik filmen sluttet; hendelsene legges på i X.arena) */
  const stage = (S, t, arena, A) => { const U = K.U(), f = S.f, LU = S.LU, M = arena ? null : mewAt(t), W = dbg(), g3 = VER() === 3; A = A || {};
    if (M) { setBody(S, blend(M.W), M.p, M.psi, M.th, M.ph, M.e); face(S, M.lid, M.ix * 0.03, M.iy * 0.02, M.mouth, 0.35 + 0.3 * M.op); S.M = M; }
    const mp = M ? M.p : HOME, own = M ? M.own : 0.3;
    /* lykta */
    const li = arena ? 0 : lampAt(t); LU.uLamp.value.set(LANT[0], LANT[1], LANT[2], li); S.FL.uFl.value.set(0.11 * (0.6 + 0.4 * min(1, li)), 0.07, li, 1 + (t > 6.2 && t < 7 ? 4 : 0)); S.flame.visible = li > 0.01; S.glass.uniforms.uEm.value = 0.55; S.li = li; { const pkl = g3 && !arena && t >= Q.LAMP - 0.1; LU.uLampC.value.set(1, pkl ? 0.42 : 0.6, pkl ? 0.74 : 0.26); if (pkl) S.flame.visible = false; S.pkl = pkl; }
    /* kanoen vugger, og lykta svinger når noe stryker forbi den */
    { const a = t - 6.15, k = a > 0 ? Math.exp(-a / 1.6) : 0, b = t - Q.LAMP, k2 = b > 0 ? Math.exp(-b / 1.2) : 0; S.canoe.rotation.z = 0.012 * sin(t * 0.9) + 0.035 * k * sin(a * 3.6); S.canoe.position.y = 0.012 * sin(t * 1.3 + 1) - 0.012 * k * sin(a * 3.6 + 1); S.lant.rotation.z = 0.05 * sin(t * 1.1) + 0.5 * k * sin(a * 5.2) + 0.22 * k2 * sin(b * 5.6); S.lant.rotation.x = 0.3 * k * sin(a * 4.4 + 1); }
    /* morilden: lever til stillheten, og dør innover mot Mew */
    const teal = arena ? 0 : 1 - sm5((t - Q.GAP - 0.05) / 0.65); LU.uTeal.value.set(teal, arena ? 0 : t < Q.GAP ? 400 : mix(70, 0, sm5((t - Q.GAP) / 0.65)));
    /* sporet i vannet og på bregnene */
    for (let i = 0; i < NW; i++) { const a = i * 0.24, tt = t - a, q = LU.uWk.value[i]; if (arena || tt < 0.2 || tt > Q.DIP + 2.6) { q.set(0, -900, a, 0); continue; } const pp = posAt(tt); q.set(pp[0], pp[2], a, pp[1] < 0.72 && tt < Q.DIP + 1.3 ? 1 : 0); }
    /* plasket der den lander etter hoppene (runde 2): ringen i vannet og dråpene */
    { const sp = S.WU.uSp.value; let last = -1; SPL.forEach((q, i) => { const a = t - q, pp = posAt(q); sp[i].set(pp[0], pp[2], max(a, 0), !arena && !V1() && a >= 0 && a < 3 ? 1 : 0); if (a >= 0 && a < 1.2) last = i; });
      if (last >= 0 && !arena && !V1()) { const pp = posAt(SPL[last]); S.drops.visible = true; S.drops.position.set(pp[0], 0, pp[2]); S.drops.material.uniforms.uT0.value = SPL[last]; } else S.drops.visible = false; }
    /* hjerteslagene: frontene (de to siste slagene, hvert med etterslaget) og det rosa riket */
    { let dom = 0, k = 0; const fr = LU.uFr.value; for (let i = 0; i < 4; i++) fr[i].set(0, 0, 1, 0);
      if (!arena) { for (let i = Q.PULSE.length - 1; i >= 0 && k < 4; i--) for (const [dl, st] of [[0, 1], [0.35, 0.5]]) { const a = t - Q.PULSE[i] - dl; if (a <= 0 || k >= 4) continue; const R = PV * Math.pow(a, 0.94), rc = REACH[i], s0 = (0.55 + 0.08 * i) * st * (1 - sm5((R - rc * 0.75) / (rc * 0.5))) * (1 - sm5((a - 2.2) / 0.8)); if (s0 > 0.004) fr[k++].set(R, s0 * (1 - 0.9 * sm5((t - Q.HUSH) / 0.45)), 0.7 + 0.05 * R, 0); }
        for (let i = 0; i < Q.PULSE.length; i++) { const a = t - Q.PULSE[i]; if (a > 0) dom = max(dom, min(PV * Math.pow(a, 0.94), REACH[i])); } }
      const bt = M ? M.beat : 0, hush = arena ? 0 : sm5((t - Q.HUSH) / 0.45), ab = t - Q.BLOOM;
      if (arena) { const fa = A.fa == null ? -1 : A.fa, rg = A.rg || 0, br = 0.5 + 0.5 * sin(TAU * t / 2.38); LU.uLife.value.set(400, 8, 0.72 + 0.16 * br + 0.5 * rg + (fa >= 0 ? 0.9 * Math.exp(-fa / 0.7) : 0) + 0.5 * (A.fk || 0), 0);
        if (fa >= 0 && fa < 3) { const R = PV * Math.pow(fa, 0.94); fr[0].set(R, 1.5 * (1 - sm5((fa - 2) / 1)), 0.9 + 0.05 * R, 0); if (fa > 0.35) { const R2 = PV * Math.pow(fa - 0.35, 0.94); fr[1].set(R2, 0.8 * (1 - sm5((fa - 2) / 1)), 0.9 + 0.05 * R2, 0); } } } else if (ab < 0) LU.uLife.value.set(dom, 3 + dom * 0.12, (0.3 + 0.8 * bt) * (1 - hush), 0);
      else { const R = 3 + 62 * ab; LU.uLife.value.set(R, 2 + 0.06 * R, 0.85 + 1.3 * Math.exp(-ab / 1.2) + 0.14 * sin(TAU * (t - Q.FULL) / 2.38), 0); fr[0].set(R, 1.7 * Math.exp(-ab / 1.3), 1.4 + 0.06 * R, 0); fr[1].set(R * 0.72, 0.8 * Math.exp(-ab / 0.9), 1 + 0.05 * R, 0); }
      S.dom = dom; S.hush = hush; }
    LU.uMew.value.set(mp[0], mp[1], mp[2], arena ? (g3 ? 0.6 : 0.3) : t < Q.PULSE[0] && !g3 ? 0 : own * (g3 ? 1.35 : 0.9)); LU.uAmb.value = AMB[VER()]; LU.uBr.value = BRT[VER()]; LU.uGl.value = GLW[VER()];
    /* øynene i mørket: åpnes slag for slag fra det tredje, lukkes i stillheten, slås opp i utslaget, og blunker med Mew */
    { let ex = 0; if (arena) ex = 1.2; else { const EX = [0, 0, 0.2, 0.36, 0.56, 0.72, 0.9, 1.15]; for (let i = 2; i < 8; i++) ex = mix(ex, EX[i], sm5((t - Q.PULSE[i] - 0.25) / 0.7)); }
      const ab = t - Q.BLOOM, shut = arena ? 0 : ab < 0 ? sm5((t - Q.HUSH) / 0.4) : max(0, 1 - ab / 0.07), fb = t - Q.FULL, bl = fb >= 0 && fb < 0.2 ? (fb < 0.05 || fb > 0.15 ? 0.6 : 1) : 0;
      S.EU.uEye.value.set(ex, max(shut, bl), arena ? 1 : 1 + 0.35 * (ab > 0 ? Math.exp(-ab / 0.9) : 0), 0); S.eyes.visible = V1(); S.lil.visible = !V1(); }   /* runde 2: øynene er tatt ut («ga ikke helt mening»), nøkkerosene åpner seg i stedet */
    /* fiskene: samler seg under den når den leker, sprer seg i stillheten, og kommer tilbake rosa og peker alle mot den */
    { const c = arena ? [HOME[0], HOME[2]] : FISHC(t), back = arena ? 1 : sm5((t - Q.PULSE[3]) / 1.2), al = arena ? 0.75 : sm5((t - Q.PULSE[5] - 0.1) / 0.5), gone = arena ? 0 : sm5((t - Q.GAP + 0.1) / 0.5) * (1 - back), hush = arena ? 0 : S.hush * (t < Q.BLOOM ? 1 : 0);
      S.FS.uSc.value.set(c[0], c[1], t * 1.5 * (1 - 0.8 * al), 1 + 3.5 * gone + (arena ? 0.4 : 0)); S.FS.uSc2.value.set(al, mp[0], mp[2], (arena ? 0.8 : sm5((t - 9.6) / 2) * (1 - gone)) * (1 - hush) * (g3 && !arena && t < Q.PULSE[0] ? 0.5 : 1));   /* runde 3: fiskene svakere mens den leker (med den sterkere gløden ble de blink tett på linsa) */ const pk = back; S.FS.uScC.value.set(mix(0.07, 1, pk), mix(0.72, 0.3, pk), mix(0.62, 0.58, pk)); }
    S.BD.uBd.value.x = arena ? -99 : t >= Q.BLOOM + 0.15 ? t - Q.BLOOM - 0.15 + 0.0 : t - Q.PULSE[5] - 0.12; S.bset = t >= Q.BLOOM + 0.15 ? 1 : 0;
    /* figurens lys: natta ovenfra, morilden eller det rosa nedenfra og i kanten, lykta som punktlys, og dens eget */
    { const pk = arena ? 1 : sm5((t - Q.PULSE[0] + 0.1) / 0.3), bt = M ? M.beat : 0.3, lv = arena ? 0.5 : (1 - S.hush * (t < Q.BLOOM ? 1 : 0)) * (t < Q.BLOOM ? 0.25 + 0.75 * bt : 1);
      const kc = V1() ? [0.3, 0.29, 0.38] : V2() ? [0.74, 0.7, 0.88] : [0.44, 0.38, 0.52], sc = V1() ? [0.075, 0.065, 0.11] : V2() ? [0.3, 0.25, 0.42] : [0.15, 0.11, 0.21]; U.uKeyC.value.setRGB(kc[0], kc[1], kc[2]); U.uShC.value.setRGB(sc[0], sc[1], sc[2]); U.uKey.value.set(0.2, 0.85, 0.5).normalize();
      U.uRimC.value.setRGB(mix(0.2, 1, pk), mix(0.75, 0.32, pk), mix(0.68, 0.62, pk)); U.uRimK.value = mix(0.85 * teal + 0.15, 0.35 + 0.65 * lv, pk); U.uRim.value.set(0, 0.25, -1).normalize();
      U.uLavaC.value.setRGB(mix(0.1, 1, pk), mix(0.8, 0.28, pk), mix(0.7, 0.58, pk)); U.uGlow.value = mix(1.0 * teal, 0.5 * lv, pk);
      if (S.FU) { const dq = M ? sub(LANT, M.p) : [0, 1, 0], d2 = dq[0] * dq[0] + dq[1] * dq[1] + dq[2] * dq[2], lk = min(1, li * 1.5 / (1 + d2 * 0.9)) * (g3 ? 0.6 : 1), dn = nrm([dq[0], dq[1] + 0.25, dq[2]]);
        f.set('uKf', lk > 0.03 ? dn : [0, 0, 0]); U.uGlow.value *= 1 - 0.9 * lk; U.uRimK.value *= 1 - 0.65 * lk;   /* i lyktelyset er det flammen som lyser den: lyset nedenfra og kanten dempes, så kroppen ikke blir stripete */ U.uKeyC.value.setRGB(mix(kc[0], 0.95, lk), mix(kc[1], S.pkl ? 0.62 : 0.74, lk), mix(kc[2], S.pkl ? 0.82 : 0.6, lk)); U.uShC.value.setRGB(mix(sc[0], 0.24, lk), mix(sc[1], 0.16, lk), mix(sc[2], 0.2, lk));
        S.FU.uPl.value.set(LANT[0], LANT[1], LANT[2], li * 0.35); S.FU.uOwn.value.set(own, own * 0.8, 0, 0); S.FU.uVis.value.set(M ? M.vis : 9, 0.3, M && M.vis < 8 ? 1 : 0, 1); S.GH.uGh.value.set(M ? M.gh : 0, 0.75 * teal, 0.12, 0); } }
    if (V1()) U.uFog.value.set(26, 170, 0.9); else { const L = LU.uLife.value, pkf = min(1, (L.x > 30 ? 1 : L.x / 30) * L.z) * (arena ? 0.6 : 1); if (g3) { U.uFog.value.set(20, 150, 0.9); U.uFogC.value.setRGB(mix(0.012, 0.1, 0.5 * pkf), mix(0.035, 0.03, 0.5 * pkf), mix(0.06, 0.09, 0.5 * pkf)); } else { U.uFog.value.set(12, 120, 0.9); U.uFogC.value.setRGB(mix(0.07, 0.2, 0.5 * pkf), mix(0.2, 0.12, 0.5 * pkf), mix(0.25, 0.24, 0.5 * pkf)); } } };   /* runde 2: lys, blågrønn dis som blir rosa når skogen svarer */

  /* ---------- Kameraene: [start, [px, py, pz, tx, ty, tz, fov] som funksjon av tiden, riggen] ---------- */
  const CAMM = [-1.9, 1.15, 13.4, 0.0, 1.42, 4.0, 22];   /* det siste bildet, og kampens vinkel */
  const CUT = [0, 4.9, PRE, s2t(3.8), Q.DIP + 0.05, Q.SEE + 0.5, Q.GAP, Q.PULSE[2] - 0.1, Q.PULSE[6] - 0.12, Q.SWELL - 0.1, Q.BLOOM + 0.45, Q.NAME - 0.08];
  const SRC = [
    /* 0 stedet: fra akterenden av kanoen, baugen og lykta til venstre, lagunen og skogveggen. Noe kommer over vannet langt ute */
    t => [0.55, 1.22, 14.3, -0.9, 0.78, 3, 40],
    /* 1 nærmere baugen: sporet kommer, stryker rundt lykta, og den slukner */
    t => { const k = sm5((t - 4.9) / 3.6); return [0.72 - 0.1 * k, 1.04, 12.0 - 0.3 * k, mix(-1.2, -2.6, sm5((t - 6.9) / 1.8)), mix(0.82, 0.6, sm5((t - 6.9) / 1.8)), mix(8.6, 6.5, sm5((t - 6.9) / 1.8)), 36]; },
    /* 2 leken sett ovenfra: stående i kanoen, lang linse ned mot vannet der spiralen tegnes */
    t => { const k = sm5((t - PRE) / 3.6); return [0.3, 2.05, 12.6, mix(0.2, 0.7, k), 0.1, mix(3.4, 2.6, k), mix(27, 24, k)]; },
    /* 3 tett på og lavt: glasskroppen over vannet, haletippen i flaten og fiskene under */
    t => { const p = posAt(t - 0.25), k = (t - s2t(3.8)) / 3.2; return [mix(4.6, 3.6, k), 0.34, mix(6.9, 6.3, k), mix(p[0], PC[0], 0.45), 0.34 + 0.3 * (p[1] - 0.3), mix(p[2], PC[1], 0.45), 30]; },
    /* 4 den stiger, og viser seg: ett langt bilde, lavt, som står når den er blitt hel */
    t => { const k = sm5((t - Q.DIP) / 2.2), k2 = sm5((t - Q.WARM + 0.3) / 1.6); const lp = sm5((t - LOOP[0] + 0.5) / 0.6) * (1 - sm5((t - LOOP[1] - 0.1) / 0.5)); return [mix(2.9, 2.5, k), mix(0.3, 0.5, k), mix(6.2, 5.6, k), RISE[0] - 0.05, mix(0.4, RISE[1] + 0.2, k) + 0.22 * lp, RISE[2], mix(36, 34, k2) + 4 * lp]; },
    /* 5 over baugen: den kommer til lykta, tenner den, og vi ser ansiktet i lyset fra flammen */
    t => { const k = sm5((t - Q.LAMP - 0.2) / 1.5); return [mix(0.25, 0.05, k), mix(1.2, 1.14, k), mix(12.2, 11.6, k), mix(-0.95, ATL[0] - 0.18, k), mix(1.02, ATL[1] + 0.07, k), ATL[2], mix(31, 21, k)]; },
    /* 6 det vide: lykta dør i forgrunnen, en strek over vannet, og de to første hjerteslagene som ringer i det svarte */
    t => [1.7, 0.95, 15.4, 0.9, 1.45, HOME[2], 35],
    /* 7 kranen: fra røttene ved det store treet og opp langs stammen til de store øynene og løvtaket */
    t => { const k = sm5((t - Q.PULSE[3] + 0.15) / 2.4); return [mix(8.3, 7.4, k), mix(0.75, 3.6, k), mix(-3.4, -1.6, k), mix(13.0, V1() ? GIANT[0] + 0.6 : HERO[0] - 1.2, k), mix(1.1, V1() ? GIANT[1] - 0.6 : 21, k), mix(-10.4, V1() ? GIANT[2] : HERO[1] + 0.5, k), mix(40, 44, k)]; },
    /* 8 hele lagunen slår: det vide, lavt over vannet, med kanoen foran */
    t => [CAMM[0] + 0.5, CAMM[1] + 0.1, CAMM[2] + 1.6, CAMM[3], CAMM[4] + 0.3, CAMM[5], CAMM[6] + 3],
    /* 9 oppspillet og utløsningen: nedenfra og nært */
    t => { const k = sm5((t - Q.BLOOM + 0.05) / 0.5); return [HOME[0] - 1.7, mix(0.5, 0.42, k), HOME[2] + 3.3, HOME[0], HOME[1] + 0.2, HOME[2], mix(30, 38, k)]; },
    /* 10 følgene: høyt over lagunen, mens fronten går gjennom skogen */
    t => { const k = (t - Q.BLOOM - 0.45) / 1.2; return [9 + 1.2 * k, 12 + 0.8 * k, 27 + 1.5 * k, 0.5, 2.5, -4, 50]; },
    /* 11 navnet: kampens vinkel */
    t => CAMM.slice()];
  const RIG = ['kran', 'kran', 'hand', 'kran', 'stativ', 'hand', 'stativ', 'kran', 'stativ', 'stativ', 'heli', 'stativ'];
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 3 + 7 * i, f: 1.6, z: 1, amp: i === 5 ? 0.35 : i === 2 ? 0.5 : 0.8 }));
  /* speilbildet i vannet: scenen (uten vannet og himmelen) tegnet fra et kamera speilet om vannflaten. Et ekte speilet kamera ville snudd trekantene, så kameraet settes
     på den speilede plassen med vanlig «opp», og bildet leses opp ned i vannets skyggelegger (det er det samme når kameraet ikke er rullet). Nøkkelen nospeil slår det av. */
  const late = (S, t, q) => { S.sky.position.copy(K.camPos()); const on = !/nospeil/.test(alt()) && q; S.WU.uRf.value.z = on ? 1 : 0; if (!on) return;
    const c = S.rcam; if (c.fov !== q[6]) { c.fov = q[6]; c.updateProjectionMatrix(); } c.position.set(q[0], -q[1], q[2]); c.up.set(0, 1, 0); c.lookAt(q[3], -q[4], q[5]);
    S.wat.visible = false; S.sky.visible = false; S.LU.uMir.value = 1; K.draw(S.rf, S.scene, c, [0, 1]); S.wat.visible = true; S.sky.visible = true; S.LU.uMir.value = 0; };
  const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { const q = S.db ? S.dbc : LIVE[i](t); let roll = 0; if (!S.db && (i <= 2 || i === 5)) roll = S.canoe.rotation.z * 0.8;   /* kameraet står i kanoen og vugger med den */
    K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6], roll); S.fov = q[6]; late(S, t, q); const P = S.post; P.vig = 0.5; if (S.db) return;
    if (i === 0) P.fade = 1 - seg(t, 0.15, 2.2);
    if (i === 9) P.sh = X.hk(S, t, Q.BLOOM, 0.9, 1.6, 'e', HOME) + X.rk(S, 0.25 * sm5((t - Q.SWELL) / 0.4) * (t < Q.BLOOM ? 1 : 0), 2.6);
    if (i === 10) P.sh = X.rk(S, 0.5 * Math.exp(-(t - Q.BLOOM) / 0.9), 2.2);
    if (i >= 6 && i <= 8) { let s = 0; for (const b of Q.PULSE) s += X.hk(S, t, b + 0.03, 0.5, i === 7 ? 0.35 : 0.22, 'f'); P.sh = s; } }]);

  /* ---------- Prøvekroken (gjør ingenting i appen): window.MEWP = { list: [{ W: { hov: 1 }, e: {…}, psi, th, ph, cam: [az, el, avstand, fov], lid, ix, iy, mouth, key }] }.
     Filmens tid velger raden (t = 0, 1, 2 …), så et kontaktark viser holdningene side om side. full: 1 = i stedet, med stedets lys på tiden q.t. ---------- */
  const poseDbg = (S, t, P) => { const q = P.list[min(P.list.length - 1, floor(t + 1e-3))] || {}, U = K.U(), p = q.p || [0, 1.5, 0]; if (q.full) stage(S, q.t || 0, 0);
    setBody(S, Object.assign(blend(q.W || { hov: 1 }), q.o || {}), p, q.psi || 0, q.th || 0, q.ph || 0, q.e || {}); face(S, q.lid || 0, q.ix || 0, q.iy || 0, q.mouth || 0);
    if (!q.full) { U.uKeyC.value.setRGB(...(q.key || [1, 0.96, 0.94])); U.uShC.value.setRGB(...(q.sh || [0.5, 0.42, 0.52])); U.uKey.value.set(0.35, 0.7, 0.62).normalize(); U.uGlow.value = q.glow == null ? 0 : q.glow; U.uRimK.value = q.rim == null ? 0 : q.rim; U.uFog.value.set(60, 300, 0);
      S.FU.uVis.value.set(9, 0.25, 0, 0); S.FU.uOwn.value.set(q.own || 0, q.own || 0, 0, 0); S.FU.uPl.value.w = 0; S.GH.uGh.value.x = 0; }
    const c = q.cam || [35, 8, 3.2, 30], az = c[0] * RAD, el = c[1] * RAD; S.dbc = q.camW || [p[0] + sin(az) * cos(el) * c[2], p[1] + sin(el) * c[2], p[2] + cos(az) * cos(el) * c[2], p[0], p[1] + (q.cy || 0), p[2], c[3] || 30]; S.db = 1; for (const m of S.scene.children) if (m !== S.f.root) m.visible = !q.grey; };

  G3D.def('c3:151', { len: Q.LEN, hold: 1, R: Q.BLOOM, at: -(PRE + SONG.BATTLE), mus: { seq: [['Mew.s Theme', PRE]], get bed() { return iPakken(BED) ? BED : ''; } }, fig: 2, models: ['mew'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(K, T, S); return S; },
    act(S, t, o) { const W = dbg(); S.db = 0; for (const m of S.scene.children) m.visible = true; if (W.MEWP) return poseDbg(S, t, W.MEWP); stage(S, W.MEWT != null ? W.MEWT : t, 0); if (W.MEWC) { S.db = 2; S.dbc = W.MEWC; } if (W.MEWH) for (const n of W.MEWH.split(',')) if (S[n]) S[n].visible = false; if (W.MEWK) W.MEWK(S, t); },
    shots: SHOTS });

  /* ---------- Lydene: lydsengen (stedets egne lyder: natta, lykta, det usynlige, hjertet og utslaget, klippet av Jazz sine naturlyder i pakken med
     work/raids3d/mew/lyd/bed.py) følger filmens klokke. Uten den går plassholderne under (pakkens angrepslyder og dype toner). Tekstlinja har korte blipp. ---------- */
  const BED = 'sfx/natur/mew_intro.mp3', iPakken = f => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !!(m && m.sfx) && Object.values(m.sfx).indexOf(f) >= 0; } catch (_) { return false; } };
  const LINE = 'So rare, some call it a mirage.', CPS = 20, LT0 = 1.3, LOUT = 4.5;
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.mwtekst = () => { if (hasT()) { let k = 0; for (let i = 0; i < LINE.length; i++) { if (LINE[i] === ' ') continue; if (k++ % 2 === 0) tone(i % 5 === 0 ? 1175 : 988, i / CPS, 0.04, 0.05, 'square'); } } return []; };
  X.snd.mwluft = () => { pks('Mist', 0.1, { rate: 0.5, len: 8, fade: 4 }); return []; };
  X.snd.mwvann = k => { pks('Aqua Ring', 0.12 + 0.05 * (k || 0), { rate: 0.75, len: 2.4, fade: 1.6 }); return []; };
  X.snd.mwplask = () => { pks('Splash', 0.1, { rate: 1.2, len: 0.7, fade: 0.4 }); return [12]; };
  X.snd.mwpuff = k => { if (hasT()) tone(k ? 520 : 260, 0, k ? 0.07 : 0.14, 0.035, 'sine', k ? 880 : 110); return [10]; };
  X.snd.mwvis = () => { pks('Heal Bell', 0.2, { rate: 1.0, len: 1.8, fade: 1.2 }); return [20, 30, 20]; };   /* runde 2 (Jazz: «lyden ved tranformasjon kan endres»): klokker, ikke angrepslyden Transform */
  X.snd.mwpil = () => { pks('Teleport', 0.2, { rate: 1.15, len: 0.8, fade: 0.4 }); return [30]; };
  /* hjertet: et dypt slag og etterslaget (sub under 60 Hz, og en overtone så det høres i en telefon); k = hvilket slag (0–7), sterkere for hvert */
  X.snd.mwhjerte = k => { k = k || 0; if (hasT()) { const v = 0.16 + 0.022 * k; tone(54, 0, 0.42, v, 'sine', 34); tone(108, 0, 0.2, v * 0.3, 'triangle', 70); tone(46, 0.35, 0.36, v * 0.6, 'sine', 30); tone(92, 0.35, 0.16, v * 0.18, 'triangle', 60); } return [40 + 8 * k, 180, 25 + 5 * k]; };
  X.snd.mwlad = () => { pks('Cosmic Power', 0.24, { rate: 0.8, len: 1.0, fade: 0.4 }); return [15, 15, 15, 15, 15]; };
  X.snd.mwut = () => { pks('Psychic', 0.5, { rate: 0.7, len: 2.6, fade: 1.8 }); pks('Heal Bell', 0.16, { rate: 0.8, len: 2.4, fade: 1.6 }); if (hasT()) { tone(40, 0, 2.0, 0.3, 'sine', 24); tone(80, 0, 0.9, 0.11, 'triangle', 40); } return [220, 40, 180]; };
  X.sfx.push('Mist', 'Aqua Ring', 'Teleport', 'Cosmic Power', 'Psychic', 'Heal Bell');
  const CUES = [[0.3, 'mwluft'], [LT0, 'mwtekst'], [4.7, 'mwvann', 0], [6.42, 'mwpuff', 0], [7.7, 'mwvann', 1], [Q.DIP + 0.1, 'mwvann', 1], [Q.WARM, 'mwvis'], [Q.LAMP, 'mwpuff', 1], [Q.GAP - 0.04, 'mwpuff', 0], [Q.GAP + 0.1, 'mwpil']]
    .concat(Q.PULSE.map((q, i) => [q, 'mwhjerte', i]), [[Q.SWELL, 'mwlad'], [Q.BLOOM, 'mwut'], [Q.BLOOM, 'cry']]);

  /* ---------- Filmen i CINE: lyset, det som tegnes oppå, navnet og lydene ---------- */
  const SKIN = { bg: '#0b0610', top: '#ff9ad2', bot: '#5a2a58', cap: '#ffc8e6', grad: ['#fff4fa', '#ffb0dc', '#e86ab0'], lv: '#ffe2f2', ink: [14, 6, 16] };
  const lineDraw = (x, t) => { const a = t - LT0; if (a < 0 || t > LOUT + 0.4) return; const f = C.fontN(), n = min(LINE.length, floor(a * CPS) + 1), n0 = t > LOUT ? floor((t - LOUT) / 0.4 * LINE.length) : 0; if (n0 >= n) return;
    x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = `${f[1]}12px ${f[0]}`; const ws = [...LINE].map(c => x.measureText(c).width + 1), Wd = ws.reduce((p, q) => p + q, 0) - 1; let xx = Math.round(128 - Wd / 2);
    x.fillStyle = '#d6ecec'; for (let i = 0; i < n; i++) { if (i >= n0) x.fillText(LINE[i], xx, 176); xx += ws[i]; } };
  const lookOf = (P, q, k) => { const b = V2() ? 1 : 0, g = VER() === 3 ? 1 : 0; P.bloom = 0.42 - 0.08 * b + 0.22 * g; P.bloomT = 0.5 + 0.1 * b - 0.1 * g; P.vig = (q == null ? 0.5 : q) * (0.7 - 0.35 * b); P.vigc = '#010206'; P.grain = 0.03; P.grade = { tint: '#eaf0ff', sat: 1.05, con: 1.02, lift: b ? '#040a10' : '#020409', exp: 1.0 + 0.1 * b }; };
  const glows = (S, t, P, M, own, li) => { const cp = K.camPos(), zf = 0.5 / Math.tan((S.fov || 40) * RAD / 2);
    { const v = G3D.view(), L = S.LU.uLife.value, tl = S.LU.uTeal.value.x, pk = min(1.6, (L.x > 30 ? 1 : L.x / 30) * L.z); if (abs(v.pitch) < 0.5) { if (tl > 0.02) C.blob(256, v.y + 4, 330, '#16c8b0', 0.075 * tl, 1, 0.14); if (pk > 0.02) { C.blob(256, v.y + 2, 340, '#ff3c8c', 0.11 * pk, 1, 0.2); C.blob(256, v.y - 30, 300, '#c82c8c', 0.05 * pk, 1, 0.5); } } }
    /* lykta: en liten, tett glød rundt flammen */
    { const p = K.proj(LANT[0], LANT[1] + 0.02, LANT[2]), d = max(0.5, Math.hypot(cp.x - LANT[0], cp.y - LANT[1], cp.z - LANT[2])), px = 384 * zf / d; if (p.z < 1 && li > 0.01) { C.blob(p.x, p.y, min(26, max(3, 0.09 * px)), S.pkl ? '#ffd6ea' : '#ffe2a8', 0.55 * min(1, li), 1); C.blob(p.x, p.y, min(110, max(10, 0.5 * px)), S.pkl ? '#ff5aa8' : '#ff8a30', 0.13 * min(1.2, li), 1); } }
    /* Mews eget lys: tett rundt brystet, i takt med hjertet */
    if (M && own > 0.02) { const p = K.proj(M[0], M[1] + 0.05, M[2]), d = max(0.5, Math.hypot(cp.x - M[0], cp.y - M[1], cp.z - M[2])), px = 384 * zf / d; if (p.z < 1) { C.blob(p.x, p.y, min(60, max(4, 0.42 * px)), '#ff6aa8', 0.22 * min(1.4, own), 1); C.blob(p.x, p.y, min(200, max(14, 1.7 * px)), '#ff3c8c', 0.08 * min(1.4, own), 1); } } };
  X.reg('c3:151', { spid: 151, skin: SKIN, get cues() { return iPakken(BED) ? [[LT0, 'mwtekst'], [Q.BLOOM, 'cry']] : CUES; }, roar: () => -99,
    look(S, t, P, q) { if (S.db === 1) { P.vig = 0; return; } lookOf(P, q.vig); },
    over: (x, t, o) => { if (dbg().MEWP) return false; lineDraw(x, t); return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Mew', cap: 'Mythical Pokémon', skin: SKIN })); },
    fx(S, t, P, q) { if (S.db === 1) return; const M = S.M; glows(S, t, P, M && (t >= Q.PULSE[0] - 0.3 || (VER() === 3 && t >= Q.WARM + 0.5)) ? M.p : null, M ? M.own : 0, S.li || 0);
      if (t > Q.GAP + 0.05 && t < Q.PULSE[0] + 0.45) for (let k = 0; k < 14; k++) { const tt = t - 0.03 * k; if (tt < Q.GAP + 0.05) break; const pp = posAt(tt), p = K.proj(pp[0], pp[1], pp[2]), fd = 1 - sm5((t - Q.PULSE[0]) / 0.45); if (p.z < 1) C.blob(p.x, p.y, 5.5 - 0.3 * k, k ? '#ff7ab8' : '#ffd0e6', 0.5 * (1 - k / 14) * fd, 1); }
      /* utslaget: lufta slår ut fra den som en ring, og fargene brytes i kanten */
      { const u = t - Q.BLOOM; if (u >= 0 && u < 0.9 && M) { const p = K.proj(M.p[0], M.p[1], M.p[2]); if (p.z < 1) { const sk = P.shock || (P.shock = []); sk.push({ x: p.x, y: p.y, r: 20 + u * 760, w: 30 + 60 * u, a: 26 * (1 - u / 0.9) }); } P.rgb = 0.9 * (1 - u / 0.9); } } } });

  /* ---------- Arenaen i kampen ('c3:151a'): lagunen slik filmen sluttet. Mew svever over vannet til høyre for midten, med åpent, mørkt vann og ingenting rett bak, og din
     Pokémon står i baugen av kanoen ved den slukte lykta. Skogen puster rosa i hjertets takt, øynene i mørket blunker, og fiskene peker mot den. Når stedet slår til
     («draws strength from the land!»), går ett hjerteslag ut over vannet og opp i trærne. I raseriet lyser alt sterkere. Uten 3D (ingen pakke) er kampen som før. ---------- */
  if (typeof ARENA !== 'undefined' && G3D.src) ARENA.def(151, { yh: 196, use: [], pose: { cz: 1, k: 1.3, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 230); gr.addColorStop(0, '#03040a'); gr.addColorStop(0.7, '#0a0e1a'); gr.addColorStop(1, '#04050a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 232);
      for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,90,160,${(0.15 + 0.5 * rnd(i, 5)).toFixed(2)})`; g.fillRect(floor(512 * rnd(i, 1)), floor(40 + 170 * rnd(i, 2)), 1, 1 + floor(3 * rnd(i, 3))); }
      const gf = g.createLinearGradient(0, 230, 0, 384); gf.addColorStop(0, '#05070c'); gf.addColorStop(1, '#020306'); g.fillStyle = gf; g.fillRect(0, 230, 512, 154); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Psychic']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(151, { home: [HOME[0], 0, HOME[2]], foe: [377, 244], me: [190, 372], models: [], edge: null, env: ENV,
    cam: f => ({ fv: CAMM[6], cp: CAMM.slice(0, 3), kq: 0.02, tg: CAMM.slice(3, 6) }),
    place(K, T, fig) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); return S; },
    dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT - 0.45 : -1, fh = o.fh == null ? 99 : o.fh, fk = fh < 3 ? Math.exp(-fh * 2.6) : 0;
      stage(S, Q.LEN + 6 + t, 1, { fa, rg, fk }); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]); late(S, t, [S.cp[0], S.cp[1], S.cp[2], S.tg[0], S.tg[1], S.tg[2], S.fv]); S.rg = rg; S.fk = fk; S.zap = fa >= 0 ? Math.exp(-fa * 1.6) : 0; S.fov = S.fv; },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, fk = S3.fk || 0, zap = S3.zap || 0, br = 0.5 + 0.5 * sin(TAU * As.t / 2.38);
      C.lightSet({ amb: C.blend('#8a7aa2', '#a070a0', rg), sat: 1, lift: '#05040a', lights: [{ col: '#ff8ac4', a: 0.12 + 0.08 * br + 0.2 * zap + 0.14 * rg, h: 0.5 }, { col: '#7fd0ff', a: 0.06, h: 0.3 }], rim: [{ col: '#ff7ab8', dx: 0.3, dy: -1, a: 0.6 + 0.2 * rg + 0.3 * zap }, { col: '#8fd8ff', dx: -0.6, dy: -0.4, a: 0.25 + 0.4 * fk }],
        me: { amb: '#5c5878', sat: 0.96, lights: [{ col: '#ff9ccc', a: 0.14 + 0.25 * zap, h: 0.6, top: 1 }], rim: [{ col: '#ff7ab8', dx: 0.5, dy: -0.8, a: 0.5 }] } });
      C.contact(As.me[0], As.me[1] - 3, 56 * As.mk, { a: 0.4, col: '#020308', sy: 0.2 });
      glows(S3, As.t, P, [HOME[0], HOME[1] - 0.1, HOME[2]], 0.32 + 0.16 * br + 0.4 * zap + 0.3 * rg, 0);
      lookOf(P, 0.42 + 0.1 * rg); if (zap > 0.5) P.sh = (P.sh || 0) + 0.8 * zap; } });
})();
