'use strict';
/* Fokusdex – Heatran (485): bare KAMPARENAEN i 3D (arenaløftet, bolk B, bygget av Fable 15.12 etter work/raids3d/arena_fable_B.md og work/FABLE.md).
   Hentes av G3C.load(485) (kroken arn1) med c3/fx.js foran. Introen er fortsatt sprite-filmen; dette er stedet en 3D-intro senere bygges i.
   'c3:485a'  Inne i Stark Mountain: et magmakammer. Heatran står på en helle av basalt (toppene av sekskantede søyler, med glød i fugene) som ligger som en øy i
              lavasjøen. Bak sjøen står veggen av basaltsøyler som orgelpiper, lyst nedenfra av lavaen og mørk oppover, og lavafall renner ned mellom dem til venstre
              og helt til høyre (aldri bak ham). Lyset har en grunn: lavaen lyser alt nedenfra, og noen få kalde stråler av dagslys faller inn gjennom røyken fra
              sprekker i taket. Glør stiger, røyken driver, og lufta flimrer av varme.
              Stedet slår til: bakken bryter opp under din Pokémon. Fase 2 (Mega Heatran) er utbruddet: lavaen stiger rundt hella, fugene i gulvet åpner seg i en ring
              ut fra ham, lavaen spruter opp i sjøen, fallene svulmer, og dampen fra ryggen hans driver over stedet.
   1 enhet ≈ 0,4 m. Der han står er origo, hellas topp er y = 0, lavaen ligger 2,4 under (0,9 i fase 2). Kameraet ser mot −z og litt mot +x.
   Uten pakken hentes aldri denne fila, så det enkle stedet står som før. Det som er bygget og valgene: work/raids3d/arena_fable_B_status.md. */
