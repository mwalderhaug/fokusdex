'use strict';
/* Fokusdex – Moltres (146): bare KAMPARENAEN i 3D (arenaløftet, bolk B, bygget av Fable 15.12 etter work/raids3d/arena_fable_B.md og work/FABLE.md).
   Hentes av G3C.load(146) (kroken arn1) med c3/fx.js foran. Introen er fortsatt sprite-filmen; dette er stedet en 3D-intro senere bygges i.
   'c3:146a'  Toppen av Mt. Ember i skumringen. En steinrygg av mørk lavastein med glødende årer, som faller bratt av på begge sider og går videre mot selve toppen
              til venstre, der krateret gløder og røyken driver. Bak ryggen ligger tre lag av fjell, hvert høyere og disigere, med lava som renner ned sidene. Moltres svever over ryggen med skyggen på steinen. Himmelen brenner: skyene er mørke røykkropper
              med flammer på undersiden, over en smal, rød stripe av horisont, og det mørkner mot fiolett øverst. Bak ham er himmelen mørkest, så den gule fuglen
              står klart. Det er ikke noe skyhav under: bare dypet og disen. Glør stiger fra årene, aske daler, og det brenner i to sprekker på ryggen.
              Stedet slår til: bakken bryter opp under din Pokémon. Fase 2 er utbruddet: lavaen stiger i årene (de blir brede og lyse), krateret kaster lava og
              glør, røyksøylen vokser, asken tetner, og himmelen blir rødere.
   1 enhet ≈ 0,4 m. Der han svever er origo, ryggen er y = 0. Kameraet ser mot −z og litt mot +x. Vinden kommer fra venstre.
   Uten pakken hentes aldri denne fila, så det enkle stedet står som før. Det som er bygget og valgene: work/raids3d/arena_fable_B_status.md. */
