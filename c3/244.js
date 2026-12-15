'use strict';
/* Fokusdex – Entei (244): bare KAMPARENAEN i 3D (arenaløftet, bolk D, bygget av Fable 15.12 etter work/raids3d/arena_fable_D.md og work/FABLE.md).
   Hentes av G3C.load(244) (kroken arn1, linja X.ARN_D) med c3/fx.js foran. Introen er fortsatt sprite-filmen; dette er stedet en 3D-intro senere bygges i.
   'c3:244a'  VED FOTEN AV BURNED TOWER MENS TÅRNET BRENNER. Natt, regn og fullmåne. Entei står på den våte steinplassen foran tårnet. Tårnet står skrått bak, sett fra
              hjørnet, så takskjeggene stabler seg oppover og ut av bildet: for stort for bildet. Det brenner langs takskjeggene, det lyser i gluggene, treverket
              gløder i årer, og taket er brent igjennom. Hvit røyk og brennende blader driver med vinden fra tårnet og over ham, og regnet faller gjennom alt.
              Bak ham er det mørkt: skogen og nattehimmelen, med månen over ryggen hans. Ilden lyser ham fra venstre, månen fra høyre.
              Steinene under ham er varme: det gløder svakt i fugene rundt labbene (han er vulkanen).
              Stedet slår til (Scorched Earth): bakken bryter opp i gløtten mellom de to, med en søyle av glør og en front av røyk.
              Fase 2: gulvet sprekker i glør fra labbene hans og utover hele plassen, en glødende front ruller ut, takskjegget på hjørnet brister og en bjelke
              raser ned og blir liggende og brenne ved tårnfoten, ilden slår ut av gluggene og porten, røyken legger seg over månen så den blir rød, og regnet av
              glør og brennende blader tetner.
   1 enhet ≈ 0,4 m. Plassen (der han står) er origo, bakken er y = 0. Kameraet står i brysthøyde og ser mot −z og litt mot +x. Vinden går fra tårnet mot høyre.
   Uten pakken hentes aldri denne fila, så det enkle stedet står som før. Det som er bygget og valgene: work/raids3d/arena_fable_D_status.md. */
