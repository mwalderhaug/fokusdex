'use strict';
/* Fokusdex – Regice (378): kamparenaen i 3D (arenaløftet, bolk A; bygget av Fable 15.12 etter work/raids3d/arena_fable_A.md og work/FABLE.md). Hentes av G3C.load(378)
   gjennom kroken arn1 (G3C.ARN_A i raid3c.js). Introen er sprite-filmen som før; her er bare stedet kampen står i: 'c3:378a'.
   ISLAND CAVE: et murt kammer som isen har tatt. Regice står i den ene lyssjakta som når ned hit, foran en port av to søyler og en overligger, og bak porten er veggen
   en mørk, gammel isflate, så ingenting står bak ham og konkurrerer. Søylene og overliggeren bærer punktskrift (ekte punktskrift, egne setninger), gulvet er blank is over
   heller og speiler rommet og ham, og kald skodde ligger langs gulvet. Det eneste varme i bildet er prikkene i ansiktet hans.
   STEDET LEVER: skodda driver, isstøv daler i sjakta, en svak lysbølge «leser» punktskriften, og smeltevann drypper fra istappene ved den nære søylen (ringer i isen).
   KAMPEN SYNES: et treff på ham slår isnåler av ham og får skriften til å blaffe; et treff på din Pokémon sender en ring gjennom isgulvet; stedets hendelse (Blizzard)
   er et vindkast av snø fra ham mot din Pokémon; og i raseriet (fase 2) tennes skriften bokstav for bokstav, rimet kryper over gulvet mot din Pokémon, istappene vokser,
   ispigger skyter opp, og det begynner å snø i kammeret.
   1 enhet ≈ 0,53 m: Regice (1,8 m) er 3,4 enheter høy, så rommet ruver, men han ruver i det. Origo er punktet han står på, og kameraet ser mot −z.
   Verktøykassa c3/fx.js (F): sjakt (lyssjakta med skygger), teppe (skodda), korn (isstøv, snø, nåler), slor (snøfokk) og ring (frontene langs gulvet).
   Alt er en ren funksjon av tiden og hendelsene fra kampen (G3C.state): ingenting husker forrige bilde. */
