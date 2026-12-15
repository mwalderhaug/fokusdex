'use strict';
/* Fokusdex – Raikou (243): bare KAMPARENAEN i 3D (arenaløftet, bolk D, bygget av Fable 15.12 etter work/raids3d/arena_fable_D.md og work/FABLE.md).
   Hentes av G3C.load(243) (kroken arn1, linja X.ARN_D) med c3/fx.js foran. Introen er fortsatt sprite-filmen; dette er stedet en 3D-intro senere bygges i.
   'c3:243a'  SLETTA I TORDENVÆR OM NATTA. Raikou står på et lavt, vått svaberg som stikker opp av det høye graset. Bak ham er sletta åpen: gras i bølger, pytter som
              speiler himmelen, en fjellknaus langt til venstre og akasier i silhuett (den store brer krona si over bildet mellom de to). Over alt ligger et fiolett
              skydekke som lyser innenfra. Det er natt: lyset er lynet. Hvert lyn lyser skyene, graset og pyttene i ett bilde og blir stående som en form som kjøles.
              Vinden kommer fra ham, mot deg: regnet står på skrå, graset legger seg, og strå flyr forbi.
              Rundt labbene hans kryper ladningen ut over det våte berget (han er strømmen i uværet).
              Stedet slår til (Thunderstorm): lynet slår ned ved din Pokémon, med gnister, sprut og en ring gjennom graset.
              Fase 2: lynet slår ned rundt ham, fire nedslag på to sekunder, og der det slår ned, tar graset fyr. Bålene brenner videre i regnet som pytter av
              oransje lys på den fiolette sletta, de speiler seg i vannet og lyser graset og ham. Skydekket blir villere, regnet tettere, og lynene kommer dobbelt så ofte.
   1 enhet ≈ 0,4 m. Plassen (der han står) er origo, bakken er y = 0. Kameraet står lavt (3,4 enheter, i brysthøyde) og ser mot −z og litt mot +x.
   Uten pakken hentes aldri denne fila, så det enkle stedet står som før. Det som er bygget og valgene: work/raids3d/arena_fable_D_status.md. */
