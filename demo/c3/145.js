'use strict';
/* Fokusdex – Zapdos (145): bare KAMPARENAEN i 3D (arenaløftet, bolk B, bygget av Fable 15.12 etter work/raids3d/arena_fable_B.md og work/FABLE.md).
   Hentes av G3C.load(145) (kroken arn1 i raid3c.js og bui.js) med c3/fx.js foran. Introen er fortsatt sprite-filmen; dette er stedet en 3D-intro senere bygges i.
   'c3:145a'  Power Plant om natta i tordenvær, sett fra taket: Zapdos står på luka øverst på kraftverkets kuppel, på et vått, rundt ståltak der platene stråler ut fra
              under ham og pyttene speiler himmelen. Bak kanten ligger anlegget langt under (lampene i gårdsrommet), og høyspentmastene står mot uværet med ledningene
              i bue over hodet hans. Det er mørkt: lyset er lynene. Hvert lyn lyser skyene innenfra, taket, mastene og ham én gang, og blir stående som en form som kjøles.
              Stedet slår til: lynet slår ned i taket ved din Pokémon, og strømmen kryper utover det våte stålet. Fase 2: kraftverket slår ut. Lampene dør, en trafo
              ryker, lysbuer hopper mellom mastene over hodet hans, ledningene gløder, og uværet tar til (tettere regn på skrå, lyn dobbelt så ofte, gult i skyene).
   1 enhet ≈ 0,4 m. Luka (der han står) er origo, taket er y = 0, gårdsrommet ligger på y = −34. Kameraet i kampen ser mot −z og litt mot +x.
   Uten pakken hentes aldri denne fila, så det enkle stedet (raidf.js CALM, raidx.js) står som før. Det som er bygget og valgene: work/raids3d/arena_fable_B_status.md. */
