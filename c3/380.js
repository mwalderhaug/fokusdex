'use strict';
/* Fokusdex – Latias (380): bare KAMPARENAEN i 3D (arenaløftet, bolk D, bygget av Fable 15.12 etter work/raids3d/arena_fable_D.md og work/FABLE.md).
   Hentes av G3C.load(380) (kroken arn1, linja X.ARN_D) med c3/fx.js foran. Introen er fortsatt sprite-filmen; dette er stedet en 3D-intro senere bygges i.
   BYEN VED HAVET (som Alto Mare). Den samme byen står i c3/380.js (Latias, solnedgang) og c3/381.js (Latios, natt under fullmånen): filene er like utenom de to
   første tallene under (ID og NIGHT), så de to hører sammen. Endre begge.
   'c3:380a'  Vi står på kaia der den store kanalen munner ut i lagunen. Til venstre går husrekka innover: pusset mur i oker, rosa og terrakotta, røde tak, grønne skodder,
              buer i vannkanten, fortøyningspåler og en gondol som dupper. Innerst står klokketårnet. Til høyre er lagunen åpen, med byens takrygger, kupler og tårn
              som en lav rand i disen, og store skyer over. Alt speiler seg i vannet. Latias svever lavt over kanalen, med skyggen og speilbildet under seg.
              Solnedgang: sola står lavt til høyre og lyser husene, skyene og en glitrende sti over vannet. Natt: fullmånen står over lagunen, vinduene og lyktene
              langs kaia lyser varmt og ligger som lange striper i vannet, og det er stjerner mellom skyene.
              Stedet slår til (Jet Stream): et vindkast går fra den mot din Pokémon som en vifte av sprut.
              Fase 2 (Mega, samtidig med raseriet): vinden løfter vannet i en spiral rundt den (to bånd av vann som skrur seg opp), en ring av sprut går ut,
              skyene jager, vannet går hvitt, gondolen river i fortøyningen, og lyset skifter (solnedgangen blir rød og fiolett; om natta rives skyene opp, så månen
              og stjernene står klare, og jetstrømmen ligger som striper over himmelen).
   1 enhet ≈ 0,4 m. Vannet under den er origo (y = 0); den svever 28 piksler over. Kameraet står i brysthøyde på kaia og ser mot −z og litt mot +x.
   Uten pakken hentes aldri denne fila, så det enkle stedet står som før. Det som er bygget og valgene: work/raids3d/arena_fable_D_status.md. */