(() => {
  if (typeof G3D === 'undefined' || typeof G3C === 'undefined' || typeof CINE === 'undefined' || !G3D.K || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd } = K, CO = K.GLSL.COMMON, VSD = K.GLSL.VS;
  const sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const ID = 378, HOME = [0, 0, 0], CAM = { fv: 34, cp: [-3.6, 3.9, 17.1], tg: [-3.4, 0.2, 0] };
  const SJ = [0.1, 0, 0.4], SJF = [8.6, 24, -1.4];                              /* lyssjakta: der den lander, og hullet i taket den kommer fra */
  const PIL = [[-8.3, 1.5, 1.15, 14], [-4.6, -4.5, 0.95, 3.95], [5.0, -4.5, 0.95, 3.95], [-8.0, -7.6, 0.9, 14]];   /* søylene: x, z, radius, høyde (de to i midten bærer overliggeren) */
  const DAIS = [0, 0.1, 3.45, 0.95];                                           /* ringen med punktskrift i gulvet rundt ham: x, z, indre radius, bredde */

  /* ---------- Punktskriften ---------- Fire rader tekst (64 celler hver) som en liten datatekstur: rødt = cellens seks prikker som biter (prikk 1–3 venstre kolonne
     ovenfra, 4–6 høyre). Setningene er våre egne. Skyggeleggeren tegner prikkene selv (brl under), så de er skarpe på alle avstander. */
  const BRL = { a: 1, b: 3, c: 9, d: 25, e: 17, f: 11, g: 27, h: 19, i: 10, j: 26, k: 5, l: 7, m: 13, n: 29, o: 21, p: 15, q: 31, r: 23, s: 14, t: 30, u: 37, v: 39, w: 58, x: 45, y: 61, z: 53 };
  const TXT = ['what sleeps in the ice keeps what the world forgot ', 'six dots for the cold one  it does not wake gently ', 'first came the long winter  then the door was shut ', 'we feared it  we sealed it away  we wrote its name '];
  const brlTex = T => { const N = 64, D = new Uint8Array(N * 4 * 4); for (let r = 0; r < 4; r++) for (let i = 0; i < N; i++) { const ch = TXT[r][i % TXT[r].length]; D[(r * N + i) * 4] = BRL[ch] || 0; D[(r * N + i) * 4 + 3] = 255; }
    const t = new T.DataTexture(D, N, 4, T.RGBAFormat); t.magFilter = t.minFilter = T.NearestFilter; t.wrapS = T.RepeatWrapping; t.generateMipmaps = false; t.colorSpace = T.NoColorSpace; t.needsUpdate = true; return t; };
  /* brl(q, rad, sz, r, aa): q.x = celler bortover, q.y = 0 nederst i raden og 1 øverst, rad = tekstraden, sz = cellens mål i enheter, r = prikkens radius, aa = myk kant.
     Gir (prikken 0–1, cellens nummer). brlG: hvor mye en prikk lyser: jevnt (uGl.x), bølgen som leser (uGl.y) og tenningen som går bortover båndet (uGl.z: 0 → 1,2). */
  const BRLG = `uniform sampler2D tBr; uniform vec4 uGl;
vec2 brl(vec2 q, float rad, vec2 sz, float r, float aa){ float ci = floor(q.x); vec2 a = vec2(q.x - ci, 1. - q.y);
  float pat = floor(texture2D(tBr, vec2((mod(ci, 64.) + .5) / 64., (rad + .5) / 4.)).r * 255. + .5), cx = step(.5, a.x), ry = clamp(floor(a.y * 3.), 0., 2.);
  float on = mod(floor(pat / exp2(cx * 3. + ry)), 2.); vec2 c = vec2(.27 + .46 * cx, (ry + .5) / 3.), d = (a - c) * sz;
  return vec2(on * (1. - smoothstep(r - aa, r + aa, length(d))), ci); }
float brlG(float p01, float ci, float rr){ float wave = exp(-pow((fract(p01 * .6 - uGl.w * .055 + rr * .37) - .5) * 15., 2.)), ign = smoothstep(0., .1, uGl.z - p01 - .06 * rr);
  return uGl.x * (.7 + .3 * sin(uGl.w * .9 + ci * 2.3)) + uGl.y * wave + ign * (1. + .22 * sin(uGl.w * 2.3 + ci * 1.7)); }
`;
  /* Lyset fra sjakta (alle flatene i rommet): en loddrett lyssøyle i uSj.xy som lyser utover og ovenfra. Gir (retningen, styrken). */
  const SJG = `uniform vec4 uSj; uniform vec3 uSjC, uBrC, uIsA, uIsB, uStA, uStB, uRimeC; uniform float uRime;
vec4 sjL(vec3 w){ vec2 dv = uSj.xy - w.xz; float dd = length(dv); return vec4(normalize(vec3(dv.x, 2.4 + .3 * dd, dv.y)), uSj.w / (1. + dd * dd / (uSj.z * uSj.z))); }
`;

  /* ---------- Muren: vegger, søyler og overligger ---------- Murt stein i forskjøvne skift (uMu: modus, steinens bredde og høyde, søylens radius), en hinne av is
     som har rent nedover, rim i fugene og nederst, og et bånd med punktskrift (uBa: bunn, cellebredde, cellehøyde, rader · uBb: start, antall celler, tekstrad, styrke).
     Modus 0 = en vegg mot +z (bortover = x), 1 = en vegg mot +x (bortover = z), 2 = en søyle om uMc (bortover = buen, med sømmen på baksiden).
     uNis (bare bakveggen): den mørke isflaten bak ham (x-midt, halv bredde, høyde, styrke): der er det ingen fuger og nesten ikke rim. */
  const FS_MUR = `varying vec3 vW, vN; uniform vec4 uMu, uMc, uBa, uBb, uNis;
${CO}
${BRLG}
${SJG}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N; float y = vW.y, u = uMu.x < .5 ? vW.x : uMu.x < 1.5 ? vW.z : atan(vW.x - uMc.x, vW.z - uMc.y) * uMu.w;
  float row = floor(y / uMu.z), bx = (u + h21(vec2(row, 3.7)) * uMu.y) / uMu.y, bi = floor(bx); vec2 bl = vec2(fract(bx), fract(y / uMu.z));
  float jn = max(1. - smoothstep(.02, .05, min(bl.x, 1. - bl.x) * uMu.y), 1. - smoothstep(.02, .05, min(bl.y, 1. - bl.y) * uMu.z));
  float id = h21(vec2(bi, row) + 1.3), nz = fbm(vec2(u, y) * .55 + id * 9.), fine = vn(vec2(u, y) * 6. + 3.), fr = pow(1. - max(dot(N, V), 0.), 3.);
  float nis = uNis.w * (1. - smoothstep(uNis.y - .7, uNis.y + .3, abs(u - uNis.x))) * (1. - smoothstep(uNis.z - .8, uNis.z + .4, y)) * step(uMu.x, .5);
  jn *= 1. - nis;
  vec3 st = mix(uStA, uStB, smoothstep(.3, .75, nz)) * (.82 + .3 * id) * (.85 + .3 * fine);
  float drip = smoothstep(.42, .8, fbm(vec2(u * 1.7, y * .12) + 11.)), rime = smoothstep(.64 - .36 * uRime, .84 - .3 * uRime, fbm(vec2(u * .8, y * .5) + 5.) + .1 * jn + .4 * (1. - smoothstep(0., 1.5, y))) * (1. - .85 * nis);
  vec3 base = mix(st, mix(uIsA, uIsB, .3 + .5 * fr), .22 + .38 * drip) * (1. - .6 * jn);
  /* den mørke isflaten: dyp og glatt, med lyse årer som står loddrett inne i isen */
  vec3 dk = uIsA * (.2 + .12 * fbm(vec2(u * .4, y * .25) + 2.)) + uIsB * .1 * smoothstep(.6, .9, fbm(vec2(u * 2.3, y * .22) + 7.)); base = mix(base, dk, nis);
  /* punktskriftbåndet: en glattere flate i muren med prikkene hogd inn */
  float glo = 0.;
  if (uBa.w > .5) { float yy = (y - uBa.x) / uBa.z, uu = (u - uBb.x) / uBa.y; if (yy > 0. && yy < uBa.w && uu > 0. && uu < uBb.y) { float rr = floor(yy); vec2 q = vec2(uu, fract(yy)), sz = uBa.yz;
      float aa = max(length(dFdx(vW)), length(dFdy(vW))) * .9 + .004, rd = .16 * uBa.y; vec2 m = brl(q, mod(uBb.z + uBa.w - 1. - rr, 4.), sz, rd, aa), m2 = brl(q - vec2(0., .5 * rd / uBa.z), mod(uBb.z + uBa.w - 1. - rr, 4.), sz, rd, aa);
      base = mix(base, mix(st * 1.5, uRimeC * .42, .45), .8 * (1. - jn * .4)); rime *= .3; base *= 1. - .8 * m.x; base += uRimeC * max(m.x - m2.x, 0.) * .32;   /* gropa er mørk, og underkanten fanger lyset ovenfra */
      glo = m.x * brlG((m.y + .5) / uBb.y, m.y, rr) * uBb.w; } }
  base = mix(base, uRimeC * (.72 + .28 * fine), rime * .82);
  vec4 L = sjL(vW); vec3 col = base * (uShC + uKeyC * (.25 + .75 * max(dot(N, uKey), 0.)) * .5 + uSjC * max(dot(N, L.xyz), 0.) * L.w);
  col += uSjC * pow(max(dot(N, normalize(L.xyz + V)), 0.), 36.) * L.w * (.25 + .75 * drip) * (1. - rime) * .7 + uRimC * uRimK * fr * (.3 + .7 * drip) * .2;   /* isen blinker i lyset fra sjakta */
  col += uBrC * glo;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Gulvet: blank is over heller ---------- Speilbildet av rommet (tMir: rommet tegnet fra et speilet kamera), lyse årer dypt i isen, rim i fugene og rundt
     søyleføttene, ringen med punktskrift rundt ham (uDais), ringene fra treff og drypp (uRing: x, z, radius, styrke), og RIMET I FASE 2 (uFro: midten, radien, styrken ·
     uFrd: retningen mot din Pokémon og hvor mye lenger rimet når den veien): en front av krystallnåler som kryper utover, hvitt og matt bak seg, med lys i sprekkene. */
  const FS_GULV = `varying vec3 vW; uniform sampler2D tMir; uniform float uPs; uniform vec4 uRing[4], uFro, uFrd, uDais, uPil[4];
${CO}
${BRLG}
${SJG}
void main(){ vec2 w = vW.xz; vec3 V = normalize(cameraPosition - vW);
  vec2 sz = vec2(2.7, 1.8); float row = floor(w.y / sz.y); vec2 b = vec2((w.x + mod(row, 2.) * .5 * sz.x + (h21(vec2(row, 1.3)) - .5) * .5) / sz.x, w.y / sz.y), bi = floor(b), bl = fract(b);
  float jn = max(1. - smoothstep(.03, .08, min(bl.x, 1. - bl.x) * sz.x), 1. - smoothstep(.03, .08, min(bl.y, 1. - bl.y) * sz.y)), id = h21(bi + 7.);
  vec3 st = mix(uStA, uStB, smoothstep(.3, .7, fbm(w * .45 + id * 5.))) * (.55 + .5 * id) * (1. - .6 * jn);
  float vein = abs(fbm(w * .32 + 11.) - .5), depth = fbm(w * .12 + 3.);
  vec3 ice = mix(uIsA * .5, uIsA, smoothstep(.3, .75, depth)) + uIsB * (1. - smoothstep(0., .035, vein)) * .14, col = mix(st * .6, ice, .6);
  vec3 N = normalize(vec3((h21(bi + 1.7) - .5) * .05 + (fbm(w * 1.3) - .5) * .045, 1., (h21(bi + 4.1) - .5) * .05 + (fbm(w * 1.3 + 9.) - .5) * .045));
  float fr = .14 + .86 * pow(1. - max(dot(N, V), 0.), 2.4);
  /* rimet som ligger her fra før: i fugene, i flekker og rundt søyleføttene */
  float rb = 0.; for (int i = 0; i < 4; i++) rb = max(rb, 1. - smoothstep(0., 1.5, length(w - uPil[i].xy) - uPil[i].z));
  float rime = smoothstep(.6 - .25 * uRime, .82 - .2 * uRime, fbm(w * .5 + 3.) + .5 * rb + .28 * jn);
  /* rimet som kryper (fase 2) */
  vec2 fv = w - uFro.xy; float fl = length(fv), al = max(dot(fv / max(fl, 1e-3), uFrd.xy), 0.), Rr = uFro.z * (1. + uFrd.z * al * al);
  float an = atan(fv.y, fv.x), fe = fbm(vec2(an * 5., fl * .3) + 3.), nd = pow(abs(sin(an * 31. + fbm(w * .7) * 8. + fl * .9)), 5.);
  vec2 dd = w - uDais.xy; float dr = length(dd), ute = smoothstep(uDais.z + uDais.w + .15, uDais.z + uDais.w + 1.3, dr + (fe - .5) * 1.2);
  float fz = uFro.w * smoothstep(Rr, Rr - 3., fl + (fe - .5) * 4. + nd * .8) * ute, edge = smoothstep(0., .45, fz) * (1. - smoothstep(.45, 1., fz));
  vec3 c2 = voro(w * .42 + 5.); float wob = fbm(w * 1.1 + 4.) * 6., fern = 0.; for (int i = 0; i < 3; i++) { float a = float(i) * 1.047 + c2.z * 3.; fern = max(fern, pow(abs(sin(dot(w, vec2(cos(a), sin(a))) * 7. + wob)), 9.)); }
  fern *= smoothstep(.35, .7, fbm(w * .6 + 9.)); float need = (1. - smoothstep(.0, .035, c2.y - c2.x)) * .6 + fern * .8 + nd * (.25 + .75 * edge);
  rime *= mix(1., ute, .8); float cover = max(rime * .8, fz);
  /* speilbildet */
  vec2 suv = gl_FragCoord.xy / (vec2(512., 384.) * uPs); vec4 m = texture2D(tMir, vec2(suv.x, 1. - suv.y) + N.xz * vec2(.22, .34));
  col = mix(col, mix(vec3(.006, .012, .028), m.rgb, m.a), fr * (1. - .9 * cover));
  /* lyssøylen speiler seg som en stripe i isen, fra der den lander og mot oss */
  vec4 L = sjL(vW); vec2 tc = normalize(cameraPosition.xz - uSj.xy), rel = w - uSj.xy; float along = dot(rel, tc), across = dot(rel, vec2(-tc.y, tc.x));
  col += uSjC * exp(-across * across / 1.6) * smoothstep(-1.5, 1.5, along) * exp(-max(along, 0.) * .12) * fr * (1. - cover) * .3 * uSj.w;
  /* ringen i gulvet rundt ham */
  float glo = 0.; { float bd = (dr - uDais.z) / uDais.w, gv = (1. - smoothstep(0., .05, abs(dr - uDais.z + .16))) + (1. - smoothstep(0., .05, abs(dr - uDais.z - uDais.w - .16)));
    col *= 1. - .5 * gv * (1. - cover);
    if (bd > 0. && bd < 1.) { float n = 36., cw = 6.2832 * (uDais.z + .5 * uDais.w) / n; vec2 q = vec2((atan(dd.y, dd.x) / 6.2832 + .5) * n, 1. - bd); vec2 mk = brl(q, 3., vec2(cw, uDais.w), .2 * cw, .03 + max(length(dFdx(w)), length(dFdy(w))) * .6);
      col *= 1. - .5 * mk.x * (1. - cover); glo = mk.x * brlG((mk.y + .5) / n, mk.y, 0.); } }
  /* rimet og fronten: hvitt og matt, lyst av sjakta, med nåler i kanten og lys i sprekkene */
  vec3 lit = uShC * 1.5 + uSjC * L.w * .6, fro = uRimeC * (.42 + .2 * fbm(w * 2.6) + .3 * need) * lit;
  col = mix(col, fro, cover * .9); col += (uRimeC * .4 + uBrC * .6) * edge * (.3 + .7 * nd) * .4 + uBrC * need * fz * .1;
  float gl = step(.986, h21(floor(w * 11.) + floor(uTime * 2.5) * .37)) * cover; col += vec3(1.) * gl * .5 * (.3 + L.w);   /* rimet glitrer */
  float rg = 0.; for (int i = 0; i < 4; i++) { vec4 g = uRing[i]; if (g.w > 0.) rg = max(rg, g.w * (1. - smoothstep(0., .22 + g.z * .05, abs(length(w - g.xy) - g.z)))); }
  col += uRimeC * rg * .42 + uBrC * glo * (.8 + .5 * cover);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Istapper og ispigger ---------- Én kjegle per tapp (instanser): aA = festet og radien, aB = retningen (ned for tapper, opp og litt ut for pigger) og frø,
     aC = lengden i fase 1, lengden i fase 2 og når i veksten den kommer. uGrow (0 → 1,4) er veksten, uInni lyset inni (fase 2). */
  const VS_TAPP = `attribute vec4 aA, aB, aC; varying vec3 vW, vN; varying vec2 vQ; varying float vSd; uniform float uGrow;
void main(){ float g = smoothstep(aC.z, aC.z + .4, uGrow), len = mix(aC.x, aC.y, g * g * (3. - 2. * g)); vec3 D = normalize(aB.xyz), T1 = normalize(cross(D, abs(D.y) > .9 ? vec3(1., 0., 0.) : vec3(0., 1., 0.))), T2 = cross(D, T1);
  float rad = aA.w * (.45 + .55 * min(len / max(aC.y, 1e-3), 1.)); vec3 p = aA.xyz + (T1 * position.x + T2 * position.z) * rad + D * position.y * len;
  vN = normalize(T1 * normal.x + T2 * normal.z + D * (rad / max(len, .05))); vW = p; vQ = vec2(position.y, atan(position.z, position.x)); vSd = aB.w;
  gl_Position = len < .03 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const FS_TAPP = `varying vec3 vW, vN; varying vec2 vQ; varying float vSd; uniform float uInni;
${CO}
${SJG}
void main(){ vec3 V = normalize(cameraPosition - vW), Nf = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(Nf, V) < 0.) Nf = -Nf; vec3 N = normalize(mix(Nf, normalize(vN), .3));
  float fr = pow(1. - max(dot(N, V), 0.), 2.5), fc = hs(floor(vQ.y * .955 + 3.5) * 7.3 + vSd * 31.); vec4 L = sjL(vW);
  vec3 col = mix(uIsA * .75, uIsB, .1 + .5 * fc * fc + .3 * fr) * (uShC * 1.3 + uKeyC * .4 * max(dot(N, uKey), 0.) + uSjC * (.2 + .8 * max(dot(N, L.xyz), 0.)) * L.w);
  col += uSjC * step(.6, pow(max(dot(reflect(-V, N), L.xyz), 0.), 10.)) * L.w * .7;                       /* harde glimt per fasett */
  col = mix(col, uRimeC * (uShC * 1.5 + uSjC * L.w * .8 + .06), fr * .55);                                /* is leses i kantene */
  col += uBrC * uInni * smoothstep(.3, 1., vQ.x) * (.35 + .65 * fc) * .5;                                 /* lyset inni, mot spissen */
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* Setter sammen former til én (uten indekser), så rommet er få tegnekall. */
  const merge = (T, list) => { let n = 0; const L = list.map(g => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return q; }), P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
    for (const q of L) { P.set(q.attributes.position.array, o * 3); N.set(q.attributes.normal.array, o * 3); o += q.attributes.position.count; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); return g; };

  /* ---------- Stedet ---------- */
  const place = (K, T) => {
    const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), uv = K.uv, V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
    const addM = (g, m, mir) => { const q = new T.Mesh(g, m); q.frustumCulled = false; if (mir) q.layers.enable(3); S.scene.add(q); return q; };   /* lag 3 = det som speiler seg i gulvet */
    const GU = S.GU = { tBr: uv(brlTex(T)), uGl: uv(V4(0.03, 0.34, 0, 0)), uSj: uv(V4(SJ[0], SJ[2], 5.6, 1)), uSjC: uv(K.u3('#a8d4ff')), uBrC: uv(K.u3('#6fe6ff')), uIsA: uv(K.u3('#143457')), uIsB: uv(K.u3('#5fa2d6')),
      uStA: uv(K.u3('#171e2a')), uStB: uv(K.u3('#2e3c52')), uRimeC: uv(K.u3('#d4eaf9')), uRime: uv(0.25) };
    const mur = (mu, mc, ba, bb, nis) => K.shader(VSD, FS_MUR, Object.assign({ uMu: uv(V4(mu[0], mu[1], mu[2], mu[3] || 1)), uMc: uv(V4(mc[0], mc[1], 0, 0)), uBa: uv(V4(ba[0], ba[1], ba[2], ba[3])), uBb: uv(V4(bb[0], bb[1], bb[2], bb[3])), uNis: uv(V4(...(nis || [0, 0, 0, 0]))) }, GU), { side: T.DoubleSide });
    /* veggene: bakveggen med den mørke isflaten bak ham og en frise med skrift til venstre, og venstreveggen som lukker rommet */
    addM(new T.PlaneGeometry(64, 28).translate(-4, 14, -10), mur([0, 2.4, 1.2], [0, 0], [0, 1, 1, 0], [0, 0, 0, 0], [1.6, 5.2, 7.5, 1]), 1);
    addM(new T.PlaneGeometry(40, 28).rotateY(PI / 2).translate(-13.5, 14, 6), mur([1, 2.4, 1.2], [0, 0], [0, 1, 1, 0], [0, 0, 0, 0]), 1);
    /* søylene: skaft, fot i to ledd, og en ring over og under skriftbåndet. Den nære (0) har to rader med store celler, de andre én. */
    PIL.forEach((p, i) => { const [x, z, r, h] = p, big = i === 0, y0 = big ? 1.45 : 1.9, ch = big ? 0.9 : 1.0, cw = big ? 0.58 : 0.64, rows = big ? 2 : 1, y1 = y0 + ch * rows, nb = Math.round(TAU * r / 1.2), nc = floor(TAU * r / cw);
      const cyl = (rt, rb, hh, yy, open) => new T.CylinderGeometry(rt, rb, hh, 28, 1, !!open).translate(x, yy, z);
      const L = [cyl(r, r, h, h / 2, 1), cyl(r + 0.34, r + 0.42, 0.5, 0.25), cyl(r + 0.16, r + 0.34, 0.22, 0.61), cyl(r + 0.13, r + 0.13, 0.2, y0 - 0.1), cyl(r + 0.13, r + 0.13, 0.2, y1 + 0.1)];
      if (h < 5) L.push(new T.BoxGeometry(2.5, 0.45, 2.5).translate(x, h + 0.225, z));   /* kapitélet under overliggeren */
      addM(merge(T, L), mur([2, TAU * r / nb, 1.0, r], [x, z], [y0, cw, ch, i === 3 ? 0 : rows], [-PI * r, nc, i % 4, 1]), 1); });
    /* overliggeren mellom de to midterste søylene: porten han står foran */
    addM(new T.BoxGeometry(11.9, 1.5, 1.9).translate(0.2, 5.15, -4.5), mur([0, 2.0, 0.75], [0, 0], [4.72, 0.58, 0.9, 1], [-5.4, 19, 2, 1]), 1);
    /* gulvet */
    S.mir = K.rt(384, 288); S.mcam = new T.PerspectiveCamera(CAM.fv, 4 / 3, 0.3, 300);
    const FU = S.FU = { tMir: uv(S.mir.texture), uRing: uv([0, 1, 2, 3].map(() => V4(0, 0, 0, 0))), uFro: uv(V4(HOME[0], HOME[2] + 0.2, 0, 0)), uFrd: uv(V4(-0.43, 0.9, 0.7, 0)), uDais: uv(V4(...DAIS)), uPil: uv(PIL.map(p => V4(p[0], p[1], p[2] + 0.4, 0))) };
    addM(new T.PlaneGeometry(90, 90).rotateX(-PI / 2).translate(-3, 0, 2), K.shader(VSD, FS_GULV, Object.assign(FU, GU)));
    /* istappene og piggene */
    { const A = [], B = [], Cc = [], tap = (x, y, z, r, l0, l1, d) => { A.push(x, y, z, r); B.push((rnd(A.length, 3) - 0.5) * 0.08, -1, (rnd(A.length, 4) - 0.5) * 0.08, rnd(A.length, 5)); Cc.push(l0, l1, d, 0); },
        pig = (x, z, r, l1, d, lean) => { const dl = Math.hypot(x, z) || 1; A.push(x, -0.05, z, r); B.push(x / dl * lean + (rnd(A.length, 6) - 0.5) * 0.2, 1, z / dl * lean + (rnd(A.length, 7) - 0.5) * 0.2, rnd(A.length, 8)); Cc.push(0, l1, d, 0); };
      /* under overliggeren: korte rett over hodet hans (så de aldri når ned til ham), lange ut mot sidene */
      for (let i = 0; i < 21; i++) { const x = -4.0 + 8.3 * (i + rnd(i, 11) * 0.7) / 21, over = abs(x - 1.0) < 2.1, q = rnd(i, 12); tap(x, 4.42, -4.5 + (rnd(i, 13) - 0.5) * 1.3, 0.11 + 0.1 * q, over ? 0.25 + 0.3 * q : 0.5 + 0.8 * q, over ? 0.5 + 0.4 * q : 1.5 + 1.6 * rnd(i, 14), 0.05 + 0.7 * rnd(i, 15)); }
      /* ringen over skriften på den nære søylen: de drypper (se ringene i gulvet), og i fase 2 vokser de ned over skriften */
      { const [x, z, r] = PIL[0]; for (let i = 0; i < 11; i++) { const a = -0.5 + 2.5 * (i + 0.5 * rnd(i, 21)) / 11, q = rnd(i, 22); tap(x + sin(a) * (r + 0.17), 3.27, z + cos(a) * (r + 0.17), 0.07 + 0.06 * q, 0.18 + 0.4 * q, 0.6 + 1.1 * rnd(i, 23), 0.1 + 0.8 * rnd(i, 24)); } }
      { const [x, z, r] = PIL[2]; for (let i = 0; i < 7; i++) { const a = -2.2 + 2.4 * (i + 0.5 * rnd(i, 31)) / 7, q = rnd(i, 32); tap(x + sin(a) * (r + 0.17), 2.92, z + cos(a) * (r + 0.17), 0.06 + 0.05 * q, 0.15 + 0.3 * q, 0.5 + 0.9 * rnd(i, 33), 0.2 + 0.7 * rnd(i, 34)); } }
      /* ispiggene (bare fase 2): på flankene hans, aldri bak ham, og en klynge mellom den nære søylen og din Pokémon. De kommer etter hvert som rimet når dem. */
      [[-2.9, -1.5, 0.34, 2.5], [-3.7, -0.5, 0.26, 1.7], [-2.4, -2.6, 0.3, 2.0], [3.0, -1.1, 0.32, 2.3], [3.8, 0.1, 0.24, 1.5], [2.6, -2.5, 0.3, 1.9], [-3.3, 0.9, 0.2, 1.1],
        [-6.3, 2.9, 0.36, 2.7], [-5.6, 3.9, 0.28, 1.9], [-6.9, 4.3, 0.3, 2.2], [-5.9, 2.1, 0.22, 1.3], [-7.2, 5.6, 0.24, 1.5], [-4.9, 5.0, 0.2, 1.1], [-6.4, 6.4, 0.2, 1.0], [3.4, 2.2, 0.2, 1.0], [4.6, 1.3, 0.26, 1.6]]
        .forEach((q, i) => pig(q[0], q[1], q[2], q[3] * (0.85 + 0.3 * rnd(i, 41)), c01(Math.hypot(q[0], q[1] - 0.2) / 11) * 0.9, 0.22));
      const g = new T.InstancedBufferGeometry(), cone = new T.ConeGeometry(1, 1, 6, 1, true).translate(0, 0.5, 0).toNonIndexed(); g.setAttribute('position', cone.attributes.position); g.setAttribute('normal', cone.attributes.normal);
      g.setAttribute('aA', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aB', new T.InstancedBufferAttribute(new Float32Array(B), 4)); g.setAttribute('aC', new T.InstancedBufferAttribute(new Float32Array(Cc), 4)); g.instanceCount = A.length / 4;
      S.TU = { uGrow: uv(0), uInni: uv(0) }; addM(g, K.shader(VS_TAPP, FS_TAPP, Object.assign(S.TU, GU), { side: T.DoubleSide }), 1); }
    /* speilbildet tegnes før hvert bilde, fra et kamera speilet om gulvet (bare lag 3: rommet, ikke gulvet selv) */
    F.pre.push(cam => { const mc = S.mcam, p = cam.position, tg = S.tg || CAM.tg; mc.fov = cam.fov; mc.position.set(p.x, -p.y, p.z); mc.up.set(0, 1, 0); mc.lookAt(tg[0], -tg[1], tg[2]); mc.updateProjectionMatrix(); K.draw(S.mir, S.scene, mc, [3]); });
    /* lyssjakta, skodda langs gulvet, isstøvet i sjakta, snøen (fase 2 og vindkastet), snøfokket, isnålene når han blir truffet, og de to frontene langs gulvet */
    S.sjakt = F.sjakt({ fra: SJF, mot: SJ, r: 2.1, farge: '#a8d4ff', a: 2.7, pol: 0.36, bakke: 0, stov: 0.6 });
    S.teppe = F.teppe({ y: 0, hoyde: 1.25, farge: '#a4c4e4', skygge: '#243a5c', a: 0.09, vind: [0.5, 0.2], frekv: 0.06, hull: 0.4, topp: 0.55, langt: 34 });
    S.stov = F.korn('stov', { n: 80, seed: 3, kilde: { p: [SJ[0] + 0.4, 3.6, SJ[2] + 0.6], r: [1.9, 3.6, 1.9], form: 'boks' }, liv: [6, 11], str: [0.02, 0.055], fart: { dir: [0, -1, 0], v: [0.05, 0.22], spre: 0.9 }, g: 0.05, drag: 0.6, farger: ['#ffffff', '#d4eaff', '#9cc4ea', '#5a7ea8'], a: 0.8, lys: 2.8 });
    S.sno = F.korn('sno', { n: 300, seed: 5, felt: [24, 13, 24], vind: [-1.5, 0, 1.3], a: 0 });
    S.fokk = F.slor('fokk', { n: 18, seed: 7, boks: [28, 1.8, 22], midt: [-3, 0.9, 3], vind: [-1.3, 0, 1.7], a: 0 });
    S.chips = F.korn('nupper', { n: 50, seed: 9, kilde: { p: [HOME[0], 1.8, HOME[2] + 0.5], r: 0.8 }, fart: { dir: [-0.3, 0.55, 0.78], v: [3, 9], spre: 1.1, opp: 2 }, g: 12, gulv: 0.02, str: [0.05, 0.2], liv: [1.4, 3.2], farger: ['#f4fbff', '#a8d0f0', '#5c8cc0', '#1c2c48'], t0: -1e5 });
    const an = Math.atan2(0.9, -0.43);
    S.vkast = F.korn('sno', { n: 240, seed: 11, felt: null, kilde: { p: [HOME[0], 1.6, HOME[2]], r: [2.6, 1.6, 2.6], form: 'boks' }, fart: { dir: [-0.42, 0.06, 0.9], v: [7, 16], spre: 0.5 }, g: 1.2, drag: 0.5, liv: [1.2, 2.6], str: [0.03, 0.09], strekk: 0.05, turb: [0.6, 0.3, 0.6, 0.5], gulv: 0.02, a: 0.95, t0: -1e5 });
    S.rRage = F.ring('sno', { p: [HOME[0], 0, HOME[2] + 0.2], R: 12, tf: 1.5, hoyde: 1.5, seed: 13, nr: 110, liv: [4.5, 7] });
    S.rFelt = F.ring('sno', { p: [HOME[0], 0, HOME[2] + 0.2], R: 14, tf: 0.95, hoyde: 2.3, bue: [an - 0.8, an + 0.8], seed: 17, n: 16, nr: 90, liv: [4, 6.5] });
    return S; };

  /* ---------- Stedet for hvert bilde ---------- o = det rå fra kampskjermen, st = hendelsene (G3C.state). Fase 2 regnes fra rT (sekunder siden raseriet): brølet på 0,5. */
  const state = (S, t, o, st) => { const F = S.fx, U = K.U(), GU = S.GU, FU = S.FU; F.bilde(t); if (S.kald) { for (const m of S.kald) m.visible = false; S.kald = null; }   /* oppvarmingen fra første bilde skjules igjen */
    const ra = st.rT < 98 ? st.rT : -1, ga = st.fT < 98 ? st.fT : -1, ea = st.eT < 98 ? st.eT : 99, fh = o.fh == null ? 99 : o.fh, fk = fh < 5 ? Math.exp(-fh * 2.6) : 0;
    const p2 = ra < 0 ? 0 : sm5((ra - 0.4) / 3), ign = ra < 0 ? 0 : 1.25 * sm5((ra - 0.5) / 2.2), fro = ra < 0.5 ? 0 : 1 - Math.exp(-(ra - 0.5) / 2.4), grow = ra < 0 ? 0 : 1.4 * sm5((ra - 0.8) / 5.2);
    const tre = ra >= 0 && ra < 0.5 ? ra / 0.5 : 0, gust = ga >= 0.45 ? Math.exp(-(ga - 0.45) / 1.4) : ga >= 0 ? 0.3 * ga / 0.45 : 0, cry = ra >= 0.5 ? Math.exp(-(ra - 0.5) / 0.7) : 0;
    const sj = min(1.45, 1 + 0.05 * sin(t * 0.7) + 0.03 * sin(t * 1.9 + 1) + 0.1 * p2 + 0.3 * fk + 0.5 * cry) - 0.28 * gust;
    /* lyset: mørkt og kaldt, og det ene lyset er sjakta. Fase 2 løfter det blå i lufta, ikke lyset i rommet. */
    U.uKey.value.set(0.25, 0.9, 0.36).normalize(); U.uKeyC.value.setRGB(0.34 + 0.05 * p2, 0.44 + 0.08 * p2, 0.6 + 0.12 * p2); U.uShC.value.setRGB(0.17 + 0.04 * p2, 0.235 + 0.07 * p2, 0.36 + 0.12 * p2);
    U.uRim.value.set(0.3, 0.5, -1).normalize(); U.uRimC.value.setRGB(0.55, 0.78, 1); U.uRimK.value = 0.8 + 0.5 * p2;
    U.uFogC.value.setRGB(0.018 + 0.035 * p2 + 0.05 * gust, 0.042 + 0.07 * p2 + 0.07 * gust, 0.085 + 0.12 * p2 + 0.1 * gust); U.uFog.value.set(92 - 30 * p2 - 30 * gust, 190, 0.86);
    GU.uSj.value.w = sj; GU.uRime.value = 0.25 + 0.6 * p2;
    GU.uGl.value.set(0.03 + 0.12 * tre, 0.34 * (1 - 0.5 * p2) + 0.9 * sm5(1 - ea / 3.5) + 1.3 * fk + 0.8 * tre * (0.5 + 0.5 * sin(t * 31)), ign, t);
    /* gulvet: rimet kryper fra ham, lengst mot din Pokémon, og ringene */
    const me = S.me || [-4.3, 0.5, 9.1], dx = me[0] - HOME[0], dz = me[2] - HOME[2], dl = Math.hypot(dx, dz) || 1; FU.uFro.value.set(HOME[0], HOME[2] + 0.2, 11.5 * fro, ra >= 0.5 ? 1 : 0); FU.uFrd.value.set(dx / dl, dz / dl, 0.75, t);
    const R = FU.uRing.value, h = o.hit; if (h && h[2] < 1.6) R[0].set(h[0], h[1], 0.4 + h[2] * 4.2, 1 - h[2] / 1.6); else R[0].w = 0;
    if (ga >= 0.45 && ga < 2.6) R[1].set(HOME[0], HOME[2], (ga - 0.45) * 9, 0.9 * (1 - (ga - 0.45) / 2.15)); else R[1].w = 0;
    if (ra >= 0.5 && ra < 3.2) R[2].set(HOME[0], HOME[2], (ra - 0.5) * 7.5, 1 - (ra - 0.5) / 2.7); else R[2].w = 0;
    { const T = 5.3, k = (t / T) % 1, i = floor(t / T), a = -0.2 + 1.9 * rnd(i, 51); R[3].set(PIL[0][0] + sin(a) * 1.5, PIL[0][1] + cos(a) * 1.5, 0.05 + k * T * 0.9, k < 0.45 ? 0.55 * (1 - k / 0.45) * (1 - p2) : 0); }   /* dryppet fra istappene ved den nære søylen */
    S.TU.uGrow.value = grow; S.TU.uInni.value = 0.6 * p2 + 0.5 * fk * p2;
    /* lufta */
    S.sjakt.k(sj * (1 - 0.3 * p2)); S.teppe.u.uA.value = 0.09 + 0.04 * p2 + 0.12 * gust; S.teppe.u.uH.value = 1.2 + 0.3 * p2 + 0.5 * gust;
    S.stov.u.uA.value = 0.8 * (1 - 0.6 * gust); const sn = max(0.85 * p2, 0.5 * gust); S.sno.u.uA.value = sn; S.sno.o3.visible = sn > 0.01;
    const fo = max(0.26 * p2, 0.5 * gust); S.fokk.u.uA.value = fo; S.fokk.o3.visible = fo > 0.01;
    S.chips.t0(fh < 5 ? t - fh : -1e5); S.vkast.t0(ga >= 0.45 ? t - (ga - 0.45) : -1e5); S.rFelt.t0(ga >= 0.45 ? t - (ga - 0.45) : -1e5); S.rRage.t0(ra >= 0.5 ? t - (ra - 0.5) : -1e5);
    F.lys(0, [SJ[0] + 0.3, 3.1, SJ[2] + 0.4], '#a8d4ff', 5.5, 1.15 * sj); F.lys(1, [PIL[0][0] + 0.9, 2.4, PIL[0][1] + 1.2], '#6fe6ff', 3.2, 0.7 * c01(ign)); F.lys(2, [HOME[0], 0.4, HOME[2] + 0.6], '#6fe6ff', 4.5, 0.35 * p2);
    if (!S.varm) { S.varm = 1; S.kald = []; S.scene.traverse(m => { if (m.isMesh && !m.visible) { m.visible = true; S.kald.push(m); } }); }   /* første bilde (før kampen vises): alt det skjulte tegnes én gang, så skyggeleggerne er bygget før raseriet trenger dem */
    S.p2 = p2; S.ign = c01(ign); S.fro = fro; S.gust = gust; S.sj = sj; S.fk = fk; S.cry = cry; S.tre = tre; S.ga = ga; S.ra = ra; };

  /* ---------- Reserven i 2D (når 3D-scenen ikke er klar) og det som ligger foran figurene ---------- */
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 150, use: [], pose: { cz: 1.075, k: 1.11, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, '#04080f'); gr.addColorStop(1, '#0c1b30'); g.fillStyle = gr; g.fillRect(0, 0, 512, 150);
      const gf = g.createLinearGradient(0, 150, 0, 384); gf.addColorStop(0, '#0e2038'); gf.addColorStop(1, '#060c18'); g.fillStyle = gf; g.fillRect(0, 150, 512, 234);
      g.fillStyle = '#0a1422'; g.fillRect(30, 0, 70, 236); g.fillRect(470, 0, 42, 176); C.blob(385, 60, 120, '#a8d4ff', 0.22, 1); C.blob(377, 200, 90, '#a8d4ff', 0.16, 1, 0.3); C.fogBand(226, { h: 30, n: 6, col: '#9fc2e6', a: 0.16, spd: 5 }); },
    front: S => { C.fogBand(352, { h: 44, n: 5, col: '#a9cbee', a: 0.1 + 0.08 * S.p2, spd: 9, seed: 33 }); },
    ev: { enter: { len: 0.6, cues: [[0, 'wind']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Blizzard']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });

  /* ---------- Arenaen ---------- */
  X.arena(ID, { home: HOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: { rim: '#8cc8ff', glow: '#6fe6ff', fog: '#07101e', glowH: 2, ink: '#060a14' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: 0.02, tg: CAM.tg.slice() }),
    place: (K, T) => place(K, T),
    dress(S, K, T, fig, m) { S.me = [m.x, 0.5, m.z]; },
    state,
    /* etter 3D-bildet: lyset på de to (ovenfra, fra sjakta; i fase 2 også nedenfra, fra rimet som lyser), speilbildene i isen og skyggene */
    scene(As, S3, sn, q) { const P = q.P, p2 = S3.p2 || 0, gust = S3.gust || 0, sj = S3.sj || 1, ign = S3.ign || 0, fk = S3.fk || 0, cry = S3.cry || 0, fro = S3.fro || 0, mir = 1;
      C.lightSet({ amb: C.blend('#8ea4c4', '#a4bfde', p2), sat: 0.95, lift: '#070d1c',
        lights: [{ col: '#cfe6ff', a: 0.2 * sj, h: 0.62, top: 1 }, { col: '#7fe9ff', a: 0.24 * p2, h: 0.4 }], rim: [{ col: '#dcefff', dx: -0.35, dy: 1, a: 0.5 * min(sj, 1.4) }, { col: '#6fe6ff', dx: 0.7, dy: -0.5, a: 0.3 * ign }],
        me: { amb: C.blend('#7d92b2', '#8eaacc', p2), sat: 0.94, lights: [{ col: '#bcd9f6', a: 0.1 + 0.1 * p2, h: 0.5, top: 1 }], rim: [{ col: '#cfe6ff', dx: -0.9, dy: 0.5, a: 0.42 }] } });
      if (C.cur.sp) { C.monRefl(As.foe[0], As.foe[1] + 1, 1.6 * As.fk, { box: 1, ft: As.ft, a: 0.34 * mir, len: 0.8, hq: 1 }); C.monShadow(As.foe[0], As.foe[1] + 1, 1.6 * As.fk, { box: 1, ft: As.ft, a: 0.26 + 0.14 * p2, skew: 0.62, len: 0.3, col: '#020510' }); } C.contact(As.foe[0], As.foe[1] + 2, 64 * As.fk, { a: 0.5, col: '#03060e', sy: 0.16 });
      if (C.cur.sps.me) C.monRefl(As.me[0], As.me[1] - 2, 1.6 * As.mk, { id: 'me', ft: As.ftm, a: 0.2 * (1 - 0.6 * p2), len: 0.42, hq: 1 }); C.contact(As.me[0], As.me[1] - 3, 62 * As.mk, { a: 0.55, col: '#03060e', sy: 0.2 });
      P.bloom = 0.3 + 0.02 * p2 + 0.12 * fk + 0.2 * cry; P.bloomT = 0.6; P.vig = 0.42 - 0.1 * p2; P.vigc = '#02050c'; P.grain = 0.03; P.grade = { tint: '#eef6ff', sat: 1.06, con: 1.05, lift: '#03060d', exp: 1 };
      const tre = S3.tre || 0; if (tre > 0) P.sh = (P.sh || 0) + 0.7 * tre; if (cry > 0.2) P.sh = (P.sh || 0) + 1.3 * cry; if (S3.ga >= 0.45 && gust > 0.3) P.sh = (P.sh || 0) + 1.2 * gust; },
    /* mellom de to: skodda ligger foran føttene hans, så han står i den og ikke oppå bildet */
    mid(As) { const p2 = (G3D.S('c3:' + ID + 'a') || {}).p2 || 0; C.fogBand(As.foe[1] + 6, { h: 20, n: 5, col: '#a9cbee', a: 0.13 + 0.1 * p2, spd: 6, seed: 9 }); } });
})();