(() => {
  if (typeof G3D === 'undefined' || typeof CINE === 'undefined' || typeof G3C === 'undefined' || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, hit, rnd, hex } = K, CO = K.GLSL.COMMON;
  const ID = 145, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const pulse = (a, up, dn) => a < 0 ? 0 : a < up ? sm5(a / up) : Math.exp(-(a - up) / dn);   /* opp på up sekunder, og så ut */

  /* ---------- Stedet i tall ---------- */
  const CAM = { cp: [-9.6, 3.4, 23.2], tg: [-3.6, 1.2, 0], fv: 36, kq: 0.02 };
  const RR = 34, YD = -34, HC = 250;            /* takets radius · gårdsrommets høyde · skydekkets høyde over kameraet */
  const WIND = [0.62, 0, 0.2];                  /* vinden kommer fra venstre i bildet og litt mot oss */
  /* Mastene i rekka: [x, z, høyde, dreining, hvor tykke stavene er]. Plassert etter bildet: den nærmeste står i høyre kant og går ut av bildet oppe, neste i gløtten
     mellom din Pokémon og Zapdos, og to til forsvinner i regnet over hodet på din egen. Ledningene går i bue over hodet hans fra den første til den andre. */
  const MASTS = [[133, -204, 118, 0.14, 1], [87, -488, 118, 0.2, 1.25], [21, -786, 118, 0.3, 1.7], [-97, -1134, 118, 0.34, 2.3]];
  const TOWERS = [[10, -1501, 210, 86], [217, -1868, 210, 86]];   /* kjøletårnene langt bak: [x, z, høyde, radius ved foten] */
  const ARMS = [[0.66, 0.26], [0.8, 0.2]], PEAK = [0.955, 0.1];   /* tverrarmene: [høyde, halv lengde] som andel av mastens høyde; toppvangene til jordlinene */
  const mastP = (m, lx, ly) => { const c = cos(m[3]), s = sin(m[3]); return [m[0] + c * lx * m[2], YD + ly * m[2], m[1] - s * lx * m[2]]; };   /* et punkt på masta (lx langs armene) i verden */

  /* ---------- GLSL: himmelen som en funksjon av retningen (brukes av himmelen selv og av speilbildet i pyttene) ----------
     Over horisonten: skydekket som et tak i perspektiv (strålen mot et plan HC over kameraet), mørkt på undersiden og lysere der det er tynt. Lynene lyser dekket
     innenfra (uFl: plassen i dekket, styrke, radius), lavt på himmelen står regnveggene, og gjenskinnet fra anlegget ligger lavest. Under horisonten: gårdsrommet langt
     under oss, vått og mørkt, med lampene i et rutenett (uSk.z; de dør i fase 2) og lyset fra lynene over bakken. */
  const SKYFN = `uniform sampler2D uTex; uniform vec4 uFl[4]; uniform vec3 uFlC, uGlC; uniform vec4 uSk, uSk2, uFire;
vec3 skyCol(vec3 d, float bias){ float e = d.y, az = atan(d.x, -d.z), u = az * 1.9 + uSk.x; vec3 col;
  vec3 fc = mix(uFlC, uSk2.yzw, uSk2.x * .6);
  if (e > 0.) {
    float n1 = texture2D(uTex, vec2(u * .21, e * 1.2 + uSk.y), bias).r, n2 = texture2D(uTex, vec2(u * .64 + n1 * .14, e * 3.6 - uSk.y * 2.), bias).g, n3 = texture2D(uTex, vec2(u * 2.1, e * 10. + uSk.y * 3.), bias).b;
    float cur = texture2D(uTex, vec2(u * 1.7, .37), bias).r, rain = smoothstep(.42, .72, cur);
    float edge = .05 + .055 * n1 + .016 * n3 - .03 * rain, shelf = smoothstep(-.012, .03, e - edge);       /* 0 i gløtten under skyhylla, 1 i dekket */
    vec3 under = mix(vec3(.028, .035, .058), vec3(.15, .175, .24), smoothstep(.32, .78, n2) * (.3 + .7 * n1)) * (1. - .4 * smoothstep(.05, .3, e)) * (1. + .45 * uSk2.x);
    under += vec3(.05, .058, .078) * exp(-pow((e - edge) / .014, 2.)) * (.4 + .6 * n3) + vec3(.05, .043, .01) * uSk2.x * n2 * (.5 + .5 * n1);                    /* den lyse, flossete kanten nederst på hylla */
    vec3 gap = mix(vec3(.11, .13, .18), vec3(.23, .26, .33), n3 * .55 + .45 * n1) * (1. - .6 * rain) * (.6 + .4 * smoothstep(0., .04, e));
    gap += uGlC * uSk.w * exp(-e * 26.) * (.45 + .55 * n3);                                                /* gjenskinnet fra anlegget lavest på himmelen */
    col = mix(gap, under, shelf);
    vec3 gl = vec3(0.); for (int i = 0; i < 4; i++) { float da = mod(az - uFl[i].x + 3.14159265, 6.2831853) - 3.14159265, de = (e - uFl[i].y) / (uFl[i].w * .55); gl += fc * uFl[i].z * exp(-da * da / (uFl[i].w * uFl[i].w) - de * de); }
    col += gl * mix(.6, .1 + 1.5 * n2 * n2 * (.4 + .6 * n1) + .25 * n3, shelf);
    { float da = mod(az - uFire.x + 3.14159265, 6.2831853) - 3.14159265; col += vec3(.9, .34, .08) * uFire.y * exp(-da * da / (uFire.z * uFire.z) - e * 9.) * (.5 + .5 * n2); } }
  else { float tt = ${(3.4 - YD).toFixed(1)} / max(-e, .004); vec2 q = d.xz * tt; float dist = length(q);
    float wet = texture2D(uTex, q * .0016, bias).r, clu = smoothstep(.4, .62, texture2D(uTex, q * .00037 + .31, bias).g); col = vec3(.014, .017, .025) * (.6 + .8 * wet) + vec3(.07, .082, .11) * exp(e * 22.) * (.35 + .65 * wet);
    vec3 gl = vec3(0.); for (int i = 0; i < 4; i++) { float da = mod(az - uFl[i].x + 3.14159265, 6.2831853) - 3.14159265; gl += fc * uFl[i].z * exp(-da * da / (uFl[i].w * uFl[i].w * 3.)); } col += gl * (.04 + .16 * wet);
    col += vec3(1., .62, .26) * clu * .03 * (.4 + .6 * wet) * uSk.z * smoothstep(500., 900., dist);                 /* skjæret fra lampene i regnet */
    col = mix(col, uFogC + uGlC * uSk.w * .5, smoothstep(300., 2600., tt));
    { float da = mod(az - uFire.x + 3.14159265, 6.2831853) - 3.14159265; col += vec3(.9, .34, .08) * uFire.y * exp(-da * da / (uFire.z * uFire.z * .5) + e * 14.) * (.4 + .6 * wet); } }
  return col; }`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_SKY = `varying vec3 vW;
${CO}
${SKYFN}
void main(){ gl_FragColor = vec4(skyCol(normalize(vW - cameraPosition), 0.), 1.); }`;

  /* Taket: vått stål i plater som stråler ut fra luka (24 radielle sømmer, fire ringer), med pytter der platene har sunket. Pyttene er speil: himmelen i den speilede
     retningen (skyCol, med lynene i skyene) pluss selve lynkanalen som en stripe (uBolt: retningen mot lynet langs bakken, styrke, bredde). Regnet slår ringer i dem,
     og vinden kruser flaten. Stålet mellom pyttene er blankt av regn: en bred, svak gjenspeiling. uRing = ringer etter treff (x, z, radius, styrke). */
  const FS_ROOF = `varying vec3 vW, vN; uniform vec4 uBolt[3]; uniform vec4 uRing[3]; uniform vec4 uRf;
${CO}
${SKYFN}
float ringN(vec2 p, float sc, float sp){ vec2 g = p * sc, c = floor(g), f = fract(g) - .5; float h = h21(c), t = fract(uTime * sp * (.6 + .8 * h) + h * 7.), r = length(f - (h22(c) - .5) * .5);
  return sin((r - t * .42) * 60.) * exp(-pow((r - t * .42) * 14., 2.)) * (1. - t) * step(.25, h); }
void main(){ vec2 p = vW.xz; float r = length(p), an = atan(p.y, p.x);
  /* platene */
  float sa = abs(fract(an / 6.2831853 * 24. + .5) - .5) / 24. * 6.2831853 * r, rg = min(min(abs(r - 4.6), abs(r - 12.)), min(abs(r - 21.), abs(r - 29.5)));
  float seam = min(r > 4.6 ? sa : 9., rg), ln = 1. - smoothstep(.02, .09, seam), bev = smoothstep(.09, .3, seam) * (1. - smoothstep(.3, .6, seam));
  float pn = texture2D(uTex, p * .021 + 3.7).r, pn2 = texture2D(uTex, p * .083).g, id = h21(vec2(floor(an / 6.2831853 * 24.), floor(r > 29.5 ? 4. : r > 21. ? 3. : r > 12. ? 2. : r > 4.6 ? 1. : 0.)));
  vec3 alb = mix(vec3(.050, .056, .068), vec3(.082, .088, .10), id * .6 + .4 * pn2) * (r < 4.6 ? 1.5 : 1.); alb *= 1. - .55 * ln;
  float bolts = r < 4.6 ? (1. - smoothstep(.1, .16, length(vec2((fract(an / 6.2831853 * 12.) - .5) * 6.2831853 / 12. * r, r - 4.05)))) : 0.; alb = mix(alb, vec3(.13, .14, .16), bolts);
  /* pyttene: der støyen er høy, i renna innenfor kanten og langs ringene */
  float pk = smoothstep(.5, .58, pn * .8 + pn2 * .22 + .16 * exp(-pow((r - 31.6) / 1.5, 2.)) + .05 * exp(-pow(rg / .5, 2.))) * step(4.9, r) * (1. - ln);
  vec3 V = normalize(cameraPosition - vW);
  float rp = ringN(p, .9, .9) + ringN(p + 11.3, 1.7, 1.3) * .7, wv = texture2D(uTex, p * .06 + uSk.xy * 40.).a - .5;
  vec3 N = normalize(vec3((rp * .14 + wv * .05) * pk + dFdx(pn2) * 2. * (1. - pk), 1., (rp * .1 + wv * .12) * pk + dFdy(pn2) * 2. * (1. - pk)));
  for (int i = 0; i < 3; i++) { vec2 q = p - uRing[i].xy; float d = length(q) - uRing[i].z, k = uRing[i].w * exp(-d * d * 1.4); N.xz += normalize(q + 1e-4) * sin(d * 5.) * k * .5; }
  N = normalize(N); vec3 R = reflect(-V, N); R.y = abs(R.y);
  float fr = pow(1. - max(dot(N, V), 0.), 2.4), F = mix(.08, .95, fr);
  vec3 sky = min(skyCol(R, 0.), vec3(.62)), skyB = min(skyCol(R, 4.), vec3(.5));
  /* lynkanalen i speilet: en loddrett stripe i retningen mot lynet, brutt av krusningene */
  vec3 bl = vec3(0.); vec2 rh = normalize(R.xz + 1e-5); for (int i = 0; i < 3; i++) { float c = dot(rh, uBolt[i].xy), s = sqrt(max(1. - c * c, 0.)); bl += uFlC * uBolt[i].z * step(0., c) * exp(-pow(s / uBolt[i].w, 2.)) * (1. - smoothstep(.0, .6, R.y)); }
  vec3 dif = alb * (uShC * (.8 + .2 * N.y) + uKeyC * max(dot(N, uKey), 0.));
  vec3 wetc = dif * .5 + (sky * 1.3 + bl * .8) * F, dryc = dif + (skyB * 1.0 + bl * .22) * F * .5 * (.5 + .5 * pn2) + uRimC * bev * fr * .04 * uRimK;
  vec3 col = mix(dryc, wetc, pk);
  col *= 1. - .35 * smoothstep(.46, .5, pn * .8 + pn2 * .22) * (1. - pk);                       /* mørk, våt rand rundt pyttene */
  col += uRf.xyz * uRf.w * exp(-r * r * .012) * (.4 + .6 * pk);                                    /* artens eget skjær på stålet under ham (fase 2) */
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* Stål i motlys (mastene, kanten, stengene): nesten svart, med en blank kant mot himmelen og lynet som lyser siden som vender mot det (uLd: retning og styrke). */
  const FS_STEEL = `varying vec3 vW, vN; uniform vec4 uLd; uniform vec3 uSt;
${CO}
uniform vec3 uFlC;
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW);
  vec3 col = uSt * (uShC * (.7 + .3 * N.y) + uKeyC * max(dot(N, uKey), 0.) * .6) + uSt * uFlC * uLd.w * (max(dot(N, uLd.xyz), 0.) * 1.6 + .25);
  col += uRimC * pow(1. - max(dot(N, V), 0.), 3.) * .02 * uRimK;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW) * .93), 1.); }`;

  /* Kjøletårnene: betong langt unna. uTw.x = flomlysene ved foten (varmt lys som klatrer oppover veggen og dør med anlegget). */
  const FS_TOWER = `varying vec3 vW, vN; uniform vec4 uTw, uLd; uniform vec3 uFlC;