(() => {
  if (typeof G3D === 'undefined' || typeof CINE === 'undefined' || typeof G3C === 'undefined' || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, hit, rnd, hex } = K, CO = K.GLSL.COMMON;
  const ID = 485, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const ringVis = (R, on) => { R.front.o3.visible = on; if (R.rusk) R.rusk.o3.visible = on; };

  /* ---------- Stedet i tall ---------- */
  const CAM = { cp: [-9.6, 3.4, 23.2], tg: [-3.6, 1.2, 0], fv: 36, kq: 0.02 }, AIM = [377, 198];
  const LY0 = -2.4, LY1 = -0.9;                 /* lavaens høyde, og hvor høyt den stiger i fase 2 */
  const fpx = 192 / Math.tan(CAM.fv * PI / 360), FW = (() => { const a = Math.atan2(-CAM.cp[0], CAM.cp[2]) - Math.atan((AIM[0] - 256) / fpx); return [sin(a), -cos(a)]; })();
  const at = (xs, D) => { const r = (xs - 256) / fpx * D; return [CAM.cp[0] + FW[0] * D - FW[1] * r, CAM.cp[2] + FW[1] * D + FW[0] * r]; };
  const PC = [-6, 11], prad = a => 21.5 * (1 + 0.16 * sin(3 * a + 1.2) + 0.09 * sin(7 * a + 0.4) + 0.05 * sin(13 * a + 2));   /* hella: midten og omrisset */
  const FALLS = [[150, 95, 8, 0], [240, 97, 6.4, 1], [503, 93, 7.4, 2]].map(([xs, D, w, i]) => ({ p: at(xs, D), w, i }));   /* lavafallene: [x i bildet, avstand, bredde] */
  const ERUPT = [[212, 62], [472, 54], [150, 84]].map(([xs, D]) => at(xs, D));                                               /* der lavaen spruter i fase 2 */

  /* ---------- GLSL ---------- */
  const VS_W = `varying vec3 vW, vN; varying vec2 vUv; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vUv = uv; gl_Position = projectionMatrix * viewMatrix * w; }`;
  /* Mørket i kammeret: nesten svart, med et rødt skjær i høyde med sjøen. */
  const FS_SKY = `varying vec3 vW; uniform vec4 uHt;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float e = d.y; gl_FragColor = vec4(mix(vec3(.022, .008, .006), vec3(.20, .05, .016) * (1. + .6 * uHt.x), exp(-abs(e + .02) * 9.)), 1.); }`;
  /* Lyset fra et utbrudd (uEr: x, z, styrke, rekkevidde) på alt som står i nærheten. */
  const ERL = `uniform vec4 uEr[2]; vec3 erLys(vec3 w, vec3 N){ vec3 s = vec3(0.); for (int i = 0; i < 2; i++) { vec3 d = vec3(uEr[i].x, uLavaY + 3., uEr[i].y) - w; float r = dot(d, d); s += vec3(1., .5, .16) * uEr[i].z * (.35 + .65 * max(dot(N, normalize(d)), 0.)) / (1. + r / (uEr[i].w * uEr[i].w)); } return s; }`;
  /* Hella: toppene av basaltsøyler (celler med mørke fuger), sot og aske i gropene, og glød i noen av fugene. uCr = (ringen som åpner fugene ut fra ham: radius,
     styrke, _, puls). uCf = (stedets brudd: x, z, radius, styrke). Kanten gløder av lavaen under. vK = 1 er sidene: søyler lyst nedenfra. */
  const VS_PLT = `attribute float aK; varying vec3 vW, vN; varying float vK; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vK = aK; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_PLT = `varying vec3 vW, vN; varying float vK; uniform sampler2D uTex; uniform vec4 uCr, uCf, uHt;
${CO}
${ERL}
vec3 ramp(float x){ vec3 c = vec3(.028, .006, .002); c = mix(c, vec3(.4, .028, .0), smoothstep(0., .3, x)); c = mix(c, vec3(.98, .24, .02), smoothstep(.24, .6, x)); c = mix(c, vec3(1., .66, .14), smoothstep(.56, .92, x)); return mix(c, vec3(1., .95, .72), smoothstep(.9, 1.35, x)); }
void main(){ vec3 N = normalize(vN); vec2 p = vW.xz; float n1 = texture2D(uTex, p * .04).r, n2 = texture2D(uTex, p * .19).g;
  if (vK > .5) { float h = clamp((vW.y - uLavaY) / 4., 0., 1.), st = texture2D(uTex, vec2(atan(p.y + 11., p.x + 6.) * 3.3, vW.y * .05)).b;
    vec3 col = vec3(.05, .05, .058) * (.6 + .7 * st) * uShC * 2. + ramp(.75 * (1. - h) * (.6 + .5 * st)) * (1. - h) * (1. + uHt.x) * .9; gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); return; }
  vec3 v = voro(p * .5 + (n1 - .5) * .6); float jd = v.y - v.x, joint = 1. - smoothstep(.015, .06, jd), id = v.z;
  vec3 alb = mix(vec3(.050, .052, .060), vec3(.095, .095, .105), id) * (.8 + .4 * n2); alb = mix(alb, vec3(.03, .028, .03), smoothstep(.55, .8, n1) * .6);
  float dr = length(p), open = uCr.y * (1. - smoothstep(uCr.x - 6., uCr.x, dr)), base = step(.62, fract(id * 7.3 + n1 * .6)) * .55;
  float df = length(p - uCf.xy), brk = uCf.w * exp(-pow((df - uCf.z) / 3., 2.)) + uCf.w * .6 * (1. - smoothstep(0., uCf.z, df));
  float om = smoothstep(.35, .6, texture2D(uTex, p * .06 + 2.3).g + .25 * fract(id * 3.1));
  float hot = min(joint * (base * (.7 + .3 * sin(uTime * 1.3 + id * 30.)) + open * om * (.55 + .3 * sin(uTime * 1.7 + id * 20.)) + brk * .9), 1.);
  float halo = (1. - smoothstep(.0, .34, jd)) * (open * .5 + brk * .6 + base * .25);
  vec3 col = alb * (uShC * 1.6 + uKeyC * max(dot(N, uKey), 0.)) + alb * erLys(vW, N) + ramp(.3 + .5 * hot) * hot + vec3(1., .3, .05) * halo * om * .22;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Basaltsøylene (sekskantede staver, én geometri, mange): mørk stein med loddrette riller, lyst nedenfra av lavaen (uGlow, uGlowH) og av utbruddene, med en kald
     kant ovenfra der dagslyset når ned. */
  const VS_COL = `varying vec3 vW, vN, vO; varying float vS; void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); vO = position; vS = fract(instanceMatrix[3][0] * .37 + instanceMatrix[3][2] * .73); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_COL = `varying vec3 vW, vN, vO; varying float vS; uniform sampler2D uTex; uniform vec4 uHt;
${CO}
${ERL}
void main(){ vec3 N = normalize(vN); float st = texture2D(uTex, vec2(vS * 3. + atan(vO.z, vO.x) * .5, vW.y * .035)).b, top = smoothstep(.6, .9, N.y);
  vec3 alb = mix(vec3(.050, .052, .062), vec3(.10, .10, .115), vS) * (.7 + .5 * st);
  float hh = max(vW.y - uLavaY, 0.), gl = exp(-hh / uGlowH) * (.3 + .7 * max(N.z * .8 + .35, 0.)) * (1. - top);
  vec3 col = alb * (uShC * (.7 + .5 * top) + uKeyC * max(dot(N, uKey), 0.) * 1.4) + alb * uLavaC * uGlow * gl * 5.5 + alb * erLys(vW, N) * 3.;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Lavafallene: et bånd som renner (vUv.y nedover), lysest i midten, med mørkere klumper som følger med, og bredere og lysere i fase 2 (uHt.x). */
  const FS_FALL = `varying vec3 vW; varying vec2 vUv; uniform sampler2D uTex; uniform vec4 uHt; uniform float uSd;
${CO}
void main(){ float x = vUv.x * 2. - 1., y = 1. - vUv.y, w = .8 + .18 * uHt.x + .1 * sin(y * 9. + uSd * 7.);
  float n = texture2D(uTex, vec2(x * .22 + uSd, y * .9 - uTime * (.42 + .1 * uSd))).g, n2 = texture2D(uTex, vec2(x * .6 + uSd * 3., y * 2.6 - uTime * .8)).b;
  float a = (1. - smoothstep(w * .7, w, abs(x) + (n - .5) * .3)) * smoothstep(0., .05, y), t = (.62 + .5 * (1. - abs(x) / w) - .5 * smoothstep(.5, .8, n) + .2 * n2) * (1. + .25 * uHt.x);
  vec3 c = vec3(.028, .006, .002); c = mix(c, vec3(.4, .028, .0), smoothstep(0., .3, t)); c = mix(c, vec3(.98, .24, .02), smoothstep(.24, .6, t)); c = mix(c, vec3(1., .66, .14), smoothstep(.56, .92, t)); c = mix(c, vec3(1., .95, .72), smoothstep(.9, 1.35, t));
  if (a < .02) discard; gl_FragColor = vec4(mix(c, uFogC, fogK(vW) * .5) * a, a); }`;

  /* ---------- Reserven i 2D ---------- */
  const scene2 = S => { const g = C.g, t = S.t, gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#0a0403'); gr.addColorStop(0.36, '#2a0c06'); gr.addColorStop(0.44, '#c8501a'); gr.addColorStop(0.5, '#3a1208'); gr.addColorStop(1, '#0e0605'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
    for (let i = 0; i < 16; i++) { const x = i * 34 + 6 * rnd(i, 3), h = 60 + 90 * rnd(i, 4); g.fillStyle = i % 2 ? '#140a09' : '#1c0e0b'; g.fillRect(x, 150 - h, 30, h); }
    C.blob(170, 110, 26, '#ffb040', 0.8, 1, 3.2); C.blob(256, 168, 300, '#ff6a1a', 0.3 + 0.05 * sin(t * 2), 1, 0.12);
    C.lightSet({ amb: '#e8c8b8', sat: 1, lift: '#1a0806', lights: [{ col: '#ff8a3a', a: 0.4, h: 0.6 }], rim: [{ col: '#ff9a4a', dx: 0, dy: -1, a: 0.6 }] });
    C.contact(S.foe[0], S.foe[1] + 2, 70 * S.fk, { a: 0.6, col: '#050202', sy: 0.16 }); C.contact(S.me[0], S.me[1] - 3, 60 * S.mk, { a: 0.6, col: '#050202', sy: 0.2 }); };
  /* Foran figurene: glør nær linsa, og aske når lavaen stiger. */
  const front2 = S => { const rg = S.p2 || 0; C.parts('ember', { n: 12 + floor(14 * rg), seed: 14, cols: ['#fff2c0', '#ffb040', '#ff6a1a'], a: 0.8, spd: 1.0 + 0.6 * rg, z: [0.7, 1], wind: 0.3, size: 1.1 });
    if (rg > 0.02) C.parts('ash', { n: 20, seed: 23, cols: ['#2a201e', '#4a3834'], a: 0.8 * rg, spd: 1.5, z: [0.6, 1], wind: 0.5 }); };
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 150, use: [], pose: { cz: 1.1, k: 1.1, km: 1.9 }, scene: scene2, front: front2,
    ev: { enter: { len: 0.7, cues: [[0, 'thud']] }, field: { len: 1.5, cues: [[0, 'rumble'], [0.42, 'hit'], [0.42, 'sfx', 'Eruption']] }, rage: { len: 1.9, cues: [[0, 'rumble'], [0.5, 'boom'], [0.5, 'sfx', 'Lava Plume'], [0.75, 'cry']] } } });

  /* ---------- Stedet i 3D ---------- */
  X.arena(ID, { home: [0, 0, 0], foe: AIM, me: [190, 372], models: [], edge: null, env: { rim: '#ff9a4a', glow: '#ff5a14', fog: '#1c0907', glowH: 24, y: LY0, ink: '#1a0a08' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
      const HU = S.HU = { uTex: F.U.uTex, uHt: K.uv(V4(0, 0, 0, 0)), uEr: K.uv([0, 1].map(() => V4(0, 0, 0, 14))) }, sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, HU), o);
      S.sky = add(new T.Mesh(new T.SphereGeometry(600, 24, 16), sh(VS_W, FS_SKY, {}, { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      /* Lavasjøen (bakkematerialet lava fra motoren, som hos Groudon). */
      S.lava = add(K.lava({ size: 1400, k: 16, cell: 84 })); S.lava.position.y = LY0; S.lava.material.uniforms.uLive.value = 1; S.lava.material.uniforms.uCool.value = 0.2;
      /* Hella: en flat øy med ujevnt omriss; toppen er søyletopper, sidene er søyler ned i lavaen. */
      { const P = [], Kk = [], I = [], n = 72; P.push(PC[0], 0, PC[1]); Kk.push(0);
        for (let i = 0; i < n; i++) { const a = i / n * TAU, r = prad(a); P.push(PC[0] + cos(a) * r, 0, PC[1] + sin(a) * r); Kk.push(0); }
        for (let i = 0; i < n; i++) I.push(0, 1 + (i + 1) % n, 1 + i);
        const b = P.length / 3; for (let i = 0; i < n; i++) { const a = i / n * TAU, r = prad(a); P.push(PC[0] + cos(a) * r, 0, PC[1] + sin(a) * r, PC[0] + cos(a) * r * 1.03, -5, PC[1] + sin(a) * r * 1.03); Kk.push(1, 1); }
        for (let i = 0; i < n; i++) { const p = b + i * 2, q = b + ((i + 1) % n) * 2; I.push(p, q, p + 1, p + 1, q, q + 1); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aK', new T.BufferAttribute(new Float32Array(Kk), 1)); g.setIndex(I); g.computeVertexNormals();
        S.PU = { uCr: K.uv(V4(0, 0, 0, 0)), uCf: K.uv(V4(0, 0, 0, 0)) }; S.plat = add(new T.Mesh(g, sh(VS_PLT, FS_PLT, S.PU, { side: T.DoubleSide }))); }
      /* Basaltsøylene: veggen bak sjøen i tre rader (lavere foran, høyere bak, med åpninger der fallene kommer), klynger til venstre og høyre, og stubber i sjøen. */
      { const L = [], put = (x, z, r, h) => L.push([x, z, r, h]);
        for (let row = 0; row < 3; row++) for (let xs = -170; xs < 700; xs += 15 + 5 * row) { const k = floor(xs * 3 + row * 100), D = 100 + 16 * row + 8 * rnd(k, 1), p = at(xs + 7 * rnd(k, 2), D), nearFall = false; const behind = xs > 290 && xs < 470; put(p[0], p[1], 3.6 + 1.6 * rnd(k, 3), (row === 0 ? 16 + 20 * rnd(k, 4) : row === 1 ? 38 + 30 * rnd(k, 5) : 72 + 40 * rnd(k, 6)) * (behind && row === 0 ? 0.7 : 1)); }
        for (let i = 0; i < 26; i++) { const xs = i < 13 ? -40 + 150 * rnd(i, 11) : 505 + 120 * rnd(i, 12), D = 44 + 48 * rnd(i, 13), p = at(xs, D); put(p[0], p[1], 2.6 + 1.6 * rnd(i, 14), 6 + 22 * rnd(i, 15) * (D / 70)); }
        for (let i = 0; i < 12; i++) { const p = at(120 + 420 * rnd(i, 21), 50 + 40 * rnd(i, 22)); if (Math.hypot(p[0], p[1]) < 30) continue; put(p[0], p[1], 2.2 + 1.2 * rnd(i, 23), 1.2 + 2.6 * rnd(i, 24)); }
        const g = new T.CylinderGeometry(1, 1, 1, 6, 1).translate(0, 0.5, 0), m = new T.InstancedMesh(g, sh(VS_COL, FS_COL, {}), L.length), d = new T.Object3D();
        L.forEach((q, i) => { d.position.set(q[0], -6, q[1]); d.scale.set(q[2], q[3] + 6, q[2]); d.rotation.y = rnd(i, 31) * 1.05; d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.instanceMatrix.needsUpdate = true; S.cols = add(m); }
      /* Lavafallene: bånd fra mørket og ned i sjøen, vendt mot oss. */
      S.falls = FALLS.map(f => { const h = 86, m = add(new T.Mesh(new T.PlaneGeometry(f.w, h).translate(0, h / 2, 0), sh(VS_W, FS_FALL, { uSd: K.uv(0.31 + f.i * 0.37) }, Object.assign(K.blend.soft(), { side: T.DoubleSide }))), 5); m.position.set(f.p[0], LY0 - 1, f.p[1]); m.rotation.y = Math.atan2(CAM.cp[0] - f.p[0], CAM.cp[2] - f.p[1]); return m; });
      /* Dagslyset gjennom røyken: noen få kalde stråler på skrå ned fra sprekker i taket (aldri bak ham). */
      S.rays = add(K.beams(5, i => { const p = at([96, 176, 238, 486, 530][i], [70, 96, 60, 74, 100][i]); return { p: [p[0] - 9, 27 + 5 * rnd(i, 2), p[1] - 4], d: [0.3, -1, 0.14], l: 31, w: 2.4 + rnd(i, 3) * 2, w1: 7 + 4 * rnd(i, 4), b: 0, s: rnd(i, 5) }; }, { c: '#bcd0f0', a: 0.55, core: 0.15, rise: 0.5 }), 6);
      /* Lufta: glør som stiger fra sjøen, røyk fra to steder i sjøen, dampen fra ryggen hans (fase 2), og lavaen som spruter (fase 2). */
      S.embers = F.korn('glor', { n: 120, seed: 3, kilde: { p: [CAM.cp[0] + FW[0] * 60, LY0, CAM.cp[2] + FW[1] * 60], r: [70, 0.3, 44], form: 'boks' }, fart: { dir: [0.05, 1, 0], v: [1.4, 4.2], spre: 0.5 }, liv: [3, 6.5], str: [0.05, 0.15], t0: -40 });
      S.smoke = [at(118, 76), at(520, 70)].map((p, i) => F.slor('royk', { n: 10, seed: 5 + i, kilde: [p[0], LY0 + 1, p[1]], r0: 5, opp: 5, brems: 2.4, spre: 0.24, str: [5, 9], liv: [7, 11], vind: [1.2, 0, 0.3], hot: '#ff5a14', hotk: 4, alb: 0.5, a: 0.7, t0: -40 }));
      S.steam = F.slor('damp', { n: 14, seed: 9, kilde: [-0.5, 6.2, -1], r0: 2, opp: 3.4, brems: 1.4, spre: 0.3, str: [2.2, 4.4], liv: [3, 5.5], vind: [-4.4, 0, 0.6], farge: '#f0d8c8', skygge: '#7a4a3a', a: 0.5, t0: 1e9 });
      S.er = ERUPT.map((p, i) => ({ p, P: 3.1 + 0.7 * i, K: F.korn('glor', { n: 70, seed: 20 + i, loop: 0, kilde: { p: [p[0], LY1, p[1]], r: [1.6, 0.2, 1.6], form: 'skive' }, fart: { dir: [0, 1, 0], v: [13, 30], spre: 0.32 }, g: 30, drag: 0.15, liv: [1.3, 2.6], str: [0.14, 0.4], strekk: 0.05, kjol: 1.0, glo: 1.2, gulv: LY1, t0: -1e5 }) }));
      return S; },
    dress(S, K_, T, fig, m) { const F = S.fx; S.mp = [m.x, m.z]; const q = [m.x * 0.82 + 1.5, 0, m.z * 0.82 - 1]; S.fp = q;
      S.fgn = F.korn('glor', { n: 70, seed: 31, loop: 0, kilde: { p: q, r: [1.4, 0.1, 1.4], form: 'skive' }, fart: { dir: [0, 1, 0], v: [7, 17], spre: 0.5 }, g: 30, drag: 0.2, liv: [0.9, 1.9], str: [0.04, 0.13], strekk: 0.05, kjol: 1.1, glo: 1.1, gulv: 0, t0: -1e5 });
      S.fring = F.ring('glod', { p: q, R: 11, hoyde: 3, tf: 1, t0: 1e9, nr: 90 }); },
    state(S, t, o, st) { const F = S.fx, U = K.U(), HU = S.HU, c = CAM.cp, { p2, fT, rT } = st, rg = sm5(p2), out = rT < 1e8 ? rT : -1, rise = out < 0 ? 0 : eo(seg(out, 0.6, 3.6)), ly = mix(LY0, LY1, rise), fa = fT < 98 ? fT - 0.42 : -1;
      F.bilde(t); K.far(1800); S.sky.position.set(c[0], c[1], c[2]);
      /* Lavaen: nivået, varmen og lyset den kaster opp. */
      const pu = 0.5 + 0.5 * sin(t * 0.9) * sin(t * 0.37 + 1), lu = S.lava.material.uniforms; S.lava.position.y = ly; lu.uHeat.value = 1.12 + 0.1 * pu + 0.45 * rg; lu.uBri.value = 0.92 + 0.22 * rg; lu.uCool.value = 0.2 * (1 - rg);
      U.uLavaY.value = ly; U.uGlow.value = 0.85 + 0.15 * pu + 0.6 * rg; U.uGlowH.value = 22 + 16 * rg; HU.uHt.value.x = rg;
      U.uKey.value.set(-0.3, 0.9, -0.14).normalize(); U.uKeyC.value.setRGB(0.2, 0.25, 0.34); U.uShC.value.setRGB(0.2 + 0.1 * rg, 0.1 + 0.03 * rg, 0.075); U.uRim.value.set(0, -0.5, -0.8).normalize(); U.uRimK.value = 1;
      U.uFog.value.set(mix(120, 90, rg), mix(900, 600, rg), 0.9); U.uFogC.value.setRGB(0.11 + 0.07 * rg, 0.037 + 0.016 * rg, 0.024);
      /* Fase 2: fugene åpner seg i en ring ut fra ham (0,5–2,4 s), fallene svulmer, og lavaen spruter i sjøen: hvert sted i sin takt, det første 0,7 s inn. */
      S.PU.uCr.value.set(out < 0 ? 0 : 4 + 46 * eo(seg(out, 0.5, 2.4)), out < 0 ? 0 : sm5(seg(out, 0.45, 0.9)), 0, 0);
      let n = 0; for (const e of S.er) { if (out < 0.7) { e.K.t0(-1e5); continue; } const tt = out - 0.7, k = floor(tt / e.P), t0 = k * e.P + (k ? 0.5 * e.P * rnd(k, 50 + n) : 0.25 * n), a = tt - t0; e.K.t0(a >= 0 ? t - a : -1e5); if (n < 2) { HU.uEr.value[n].set(e.p[0], e.p[1], a >= 0 ? 2.2 * Math.exp(-a / 0.6) : 0, 16); } n++; }
      if (out < 0.7) { HU.uEr.value[0].z = 0; HU.uEr.value[1].z = 0; }
      /* Stedet slår til: bakken bryter opp under din Pokémon: fugene der lyser opp i en ring, lava og glør kastes opp, og lyset slår opp på alt rundt. */
      S.PU.uCf.value.set(S.fp[0], S.fp[2], fa >= 0 ? 1 + 12 * eo(c01(fa / 0.8)) : 0, fa >= 0 && fa < 3 ? 1.6 * (1 - fa / 3) : 0); S.fgn.t0(fa >= 0 ? t - fa : -1e5); S.fring.t0(fa >= 0 ? t - fa : 1e9); ringVis(S.fring, fa >= 0 && fa < 8);
      if (fa >= 0 && fa < 3) HU.uEr.value[1].set(S.fp[0], S.fp[2], 3 * Math.exp(-fa / 0.5), 12);
      S.steam.t0(out >= 0 ? t - out + 0.9 : 1e9); S.steam.o3.visible = out >= 0.9; for (const q of S.smoke) q.sett({ a: 0.7 + 0.2 * rg });
      S.rays.material.uniforms.uA.value = 0.55 * (1 - 0.45 * rg);
      S.embers.u.uOrg.value.y = ly;
      F.lys(0, [c[0] + FW[0] * 50, ly + 1, c[2] + FW[1] * 50], '#ff7a2a', 70, 1.5 + 0.8 * rg + 0.2 * pu); F.lys(1, S.fp, '#ffb060', 14, fa >= 0 ? 3 * Math.exp(-fa / 0.5) : 0); F.lys(2, [0, 3, 2], '#ff8a3a', 12, 0.9 + 0.5 * rg);
      S.rg = rg; S.fa = fa; S.pu = pu; S.out = out; S.ly = ly; },
    scene(As, S3, sn, q) { const P = q.P, t = As.t, rg = S3.rg || 0, pu = S3.pu || 0, fa = S3.fa == null ? -1 : S3.fa, zf = fa >= 0 ? Math.exp(-fa / 0.4) : 0;
      /* Lyset på de to: mørkt, varmt rom; lavaen lyser dem nedenfra og gir en glødende kant, og dagslyset gir en kald kant ovenfra. Bruddet under din egen lyser den opp. */
      C.lightSet({ amb: C.blend('#e6cfc4', '#f0c0a0', rg), sat: 1.02, lift: '#1a0806', lights: [{ col: '#ff8a3a', a: 0.34 + 0.08 * pu + 0.2 * rg, h: 0.62 }, { col: '#cfdcf4', a: 0.1 * (1 - rg), h: 0.4, top: 1 }],
        rim: [{ col: '#ffa050', dx: 0, dy: -1, a: 0.55 + 0.25 * rg }, { col: '#cfdcf4', dx: 0.6, dy: 1, a: 0.3 * (1 - 0.6 * rg) }],
        me: { amb: C.blend('#dcc4b8', '#ffd0a0', min(1, zf)), lights: [{ col: '#ff8a3a', a: 0.3 + 0.5 * zf, h: 0.6 }], rim: [{ col: '#ffa050', dx: 0, dy: -1, a: 0.5 + 0.4 * zf }] } });
      C.contact(As.foe[0], As.foe[1] + 2, 72 * As.fk, { a: 0.7, col: '#050202', sy: 0.15 }); C.contact(As.me[0], As.me[1] - 3, 62 * As.mk, { a: 0.65, col: '#050202', sy: 0.2 });
      /* Gløden der fallene går i sjøen. */
      for (const f of FALLS) { const s = K.proj(f.p[0], (S3.ly == null ? LY0 : S3.ly) + 1.5, f.p[1]); if (s.z < 1) { C.blob(s.x, s.y, 26 + 8 * rg, '#ff7a2a', 0.34 + 0.06 * sin(t * 5 + f.i * 2), 1, 0.6); C.blob(s.x, s.y, 9, '#ffe0a0', 0.5, 1, 0.6); } }
      P.heat = 0.9 + 0.3 * pu + 1.1 * rg; P.heatY = 176; P.heatUp = 110; P.heatDn = 70;
      P.bloom = 0.34 + 0.12 * rg; P.bloomT = 0.6; P.vig = 0.34; P.vigc = '#080201'; P.grain = 0.03; P.grade = { sat: 1.05, con: 1.06, exp: 1 };
      if (zf > 0.4) P.sh = (P.sh || 0) + 1.6 * zf; } });
})();
