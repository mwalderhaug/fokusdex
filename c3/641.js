'use strict';
/* Fokusdex – Tornadus (641): bare KAMPARENAEN i 3D (arenaløftet, bolk B, bygget av Fable 15.12 etter work/raids3d/arena_fable_B.md og work/FABLE.md).
   Hentes av G3C.load(641) (kroken arn1) med c3/fx.js foran. Introen er fortsatt sprite-filmen; dette er stedet en 3D-intro senere bygges i.
   'c3:641a'  Inne i et uvær i lufta. Det er ingen bakke: under oss ligger et skylag som jager sidelengs, og Tornadus svever på skya si med skyggen på laget.
              Rundt står skyveggene, mørke nederst og blekere der lyset siver inn oppe til venstre, og de dreier sakte rundt oss. Foran ham er laget revet opp, og
              langt der nede ligger havet, mørkt, med et tynt glimt. Vinden kommer fra ham: regnet står på skrå, og skodda flyr forbi i flak. Lyn glimter inne i veggene.
              Stedet slår til: et vindkast fra ham, og skodda piskes mot din Pokémon. Fase 2: bildet skjæres sidelengs i bånd, veggene river seg løs og jager forbi
              hverandre, en trakt skrur seg ned fra skydekket gjennom hullet mot havet, det mørkner, og lynene blir grønne og kommer tett.
   1 enhet ≈ 0,4 m. Der han svever er origo, skylaget er y = 0, havet ligger 260 under. Kameraet ser mot −z og litt mot +x. Vinden kommer fra høyre (fra ham).
   Uten pakken hentes aldri denne fila, så det enkle stedet står som før. Det som er bygget og valgene: work/raids3d/arena_fable_B_status.md. */