${CO}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float h = (vW.y - ${YD.toFixed(1)}) / 210., rib = .9 + .1 * sin(atan(N.z, N.x) * 40.);
  vec3 col = vec3(.16, .17, .19) * rib * (uShC * (.75 + .25 * N.y) + uKeyC * max(dot(N, uKey), 0.) * .5);
  col += vec3(.34, .22, .1) * uTw.x * exp(-h * 3.4) * rib * (.6 + .4 * max(dot(N, normalize(vec3(.3, 0., 1.))), 0.));
  col += vec3(.16, .17, .19) * uFlC * uLd.w * (max(dot(N, uLd.xyz), 0.) * 1.3 + .2);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW) * .9), 1.); }`;

  /* Lampene i gårdsrommet: punkter med glorie i regnet (natrium, noen få hvite), i rekker langs veiene. aL.w = frø: bestemmer fargen, flimmeret og hvilken del av
     anlegget lampa hører til (uOut = hvor mye av anlegget som har slått ut, 0–1: lampene dør del for del). */
  const VS_LAMP = `attribute vec4 aL; varying vec4 vC; uniform float uPs, uOut, uLk;
${CO}
void main(){ vec4 mv = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; float d = -mv.z, on = step(uOut, fract(aL.w * 3.7) * .96 + .02) * uLk;
  gl_PointSize = clamp(5200. / d, 3., 11.) * uPs * (aL.x > .5 ? .8 : 1.);
  vC = vec4(mix(vec3(1., .6, .24), vec3(.78, .86, 1.), step(.9, fract(aL.w * 7.3))), on * (.75 + .25 * sin(uTime * (1.5 + 4. * aL.w) + aL.w * 60.)) * (aL.x > .5 ? .3 : 1.) * (1. - fogK(position) * .6)); }`;
  const FS_LAMP = `varying vec4 vC; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1.) discard; float a = exp(-r * 7.) + .16 * (1. - r) * (1. - r); gl_FragColor = vec4(vC.rgb * a * vC.a, 0.); }`;

  /* Ledningene: bånd som alltid er minst uPx piksler brede (en ledning langt unna blir aldri en prikket strek). vU går langs spennet. I fase 2 gløder de (uHot),
     og pulser av strøm løper langs dem. */
  const VS_WIRE = `attribute vec3 aPr, aNx; attribute vec3 aS; varying vec3 vS, vW; uniform vec2 uRes; uniform float uPx, uWd;
void main(){ vec4 c = projectionMatrix * viewMatrix * vec4(position, 1.), ca = projectionMatrix * viewMatrix * vec4(aPr, 1.), cb = projectionMatrix * viewMatrix * vec4(aNx, 1.);
  vec2 sa = ca.xy / max(ca.w, 1e-3) * uRes, sb = cb.xy / max(cb.w, 1e-3) * uRes, d = sb - sa; float dl = length(d); d = dl > 1e-4 ? d / dl : vec2(1., 0.);
  float wpx = max(uWd * projectionMatrix[1][1] * uRes.y * .5 / max(c.w, .1), uPx);
  c.xy += vec2(-d.y, d.x) * aS.x * wpx * 2. / uRes * c.w; gl_Position = c; vS = aS; vW = position; }`;
  const FS_WIRE = `varying vec3 vS, vW; uniform vec4 uHot; uniform vec3 uHc;
