'use strict';
/* Fokusdex – Azelf (482): kamparenaen i 3D (arenaløftet, bolk A; bygget av Fable 15.12 etter work/raids3d/arena_fable_A.md og work/FABLE.md). Hentes av G3C.load(482)
   gjennom kroken arn1 (G3C.ARN_A i raid3c.js). Introen er sprite-filmen som før; her er bare stedet kampen står i: 'c3:482a'.
   LAKE VALOR, ute: innsjøen en kjølig morgen, med den runde hulen på en øy ute i vannet, granskog langs bredden, snøfjell bak og skyer som driver. Azelf svever lavt
   over vannet og danser: for hvert trinn går en ring utover, og vannet lyser blått der den er. Din Pokémon står på bredden, og en odde med siv stikker ut til venstre.
   Jazz 11.12: «søte små pokemons kan ha det mye mer lyst og koselig», så dette er dagslys, ikke mørke.
   KAMPEN SYNES: et treff på Azelf slår ringer og et blaff i vannet; et treff på din Pokémon gir en ring ved bredden; stedets hendelse (Raging Tide) er en vegg av vann
   fra Azelf mot bredden; og i raseriet (fase 2) STOPPER TIDEN: én blå stråle skjærer vannrett over sjøen, en sprut reiser seg rundt Azelf og fryser i lufta, skyene,
   krusningene og sivet står stille, og dråpene blir hengende. Etterpå går verden i sakte film, og hver gang Azelf blir truffet, knuses dråpene og en ny krans fryser.
   1 enhet = Azelf (0,3 m). Origo er punktet Azelf svever over (vannet ligger 0,2 under), og kameraet ser mot −z.
   Verktøykassa c3/fx.js (F): vann (spruten), korn (dråpene som knuses), straale (den blå strålen), teppe (morgendisen over sjøen) og ring (bølgen).
   Alt er en ren funksjon av tiden og hendelsene fra kampen (G3C.state): verdens egen tid (tw) regnes fra raseriet, så den kan stoppe og gå sakte uten å huske noe. */