(() => {
  if (typeof G3D === 'undefined' || typeof CINE === 'undefined' || typeof G3C === 'undefined' || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, hit, rnd, hex } = K, CO = K.GLSL.COMMON;
  const ID = 641, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const pulse = (a, up, dn) => a < 0 ? 0 : a < up ? sm5(a / up) : Math.exp(-(a - up) / dn);

  /* ---------- Stedet i tall ---------- */
  const CAM = { cp: [-9.6, 3.4, 23.2], tg: [-3.6, 1.0, 0], fv: 36, kq: 0.02 }, AIM = [377, 224];   /* skylaget under ham ligger 26 piksler under skya hans */
  const SEA = 260, WIND = [-0.94, 0.34];        /* vinden: fra høyre i bildet og litt mot oss */
  const fpx = 192 / Math.tan(CAM.fv * PI / 360), FW = (() => { const a = Math.atan2(-CAM.cp[0], CAM.cp[2]) - Math.atan((AIM[0] - 256) / fpx); return [sin(a), -cos(a)]; })(), AZ0 = Math.atan2(FW[0], -FW[1]);
  const at = (xs, D) => { const r = (xs - 256) / fpx * D; return [CAM.cp[0] + FW[0] * D - FW[1] * r, CAM.cp[2] + FW[1] * D + FW[0] * r]; };
  const FNAZ = AZ0 + Math.atan((250 - 256) / fpx);   /* retningen mot trakta (i gløtten mellom de to) */

  /* ---------- GLSL ---------- */
  /* Uværet som en funksjon av retningen. Veggene: store former som dreier sakte (uW.x), blomkål foran som går fortere (uW.y), lyst der lyset siver inn oppe til
     venstre og mørkt nederst og til høyre. uW.w = skjæret (fase 2): himmelen deles i bånd som jager forbi hverandre. uFl = lyn inne i veggene (retning, høyde,
     styrke, bredde). uFn = trakta: (retning, hvor langt ned den har nådd, styrke, dreining). uP.x = raseriet (mørkere og grønnere). */
  const SKYFN = `uniform sampler2D uTex; uniform vec4 uW, uFl[3], uFn, uP; uniform vec3 uFlC;
float h1s(float x){ return fract(sin(x * 91.7 + 3.1) * 43758.5453); }
/* Trakta: en søyle som skrur seg, bredest i taket og smal mot havet, med mørk le-side og striper som går rundt. Foten står på havet langt borte (e = FOT), i sprut. */
vec3 funnel(vec3 col, float e, float az, vec3 gl, float bias){ if (uFn.z < .001) return col; const float FOT = -.042;
  float ce = uFn.x + .03 * sin(e * 7. + uTime * .6) * smoothstep(.5, -.05, e) + .01 * sin(e * 23. - uTime * 1.7), w = .011 + .12 * pow(max(e + .02, 0.), 1.45);
  float x = (mod(az - ce + 3.14159265, 6.2831853) - 3.14159265) / w, bot = max(uFn.y, FOT), tip = smoothstep(bot - .004, bot + .03, e);
  if (abs(x) < 1.25 && tip > 0.) { float st = texture2D(uTex, vec2(x * .22 + e * 1.3 - uTime * .55, e * 2.4 + uTime * .9), bias).g, st2 = texture2D(uTex, vec2(x * .5 - uTime * .9, e * 7. + uTime * 1.6), bias).b;
    float a = (1. - smoothstep(.72, 1.05 + .2 * st2, abs(x))) * tip * uFn.z * (.82 + .18 * st);
    vec3 fc = mix(mix(vec3(.05, .07, .07), vec3(.24, .30, .28), .5 - .5 * x), vec3(.34, .42, .38), smoothstep(.55, .9, st) * (.6 - .4 * x)) * (.7 + .5 * st2);
    col = mix(col, fc + gl * .3, a); }
  float down = smoothstep(FOT + .2, FOT, uFn.y), dx = (mod(az - uFn.x + 3.14159265, 6.2831853) - 3.14159265) / .05, sp = exp(-dx * dx) * exp(-pow((e - FOT) / .011, 2.)) * down * uFn.z;
  return col + vec3(.42, .5, .48) * sp * (.6 + .4 * texture2D(uTex, vec2(az * 9. - uTime * .8, uTime * .6), bias).r); }
vec3 skyCol(vec3 d, float bias){ float e = d.y, az = atan(d.x, -d.z), bd = floor(e * 15. + 9.), sh = uW.w * (h1s(bd) - .5) * (.4 + .6 * step(.35, h1s(bd + 7.)));
  float u1 = az * 1.3 + uW.x + sh, u2 = az * 2.3 + uW.y + sh * 1.8, eh = max(e, -.06);
  float n1 = texture2D(uTex, vec2(u1 * .26, eh * .95 + uW.z), bias).r, n2 = texture2D(uTex, vec2(u2 * .56 + n1 * .2, eh * 2.7 - uW.z * 2.), bias).g, n3 = texture2D(uTex, vec2(u2 * 1.9, eh * 7.5 + uW.z * 5.), bias).b;
  float lit = pow(max(dot(normalize(d), normalize(vec3(-.52, .6, -.6))), 0.), 2.2), den = smoothstep(.28, .74, n1 * .6 + n2 * .5), up = smoothstep(.0, .5, eh);
  vec3 dark = mix(vec3(.075, .105, .115), vec3(.036, .052, .05), uP.x), light = mix(vec3(.56, .64, .62), vec3(.30, .40, .33), uP.x);
  vec3 col = mix(dark, light, clamp((1. - den) * (.3 + .7 * n2) * (.4 + 1.1 * lit) + .3 * lit + .1 * n3 * up, 0., 1.));
  col *= mix(.62, 1., smoothstep(-.02, .16, eh)) * (1. - .35 * up * (1. - lit));                                  /* mørk fot, og mørkere mot taket bort fra lyset */
  vec3 gl = vec3(0.); for (int i = 0; i < 3; i++) { float da = mod(az - uFl[i].x + 3.14159265, 6.2831853) - 3.14159265, de = (e - uFl[i].y) / (uFl[i].w * .7); gl += uFlC * uFl[i].z * exp(-da * da / (uFl[i].w * uFl[i].w) - de * de); }
  col += gl * (.15 + 1.2 * n2 * n2 + .4 * (1. - den));
  col = funnel(col, e, az, gl, bias);
  /* skytoppene langt borte stikker opp over horisonten, så den aldri er en rett strek */
  float rdg = .008 + .034 * texture2D(uTex, vec2(az * .8 + uW.y * .4, .71), bias).g; col = mix(uFogC * (.9 + .5 * n3), col, smoothstep(rdg - .007, rdg + .005, e));
  return col; }`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_SKY = `varying vec3 vW;
${CO}
${SKYFN}
void main(){ gl_FragColor = vec4(skyCol(normalize(vW - cameraPosition), 0.), 1.); }`;
  /* Skylaget under oss: toppene jager sidelengs i tre størrelser (uDk.xy), med relieff mot lyset. Laget slutter i en flosset kant et stykke bak ham: der ser vi
     ned på havet ${SEA} enheter under, krapp sjø med skumstriper og et glimt av himmelen. uHole = (retningen framover, hvor langt fram kanten ligger). uSd = skyggene. */
  const VS_DECK = `varying vec3 vW; varying float vH; uniform sampler2D uTex; uniform vec4 uHole, uDk, uSd[2]; uniform float uAmp;
void main(){ vec3 p = (modelMatrix * vec4(position, 1.)).xyz; vH = .5;
  if (uAmp > 0.) { vec2 q = p.xz, sc = uDk.xy; float a = texture2D(uTex, q * .0045 + sc * .35).r, b = texture2D(uTex, q * .017 + sc + a * .08).g, h = a * .55 + b * .45;
    float fw = dot(q - cameraPosition.xz, uHole.xy), amp = uAmp * smoothstep(uHole.z + 2., uHole.z - 50., fw) * smoothstep(2., 16., fw);
    for (int i = 0; i < 2; i++) amp *= mix(.22, 1., smoothstep(uSd[i].z * 1.2, uSd[i].z * 4., length(q - uSd[i].xy)));
    p.y += h * h * amp * 9.; vH = h; }
  vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const FS_DECK = `varying vec3 vW; varying float vH; uniform vec4 uHole, uDk, uSd[2];
${CO}
${SKYFN}
float hgt(vec2 p, vec2 sc, float a0){ return a0 * .55 + texture2D(uTex, p * .017 + sc + a0 * .08).g * .33 + texture2D(uTex, p * .071 + sc * 2.6).b * .12; }
void main(){ vec2 p = vW.xz, sc = uDk.xy; vec3 V = normalize(vW - cameraPosition);
  float a = texture2D(uTex, p * .0045 + sc * .35).r, h = hgt(p, sc, a); vec2 ld = vec2(-.72, -.7);
  float a2 = texture2D(uTex, (p + ld * 9.) * .0045 + sc * .35).r, h2 = hgt(p + ld * 2.6, sc, a2), rel = clamp(.5 + (h - h2) * 3.4, 0., 1.);
  vec3 col = mix(mix(vec3(.10, .14, .15), vec3(.06, .085, .085), uP.x), mix(vec3(.44, .51, .50), vec3(.27, .35, .31), uP.x), rel) * (.7 + .5 * h) * mix(.5, 1.5, smoothstep(.28, .7, vH));
  for (int i = 0; i < 2; i++) { vec2 q = (p - uSd[i].xy) * vec2(1., 1.6); col *= 1. - uSd[i].w * exp(-dot(q, q) / (uSd[i].z * uSd[i].z)); }
  /* kanten: laget slutter et stykke bak ham, flosset og i lober som driver med vinden; bak ligger havet langt under */
  vec2 rp = p - cameraPosition.xz; float fw = dot(rp, uHole.xy), lt = dot(rp, vec2(-uHole.y, uHole.x)), ed = uHole.z + 26. * sin(lt * .021 + uDk.x * 30.) + 14. * sin(lt * .057 - 1.3 + uDk.x * 55.), open = smoothstep(-5., 7., fw - ed + (a - .5) * 46. + (h - .5) * 16.);
  col *= 1. + .25 * (1. - open) * smoothstep(-26., -3., fw - ed + (a - .5) * 46.);                                  /* kanten tar lyset */
  col = mix(col, uFogC, fogK(vW) * (1. - open));
  if (open > 0.) { float e = V.y, az = atan(V.x, -V.z), tt = (cameraPosition.y + ${SEA.toFixed(1)}) / max(-e, .004); vec2 q = cameraPosition.xz + V.xz * tt;
    float w1 = texture2D(uTex, q * vec2(.00016, .0011) + vec2(uTime * .006, 0.)).r, w2 = texture2D(uTex, q * vec2(.0009, .0042) + vec2(uTime * .016, uTime * .004)).a, cap = smoothstep(.58, .8, w1 * .5 + w2 * .6);
    vec3 R = reflect(V, normalize(vec3((w2 - .5) * .5, 1., (w1 - .5) * .5))); R.y = abs(R.y) + .02;
    vec3 sea = mix(vec3(.012, .034, .045), vec3(.04, .085, .10), w1) * (1. - .5 * uP.x) + vec3(.4, .48, .47) * cap * .42 + skyCol(normalize(R), 2.) * (.3 + .55 * pow(1. - max(-e, 0.), 6.));
    sea = mix(sea, uFogC, .1 + .8 * smoothstep(-.014, .0, e));
    sea = funnel(sea, e, az, vec3(0.), 0.);
    col = mix(col, sea, open); }
  gl_FragColor = vec4(col, 1.); }`;

  /* ---------- Lynene: tidene (rene funksjoner av arenaens klokke) ---------- */
  const strikeAt = (k, P, seed) => k * P + 0.6 * P * rnd(k, seed);
  const lastStrike = (t, P, seed) => { const k0 = floor(t / P) + 1; for (let k = k0; k > k0 - 4; k--) { const t0 = strikeAt(k, P, seed); if (t0 <= t) return [t0, k]; } return [-1e9, 0]; };

  /* ---------- Reserven i 2D ---------- */
  const scene2 = S => { const g = C.g, t = S.t, gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#39484a'); gr.addColorStop(0.45, '#6f8380'); gr.addColorStop(0.62, '#2c3a3c'); gr.addColorStop(1, '#141c1e'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
    for (let i = 0; i < 10; i++) C.blob(((rnd(i, 61) * 800 - t * (26 + 30 * rnd(i, 62))) % 800 + 800) % 800 - 140, 40 + 200 * rnd(i, 63), 130 + 90 * rnd(i, 64), i % 2 ? '#9fb0ac' : '#1c2628', 0.42, 0, 0.3);
    C.lightSet({ amb: '#d4e0dc', sat: 0.96, lift: '#0c1414', rim: [{ col: '#e8f4f0', dx: 1, dy: 1, a: 0.4 }] });
    C.contact(S.foe[0], S.foe[1] + 24, 64 * S.fk, { a: 0.3, col: '#0a1212', sy: 0.14 }); C.contact(S.me[0], S.me[1] - 3, 60 * S.mk, { a: 0.3, col: '#0a1212', sy: 0.2 }); };
  /* Foran figurene: regnet på skrå nær linsa, tettere i fase 2, og vindkastet fra ham når stedet slår til (striper som jager mot din Pokémon). */
  const front2 = S => { const rg = S.p2 || 0, fT = S.since('field'), g = fT > 0.4 && fT < 1.5 ? Math.sin(PI * (fT - 0.4) / 1.1) : 0;
    C.parts('rain', { n: 46 + floor(40 * rg), seed: 12, cols: ['#b4c4c4', '#e0ecea'], a: 0.36 + 0.22 * rg, spd: 1.9 + 0.7 * rg, wind: -1.5 - 0.8 * rg, z: [0.55, 1] });
    if (g > 0.01) C.parts('rain', { n: 60, seed: 31, cols: ['#dfeae6', '#b4c8c4'], a: 0.5 * g, spd: 3.4, wind: -4.6, z: [0.4, 1], size: 1.2 }); };
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 150, use: [], pose: { cz: 1.1, k: 1.08, km: 1.9 }, scene: scene2, front: front2,
    ev: { enter: { len: 0.7, cues: [[0, 'wind']] }, field: { len: 1.7, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Hurricane']] }, rage: { len: 1.9, cues: [[0, 'rumble'], [0.5, 'boom'], [0.5, 'sfx', 'Twister'], [0.75, 'cry']] } } });

  /* ---------- Stedet i 3D ---------- */
  X.arena(ID, { home: [0, 0, 0], foe: AIM, me: [190, 372], models: [], edge: null, env: { rim: '#dceae6', glow: '#000000', fog: '#42504e', glowH: 1, ink: '#0a1212' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
      const SU = S.SU = { uTex: F.U.uTex, uW: K.uv(V4(0, 0, 0, 0)), uFl: K.uv([0, 1, 2].map(() => V4(0, 0.2, 0, 0.2))), uFlC: K.uv(V3(0.78, 0.88, 1.0)), uFn: K.uv(V4(FNAZ, 1, 0, 0)), uP: K.uv(V4(0, 0, 0, 0)) };
      S.sky = add(new T.Mesh(new T.SphereGeometry(600, 40, 24), K.shader(VS_W, FS_SKY, Object.assign({}, SU), { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      S.DU = Object.assign({ uHole: K.uv(V4(FW[0], FW[1], 92, 0)), uDk: K.uv(V4(0, 0, 0, 0)), uSd: K.uv([0, 1].map(() => V4(0, 0, 1, 0))) }, SU);
      S.deck = add(new T.Mesh(new T.PlaneGeometry(5000, 5000).rotateX(-PI / 2).translate(0, -0.2, 0), K.shader(VS_DECK, FS_DECK, Object.assign({ uAmp: K.uv(0) }, S.DU))));
      S.bump = add(new T.Mesh(new T.PlaneGeometry(560, 440, 140, 110).rotateX(-PI / 2).translate(CAM.cp[0] + FW[0] * 180, 0, CAM.cp[2] + FW[1] * 180), K.shader(VS_DECK, FS_DECK, Object.assign({ uAmp: K.uv(1) }, S.DU))));
      /* Lufta: skodda som ligger i dotter oppå laget, flak som jager forbi med vinden, og regnet på skrå. */
      S.teppe = F.teppe({ y: -0.4, hoyde: 3.2, farge: '#74847f', skygge: '#222e2e', a: 0.05, langt: 60, vind: [WIND[0] * 2.4, WIND[1] * 2.4], frekv: 0.03, hull: 0.42, topp: 1.4 });
      S.scud = F.slor('fokk', { n: 13, seed: 4, midt: [4, 5, -36], boks: [150, 13, 100], str: [8, 17], liv: [3, 6], vind: [WIND[0] * 44, 0, WIND[1] * 44], farge: '#b4c0bc', skygge: '#36444a', kjerne: 0.8, a: 0.4, strekk: 2.4, naer: [7, 22] });
      S.rain = F.korn('regn', { n: 560, seed: 2, felt: [36, 20, 36], fart: { dir: [WIND[0] * 0.8, -0.72, WIND[1] * 0.8], v: [22, 29], spre: 0.04 }, str: [0.014, 0.024], a: 0.4, lys: 1.2, naer: [1.6, 5] });
      /* Vindkastet fra ham (stedet slår til): skodde som kastes mot din Pokémon. Retningen settes i dress. */
      /* Lynene langt inne i veggene: formen tegnes én gang; de kommer i ulik takt, og oftere i fase 2. */
      S.bolts = [[150, 1300, 5], [430, 1500, 9], [300, 1700, 13]].map(([xs, D, sd]) => { const p = at(xs, D), q = at(xs + 30, D * 0.96); return { L: F.lyn({ fra: [q[0], 330, q[1]], til: [p[0], -60, p[1]], seed: sd, grener: 5, bredde: D * 0.004, ujevn: 0.07, farge: '#9fc0ff', kjerne: '#f2f8ff', px: 2.2 }), az: Math.atan2(p[0] - CAM.cp[0], -(p[1] - CAM.cp[2])), el: 0.14 }; });
      return S; },
    dress(S, K_, T, fig, m) { const F = S.fx, d = [m.x, m.z], l = Math.hypot(d[0], d[1]) || 1; S.mp = [m.x, m.z];
      S.gust = F.slor('fokk', { modus: 'kast', n: 14, seed: 21, kilde: [d[0] / l * 3, 3.2, d[1] / l * 3], dir: [d[0] / l, 0.05, d[1] / l], spre: 0.5, fart: [26, 54], drag: 0.7, opp: 0, liv: [1.3, 2.3], str: [2.6, 6], farge: '#9aaaa6', skygge: '#3c4a4a', kjerne: 0.8, a: 0.5, strekk: 2.6, t0: 1e9 }); },
    state(S, t, o, st) { const F = S.fx, U = K.U(), SU = S.SU, c = CAM.cp, { p2, eT, fT, rT } = st, rg = sm5(p2), out = rT < 1e8 ? rT : -1, fa = fT < 98 ? fT - 0.45 : -1, gk = fa >= 0 ? Math.exp(-fa / 0.7) : 0;
      F.bilde(t); K.far(4200); S.sky.position.set(c[0], c[1], c[2]);
      /* Farten i alt: jevn kuling, kast når stedet slår til, og storm i fase 2. Skjæret kommer som et rykk idet raseriet starter og blir stående som bånd som jager. */
      const sp = 1 + 1.6 * rg, cut = out < 0 ? 0 : 0.5 * pulse(out - 0.45, 0.12, 0.5) + 0.11 * sm5(seg(out, 0.5, 2.5)) * (1 + 0.5 * sin(t * 0.7));
      const wt = t * 0.012 + (out < 0 ? 0 : 0.03 * (out < 3 ? out * out / 6 : out - 1.5));   /* dreiningen går fortere og fortere etter raseriet, uten sprang */
      SU.uW.value.set(-wt, -wt * 2.6, t * 0.004, cut); SU.uP.value.x = rg;   /* uten rest: et sprang fra 1 til 0 ville flyttet veggene et rykk */
      S.DU.uDk.value.set(-WIND[0] * t * 0.05 + (out < 0 ? 0 : -WIND[0] * 0.02 * (out < 3 ? out * out / 6 : out - 1.5)), -WIND[1] * t * 0.05, 0, 0);
      /* Lynene i veggene, og kornmo mellom slagene. */
      let bl = 0; const P1 = rg > 0.5 ? 2.2 : 5.6, st0 = lastStrike(t, P1, 7), bi = (st0[1] * 2 + 1) % 3; S.bolts.forEach((B, i) => { const b = i === bi && t - st0[0] < 3.2 ? B.L.slag(t, st0[0]) : (B.L.o3.visible = false, 0), a = t - st0[0]; if (i === bi) { bl = b; SU.uFl.value[0].set(B.az, B.el, a < 0 ? 0 : 0.6 * b + 0.3 * Math.exp(-a / 0.22), 0.3); } });
      for (let i = 0; i < 2; i++) { const P = [3.4, 5.3][i], k = floor(t / P + i * 0.37), a = t - (k - i * 0.37) * P; SU.uFl.value[1 + i].set(AZ0 + (rnd(k, 32 + i) - 0.5) * 0.85, 0.05 + 0.2 * rnd(k, 30 + i), (0.3 + 0.35 * rg) * (pulse(a - 0.4, 0.07, 0.3) + 0.7 * pulse(a - 0.75, 0.05, 0.4)), 0.14 + 0.1 * rnd(k, 34 + i)); }
      SU.uFlC.value.set(mix(0.78, 0.6, rg), mix(0.88, 1.0, rg), mix(1.0, 0.7, rg));
      /* Trakta (fase 2): skrur seg ned fra taket fra 0,7 s og når hullet etter rundt tre sekunder. */
      SU.uFn.value.set(FNAZ, out < 0 ? 1 : mix(0.5, -0.2, sm5(seg(out, 0.7, 3.4))), out < 0 ? 0 : sm5(seg(out, 0.6, 1.4)), 0);
      /* Stedets lys: grått dagslys gjennom uværet, fra oppe til venstre. */
      U.uKey.value.set(-0.52, 0.6, -0.6).normalize(); U.uKeyC.value.setRGB(mix(0.8, 0.5, rg) + 0.9 * bl, mix(0.9, 0.62, rg) + 1.0 * bl, mix(0.88, 0.52, rg) + 1.1 * bl); U.uShC.value.setRGB(mix(0.34, 0.2, rg), mix(0.4, 0.26, rg), mix(0.42, 0.24, rg));
      U.uRim.value.set(-0.5, 0.3, -0.8).normalize(); U.uRimK.value = 1; U.uGlow.value = 0; U.uFog.value.set(mix(170, 120, rg), mix(1400, 900, rg), 0.96); U.uFogC.value.setRGB(mix(0.26, 0.12, rg) + 0.04 * bl, mix(0.32, 0.17, rg) + 0.05 * bl, mix(0.31, 0.15, rg) + 0.05 * bl);
      /* Skyggene på laget: hans (han svever) og din egen. */
      S.DU.uSd.value[0].set(0, 0, 3.4, 0.4); S.DU.uSd.value[1].set(S.mp[0], S.mp[1], 4.4, 0.36);
      /* Vindkastet: skodda kastes, regnet legger seg flatt et øyeblikk, og flakene jager fortere. */
      S.gust.t0(fa >= 0 ? t - fa : 1e9); S.gust.o3.visible = fa >= 0 && fa < 3;
      S.rain.sett({ a: 0.4 + 0.28 * rg + 0.3 * gk }); S.rain.u.uWind.value.set(WIND[0] * (10 * rg + 16 * gk), 0, WIND[1] * (10 * rg + 16 * gk));
      S.scud.sett({ a: 0.4 + 0.2 * rg });
      F.lys(0, [c[0] - 140, 180, c[2] - 160], '#dceae6', 420, 1.6 * (1 - 0.5 * rg)); F.lys(1, [c[0] + 100, 120, c[2] - 300], '#cfdcff', 500, 3 * bl);
      S.bl = bl; S.rg = rg; S.gk = gk; S.out = out; S.cut = cut; },
    scene(As, S3, sn, q) { const P = q.P, g = C.g, bl = S3.bl || 0, rg = S3.rg || 0, gk = S3.gk || 0, out = S3.out == null ? -1 : S3.out;
      /* Skjæret idet raseriet starter: bildet deles i ti bånd som rykkes sidelengs, hvert sitt stykke, og faller på plass (0,45–1,1 s). */
      { const k = out < 0 ? 0 : pulse(out - 0.45, 0.06, 0.22); if (k > 0.02) { const cv = g.canvas, n = 10, hh = cv.height / n; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < n; i++) { const dx = Math.round((rnd(i, 51) - 0.5) * 2 * 46 * k * (cv.width / 512)); if (dx) g.drawImage(cv, 0, i * hh, cv.width, hh, dx, i * hh, cv.width, hh); } g.restore(); } }
      C.lightSet({ amb: C.blend(C.blend('#dfeae6', '#b4c8bc', rg), '#f6fbff', min(1, bl) * 0.5), sat: 0.98, lift: C.blend('#101a1a', '#081210', rg),
        lights: [{ col: '#eef8f4', a: 0.16 * (1 - 0.5 * rg) + 0.25 * min(1, bl), h: 0.6, top: 1 }, { col: '#8be0a0', a: 0.12 * rg, h: 0.5 }], rim: [{ col: C.blend('#f0faf6', '#a8f0c0', rg), dx: 1, dy: 1, a: 0.5 + 0.3 * min(1, bl) }],
        me: { amb: C.blend(C.blend('#cfdcd8', '#a8bcb0', rg), '#f6fbff', min(1, bl) * 0.4), lights: [{ col: '#eef8f4', a: 0.14 + 0.2 * min(1, bl), h: 0.6, top: 1 }], rim: [{ col: '#f0faf6', dx: 1, dy: 1, a: 0.45 }] } });
      P.bloom = 0.12 + 0.1 * min(1, bl); P.bloomT = 0.8; P.vig = 0.22 + 0.16 * rg; P.vigc = '#040a0a'; P.grain = 0.03; P.grade = { sat: 1.0, con: 1.04 + 0.04 * rg, exp: 1 };
      if (bl > 0.02) { P.fl = 0.06 * min(1, bl); P.fc = '#dff0ff'; } if (gk > 0.4) P.sh = (P.sh || 0) + 1.6 * gk; if (out >= 0.45 && out < 1.2) P.sh = (P.sh || 0) + 2.2 * (1 - (out - 0.45) / 0.75); } });
})();