(() => {
  if (typeof G3D === 'undefined' || typeof CINE === 'undefined' || typeof G3C === 'undefined' || !G3D.K || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd } = K, CO = K.GLSL.COMMON;
  const ID = 244, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, eo = k => 1 - (1 - c01(k)) * (1 - c01(k)) * (1 - c01(k));
  const f2 = v => (Math.round(v * 1000) / 1000).toFixed(3);

  /* ---------- Stedet i tall ---------- */
  const CAM = { cp: [-9.6, 3.4, 23.2], tg: [-3.6, 1.0, 0], fv: 36, kq: 0.02 }, AIM = [377, 198];
  const fpx = 192 / Math.tan(CAM.fv * PI / 360);
  /* Kameraet som tall (samme sikting som X.arena gjør): retningen a (0 = mot −z) og stupet th, så plassen treffer AIM. gnd(xs, ys) = punktet på bakken bak en piksel. */
  const VIEW = (() => { let a = Math.atan2(-CAM.cp[0], CAM.cp[2]), th = 0.1;
    const prj = (x, y, z) => { const dx = x - CAM.cp[0], dy = y - CAM.cp[1], dz = z - CAM.cp[2], fx = sin(a), fz = -cos(a), fw = dx * fx + dz * fz, D = fw * cos(th) - dy * sin(th); return [256 + fpx * (-dx * fz + dz * fx) / D, 192 - fpx * (fw * sin(th) + dy * cos(th)) / D, D]; };
    for (let i = 0; i < 40; i++) { const q = prj(0, 0, 0); a += (q[0] - AIM[0]) / fpx * 0.9; th += (q[1] - AIM[1]) / fpx * 0.9; }
    return { a, th, prj }; })();
  const FW = [sin(VIEW.a), -cos(VIEW.a)], RT = [-FW[1], FW[0]];
  const at = (xs, D) => { const r = (xs - 256) / fpx * D; return [CAM.cp[0] + FW[0] * D - FW[1] * r, CAM.cp[2] + FW[1] * D + FW[0] * r]; };
  const dirOf = (xs, ys) => { const ct = cos(VIEW.th), st = sin(VIEW.th), u = (xs - 256) / fpx, v = (192 - ys) / fpx, d = [FW[0] * ct - FW[1] * u + FW[0] * st * v, -st + ct * v, FW[1] * ct + FW[0] * u + FW[1] * st * v], l = Math.hypot(d[0], d[1], d[2]); return [d[0] / l, d[1] / l, d[2] / l]; };
  const gnd = (xs, ys) => { const d = dirOf(xs, ys), k = -CAM.cp[1] / d[1]; return [CAM.cp[0] + d[0] * k, CAM.cp[2] + d[2] * k]; };
  const WIND = (() => { const x = RT[0] - 0.15 * FW[0], z = RT[1] - 0.15 * FW[1], l = Math.hypot(x, z); return [x / l, z / l]; })();   /* fra tårnet mot høyre i bildet, og litt mot oss */
  /* Tårnet: kvadratisk, sett fra hjørnet. Hjørnet nærmest oss står bak x = 216 i bildet, 116 enheter unna. Etasjene: [halv bredde, fra y, til y], takene: [ytterkant, innerkant, y ute, y inne, løft i hjørnet]. */
  const TW = (() => { const c = at(216, 116), dl = Math.hypot(c[0] - CAM.cp[0], c[1] - CAM.cp[2]), d = [(c[0] - CAM.cp[0]) / dl, (c[1] - CAM.cp[2]) / dl], A = 10, cen = [c[0] + d[0] * A * Math.SQRT2, c[1] + d[1] * A * Math.SQRT2], th = Math.atan2(-d[0], -d[1]) - PI / 4;
    return { A, cen, th, w: (x, y, z) => [cen[0] + x * cos(th) + z * sin(th), y, cen[1] - x * sin(th) + z * cos(th)] }; })();
  const LEV = [[10, 1.2, 10.2], [8.6, 13.4, 20.4], [7.2, 23.4, 30]], ROOF = [[15.5, 9.2, 10.2, 13.4, 1.9], [13.6, 7.8, 20.4, 23.4, 1.7], [12, 6.4, 30, 32.8, 1.5]];
  const MOON = dirOf(424, 50), TWAZ = Math.atan2(TW.cen[0] - CAM.cp[0], -(TW.cen[1] - CAM.cp[2]));
  const GAP = gnd(312, 240), COURT = [-4, 9, 27], GATE = TW.w(0, 0, TW.A + 4);

  /* ---------- GLSL ---------- */
  /* Ilden som lys: seks kilder (x, z, rekkevidde, styrke) med hver sin høyde. Alt i stedet tar imot. */
  const FIREFN = `uniform vec4 uFire[6]; uniform float uFh[6]; uniform vec3 uFireC;
float sq(float x){ return x * x; }
vec3 fireLys(vec3 w, vec3 N){ vec3 s = vec3(0.); for (int i = 0; i < 6; i++) { if (uFire[i].w <= 0.) continue; vec3 q = vec3(uFire[i].x, uFh[i], uFire[i].y) - w; float d2 = dot(q, q); s += uFireC * uFire[i].w * (max(dot(N, normalize(q)), 0.) * .75 + .25) / (1. + d2 / (uFire[i].z * uFire[i].z)); } return s; }`;
  /* Himmelen: en kald, klar natt bak drivende regnskyer. Månen står over ryggen hans, med sølv i skyene rundt. Skyene over tårnet lyses nedenfra av brannen (uSt.z),
     og i raseriet (uSt.x) legger røyken seg over alt, og månen blir rød. Skogen står som en taggete rand i to lag. uSt.y = driften. */
  const SKYFN = `uniform sampler2D uTex; uniform vec4 uSt; uniform vec3 uMoon, uMoonC;
float gran(float x, float sd){ float c = floor(x), f = fract(x) - .5; return max(1. - abs(f) * 2.4, 0.) * (.45 + .55 * hs(c * 17.3 + sd)); }
vec3 skyCol(vec3 d, float bias){ float e = d.y, az = atan(d.x, -d.z), rg = uSt.x, eh = max(e, 0.); vec2 q = d.xz / (eh + .2), dr = vec2(uSt.y, uSt.y * .2);
  float n1 = texture2D(uTex, q * .05 + dr, bias).r, n2 = texture2D(uTex, q * .17 + n1 * .15 + dr * 2.1, bias).g, n3 = texture2D(uTex, q * .55 + dr * 3.7, bias).b;
  float cl = smoothstep(mix(.40, .26, rg), .72, n2 * .7 + n1 * .3), md = length(d - uMoon), halo = exp(-md * md * 22.), disc = (1. - smoothstep(.0168, .0205, md)) * (.78 + .22 * texture2D(uTex, (d.xy - uMoon.xy) * 9. + .37, bias).r);
  float da = mod(az - (${f2(TWAZ)}) + 3.14159265, 6.2831853) - 3.14159265, fg = uSt.z * exp(-da * da * mix(7., 2.4, rg)) * (1. - smoothstep(0., .5, eh));
  vec3 base = mix(vec3(.066, .086, .135), vec3(.016, .024, .048), smoothstep(0., .4, eh)) + uMoonC * halo * .14;
  vec3 cc = mix(vec3(.042, .052, .076), vec3(.135, .155, .200), n3 * .55 + .2) * (.6 + 1.1 * halo) + uFireC * fg * (.10 + .34 * n2) + vec3(.16, .06, .03) * rg * (.3 + .7 * n3) * .5;
  vec3 col = mix(base, cc, cl * mix(.86, .95, rg)) + uMoonC * disc * (1. - cl * mix(.5, .78, rg)) + uFireC * fg * .05;
  float tw = texture2D(uTex, vec2(az * .9, .33), bias).r, t1 = .014 + .016 * texture2D(uTex, vec2(az * .31, .13), bias).r + .015 * gran(az * 34. + tw * 2., 1.) + .008 * gran(az * 83., 2.);
  float t2 = .005 + .012 * texture2D(uTex, vec2(az * .47, .61), bias).g + .012 * gran(az * 21. + tw * 1.4, 3.) + .006 * gran(az * 57., 4.);
  col = mix(col, vec3(.030, .040, .060) + uFireC * fg * .06, 1. - smoothstep(t1 - .0016, t1 + .0012, e)); col = mix(col, vec3(.010, .014, .022) + uFireC * fg * .02, 1. - smoothstep(t2 - .0016, t2 + .0012, e));
  if (e < 0.) col = vec3(.02, .025, .035);
  return col; }`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_SKY = `varying vec3 vW;
${CO}
${FIREFN}
${SKYFN}
void main(){ gl_FragColor = vec4(skyCol(normalize(vW - cameraPosition), 0.), 1.); }`;
  /* Plassen: store, ujevne heller (celler) med mørke fuger, våte av regn, så hver helle speiler ilden og månen på sin måte. Utenfor plassen og stien til porten er det
     mørk jord. uCk = (radius, styrke) sprekkene av glør ut fra labbene hans (større celler på tvers av hellene); uCk2 = (x, z, radius, styrke) der stedet slår til. */
  const FS_GND = `varying vec3 vW, vN; uniform vec4 uRing[3], uCk, uCk2;
${CO}
${FIREFN}
${SKYFN}
float ringN(vec2 p, float sc, float sp){ vec2 g = p * sc, c = floor(g), f = fract(g) - .5; float h = h21(c), t = fract(uTime * sp * (.6 + .8 * h) + h * 7.), r = length(f - (h22(c) - .5) * .5);
  return sin((r - t * .42) * 60.) * exp(-sq((r - t * .42) * 14.)) * (1. - t) * step(.25, h); }
float seg2(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }
void main(){ vec2 p = vW.xz; float n1 = texture2D(uTex, p * .05).r, n2 = texture2D(uTex, p * .21).g, n3 = texture2D(uTex, p * .9).b; vec3 v = voro(p * .36 + n1 * .3);
  float court = 1. - smoothstep(-1.2, 1.2, min(length(p - vec2(${f2(COURT[0])}, ${f2(COURT[1])})) - ${f2(COURT[2])}, seg2(p, vec2(${f2(COURT[0])}, ${f2(COURT[1])}), vec2(${f2(GATE[0])}, ${f2(GATE[2])})) - 9.) + (n1 - .5) * 5.);
  float gap = (1. - smoothstep(.03, .10, v.y - v.x)) * court, pk = smoothstep(.55, .64, n1 * .7 + n2 * .3) * court * (1. - gap);
  vec3 stone = mix(vec3(.150, .160, .185), vec3(.300, .310, .335), v.z) * (.8 + .4 * n3) * (1. - .62 * gap), earth = mix(vec3(.030, .036, .028), vec3(.066, .072, .050), n2) * (.8 + .4 * n3);
  vec3 alb = mix(earth, stone, court); vec3 V = normalize(cameraPosition - vW); float rp = ringN(p, .9, .9) + ringN(p + 11.3, 1.7, 1.3) * .7;
  vec3 N = normalize(vec3((v.z - .5) * .11 * court + rp * .14 * pk + (n3 - .5) * .1 * (1. - pk), 1., (fract(v.z * 7.3) - .5) * .11 * court + rp * .1 * pk + (n2 - .5) * .1 * (1. - pk)));
  for (int i = 0; i < 3; i++) { vec2 q = p - uRing[i].xy; float d = length(q) - uRing[i].z, k = uRing[i].w * exp(-d * d * 1.2); N.xz += normalize(q + 1e-4) * sin(d * 5.) * k * .5; }
  N = normalize(N); vec3 R = reflect(-V, N); R.y = abs(R.y); float fr = pow(1. - max(dot(N, V), 0.), 2.6), F = mix(.05, .92, fr);
  vec3 sky = min(skyCol(R, 1.), vec3(1.4)); vec2 rh = normalize(R.xz + 1e-5); vec3 fm = vec3(0.);
  for (int i = 0; i < 6; i++) { vec4 f = uFire[i]; if (f.w <= 0.) continue; vec2 q = f.xy - p; float al = dot(rh, q), pd = abs(rh.x * q.y - rh.y * q.x), hy = R.y / max(length(R.xz), 1e-3) * al;
    fm += uFireC * f.w * step(0., al) * exp(-sq(pd / 6.5)) * exp(-sq((hy - uFh[i]) / (uFh[i] * .6 + 1.2))); }
  /* sprekkene av glør: større celler på tvers av hellene, innenfor radien */
  vec3 c2 = voro(p * .17 + 7.3 + n1 * .4); float dh = length(p - vec2(0., .6)), inR = 1. - smoothstep(uCk.x * .78, uCk.x, dh + (n1 - .5) * 5.), e2 = c2.y - c2.x;
  float ck = (1. - smoothstep(.0, .032, e2)) * inR, cg = (1. - smoothstep(.0, .2, e2)) * inR, d2 = length(p - uCk2.xy), in2 = (1. - smoothstep(uCk2.z * .7, uCk2.z, d2 + (n2 - .5) * 2.)) * uCk2.w;
  ck = max(ck * uCk.y, (1. - smoothstep(.0, .06, e2)) * in2); cg = max(cg * uCk.y, (1. - smoothstep(.0, .34, e2)) * in2);
  vec3 dif = alb * (uShC + uKeyC * (max(dot(N, uKey), 0.) + .2) + fireLys(vW, N) + uFireC * cg * .6); float wet = mix(.14, .42, court);
  vec3 col = mix(dif + (sky + fm * .3) * F * wet, dif * .35 + (sky + fm * 1.1) * F, pk);
  col = mix(col, vec3(.004), ck * .8) + uFireC * vec3(1., .72, .5) * (ck * (1.05 + .4 * sin(uTime * 2.6 + c2.z * 20.)) + cg * cg * .13);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Tårnet. aK.x = stoffet: 0 stolper og bjelker (forkullet, med årer som gløder), 1 tak (teglstein oppå, sperrer under; brent igjennom, med glør i kanten),
     2 stein, 3 glugger (ild bak sprosser), 4 vegger av plank, 5 porten (mørk inni, glør nede). uTw = (hvor mye treverket gløder, raseriet, gluggene, porten). */
  const VS_TWR = `attribute vec2 aK; varying vec3 vW, vN, vO; varying vec2 vK; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vO = position; vN = normalize(mat3(modelMatrix) * normal); vK = aK; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_TWR = `varying vec3 vW, vN, vO; varying vec2 vK; uniform sampler2D uTex; uniform vec4 uTw;
${CO}
${FIREFN}
void main(){ vec3 N = normalize(vN); bool bk = !gl_FrontFacing; if (bk) N = -N; float k = vK.x, lat = abs(vO.x) > abs(vO.z) ? vO.z : vO.x;
  float n = texture2D(uTex, vec2(vO.x + vO.z, vO.y) * .055).g, n2 = texture2D(uTex, vec2(vO.x - vO.z, vO.y * 1.7) * .19).b; vec3 alb, emi = vec3(0.);
  if (k < .5) { alb = mix(vec3(.030, .026, .024), vec3(.085, .066, .052), n2); emi = uFireC * smoothstep(.66, .74, n) * (.55 + .45 * sin(uTime * 2.3 + n2 * 30.)) * uTw.x; }
  else if (k < 1.5) { float hl = .80 - .11 * uTw.y; if (n > hl) discard; float rim = smoothstep(hl - .09, hl, n);
    alb = bk ? vec3(.075, .052, .040) * (.55 + .45 * step(.5, fract((vO.x + vO.z) * .7))) : mix(vec3(.050, .060, .078), vec3(.100, .115, .140), n2) * (.72 + .28 * step(.35, fract(vO.y * 2.2)));
    emi = uFireC * rim * 1.3 * (.7 + .3 * sin(uTime * 3. + n2 * 40.)); }
  else if (k < 2.5) alb = mix(vec3(.105, .115, .125), vec3(.19, .20, .21), n2);
  else if (k < 3.5) { float bars = step(.2, fract(lat * 1.05)) * step(.2, fract(vO.y * 1.05)), fl = texture2D(uTex, vec2(lat * .09 + uTime * .05, vO.y * .11 - uTime * .31)).g; alb = vec3(.02); emi = uFireC * bars * (.22 + 1.15 * fl) * uTw.z; }
  else if (k < 4.5) alb = mix(vec3(.022, .020, .020), vec3(.056, .046, .040), n2) * (.7 + .3 * step(.12, fract(lat * .8)));
  else { float fl = texture2D(uTex, vec2(lat * .07, vO.y * .08 - uTime * .22)).g; alb = vec3(.006); emi = uFireC * (smoothstep(7., 1.4, vO.y) * .14 + fl * fl * uTw.w * 1.3 * smoothstep(8.6, 2., vO.y)); }
  vec3 col = alb * (uShC * (.7 + .3 * N.y) + uKeyC * max(dot(N, uKey), 0.) + fireLys(vW, N) * 1.7) + emi;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW) * .7), 1.); }`;

  /* ---------- Byggeklosser ---------- */
  /* Tårnet som én form (i sitt eget rom: midten i origo, fasadene langs aksene). Hver fasade har stolper, plankevegg, en bjelke på tvers, port nede og to glugger oppe. */
  const towerGeo = T => { const P = [], Nn = [], A = [];
    const tri = (a, b, c, k) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; for (const q of [a, b, c]) { P.push(q[0], q[1], q[2]); Nn.push(nx, ny, nz); A.push(k, 0); } };
    const quad = (a, b, c, d, k) => { tri(a, b, c, k); tri(a, c, d, k); };
    const sd = (s, x, y, z) => s === 0 ? [x, y, z] : s === 1 ? [z, y, -x] : s === 2 ? [-x, y, -z] : [-z, y, x];
    const box = (s, c, sz, k) => { const [x, y, z] = c, w = sz[0] / 2, h = sz[1] / 2, d = sz[2] / 2, v = (i, j, l) => sd(s, x + i * w, y + j * h, z + l * d);
      quad(v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1), k); quad(v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1), k); quad(v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), k);
      quad(v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1), k); quad(v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1), k); quad(v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1), k); };
    box(0, [0, 0.6, 0], [LEV[0][0] * 2 + 3.4, 1.2, LEV[0][0] * 2 + 3.4], 2);
    LEV.forEach(([w, y0, y1], li) => { const h = y1 - y0;
      for (let s = 0; s < 4; s++) { quad(sd(s, -w, y0, w), sd(s, w, y0, w), sd(s, w, y1, w), sd(s, -w, y1, w), 4);
        for (const u of [-1, -1 / 3, 1 / 3, 1]) box(s, [u * w, y0 + h / 2, w], [0.85, h, 0.85], 0);
        box(s, [0, y0 + h * 0.78, w + 0.1], [w * 2, 0.55, 0.5], 0); box(s, [0, y1 - 0.3, w + 0.1], [w * 2, 0.6, 0.6], 0);
        if (li === 0) { quad(sd(s, -2.7, y0, w + 0.12), sd(s, 2.7, y0, w + 0.12), sd(s, 2.7, y0 + 6.8, w + 0.12), sd(s, -2.7, y0 + 6.8, w + 0.12), 5); box(s, [0, y0 + 7.1, w + 0.3], [6.8, 0.6, 0.7], 0); box(s, [0, 0.35, w + 2.6], [7.5, 0.7, 2.2], 2); }
        else for (const u of [-0.5, 0.5]) quad(sd(s, u * w - w * 0.24, y0 + h * 0.2, w + 0.12), sd(s, u * w + w * 0.24, y0 + h * 0.2, w + 0.12), sd(s, u * w + w * 0.24, y0 + h * 0.7, w + 0.12), sd(s, u * w - w * 0.24, y0 + h * 0.7, w + 0.12), 3); } });
    ROOF.forEach(([ro, ri, y0, y1, up]) => { const n = 10, O = (s, u) => sd(s, u * ro, y0 + up * Math.pow(abs(u), 3), ro), I = (s, u) => sd(s, u * ri, y1, ri), Ob = (s, u) => sd(s, u * ro, y0 + up * Math.pow(abs(u), 3) - 0.55, ro);
      for (let s = 0; s < 4; s++) for (let i = 0; i < n; i++) { const u0 = -1 + 2 * i / n, u1 = -1 + 2 * (i + 1) / n; quad(O(s, u0), O(s, u1), I(s, u1), I(s, u0), 1); quad(Ob(s, u0), Ob(s, u1), O(s, u1), O(s, u0), 0); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(Nn), 3)); g.setAttribute('aK', new T.BufferAttribute(new Float32Array(A), 2)); return g; };
  /* En brannfront langs en kant på tårnet (i tårnets rom): a og b er endene. */
  const eave = (li, s, u0, u1) => { const [ro, , y0, , up] = ROOF[li], q = u => { const x = u * ro, y = y0 + up * Math.pow(abs(u), 3) + 0.15; return s ? TW.w(ro, y, x) : TW.w(x, y, ro); }; return [q(u0), q(u1)]; };
  const midt = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

  /* ---------- Reserven i 2D ---------- */
  const scene2 = S => { const g = C.g, t = S.t, gr = g.createLinearGradient(0, 0, 0, 122); gr.addColorStop(0, '#060a14'); gr.addColorStop(1, '#141c2c'); g.fillStyle = gr; g.fillRect(0, 0, 512, 122);
    C.blob(424, 50, 26, '#e8ecf4', 0.9, 0, 1); C.blob(424, 50, 90, '#8a98b8', 0.25, 1, 1); C.blob(170, 80, 150, '#ff7a2a', 0.3 + 0.06 * sin(t * 5), 1, 0.8);
    const gf = g.createLinearGradient(0, 120, 0, 384); gf.addColorStop(0, '#1a1c20'); gf.addColorStop(0.3, '#121418'); gf.addColorStop(1, '#0a0b0e'); g.fillStyle = gf; g.fillRect(0, 120, 512, 264);
    C.lightSet({ amb: '#d8dae4', sat: 1, lift: '#0a0c14', rim: [{ col: '#ff9a48', dx: -1, dy: 0.3, a: 0.4 }] });
    C.contact(S.foe[0], S.foe[1] + 1, 66 * S.fk, { a: 0.45, col: '#040406', sy: 0.14 }); C.contact(S.me[0], S.me[1] - 3, 60 * S.mk, { a: 0.4, col: '#040406', sy: 0.2 }); };
  const front2 = S => { const rg = S.p2 || 0; C.parts('rain', { n: 40, seed: 12, cols: ['#8a94b0', '#c8d0e8'], a: 0.3, spd: 1.5, wind: 0.5 + 0.6 * rg, z: [0.55, 1] }); };
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 120, use: [], pose: { cz: 1.075, k: 1.17, km: 1.9 }, scene: scene2, front: front2,
    ev: { enter: { len: 0.7, cues: [[0, 'thud']] }, field: { len: 1.5, cues: [[0, 'rumble'], [0.42, 'hit'], [0.42, 'sfx', 'Eruption']] }, rage: { len: 2.9, cues: [[0, 'rumble'], [0.5, 'boom'], [0.5, 'sfx', 'Eruption'], [0.8, 'cry'], [2.45, 'thud']] } } });

  /* ---------- Stedet i 3D ---------- */
  X.arena(ID, { home: [0, 0, 0], foe: AIM, me: [190, 372], models: [], edge: null, env: { rim: '#ffb070', glow: '#000000', fog: '#141a26', glowH: 1, ink: '#07080c' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
      const FU = S.FU = { uFire: K.uv([0, 1, 2, 3, 4, 5].map(() => V4(0, 0, 1, 0))), uFh: K.uv([1, 1, 1, 1, 1, 1]), uFireC: K.uv(V3(1.0, 0.5, 0.15)) };
      const SU = S.SU = Object.assign({ uTex: F.U.uTex, uSt: K.uv(V4(0, 0, 0.6, 0)), uMoon: K.uv(V3(MOON[0], MOON[1], MOON[2])), uMoonC: K.uv(V3(0.86, 0.88, 0.84)) }, FU);
      S.sky = add(new T.Mesh(new T.SphereGeometry(600, 40, 24), K.shader(VS_W, FS_SKY, Object.assign({}, SU), { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      S.GU = Object.assign({ uRing: K.uv([0, 1, 2].map(() => V4(0, 0, 0, 0))), uCk: K.uv(V4(3.4, 0.3, 0, 0)), uCk2: K.uv(V4(GAP[0], GAP[1], 4, 0)) }, SU);
      S.gnd = add(new T.Mesh(new T.PlaneGeometry(3600, 3600).rotateX(-PI / 2), K.shader(VS_W, FS_GND, S.GU)));
      S.TU = Object.assign({ uTex: F.U.uTex, uTw: K.uv(V4(0.6, 0, 0.5, 0)) }, FU);
      S.twr = add(new T.Mesh(towerGeo(T), K.shader(VS_TWR, FS_TWR, S.TU, { side: T.DoubleSide }))); S.twr.position.set(TW.cen[0], 0, TW.cen[1]); S.twr.rotation.y = TW.th;
      /* Brannen langs takskjeggene på de to sidene vi ser (0 og 1 nederst, 2 og 3 over), i porten (4) og i det som raste ned (5). Røyk bare fra den nederste. */
      const W3 = [WIND[0] * 2.4, 0, WIND[1] * 2.4], ild = (ln, n, br, ho, sd, gl) => F.ild({ linje: ln, p: midt(ln[0], ln[1]), n, bredde: br, hoyde: ho, vind: W3, seed: sd, royk: 0, glor: gl ? { n: gl, str: [0.07, 0.2], vind: [WIND[0] * 5, 0.4, WIND[1] * 5], liv: [2.4, 5.5], fart: { dir: [WIND[0] * 0.5, 1, WIND[1] * 0.5], v: [2, 7], spre: 0.6 } } : 0, a: 0.92, farger: ['#ffc66a', '#ff8a1e', '#d8400e', '#5a0e04'] });
      S.E = [ild(eave(0, 0, -0.5, 0.92), 13, 1.05, 5.4, 3, 46), ild(eave(0, 1, -0.5, 0.92), 13, 1.05, 5.4, 5, 46), ild(eave(1, 0, -0.35, 0.9), 10, 1.0, 4.8, 7, 30), ild(eave(1, 1, -0.35, 0.9), 10, 1.0, 4.8, 9, 0),
        ild([TW.w(-2.2, 1.3, TW.A + 0.4), TW.w(2.2, 1.3, TW.A + 0.4)], 4, 1.3, 5.2, 11, 0), ild([TW.w(ROOF[0][0] - 4.5, 0.1, ROOF[0][0] + 1.5), TW.w(ROOF[0][0] + 1.5, 0.1, ROOF[0][0] - 2)], 5, 1.2, 3.6, 13, 24)];
      S.EL = [eave(0, 0, -0.5, 0.92), eave(0, 1, -0.5, 0.92), eave(1, 0, -0.35, 0.9), eave(1, 1, -0.35, 0.9)].map(l => midt(l[0], l[1]));
      /* Den hvite røyken fra hjørnet driver over himmelen bak ham, lyst nedenfra av ilden og ovenfra av månen. */
      { const k = TW.w(ROOF[0][0] - 2, ROOF[0][2] + 4, ROOF[0][0] - 2); S.royk = F.slor('royk', { n: 15, seed: 4, kilde: k, r0: 3, opp: 5.5, brems: 2.6, spre: 0.22, str: [3.2, 6], liv: [7, 12], vind: [WIND[0] * 9, 0, WIND[1] * 9], tv: 2.4, farge: '#b9b4b0', skygge: '#3a3636', kjerne: 0.5, alb: 0.9, hot: '#ff7a2a', hotk: 2.2, a: 0.62, naer: [20, 50], t0: -40 }); }
      /* Bjelken på hjørnet av takskjegget: den brister og raser ned i raseriet. */
      { const c = TW.w(ROOF[0][0] - 3.6, ROOF[0][2] + 1.25, ROOF[0][0] - 0.4), tr = TW.w(ROOF[0][0], ROOF[0][2] + 1.9, ROOF[0][0]);
        S.bj = F.brudd({ form: [7.4, 1.0, 1.5], at: c, rot: [0, TW.th, 0], n: 11, seed: 5, treff: tr, tett: 0.45, kraft: 3.2, opp: 0.6, spinn: 2.4, g: 24, gulv: 0, kjol: 7, stoff: { a: '#0d0a09', b: '#221813', f: '#4a2412', gloss: 0.05, is: 0, hot: 1, hotf: '#ff8a2a' }, sprekkf: '#ff8a2a', stov: { n: 10, str: [1.6, 3.4], farge: '#7a6a60', skygge: '#241c18' }, grus: { n: 60 } });
        S.bjp = [(c[0] + tr[0]) / 2, 0, (c[2] + tr[2]) / 2];
        S.bjg = F.korn('gnister', { n: 90, seed: 21, kilde: { p: [S.bjp[0], 0.2, S.bjp[2]], r: [3, 0.2, 3], form: 'skive' }, fart: { v: [5, 16], spre: 1.2, opp: 6 }, str: [0.08, 0.26], g: 22, t0: -1e5 }); }
      /* Lufta: regnet, glørne som driver fra tårnet, og de brennende bladene. */
      S.rain = F.korn('regn', { n: 520, seed: 2, felt: [36, 20, 36], fart: { dir: [WIND[0] * 0.2, -1, WIND[1] * 0.2], v: [19, 25], spre: 0.03 }, str: [0.014, 0.024], farger: ['#e6ecf8', '#a6b2cc', '#7886a4', '#343c50'], a: 0.46, lys: 1.5, naer: [1.6, 5] });
      { const src = [GATE[0] - WIND[0] * 30, 6, GATE[2] - WIND[1] * 30 + 22];
        S.blad = F.korn('blader', { n: 40, seed: 5, kilde: { p: src, r: [8, 6, 40], form: 'boks' }, fart: { dir: [WIND[0], 0.06, WIND[1]], v: [7, 14], spre: 0.25 }, liv: [5, 9], g: 0.5, drag: 0.3, vind: [WIND[0] * 6, 0, WIND[1] * 6], turb: [1.4, 0.25, 0.5, 0.5], str: [0.1, 0.24], farger: ['#fff0b0', '#ffa030', '#e04a12', '#3a0c04'], glo: 1.25, kjol: 0.6, aske: 1, dekk: 0.5, gulv: 0, skli: 2, naer: [3, 8] });
        S.glo = F.korn('glor', { n: 70, seed: 8, kilde: { p: [src[0] + WIND[0] * 16, 9, src[2] + WIND[1] * 16], r: [10, 8, 44], form: 'boks' }, fart: { dir: [WIND[0], 0.25, WIND[1]], v: [5, 11], spre: 0.5 }, liv: [4, 8], str: [0.04, 0.11], g: -0.4, drag: 0.5, vind: [WIND[0] * 7, 0.3, WIND[1] * 7], naer: [3, 8] }); }
      return S; },
    dress(S, K_, T, fig, m) { const F = S.fx; S.mp = [m.x, m.z]; const q = [GAP[0], 0, GAP[1]]; S.fp = q;
      /* Sprekkene: glørne som stiger fra dem (rundt ham, bare i fase 2), fronten som ruller ut på brølet, og et treff på ham. */
      S.ckg = F.korn('glor', { n: 80, seed: 12, kilde: { p: [0, 0.05, 1.5], r: [13, 0.05, 9], form: 'skive' }, fart: { dir: [WIND[0] * 0.3, 1, WIND[1] * 0.3], v: [1.2, 4], spre: 0.5 }, liv: [1.8, 4], str: [0.03, 0.09], vind: [WIND[0] * 2, 0, WIND[1] * 2], t0: 1e9 });
      S.front = F.ring('glod', { p: [0, 0, 0.6], R: 17, hoyde: 2.3, tf: 0.95, t0: 1e9, nr: 110, n: 14, liv: [2.2, 3.8], farge: '#6e5c52', skygge: '#2a1e1a' }); S.front.front.u.uA.value = 0.5;
      S.hgn = F.korn('gnister', { n: 50, seed: 37, kilde: { p: [0, 0.1, 0.9], r: [2, 0.1, 0.8], form: 'skive' }, fart: { v: [3, 9], spre: 1.2, opp: 4 }, str: [0.014, 0.04], t0: -1e5 });
      /* Stedet slår til: bakken bryter opp i gløtten mellom de to. */
      S.fgn = F.korn('gnister', { n: 110, seed: 31, kilde: { p: q, r: [1.1, 0.1, 1.1], form: 'skive' }, fart: { dir: [0, 1, 0], v: [7, 21], spre: 0.42 }, str: [0.02, 0.07], g: 20, drag: 0.5, t0: -1e5 });
      S.puff = F.ring('glod', { p: q, R: 7.5, hoyde: 2.4, tf: 0.8, t0: 1e9, nr: 70, n: 10, liv: [2.2, 3.6], farge: '#6e5c52', skygge: '#2a1e1a' }); S.puff.front.u.uA.value = 0.55; },
    state(S, t, o, st) { const F = S.fx, U = K.U(), SU = S.SU, c = CAM.cp, { p2, eT, fT, rT } = st, rg = sm5(p2), out = rT < 1e8 ? rT : -1, fa = fT < 98 ? fT - 0.42 : -1, fh = o.fh == null ? 99 : o.fh;
      F.bilde(t); K.far(3200); S.sky.position.set(c[0], c[1], c[2]);
      if (S.kald) { for (const m of S.kald) m.visible = false; S.kald = null; }   /* oppvarmingen fra første bilde skjules igjen */
      /* Brannen: takskjeggene brenner hele tiden og blusser i raseriet (fra brølet 0,5 s). Porten tar fyr etter 1,4 s, og det som raste ned, brenner fra det lander (2,45 s). */
      const sw = out < 0 ? 0 : sm5((out - 0.5) / 2.2), gate = out < 0 ? 0 : sm5((out - 1.4) / 1.6), land = out < 0 ? -1 : out - 2.45, U6 = S.FU.uFire.value, H6 = S.FU.uFh.value;
      const kk = [1 + 0.38 * sw, 1 + 0.38 * sw, 0.9 + 0.45 * sw, 0.9 + 0.45 * sw, gate, land < 0 ? 0 : 0.35 + 0.65 * sm5(land / 1.2)], HH = [5.4, 5.4, 4.8, 4.8, 5.2, 3.6];
      S.E.forEach((I, i) => { const k = kk[i]; I.o3.visible = k > 0.01; I.u.uK.value = min(k, 1.3); I.u.uH.value = HH[i] * (0.6 + 0.5 * k); if (I.glor) I.glor.o3.visible = k > 0.01; });
      const l0 = S.E[0].lys(t), l1 = S.E[1].lys(t + 1.7), l2 = S.E[2].lys(t + 0.6);
      for (let i = 0; i < 4; i++) { const p = S.EL[i]; U6[i].set(p[0], p[2], i < 2 ? 34 : 28, (i < 2 ? 1.0 : 0.6) * kk[i] * [l0, l1, l2, l2][i]); H6[i] = p[1] + 2; }
      U6[4].set(S.bjp[0], S.bjp[2], 12, land < 0 ? 0 : 0.9 * kk[5] * l1); H6[4] = 1.5;
      /* Sprekkene av glør: varme fuger rundt labbene hele tiden; i raseriet åpner de seg utover plassen (i sprang, fra brølet), og fronten ruller ut. Et treff blusser dem. */
      const hz = fh < 1.5 ? Math.exp(-fh / 0.35) : 0, pre = out >= 0 && out < 0.5 ? out / 0.5 : 0, grow = out < 0.5 ? 0 : eo((out - 0.5) / 1.5), Rk = 3.4 + 23 * floor(grow * 7 + 0.001) / 7;
      S.GU.uCk.value.set(out < 0 ? 3.4 + 1.2 * hz : Rk, (out < 0 ? 0.3 + 0.05 * sin(t * 1.3) : 0.3 + 0.5 * pre + (out >= 0.5 ? 0.75 : 0)) + 0.8 * hz, 0, 0);
      S.ckg.o3.visible = out >= 0.5; S.ckg.t0(out >= 0.5 ? t - (out - 0.5) : 1e9); S.front.t0(out >= 0.5 ? t - (out - 0.5) : 1e9); S.front.front.o3.visible = out >= 0.5 && out < 5; if (S.front.rusk) S.front.rusk.o3.visible = out >= 0.5 && out < 5;
      S.hgn.t0(fh < 1.6 ? t - fh : -1e5);
      U6[5].set(0, 0.6, 8 + 5 * grow, out < 0 ? 0.1 + 0.5 * hz : 0.2 + 0.3 * grow + 0.5 * hz); H6[5] = 0.4;
      /* Bjelken: sprekker 1,2 s etter raseriet, slipper 1,6 s, lander rundt 2,45 s. */
      S.bj.sprekk(out >= 0 ? t - out + 1.2 : 1e9, 0.4); S.bj.t0(out >= 0 ? t - out + 1.6 : 1e9); S.bjg.t0(land >= 0 && land < 3 ? t - land : -1e5);
      /* Stedet slår til: søylen av glør i gløtten. */
      S.fgn.t0(fa >= 0 ? t - fa : -1e5); S.puff.t0(fa >= 0 ? t - fa : 1e9); S.puff.front.o3.visible = fa >= 0 && fa < 7; if (S.puff.rusk) S.puff.rusk.o3.visible = fa >= 0 && fa < 7;
      S.GU.uCk2.value.w = fa < -0.42 ? 0 : fa < 0 ? 0.6 * (fa + 0.42) / 0.42 : 1.5 * Math.exp(-fa / 1.6);
      /* Tårnet: treverket gløder, gluggene lyser (ilden slår ut av dem i raseriet), porten tar fyr. */
      S.TU.uTw.value.set(0.4 + 0.08 * sin(t * 0.7) + 0.6 * sw, rg, 0.5 + 0.12 * sin(t * 1.9) * sin(t * 0.83) + 0.9 * sw, gate * (0.8 + 0.2 * l1));
      /* Himmelen: skyene driver med vinden, brannen lyser dem nedenfra, og i raseriet legger røyken seg over månen, som blir rød. */
      SU.uSt.value.set(rg, t * 0.0026, 0.6 + 0.12 * (l0 - 1) * 4 + 0.75 * sw, 0); SU.uMoonC.value.set(mix(0.86, 0.92, rg), mix(0.88, 0.34, rg), mix(0.84, 0.15, rg));
      S.royk.sett({ a: 0.62 + 0.2 * rg });
      /* Stedets lys: månen (kaldt, ovenfra til høyre bakfra) og ilden (uFire). Regndisen tar litt av ildens farge i raseriet. */
      U.uKey.value.set(MOON[0], MOON[1] + 0.25, MOON[2]).normalize(); U.uKeyC.value.setRGB(0.30 - 0.1 * rg, 0.36 - 0.14 * rg, 0.52 - 0.24 * rg); U.uShC.value.setRGB(0.105 + 0.05 * rg, 0.125, 0.19 - 0.04 * rg);
      U.uRim.value.set(0, 0.6, -0.8).normalize(); U.uRimK.value = 1; U.uGlow.value = 0; U.uFog.value.set(120, 900, 0.9); U.uFogC.value.setRGB(0.05 + 0.07 * rg, 0.065 + 0.012 * rg, 0.10 - 0.02 * rg);
      const h = o.hit, hk = h && h[2] >= 0 && h[2] < 2 ? 1 : 0;
      S.GU.uRing.value[0].set(h ? h[0] : 0, h ? h[1] : 0, hk ? 1 + 14 * h[2] : 0, hk ? 1.4 * (1 - h[2] / 2) : 0); S.GU.uRing.value[1].set(S.fp[0], S.fp[2], fa >= 0 ? 1 + 18 * fa : 0, fa >= 0 && fa < 2.2 ? 2 * (1 - fa / 2.2) : 0);
      S.GU.uRing.value[2].set(0, 0.6, fh < 2 ? 0.6 + 9 * fh : 0, fh < 2 ? 1.2 * (1 - fh / 2) : 0);
      S.rain.sett({ a: 0.46 - 0.12 * rg }); S.blad.sett({ a: 1 }); S.glo.sett({ a: 0.75 + 0.25 * rg });
      const e0 = S.EL[0], fz = fa >= 0 ? Math.exp(-fa / 0.5) : 0;
      F.lys(0, [e0[0], e0[1] + 3, e0[2]], '#ff8a30', 60, 1.6 * kk[0] * l0); F.lys(1, fa >= 0 && fa < 3 ? [S.fp[0], 1.2, S.fp[2]] : [0, 0.5, 0.8], '#ff7a22', fa >= 0 && fa < 3 ? 9 : 7, fa >= 0 && fa < 3 ? 2.2 * fz : 0.5 * hz + (out >= 0.5 ? 0.7 : 0)); F.lys(2, [S.bjp[0], 2, S.bjp[2]], '#ff8a30', 16, land < 0 ? 0 : 1.6 * kk[5]);
      if (!S.varm) { S.varm = 1; S.kald = []; S.scene.traverse(m => { if (m.isMesh && !m.visible) { m.visible = true; S.kald.push(m); } }); }   /* første bilde: alt det skjulte tegnes én gang, så skyggeleggerne er bygget før raseriet trenger dem */
      S.rg = rg; S.sw = sw; S.fa = fa; S.fz = fz; S.hz = hz; S.l0 = l0; S.out = out; S.land = land; S.grow = grow; },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, sw = S3.sw || 0, fz = S3.fz || 0, hz = S3.hz || 0, l0 = S3.l0 || 1, out = S3.out == null ? -1 : S3.out, land = S3.land == null ? -1 : S3.land, gr = S3.grow || 0, fl = (0.5 + 0.5 * sw) * l0;
      C.lightSet({ amb: C.blend('#d4d8e4', '#e2cfc4', rg), sat: 1.02, lift: C.blend('#0a0c16', '#140a08', rg),
        lights: [{ col: '#ff9440', a: 0.12 * fl + 0.16 * hz, h: 0.55 }, { col: '#ff7a22', a: 0.2 * gr + 0.2 * hz, h: 0.3 }, { col: '#dfe6f4', a: 0.1 * (1 - rg), h: 0.6, top: 1 }],
        rim: [{ col: '#ffa050', dx: ASJ ? 1 : -1, dy: 0.25, a: 0.5 * fl }, { col: C.blend('#cfdcf4', '#ff8a50', rg), dx: ASJ ? -0.8 : 0.8, dy: 1, a: 0.34 }, { col: '#ff7a22', dx: 0, dy: -1, a: 0.42 * gr + 0.3 * hz }],   /* asj: ildkanten fra venstre (tårnet, x 216) og månekanten fra høyre (424 × 50), som toppen av fila sier (før speilvendt) */
        me: { amb: C.blend('#c8ccda', '#d8c4b8', rg), lights: [{ col: '#ff9440', a: 0.1 * fl + 0.3 * fz, h: 0.55 }, { col: '#dfe6f4', a: 0.08, h: 0.6, top: 1 }], rim: [{ col: '#ffa050', dx: -0.6, dy: 1, a: 0.36 * fl + 0.4 * fz }, { col: '#cfdcf4', dx: ASJ ? -1 : 1, dy: 0.6, a: 0.25 * (1 - rg) }] } });   /* asj: månekanten på din egen fra høyre, der månen står (før dx 1) */
      C.contact(As.foe[0] + 2, As.foe[1] + 1, 68 * As.fk, { a: 0.5, col: '#030304', sy: 0.13 }); if (C.cur.sp) C.monRefl(As.foe[0], As.foe[1] + 2, 1.6 * As.fk, { box: 1, ft: As.ft, a: 0.08, len: 0.22, hq: 1 });
      C.contact(As.me[0], As.me[1] - 3, 62 * As.mk, { a: 0.42, col: '#030304', sy: 0.2 });
      P.bloom = 0.16 + 0.03 * sw; P.bloomT = 0.8; P.vig = 0.24 + 0.08 * rg; P.vigc = '#040308'; P.grain = 0.03; P.grade = { sat: 1.04, con: 1.05, exp: 1 };
      if (out >= 0.5 && out < 1.6) P.sh = (P.sh || 0) + 1.3 * Math.exp(-(out - 0.5) / 0.4); if (land >= 0 && land < 1.2) P.sh = (P.sh || 0) + 0.9 * Math.exp(-land / 0.3); if (fz > 0.4) P.sh = (P.sh || 0) + 1.2 * fz; } });
})();