(() => {
  if (typeof G3D === 'undefined' || typeof G3C === 'undefined' || typeof CINE === 'undefined' || !G3D.K || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd } = K, CO = K.GLSL.COMMON, VSD = K.GLSL.VS;
  const sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const ID = 482, HOME = [0, 0, 0], WY = -0.2, CAM = { fv: 34, cp: [-1.64, 1.0, 7.66], tg: [-1.52, 0.1, 0] };
  const LA = [-2.4, 9.0, 4.6], LB = [-6.6, 1.0, 3.5], OY = [-13.2, -38, 3.2];    /* bredden din Pokémon står på, odden til venstre (x, z, radius), og øya med hulen */
  const HNG = 0.5, T_FRYS = 0.95, T_SLIPP = 2.5, SAKTE = 0.3;                     /* alderen spruten henger på, når tiden stopper og slipper (sekunder etter raseriet), og farten etterpå */

  /* ---------- Himmelen ---------- En kuppel rundt kameraet: blått øverst, lyst og varmt ved horisonten, og skyer som driver med verdens tid (uHi.x). uHi.y = fase 2. */
  const FS_HIM = `varying vec3 vW; uniform vec4 uHi; uniform vec3 uH0, uH1, uH2;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float y = d.y; vec3 c = mix(uH2, uH1, smoothstep(-.02, .22, y)); c = mix(c, uH0, smoothstep(.16, .8, y));
  vec2 q = d.xz / max(y + .14, .06) * .55 + vec2(uHi.x * .011, uHi.x * .004); float cl = smoothstep(.46, .78, fbm(q) * .74 + fbm(q * 2.7 + 5.) * .26) * smoothstep(-.01, .12, y);
  c = mix(c, mix(vec3(1., .97, .92), vec3(.74, .8, .92), smoothstep(.25, .8, fbm(q * 1.7 + 2.))), cl * .78);
  c = mix(c, c * vec3(.62, .78, 1.02), uHi.y * .55); gl_FragColor = vec4(c, 1.); }`;
  /* ---------- Fjellene og skogen ---------- Rygger bak hverandre: uFj = (snøgrensa, disen 0–1, 1 = skog, frø). */
  const FS_FJELL = `varying vec3 vW; uniform vec4 uFj; uniform vec3 uCa, uCb, uSno;
${CO}
void main(){ float n = fbm(vW.xy * vec2(.07, .16) + uFj.w), n2 = fbm(vW.xy * .4 + uFj.w * 2.); vec3 c = mix(uCa, uCb, smoothstep(.3, .7, n)) * (.8 + .4 * n2);
  float sn = smoothstep(uFj.x - 1., uFj.x + 1.6, vW.y + (n - .5) * 4.5 - abs(n2 - .5) * 2.5) * (1. - uFj.z); c = mix(c, uSno * (.84 + .22 * n2), sn);
  c *= uShC * 1.5 + uKeyC * .6; gl_FragColor = vec4(mix(c, uFogC, uFj.y * (1. - .3 * smoothstep(0., 9., vW.y))), 1.); }`;
  /* ---------- Sjøen ---------- En stille fjellinnsjø (Jazz 15.12: «azelf sitt vann blir litt rart»: det hvite glitteret som blinket, den bleke stripa og den lysende
     flekken er borte). Speilbildet av himmelen, fjellene, skogen og øya (tMir) er det som bærer flaten: langt ute er vannet et stille speil, og nærmere kameraet legger
     lange, lave krusninger seg på tvers av blikket og drar speilbildet litt opp og ned. Ned mot kameraet ser vi mer av selve vannet (dypt blått), og inn mot land blir
     det grunt og lysere, med en tynn vannlinje som går sakte ut og inn (uLa, uLb = bredden). Ringene (uRing: x, z, radius, styrke) er tynne, lyset i vannet der Azelf er
     (uAz: x, z, styrke) er en myk lysning, og noen få krusninger fanger lyset og blir borte igjen. uTw.x = verdens tid (stopper og går sakte i fase 2), uTw.y = brisen. */
  const KANT = `float kant(vec2 w, vec4 L, float f){ vec2 d = w - L.xy; float an = atan(d.y, d.x); return L.z * (1. + .06 * sin(an * 5. + 1.) + .04 * sin(an * 11.) + .07 * (f - .5)) - length(d); }`;
  const FS_SJO = `varying vec3 vW; uniform sampler2D tMir; uniform float uPs; uniform vec4 uRing[8], uAz, uTw, uLa, uLb; uniform vec3 uVa, uVb, uVg, uGlo;
${CO}
${KANT}
void main(){ vec2 w = vW.xz; float tw = uTw.x, br = uTw.y, dist = length(cameraPosition - vW); vec3 V = normalize(cameraPosition - vW); vec2 g = vec2(0.); float rg = 0.;
  for (int i = 0; i < 8; i++) { vec4 r = uRing[i]; if (r.w > 0.) { vec2 d = w - r.xy; float l = length(d), x = (l - r.z) / (.05 + r.z * .035), e = exp(-x * x) * r.w; g += d / max(l, 1e-3) * e * sin(x * 2.6); rg += e; } }
  float kd = 1. - smoothstep(8., 30., dist), n1 = fbm(w * vec2(.42, 2.1) + vec2(tw * .08, tw * .15)), n2 = vn(w * vec2(1.2, 5.6) + vec2(7. - tw * .06, tw * .26));
  vec2 wv = vec2(n1 - .5, (n1 - .5) * .65 + (n2 - .5) * .35) * br * kd;
  vec3 N = normalize(vec3(g.x * .4 + wv.x * .07, 1., g.y * .4 + wv.y * .07)); float fr = .08 + .92 * pow(1. - max(dot(N, V), 0.), 3.4);
  float f8 = fbm(w * .8), dl = -max(kant(w, uLa, f8), kant(w, uLb, f8)), gr = 1. - smoothstep(0., 1.5, dl); gr *= gr;
  vec3 col = mix(uVa, uVb, .25 + .5 * vn(w * .16 + 3.)) * (uShC * 1.2 + uKeyC * .5); col = mix(col, uVg * (uShC * 1.2 + uKeyC * .6), gr * .6);
  vec2 suv = gl_FragCoord.xy / (vec2(512., 384.) * uPs); vec4 m = texture2D(tMir, vec2(suv.x, 1. - suv.y) + vec2(wv.x * .012, wv.y * .034) + g * vec2(.014, .034));
  col = mix(col, m.rgb * vec3(.86, .92, .97), fr * m.a * (1. - .35 * gr));
  vec2 rel = w - uAz.xy; float rl = dot(rel, rel);
  col += uGlo * uAz.z * (exp(-rl / 1.5) * .17 * (.7 + .3 * n2) + exp(-rl / .3) * .1) + mix(vec3(.9, .96, 1.), uGlo, .5) * rg * .16;
  vec2 gq = (w + vec2(tw * .05, tw * .1)) * vec2(2., 6.), gc = floor(gq), gf = fract(gq) - .5; float gh = h21(gc);
  col += vec3(1., .98, .93) * step(.66, h21(gc + 3.7)) * smoothstep(.5, 1., sin(tw * (.6 + .8 * gh) + gh * 40.)) * (1. - smoothstep(.1, .4, abs(gf.x))) * (1. - smoothstep(.08, .3, abs(gf.y))) * .24 * br * smoothstep(3., 5.5, dist) * (1. - smoothstep(9., 16., dist));
  float lp = .07 + .05 * sin(tw * 1.1 + f8 * 6.3); col += vec3(.95, .98, 1.) * (1. - smoothstep(0., .04, abs(dl - lp))) * .28 * step(0., dl) * (.3 + .7 * smoothstep(.3, .62, vn(w * 2.3 + vec2(tw * .1, 0.))));
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* ---------- Bredden ---------- To runde flater (uLa, uLb): våt sand i vannkanten (vannlinja går sakte ut og inn i takt med sjøen: uTw.x), småstein, og gress lenger inn. */
  const FS_LAND = `varying vec3 vW; uniform vec4 uLa, uLb, uTw;
${CO}
${KANT}
void main(){ vec2 w = vW.xz; float f8 = fbm(w * .8), e = max(kant(w, uLa, f8), kant(w, uLb, f8)); if (e < 0.) discard; float gr = fbm(w * 1.6), g2 = vn(w * 9.), lp = .05 + .04 * sin(uTw.x * 1.1 + f8 * 6.3 + 1.2);
  vec3 sand = vec3(.5, .49, .44) * (.8 + .3 * g2), c = mix(sand * .5, sand, smoothstep(lp, lp + .26, e)) + vec3(.6, .72, .84) * .22 * (1. - smoothstep(0., lp * .7, e)); c = mix(c, mix(vec3(.17, .36, .24), vec3(.34, .54, .28), gr) * (.8 + .35 * g2), smoothstep(.3, .85, e + (gr - .5) * .5));
  { vec2 pc = floor(w * 9.), pf = fract(w * 9.) - .5; c = mix(c, vec3(.6, .63, .68) * (.7 + .5 * g2), step(.9, h21(pc)) * (1. - smoothstep(.2, .34, length(pf))) * (1. - smoothstep(.25, .9, e)) * .8); }
  c *= uShC * 1.5 + uKeyC * .7; gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;
  /* ---------- Stein: øya med hulen og steinene på odden ---------- */
  const FS_STEIN = `varying vec3 vW, vN; uniform vec3 uCa, uCb; uniform vec4 uHu;
${CO}
void main(){ vec3 V = normalize(cameraPosition - vW), Nf = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(Nf, V) < 0.) Nf = -Nf; vec3 N = normalize(mix(Nf, normalize(vN), .5));
  float st = fbm(vec2(vW.y * 2.2 + fbm(vW.xz * .5) * 1.6, dot(vW.xz, vec2(.4, .3)))); vec3 c = mix(uCa, uCb, smoothstep(.3, .7, st)) * (.75 + .5 * vn3(vW * 3.));
  c *= uShC * 1.3 + uKeyC * (.25 + .75 * max(dot(N, uKey), 0.));
  vec3 hd = vW - uHu.xyz; c *= 1. - .93 * (1. - smoothstep(uHu.w * .8, uHu.w, length(hd * vec3(1., 1.25, .5)))) * step(0., uHu.w);   /* hulens åpning: et mørkt hull i fronten */
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;
  /* ---------- Sivet ---------- Tynne strå som svaier i brisen (instanser: aS = x, z, høyde, fase). uTw.x = verdens tid, uTw.y = brisen. */
  const VS_SIV = `attribute vec4 aS; varying float vY, vF; uniform vec4 uTw;
void main(){ float y = position.y, sw = (sin(uTw.x * 1.3 + aS.w * 6.2832) * .07 + sin(uTw.x * 2.9 + aS.w * 17.) * .025) * uTw.y; vec3 p = vec3(aS.x + position.x + (sw + (aS.w - .5) * .12) * y * y * aS.z, ${WY.toFixed(2)} + y * aS.z, aS.y + position.z + sw * .5 * y * y * aS.z);
  vY = y; vF = aS.w; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const FS_SIV = `varying float vY, vF;
${CO}
void main(){ vec3 c = mix(vec3(.12, .26, .18), mix(vec3(.4, .58, .3), vec3(.62, .6, .34), vF), vY) * (uShC * 1.5 + uKeyC * .7); gl_FragColor = vec4(c, 1.); }`;

  /* En fjellrygg: en vegg på dybden z med takket topp. hf(k) = høyden (k: 0–1 bortover). */
  const rygg = (T, z, x0, x1, n, hf) => { const P = []; for (let i = 0; i < n; i++) { const k0 = i / n, k1 = (i + 1) / n, xa = mix(x0, x1, k0), xb = mix(x0, x1, k1), ha = hf(k0), hb = hf(k1); P.push(xa, -1, z, xb, -1, z, xb, hb, z, xa, -1, z, xb, hb, z, xa, ha, z); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(P.length), 3)); return g; };
  const n1 = (x, s) => { const i = floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(rnd(i, s), rnd(i + 1, s), u); };

  /* ---------- Stedet ---------- */
  const place = (K, T) => {
    const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), uv = K.uv, V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
    const addM = (g, m, mir) => { const q = g.isMesh ? g : new T.Mesh(g, m); q.frustumCulled = false; if (mir) q.layers.enable(3); S.scene.add(q); return q; };   /* lag 3 = det som speiler seg */
    const TW = S.TW = { uTw: uv(V4(0, 1, 0, 0)) };
    S.HU = { uHi: uv(V4(0, 0, 0, 0)), uH0: uv(K.u3('#3f7fd0')), uH1: uv(K.u3('#7db6e8')), uH2: uv(K.u3('#e8cfae')) };
    S.sky = addM(new T.SphereGeometry(300, 32, 16), K.shader(VSD, FS_HIM, S.HU, { side: T.BackSide, depthWrite: false }), 1); S.sky.renderOrder = -10;
    /* fjellene (to rygger med snø), åsene med skog og granene langs bredden */
    const fj = (z, x0, x1, n, hf, snø, dis, skog, sd, a, b) => addM(rygg(T, z, x0, x1, n, hf), K.shader(VSD, FS_FJELL, { uFj: uv(V4(snø, dis, skog, sd)), uCa: uv(K.u3(a)), uCb: uv(K.u3(b)), uSno: uv(K.u3('#f4f8ff')) }, { side: T.DoubleSide }), 1);
    fj(-150, -260, 260, 150, k => 6 + 9 * Math.pow(n1(k * 9, 3), 1.6) + 4 * n1(k * 31, 4) + 1.5 * n1(k * 90, 5), 13.2, 0.34, 0, 1.3, '#3f5580', '#6278a2');
    fj(-108, -200, 200, 130, k => 3 + 5.5 * Math.pow(n1(k * 7 + 3, 6), 1.5) + 2.2 * n1(k * 24, 7) + 0.8 * n1(k * 70, 8), 8.6, 0.2, 0, 2.7, '#34496e', '#556a90');
    fj(-76, -150, 150, 110, k => 1.4 + 2.4 * n1(k * 6 + 1, 9) + 0.9 * n1(k * 21, 10), 99, 0.1, 1, 4.1, '#24463c', '#35594a');
    fj(-60, -130, 130, 520, k => 0.35 + 0.5 * n1(k * 40, 11) + 0.55 * abs(((k * 260) % 1) - 0.5) * (0.6 + 0.8 * rnd(floor(k * 260), 12)), 99, 0.04, 1, 5.3, '#18362e', '#264a3c');
    /* øya med hulen, og steinene på odden */
    const stein = (hu) => K.shader(VSD, FS_STEIN, { uCa: uv(K.u3('#5c4e44')), uCb: uv(K.u3('#8a7866')), uHu: uv(V4(...hu)) }, { side: T.DoubleSide });
    { const r = K.boulder(OY[2], 31, { d: 3, j: 0.1, sy: 0.6, flat: 1, mat: stein([OY[0] + 0.5, WY + 0.5, OY[1] + OY[2], 0.85]) }); r.position.set(OY[0], WY - 0.2, OY[1]); addM(r, null, 1); }
    [[-4.6, 1.9, 0.42], [-5.5, -0.4, 0.3], [-3.9, 0.3, 0.2]].forEach((q, i) => { const r = K.boulder(q[2], 41 + i * 3, { d: 2, j: 0.22, sy: 0.7, flat: 1, mat: stein([0, 0, 0, -1]) }); r.position.set(q[0], WY, q[1]); addM(r, null, 1); });
    /* bredden og sivet */
    addM(new T.PlaneGeometry(40, 40).rotateX(-PI / 2).translate(-4, WY + 0.045, 5), K.shader(VSD, FS_LAND, Object.assign({ uLa: uv(V4(LA[0], LA[1], LA[2], 0)), uLb: uv(V4(LB[0], LB[1], LB[2], 0)) }, TW)), 1);
    { const A = [], put = (cx, cz, r, n, h, sd) => { for (let i = 0; i < n; i++) { const a = rnd(i, sd) * TAU, d = r * Math.sqrt(rnd(i, sd + 1)); A.push(cx + cos(a) * d, cz + sin(a) * d * 0.7, h * (0.55 + 0.6 * rnd(i, sd + 2)), rnd(i, sd + 3)); } };
      put(-3.7, 1.1, 0.5, 44, 0.85, 51); put(-4.8, 2.6, 0.6, 50, 1.0, 61); put(-4.3, -0.5, 0.45, 34, 0.75, 71); put(-5.6, 0.9, 0.7, 44, 0.95, 81); put(-6.2, 3.4, 0.6, 36, 0.9, 91);
      const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.013, 0, 0, 0.013, 0, 0, 0, 1, 0]), 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.instanceCount = A.length / 4;
      addM(g, K.shader(VS_SIV, FS_SIV, Object.assign({}, TW), { side: T.DoubleSide }), 1); }
    /* sjøen */
    S.mir = K.rt(384, 288); S.mcam = new T.PerspectiveCamera(CAM.fv, 4 / 3, 0.3, 600);
    const VU = S.VU = Object.assign({ tMir: uv(S.mir.texture), uRing: uv(Array.from({ length: 8 }, () => V4(0, 0, 0, 0))), uAz: uv(V4(HOME[0], HOME[2], 1, 0)), uLa: uv(V4(LA[0], LA[1], LA[2], 0)), uLb: uv(V4(LB[0], LB[1], LB[2], 0)), uVa: uv(K.u3('#113c6c')), uVb: uv(K.u3('#24629c')), uVg: uv(K.u3('#5d9aa2')), uGlo: uv(K.u3('#5fd0ff')) }, TW);
    addM(new T.PlaneGeometry(700, 700).rotateX(-PI / 2).translate(0, WY, -200), K.shader(VSD, FS_SJO, VU));
    F.pre.push(cam => { const mc = S.mcam, p = cam.position, tg = S.tg || CAM.tg; mc.fov = cam.fov; mc.position.set(p.x, 2 * WY - p.y, p.z); mc.up.set(0, 1, 0); mc.lookAt(tg[0], 2 * WY - tg[1], tg[2]); mc.updateProjectionMatrix(); K.draw(S.mir, S.scene, mc, [3]); });
    /* morgendisen over sjøen, spruten rundt Azelf (fase 2: den fryser), dråpene som knuses, den blå strålen, og bølgen mot bredden */
    S.teppe = F.teppe({ y: WY, hoyde: 0.7, farge: '#eef4fb', skygge: '#9fb6d2', a: 0.035, vind: [0.3, 0.1], frekv: 0.05, hull: 0.5, topp: 0.4, langt: 46 });
    S.plask = F.vann.plask({ p: [HOME[0], WY, HOME[2] + 0.1], R: 0.9, hoyde: 0.75, soyle: 0.02, g: 7, seed: 5, skum: '#f2f9ff', kropp: '#7fc4f0' });
    S.plask.krone.u.uA.value = 0.36; S.plask.dis.u.uA.value = 0.05; S.drp = S.plask.draaper[0]; S.drp.o3.geometry.instanceCount = min(S.drp.o3.geometry.instanceCount, 100);   /* en lav, tynn krans og hundre dråper: det som henger skal være få og rene perler, ikke en sky */
    S.knus = F.korn('nupper', { n: 90, seed: 7, kilde: { p: [HOME[0], WY + 0.7, HOME[2] + 0.1], r: [1.1, 0.5, 1.1], form: 'ring' }, fart: { dir: [0, 1, 0], v: [0.6, 2.6], spre: 1.3, ut: 2.2 }, g: 5, drag: 0.6, gulv: WY, str: [0.03, 0.1], liv: [0.9, 2], farger: ['#ffffff', '#cfeaff', '#7fc4f0', '#2a5a9a'], t0: -1e5 });
    S.straale = F.straale({ fra: [-46, 0.55, -30], til: [46, 0.55, -30], r: [0.42, 0.42], farger: ['#1a54e0', '#5fb4ff', '#eaf6ff'], fart: 2.2, gnister: 0, royk: 0, blomst: 0.1, seed: 9 });
    const an = Math.atan2(4.9, -2.1);
    S.boelge = F.ring('vann', { p: [HOME[0], WY, HOME[2] + 0.3], R: 8.5, tf: 0.62, hoyde: 1.4, bue: [an - 0.7, an + 0.7], seed: 11, n: 14, nr: 80, liv: [3.5, 5.5] });
    return S; };

  /* ---------- Stedet for hvert bilde ---------- */
  const state = (S, t, o, st) => { const F = S.fx, U = K.U(), VU = S.VU; F.bilde(t); if (S.kald) { for (const m of S.kald) m.visible = false; S.kald = null; }   /* oppvarmingen fra første bilde skjules igjen */
    const ra = st.rT < 98 ? st.rT : -1, ga = st.fT < 98 ? st.fT : -1, fh = o.fh == null ? 99 : o.fh, fk = fh < 5 ? Math.exp(-fh * 2.4) : 0;
    const p2 = ra < 0 ? 0 : sm5((ra - 0.5) / 1.6), tre = ra >= 0 && ra < 0.5 ? ra / 0.5 : 0, cry = ra >= 0.5 ? Math.exp(-(ra - 0.5) / 0.8) : 0, wv = ga >= 0.6 ? Math.exp(-(ga - 0.6) / 1.2) : ga >= 0 ? 0.3 * ga / 0.6 : 0;
    /* verdens tid: som klokka til tiden stopper (T_FRYS etter raseriet), står til den slippes, og går så sakte */
    const tw = ra < T_FRYS ? t : ra < T_SLIPP ? t - ra + T_FRYS : t - ra + T_FRYS + SAKTE * (ra - T_SLIPP), still = ra >= T_FRYS && ra < T_SLIPP ? 1 : 0, bris = ra < 0 ? 1 : ra < T_FRYS ? 1 - 0.75 * sm5(ra / T_FRYS) : 0.25;
    S.TW.uTw.value.set(tw, bris, 0, 0); S.HU.uHi.value.set(tw, p2, 0, 0); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]);
    /* lyset: en kjølig, klar morgen. I fase 2 blir alt blåere og stillere (ikke mørkt). */
    U.uKey.value.set(-0.45, 0.7, 0.5).normalize(); U.uKeyC.value.setRGB(0.9 - 0.3 * p2, 0.86 - 0.16 * p2, 0.78 + 0.06 * p2); U.uShC.value.setRGB(0.44 - 0.12 * p2, 0.52 - 0.08 * p2, 0.66 - 0.02 * p2);
    U.uRim.value.set(-0.5, 0.3, -1).normalize(); U.uRimC.value.setRGB(1, 0.92, 0.8); U.uRimK.value = 0.7; U.uFogC.value.setRGB(0.72 - 0.24 * p2, 0.8 - 0.16 * p2, 0.9 - 0.02 * p2); U.uFog.value.set(190, 620, 0.8);
    /* sjøen: lyset der Azelf er, og ringene (0–2 dansen, 3 treffet på Azelf, 4 treffet på din Pokémon, 5 bølgen, 6–7 skjelvet før raseriet) */
    const az = 1 + 0.15 * sin(tw * 1.6) + 0.45 * p2 + 0.8 * fk + 1.0 * cry; VU.uAz.value.z = az; const R = VU.uRing.value, TD = 2.4;
    for (let i = 0; i < 3; i++) { const q = tw / TD - i / 3, k = floor(q), a = (q - k) * TD, sx = (k + i) % 2 ? 0.14 : -0.14; R[i].set(HOME[0] + sx, HOME[2] + 0.1, 0.1 + a * 0.62, 0.55 * c01(a / 0.3) * Math.pow(1 - a / TD, 1.5) * (1 + 0.3 * p2)); }   /* ett trinn hvert 0,8 s, annenhver gang til venstre og høyre */
    if (fh < 2) R[3].set(HOME[0], HOME[2], 0.15 + fh * 2.8, 1.4 * (1 - fh / 2)); else R[3].w = 0;
    const h = o.hit; if (h && h[2] < 1.8) R[4].set(h[0], h[1], 0.2 + h[2] * 2.6, 1.2 * (1 - h[2] / 1.8)); else R[4].w = 0;
    if (ga >= 0 && ga < 2.4) R[5].set(HOME[0], HOME[2] + 0.3, 0.3 + 8.5 * (1 - Math.exp(-ga / 0.62)), 1.6 * (1 - ga / 2.4)); else R[5].w = 0;
    if (tre > 0) { R[6].set(HOME[0], HOME[2], 0.2 + ((t * 3.3) % 1) * 0.9, 0.8 * tre); R[7].set(HOME[0], HOME[2], 0.2 + ((t * 3.3 + 0.5) % 1) * 0.9, 0.8 * tre); } else { R[6].w = 0; R[7].w = 0; }
    /* spruten: reiser seg på brølet og fryser; knuses når tiden slippes og hver gang Azelf blir truffet, og en ny krans reiser seg og fryser */
    const siste = ra < 0.5 ? -1 : min(ra >= T_SLIPP ? ra - T_SLIPP : ra - 0.5, fh < ra - 0.5 ? fh : 1e9), age = siste < 0 ? -1 : min(siste, HNG); S.plask.t0(age < 0 ? -1e5 : t - age); S.drp.u.uStretch.value = 0.04 * (1 - c01((age - 0.28) / 0.2));   /* dråpene er streker mens de stiger og runde perler når de henger */
    const kn = ra >= T_SLIPP ? min(ra - T_SLIPP, fh < ra - 0.5 ? fh : 1e9) : -1; S.knus.t0(kn >= 0 && kn < 3 ? t - kn : -1e5);
    { const tR = t - ra, f = ra >= 0 ? S.straale.fyr(t, tR + 0.5, tR + 1.25, { dod: 0.9 }) : S.straale.fyr(t, 1e9, 1e9 + 1); S.bl = f.blink || 0; S.sk = f.k || 0; }
    S.teppe.u.uA.value = 0.035 + 0.03 * p2 + 0.05 * wv; S.boelge.t0(ga >= 0 ? t - ga : -1e5);
    F.lys(0, [HOME[0], 0.3, HOME[2] + 0.3], '#5fd0ff', 3.2, 0.5 * az); F.lys(1, [0, 0.6, -8], '#5fb4ff', 14, 1.4 * (S.sk || 0));
    if (!S.varm) { S.varm = 1; S.kald = []; S.scene.traverse(m => { if (m.isMesh && !m.visible) { m.visible = true; S.kald.push(m); } }); }   /* første bilde (før kampen vises): alt det skjulte tegnes én gang, så skyggeleggerne er bygget før raseriet trenger dem */
    S.p2 = p2; S.az = az; S.fk = fk; S.cry = cry; S.tre = tre; S.wv = wv; S.ga = ga; S.still = still; };

  /* ---------- Reserven i 2D ---------- */
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 124, use: [], pose: { cz: 1.075, k: 0.84, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 124); gr.addColorStop(0, '#5a9be0'); gr.addColorStop(0.7, '#a8d2f2'); gr.addColorStop(1, '#f4e2c8'); g.fillStyle = gr; g.fillRect(0, 0, 512, 124);
      g.fillStyle = '#7e8cab'; g.beginPath(); g.moveTo(0, 124); for (let x = 0; x <= 512; x += 16) g.lineTo(x, 104 - 30 * rnd(x, 3)); g.lineTo(512, 124); g.fill(); g.fillStyle = '#2c5244'; g.fillRect(0, 118, 512, 8);
      const gf = g.createLinearGradient(0, 124, 0, 384); gf.addColorStop(0, '#2a6cc0'); gf.addColorStop(1, '#0f3f8a'); g.fillStyle = gf; g.fillRect(0, 124, 512, 260); C.blob(377, 214, 70, '#5fd0ff', 0.3, 1, 0.25); },
    ev: { enter: { len: 0.6, cues: [] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.6, 'hit'], [0.6, 'sfx', 'Surf']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });

  /* ---------- Arenaen ---------- */
  X.arena(ID, { home: HOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: { rim: '#ffe8c8', glow: '#5fd0ff', fog: '#dbe6f0', glowH: 2, ink: '#0c1830' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: 0.009, tg: CAM.tg.slice() }),
    place: (K, T) => place(K, T),
    dress(S, K, T, fig, m) { S.me = [m.x, 0.5, m.z]; },
    state,
    /* etter 3D-bildet: dagslyset på de to, lyset fra vannet under Azelf, speilbildet og skyggen på vannet */
    scene(As, S3, sn, q) { const P = q.P, p2 = S3.p2 || 0, az = S3.az || 1, fk = S3.fk || 0, cry = S3.cry || 0, wv = S3.wv || 0, bl = S3.bl || 0, gap = 13 * As.fk / 0.84;
      C.lightSet({ amb: C.blend('#f0f2f4', '#c8dcf2', p2), sat: 1.04, lift: '#182a48',
        lights: [{ col: '#fff4dc', a: 0.1 * (1 - 0.6 * p2), h: 0.6, top: 1 }, { col: '#7fdcff', a: 0.16 + 0.1 * min(az, 2.4), h: 0.5 }], rim: [{ col: '#fff0d6', dx: 0.6, dy: 0.8, a: 0.45 * (1 - 0.5 * p2) }, { col: '#8fe0ff', dx: -0.2, dy: -1, a: 0.25 + 0.3 * p2 }],
        me: { amb: C.blend('#eceef0', '#c4d6ec', p2), sat: 1.03, lights: [{ col: '#fff4dc', a: 0.1, h: 0.5, top: 1 }], rim: [{ col: '#fff0d6', dx: 0.6, dy: 0.8, a: 0.42 }] } });
      C.blob(As.foe[0], As.foe[1] + gap, 40 * As.fk, '#082a5c', 0.36, 0, 0.24);                                                         /* skyggen på vannet under den */
      if (C.cur.sp) C.monRefl(As.foe[0], As.foe[1] + 2 * gap, 1.6 * As.fk, { box: 1, ft: As.ft, a: 0.2 + 0.08 * p2, len: 0.85, hq: 1 });
      C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.4, col: '#1a2a20', sy: 0.2 });
      P.bloom = 0.1 + 0.06 * p2 + 0.1 * fk + 0.16 * cry + 0.2 * bl; P.bloomT = 0.86; P.vig = 0.1 + 0.16 * p2; P.vigc = '#0a2048'; P.grain = 0.02 + 0.05 * (S3.still || 0); P.grade = { tint: C.blend('#ffffff', '#dcecff', p2), sat: 1.08 - 0.14 * p2, con: 1.02, exp: 1 };
      const tre = S3.tre || 0; if (tre > 0) P.sh = (P.sh || 0) + 0.5 * tre; if (cry > 0.3) P.sh = (P.sh || 0) + 1.0 * cry; if (S3.ga >= 0.6 && wv > 0.3) P.sh = (P.sh || 0) + 1.3 * wv; } });
})();