${CO}
void main(){ float y = abs(vS.x), a = 1. - smoothstep(.45, 1., y), fg = fogK(vW);
  float ph = fract(vS.y * 2.5 - uTime * (.5 + .35 * vS.z) + vS.z * 5.), pu = exp(-pow((ph - .5) / .07, 2.));
  float hot = uHot.x * (.16 + .1 * sin(uTime * 9. + vS.z * 40. + vS.y * 30.) + 1.5 * pu * uHot.y);
  vec3 col = mix(vec3(.012, .014, .02) + uKeyC * .05, uFogC * .6, fg * .8) * a + uHc * hot * (1. - fg * .6) * (1. - y * y);
  gl_FragColor = vec4(col, a * (1. - fg * .55)); }`;

  /* ---------- Byggeklosser ---------- */
  /* Mange staver (bokser fra a til b med tykkelse th) samlet til én geometri. */
  const beams = (T, L) => { const P = new Float32Array(L.length * 108), N = new Float32Array(L.length * 108), m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), d = new T.Vector3(), mid = new T.Vector3(), one = new T.Vector3(1, 1, 1); let o = 0;
    for (const [a, b, th] of L) { d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = d.length(); d.multiplyScalar(1 / (len || 1)); q.setFromUnitVectors(up, d); mid.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.compose(mid, q, one);
      const g = new T.BoxGeometry(th, len, th).applyMatrix4(m).toNonIndexed(); P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o); o += 108; g.dispose(); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g; };
  /* En høyspentmast (høyde 1): fire bein som smalner til livet og videre til toppen, kryss i hvert felt, to tverrarmer og toppvangene. k = stavenes tykkelse. */
  const mastGeo = (T, k) => { const L = [], th = 0.0065 * k, hw = y => y < 0.6 ? mix(0.105, 0.032, y / 0.6) : mix(0.032, 0.014, (y - 0.6) / 0.4), ys = [0, 0.13, 0.25, 0.36, 0.46, 0.54, 0.6, 0.66, 0.73, 0.8, 0.87, 0.955, 1];
    for (let i = 0; i < ys.length - 1; i++) { const y0 = ys[i], y1 = ys[i + 1], a = hw(y0), b = hw(y1);
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) L.push([[sx * a, y0, sz * a], [sx * b, y1, sz * b], th * 1.5]);
      for (const f of [0, 1, 2, 3]) { const c = [[1, 1], [1, -1], [-1, -1], [-1, 1]], p = c[f], q = c[(f + 1) % 4]; L.push([[p[0] * a, y0, p[1] * a], [q[0] * b, y1, q[1] * b], th]); if (i < 7) L.push([[q[0] * a, y0, q[1] * a], [p[0] * b, y1, p[1] * b], th]); if (i % 2 === 0) L.push([[p[0] * b, y1, p[1] * b], [q[0] * b, y1, q[1] * b], th]); } }
    for (const [ay, al] of ARMS.concat([PEAK])) { const w = hw(ay), top = ay === PEAK[0];
      for (const s of [1, -1]) { for (const z of [w, -w]) { L.push([[s * w, ay, z], [s * al, ay - (top ? -0.012 : 0), 0], th * 1.3]); if (!top) L.push([[s * w, ay - 0.05, z], [s * al, ay - 0.006, 0], th * 1.3]); }
        if (!top) { for (let j = 1; j < 4; j++) { const u = j / 4, x = s * mix(w, al, u); L.push([[x, ay, 0], [s * mix(w, al, u - 0.25), ay - 0.05 * (1 - (u - 0.25)), 0], th]); }
          L.push([[s * al, ay - 0.004, 0], [s * al, ay - 0.04, 0], th * 2.2]); } } }   /* isolatorkjeden ytterst */
    return beams(T, L); };
  /* Bånd av streker (ledningene): hver strek er en liste punkter; z i aS er et frø per strek. */
  const ribbons = (T, lines) => { const pos = [], pr = [], nx = [], aS = [], idx = [];
    lines.forEach((P, li) => { const n = P.length, b = pos.length / 3, sd = rnd(li, 91); for (let i = 0; i < n; i++) { const p = P[i], a = P[max(0, i - 1)], c = P[min(n - 1, i + 1)]; for (const s of [1, -1]) { pos.push(p[0], p[1], p[2]); pr.push(a[0], a[1], a[2]); nx.push(c[0], c[1], c[2]); aS.push(s, i / (n - 1), sd); } }
      for (let i = 0; i < n - 1; i++) { const a = b + i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } });
    const g = new T.BufferGeometry(), fa = (a, k) => new T.BufferAttribute(new Float32Array(a), k); g.setAttribute('position', fa(pos, 3)); g.setAttribute('aPr', fa(pr, 3)); g.setAttribute('aNx', fa(nx, 3)); g.setAttribute('aS', fa(aS, 3)); g.setIndex(idx); return g; };
  const span = (a, b, sag, n) => { const L = []; for (let i = 0; i <= n; i++) { const u = i / n; L.push([mix(a[0], b[0], u), mix(a[1], b[1], u) - sag * 4 * u * (1 - u), mix(a[2], b[2], u)]); } return L; };

  /* ---------- Lynene: når de slår ---------- Alt er en ren funksjon av arenaens klokke. Slag nummer k i en rekke med takten P ligger på k·P + 0,6·P·rnd(k). */
  const strikeAt = (k, P, seed) => k * P + 0.6 * P * rnd(k, seed);
  /* De siste slagene i en rekke som fortsatt synes (sporet varer rundt tre sekunder): [[t0, k], …], det nyeste først. */
  const recent = (t, P, seed, lead, keep) => { const L = [], k0 = floor((t + lead) / P) + 1; for (let k = k0; k > k0 - 6; k--) { const t0 = strikeAt(k, P, seed); if (t0 <= t + lead && t - t0 < keep) L.push([t0, k]); } return L; };
  /* Fjerne lyn: [retningen i bildet (x i piksler), avstand] → fra skydekket til bakken. Regnes om til verden når kameraet er kjent (place). */
  const FAR = [[212, 1500], [318, 2300], [452, 1350], [118, 1900], [262, 2900], [486, 2500]];

  /* ---------- Reserven i 2D (før 3D-scenen er klar, og der WebGL mangler): natt, uvær, taket og mastene som silhuetter ---------- */
  const scene2 = S => { const g = C.g, t = S.t, gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, '#05060c'); gr.addColorStop(0.7, '#10131f'); gr.addColorStop(1, '#1a1f30'); g.fillStyle = gr; g.fillRect(0, 0, 512, 160);
    for (let i = 0; i < 7; i++) C.blob(((rnd(i, 61) * 700 + t * (3 + 4 * rnd(i, 62))) % 760) - 120, 30 + 90 * rnd(i, 63), 130 + 80 * rnd(i, 64), '#1c2233', 0.5, 0, 0.32);
    const st = recent(t, 5.2, 7, 0, 0.4)[0]; if (st) { const a = t - st[0], k = a < 0.07 ? 1 : Math.exp(-(a - 0.07) / 0.12), x = 60 + 400 * rnd(st[1], 5); C.blob(x, 40, 240, '#aebcec', 0.4 * k, 1, 0.6); g.strokeStyle = `rgba(232,238,255,${(0.9 * k).toFixed(2)})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, 0); for (let j = 1; j <= 8; j++) g.lineTo(x + (rnd(st[1] * 9 + j, 2) - 0.5) * 36, j * 19); g.stroke(); }
    g.strokeStyle = '#04050a'; g.lineWidth = 1.5; for (const [x, h] of [[262, 126], [165, 96], [95, 78]]) { g.beginPath(); g.moveTo(x - h * 0.09, 154); g.lineTo(x - 2, 154 - h); g.lineTo(x + 2, 154 - h); g.lineTo(x + h * 0.09, 154); g.moveTo(x - h * 0.24, 154 - h * 0.66); g.lineTo(x + h * 0.24, 154 - h * 0.66); g.moveTo(x - h * 0.18, 154 - h * 0.8); g.lineTo(x + h * 0.18, 154 - h * 0.8); g.stroke(); }
    const gf = g.createLinearGradient(0, 152, 0, 384); gf.addColorStop(0, '#141826'); gf.addColorStop(0.25, '#0b0e18'); gf.addColorStop(1, '#05060b'); g.fillStyle = gf; g.fillRect(0, 152, 512, 232);
    C.blob(377, 204, 120, '#2a3350', 0.5, 0, 0.16); C.lightSet({ amb: '#7c86a6', sat: 0.9, lift: '#0a0e1c', rim: [{ col: '#cfdcff', dx: -1, dy: -1, a: 0.3 }] });
    C.contact(S.foe[0], S.foe[1] + 3, 62 * S.fk, { a: 0.5, col: '#02040a', sy: 0.16 }); C.contact(S.me[0], S.me[1] - 3, 60 * S.mk, { a: 0.5, col: '#02040a', sy: 0.2 }); };
  /* Det som ligger foran figurene (felles for 2D og 3D): regnet nær linsa. S.p2 gjør det tettere og skråere. */
  const front2 = S => { const rg = S.p2 || 0; C.parts('rain', { n: 40 + floor(34 * rg), seed: 12, cols: ['#9fb0c8', '#d4deec'], a: 0.34 + 0.2 * rg, spd: 1.5 + 0.5 * rg, wind: 0.55 + 0.5 * rg, z: [0.55, 1] }); };
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 152, use: [], pose: { cz: 1.075, k: 1.09, km: 1.9 }, scene: scene2, front: front2,
    ev: { enter: { len: 0.9, cues: [[0.12, 'sfx', 'Thunder'], [0.12, 'thud']] }, field: { len: 1.7, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Thunder']] }, rage: { len: 1.9, cues: [[0, 'rumble'], [0.55, 'boom'], [0.55, 'sfx', 'Discharge'], [0.7, 'cry']] } } });

  /* ---------- Stedet i 3D ---------- */
  X.arena(ID, { home: [0, 0, 0], foe: [377, 198], me: [190, 372], models: [], edge: null, env: { rim: '#aebcec', glow: '#000000', fog: '#0a0d16', glowH: 1, ink: '#04050a' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
      /* Kameraet er fast, så punkter i bildet kan regnes om til verden med en gang: at(x i bildet, avstand) → [x, z]. */
      const c = CAM, fw = (() => { const dx = -c.cp[0], dz = -c.cp[2], a = Math.atan2(dx, -dz) - Math.atan((377 - 256) / (192 / Math.tan(c.fv * PI / 360))); return [sin(a), -cos(a)]; })(), fpx = 192 / Math.tan(c.fv * PI / 360);
      const at = (xs, D) => { const r = (xs - 256) / fpx * D; return [c.cp[0] + fw[0] * D - fw[1] * r, c.cp[2] + fw[1] * D + fw[0] * r]; };
      /* Felles for himmelen og taket: lynene i skyene (uFl), fargene og været. */
      const SU = S.SU = { uTex: F.U.uTex, uFl: K.uv([0, 1, 2, 3].map(() => V4(0, 0, 0, 1))), uFlC: K.uv(V3(0.72, 0.8, 1.0)), uGlC: K.uv(V3(0.2, 0.13, 0.07)), uSk: K.uv(V4(0, 0, 1, 1)), uSk2: K.uv(V4(0, 1.0, 0.86, 0.3)), uFire: K.uv(V4(0, 0, 0.16, 0)) };
      S.sky = add(new T.Mesh(new T.SphereGeometry(600, 40, 24), K.shader(VS_W, FS_SKY, Object.assign({}, SU), { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      S.RU = Object.assign({ uBolt: K.uv([0, 1, 2].map(() => V4(0, -1, 0, 0.05))), uRing: K.uv([0, 1, 2].map(() => V4(0, 0, 0, 0))), uRf: K.uv(V4(1.0, 0.86, 0.25, 0)) }, SU);
      S.roof = add(new T.Mesh(new T.CircleGeometry(RR, 96).rotateX(-PI / 2), K.shader(VS_W, FS_ROOF, S.RU)));
      /* Stålet: kanten rundt taket, kuppelen som faller av under den, lynavlederne og mastene. */
      S.LU = { uLd: K.uv(V4(0, 1, 0, 0)), uSt: K.uv(V3(0.05, 0.055, 0.07)), uFlC: SU.uFlC }; const steel = () => K.shader(VS_W, FS_STEEL, Object.assign({}, S.LU), { side: T.DoubleSide });
      S.steel = steel(); add(new T.Mesh(new T.CylinderGeometry(RR + 0.1, RR + 0.5, 0.7, 96, 1, true).translate(0, 0.25, 0), S.steel));
      add(new T.Mesh(new T.CylinderGeometry(RR + 0.5, RR + 26, 20, 96, 1, true).translate(0, -10.1, 0), S.steel));
      { const L = []; for (const a of [2.05, 2.6, 3.5, 4.05, 5.6, 0.45]) { const x = cos(a) * (RR - 0.6), z = sin(a) * (RR - 0.6); L.push([[x, 0, z], [x, 7.5, z], 0.16], [[x, 7.5, z], [x, 9, z], 0.07]); } add(new T.Mesh(beams(T, L), S.steel)); }
      /* Kjøletårnene: to bleke former i regnet bak mastene, lyst nedenfra av flomlysene (til anlegget slår ut). */
      S.TU = { uTw: K.uv(V4(1, 0, 0, 0)), uFlC: SU.uFlC, uLd: S.LU.uLd };
      { const pts = []; for (let i = 0; i <= 14; i++) { const v = i / 14, r = Math.sqrt(1 + Math.pow((v - 0.72) / 0.42, 2)) * 0.56; pts.push(new T.Vector2(r, v)); } const g = new T.LatheGeometry(pts, 40), tm = K.shader(VS_W, FS_TOWER, S.TU, { side: T.DoubleSide });
        S.towers = TOWERS.map(w => { const q = add(new T.Mesh(g, tm)); q.position.set(w[0], YD, w[1]); q.scale.set(w[3], w[2], w[3]); return q; }); }
      /* Lampene: åtte klynger (koblingsanlegg, veier, tårnenes fot), hver med rekker på tvers; hver lampe har et svakt speilbilde i den våte bakken under seg. */
      { const P = [], A = [], cl = [[300, 760], [236, 900], [130, 1050], [420, 1150], [60, 1400], [200, 1700], [350, 1900], [480, 1500], [150, 2300], [300, 2600], [440, 2400], [20, 1900]];
        cl.forEach(([xs, D], k) => { const c0 = at(xs, D), n = 3 + floor(rnd(k, 3) * 3), ang = rnd(k, 4) * PI, dx = cos(ang), dz = sin(ang);
          for (let r = 0; r < n; r++) for (let j = 0; j < 9; j++) { if (rnd(k * 97 + r * 13 + j, 5) < 0.22) continue; const x = c0[0] + dx * (j - 4) * 44 - dz * (r - n / 2) * 70, z = c0[1] + dz * (j - 4) * 44 + dx * (r - n / 2) * 70, sd = (k + rnd(k * 31 + r * 7 + j, 6)) / cl.length;
            P.push(x, YD + 13, z, x, YD - 9, z); A.push(0, 0, 0, sd, 1, 0, 0, sd); } });
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aL', new T.BufferAttribute(new Float32Array(A), 4));
        S.PU = { uOut: K.uv(0), uLk: K.uv(1) }; S.lamps = add(new T.Points(g, K.shader(VS_LAMP, FS_LAMP, S.PU, Object.assign(K.blend.add(), { depthTest: true }))), 3); }
      S.masts = MASTS.map(m => { const q = add(new T.Mesh(mastGeo(T, m[4]), S.steel)); q.position.set(m[0], YD, m[1]); q.rotation.y = m[3]; q.scale.setScalar(m[2]); return q; });
      /* Ledningene: fra hver arm til samme arm på neste mast, og jordlinene mellom toppene. Den første masta får også spenn ut av bildet, mot oss til høyre. */
      { const lines = [], M0 = [330, 40, 118, 0.05, 1], chain = [M0].concat(MASTS), AT = []; for (const [ay, al] of ARMS) for (const s of [1, -1]) AT.push([s * al, ay - 0.04, 9]); for (const s of [1, -1]) AT.push([s * PEAK[1], PEAK[0] + 0.012, 5]);
        for (let i = 0; i < chain.length - 1; i++) for (const [lx, ly, sag] of AT) lines.push(span(mastP(chain[i], lx, ly), mastP(chain[i + 1], lx, ly), sag * (i === 0 ? 1.6 : 1), 18));
        S.WU = { uRes: F.U.uRes, uPx: K.uv(0.8), uWd: K.uv(0.34), uHot: K.uv(V4(0, 0, 0, 0)), uHc: K.uv(V3(1.0, 0.82, 0.3)) };
        S.wires = add(new T.Mesh(ribbons(T, lines), K.shader(VS_WIRE, FS_WIRE, S.WU, Object.assign(K.blend.soft(), { side: T.DoubleSide }))), 4); }
      S.fw = fw; S.at = at; S.az0 = Math.atan2(fw[0], -fw[1]); const TOP = c.cp[1] + HC, lyn = (fra, til, o) => F.lyn(Object.assign({ fra, til, farge: '#8fa8ff', kjerne: '#f4f7ff', grener: 6 }, o));
      /* De fjerne lynene (formen tegnes én gang), lynet i masta, lynet bak ham når han viser seg, og stedets lyn ved din Pokémon. */
      S.far = FAR.map(([xs, D], i) => { const p = at(xs, D), q = at(xs + (rnd(i, 21) - 0.5) * 60, D * 0.94); return { L: lyn([q[0], TOP, q[1]], [p[0], YD, p[1]], { seed: 3 + i * 5, bredde: D * 0.0042, ujevn: 0.07, px: 2.4 }), top: [q[0], q[1]], dir: [p[0] - c.cp[0], p[1] - c.cp[2]] }; });
      { const m = MASTS[1], tp = mastP(m, 0, 1.0); S.rod = { L: lyn([tp[0] + 60, TOP, tp[2] - 90], tp, { seed: 41, bredde: 2.0, grener: 5, px: 2.8 }), top: [tp[0] + 60, tp[2] - 90], dir: [tp[0] - c.cp[0], tp[2] - c.cp[2]], p: tp };
        S.rodGn = F.korn('gnister', { n: 110, seed: 5, kilde: { p: tp, r: 1.5 }, str: [0.5, 1.5], fart: { v: [16, 60], spre: 1.5, opp: 8 }, g: 46, liv: [0.7, 1.8], gulv: YD, strekk: 0.05, t0: -1e5 }); }
      { const p = at(402, 760); S.ent = { L: lyn([p[0] - 50, TOP, p[1] - 60], [p[0], YD, p[1]], { seed: 77, bredde: 3.4, grener: 7, px: 3.2 }), top: [p[0] - 50, p[1] - 60], dir: [p[0] - c.cp[0], p[1] - c.cp[2]] }; }
      /* Lysbuene mellom mastene (fase 2): fra armene på den første til armene på den andre, over hodet hans, og en bue til mellom den andre og den tredje. */
      S.arcs = [[0, 1, -1, 0, 0.3, 11], [0, 1, 1, 1, 0.26, 23], [1, 2, -1, 0, 0.34, 31]].map(([a, b, s, j, takt, sd]) => { const A = mastP(MASTS[a], s * ARMS[j][1], ARMS[j][0] - 0.04), B = mastP(MASTS[b], s * ARMS[j][1], ARMS[j][0] - 0.04);
        return { L: F.lyn({ fra: A, til: B, seed: sd, buer: 7, bredde: 3.0, ujevn: 0.03, farge: '#ffd84a', kjerne: '#fffbe0', px: 2.8 }), takt, A, B }; });
      /* Gnistene i ledningene (hele kampen): små byger fra isolatorene. Regnet: en boks rundt kameraet. Trafoen som ryker i fase 2: røyk lyst nedenfra, langt unna. */
      S.gn = [[0, -1, 0], [1, 1, 0], [1, -1, 1], [2, 1, 0]].map(([mi, s, j], i) => { const p = mastP(MASTS[mi], s * ARMS[j][1], ARMS[j][0] - 0.045), k = 1 + mi * 0.8;
        return { p, P: 4.3 + 1.7 * i, K: F.korn('gnister', { n: 60, seed: 60 + i, kilde: { p, r: 0.6 * k }, str: [0.34 * k, 0.95 * k], fart: { dir: [0, -0.2, 0], v: [8 * k, 30 * k], spre: 2.2, opp: 3 * k }, g: 40 * k, liv: [0.6, 1.5], gulv: YD, strekk: 0.05, vind: [WIND[0] * 14, 0, WIND[2] * 14], drag: 0.6, t0: -1e5 }) }; });
      S.rain = F.korn('regn', { n: 520, seed: 2, felt: [34, 20, 34], fart: { dir: [WIND[0] * 0.32, -1, WIND[2] * 0.32], v: [17, 22], spre: 0.03 }, str: [0.014, 0.024], a: 0.42, lys: 1.3, naer: [1.6, 5] });
      { const p = at(236, 720); S.trafo = [p[0], YD + 2, p[1]]; }
      return S; },
    dress(S, K_, T, fig, m) { const F = S.fx; S.mp = [m.x, m.z];
      /* Stedets lyn slår ned i taket like foran din Pokémon (mot Zapdos), og strømmen kryper utover det våte stålet som et tre. */
      const q = [m.x * 0.9, 0, m.z * 0.9], TOP = CAM.cp[1] + HC; S.fp = q;
      S.fld = { L: F.lyn({ fra: [q[0] - 22, TOP, q[2] - 60], til: q, seed: 19, grener: 6, bredde: 0.2, ujevn: 0.06, farge: '#9fb4ff', kjerne: '#ffffff', px: 2.6 }), top: [q[0] - 22, q[2] - 60], dir: [q[0] - CAM.cp[0], q[2] - CAM.cp[2]] };
      S.tree = F.lyn({ flate: { p: [q[0], 0.03, q[2]], n: [0, 1, 0], r: 28 }, seed: 5, grener: 8, bredde: 0.05, farge: '#ffd84a', kjerne: '#fff6c8', px: 1.5 });
      S.fgn = F.korn('gnister', { n: 80, seed: 31, kilde: { p: q, r: 0.3 }, fart: { v: [5, 15], spre: 1.25, opp: 4 }, glo: 1.1, t0: -1e5 }); },
    state(S, t, o, st) { const F = S.fx, U = K.U(), SU = S.SU, RU = S.RU, c = CAM.cp, { p2, eT, fT, rT } = st, rg = sm5(p2), tR = rT < 1e8 ? t - rT : 1e12;
      F.bilde(t); K.far(4200); S.sky.position.set(c[0], c[1], c[2]);
      /* Hvilke lyn som står nå: [lynet, t0, styrke]. De jevne slagene (hvert femte sekund, oftere i fase 2), masta, entréen og stedets lyn. */
      const on = new Map(), put = (B, t0, k) => { const q = on.get(B); if (!q || q[0] < t0) on.set(B, [t0, k]); };
      for (const [t0, k] of recent(t, 5.2, 7, 0.12, 3.2)) { const j = (k * 3 + (rnd(k, 8) < 0.3 ? 1 : 0)) % (S.far.length + 1); put(j < S.far.length ? S.far[j] : S.rod, t0, 1); }
      if (tR < 1e11) for (const [t0, k] of recent(t - tR, 2.3, 17, 0.12, 3.2)) if (t0 > 1.4) { const j = (k * 5 + 2) % (S.far.length + 2); put(j < S.far.length ? S.far[j] : S.rod, tR + t0, 1); }
      if (eT < 4) put(S.ent, t - eT + 0.12, 1); if (fT < 4) put(S.fld, t - fT + 0.45, 0.7);
      let bl = 0, bd = [0, -1], nb = 0, nf = 0; const all = S.far.concat([S.rod, S.ent, S.fld]);
      for (const B of all) { const q = on.get(B); if (!q) { B.L.o3.visible = false; continue; } const b = B.L.slag(t, q[0]) * q[1], a = t - q[0], dl = Math.hypot(B.dir[0], B.dir[1]) || 1, glow = a < 0 ? 0 : 0.5 * b + 0.26 * Math.exp(-a / 0.22) + (a < 0.3 ? 0.2 * (floor(a * 30) % 3 === 0 ? 1 : 0.3) : 0);
        if (b > bl) { bl = b; bd = [B.dir[0] / dl, B.dir[1] / dl]; }
        if (nf < 2 && glow > 0.01) { SU.uFl.value[nf].set(Math.atan2(B.dir[0], -B.dir[1]), min(0.4, Math.atan2(HC, dl) * 0.6), glow * (dl < 100 ? 0.5 : 1), min(0.42, 0.2 + 18 / dl)); nf++; }
        if (nb < 3 && a > -0.02 && a < 3) { RU.uBolt.value[nb].set(B.dir[0] / dl, B.dir[1] / dl, (a < 0 ? 0 : 1.2 * b + 0.14 * Math.exp(-a / 0.5)) * (dl < 100 ? 0.45 : 1), min(0.05, 0.022 + 0.5 / dl)); nb++; } }
      for (let i = nf; i < 2; i++) SU.uFl.value[i].z = 0; for (let i = nb; i < 3; i++) RU.uBolt.value[i].z = 0;
      /* Kornmo inne i skyene mellom slagene (to plasser i dekket som lyser svakt i ulik takt): himmelen lever hele tiden, uten at bildet blinker. */
      for (let i = 0; i < 2; i++) { const P = [3.7, 5.9][i], k = floor(t / P + i * 0.37), a = t - (k - i * 0.37) * P, I = (0.3 + 0.3 * rg) * (pulse(a - 0.4, 0.07, 0.3) + 0.7 * pulse(a - 0.75, 0.05, 0.4));
        SU.uFl.value[2 + i].set(S.az0 + (rnd(k, 32 + i) - 0.5) * 0.9, 0.07 + 0.1 * rnd(k, 30 + i), I, 0.16 + 0.1 * rnd(k, 34 + i)); }
      /* Fase 2: kraftverket slår ut. 0,0–0,55 s: lampene flakker og dør. 0,55 s: trafoen ryker (ett blink, så brann og røyk). Fra 0,9 s: lysbuer mellom mastene. */
      const out = rT < 1e8 ? rT : -1, lamp = out < 0 ? 1 : out < 0.55 ? (out < 0.12 ? 1 : out < 0.26 ? 0.66 : out < 0.4 ? 0.36 : 0.12) : 0, tf = out - 0.55, tb = tf >= 0 && tf < 1 / 30 ? 1 : tf >= 1 / 30 && tf < 2 / 30 ? 0.35 : 0, fire = tf > 0 ? 0.55 + 0.25 * sin(t * 7.1) * sin(t * 2.9) : 0;
      if (tb > bl) { bl = tb; const d = [S.trafo[0] - c[0], S.trafo[2] - c[2]], l = Math.hypot(d[0], d[1]); bd = [d[0] / l, d[1] / l]; }
      let ab = 0; S.arcs.forEach((A, i) => { const k = out > 0.9 + 0.5 * i ? 1 : 0; ab = max(ab, A.L.knitre(t + i * 0.11, { takt: A.takt, styrke: k }) * (i === 2 ? 0.5 : 1)); });
      S.gn.forEach((g, i) => { const P = rg > 0.5 ? g.P * 0.42 : g.P, k = floor(t / P); g.K.t0(k * P + 0.5 * P * rnd(k, 40 + i)); });
      S.rodGn.t0(on.has(S.rod) ? on.get(S.rod)[0] : -1e5);
      { const a = fT < 98 ? fT - 0.45 : -1; S.tree.kryp(t, t - a, 0.3, { til: t - a + 1.5, ut: 0.9, styrke: 0.8 }); if (a < 0) S.tree.o3.visible = false; S.fgn.t0(a >= 0 ? t - a : -1e5); S.ta = a; }
      /* Stedets lys. Mørkt og kaldt; lynet er nøkkellyset i ett bilde. Kassas lys: lynet lyser regnet og røyken, brannen røyken nedenfra. */
      const fl = bl, kx = bd[0], kz = bd[1];
      U.uKey.value.set(kx * 0.6, 0.75, kz * 0.6).normalize(); U.uKeyC.value.setRGB(0.1 + 1.0 * fl, 0.12 + 1.1 * fl, 0.18 + 1.3 * fl); U.uShC.value.setRGB(0.5 + 0.4 * fl, 0.56 + 0.44 * fl, 0.78 + 0.5 * fl);
      U.uRim.value.set(kx, 0.25, kz).normalize(); U.uRimK.value = 1 + 5 * fl; U.uGlow.value = 0; U.uFog.value.set(150, 2500, 0.95); U.uFogC.value.setRGB(0.03 + 0.022 * fl + 0.012 * rg, 0.036 + 0.025 * fl + 0.01 * rg, 0.055 + 0.03 * fl);
      S.LU.uLd.value.set(kx * 0.8, 0.5, kz * 0.8, fl * 0.9 + 0.25 * ab); SU.uSk.value.set(t * 0.0045, t * 0.0016, lamp, 0.6 * lamp);   /* uten rest: verdien ganges med ulike tall i skyggeleggeren, så et sprang ville flyttet skyene et rykk */ SU.uSk2.value.x = rg; SU.uFire.value.set(Math.atan2(S.trafo[0] - c[0], -(S.trafo[2] - c[2])), 0.5 * fire + 1.5 * tb, 0.2, 0);
      SU.uFl.value[3].set(S.az0 + 0.2, 0.13, max(SU.uFl.value[3].z, out > 0.9 ? 0.34 + 0.5 * ab : 0), 0.36);
      RU.uRf.value.w = 0.05 * rg + 0.12 * ab; S.TU.uTw.value.x = lamp; S.PU.uOut.value = out < 0 ? 0 : out < 0.12 ? 0 : out < 0.26 ? 0.34 : out < 0.4 ? 0.67 : out < 0.55 ? 0.9 : 1.1; S.PU.uLk.value = 1;
      { const h = o.hit, hk = h && h[2] >= 0 && h[2] < 2.2 ? 1 : 0; RU.uRing.value[0].set(h ? h[0] : 0, h ? h[1] : 0, hk ? 1 + 16 * h[2] : 0, hk ? 1.6 * (1 - h[2] / 2.2) : 0);
        const a = S.ta; RU.uRing.value[1].set(S.fp[0], S.fp[2], a >= 0 ? 1 + 22 * a : 0, a >= 0 && a < 2.4 ? 2.2 * (1 - a / 2.4) : 0); }
      S.WU.uHot.value.set(rg * (out > 0.9 ? 1 : 0), 1, 0, 0);
      F.lys(0, [c[0] + kx * 260, 160, c[2] + kz * 260], '#cfdcff', 420, 3.2 * fl); F.lys(1, S.trafo, '#ff8a2c', 60, 2.4 * fire + 6 * tb); F.lys(2, S.fp, '#ffe98a', 12, S.ta >= 0 ? 1.4 * Math.exp(-S.ta / 0.4) : 0);
      S.rain.sett({ a: 0.42 + 0.3 * rg }); S.rain.u.uWind.value.set(WIND[0] * 5.5 * rg, 0, WIND[2] * 5.5 * rg);
      S.bl = bl; S.bd = bd; S.rg = rg; S.ab = ab; S.lamp = lamp; S.fire = fire; },
    scene(As, S3, sn, q) { const P = q.P, t = As.t, bl = S3.bl || 0, rg = S3.rg || 0, ab = S3.ab || 0, ta = S3.ta == null ? -1 : S3.ta, zf = ta >= 0 ? Math.exp(-ta / 0.35) : 0, bx = S3.bd ? S3.bd[0] : 0, lx = bx > 0.25 ? 1 : -1;
      /* Lyset på de to: natt og regn, med lynet som kant fra den siden det slår, og gult fra buene over ham i fase 2. Din egen lyses av stedets lyn når det slår ned. */
      C.lightSet({ amb: C.blend(C.blend('#e4e6f2', '#ece6d2', 0.5 * rg), '#f8f9ff', min(1, bl) * 0.6), sat: 1.04, lift: '#080b18',
        lights: [{ col: '#dfe8ff', a: 0.08 + 0.3 * min(1, bl), h: 0.6, top: 1 }, { col: '#ffe14a', a: 0.1 * rg + 0.22 * ab, h: 0.5, top: 1 }],
        rim: [{ col: '#dfe6ff', dx: -lx, dy: 1, a: 0.3 + 0.7 * min(1, bl) }, { col: '#ffe14a', dx: 0, dy: 1, a: 0.34 * rg + 0.3 * ab }],
        me: { amb: C.blend('#c6c9da', '#f4f0e0', min(1, bl * 0.6 + 0.5 * zf)), lights: [{ col: '#ffe98a', a: 0.4 * zf, h: 0.7 }, { col: '#dfe8ff', a: 0.06 + 0.25 * min(1, bl), h: 0.6, top: 1 }], rim: [{ col: '#dfe6ff', dx: -lx, dy: 1, a: 0.3 + 0.6 * min(1, bl + zf) }] } });
      /* Speilbildet hans i det våte stålet, og skyggene. */
      if (C.cur.sp) C.monRefl(As.foe[0], As.foe[1] + 2, 1.6 * As.fk, { box: 1, ft: As.ft, a: 0.16 + 0.2 * min(1, bl), len: 0.5, hq: 1 });
      C.contact(As.foe[0], As.foe[1] + 3, 64 * As.fk, { a: 0.55, col: '#02040a', sy: 0.15 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.5, col: '#02040a', sy: 0.2 });
      /* Varsellysene på mastene (røde, rolig puls i hver sin takt), og de dør med anlegget. */
      if (S3.lamp > 0.02) MASTS.forEach((m, i) => { if (i === 0) return; const p = mastP(m, 0, 1.005), s = K.proj(p[0], p[1], p[2]); if (s.z >= 1) return; const k = S3.lamp * (0.55 + 0.45 * sin(t * (1.5 + 0.23 * i) + i * 2.1)); C.blob(s.x, s.y, 9 - i * 1.5, '#ff2a16', 0.5 * k, 1); C.blob(s.x, s.y, 2.6 - 0.4 * i, '#ffb09a', 0.9 * k, 1); });
      P.bloom = 0.3 + 0.1 * min(1, bl) + 0.1 * ab; P.bloomT = 0.56; P.vig = 0.3; P.vigc = '#01020a'; P.grain = 0.035; P.grade = { sat: 1.02, con: 1.05, exp: 1, tint: '#eef2ff' };
      if (bl > 0.02) { P.fl = 0.07 * min(1, bl); P.fc = '#cfdcff'; } if (zf > 0.5) P.sh = (P.sh || 0) + 1.2 * zf; } });
})();