(() => {
  if (typeof G3D === 'undefined' || typeof CINE === 'undefined' || typeof G3C === 'undefined' || !G3D.K || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd } = K, CO = K.GLSL.COMMON;
  const ID = 243, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const pulse = (a, up, dn) => a < 0 ? 0 : a < up ? sm5(a / up) : Math.exp(-(a - up) / dn);
  const f2 = v => (Math.round(v * 1000) / 1000).toFixed(3);

  /* ---------- Stedet i tall ---------- */
  const CAM = { cp: [-9.6, 3.4, 23.2], tg: [-3.6, 1.0, 0], fv: 36, kq: 0.02 }, AIM = [377, 198], HC = 210;
  const fpx = 192 / Math.tan(CAM.fv * PI / 360);
  /* Kameraet som tall (samme sikting som X.arena gjør): retningen a (0 = mot −z) og stupet th, så plassen treffer AIM. gnd(xs, ys) = punktet på bakken bak en piksel. */
  const VIEW = (() => { let a = Math.atan2(-CAM.cp[0], CAM.cp[2]), th = 0.1;
    const prj = (x, y, z) => { const dx = x - CAM.cp[0], dy = y - CAM.cp[1], dz = z - CAM.cp[2], fx = sin(a), fz = -cos(a), fw = dx * fx + dz * fz, D = fw * cos(th) - dy * sin(th); return [256 + fpx * (-dx * fz + dz * fx) / D, 192 - fpx * (fw * sin(th) + dy * cos(th)) / D, D]; };
    for (let i = 0; i < 40; i++) { const q = prj(0, 0, 0); a += (q[0] - AIM[0]) / fpx * 0.9; th += (q[1] - AIM[1]) / fpx * 0.9; }
    return { a, th, prj }; })();
  const FW = [sin(VIEW.a), -cos(VIEW.a)], AZ0 = VIEW.a, DH = VIEW.prj(0, 0, 0)[2];
  const at = (xs, D) => { const r = (xs - 256) / fpx * D; return [CAM.cp[0] + FW[0] * D - FW[1] * r, CAM.cp[2] + FW[1] * D + FW[0] * r]; };
  const gnd = (xs, ys) => { const ct = cos(VIEW.th), st = sin(VIEW.th), u = (xs - 256) / fpx, v = (192 - ys) / fpx, d = [FW[0] * ct - FW[1] * u + FW[0] * st * v, -st + ct * v, FW[1] * ct + FW[0] * u + FW[1] * st * v], k = -CAM.cp[1] / d[1]; return [CAM.cp[0] + d[0] * k, CAM.cp[2] + d[2] * k]; };
  const azOf = xs => AZ0 + Math.atan((xs - 256) / fpx);
  const WIND = [-0.995, -0.1];                                         /* fra ham mot deg: mot venstre i bildet */
  /* Svaberget han står på: to lober (midt x, z · halvakser · dreining). Pyttene: på berget og utover sletta. Bålene i fase 2: [x i bildet, y i bildet, radius, tent (s etter raseriet)]. */
  const ROCK = [[1.6, -0.5, 8.6, 4.3, -0.3], [-3.2, 1.4, 4.6, 2.7, 0.45]];
  const PUD = [[-2.9, 2.9, 2.1, 0.85, 0.5], [4.9, 1.5, 1.7, 0.7, -0.3], [3.2, -2.6, 1.9, 0.6, 0.15], [-1.2, -2.9, 1.2, 0.45, -0.2],
    [-13.5, -4, 3.2, 1.2, 0.2], [-20, 4.5, 3.6, 1.3, -0.15], [10.5, -9.5, 3.8, 1.1, 0.1], [-5, -15, 4.4, 1.3, 0.3], [15.5, 3.5, 2.6, 1.0, -0.35], [-12.5, 10, 2.4, 1.0, 0.25],
    [-29, -21, 6.5, 1.9, 0.1], [21, -23, 6.5, 2.1, -0.1], [1, -33, 8, 2.2, 0.2], [-16, -42, 9, 2.4, -0.2], [30, -48, 10, 2.6, 0.15], [-44, -9, 6, 1.8, 0.3]]
    .concat([[432, 185, 7.5, 2.8, -0.2], [86, 189, 5.5, 2.1, 0.15], [42, 214, 4.2, 1.7, 0.3], [322, 173, 6.5, 2.1, 0.1], [150, 168, 8, 2.4, -0.1]].map(([xs, ys, rx, rz, a]) => { const p = gnd(xs, ys); return [p[0], p[1], rx, rz, a]; }));   /* regndammene som synes fra kampens kamera: [x i bildet, y i bildet, halvakser, dreining] */
  const FIRE = [[288, 213, 1.05, 0.5], [70, 171, 2.1, 1.8], [478, 148, 2.6, 1.15], [301, 151, 3.2, 2.5]].map(([xs, ys, R, t0]) => { const p = gnd(xs, ys); return { p: [p[0], 0, p[1]], R, t0 }; });
  const shapeFn = (name, L, e0) => `float ${name}(vec2 p, float nz){ float m = 0.; ` + L.map(([x, z, rx, rz, a]) => `{ vec2 q = p - vec2(${f2(x)}, ${f2(z)}); q = vec2(${f2(cos(a))} * q.x + ${f2(sin(a))} * q.y, ${f2(-sin(a))} * q.x + ${f2(cos(a))} * q.y) / vec2(${f2(rx)}, ${f2(rz)}); m = max(m, 1. - smoothstep(${f2(e0)}, 1., length(q) + nz)); }`).join(' ') + ' return m; }';
  const inShape = (L, x, z, grow) => { for (const [cx, cz, rx, rz, a] of L) { const dx = x - cx, dz = z - cz, qx = (cos(a) * dx + sin(a) * dz) / (rx + grow), qz = (-sin(a) * dx + cos(a) * dz) / (rz + grow); if (qx * qx + qz * qz < 1) return true; } return false; };

  /* ---------- GLSL ---------- */
  /* Himmelen: et lavt dekke sett nedenfra (planprojeksjon, så valkene trykkes sammen mot horisonten), mørk indigo med fiolette buker, og en blek fiolett stripe under
     dekket ved horisonten (det er den som gir silhuettene). Regnvegger henger fra dekket. uSt = (raseriet, driften, regnveggenes drift, 0). uFl = lyn i skyene
     (retning, høyde, styrke, bredde). Fjellene: en lav rygg, og knausen til venstre. */
  const SKYFN = `uniform sampler2D uTex; uniform vec4 uSt, uFl[3]; uniform vec3 uFlC;
float sq(float x){ return x * x; }
vec3 skyCol(vec3 d, float bias){ float e = d.y, az = atan(d.x, -d.z), rg = uSt.x, eh = max(e, 0.); vec2 q = d.xz / (eh + .17), dr = vec2(uSt.y, uSt.y * .13);
  float n1 = texture2D(uTex, q * .045 + dr, bias).r, n2 = texture2D(uTex, q * .16 + n1 * .14 + dr * 2.3, bias).g, n3 = texture2D(uTex, q * .5 + dr * 4., bias).b;
  float bel = smoothstep(.34, .74, n2 * .68 + n3 * .32) * (.3 + .7 * n1);
  vec3 dk = mix(vec3(.040, .034, .086), vec3(.034, .022, .066), rg), lt = mix(vec3(.265, .200, .435), vec3(.345, .165, .430), rg);
  vec3 col = mix(dk, lt, bel * bel) * (1. - .3 * smoothstep(.05, .5, eh)) + vec3(.06, .045, .10) * smoothstep(.6, .86, n1) * (.5 + .5 * n3);
  col = mix(col, mix(vec3(.47, .34, .66), vec3(.56, .25, .50), rg) * (.76 + .4 * n3), exp(-eh * mix(7.5, 12., rg)) * .88);                       /* stripa under dekket */
  float cur = texture2D(uTex, vec2(az * 1.9 - uSt.z, .37), bias).r, cur2 = texture2D(uTex, vec2(az * 4.3 - uSt.z * 1.7, .61), bias).g;
  float rain = smoothstep(mix(.56, .4, rg), .8, cur * .7 + cur2 * .42) * smoothstep(mix(.2, .34, rg), .012, eh);
  col = mix(col, mix(vec3(.125, .100, .205), vec3(.085, .052, .135), rg) * (.9 + .2 * n3), rain * .7);                                             /* regnveggene */
  vec3 gl = vec3(0.); for (int i = 0; i < 3; i++) { float da = mod(az - uFl[i].x + 3.14159265, 6.2831853) - 3.14159265, de = (e - uFl[i].y) / (uFl[i].w * .7); gl += uFlC * uFl[i].z * exp(-da * da / (uFl[i].w * uFl[i].w) - de * de); }
  col += gl * (.16 + 1.25 * n2 * n2 + .35 * n3) * (1. - .5 * rain);
  float dm = (az - (${f2(azOf(52))})) / .105, pk = .046 * exp(-dm * dm) * (.7 + .6 * texture2D(uTex, vec2(az * 1.7, .21), bias).r) + .012 * exp(-sq((az - (${f2(azOf(118))})) / .05));
  float r1 = .007 + .012 * texture2D(uTex, vec2(az * .23 + .7, .13), bias).r + pk, r2 = .003 + .007 * texture2D(uTex, vec2(az * .41 + .3, .61), bias).g;
  col = mix(col, vec3(.072, .058, .120) + gl * .05, (1. - smoothstep(r1 - .0018, r1 + .0012, e)) * (1. - .5 * rain)); col = mix(col, vec3(.034, .029, .058), 1. - smoothstep(r2 - .0018, r2 + .0012, e));
  if (e < 0.) col = vec3(.04, .036, .06);
  return col; }`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_SKY = `varying vec3 vW;
${CO}
${SKYFN}
void main(){ gl_FragColor = vec4(skyCol(normalize(vW - cameraPosition), 0.), 1.); }`;
  const FIREFN = `uniform vec4 uFire[4]; uniform vec3 uFireC;
vec3 fireLys(vec3 w, vec3 N){ vec3 s = vec3(0.); for (int i = 0; i < 4; i++) { if (uFire[i].w <= 0.) continue; vec3 q = vec3(uFire[i].x, uFire[i].z * .6, uFire[i].y) - w; float d2 = dot(q, q); s += uFireC * uFire[i].w * (max(dot(N, normalize(q)), 0.) * .75 + .25) / (1. + d2 / (uFire[i].z * uFire[i].z * 3.5)) * (1. - smoothstep(uFire[i].z * 2., uFire[i].z * 7., sqrt(d2))); } return s; }`;
  /* Bakken: mørk, våt jord under graset og svaberget han står på (skifrig stein som glinser). Pyttene speiler himmelen, lynet og bålene, og regnet slår ringer i dem.
     uRing = ringer etter treff og nedslag. Der det brenner, er bakken svidd, med en kant som gløder. */
  const FS_GND = `varying vec3 vW, vN; uniform vec4 uRing[3], uBolt;
${CO}
${SKYFN}
${FIREFN}
${shapeFn('rockM', ROCK, 0.86)}
${shapeFn('pudM', PUD, 0.7)}
float ringN(vec2 p, float sc, float sp){ vec2 g = p * sc, c = floor(g), f = fract(g) - .5; float h = h21(c), t = fract(uTime * sp * (.6 + .8 * h) + h * 7.), r = length(f - (h22(c) - .5) * .5);
  return sin((r - t * .42) * 60.) * exp(-sq((r - t * .42) * 14.)) * (1. - t) * step(.25, h); }
void main(){ vec2 p = vW.xz; float n1 = texture2D(uTex, p * .05).r, n2 = texture2D(uTex, p * .21).g, n3 = texture2D(uTex, p * .9).b;
  float rk = rockM(p, (n1 - .5) * .34 + (n2 - .5) * .12), pk = pudM(p, (n2 - .5) * .4 + (n1 - .5) * .2);
  vec3 soil = mix(vec3(.070, .064, .056), vec3(.130, .112, .090), n2) * (.8 + .4 * n3);
  float st = texture2D(uTex, vec2(dot(p, vec2(.31, .12)) * .42 + n1 * .5, dot(p, vec2(-.12, .31)) * .07)).b, ck = 1. - smoothstep(.0, .035, abs(n2 - .5));
  vec3 stone = mix(vec3(.150, .150, .190), vec3(.310, .300, .350), st) * (.8 + .4 * n3) * (1. - .5 * ck);
  vec3 alb = mix(soil, stone, rk) * (1. - .5 * smoothstep(.02, .5, rk) * (1. - smoothstep(.5, .98, rk)));
  vec3 V = normalize(cameraPosition - vW); float rp = ringN(p, .9, .9) + ringN(p + 11.3, 1.7, 1.3) * .7;
  vec3 N = normalize(vec3(rp * .14 * pk + (n3 - .5) * .12 * (1. - pk), 1., rp * .1 * pk + (n2 - .5) * .12 * (1. - pk)));
  for (int i = 0; i < 3; i++) { vec2 q = p - uRing[i].xy; float d = length(q) - uRing[i].z, k = uRing[i].w * exp(-d * d * 1.2); N.xz += normalize(q + 1e-4) * sin(d * 5.) * k * .5; }
  N = normalize(N); vec3 R = reflect(-V, N); R.y = abs(R.y); float fr = pow(1. - max(dot(N, V), 0.), 2.6), F = mix(.05, .92, fr);
  vec3 sky = min(skyCol(R, 1.), vec3(1.3)); vec2 rh = normalize(R.xz + 1e-5); float c = dot(rh, uBolt.xy), s = sqrt(max(1. - c * c, 0.));
  vec3 bl = uFlC * uBolt.z * step(0., c) * exp(-sq(s / uBolt.w)) * (1. - smoothstep(0., .6, R.y));
  vec3 fm = vec3(0.); float sc = 0., em = 0.;
  for (int i = 0; i < 4; i++) { vec4 f = uFire[i]; if (f.w <= 0.) continue; vec2 q = f.xy - p; float d = length(q), kk = min(f.w, 1.);
    sc = max(sc, (1. - smoothstep(f.z * .75, f.z * 1.3, d + (n2 - .5) * f.z * .7)) * kk);
    em += exp(-sq((d - f.z * (1.12 + .3 * (n3 - .5))) / (f.z * .13))) * kk * (.4 + .6 * n3);
    float al = dot(rh, q), pd = abs(rh.x * q.y - rh.y * q.x), hy = R.y / max(length(R.xz), 1e-3) * al;
    fm += uFireC * f.w * step(0., al) * exp(-sq(pd / (f.z * .75))) * (1. - smoothstep(0., f.z * 2.8, hy)); }
  alb = mix(alb, vec3(.010, .009, .008), sc * (1. - rk) * .92);
  vec3 dif = alb * (uShC + uKeyC * max(dot(N, uKey), 0.) + fireLys(vW, N) * 1.5); float wet = mix(.2, .5, rk);
  vec3 col = mix(dif + (sky + bl * .2 + fm * .3) * F * wet, dif * .35 + (sky + bl * .9 + fm * 1.5) * F, pk);
  col += vec3(1., .40, .07) * em * (1. - rk) * (1. - pk) * (.5 + .3 * sin(uTime * 5. + n3 * 20.));
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Graset: tørt, høyt savannegras i tuster, vått og mørkt. aP = (x, z, høyde, frø), aQ = bredden. Vinden legger det i bølger (uWd), treff og nedslag sender ringer gjennom
     det (uGu), og der det brenner (uFire), svis det ned til stubber, med glør i kanten. Lynet og bålene lyser det. */
  const VS_GRS = `attribute vec4 aP; attribute float aQ; varying vec3 vW; varying vec4 vI; varying vec2 vF; uniform vec4 uWd, uGu[2], uFire[4]; uniform float uTime;
float sq(float x){ return x * x; }
void main(){ float sd = aP.w, ya = sd * 6.2832, c = cos(ya), s = sin(ya); vec3 p = position; p.xz = mat2(c, -s, s, c) * p.xz * aQ;
  vec2 b = aP.xy; float h = position.y, H = aP.z, burn = 0., fli = 0., edge = 0.;
  for (int i = 0; i < 4; i++) { vec4 f = uFire[i]; if (f.w <= 0.) continue; float d = length(f.xy - b), kk = min(f.w, 1.);
    burn = max(burn, (1. - smoothstep(f.z * .8, f.z * 1.35, d + (fract(sd * 7.7) - .5) * f.z * .6)) * kk); fli += f.w / (1. + d * d / (f.z * f.z * 3.5)) * (1. - smoothstep(f.z * 2., f.z * 7., d)); edge = max(edge, exp(-sq((d - f.z * 1.3) / (f.z * .3))) * kk); }
  H *= 1. - .9 * burn;
  float wv = sin(dot(b, uWd.xy) * .16 - uTime * 2.4 + sin(b.y * .07 + uTime * .3) * 2.) * .5 + .5, sw = sin(uTime * (1.9 + fract(sd * 3.)) + sd * 40.);
  vec2 bend = uWd.xy * uWd.z * (.35 + .85 * wv + .14 * sw);
  for (int i = 0; i < 2; i++) { vec2 q = b - uGu[i].xy; float r = length(q); bend += q / max(r, .01) * uGu[i].w * exp(-sq((r - uGu[i].z) / (3. + r * .06))); }
  vec3 w = vec3(b.x, 0., b.y) + p * vec3(1., H, 1.) + vec3(bend.x, -dot(bend, bend) * .32, bend.y) * h * h * H;
  vW = w; vI = vec4(h, sd, wv, burn); vF = vec2(fli, edge); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FS_GRS = `varying vec3 vW; varying vec4 vI; varying vec2 vF; uniform vec4 uGf; uniform vec3 uFireC;
${CO}
void main(){ float h = vI.x, sd = vI.y; vec3 alb = mix(vec3(.045, .050, .028), mix(vec3(.33, .30, .14), vec3(.46, .38, .18), fract(sd * 5.3)), smoothstep(.05, .85, h)) * (.8 + .34 * fract(sd * 9.1));
  alb = mix(alb, vec3(.56, .50, .30), smoothstep(.72, .95, h) * .45); alb = mix(alb, vec3(.02, .017, .014), vI.w * .9);
  vec3 col = alb * (uShC * .9 + uKeyC * (.3 + .8 * vI.z * h) + uFireC * vF.x * (.5 + 1.2 * h)) + vec3(.50, .46, .78) * uGf.x * h * h * (.2 + .8 * vI.z) * .25;
  col += vec3(1., .42, .08) * vF.y * smoothstep(.35, 1., h) * (.35 + .65 * fract(sd * 13. + floor(uTime * 6.) * .37)) * .8;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Akasiene: stamme, greiner og en flat krone. aK = (1 = krone, hvor mye vinden tar). Kronen er flosset i kanten (støyen biter av silhuetten). */
  const VS_TRE = `attribute vec2 aK; varying vec3 vW, vN; varying vec2 vK; uniform vec4 uWd; uniform float uTime;
void main(){ vec4 w = modelMatrix * vec4(position, 1.); w.xz += uWd.xy * uWd.z * aK.y * (1.3 + .8 * sin(uTime * 1.3 + w.x * .05) + .3 * sin(uTime * 3.1 + w.z * .21));
  vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vK = aK; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_TRE = `varying vec3 vW, vN; varying vec2 vK; uniform sampler2D uTex;
${CO}
${FIREFN}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (!gl_FrontFacing) N = -N;
  if (vK.x > .5) { float n = texture2D(uTex, vW.xz * .11 + vW.y * .17).g, ed = 1. - abs(dot(N, V)); if (n < ed * ed * 1.05 - .1) discard; }
  vec3 alb = vK.x > .5 ? vec3(.034, .048, .032) : vec3(.066, .052, .044);
  vec3 col = alb * (uShC * (.7 + .3 * N.y) + uKeyC * max(dot(N, uKey), 0.) + fireLys(vW, N) * 2.2);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW) * .8), 1.); }`;
  /* Steinene på berget: våt skifer som tar blinket i kanten. */
  const FS_STEIN = `varying vec3 vW, vN;
${CO}
${SKYFN}
${FIREFN}
void main(){ vec3 V = normalize(cameraPosition - vW), Nf = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(Nf, V) < 0.) Nf = -Nf; vec3 N = normalize(mix(Nf, normalize(vN), .4));
  float st = texture2D(uTex, vec2(vW.y * .9 + vW.x * .13, dot(vW.xz, vec2(.21, .17)))).b, n = texture2D(uTex, vW.xz * .4 + vW.y * .3).g;
  vec3 alb = mix(vec3(.130, .130, .165), vec3(.290, .280, .330), st) * (.8 + .4 * n); vec3 R = reflect(-V, N); R.y = abs(R.y); float fr = pow(1. - max(dot(N, V), 0.), 3.);
  vec3 col = alb * (uShC * (.65 + .35 * N.y) + uKeyC * max(dot(N, uKey), 0.) + fireLys(vW, N) * 1.6) + min(skyCol(R, 2.), vec3(1.2)) * fr * .5 * max(N.y * .5 + .5, 0.);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Byggeklosser ---------- */
  const merge = (T, parts) => { let n = 0; const G = parts.map(([g, k, sw]) => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return [q, k, sw]; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), A = new Float32Array(n * 2); let o = 0;
    for (const [q, k, sw] of G) { const c = q.attributes.position.count; P.set(q.attributes.position.array, o * 3); N.set(q.attributes.normal.array, o * 3); for (let i = 0; i < c; i++) { A[(o + i) * 2] = k; A[(o + i) * 2 + 1] = sw; } o += c; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('aK', new T.BufferAttribute(A, 2)); return g; };
  /* En akasie med høyden H: stammen heller litt og deler seg under midten i fire greiner som bærer en bred, flat krone (rundt 1,8 ganger høyden). */
  const acacia = (T, sd, H) => { const parts = [], R = i => rnd(i, sd), Q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), M = new T.Matrix4(), one = new T.Vector3(1, 1, 1);
    const tube = (a, b, ra, rb, sw) => { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); Q.setFromUnitVectors(Y, d.normalize()); M.compose(new T.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), Q, one); parts.push([new T.CylinderGeometry(rb, ra, L, 5, 1, true).applyMatrix4(M), 0, sw]); };
    const blob = (c, r, sw) => { Q.identity(); M.compose(new T.Vector3(c[0], c[1], c[2]), Q, new T.Vector3(r[0], r[1], r[2])); parts.push([new T.SphereGeometry(1, 9, 5).applyMatrix4(M), 1, sw]); };
    const lean = (R(1) - 0.5) * 0.3 * H, fk = [lean, H * 0.44, (R(2) - 0.5) * 0.1 * H], kn = [lean * 0.45, H * 0.24, 0];
    tube([0, 0, 0], kn, H * 0.046, H * 0.036, 0); tube(kn, fk, H * 0.036, H * 0.03, 0.06);
    for (let i = 0; i < 4; i++) { const an = (i + 0.6 * R(10 + i)) / 4 * TAU, sp = H * (0.42 + 0.25 * R(20 + i)), e = [fk[0] + cos(an) * sp, H * (0.86 + 0.07 * R(30 + i)), fk[2] + sin(an) * sp * 0.8], m = [fk[0] + cos(an) * sp * 0.45, H * 0.7, fk[2] + sin(an) * sp * 0.36];
      tube(fk, m, H * 0.026, H * 0.018, 0.14); tube(m, e, H * 0.018, H * 0.01, 0.3);
      blob([e[0], e[1] + H * 0.04, e[2]], [H * (0.3 + 0.1 * R(40 + i)), H * 0.055, H * (0.24 + 0.08 * R(50 + i))], 0.42); }
    blob([fk[0], H * 0.95, fk[2]], [H * 0.52, H * 0.06, H * 0.4], 0.42);
    return merge(T, parts); };
  const tuft = T => { const P = [], blade = (a, lean) => { const c = cos(a), s = sin(a), q = [[-0.06, 0], [0.06, 0], [-0.05, 0.6], [0.05, 0.6], [-0.08, 0.8], [0.08, 0.8], [0, 1]].map(v => [c * v[0] + s * lean * v[1] * v[1], v[1], -s * v[0] + c * lean * v[1] * v[1]]);
      for (const t of [[0, 1, 2], [2, 1, 3], [2, 3, 4], [4, 3, 5], [4, 5, 6]]) for (const i of t) P.push(q[i][0], q[i][1], q[i][2]); };
    blade(0, 0.14); blade(2.1, 0.22); blade(4.2, 0.18);
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); return g; };
  const strikeAt = (k, P, seed) => k * P + 0.6 * P * rnd(k, seed);
  const lastStrike = (t, P, seed) => { const k0 = floor((t + 0.12) / P) + 1; for (let k = k0; k > k0 - 4; k--) { const t0 = strikeAt(k, P, seed); if (t0 <= t + 0.12) return [t0, k]; } return [-1e9, 0]; };

  /* ---------- Reserven i 2D ---------- */
  const scene2 = S => { const g = C.g, t = S.t, gr = g.createLinearGradient(0, 0, 0, 136); gr.addColorStop(0, '#0a0814'); gr.addColorStop(0.7, '#241a3c'); gr.addColorStop(1, '#58407a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 136);
    for (let i = 0; i < 7; i++) C.blob(((rnd(i, 61) * 700 - t * (5 + 6 * rnd(i, 62))) % 760 + 760) % 760 - 120, 16 + 70 * rnd(i, 63), 120 + 80 * rnd(i, 64), '#0c0a1a', 0.55, 0, 0.34);
    const gf = g.createLinearGradient(0, 134, 0, 384); gf.addColorStop(0, '#1a1c22'); gf.addColorStop(0.3, '#14160f'); gf.addColorStop(1, '#0a0c08'); g.fillStyle = gf; g.fillRect(0, 134, 512, 250);
    C.blob(372, 206, 150, '#1c1c26', 0.8, 0, 0.2); C.lightSet({ amb: '#d6d2ec', sat: 0.98, lift: '#0c0a18', rim: [{ col: '#d8d0ff', dx: 0, dy: 1, a: 0.4 }] });
    C.contact(S.foe[0], S.foe[1] + 1, 62 * S.fk, { a: 0.4, col: '#040308', sy: 0.14 }); C.contact(S.me[0], S.me[1] - 3, 60 * S.mk, { a: 0.4, col: '#040308', sy: 0.2 }); };
  const front2 = S => { const rg = S.p2 || 0; C.parts('rain', { n: 44 + floor(44 * rg), seed: 12, cols: ['#8a86b0', '#c8c4e8'], a: 0.3 + 0.24 * rg, spd: 1.6 + 0.8 * rg, wind: -0.6 - 1.1 * rg, z: [0.55, 1] }); };
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 134, use: [], pose: { cz: 1.075, k: 1.12, km: 1.9 }, scene: scene2, front: front2,
    ev: { enter: { len: 0.9, cues: [[0.12, 'sfx', 'Thunder'], [0.12, 'thud']] }, field: { len: 1.7, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Thunderbolt']] }, rage: { len: 2.9, cues: [[0, 'rumble'], [0.5, 'boom'], [0.5, 'sfx', 'Thunder'], [0.85, 'cry'], [1.8, 'thud']] } } });

  /* ---------- Stedet i 3D ---------- */
  X.arena(ID, { home: [0, 0, 0], foe: AIM, me: [190, 372], models: [], edge: null, env: { rim: '#d8d0ff', glow: '#000000', fog: '#1a1630', glowH: 1, ink: '#07060e' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
      const SU = S.SU = { uTex: F.U.uTex, uSt: K.uv(V4(0, 0, 0, 0)), uFl: K.uv([0, 1, 2].map(() => V4(0, 0.2, 0, 0.2))), uFlC: K.uv(V3(0.80, 0.74, 1.0)) };
      const FU = S.FU = { uFire: K.uv([0, 1, 2, 3].map(() => V4(0, 0, 1, 0))), uFireC: K.uv(V3(1.0, 0.5, 0.15)) };
      S.sky = add(new T.Mesh(new T.SphereGeometry(600, 40, 24), K.shader(VS_W, FS_SKY, Object.assign({}, SU), { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      S.GU = Object.assign({ uRing: K.uv([0, 1, 2].map(() => V4(0, 0, 0, 0))), uBolt: K.uv(V4(0, -1, 0, 0.05)) }, SU, FU);
      S.gnd = add(new T.Mesh(new T.PlaneGeometry(3600, 3600).rotateX(-PI / 2), K.shader(VS_W, FS_GND, S.GU)));
      S.GRU = Object.assign({ uWd: K.uv(V4(WIND[0], WIND[1], 0.3, 0)), uGu: K.uv([0, 1].map(() => V4(0, 0, 0, 0))), uGf: K.uv(V4(0.1, 0, 0, 0)) }, FU);
      /* Steinene på og ved berget: lave, flate, aldri bak ham. [x i bildet, y i bildet, radius, frø] */
      { const mat = K.shader(VS_W, FS_STEIN, Object.assign({}, SU, FU), { side: T.DoubleSide });
        for (const [xs, ys, r, sd] of [[318, 207, 0.95, 3], [303, 199, 0.55, 5], [470, 203, 1.15, 8], [498, 196, 0.7, 11], [333, 186, 0.6, 14], [455, 186, 0.8, 17], [24, 232, 1.5, 21], [108, 190, 1.2, 24]]) { const p = gnd(xs, ys), m = K.boulder(r, sd, { d: 2, j: 0.24, sy: 0.55, flat: 1, mat }); m.position.set(p[0], -0.05, p[1]); m.rotation.y = sd * 1.7; add(m); } }
      /* Akasiene: den store står i gløtten bak de to og brer krona over øvre del av bildet; to små står langt ute mot horisonten. [x i bildet, avstand, høyde, frø, dreining] */
      { const mat = K.shader(VS_TRE, FS_TRE, Object.assign({ uTex: F.U.uTex, uWd: S.GRU.uWd }, FU), { side: T.DoubleSide });
        for (const [xs, D, H, sd, ro] of [[172, 150, 12.8, 4, 0.6], [472, 330, 14, 9, 2.1], [118, 420, 16, 13, 4.0]]) { const p = at(xs, D), m = add(new T.Mesh(acacia(T, sd, H), mat)); m.position.set(p[0], 0, p[1]); m.rotation.y = ro; } }
      /* Graset: tuster i rader på tvers av blikket, tette nær oss og større og glisnere langt unna. Ikke på berget og ikke i pyttene, og foran ham bare så høyt at han står fri. */
      { const A = [], Q = []; let n = 0;
        for (let D = 8.5, r = 0; D < 420 && n < 7400; r++) { const sp = 0.9 * (1 + D / 46), wd = 0.8 * (1 + D / 52), x0 = -40 - D * 0.62, x1 = 40 + D * 0.62;
          for (let xs = x0 + rnd(r, 1) * wd; xs < x1 && n < 7400; xs += wd * (0.75 + 0.5 * rnd(n + r * 977, 2))) { const j = (rnd(n, 3) - 0.5) * sp * 0.5, p = [CAM.cp[0] + FW[0] * (D + j) - FW[1] * xs, CAM.cp[2] + FW[1] * (D + j) + FW[0] * xs];
            if (inShape(ROCK, p[0], p[1], 0.1 + 0.5 * rnd(n, 4)) || inShape(PUD, p[0], p[1], 0.15)) continue;
            let H = (1.5 + 1.1 * rnd(n, 5)) * (1 + D / 200); const sx = 256 + fpx * xs / (D + j);
            if (sx > 286 && sx < 500 && D + j < DH) H = min(H, CAM.cp[1] * (1 - (D + j) / DH) * 0.82 + 0.12); if (H < 0.3) continue;
            A.push(p[0], p[1], H, rnd(n, 6)); Q.push(0.62 + D / 30); n++; }
          D += sp; }
        const g = tuft(T); g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aQ', new T.InstancedBufferAttribute(new Float32Array(Q), 1)); g.instanceCount = n;
        S.grass = add(new T.Mesh(g, K.shader(VS_GRS, FS_GRS, S.GRU, { side: T.DoubleSide }))); }
      /* Lynene ute på sletta: formen tegnes én gang. [x i bildet, avstand, frø] */
      S.bolts = [[300, 700, 3], [480, 560, 9], [150, 860, 14], [34, 640, 21], [244, 900, 27]].map(([xs, D, sd]) => { const p = at(xs, D), q = at(xs + (rnd(sd, 2) - 0.5) * 60, D * 0.95); return { L: F.lyn({ fra: [q[0], HC, q[1]], til: [p[0], 0, p[1]], seed: sd, grener: 6, bredde: D * 0.0042, ujevn: 0.075, farge: '#a48cff', kjerne: '#f8f4ff', px: 2.6 }), az: Math.atan2(p[0] - CAM.cp[0], -(p[1] - CAM.cp[2])), dir: [p[0] - CAM.cp[0], p[1] - CAM.cp[2]], p }; });
      /* Nedslagene rundt ham i fase 2, og bålene de tenner. Det nærmeste (mellom de to) har damp der regnet treffer ilden. */
      S.near = FIRE.map((f, i) => { const p = f.p, D = Math.hypot(p[0] - CAM.cp[0], p[2] - CAM.cp[2]);
        return { L: F.lyn({ fra: [p[0] + (rnd(i, 71) - 0.5) * 16, 48, p[2] - 5 - 8 * rnd(i, 72)], til: p, seed: 40 + i * 7, grener: 5, bredde: 0.1 + D * 0.0042, ujevn: 0.09, farge: '#a48cff', kjerne: '#ffffff', px: 2.8 }), dir: [p[0] - CAM.cp[0], p[2] - CAM.cp[2]], az: Math.atan2(p[0] - CAM.cp[0], -(p[2] - CAM.cp[2])), D,
          I: F.ild({ p, linje: [[p[0] + FW[1] * f.R * 1.25, 0, p[2] - FW[0] * f.R * 1.25], [p[0] - FW[1] * f.R * 1.25, 0, p[2] + FW[0] * f.R * 1.25]], n: Math.round(6 + f.R * 2.5), bredde: 0.2 + f.R * 0.17, hoyde: 1.15 + f.R * 0.6, a: 0.9, farger: ['#ffd27a', '#ff9a22', '#e04a10', '#6a1004'], vind: [WIND[0] * 2.2, 0, WIND[1] * 2.2], seed: 3 + i, royk: 0, glor: { n: i ? 22 : 34, str: [0.02 + f.R * 0.012, 0.05 + f.R * 0.03], vind: [WIND[0] * 2.2, 0, WIND[1] * 2.2], liv: [1.6, 3.6] } }),
          gn: F.korn('gnister', { n: i ? 36 : 70, seed: 50 + i, kilde: { p, r: 0.3 }, fart: { v: [4, 13 + f.R * 2], spre: 1.25, opp: 4 }, str: [0.012 + f.R * 0.008, 0.04 + f.R * 0.02], glo: 1.2, farger: ['#ffffff', '#d8ccff', '#9a84ff', '#2c2470'], t0: -1e5 }) }; });
      S.damp = F.slor('damp', { n: 6, seed: 9, kilde: [FIRE[0].p[0], 1.2, FIRE[0].p[2]], r0: 0.9, opp: 1.7, str: [0.4, 0.75], liv: [2.2, 4], vind: [WIND[0] * 2.6, 0, WIND[1] * 2.6], farge: '#c8c0dc', skygge: '#5a5270', hot: '#ff8a3a', hotk: 1.2, a: 0.2, t0: 1e9 });
      /* Ladningen som kryper ut over det våte berget fra labbene hans. */
      S.stat = F.lyn({ flate: { p: [0.2, 0.03, 0.5], n: [0, 1, 0], r: 6.2 }, seed: 23, grener: 7, bredde: 0.05, farge: '#a48cff', kjerne: '#f4f0ff', px: 1.7 });
      /* Lufta: regnet (en boks rundt kameraet), strå som flyr med vinden, og regndisen som ligger lavt over sletta. */
      S.rain = F.korn('regn', { n: 600, seed: 2, felt: [36, 20, 36], fart: { dir: [WIND[0] * 0.3, -1, WIND[1] * 0.3], v: [19, 25], spre: 0.03 }, str: [0.014, 0.024], farger: ['#e8e4ff', '#a8a4cc', '#7a78a4', '#34304e'], a: 0.5, lys: 1.3, naer: [1.6, 5] });
      S.straa = F.korn('blader', { n: 44, seed: 5, kilde: { p: [24, 1.4, 4], r: [3, 1.3, 17], form: 'boks' }, fart: { dir: [WIND[0], 0.1, WIND[1]], v: [8, 16], spre: 0.2 }, liv: [3, 6], g: 0.7, drag: 0.3, vind: [WIND[0] * 7, 0, WIND[1] * 7], turb: [1.2, 0.3, 0.5, 0.5], str: [0.05, 0.12], farger: ['#e6dcae', '#6e6a3c', '#3c4024', '#0c1008'], lys: 1.5, gulv: 0, skli: 2, naer: [3, 8] });
      S.dis = F.teppe({ y: 0, hoyde: 3.2, farge: '#6c6496', skygge: '#1a1630', a: 0.012, vind: [WIND[0] * 1.6, WIND[1] * 1.6], frekv: 0.02, hull: 0.46, topp: 1.6, langt: 260 });
      return S; },
    dress(S, K_, T, fig, m) { const F = S.fx; S.mp = [m.x, m.z]; const g = K.ray(312, 240, 0), q = [g.x, 0, g.z]; S.fp = q;   /* nedslaget ved din Pokémon: i gløtten mellom de to, over tekstboksen */
      S.fld = { L: F.lyn({ fra: [q[0] + 1.5, 44, q[2] - 7], til: q, seed: 19, grener: 6, bredde: 0.17, ujevn: 0.09, farge: '#a48cff', kjerne: '#ffffff', px: 2.8 }), dir: [q[0] - CAM.cp[0], q[2] - CAM.cp[2]] };
      S.fgn = F.korn('gnister', { n: 80, seed: 31, kilde: { p: q, r: 0.3 }, fart: { v: [5, 15], spre: 1.25, opp: 4 }, glo: 1.2, farger: ['#ffffff', '#d8ccff', '#9a84ff', '#2c2470'], t0: -1e5 });
      S.puff = F.ring('vann', { p: q, R: 9, hoyde: 2, tf: 0.9, t0: 1e9, nr: 80 });
      S.hgn = F.korn('gnister', { n: 46, seed: 37, kilde: { p: [0, 0.1, 0.9], r: [1.6, 0.1, 0.6], form: 'skive' }, fart: { v: [3, 9], spre: 1.3, opp: 3 }, str: [0.012, 0.035], glo: 1.2, farger: ['#ffffff', '#d8ccff', '#9a84ff', '#2c2470'], t0: -1e5 }); },
    state(S, t, o, st) { const F = S.fx, U = K.U(), SU = S.SU, c = CAM.cp, { p2, eT, fT, rT } = st, rg = sm5(p2), out = rT < 1e8 ? rT : -1, fa = fT < 98 ? fT - 0.45 : -1, fh = o.fh == null ? 99 : o.fh, aT = o.aT == null ? 99 : o.aT;
      F.bilde(t); K.far(3200); S.sky.position.set(c[0], c[1], c[2]);
      if (S.kald) { for (const m of S.kald) m.visible = false; S.kald = null; }   /* oppvarmingen fra første bilde skjules igjen */
      /* Lynene ute på sletta: hvert sjette sekund, dobbelt så ofte i fase 2. Mens nedslagene rundt ham går (de første 3,4 s av raseriet), tier de. Entréen får sitt eget. */
      const P1 = rg > 0.5 ? 2.9 : 6.3; let s0 = lastStrike(t, P1, 7), bi = (s0[1] * 2 + 1) % S.bolts.length; if (eT < 3.5) { s0 = [t - eT + 0.12, 0]; bi = 1; }
      if (out >= 0) { const ts = s0[0] - (t - out); if (ts > -0.25 && ts < 3.4) s0 = [-1e9, 0]; }
      let bl = 0, bd = [0, -1], nz = 0;
      S.bolts.forEach((B, i) => { if (i !== bi || t - s0[0] > 3.2 || t - s0[0] < -0.12) { B.L.o3.visible = false; return; } const b = B.L.slag(t, s0[0]), a = t - s0[0], dl = Math.hypot(B.dir[0], B.dir[1]); bl = b; bd = [B.dir[0] / dl, B.dir[1] / dl];
        SU.uFl.value[0].set(B.az, 0.13, a < 0 ? 0 : 0.42 * b + 0.26 * Math.exp(-a / 0.22), 0.26); S.GU.uBolt.value.set(bd[0], bd[1], a < 0 ? 0 : 1.2 * b + 0.14 * Math.exp(-a / 0.5), 0.03); });
      if (t - s0[0] > 3.2 || t - s0[0] < -0.12) { SU.uFl.value[0].z = 0; S.GU.uBolt.value.z = 0; }
      /* Nedslagene rundt ham (fase 2): ett for hvert bål, i tur, og så slår et av dem ned igjen hvert niende sekund. Det første lyser alt; de andre er svakere blink. */
      const U4 = S.FU.uFire.value; let fk0 = 0;
      S.near.forEach((N, i) => { const f = FIRE[i], age = out < 0 ? -1 : out - f.t0; let sa = age, w = i ? 0.55 : 1;
        if (age > 6) { const Pn = 9.1, q = (out - 3.4) / Pn, k = floor(q), a2 = (q - k) * Pn; if (k % 4 === i && k >= 1) { sa = a2 - 1.3; w = 0.6; } }
        const b = sa >= -0.12 && sa < 3 ? N.L.slag(t, t - sa) : (N.L.o3.visible = false, 0); N.gn.t0(sa >= 0 && sa < 3 ? t - sa : -1e5);
        if (b * w > bl) { bl = b * w; const dl = Math.hypot(N.dir[0], N.dir[1]); bd = [N.dir[0] / dl, N.dir[1] / dl]; SU.uFl.value[0].set(N.az, 0.3, 0.5 * b * w, 0.5); S.GU.uBolt.value.set(bd[0], bd[1], 1.2 * b * w, 0.05); }
        if (sa >= 0 && sa < 2) nz = max(nz, Math.exp(-sa / 0.32) * min(1, 26 / N.D) * w);
        /* bålet: tennes i nedslaget, blusser opp og faller til ro, og får et nytt pust når lynet slår ned igjen. Svimerket kryper sakte utover. */
        const k = age < 0 ? 0 : (0.3 + 0.7 * sm5(age / 0.9)) * (1 + 0.55 * Math.exp(-age / 1.3) + (sa >= 0 && sa !== age ? 0.5 * Math.exp(-sa / 1.2) : 0)), ly = k * N.I.lys(t);
        N.I.o3.visible = k > 0.01; N.I.u.uK.value = min(k, 1.15); N.I.u.uH.value = (1.15 + f.R * 0.6) * (0.55 + 0.45 * min(k, 1.3)); if (N.I.glor) { N.I.glor.o3.visible = k > 0.01; N.I.glor.t0(age < 0 ? 1e9 : t - age); }
        U4[i].set(f.p[0], f.p[2], f.R * (1 + 0.4 * (1 - Math.exp(-max(age, 0) / 22))), ly); if (!i) fk0 = ly; });
      S.damp.o3.visible = out >= FIRE[0].t0; S.damp.t0(out >= FIRE[0].t0 ? t - (out - FIRE[0].t0) : 1e9);
      /* Stedet slår til: lynet ved din Pokémon. */
      { const b = fa >= -0.12 && fa < 3 ? S.fld.L.slag(t, t - fa) : (S.fld.L.o3.visible = false, 0); if (b > bl) { bl = max(bl, 0.8 * b); const dl = Math.hypot(S.fld.dir[0], S.fld.dir[1]); bd = [S.fld.dir[0] / dl, S.fld.dir[1] / dl]; }
        S.fgn.t0(fa >= 0 ? t - fa : -1e5); S.puff.t0(fa >= 0 ? t - fa : 1e9); S.puff.front.o3.visible = fa >= 0 && fa < 6; if (S.puff.rusk) S.puff.rusk.o3.visible = fa >= 0 && fa < 6; }
      /* Kornmo inne i dekket (to felt i hver sin takt), og et glimt over ham når han går til angrep. */
      { const P = 4.3, k = floor(t / P), a = t - k * P; SU.uFl.value[1].set(AZ0 + (rnd(k, 32) - 0.5) * 0.9, 0.05 + 0.15 * rnd(k, 30), (0.16 + 0.26 * rg) * (pulse(a - 0.4, 0.07, 0.3) + 0.7 * pulse(a - 0.75, 0.05, 0.4)), 0.15 + 0.1 * rnd(k, 34)); }
      { const P = rg > 0.5 ? 3.1 : 6.1, k = floor(t / P + 0.37), a = t - (k - 0.37) * P, at2 = aT < 2 ? 0.55 * (pulse(aT - 0.2, 0.05, 0.25) + 0.6 * pulse(aT - 0.42, 0.05, 0.3)) : 0;
        if (at2 > 0.02) SU.uFl.value[2].set(azOf(400), 0.16, at2, 0.2); else SU.uFl.value[2].set(AZ0 + (rnd(k, 33) - 0.5) * 0.9, 0.06 + 0.16 * rnd(k, 31), (0.14 + 0.3 * rg) * (pulse(a - 0.3, 0.06, 0.26) + 0.6 * pulse(a - 0.6, 0.05, 0.34)), 0.13 + 0.1 * rnd(k, 35)); }
      /* Ladningen på berget: et svakt kryp nå og da, sterkere når han blir truffet, og stående i raseriet. */
      { const Ps = 4.7, ks = floor(t / Ps), as = t - ks * Ps - 1.1;
        if (fh < 1.3) S.stat.kryp(t, t - fh, 0.22, { til: t - fh + 0.45, ut: 0.6, styrke: 1.15, puls: 1.4 }); else if (out >= 0) S.stat.kryp(t, t - out, 0.5, { styrke: 0.42 + 0.3 * rg + 0.12 * sin(t * 7.3) * sin(t * 3.1), puls: 0.9 }); else if (as >= 0 && as < 1.5) S.stat.kryp(t, t - as, 0.3, { til: t - as + 0.5, ut: 0.7, styrke: 0.55, puls: 1.2 }); else S.stat.o3.visible = false;
        S.hgn.t0(fh < 1.6 ? t - fh : -1e5); }
      /* Stedets lys: natt. Et svakt, kaldt lys fra dekket; lynet er nøkkellys i ett bilde; bålene lyser selv (uFire). I raseriet kommer regndisen nærmere. */
      const gust = 0.5 + 0.5 * sin(t * 0.47) * sin(t * 0.19 + 1), wk = 0.34 + 0.18 * gust + 0.5 * rg + (out >= 0 && out < 3 ? 0.35 * pulse(out, 0.4, 1.2) : 0);
      U.uKey.value.set(bd[0] * 0.5 * bl - 0.15, 0.85, bd[1] * 0.5 * bl - 0.3).normalize(); U.uKeyC.value.setRGB(0.27 + 0.9 * bl, 0.25 + 0.88 * bl, 0.45 + 1.0 * bl); U.uShC.value.setRGB(0.19 + 0.05 * rg + 0.16 * bl, 0.17 + 0.15 * bl, 0.32 + 0.03 * rg + 0.2 * bl);
      U.uRim.value.set(0, 0.6, -0.8).normalize(); U.uRimK.value = 1; U.uGlow.value = 0; U.uFog.value.set(mix(150, 80, rg), mix(1300, 620, rg), 0.94); U.uFogC.value.setRGB(mix(0.125, 0.11, rg) + 0.05 * bl, mix(0.10, 0.07, rg) + 0.045 * bl, mix(0.20, 0.155, rg) + 0.07 * bl);
      SU.uSt.value.set(rg, t * 0.0042 + (out < 0 ? 0 : 0.004 * (out < 3 ? out * out / 6 : out - 1.5)), t * 0.011 + (out < 0 ? 0 : 0.018 * (out < 3.2 ? out * out / 6.4 : out - 1.6)), 0);
      S.GRU.uWd.value.set(WIND[0], WIND[1], wk, 0); S.GRU.uGf.value.x = 0.36 + 0.1 * rg + 1.3 * bl;
      const h = o.hit, hk = h && h[2] >= 0 && h[2] < 2 ? 1 : 0;
      S.GRU.uGu.value[0].set(h ? h[0] : 0, h ? h[1] : 0, hk ? 2 + 26 * h[2] : 0, hk ? 0.9 * (1 - h[2] / 2) : 0); S.GRU.uGu.value[1].set(S.fp[0], S.fp[2], fa >= 0 ? 2 + 30 * fa : 0, fa >= 0 && fa < 2.4 ? 1.3 * (1 - fa / 2.4) : 0);
      S.GU.uRing.value[0].set(h ? h[0] : 0, h ? h[1] : 0, hk ? 1 + 14 * h[2] : 0, hk ? 1.4 * (1 - h[2] / 2) : 0); S.GU.uRing.value[1].set(S.fp[0], S.fp[2], fa >= 0 ? 1 + 20 * fa : 0, fa >= 0 && fa < 2.2 ? 2 * (1 - fa / 2.2) : 0);
      S.GU.uRing.value[2].set(0, 0.6, fh < 2 ? 0.6 + 9 * fh : 0, fh < 2 ? 1.2 * (1 - fh / 2) : 0);
      S.rain.sett({ a: 0.5 + 0.3 * rg }); S.rain.u.uWind.value.set(WIND[0] * (3 + 8 * rg), 0, WIND[1] * (3 + 8 * rg)); S.dis.u.uA.value = 0.012 + 0.016 * rg;
      F.lys(0, [c[0] + bd[0] * 200, 110, c[2] + bd[1] * 200], '#dcd4ff', 360, 3 * bl); F.lys(1, fa >= 0 && fa < 2 ? S.fp : [0, 0.6, 0.8], '#cfc4ff', fa >= 0 && fa < 2 ? 12 : 5, fa >= 0 && fa < 2 ? 1.4 * Math.exp(-fa / 0.4) : fh < 1 ? 0.9 * Math.exp(-fh / 0.3) : 0); F.lys(2, [FIRE[0].p[0], 1.2, FIRE[0].p[2]], '#ff8a30', 7, 1.5 * fk0);
      if (!S.varm) { S.varm = 1; S.kald = []; S.scene.traverse(m => { if (m.isMesh && !m.visible) { m.visible = true; S.kald.push(m); } }); }   /* første bilde: alt det skjulte tegnes én gang, så skyggeleggerne er bygget før raseriet trenger dem */
      S.bl = bl; S.bd = bd; S.rg = rg; S.fa = fa; S.nz = nz; S.fk0 = fk0; S.fh = fh; S.out = out; },
    scene(As, S3, sn, q) { const P = q.P, bl = S3.bl || 0, rg = S3.rg || 0, fa = S3.fa == null ? -1 : S3.fa, zf = fa >= 0 ? Math.exp(-fa / 0.35) : 0, lx = S3.bd && S3.bd[0] > 0.25 ? 1 : -1, nz = S3.nz || 0, fk = min(1.4, S3.fk0 || 0), fh = S3.fh == null ? 99 : S3.fh, hz = fh < 1 ? Math.exp(-fh / 0.25) : 0;
      C.lightSet({ amb: C.blend(C.blend('#d2cee8', '#c4bcdc', rg), '#f8f6ff', min(1, bl) * 0.55), sat: 1, lift: C.blend('#100e1e', '#0c0816', rg),
        lights: [{ col: '#e8e2ff', a: 0.1 + 0.3 * min(1, bl) + 0.16 * hz, h: 0.6, top: 1 }, { col: '#ff9440', a: 0.2 * fk, h: 0.5 }], rim: [{ col: C.blend('#cfc6ff', '#b49cff', rg), dx: -lx * (bl > 0.1 ? 1 : 0), dy: 1, a: 0.42 + 0.5 * min(1, bl) }, { col: '#ff9a48', dx: ASJ ? 1 : -1, dy: -0.25, a: 0.34 * fk }],   /* asj: brannkanten fra bålet til venstre for Raikou (FIRE[0], 288 × 213; før dx −1) */
        me: { amb: C.blend(C.blend('#c6c2dc', '#b8b0d0', rg), '#f8f6ff', min(1, bl * 0.5 + 0.4 * zf)), lights: [{ col: '#e8e2ff', a: 0.1 + 0.22 * min(1, bl) + 0.3 * zf, h: 0.6, top: 1 }, { col: '#ff9440', a: 0.16 * fk, h: 0.5 }], rim: [{ col: '#d8d0ff', dx: 0, dy: 1, a: 0.4 + 0.4 * min(1, bl + zf) }, { col: '#ff9a48', dx: ASJ ? -1 : 1, dy: 0.2, a: 0.3 * fk }] } });   /* asj: og fra høyre for din egen (før dx 1) */
      C.contact(As.foe[0] + 1, As.foe[1] + 1, 64 * As.fk, { a: 0.5, col: '#030208', sy: 0.13 }); if (C.cur.sp) C.monRefl(As.foe[0], As.foe[1] + 2, 1.6 * As.fk, { box: 1, ft: As.ft, a: 0.07, len: 0.2, hq: 1 });
      C.contact(As.me[0], As.me[1] - 3, 62 * As.mk, { a: 0.42, col: '#030208', sy: 0.2 });
      P.bloom = 0.18 + 0.1 * min(1, bl) - 0.05 * rg; P.bloomT = 0.78; P.vig = 0.24 + 0.12 * rg; P.vigc = '#05030c'; P.grain = 0.03; P.grade = { sat: 1.04, con: 1.05 + 0.03 * rg, exp: 1 };
      if (bl > 0.02) { P.fl = 0.07 * min(1, bl); P.fc = '#dcd4ff'; } if (zf > 0.5) P.sh = (P.sh || 0) + 1.2 * zf; if (nz > 0.15) P.sh = (P.sh || 0) + 1.5 * nz; } });
})();