(() => {
  if (typeof G3D === 'undefined' || typeof CINE === 'undefined' || typeof G3C === 'undefined' || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, hit, rnd, hex } = K, CO = K.GLSL.COMMON;
  const ID = 146, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const ringVis = (R, on) => { R.front.o3.visible = on; if (R.rusk) R.rusk.o3.visible = on; };

  /* ---------- Stedet i tall ---------- */
  const CAM = { cp: [-9.6, 3.6, 23.2], tg: [-3.6, 1.0, 0], fv: 36, kq: 0.02 }, AIM = [377, 222];   /* ryggen under ham ligger 24 piksler under føttene: han svever */
  const WIND = [0.9, 0.3];
  const fpx = 192 / Math.tan(CAM.fv * PI / 360), FW = (() => { const a = Math.atan2(-CAM.cp[0], CAM.cp[2]) - Math.atan((AIM[0] - 256) / fpx); return [sin(a), -cos(a)]; })(), AZ0 = Math.atan2(FW[0], -FW[1]);
  const at = (xs, D) => { const r = (xs - 256) / fpx * D; return [CAM.cp[0] + FW[0] * D - FW[1] * r, CAM.cp[2] + FW[1] * D + FW[0] * r]; };
  const PEAK = at(176, 330), PKH = 118, PKY = -46, CRATER = [PEAK[0], PKY + PKH, PEAK[1]];   /* toppen: kjeglens fot, høyde, og kraterets munning */
  /* Jevn støy i to mål (til terrenget, regnet én gang). */
  const vn = (x, z, sd) => { const xi = floor(x), zi = floor(z), fx = x - xi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz), h = (i, j) => rnd(i * 57 + j * 131, sd); return mix(mix(h(xi, zi), h(xi + 1, zi), u), mix(h(xi, zi + 1), h(xi + 1, zi + 1), u), v); };
  /* Ryggens høyde i (fram, til siden) sett fra kameraet: flat der de to står, bratt ned på begge sider, og stigende mot toppen langt framme til venstre. */
  const ridgeH = (fw, lt) => { const c = -0.16 * max(fw - 30, 0) + 4 * sin(fw * 0.021 + 1), W = 12.5 + 3 * sin(fw * 0.045) - 4 * sm5((fw - 40) / 60), d = max(abs(lt - c) - W, 0), n1 = vn(fw * 0.11, lt * 0.11, 3), n2 = vn(fw * 0.37, lt * 0.37, 5);
    return -Math.pow(d, 1.22) * 1.15 * (0.8 + 0.5 * n1) + (n1 - 0.5) * 2.6 * min(1, d / 4 + 0.1) + (n2 - 0.5) * 0.6 * min(1, d / 3 + 0.25) - 26 * sm5((fw - 62) / 70) + 2.2 * (vn(fw * 0.06, 7, 9) - 0.5) * sm5((fw - 34) / 20); };
  /* Ryggene bak: tre lag fjell på tvers av blikket, hvert høyere og disigere enn det foran. [avstand, fot, høyde, frø]. De dykker bak Moltres, så himmelen der er fri. */
  const LAYERS = [[100, -26, 22, 11], [170, -20, 40, 23], [265, -10, 60, 37]];
  const layerH = (L, lt) => { const [D, y0, amp, sd] = L, u = lt / D, k = Math.pow(1 - abs(2 * vn(u * 3.1 + sd, sd, sd) - 1), 1.4) * 0.7 + 0.3 * vn(u * 9 + 3, sd, sd + 1) + 0.12 * vn(u * 31, sd, sd + 2);
    return y0 + amp * k * (1 - 0.72 * Math.exp(-Math.pow((u - 0.205) / 0.16, 2))); };

  /* ---------- GLSL ---------- */
  /* Himmelen i skumringen: fiolett øverst, vinrød i midten, og en smal rød og oransje stripe i horisonten. Skyene er mørke røykkropper som brenner på undersiden
     (n3 flimrer oppover: flammene). uSk = (raseriet: rødere, driften, flimmeret, retningen mot Moltres: der er himmelen mørk og uten skyer). uCr = gløden over krateret. */
  const SKYFN = `uniform sampler2D uTex; uniform vec4 uSk, uCr;
float clDen(float u, float e){ float n1 = texture2D(uTex, vec2(u * .3, e * 1.4 + .1)).r, n2 = texture2D(uTex, vec2(u * .85 + n1 * .14, e * 3.4 - uSk.z * .15)).g; return smoothstep(.45, .68, n1 * .7 + n2 * .44 - pow((e - .17) * 3.1, 2.)); }
vec3 skyCol(vec3 d, float bias){ float e = d.y, az = atan(d.x, -d.z), rg = uSk.x, eh = max(e, 0.), u = az * 1.5 + uSk.y;
  vec3 zen = mix(vec3(.075, .05, .14), vec3(.11, .03, .05), rg), mid = mix(vec3(.36, .10, .15), vec3(.50, .085, .06), rg), hor = mix(vec3(.96, .36, .10), vec3(1., .25, .05), rg);
  vec3 col = mix(mid, zen, smoothstep(.05, .4, eh)); col = mix(hor, col, smoothstep(0., .085, eh));
  float da = mod(az - uSk.w + 3.14159265, 6.2831853) - 3.14159265, calm = 1. - .85 * exp(-da * da / .03) * smoothstep(.3, .02, eh);
  float n3 = texture2D(uTex, vec2(u * 2.4 + uSk.z * .3, eh * 8. - uSk.z * 2.), bias).b, n2 = texture2D(uTex, vec2(u * .85, eh * 3.4), bias).g;
  float cl = clDen(u, eh) * smoothstep(.02, .07, eh) * calm, below = clDen(u, max(eh - .035, 0.)) * smoothstep(.02, .07, eh - .035);
  float fire = cl * (1. - below) * (.55 + .9 * n3) * (1.25 + .7 * rg) + cl * smoothstep(.62, .9, n3) * .25;
  vec3 body = mix(vec3(.085, .05, .09), vec3(.22, .075, .095), n2) * (1. + .5 * rg), flame = mix(vec3(.86, .20, .04), vec3(1., .78, .28), smoothstep(.55, 1.15, fire));
  col = mix(col, mix(body, flame, clamp(fire, 0., 1.)), cl * .96);
  col *= mix(1., .55, (1. - calm) * smoothstep(.02, .2, eh));                                                         /* mørkt bak ham */
  { float dc = mod(az - uCr.x + 3.14159265, 6.2831853) - 3.14159265; col += vec3(1., .34, .07) * uCr.z * exp(-dc * dc / (uCr.w * uCr.w) - pow((e - uCr.y) / (uCr.w * 1.6), 2.)) * (.6 + .6 * n3); }
  /* fjellrygger langt borte, svarte mot stripa, og dypet under */
  float r1 = .012 + .03 * texture2D(uTex, vec2(az * .27 + .2, .13), bias).r; col = mix(col, vec3(.05, .025, .04), (1. - smoothstep(r1 - .003, r1 + .002, e)) * .92);
  if (e < 0.) col = mix(vec3(.05, .025, .04), vec3(.11, .04, .045), exp(e * 5.));
  return col; }`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_SKY = `varying vec3 vW;
${CO}
${SKYFN}
void main(){ gl_FragColor = vec4(skyCol(normalize(vW - cameraPosition), 0.), 1.); }`;
  /* Ryggen: mørk lavastein, ru og i lag, med årer av lava (to størrelser) som pulserer og renner. uVn = (bredden og styrken: stiger i fase 2, pulsen, _, _).
     uCf = stedets brudd (x, z, radius, styrke): årene der flammer opp i en ring. Himmelen gir kantlys fra horisonten. */
  const FS_RDG = `varying vec3 vW, vN; uniform sampler2D uTex; uniform vec4 uVn, uCf, uSd[2];
${CO}
vec3 ramp(float x){ vec3 c = vec3(.028, .006, .002); c = mix(c, vec3(.4, .028, .0), smoothstep(0., .3, x)); c = mix(c, vec3(.98, .24, .02), smoothstep(.24, .6, x)); c = mix(c, vec3(1., .66, .14), smoothstep(.56, .92, x)); return mix(c, vec3(1., .95, .72), smoothstep(.9, 1.35, x)); }
void main(){ vec3 N = normalize(vN); vec2 p = vW.xz; float n1 = texture2D(uTex, p * .021).r, n2 = texture2D(uTex, p * .083).g, n3 = texture2D(uTex, p * .31 + vW.y * .1).b;
  vec3 alb = mix(vec3(.050, .040, .046), vec3(.115, .085, .085), n2 * .6 + .4 * n3) * (.75 + .5 * n1); alb = mix(alb, alb * 1.5, smoothstep(.4, .9, N.y) * .5);
  /* årene: fugene mellom store flak av stein (hovedårene) og mindre flak inni (sideårene, bare noen steder) */
  vec3 c1 = voro(p * .075 + (vec2(n1, n2) - .5) * 1.1), c2 = voro(p * .21 + (vec2(n2, n1) - .5) * .8); float j1 = c1.y - c1.x, j2 = c2.y - c2.x, w = uVn.x;
  float flt = smoothstep(.5, .85, N.y), a1 = (1. - smoothstep(w * .012, w * .034, j1)) * mix(step(.45, fract(c1.z * 5.3)), 1., max(flt, uVn.x - 1.)), a2 = (1. - smoothstep(w * .014, w * .04, j2)) * smoothstep(.56 - .2 * (uVn.x - 1.), .7, n1) * flt;   /* på de bratte sidene: bare noen av hovedårene (lavaelver), flere i utbruddet */
  float flow = .7 + .3 * sin(c1.z * 40. + j1 * 30. - uTime * 1.6), vein = max(a1, a2 * .75) * flow;
  float df = length(p - uCf.xy), brk = uCf.w * exp(-pow((df - uCf.z) / 3.5, 2.)); vein = min(vein * (1. + 1.5 * brk) + brk * max(a1, a2) * .8, 1.3);
  float halo = max((1. - smoothstep(w * .02, w * .16, j1)) * mix(step(.45, fract(c1.z * 5.3)), 1., max(flt, uVn.x - 1.)), (1. - smoothstep(w * .02, w * .12, j2)) * smoothstep(.56 - .2 * (uVn.x - 1.), .7, n1) * flt) * (.35 + .35 * uVn.y);
  vec3 V = normalize(cameraPosition - vW); float sh = 1.; for (int i = 0; i < 2; i++) { vec2 q = (p - uSd[i].xy) * vec2(1., 1.6); sh *= 1. - uSd[i].w * exp(-dot(q, q) / (uSd[i].z * uSd[i].z)); }
  vec3 col = alb * (uShC * (.7 + .3 * N.y) + uKeyC * max(dot(N, uKey), 0.)) * sh + alb * uRimC * pow(1. - max(dot(N, V), 0.), 3.) * .5 * uRimK;
  col += alb * vec3(1., .36, .08) * halo * 1.3 + ramp(.3 + .5 * vein * (.7 + .3 * uVn.y)) * vein;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Reserven i 2D ---------- */
  const scene2 = S => { const g = C.g, t = S.t, gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, '#140c22'); gr.addColorStop(0.6, '#5c1a26'); gr.addColorStop(0.92, '#c8481a'); gr.addColorStop(1, '#f06a1c'); g.fillStyle = gr; g.fillRect(0, 0, 512, 160);
    for (let i = 0; i < 7; i++) { const x = ((rnd(i, 61) * 700 + t * (3 + 3 * rnd(i, 62))) % 760) - 120, y = 30 + 80 * rnd(i, 63), w = 110 + 70 * rnd(i, 64); if (abs(x - 377) < 90) continue; C.blob(x, y, w, '#1c0e1a', 0.8, 0, 0.3); C.blob(x, y + w * 0.12, w * 0.8, '#ff6a1a', 0.4, 1, 0.14); }
    const gf = g.createLinearGradient(0, 156, 0, 384); gf.addColorStop(0, '#2a1416'); gf.addColorStop(0.3, '#1a0c0e'); gf.addColorStop(1, '#0c0608'); g.fillStyle = gf; g.fillRect(0, 156, 512, 228);
    C.lightSet({ amb: '#f0dcd4', sat: 1, lift: '#1a0a10', lights: [{ col: '#ff8a3a', a: 0.2, h: 0.5 }], rim: [{ col: '#ff9a4a', dx: 1, dy: -1, a: 0.5 }] });
    C.contact(S.foe[0], S.foe[1] + 22, 70 * S.fk, { a: 0.4, col: '#050203', sy: 0.14 }); C.contact(S.me[0], S.me[1] - 3, 60 * S.mk, { a: 0.5, col: '#050203', sy: 0.2 }); };
  /* Foran figurene: glør og aske nær linsa. */
  const front2 = S => { const rg = S.p2 || 0; C.parts('ember', { n: 10 + floor(12 * rg), seed: 14, cols: ['#fff2c0', '#ffb040', '#ff6a1a'], a: 0.8, spd: 0.9 + 0.6 * rg, z: [0.7, 1], wind: 0.5, size: 1.1 });
    C.parts('ash', { n: 12 + floor(26 * rg), seed: 23, cols: ['#2a2022', '#4a3a3a', '#6a5a58'], a: 0.6 + 0.3 * rg, spd: 1.1 + 0.5 * rg, z: [0.6, 1], wind: 0.5 + 0.4 * rg }); };
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 150, use: [], pose: { cz: 1.075, k: 1.08, km: 1.9 }, scene: scene2, front: front2,
    ev: { enter: { len: 0.7, cues: [[0, 'thud']] }, field: { len: 1.5, cues: [[0, 'rumble'], [0.42, 'hit'], [0.42, 'sfx', 'Eruption']] }, rage: { len: 1.9, cues: [[0, 'rumble'], [0.5, 'boom'], [0.5, 'sfx', 'Eruption'], [0.75, 'cry']] } } });

  /* ---------- Stedet i 3D ---------- */
  X.arena(ID, { home: [0, 0, 0], foe: AIM, me: [190, 372], models: [], edge: null, env: { rim: '#ff8a4a', glow: '#ff5a14', fog: '#2a1016', glowH: 14, ink: '#14080c' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
      const SU = S.SU = { uTex: F.U.uTex, uSk: K.uv(V4(0, 0, 0, AZ0 + Math.atan((377 - 256) / fpx))), uCr: K.uv(V4(Math.atan2(PEAK[0] - CAM.cp[0], -(PEAK[1] - CAM.cp[2])), 0.2, 0.3, 0.1)) };
      S.sky = add(new T.Mesh(new T.SphereGeometry(600, 40, 24), K.shader(VS_W, FS_SKY, Object.assign({}, SU), { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      /* Ryggen: et rutenett sett fra kameraet (fram og til siden), løftet etter ridgeH. */
      { const NF = 84, NL = 64, P = [], I = []; for (let i = 0; i <= NF; i++) { const fw = -24 + 330 * Math.pow(i / NF, 1.5); for (let j = 0; j <= NL; j++) { const lt = (j / NL * 2 - 1) * (70 + fw * 0.7); P.push(CAM.cp[0] + FW[0] * fw - FW[1] * lt, ridgeH(fw, lt), CAM.cp[2] + FW[1] * fw + FW[0] * lt); } }
        for (let i = 0; i < NF; i++) for (let j = 0; j < NL; j++) { const a = i * (NL + 1) + j, b = a + NL + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals();
        S.RU = { uTex: F.U.uTex, uVn: K.uv(V4(1, 0.5, 0, 0)), uCf: K.uv(V4(0, 0, 0, 0)), uSd: K.uv([0, 1].map(() => V4(0, 0, 1, 0))) }; S.ridge = add(new T.Mesh(g, K.shader(VS_W, FS_RDG, S.RU, { side: T.DoubleSide }))); }
      /* Lagene av rygger bak: en fjellside per lag (kammen øverst, foten trukket mot oss), med de samme årene: på de bratte sidene blir de til lava som renner ned. */
      S.layers = LAYERS.map(L => { const N = 110, P = [], I = [], D = L[0], half = D * 1.5; for (let i = 0; i <= N; i++) { const lt = (i / N * 2 - 1) * half, h = layerH(L, lt), a = [CAM.cp[0] + FW[0] * D - FW[1] * lt, CAM.cp[2] + FW[1] * D + FW[0] * lt], dn = D * 0.34;
          P.push(a[0], h, a[1], a[0] - FW[0] * dn * 0.45, h * 0.35 + L[1] * 0.65 - 6, a[1] - FW[1] * dn * 0.45, a[0] - FW[0] * dn, L[1] - 30, a[1] - FW[1] * dn); }
        for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 3; I.push(a, a + 1, b, b, a + 1, b + 1); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); return add(new T.Mesh(g, S.ridge.material)); });
      /* Toppen med krateret (motorens vulkan, som hos Groudon): lavaen renner nedover sidene, sterkere i utbruddet (uEr). */
      S.peak = add(K.volcano({ r: 165, h: PKH, seed: 7, crater: 0.08, a: '#120a0e', b: '#2c1a1c' })); S.peak.position.set(PEAK[0], PKY, PEAK[1]);
      /* Lufta: glør fra årene, aske som daler, røyken fra krateret (lyst nedenfra), ild i to sprekker på ryggen, og lavaen krateret kaster i fase 2. */
      S.embers = F.korn('glor', { n: 150, seed: 3, kilde: { p: [CAM.cp[0] + FW[0] * 40, -1, CAM.cp[2] + FW[1] * 40], r: [40, 1.5, 34], form: 'boks' }, fart: { dir: [0.16, 1, 0.05], v: [2.2, 6.5], spre: 0.4 }, g: -1.6, liv: [3.5, 7.5], str: [0.05, 0.15], turb: [0.9, 0.4, 0.5, 0.5], vind: [WIND[0] * 1.6, 0, WIND[1] * 1.6], naer: [3, 8], t0: -40 });
      S.embers2 = F.korn('glor', { n: 90, seed: 13, kilde: { p: [CAM.cp[0] + FW[0] * 130, -18, CAM.cp[2] + FW[1] * 130], r: [150, 6, 50], form: 'boks' }, fart: { dir: [0.16, 1, 0.05], v: [6, 15], spre: 0.35 }, g: -3, liv: [4, 8], str: [0.3, 0.8], turb: [2.4, 0.2, 0.4, 0.5], vind: [WIND[0] * 5, 0, WIND[1] * 5], t0: -40 });
      S.ash = F.korn('aske', { n: 140, seed: 5, felt: [40, 18, 40], str: [0.03, 0.1], vind: [WIND[0] * 2.4, 0, WIND[1] * 2.4], a: 0.8 });
      S.plume = F.slor('royk', { n: 16, seed: 7, kilde: [CRATER[0], CRATER[1] - 4, CRATER[2]], r0: 14, opp: 16, brems: 3.4, spre: 0.24, str: [16, 30], liv: [9, 15], tg: 3, vind: [WIND[0] * 22, 0, WIND[1] * 22], tv: 1.5, hot: '#ff5a14', hotk: 5, alb: 0.5, a: 0.86, naer: [30, 90], t0: -40 });
      S.fires = [[238, 46, 5.5], [494, 40, 5]].map(([xs, D, len], i) => { const p = at(xs, D), q = at(xs + 22, D + len); return F.ild({ linje: [[p[0], -0.2, p[1]], [q[0], -0.2, q[1]]], n: 7, bredde: 0.8, hoyde: 2.4, vind: [WIND[0] * 1.5, 0, WIND[1] * 1.5], seed: 4 + i * 3, royk: { n: 6, a: 0.5 }, glor: { n: 26 } }); });
      S.bombs = F.korn('glor', { n: 110, seed: 20, loop: 0, kilde: { p: CRATER, r: [9, 1, 9], form: 'skive' }, fart: { dir: [0.1, 1, 0.05], v: [34, 78], spre: 0.42 }, g: 26, drag: 0.08, liv: [2.4, 4.6], str: [0.9, 2.6], strekk: 0.05, kjol: 0.8, glo: 1.3, t0: -1e5 });
      return S; },
    dress(S, K_, T, fig, m) { const F = S.fx; S.mp = [m.x, m.z]; const q = [m.x * 0.82 + 1.5, 0, m.z * 0.82 - 1]; S.fp = q;
      S.fgn = F.korn('glor', { n: 70, seed: 31, loop: 0, kilde: { p: q, r: [1.4, 0.1, 1.4], form: 'skive' }, fart: { dir: [0, 1, 0], v: [7, 17], spre: 0.5 }, g: 30, drag: 0.2, liv: [0.9, 1.9], str: [0.04, 0.13], strekk: 0.05, kjol: 1.1, glo: 1.1, gulv: 0, t0: -1e5 });
      S.fring = F.ring('glod', { p: q, R: 11, hoyde: 3, tf: 1, t0: 1e9, nr: 90 }); },
    state(S, t, o, st) { const F = S.fx, U = K.U(), SU = S.SU, c = CAM.cp, { p2, fT, rT } = st, rg = sm5(p2), out = rT < 1e8 ? rT : -1, fa = fT < 98 ? fT - 0.42 : -1, pu = 0.5 + 0.5 * sin(t * 0.8) * sin(t * 0.31 + 1);
      F.bilde(t); K.far(2600); S.sky.position.set(c[0], c[1], c[2]);
      /* Utbruddet (fase 2): krateret kaster lava første gang 0,5 s inn, og så i byger. */
      let er = 0, t0e = -1e5; if (out >= 0.5) { const tt = out - 0.5, P = 3.3, k = floor(tt / P), a = tt - k * P; t0e = t - a; er = Math.exp(-a / 0.9); }
      S.bombs.t0(t0e); S.peak.material.uniforms.uEr.value = 0.3 + 0.9 * rg + 0.3 * er;
      SU.uSk.value.set(rg, t * 0.0028, t * 0.05, SU.uSk.value.w);   /* uten rest: et sprang fra 1 til 0 ville gitt et rykk i skyene og flammene */ SU.uCr.value.z = 0.3 + 0.1 * pu + 0.5 * rg + 0.9 * er; SU.uCr.value.w = 0.1 + 0.05 * rg;
      /* Stedets lys: skumring. Himmelen i horisonten er nøkkellyset (lavt, rødt, fra venstre og bakfra), fiolett i skyggene, og årene lyser steinen selv. */
      U.uKey.value.set(-0.55, 0.3, -0.75).normalize(); U.uKeyC.value.setRGB(0.9 + 0.3 * rg + 0.5 * er, 0.42 + 0.1 * er, 0.2); U.uShC.value.setRGB(0.36 + 0.1 * rg, 0.24, 0.36 - 0.12 * rg);
      U.uRim.value.set(-0.4, 0.1, -0.9).normalize(); U.uRimC.value.setRGB(1, 0.5 + 0.1 * er, 0.24); U.uRimK.value = 1 + 0.6 * rg; U.uGlow.value = 0.5 + 0.5 * rg; U.uFog.value.set(260, 1900, 0.9); U.uFogC.value.setRGB(0.17 + 0.1 * rg, 0.062, 0.085 - 0.03 * rg);
      S.RU.uVn.value.set(1 + 1.3 * (out < 0 ? 0 : eo(seg(out, 0.5, 3.2))), pu * (1 - 0.5 * rg) + rg, 0, 0);
      S.RU.uCf.value.set(S.fp[0], S.fp[2], fa >= 0 ? 1 + 12 * eo(c01(fa / 0.8)) : 0, fa >= 0 && fa < 3 ? 1.6 * (1 - fa / 3) : 0); S.fgn.t0(fa >= 0 ? t - fa : -1e5); S.fring.t0(fa >= 0 ? t - fa : 1e9); ringVis(S.fring, fa >= 0 && fa < 8);
      S.RU.uSd.value[0].set(0, 0, 3.6, 0.45); S.RU.uSd.value[1].set(S.mp[0], S.mp[1], 4.4, 0.4);
      S.ash.sett({ a: 0.6 + 0.4 * rg }); S.plume.sett({ a: 0.86 });
      F.lys(0, [CRATER[0], CRATER[1], CRATER[2]], '#ff6a1c', 150, 3 + 3 * rg + 6 * er); F.lys(1, S.fp, '#ffb060', 14, fa >= 0 ? 3 * Math.exp(-fa / 0.5) : 0); F.lys(2, [0, 2, 4], '#ff8a3a', 14, 0.7 + 0.5 * rg);
      S.rg = rg; S.fa = fa; S.pu = pu; S.er = er; },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, pu = S3.pu || 0, er = S3.er || 0, fa = S3.fa == null ? -1 : S3.fa, zf = fa >= 0 ? Math.exp(-fa / 0.4) : 0;
      /* Lyset på de to: skumring. Rødt og oransje fra horisonten og årene nedenfra, fiolett i skyggene, og en glødende kant fra venstre. */
      C.lightSet({ amb: C.blend('#f2dfd8', '#ffd0b8', rg), sat: 1.03, lift: C.blend('#1c0c18', '#200808', rg), lights: [{ col: '#ff8a3a', a: 0.2 + 0.06 * pu + 0.14 * rg + 0.12 * er, h: 0.55 }],
        rim: [{ col: '#ffa050', dx: 1, dy: -0.4, a: 0.5 + 0.25 * rg + 0.2 * er }],
        me: { amb: C.blend('#e4d0cc', '#ffd0a0', min(1, zf)), lights: [{ col: '#ff8a3a', a: 0.22 + 0.5 * zf, h: 0.6 }], rim: [{ col: '#ffa050', dx: 1, dy: -0.4, a: 0.5 + 0.4 * zf }] } });
      P.heat = 0.5 + 0.25 * pu + 0.9 * rg; P.heatY = 200; P.heatUp = 90; P.heatDn = 70;
      P.bloom = 0.3 + 0.1 * rg + 0.1 * er; P.bloomT = 0.62; P.vig = 0.3; P.vigc = '#0a0306'; P.grain = 0.03; P.grade = { sat: 1.05, con: 1.05, exp: 1 };
      if (zf > 0.4) P.sh = (P.sh || 0) + 1.6 * zf; if (er > 0.5) P.sh = (P.sh || 0) + 1.1 * (er - 0.5); } });
})();