(() => {
  if (typeof G3D === 'undefined' || typeof CINE === 'undefined' || typeof G3C === 'undefined' || !G3D.K || !G3C.arena) return;
  const ID = 380, NIGHT = 0;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd, hex } = K, CO = K.GLSL.COMMON;
  const sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const f2 = v => (Math.round(v * 1000) / 1000).toFixed(3);

  /* ---------- Stedet i tall ---------- */
  const CAM = { cp: [-9.6, 3.4, 23.2], tg: [-3.6, 1.0, 0], fv: 36, kq: 0.02 }, AIM = [377, 226], GAPY = 28;
  const fpx = 192 / Math.tan(CAM.fv * PI / 360);
  const VIEW = (() => { let a = Math.atan2(-CAM.cp[0], CAM.cp[2]), th = 0.1;
    const prj = (x, y, z) => { const dx = x - CAM.cp[0], dy = y - CAM.cp[1], dz = z - CAM.cp[2], fx = sin(a), fz = -cos(a), fw = dx * fx + dz * fz, D = fw * cos(th) - dy * sin(th); return [256 + fpx * (-dx * fz + dz * fx) / D, 192 - fpx * (fw * sin(th) + dy * cos(th)) / D, D]; };
    for (let i = 0; i < 40; i++) { const q = prj(0, 0, 0); a += (q[0] - AIM[0]) / fpx * 0.9; th += (q[1] - AIM[1]) / fpx * 0.9; }
    return { a, th, prj }; })();
  const FW = [sin(VIEW.a), -cos(VIEW.a)], RT = [-FW[1], FW[0]], azOf = xs => VIEW.a + Math.atan((xs - 256) / fpx);
  const at = (xs, D) => { const r = (xs - 256) / fpx * D; return [CAM.cp[0] + FW[0] * D - FW[1] * r, CAM.cp[2] + FW[1] * D + FW[0] * r]; };
  const dirOf = (xs, ys) => { const ct = cos(VIEW.th), st = sin(VIEW.th), u = (xs - 256) / fpx, v = (192 - ys) / fpx, d = [FW[0] * ct - FW[1] * u + FW[0] * st * v, -st + ct * v, FW[1] * ct + FW[0] * u + FW[1] * st * v], l = Math.hypot(d[0], d[1], d[2]); return [d[0] / l, d[1] / l, d[2] / l]; };
  const gnd = (xs, ys) => { const d = dirOf(xs, ys), k = -CAM.cp[1] / d[1]; return [CAM.cp[0] + d[0] * k, CAM.cp[2] + d[2] * k]; };
  const WIND = (() => { const x = -RT[0] - 0.3 * FW[0], z = -RT[1] - 0.3 * FW[1], l = Math.hypot(x, z); return [x / l, z / l]; })();   /* fra den mot deg: mot venstre i bildet og mot oss */
  /* Sola (lavt til høyre, halvt ute av bildet) eller månen (høyere, over lagunen). Fargene: [solnedgang, natt]. */
  const SUN = NIGHT ? dirOf(442, 44) : dirOf(492, 103), HOR = VIEW.prj(0, 0, -1e6)[1];
  const P = (a, b) => hex(NIGHT ? b : a), PAL = { c0: P('#2c3a82', '#040814'), c1: P('#d8688a', '#0c1838'), c2: P('#ffa862', '#1c2c56'), cl: P('#ff9e78', '#8a9cc4'), cs: P('#46386c', '#0e1630'), sun: P('#ff9a4a', '#dfe6f4'), sil: P('#3a2a48', '#060a16'), deep: P('#0a2438', '#020810'),
    key: P('#ffb070', '#7a8cc0'), sh: P('#5a5a8a', '#1c2648'), fog: P('#c08a8a', '#0e1830') };
  /* Kaikanten til venstre: [x i bildet, avstand]. Husene står mellom punktene: [høyde, farge 0–3]. */
  const BK = [[-60, 30], [64, 50], [130, 74], [176, 104], [206, 142], [228, 190], [243, 250], [252, 330]].map(([xs, D]) => at(xs, D));
  const HUS = [[36, 0], [30, 2], [34, 1], [28, 3], [32, 0], [27, 2], [30, 1]];
  const PALE = [[292, 178, 3.6, 1], [306, 171, 4.2, 0], [64, 196, 3.4, 0], [86, 188, 4.0, 1], [112, 182, 3.2, 0], [484, 175, 3.8, 1], [498, 188, 3.3, 0]].map(([xs, ys, h, st]) => { const p = gnd(xs, ys); return [p[0], p[1], h, st]; });
  const GON = gnd(120, 197), GAP = gnd(312, 244);

  /* ---------- GLSL ---------- */
  /* Himmelen: tre farger fra horisonten og opp, en glød rundt sola eller månen, store skyer som lyses fra den siden lyset står (tettheten sammenlignet et stykke mot
     lyset gir den lyse kanten), og byens takrygger, kupler og tårn som en lav rand ved horisonten. Om natta: stjerner og lys i vinduene langt borte.
     uSt = (raseriet, skyenes drift, jetstrømmen, 0). */
  const SKYFN = `uniform sampler2D uTex; uniform vec4 uSt; uniform vec3 uSun, uC0, uC1, uC2, uCl, uCs, uSunC, uSil;
float sq(float x){ return x * x; }
float cden(vec2 q, float bias){ return texture2D(uTex, q * .034, bias).r * .62 + texture2D(uTex, q * .105 + .3, bias).g * .38; }
vec3 skyCol(vec3 d, float bias){ float e = d.y, az = atan(d.x, -d.z), rg = uSt.x, eh = max(e, 0.), md = length(d - uSun);
  vec3 col = mix(uC2, uC1, smoothstep(0., .15, eh)); col = mix(col, uC0, smoothstep(.10, .5, eh)); col += uSunC * (exp(-md * md * 6.) * ${NIGHT ? '.16' : '.26'} + exp(-md * md * 50.) * ${NIGHT ? '.3' : '.4'});
  ${NIGHT ? `{ vec2 g = vec2(az * 80., e * 80.), c = floor(g), f = fract(g) - .5; float h = h21(c); col += vec3(.85, .9, 1.) * step(.93, h) * exp(-dot(f - (h22(c) - .5) * .6, f - (h22(c) - .5) * .6) * 70.) * smoothstep(.02, .2, eh) * .7; }` : ''}
  vec2 q = d.xz / (eh + .22) + vec2(uSt.y, uSt.y * .3); float dn = cden(q, bias), cl = smoothstep(${NIGHT ? 'mix(.50, .62, rg)' : 'mix(.48, .40, rg)'}, .70, dn), dn2 = cden(q + normalize(uSun.xz) * 1.3, bias), lit = clamp((dn - dn2) * 6. + .45, 0., 1.);
  vec3 cc = mix(uCs, uCl, lit * lit) + uSunC * exp(-md * md * 3.) * .22; ${NIGHT ? '' : 'cc = mix(cc, vec3(.52, .10, .22) * (.5 + lit), rg * .45);'}
  col = mix(col, cc, cl * .93); col = mix(col, uSunC * ${NIGHT ? '1.25 * (.86 + .14 * texture2D(uTex, (d.xy - uSun.xy) * 8. + .4, bias).r)' : 'vec3(1.25, 1.12, .9)'}, (1. - smoothstep(${NIGHT ? '.0190, .0215' : '.031, .035'}, md)) * (1. - cl * ${NIGHT ? '.55' : '.5'}) * ${NIGHT ? '1.' : '(.72 + .28 * smoothstep(-.006, .02, d.y - uSun.y))'});
  float js = uSt.z * smoothstep(.55, .9, texture2D(uTex, vec2(az * .4 - uSt.y * 9., e * 7. + .2), bias).b) * smoothstep(.04, .12, eh) * (1. - smoothstep(.2, .34, eh)); col = mix(col, uCl * 1.1, js * .6);   /* jetstrømmen: striper som jager */
  float kx = az * 170., bl = floor(kx), hh = .004 + .011 * hs(bl * 3.1) * step(.3, hs(bl * 7.7)) + .008 * texture2D(uTex, vec2(az * .5, .5), bias).r;
  float dk = abs(az - (${f2(azOf(470))})), dome = dk < .026 ? .012 + sqrt(max(.026 * .026 - dk * dk, 0.)) * .8 : 0., tk = abs(az - (${f2(azOf(300))})), twr = tk < .004 ? .040 - tk * 2. : 0., tk2 = abs(az - (${f2(azOf(452))})), tw2 = tk2 < .003 ? .030 - tk2 * 2. : 0.;
  hh = max(max(hh, dome), max(twr, tw2)); float sk = 1. - smoothstep(hh - .0012, hh + .0008, e);
  vec3 skc = uSil + uSunC * exp(-md * md * 9.) * .12; ${NIGHT ? 'skc += vec3(1., .72, .38) * step(.86, hs(floor(az * 1100.) * 1.7 + floor(e * 1100.) * 7.3)) * step(.002, e) * .5;' : ''}
  col = mix(col, skc, sk); col = mix(col, uC2 * ${NIGHT ? '.9' : '.82'}, exp(-eh * 60.) * ${NIGHT ? '.3' : '.42'});
  if (e < 0.) col = uC2 * .5;
  return col; }`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_SKY = `varying vec3 vW;
${CO}
${SKYFN}
void main(){ gl_FragColor = vec4(skyCol(normalize(vW - cameraPosition), 0.), 1.); }`;
  /* Vannet: speilbildet av himmelen og byen (tMir, tegnet med et speilet kamera), krusninger, ringer (uRing: 0 under den, 1 treffet på den, 2 treffet på din Pokémon,
     3 stedets vindkast), stien av glitter under sola eller månen, og skum når det blåser. uWv = (vinden 0–1, vindens tid). */
  const FS_VANN = `varying vec3 vW; uniform sampler2D tMir; uniform float uPs; uniform vec4 uRing[4], uWv; uniform vec3 uDeep;
${CO}
${SKYFN}
void main(){ vec2 p = vW.xz, wd = vec2(${f2(WIND[0])}, ${f2(WIND[1])}); float w = uWv.x, tw = uWv.y, n2 = texture2D(uTex, p * .21).g; vec3 V = normalize(cameraPosition - vW);
  vec2 wv = (vec2(texture2D(uTex, p * vec2(.11, .23) + vec2(uTime * .012, uTime * .021)).r, texture2D(uTex, p * vec2(.19, .37) - vec2(uTime * .016, -uTime * .011)).g) - .5) * (.085 + .2 * w);
  float a1 = dot(p, wd) * 1.2 - tw * 3.4 + n2 * 5.; wv += wd * cos(a1) * .16 * w; vec2 g = vec2(0.); float rs = 0.;
  for (int i = 0; i < 4; i++) { vec4 r = uRing[i]; if (r.w > 0.) { vec2 d = p - r.xy; float l = length(d), x = (l - r.z) / (.12 + r.z * .06), e = exp(-x * x) * r.w; g += d / max(l, 1e-3) * e * sin(x * 2.6); rs += e; } }
  vec3 N = normalize(vec3(g.x * .5 + wv.x, 1., g.y * .5 + wv.y)), R = reflect(-V, N); R.y = abs(R.y); float fr = pow(1. - max(dot(N, V), 0.), 3.), F = mix(.40, .97, fr);
  vec2 suv = gl_FragCoord.xy / (vec2(512., 384.) * uPs); vec3 m = texture2D(tMir, vec2(suv.x, 1. - suv.y) + N.xz * vec2(.2, .5)).rgb, col = mix(uDeep * (uShC * 2. + .2), m, F);
  float sg = pow(max(dot(normalize(R * vec3(1., .3, 1.)), normalize(uSun * vec3(1., .3, 1.))), 0.), ${NIGHT ? '90.' : '44.'}), sp = step(.92, h21(floor(p * vec2(4.5, 13.) + vec2(0., tw)) + floor(uTime * 5.) * .37));
  col += uSunC * (sg * ${NIGHT ? '.16' : '.2'} + sg * sp * ${NIGHT ? '.9' : '1.0'}) + uCl * rs * .16;
  float fo = smoothstep(.56, .9, sin(a1) * .5 + .5 + (texture2D(uTex, p * .9).b - .5) * .7) * w * w; col = mix(col, uCl * 1.05 + .1, fo * .55);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Byen. aK = (stoffet, husets nummer), aU = fasadens mål (enheter): 0 pusset mur med vinduer, skodder og buer i vannkanten · 1 røde tak · 2 stein (kaia, tårnet)
     · 3 påler · 4 gondolen · 5 lykter. uLt = (andelen vinduer med lys, lyktene, 0, 0). */
  const VS_BY = `attribute vec2 aK, aU; varying vec3 vW, vN, vO; varying vec2 vK, vU; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vO = position; vN = normalize(mat3(modelMatrix) * normal); vK = aK; vU = aU; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_BY = `varying vec3 vW, vN, vO; varying vec2 vK, vU; uniform sampler2D uTex; uniform vec4 uLt; uniform vec3 uSun, uSunC;
${CO}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (!gl_FrontFacing) N = -N; float k = vK.x, id = vK.y, n = texture2D(uTex, vU * .045 + id * .37).g, n2 = texture2D(uTex, vU * .21).b; vec3 alb, emi = vec3(0.);
  if (k < .5) { float pi = fract(id * .25) * 4.; vec3 pal = pi < 1. ? vec3(.80, .56, .30) : pi < 2. ? vec3(.82, .52, .46) : pi < 3. ? vec3(.84, .74, .58) : vec3(.72, .40, .28);
    alb = pal * (.78 + .34 * n) * (.9 + .2 * n2); alb = mix(alb, alb * vec3(.5, .58, .5), smoothstep(3.6, .3, vU.y) * .7);
    vec2 g = vec2(vU.x / 2.6, (vU.y - 5.4) / 3.7), c = floor(g), f = fract(g) - .5; float up = step(5.4, vU.y), win = step(abs(f.x), .19) * step(abs(f.y + .02), .31) * up, sht = step(.19, abs(f.x)) * step(abs(f.x), .30) * step(abs(f.y + .02), .31) * up;
    vec2 ga = vec2(vU.x / 3.4, 0.), fa = vec2(fract(ga.x) - .5, vU.y); float arc = step(fa.y, 3.6 - 30. * fa.x * fa.x) * step(abs(fa.x), .34) * step(.5, fa.y);       /* buene i vannkanten */
    float lit = step(hs(c.x * 7.3 + c.y * 13.1 + id * 5.7), uLt.x), sill = step(abs(f.x), .25) * step(abs(f.y + .36), .03) * up;
    alb = mix(alb, vec3(.085, .20, .15), sht); alb = mix(alb, vec3(.05, .07, .10) + uSunC * .05 * max(dot(reflect(-V, N), uSun), 0.), win); alb = mix(alb, vec3(.82, .80, .74), sill); alb = mix(alb, vec3(.025, .03, .04), arc);
    alb *= 1. - .25 * step(abs(fract(vU.y / 3.7 - .46) - .5), .015) * up;
    emi = vec3(1., .70, .36) * win * lit * (.62 + .1 * sin(uTime * (.7 + hs(c.x + id)) + c.y * 3.)) + vec3(1., .62, .30) * arc * lit * .1; }
  else if (k < 1.5) alb = mix(vec3(.46, .16, .09), vec3(.74, .30, .16), n) * (.78 + .22 * step(.4, fract(vU.y * 1.5)));
  else if (k < 2.5) alb = mix(vec3(.30, .29, .28), vec3(.50, .48, .45), n) * (.8 + .2 * step(.08, fract(vU.y * .7)) * step(.04, fract(vU.x * .35 + floor(vU.y * .7) * .5)));
  else if (k < 3.5) alb = vO.y > vU.y - .45 ? vec3(.80, .78, .72) : id > .5 ? mix(vec3(.62, .12, .10), vec3(.84, .82, .76), step(.5, fract(vO.y * .55 + atan(N.z, N.x) * .159))) : vec3(.13, .10, .08) * (.7 + .6 * n);
  else if (k < 4.5) alb = vec3(.018, .018, .024) + vec3(.5, .36, .12) * step(.93, vU.y) * .5;
  else { alb = vec3(.04); emi = vec3(1., .74, .40) * uLt.y * 1.5; }
  float sp = k > 3.5 && k < 4.5 ? pow(max(dot(reflect(-V, N), uSun), 0.), 18.) * .5 : 0.;
  vec3 col = alb * (uShC * (.8 + .3 * N.y) + uKeyC * max(dot(N, uKey), 0.)) + emi + uSunC * sp;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW) * .85), 1.); }`;
  /* Spiralen av vann (fase 2): to bånd som skrur seg opp rundt den. aS = (langs båndet 0–1, kanten −1..1, hvilket bånd). uSp = (hvor høyt det er løftet 0–1, tiden, styrken). */
  const VS_SP = `attribute vec3 aS; varying vec3 vS; varying float vZ; uniform vec4 uSp; uniform vec3 uHome;
void main(){ float s = aS.x, an = s * 11. - uSp.y * 2.6 + aS.z * 3.14159, r = mix(4.4, 1.7, s) * (.75 + .25 * uSp.x) + .3 * sin(s * 17. + uSp.y * 3.), h = s * 8.2 * uSp.x, wd = (.46 - .25 * s) * (.4 + .6 * uSp.x);
  vec3 p = uHome + vec3(cos(an) * r, h + aS.y * wd, sin(an) * r); vS = aS; vec4 mv = viewMatrix * vec4(p, 1.); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FS_SP = `varying vec3 vS; varying float vZ; uniform sampler2D uTex; uniform vec4 uSp; uniform vec3 uSpC, uSpD;
${CO}
${X.fx ? X.fx.GLSL.DEP : ''}
void main(){ float s = vS.x, n = texture2D(uTex, vec2(s * 3.1 - uSp.y * 1.1 + vS.z * .4, vS.y * .2 + .3)).g, n2 = texture2D(uTex, vec2(s * 9.3 - uSp.y * 2.3, vS.y * .45)).b, ed = 1. - abs(vS.y);
  float a = smoothstep(.0, .6, ed) * smoothstep(.42, .70, n * .62 + n2 * .38 + ed * .16) * smoothstep(0., .05, s) * (1. - smoothstep(.6, 1., s)) * uSp.z * fxSoft(vZ, .5); if (a < .004) discard;
  float hl = smoothstep(.6, .9, n2 + ed * .25); vec3 col = mix(uSpD * (uShC * 1.3 + uKeyC * .5), uSpC * (uShC * 1.2 + uKeyC), hl); gl_FragColor = vec4(col * a, a * (.55 + .4 * hl)); }`;

  /* ---------- Byggeklosser ---------- */
  const geo = T => { const Pp = [], Nn = [], A = [], Uu = [], G = {};
    G.tri = (a, b, c, k, id, ua, ub, uc) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      [[a, ua], [b, ub], [c, uc]].forEach(([q, u]) => { Pp.push(q[0], q[1], q[2]); Nn.push(nx, ny, nz); A.push(k, id); Uu.push(u[0], u[1]); }); };
    G.quad = (a, b, c, d, k, id, w, h) => { G.tri(a, b, c, k, id, [0, 0], [w, 0], [w, h]); G.tri(a, c, d, k, id, [0, 0], [w, h], [0, h]); };
    G.done = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(Pp), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(Nn), 3)); g.setAttribute('aK', new T.BufferAttribute(new Float32Array(A), 2)); g.setAttribute('aU', new T.BufferAttribute(new Float32Array(Uu), 2)); return g; };
    return G; };
  /* Byen i verdens rom: husrekka langs kaikanten (fasade, tak som heller mot kanalen, gavl mot neste hus), klokketårnet innerst, pålene og lyktene. */
  const cityGeo = T => { const G = geo(T), inn = [RT[0] * -1, RT[1] * -1];   /* inn fra kanalen: mot venstre i bildet */
    HUS.forEach(([h, pc], i) => { const a = BK[i], b = BK[i + 1], w = Math.hypot(b[0] - a[0], b[1] - a[1]), id = i * 4 + pc, e = 3.2, rd = 9, rh = 5.5, A0 = [a[0], 0, a[1]], B0 = [b[0], 0, b[1]], A1 = [a[0], h, a[1]], B1 = [b[0], h, b[1]];
      G.quad(A0, B0, B1, A1, 0, id, w, h);                                                                                     /* fasaden mot kanalen */
      const Ae = [a[0] - inn[0] * e * 0.3, h - 0.3, a[1] - inn[1] * e * 0.3], Be = [b[0] - inn[0] * e * 0.3, h - 0.3, b[1] - inn[1] * e * 0.3], Ar = [a[0] + inn[0] * rd, h + rh, a[1] + inn[1] * rd], Br = [b[0] + inn[0] * rd, h + rh, b[1] + inn[1] * rd];
      G.quad(Ae, Be, Br, Ar, 1, id, w, 10);                                                                                    /* taket */
      const Ai = [a[0] + inn[0] * 24, 0, a[1] + inn[1] * 24], Ai1 = [Ai[0], h, Ai[2]]; G.quad(Ai, A0, A1, Ai1, 0, id + 0.5, 24, h); G.tri(A1, Ar, Ai1, 0, id + 0.5, [0, h], [rd, h + rh], [24, h]);   /* gavlen mot oss */
      if (NIGHT || i % 2 === 0) { const m = [(a[0] + b[0]) / 2 - inn[0] * 0.4, 4.4, (a[1] + b[1]) / 2 - inn[1] * 0.4], s = 0.34, dx = (b[0] - a[0]) / w * s, dz = (b[1] - a[1]) / w * s; G.quad([m[0] - dx, m[1] - s, m[2] - dz], [m[0] + dx, m[1] - s, m[2] + dz], [m[0] + dx, m[1] + s, m[2] + dz], [m[0] - dx, m[1] + s, m[2] - dz], 5, 0, 1, 1); } });
    { const c = BK[BK.length - 1], s = 4.2, h = 52, q = (i, y) => [c[0] + [-s, s, s, -s][i] + inn[0] * 8, y, c[1] + [-s, -s, s, s][i] + inn[1] * 8]; for (let i = 0; i < 4; i++) { G.quad(q(i, 0), q((i + 1) % 4, 0), q((i + 1) % 4, h), q(i, h), 2, 9, 8.4, h); G.tri(q(i, h), q((i + 1) % 4, h), [c[0] + inn[0] * 8, h + 12, c[1] + inn[1] * 8], 1, 9, [0, 0], [8, 0], [4, 9]); } }
    for (const [x, z, h, st] of PALE) { const n = 6; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, r = 0.24; G.quad([x + cos(a0) * r, -0.5, z + sin(a0) * r], [x + cos(a1) * r, -0.5, z + sin(a1) * r], [x + cos(a1) * r, h, z + sin(a1) * r], [x + cos(a0) * r, h, z + sin(a0) * r], 3, st, 0.25, h); } }
    return G.done(); };
  /* Gondolen: et slankt, svart skrog som løfter seg i begge ender, med jernet i baugen. I sitt eget rom (lengden langs x). */
  const gondolGeo = T => { const G = geo(T), n = 12, L = 10, sec = s => { const u = 2 * s - 1, w = 0.62 * (1 - Math.pow(abs(u), 3.2)) + 0.03, y = 0.25 + 1.25 * Math.pow(abs(u), 3); return { x: u * L / 2, w, y }; };
    for (let i = 0; i < n; i++) { const a = sec(i / n), b = sec((i + 1) / n);
      for (const sg of [1, -1]) G.quad([a.x, -0.3, sg * a.w * 0.5], [b.x, -0.3, sg * b.w * 0.5], [b.x, b.y, sg * b.w], [a.x, a.y, sg * a.w], 4, 0, 1, 1);
      G.quad([a.x, a.y - 0.12, -a.w], [b.x, b.y - 0.12, -b.w], [b.x, b.y - 0.12, b.w], [a.x, a.y - 0.12, a.w], 4, 0, 1, 0.5); }
    G.quad([L / 2 - 0.1, 1.3, -0.05], [L / 2 + 0.25, 1.3, -0.05], [L / 2 + 0.25, 2.3, 0.05], [L / 2 - 0.1, 2.3, 0.05], 4, 0, 1, 1); return G.done(); };
  const spiralGeo = T => { const n = 90, P3 = [], S3 = [], I = []; for (let b = 0; b < 2; b++) for (let i = 0; i <= n; i++) for (const e of [-1, 1]) { P3.push(0, 0, 0); S3.push(i / n, e, b); }
    for (let b = 0; b < 2; b++) for (let i = 0; i < n; i++) { const o = b * (n + 1) * 2 + i * 2; I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P3), 3)); g.setAttribute('aS', new T.BufferAttribute(new Float32Array(S3), 3)); g.setIndex(I); return g; };

  /* ---------- Reserven i 2D ---------- */
  const scene2 = S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, NIGHT ? '#040814' : '#2a3a78'); gr.addColorStop(0.7, NIGHT ? '#0c1838' : '#e8869a'); gr.addColorStop(1, NIGHT ? '#1c2c56' : '#ffc07a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 120);
    C.blob(NIGHT ? 442 : 492, NIGHT ? 44 : 103, NIGHT ? 22 : 40, NIGHT ? '#dfe6f4' : '#ffb060', 0.9, 0, 1); g.fillStyle = NIGHT ? '#060a16' : '#3a2a48'; g.fillRect(0, 112, 512, 9);
    const gf = g.createLinearGradient(0, 120, 0, 384); gf.addColorStop(0, NIGHT ? '#16244a' : '#e09a78'); gf.addColorStop(0.25, NIGHT ? '#0a1430' : '#5a5078'); gf.addColorStop(1, NIGHT ? '#020810' : '#0a2438'); g.fillStyle = gf; g.fillRect(0, 120, 512, 264);
    C.lightSet({ amb: NIGHT ? '#c8d2ea' : '#f0dcd0', sat: 1.02, lift: NIGHT ? '#060c1c' : '#1c1428', rim: [{ col: NIGHT ? '#cfdcf8' : '#ffc890', dx: 0.8, dy: 0.7, a: 0.45 }] });
    C.blob(S.foe[0], S.foe[1] + GAPY, 40 * S.fk, '#04101c', 0.34, 0, 0.2); C.contact(S.me[0], S.me[1] - 3, 60 * S.mk, { a: 0.4, col: '#040a10', sy: 0.2 }); };
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 120, use: [], pose: { cz: 1.075, k: 1.1, km: 1.9 }, scene: scene2,
    ev: { enter: { len: 0.6, cues: [[0.1, 'wind']] }, field: { len: 1.5, cues: [[0, 'wind'], [0.45, 'hit'], [0.45, 'sfx', 'Gust']] }, rage: { len: 2.2, cues: [[0, 'rumble'], [0.5, 'wind'], [0.5, 'sfx', 'Hurricane'], [0.8, 'cry']] } } });

  /* ---------- Stedet i 3D ---------- */
  X.arena(ID, { home: [0, 0, 0], foe: AIM, me: [190, 372], models: [], edge: null, env: { rim: NIGHT ? '#cfdcf8' : '#ffd0a0', glow: '#000000', fog: NIGHT ? '#0e1830' : '#c08a8a', glowH: 1, ink: '#0a0a14' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V3 = a => new T.Vector3(a[0], a[1], a[2]), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
      const add = (m, ro, mir) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; if (mir) m.layers.enable(3); S.scene.add(m); return m; };   /* lag 3 = det som speiler seg i vannet */
      const SU = S.SU = { uTex: F.U.uTex, uSt: K.uv(V4(0, 0, 0, 0)), uSun: K.uv(V3(SUN)), uC0: K.uv(V3(PAL.c0)), uC1: K.uv(V3(PAL.c1)), uC2: K.uv(V3(PAL.c2)), uCl: K.uv(V3(PAL.cl)), uCs: K.uv(V3(PAL.cs)), uSunC: K.uv(V3(PAL.sun)), uSil: K.uv(V3(PAL.sil)) };
      S.sky = add(new T.Mesh(new T.SphereGeometry(600, 40, 24), K.shader(VS_W, FS_SKY, Object.assign({}, SU), { side: T.BackSide, depthTest: false, depthWrite: false })), -10, 1);
      S.BU = { uTex: F.U.uTex, uLt: K.uv(V4(NIGHT ? 0.58 : 0.14, NIGHT ? 1 : 0.25, 0, 0)), uSun: SU.uSun, uSunC: SU.uSunC };
      const mat = K.shader(VS_BY, FS_BY, S.BU, { side: T.DoubleSide }); add(new T.Mesh(cityGeo(T), mat), null, 1);
      S.gon = add(new T.Mesh(gondolGeo(T), mat), null, 1); S.gon.rotation.y = Math.atan2(-(BK[2][1] - BK[1][1]), BK[2][0] - BK[1][0]);
      /* Kaia din Pokémon står på: en steinkant nede til venstre. */
      { const G = geo(T), a = gnd(-40, 262), b = gnd(350, 302), tc = [-FW[0] * 44, -FW[1] * 44], y = 0.5; G.quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0] + tc[0], y, b[1] + tc[1]], [a[0] + tc[0], y, a[1] + tc[1]], 2, 0, 60, 44); G.quad([a[0], -0.6, a[1]], [b[0], -0.6, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], 2, 0, 60, 1.1); add(new T.Mesh(G.done(), mat)); }
      /* Vannet og speilet */
      S.mir = K.rt(384, 288); S.mcam = new T.PerspectiveCamera(CAM.fv, 4 / 3, 0.3, 3200);
      S.WU = Object.assign({ tMir: K.uv(S.mir.texture), uRing: K.uv([0, 1, 2, 3].map(() => V4(0, 0, 0, 0))), uWv: K.uv(V4(0, 0, 0, 0)), uDeep: K.uv(V3(PAL.deep)) }, SU);
      S.vann = add(new T.Mesh(new T.PlaneGeometry(3600, 3600).rotateX(-PI / 2), K.shader(VS_W, FS_VANN, S.WU)));
      F.pre.push(cam => { const mc = S.mcam, p = cam.position, tg = S.tg || CAM.tg; mc.fov = cam.fov; mc.position.set(p.x, -p.y, p.z); mc.up.set(0, 1, 0); mc.lookAt(tg[0], -tg[1], tg[2]); mc.updateProjectionMatrix(); K.draw(S.mir, S.scene, mc, [3]); });
      /* Spiralen av vann (fase 2), lys i lufta, og sprut i vinden. */
      S.SPU = { uSp: K.uv(V4(0, 0, 0, 0)), uHome: K.uv(new T.Vector3(0, 0, 0.4)), uSpC: K.uv(V3(hex(NIGHT ? '#e6f0ff' : '#fff0e0'))), uSpD: K.uv(V3(hex(NIGHT ? '#3a5a9a' : '#b06a7a'))) };
      S.sp = new T.Mesh(spiralGeo(T), F.mat(VS_SP, FS_SP, S.SPU, { lag: 2 })); F.inn(S.sp, 2, 24);
      S.fnugg = F.korn('stov', { n: 90, seed: 21, kilde: { p: [2, 4, -2], r: [22, 4, 14], form: 'boks' }, fart: { dir: [WIND[0], 0.1, WIND[1]], v: [0.1, 0.5], spre: 1.4 }, liv: [5, 9], str: [0.03, 0.07], farger: NIGHT ? ['#ffffff', '#cfdcff', '#8aa0e0', '#2a3a6a'] : ['#fff8e0', '#ffd890', '#ffa860', '#8a4a2a'], glo: 0.8, kjol: 0.5, a: 0.8 });
      S.spray = F.korn('regn', { n: 360, seed: 2, felt: [34, 16, 34], fart: { dir: [WIND[0], -0.25, WIND[1]], v: [15, 22], spre: 0.08 }, str: [0.014, 0.026], farger: NIGHT ? ['#eaf2ff', '#a8bcd8', '#7890b4', '#34466a'] : ['#fff2e6', '#e8c0b0', '#b08a8a', '#5a4458'], a: 0, lys: 1.6, naer: [1.6, 5] });
      S.dis = F.slor('damp', { n: 8, seed: 9, kilde: [0, 0.4, 0.4], r0: 2.6, opp: 1.5, str: [1, 1.9], liv: [2.2, 4], vind: [WIND[0] * 3, 0, WIND[1] * 3], farge: NIGHT ? '#c8d6f0' : '#ffe0d0', skygge: NIGHT ? '#4a5c8a' : '#a06a7a', a: 0.3, t0: 1e9 });
      return S; },
    dress(S, K_, T, fig, m) { const F = S.fx; S.mp = [m.x, m.z];
      S.kast = F.ring('vann', { p: [0, 0, 0.4], R: 22, hoyde: 1.6, tf: 0.85, t0: 1e9, n: 14, nr: 100, liv: [2.4, 4] }); if (S.kast.rusk) S.kast.rusk.u.uSz.value.set(0.42, 0.42);
      const an = Math.atan2(GAP[1] - 0.4, GAP[0]);
      S.vift = F.ring('vann', { p: [0, 0, 0.4], R: 14, hoyde: 2.0, tf: 0.5, bue: [an - 0.6, an + 0.6], t0: 1e9, seed: 11, n: 12, nr: 90, liv: [2.4, 3.8] }); if (S.vift.rusk) S.vift.rusk.u.uSz.value.set(0.5, 0.5); },
    state(S, t, o, st) { const F = S.fx, U = K.U(), SU = S.SU, c = CAM.cp, { p2, eT, fT, rT } = st, rg = sm5(p2), out = rT < 1e8 ? rT : -1, fa = fT < 98 ? fT - 0.45 : -1, fh = o.fh == null ? 99 : o.fh;
      F.bilde(t); K.far(3200); S.sky.position.set(c[0], c[1], c[2]);
      if (S.kald) { for (const m of S.kald) m.visible = false; S.kald = null; }   /* oppvarmingen fra første bilde skjules igjen */
      /* Vinden: en lett bris i fase 1; fra brølet (0,5 s) står den på, med kast. Vindens og skyenes tid går fortere uten sprang. */
      const wr = out < 0 ? 0 : sm5((out - 0.5) / 1.4), gust = 0.5 + 0.5 * sin(t * 0.61) * sin(t * 0.23 + 1), w = wr * (0.72 + 0.28 * gust), tw = out < 0.5 ? 0 : out < 2 ? (out - 0.5) * (out - 0.5) / 3 : out - 1.25, hz = fh < 2 ? Math.exp(-fh / 0.5) : 0, fz = fa >= 0 ? Math.exp(-fa / 0.6) : 0;
      S.WU.uWv.value.set(max(w, 0.5 * fz), tw + t * 0.15, 0, 0);
      /* Ringene i vannet: nedvinden under den (den svever), treffet på den, treffet på din Pokémon, og stedets vindkast. */
      const R = S.WU.uRing.value, TD = 1.9, q0 = t / TD, a0 = (q0 - floor(q0)) * TD; R[0].set(0, 0.4, 0.3 + a0 * 2.4, 0.6 * (1 - a0 / TD) * (1 + 1.2 * wr));
      if (fh < 2.4) R[1].set(0, 0.4, 0.4 + fh * 6, 1.5 * (1 - fh / 2.4)); else R[1].w = 0;
      const h = o.hit; if (h && h[2] >= 0 && h[2] < 2) R[2].set(h[0], h[1], 0.3 + h[2] * 4, 1.2 * (1 - h[2] / 2)); else R[2].w = 0;
      if (fa >= 0 && fa < 2.4) R[3].set(0, 0.4, 0.4 + 14 * (1 - Math.exp(-fa / 0.5)), 1.7 * (1 - fa / 2.4)); else R[3].w = 0;
      /* Spiralen: løftes fra brølet, står og skrur seg (pusten følger kastene), og et treff får den til å skjelve. */
      const lift = out < 0.5 ? 0 : sm5((out - 0.5) / 1.6); S.SPU.uSp.value.set(lift * (0.9 + 0.1 * gust), t * (1 + 0.6 * wr), lift * (0.85 + 0.15 * gust) * (1 - 0.35 * hz), 0); S.sp.visible = lift > 0.004;
      S.kast.t0(out >= 0.5 ? t - (out - 0.5) : 1e9); S.kast.front.o3.visible = out >= 0.5 && out < 5; if (S.kast.rusk) S.kast.rusk.o3.visible = out >= 0.5 && out < 5;
      S.vift.t0(fa >= 0 ? t - fa : 1e9); S.vift.front.o3.visible = fa >= 0 && fa < 4.5; if (S.vift.rusk) S.vift.rusk.o3.visible = fa >= 0 && fa < 4.5;
      S.dis.o3.visible = out >= 0.5; S.dis.t0(out >= 0.5 ? t - (out - 0.5) : 1e9); S.spray.sett({ a: 0.5 * w + 0.4 * fz }); S.spray.o3.visible = w + fz > 0.02; S.fnugg.sett({ a: 0.8 * (1 - 0.6 * wr) });
      /* Gondolen dupper i fortøyningen, og river i den når det blåser. */
      S.gon.position.set(GON[0], 0.05 + 0.07 * sin(t * 1.1) + 0.12 * w * sin(t * 2.3), GON[1]); S.gon.rotation.z = 0.03 * sin(t * 0.83) + 0.1 * w * sin(t * 1.9 + 1); S.gon.rotation.x = 0.04 * sin(t * 0.67 + 2) + 0.12 * w * sin(t * 2.7);
      /* Himmelen og lyset: skyene driver (fortere i raseriet), lyset skifter, vinduer tennes. */
      SU.uSt.value.set(rg, t * 0.004 + (out < 0 ? 0 : 0.02 * (out < 2 ? out * out / 4 : out - 1)), NIGHT ? wr : 0, 0);
      const kc = hex(NIGHT ? '#9aaedc' : '#ff8a5a'), k0 = PAL.key, s0 = PAL.sh, f0 = PAL.fog;
      U.uKey.value.set(SUN[0], SUN[1] + 0.2, SUN[2]).normalize(); U.uKeyC.value.setRGB(mix(k0[0], kc[0], rg) * (NIGHT ? 0.7 : 1.05), mix(k0[1], kc[1], rg) * (NIGHT ? 0.7 : 1.05), mix(k0[2], kc[2], rg) * (NIGHT ? 0.7 : 1.05)); U.uShC.value.setRGB(s0[0] * (NIGHT ? 1 : 0.9), s0[1] * (NIGHT ? 1 : 0.9), s0[2] * (NIGHT ? 1 : 0.9));
      U.uRim.value.set(0, 0.6, -0.8).normalize(); U.uRimK.value = 1; U.uGlow.value = 0; U.uFog.value.set(120, 1500, NIGHT ? 0.85 : 0.8); U.uFogC.value.setRGB(f0[0] * (1 - 0.25 * rg), f0[1] * (1 - 0.4 * rg), f0[2] * (1 - 0.1 * rg));
      S.BU.uLt.value.set(NIGHT ? 0.58 : 0.14 + 0.2 * rg, NIGHT ? 1 : 0.25 + 0.5 * rg, 0, 0);
      F.lys(0, [0, 1.2, 0.6], NIGHT ? '#bcd0ff' : '#ffd0b0', 7, 0.5 * hz + 0.5 * lift); F.lys(1, [GAP[0], 1.4, GAP[1]], NIGHT ? '#cfdcff' : '#ffe0c8', 8, 1.1 * fz);
      if (!S.varm) { S.varm = 1; S.kald = []; S.scene.traverse(m => { if (m.isMesh && !m.visible) { m.visible = true; S.kald.push(m); } }); }   /* første bilde: alt det skjulte tegnes én gang */
      S.rg = rg; S.wr = wr; S.w = w; S.fz = fz; S.hz = hz; S.out = out; S.lift = lift; },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, wr = S3.wr || 0, w = S3.w || 0, hz = S3.hz || 0, fz = S3.fz || 0, out = S3.out == null ? -1 : S3.out, lift = S3.lift || 0, gap = GAPY * As.fk / 1.1;
      C.lightSet(NIGHT
        ? { amb: C.blend('#ccd6ec', '#c2cee8', rg), sat: 1.03, lift: '#070d1e', lights: [{ col: '#dfe8ff', a: 0.14 + 0.1 * wr, h: 0.6, top: 1 }, { col: '#ffc070', a: 0.07, h: 0.4 }], rim: [{ col: '#dfe8ff', dx: ASJ ? -0.8 : 0.8, dy: 0.8, a: 0.5 + 0.2 * wr }, { col: '#8ab4ff', dx: 0, dy: -1, a: 0.16 + 0.2 * lift }],   /* asj: månen (dirOf(442, 44)) og sola (dirOf(492, 103)) står til høyre for begge, så kantene kommer derfra (før dx 0,8 og 0,9: fra venstre) */
            me: { amb: '#c0cade', lights: [{ col: '#dfe8ff', a: 0.1, h: 0.6, top: 1 }, { col: '#ffc070', a: 0.1, h: 0.4 }], rim: [{ col: '#dfe8ff', dx: ASJ ? -0.8 : 0.8, dy: 0.8, a: 0.42 }, { col: '#ffc070', dx: -1, dy: 0.2, a: 0.22 }] } }
        : { amb: C.blend('#f2e2d8', '#ecd0d0', rg), sat: 1.04, lift: C.blend('#1e1630', '#200e24', rg), lights: [{ col: '#ffb878', a: 0.16, h: 0.5 }, { col: '#b8a0e0', a: 0.06 + 0.08 * rg, h: 0.6, top: 1 }], rim: [{ col: C.blend('#ffc890', '#ff8a70', rg), dx: ASJ ? -0.9 : 0.9, dy: 0.5, a: 0.55 }, { col: '#ffd8c0', dx: 0, dy: -1, a: 0.14 + 0.2 * lift }],
            me: { amb: C.blend('#ead8d0', '#e2c8cc', rg), lights: [{ col: '#ffb878', a: 0.14, h: 0.5 }], rim: [{ col: '#ffc890', dx: ASJ ? -0.9 : 0.9, dy: 0.6, a: 0.5 }] } });
      /* Den svever over kanalen: skyggen på vannet og speilbildet under (brytes når vinden kommer) */
      C.blob(As.foe[0], As.foe[1] + gap, 42 * As.fk, NIGHT ? '#020812' : '#1a1830', 0.3, 0, 0.2);
      if (C.cur.sp) C.monRefl(As.foe[0], As.foe[1] + 2 * gap, 1.6 * As.fk, { box: 1, ft: As.ft, a: 0.3 * (1 - 0.7 * w), len: 0.85 - 0.2 * w, hq: 1 });
      C.contact(As.me[0], As.me[1] - 3, 62 * As.mk, { a: 0.4, col: '#06060c', sy: 0.2 });
      P.bloom = (NIGHT ? 0.2 : 0.14) + 0.05 * wr; P.bloomT = NIGHT ? 0.72 : 0.84; P.vig = (NIGHT ? 0.24 : 0.12) + 0.1 * rg; P.vigc = NIGHT ? '#02040c' : '#1a0c1c'; P.grain = 0.022; P.grade = { sat: 1.08, con: 1.03, exp: 1 };
      if (out >= 0.5 && out < 1.8) P.sh = (P.sh || 0) + 1.0 * Math.exp(-(out - 0.5) / 0.45); if (fz > 0.5) P.sh = (P.sh || 0) + 0.9 * fz; } });
})();
