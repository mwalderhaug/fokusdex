'use strict';
/* Fokusdex – ressurspakken: baner, angrepsanimasjoner, baller, kampmusikk og lyder som spilleren selv har samlet.
   Ingenting av dette ligger i appens offentlige kode. Pakken ligger i mappa pack/ i det private synk-repoet, appen henter filene
   med synk-nøkkelen første gang de trengs og lagrer dem på enheten. Uten pakke (eller uten synk) brukes de innebygde, kodetegnede effektene.
   Animasjonene er rammedata (ark med ruter på 192 × 192 og én liste per ramme med hvor hver rute skal tegnes) og spilles av én felles avspiller. */
const PACK = (() => {
  const P = { ok: false, man: null, anims: null, err: '' }, mem = new Map(), pend = new Map(), imgs = new Map(), bufs = new Map(), CN = 'fokusdex-pack';
  const dev = () => { try { return localStorage.getItem('fokusdex.pack') || ''; } catch (_) { return ''; } };
  /* Filene lagres på enheten under en utgave. Hver mappe i pakken har sin egen (manifest.g), så en endring i én mappe ikke gjør at alt det andre
     (musikken er det store) må hentes på nytt. Mapper uten egen utgave følger pakkens versjon. */
  const gen = p => { const m = P.man, t = p.split('/')[0]; return m ? (m.g && m.g[t] != null ? m.g[t] : m.v) : 0; };
  const key = p => 'https://pack.invalid/' + gen(p) + '/' + p;
  const MIME = { png: 'image/png', mp3: 'audio/mpeg', json: 'application/json', ttf: 'font/ttf', webp: 'image/webp', js: 'text/javascript', glb: 'model/gltf-binary', wasm: 'application/wasm' };
  /* Henter én fil fra kilden: det private repoet, eller en egen adresse satt for utvikling. */
  async function raw(path) {
    const d = dev();
    if (d) { const r = await fetch(d + path, { cache: 'no-store' }); if (!r.ok) throw new Error(r.status); return r.blob(); }
    if (!GH || !GH.ok) throw new Error('nosync');
    await slot();
    try { return await ghGet(path); } finally { free(); }
  }
  /* Høyst seks nedlastinger om gangen, så GitHub ikke bremser oss når en kamp trenger mange filer på en gang. */
  let busy = 0; const wait = [];
  const slot = () => busy < 6 ? (busy++, Promise.resolve()) : new Promise(r => wait.push(r)), free = () => { const n = wait.shift(); if (n) n(); else busy--; };
  async function ghGet(path) {
    const r = await fetch(`https://api.github.com/repos/${GH.repo}/contents/pack/${path.split('/').map(encodeURIComponent).join('/')}`,
      { headers: { Authorization: 'Bearer ' + GH.t, Accept: 'application/vnd.github.raw+json', 'X-GitHub-Api-Version': '2022-11-28' }, cache: 'no-store' });
    if (!r.ok) { P.err = String(r.status); throw new Error(r.status); }
    return r.blob();
  }
  async function blob(path) {
    let c = null;
    try { c = await caches.open(CN); const hit = await c.match(key(path)); if (hit) return hit.blob(); } catch (_) {}
    /* GitHub svarer med sin egen innholdstype. Lyd og bilder må merkes riktig, ellers nekter noen nettlesere å spille dem. */
    const b = new Blob([await raw(path)], { type: MIME[path.split('.').pop()] || 'application/octet-stream' });
    try { if (c) await c.put(key(path), new Response(b, { headers: { 'Content-Type': b.type } })); } catch (_) {}
    return b;
  }
  /* Adresse til en fil i pakken, til bruk i bilder og lyd. Samme fil hentes bare én gang; '' hvis den ikke finnes. */
  P.url = path => {
    if (mem.has(path)) return Promise.resolve(mem.get(path));
    if (!pend.has(path)) pend.set(path, blob(path).then(b => { const u = URL.createObjectURL(b); mem.set(path, u); pend.delete(path); return u; }).catch(() => { pend.delete(path); return ''; }));
    return pend.get(path);
  };
  P.now = path => mem.get(path) || '';
  P.img = async path => { if (imgs.has(path)) return imgs.get(path); const u = await P.url(path); if (!u) return null; const im = new Image(); im.src = u; try { await im.decode(); } catch (_) { return null; } imgs.set(path, im); return im; };
  /* Leser innholdsfortegnelsen. Går det ikke (ingen synk, ingen pakke, ikke nett), brukes den forrige som ble lest. */
  let tried = 0;
  P.init = async force => {
    if (P.ok && !force) return true;
    if (!dev() && !(GH && GH.ok)) return false;
    if (!force && Date.now() - tried < 60000) return P.ok;
    tried = Date.now();
    let m = null;
    try { m = JSON.parse(await (await raw('manifest.json')).text()); localStorage.setItem('fokusdex.packman', JSON.stringify(m)); }
    catch (_) { try { m = JSON.parse(localStorage.getItem('fokusdex.packman')); } catch (_) {} }
    if (!m || !m.v) return false;
    P.man = m; P.ok = true; P.err = '';
    /* 3D-cutscenene (raid3d.js): three.js og modellene ligger bare i pakken (manifest['3d'].f). Uten dem har G3D ingen kilde, og sprite-filmene spilles. */
    if (typeof G3D !== 'undefined') { const d3 = m['3d'] && m['3d'].f; G3D.src = d3 ? n => d3.indexOf(n) >= 0 ? P.url('3d/' + n) : Promise.resolve('') : null; }
    setTimeout(warmUp, 600); setTimeout(sweep, 9000);
    return true;
  };
  /* Når pakken er oppdatert, slettes det som ble lagret fra eldre utgaver, og låter som er tatt ut av pakken, så de ikke blir liggende og ta plass. */
  async function sweep() {
    try {
      const c = await caches.open(CN), mus = new Set((P.man.music || []).map(x => x.f));
      for (const r of await c.keys()) { const u = decodeURI(r.url), m = /^https:\/\/pack\.invalid\/[^/]+\/(.+)$/.exec(u), path = m ? m[1] : ''; if (!path || u !== key(path) || (path.indexOf('music/') === 0 && !mus.has(path))) await c.delete(r); }
    } catch (_) {}
  }
  /* Rett etter at pakken er funnet, hentes det første kampen trenger i bakgrunnen: HP-boksene, introbildene, ballene, animasjonsdataene og trenerlåtene. */
  function warmUp() {
    const m = P.man, list = [m.hud && m.hud.f, m.vs && m.vs.f, 'ui/ball_pokeball.png', 'ui/ball_pokeball_open.png'].filter(Boolean);
    list.forEach(f => P.url(f)); loadHud(); loadMenu(); loadFont(); loadAnims(); loadEbx();
    /* r1-funn (pakke 4; lyd11: i begge miksene): systemlydene dekodes med en gang (decAB: uten den ekte lydkonteksten før et trykk), så det første trykket i økta har lyd.
       Før kom de først med trykket, og til da var trykket stille og de andre spilte reservetonen («Got it» i What's new). Treffet effektskyveren prøves med, varmes også. */
    loadSys(true); P.warm('Hit Normal Damage');
    (m.music || []).filter(x => x.c === 'trainer').forEach(x => P.url(x.f));
    /* Bildet og låta til den som venter i ligaen hentes også, og forsiden tegnes på nytt når bildet er klart (bare hvis den står framme). */
    try { if (S.party.length) { const t = nextTrainer(), tr = trainerInfo(t), f = P.trackFor({ tr, lap: t.lap, rd: Math.floor(t.n / 2), mode: 'league' }), pt = m.trainers && m.trainers[tr.img.split('|')[0]]; if (f) P.url(f); if (pt && !mem.get(pt)) P.url(pt).then(u => { if (u && !S.timer && ($('#ov') || {}).hidden && U.tab === 'fokus' && ($('#sheet') || {}).hidden !== false && !(typeof TWN !== 'undefined' && TWN.room)) render(); }); } } catch (_) {}   /* ikke under et rom i byen (v2-layout): bildet kommer med neste tegning (townBack) */
  }
  /* DS-skriften til tekstboksen og menyene i kampen. Når den er lastet, slås den på for kampskjermen (klassen dsf på siden). */
  let fontJob = null;
  const loadFont = () => fontJob || (!P.man.font || typeof FontFace === 'undefined' ? Promise.resolve() : (fontJob = P.url(P.man.font).then(u => { if (!u) throw new Error('font'); return new FontFace('FdxDS', `url(${u})`).load(); })
    .then(f => { document.fonts.add(f); document.documentElement.classList.add('dsf'); }).catch(() => { fontJob = null; })));
  let animJob = null;
  const loadAnims = () => P.anims || !P.man.anims ? Promise.resolve() : animJob || (animJob = blob(P.man.anims).then(b => b.text()).then(t => { P.anims = JSON.parse(t); }).catch(() => { animJob = null; }));
  /* Angrepsanimasjonene fra Elite Battle DX: programmene (som data, se ebx.js) og bildene de bruker. Bildene ligger etter hverandre i samlefiler,
     og innholdslisten sier hvor hvert av dem ligger. */
  let ebxJob = null; const ebxBin = new Map();
  const loadEbx = () => !P.man.ebx || typeof EBX === 'undefined' || EBX.ok ? Promise.resolve() : ebxJob || (ebxJob = blob(P.man.ebx).then(b => b.text()).then(t => {
    const d = JSON.parse(t); if (!d || !d.anims || !d.img) throw new Error('ebx'); P.ebx = d; EBX.load(d); (d.files || []).forEach(f => { if (!ebxBin.has(f)) ebxBin.set(f, blob(f)); });
  }).catch(() => { ebxJob = null; }));
  if (typeof EBXP !== 'undefined') EBXP.source = async name => {
    const e = P.ebx && P.ebx.img[name], f = e && P.ebx.files[e[2]]; if (!f) return null;
    if (!ebxBin.has(f)) ebxBin.set(f, blob(f));
    let b; try { b = await ebxBin.get(f); } catch (_) { ebxBin.delete(f); return null; }
    const u = URL.createObjectURL(b.slice(e[3], e[3] + e[4], e[5] ? 'image/webp' : 'image/png')), im = new Image();
    im.src = u; try { await im.decode(); } catch (_) { URL.revokeObjectURL(u); return null; }
    URL.revokeObjectURL(u); return im;
  };
  /* Bildene til raid-filmene (raid.js): en innholdsliste og én samlefil der bildene ligger etter hverandre. */
  if (typeof CINE !== 'undefined') CINE.source = async () => { if (!(await P.init()) || !P.man.raid) return null; const [j, b] = await Promise.all([blob(P.man.raid.idx), blob(P.man.raid.bin)]); return { idx: JSON.parse(await j.text()).img, blob: b }; };
  /* Hvilken EBDX-animasjon et angrep har. Angrep uten sin egen låner en som likner (listen ligger i pakken). '' hvis ingen. */
  P.ebxFor = m => { if (!P.ebx || S.dx === 0 || typeof EBX === 'undefined' || !EBX.ok) return ''; const n = animId(m), k = P.ebx.map[n] || 'MOVE:' + n; return EBX.has(k) ? k : ''; };
  P.ebxCommon = k => { const key = 'COMMON:' + String(k).toUpperCase(); return P.ebx && S.dx !== 0 && typeof EBX !== 'undefined' && EBX.has(key) ? key : ''; };
  /* Egne trenerbilder i pakken (manifest.trainers: navn → fil). Gir adressen hvis bildet er hentet, ellers '' mens det hentes til neste gang. */
  P.portrait = name => { const f = P.ok && P.man.trainers && P.man.trainers[name]; if (!f) return ''; const u = mem.get(f); if (!u) P.url(f); return u || ''; };
  /* Henter flere trenerbilder på en gang (til figurvelgeren). Gir antallet som ble hentet nå. */
  P.portraits = async names => { if (!P.ok || !P.man.trainers) return 0; const l = names.map(n => P.man.trainers[n]).filter(f => f && !mem.get(f)); await Promise.all(l.map(P.url)); return l.filter(f => mem.get(f)).length; };
  P.title = () => { const x = P.ok && cur && (P.man.music || []).find(m => m.f === cur); return x ? x.t : ''; };
  const animId = m => m[0].toUpperCase().replace(/[^A-Z0-9]/g, '');
  P.animFor = m => P.anims && P.anims.a['Move:' + animId(m)] ? 'Move:' + animId(m) : '';
  P.common = k => P.anims && P.anims.a['Common:' + k] ? 'Common:' + k : '';
  const sheetOf = n => { const a = P.anims && P.anims.a[n]; return a && a.g && P.anims.sheets[a.g] ? 'anim/' + P.anims.sheets[a.g] + '.png' : ''; };
  /* Hvilken bane en trener møter deg på: etter klassen for bosser, etter trenertypen ellers. Noen har sin egen sal. */
  const SCENE = { field: ['grass', 'tall_grass', 'puddle_1'], forest: ['pinwheel_road', 'tall_grass'], cave: ['cave', 'mountain'], beach: ['shallow_water', 'water'], dojo: ['building'], lab: ['building'], night: ['mountain', 'snowy_tall_grass'], factory: ['pwt'],
    gym: ['black_tower_1_2', 'building', 'black_tower_3_5'], evilteam: ['building', 'cave'], eviladmin: ['black_tower_3_5', 'cave'], e4: ['caitlin', 'grimsley'], rival: ['pwt', 'black_tower_3_5'],
    evilboss: ['kyurem_cave', 'black_tower_10'], champ: ['black_tower_10', 'black_tower_1_2'], supreme: ['kyurem_cave', 'black_tower_10'], brain: ['pwt', 'black_tower_1_2'] };
  P.sceneFor = B => {
    if (!P.ok || B.tr.nf) return '';   /* nf3: Nightfall har sine egne baner (a-nf1 … a-nf4 i style.css) */
    const tr = B.tr, own = tr.boss && (P.man.scenes[tr.sc] || P.man.scenes[tr.n.toLowerCase()]); if (own) return own;
    const l = SCENE[tr.boss ? tr.kind : tr.fr ? 'factory' : tr.arena] || SCENE.field, s = l[(tr.v + tr.n.length) % l.length]; return P.man.scenes[s] || '';
  };
  /* Hvilken låt som hører til treneren. Låtene ligger i én mappe per klasse, og tittelen sier hvem de tilhører: hver boss har et søk (mre)
     som plukker ut sin egen låt i klassens mappe. Finnes ingen der, lånes lagets låt fra en naboklasse, og til slutt en fra klassen.
     I Battle Frontier stiger musikken gjennom runden: trenerlåter først, de store kamplåtene (Elite Four og finalelåta) før bossen. Samme trener får samme låt hver gang,
     men har de flere låter (som Ghetsis), byttes det for hver runde i ligaen. */
  const SFXCAP = -18;   /* lyd2/lyd5 (R5): med effektskyveren uten løft (MG ×1) og høyhylla ligger angrepet minst 4 dB under musikken på 100 (den gamle miksen: på musikkens nivå, MG ×2,13) */
  const FALL = { evilteam: ['eviladmin'], eviladmin: ['evilteam', 'evilboss'], evilboss: ['evilteam', 'eviladmin'], champ: ['supreme'], supreme: ['champ', 'evilboss'], rival: ['champ'] };
  P.trackFor = B => {
    if (!P.ok || !P.man.music) return '';
    /* Låtene til de legendariske brukes bare mot legendariske, uansett hvilke mapper filene ellers ligger i. */
    const tr = B.tr, n = tr.n, leg = tr.kind === 'legend', LF = new Set(P.man.music.filter(x => x.c === 'legend').map(x => x.f)), M = P.man.music.filter(x => leg || !LF.has(x.f)), by = (c, re) => M.filter(x => x.c === c && (!re || re.test(x.t)));
    /* Søketeksten kan ha flere ledd med «>>» mellom: det første som finnes i pakken, gjelder (så en egen låt kan gå foran en lånt). */
    let re = null, l = [], h = B.lap || 0;
    for (const q of String(tr.mre || '').split('>>')) { if (!q) continue; try { const r = new RegExp(q); if (!re) re = r; if (M.some(x => r.test(x.t))) { re = r; break; } } catch (_) {} }
    if (tr.kind === 'legend') { l = by('legend', re); if (!l.length) l = by('legend'); }
    /* nf3: Nightfall låner de vanlige kamplåtene, stigende gjennom natta (trener, leder, Elite Four, mester), og vokterne de store. Aldri Frontier-mappa. */
    else if (tr.nf) { const lv = (B.w || 0) + 2 * Math.max(0, (B.round || 1) - 1); l = tr.kind === 'warden' ? by((B.round || 1) >= 3 ? 'champ' : 'e4') : lv < 2 ? by('trainer') : lv < 4 ? by('gym') : lv < 6 ? by('e4') : by('champ'); h = (B.w || 0) + (B.round || 0) * 3; }
    else if (tr.kind === 'brain') { l = by('frontier', re); if (!l.length) l = by('frontier', /Frontier Brain/); }
    else if (tr.boss) { if (re) { l = by(tr.kind, re); for (const c of FALL[tr.kind] || []) if (!l.length) l = by(c, re); } if (!l.length) l = by(tr.kind); }
    /* Battle Frontier stiger gjennom runden og fra runde til runde: trinnet er hvilken trener i runden (w, 0–3) pluss to for hver runde etter den første.
       0–1: trenerlåtene og den rolige, 2–3: de store (Elite Four og Frontier-låtene uten trinn), 4–5: trinn 2 i manifestet (i: 2), 6 og over: trinn 3 (i: 3),
       den mest intense. Mangler pakken et trinn (en eldre pakke), brukes de store som før. Brain-låtene og den rolige hører ikke til de store. */
    else if (tr.fr) {
      const lv = (B.w || 0) + 2 * Math.max(0, (B.round || 1) - 1), F = by('frontier').filter(x => !/Frontier Brain|Aether/.test(x.t)), at = n => F.filter(x => (x.i || 1) === n);
      l = lv < 2 ? by('frontier', /Aether/).concat(by('trainer')) : lv < 4 ? at(1).concat(by('e4')) : lv < 6 ? at(2) : at(3);
      if (!l.length && lv >= 4) l = lv >= 6 && at(2).length ? at(2) : F.concat(by('e4'));
      h = (B.w || 0) + (B.round || 0) * 3;
    }
    /* Vanlige trenere bytter mellom trenerlåtene fra kamp til kamp. */
    if (!l.length) { l = by('trainer'); if (l.length) { if (B.pick == null) B.pick = B.mode === 'league' ? (B.rd || 0) + (B.lap || 0) : Math.floor(Math.random() * 97); return l[B.pick % l.length].f; } }
    if (!l.length) return '';
    for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0;
    return l[h % l.length].f;
  };
  /* HP-boksene (ett ark med boksene, linjene, tallene og bokstavene) og bildene til boss-introen (fargebånd, VS, lyn, stjerner). */
  P.hud = null; P.vs = null; P.menu = null;
  /* Klipper et ark opp i enkeltbilder etter rutene i manifestet. */
  const cut = (im, R) => { const o = {}, c = document.createElement('canvas'), g = c.getContext('2d'); for (const k in R) { const r = R[k]; c.width = r[2]; c.height = r[3]; g.clearRect(0, 0, r[2], r[3]); g.drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); o[k] = c.toDataURL(); } return o; };
  /* Kampmenyen og lagskjermen fra Black og White (ballen, FIGHT, BAG, RUN, POKÉMON og panelene). */
  async function loadMenu() { if (P.menu || !P.man.menu) return; const im = await P.img(P.man.menu.f); if (im && !P.menu) P.menu = cut(im, P.man.menu.r); }
  async function loadHud() { if (P.hud || !P.man.hud) return; const im = await P.img(P.man.hud.f); if (im) P.hud = { im, r: P.man.hud.r }; }
  async function loadVs() {
    if (P.vs || !P.man.vs) return; const im = await P.img(P.man.vs.f); if (!im) return;
    const o = {}, c = document.createElement('canvas'), g = c.getContext('2d');
    for (const k in P.man.vs.r) { const r = P.man.vs.r[k]; c.width = r[2]; c.height = r[3]; g.clearRect(0, 0, r[2], r[3]); g.drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); o[k] = c.toDataURL(); }
    P.vs = o;
  }
  /* Bildene til boss-introen må være klare før introen starter. Venter høyst et par sekunder. */
  P.introPrep = async B => { if (!(await P.init())) return; const T = P.man.trainers || {}, pt = B && T[B.tr.img.split('|')[0]], av = S.av && T[S.av.split('|')[0]]; await Promise.race([Promise.all([loadVs(), loadFont(), pt ? P.url(pt) : 0, av ? P.url(av) : 0]), new Promise(r => setTimeout(r, 2500))]); };
  /* Musikken dekodes og spilles gjennom samme lydutgang som effektene (WebAudio). Det er den veien som virker sikkert på iPhone, der et lydelement
     verken kan dempes eller tones inn. Går ikke dekodingen, brukes et vanlig lydelement som låses opp av trykket som starter kampen.
     Dekodede låter er store, så høyst to ligger i minnet om gangen. */
  const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
  let au = null, cur = '', node = null, mode = '', job = 0, sting = null;
  const dec = new Map(), decJob = new Map();
  /* r1-funn (pakke 4): en låt (eller seng) som er tonet ut, slippes fra minnet når uttoningen er over (en dekodet låt er 60–70 MB; før ble de to siste liggende,
     også etter at musikken var stoppet). Den som spiller, og den som gjøres klar (cue), blir liggende. Trengs den igjen, dekodes den på nytt fra lageret. */
  const decDrop = (l, sec) => setTimeout(() => { for (const p of l) if (p && p !== cur && !decJob.has(p)) dec.delete(p); }, (Math.max(0, sec || 0) + 0.3) * 1000);
  const mvol = () => Math.min(1, Math.pow(sld('mvol') / 100, 1.3));   /* lyd11: sld (game.js) */
  const mcap = x => MIXOLD ? Math.min(1, x) : x;   /* lyd2 (R1): låtas g brukes helt ut (før tok min(1, …) opptil 1,2 dB av 38 låter på 100); g2 holder sann topp under −1,5 dBTP */
  /* Hver låt kan ha en liten justering i manifestet (g, i dB): alle låtene er jevnet til samme lydstyrke, og g retter opp for at bassrike låter
     ellers høres svakere ut på små høyttalere. k = tonearten ([tonika 0–11 fra C, 0 moll / 1 dur / 2 uviss]), til den innebygde introen. */
  const ent = path => (P.ok && P.man.music && P.man.music.find(x => x.f === path)) || null;
  const tgain = path => { const e = ent(path), g = e ? (!MIXOLD && e.g2 != null ? e.g2 : e.g) : 0; return g ? Math.pow(10, g / 20) : 1; };
  /* lyd2 (R10): tåler låta som spiller, et løft på db uten at sann topp går over −1,5 dBTP? (tp i manifestet; uten tp: nei) */
  P.liftOk = db => { const e = ent(cur); if (!e || e.tp == null) return false; const g = (!MIXOLD && e.g2 != null ? e.g2 : e.g) || 0; return e.tp + g + db <= -1.5; };
  P.keyOf = path => { const e = path && ent(path); return e && e.k ? e.k : null; };
  /* Lydelementet låses opp av et trykk ved å spille et tomt klipp én gang. Klippet må ikke gå i sløyfe: en sløyfe uten lyd i seg spinner
     i enkelte nettlesere og eter minne. Sløyfa slås først på når en ekte låt spilles gjennom elementet. */
  P.unlock = () => { try { ac(); if (!sysAll && P.ok) loadSys(true);   /* lyd1 (lyd11: i begge miksene): alle trykkene dekodes med en gang */ if (!au) { au = new Audio(); au.preload = 'auto'; } if (mode !== 'el') { au.loop = false; au.src = SILENT; au.play().catch(() => {}); } } catch (_) {} };
  function decode(path) {
    if (dec.has(path)) return Promise.resolve(dec.get(path));
    if (decJob.has(path)) return decJob.get(path);
    const j = (async () => {
      const u = await P.url(path), a = ac(); if (!u || !a) return null;
      const ab = await (await fetch(u)).arrayBuffer();
      const d = await new Promise((res, rej) => { try { const q = a.decodeAudioData(ab, res, rej); if (q && q.catch) q.catch(rej); } catch (e) { rej(e); } });
      dec.set(path, d);
      for (const k of [...dec.keys()]) { if (dec.size <= 2) break; if (k !== path && k !== cur) dec.delete(k); }
      return d;
    })().catch(() => null).then(d => { decJob.delete(path); return d; });
    decJob.set(path, j); return j;
  }
  /* Gjør en låt klar på forhånd, så den starter med en gang når kampen begynner. */
  P.cue = path => { if (path && S.sound && S.music !== 0) decode(path); };
  /* Sløyfa. Låtene er klipp av spillmusikk: en intro, og så en runde som gjentas. Manifestet kan si hvor runden begynner og slutter
     (l: [start, slutt] i sekunder, x: sekunder overgang), funnet ved å lete etter stedet der lyden gjentar seg selv. Da hopper spilleren
     tilbake dit uten at det høres, og introen spilles bare første gang. Uten slike punkter spilles hele låta om igjen, men slutten glir
     over i begynnelsen i stedet for å stoppe brått. Overgangen skrives inn i den dekodede lyden én gang: de siste sekundene før
     sløyfeslutten tones over i de siste sekundene før sløyfestarten, så det som kommer etter hoppet, følger rett på. */
  function loopPrep(path, d) {
    if (d._lp) return d._lp;
    const e = ent(path), sr = d.sampleRate, n = d.length; let S0, E, N, pow = false;
    if (e && e.l && e.l[1] - e.l[0] > 8 && e.l[0] >= 0.3 && Math.round(e.l[1] * sr) <= n) { S0 = Math.round(e.l[0] * sr); E = Math.round(e.l[1] * sr); N = Math.round((e.x || 0.05) * sr); }
    else {
      const ch = d.getChannelData(0); let last = n - 1, first = 0;
      while (last > sr && Math.abs(ch[last]) < 0.004) last--;
      while (first < n - sr && Math.abs(ch[first]) < 0.004) first++;
      if ((last - first) / sr < 12) return (d._lp = { ls: 0, le: d.duration });
      N = Math.round(Math.min(3, (last - first) / sr / 8) * sr); E = last; S0 = first + N; pow = true;
    }
    N = Math.max(0, Math.min(N, S0, E - S0 - 1));
    for (let c = 0; c < d.numberOfChannels; c++) {
      const ch = d.getChannelData(c);
      for (let i = 0; i < N; i++) { const w = (i + 1) / (N + 1), a = E - N + i, b = S0 - N + i; ch[a] = pow ? ch[a] * Math.cos(w * Math.PI / 2) + ch[b] * Math.sin(w * Math.PI / 2) : ch[a] * (1 - w) + ch[b] * w; }
    }
    return (d._lp = { ls: S0 / sr, le: E / sr });
  }
  /* Til testene: sløyfepunktene som brukes, og den dekodede lyden. */
  P.loopOf = path => { const d = dec.get(path); return d && d._lp ? d._lp : null; };
  P.bufOf = path => dec.get(path) || null;
  /* Krysstoning med lik styrke (sin/cos over k = 0…1) på en egen GainNode, så volumet og uttoningen (g) ikke kolliderer med kurven. */
  const xcv = up => { const n = 64, c = new Float32Array(n); for (let i = 0; i < n; i++) { const k = i / (n - 1); c[i] = up ? Math.sin(k * Math.PI / 2) : Math.cos(k * Math.PI / 2); } return c; };
  function startBuf(d, o) {
    try {
      const a = ac(); if (!a) return false;
      const s = a.createBufferSource(), g2 = a.createGain(), lk = (!MIXOLD || o.bf) && o.lvl ? Math.pow(10, o.lvl / 20) : 1, v = mcap(mvol() * (o.tg || 1)) * lk, t = a.currentTime;   /* lvl (lyd2, R4): dB under kampen (ekspedisjonen: −3); bf (lyd11): sengen i en film, som følger BEDFILM også i den gamle miksen */
      if (o.loop !== false) { let lp = null; try { lp = loopPrep(o.path || '', d); } catch (_) {} s.buffer = d; s.loop = true; if (lp && lp.le > lp.ls) { s.loopStart = lp.ls; s.loopEnd = lp.le; } }
      else s.buffer = d;
      const lead = o.at < 0 ? -o.at : 0, at = Math.max(0, Math.min(d.duration - 0.2, o.at || 0)), sk = lead && o.skip > 0 ? Math.min(d.duration - 0.2, o.skip) : 0;
      /* xin: en kald start med skip krysstones inn (halvparten før og etter lead), mens biten foran den tones ut like lenge (PACK.seq, xout): ingen knepp i skjøten. */
      const xi = lead && sk && o.xin > 0 ? Math.min(o.xin, sk, lead) : 0;
      if (xi) { const xg = a.createGain(); s.connect(xg); xg.connect(g2); xg.gain.setValueAtTime(0, t); xg.gain.setValueCurveAtTime(xcv(1), t + lead - xi / 2, xi); } else s.connect(g2);
      g2.connect((typeof master === 'function' && master()) || a.destination);
      if (o.fade) { g2.gain.setValueAtTime(Math.max(0.0001, v * (o.from || 0)), t); g2.gain.linearRampToValueAtTime(v, t + o.fade); } else g2.gain.setValueAtTime(v, t);
      /* Negativ at = en kald start: så mange sekunder stillhet før lyden starter fra 0 (Articunos intro). Klokka går fra nå, og pos er negativ til lyden er i gang. */
      s.start(lead ? t + lead - xi / 2 : 0, lead ? sk - xi / 2 : at);   /* skip: en kald start som begynner så langt inne i lyden (Shadow Mewtwo: låta kommer inn midt i seg selv) */
      return { s, g: g2, t0: t, at: lead ? -lead : at, d, v, lk, off: sk ? lead - sk : 0, sk };
    } catch (_) { return null; }
  }
  /* En lang uttoning (etter en kamp) dukker først raskt, så seierslyden slipper til, og klinger så ut. */
  function fadeOut(h, sec, soft) {   /* soft: uten det raske dukket (en jevn rampe, v2-introen) */
    if (!h) return;
    try {
      const t = AC.currentTime, f = Math.max(0.03, sec), v = Math.max(0.0001, h.g.gain.value); h.g.gain.cancelScheduledValues(t); h.g.gain.setValueAtTime(v, t);
      if (f > 1 && !soft) h.g.gain.linearRampToValueAtTime(v * 0.42, t + 0.4);
      h.g.gain.linearRampToValueAtTime(0.0001, t + f); h.s.stop(t + f + 0.05);
    } catch (_) { try { h.s.stop(); } catch (_) {} }
  }
  /* Spiller en låt i sløyfe. o.fade = sekunder den toner inn over (så den glir inn i stedet for å smelle på), o.out = sekunder den forrige toner ut over.
     Gir true når låta spiller, og false hvis den ikke finnes eller musikken er slått av. */
  P.music = async (path, o = {}) => {
    if (path === cur) return !!path;
    job++; const was = cur; cur = path || '';
    if (node) { const sec = o.out == null ? 0.25 : o.out; fadeOut(node, sec, o.soft); node = null; decDrop([was], sec); }
    if (au && mode === 'el') { try { au.pause(); } catch (_) {} }
    mode = '';
    if (!path || !S.sound || S.music === 0) return false;
    const my = job, d = await decode(path);
    if (my !== job) return cur === path;
    const h = d && startBuf(d, Object.assign({ tg: tgain(path), path }, o));
    if (h) { node = h; mode = 'wa'; return true; }
    const u = await P.url(path);
    if (my !== job || !u) return false;
    try { P.unlock(); au.loop = true; au.src = u; au.currentTime = 0; au.volume = Math.min(1, mvol() * tgain(path)); mode = 'el'; await au.play(); return my === job; } catch (_) { if (my === job) mode = ''; return false; }
  };
  /* Egen intro til en boss (mappa «Intro» blant sangene): spilles mens bossen viser seg, og tones ut når kamplåta glir inn.
     En introlåt hører til én bestemt boss og brukes bare hos den: navnet på bossen må stå som eget ord i tittelen («Champion Cynthia Encounter»
     spilles hos Cynthia og ingen andre). Alle andre får den innebygde introen. */
  P.introFor = B => {
    if (!P.ok || !P.man.music) return '';
    const n = B.tr.n.replace(/[^A-Za-z ]/g, '').trim(); if (n.length < 2 || B.tr.wild) return '';
    const re = new RegExp('(^|[^A-Za-z])' + n + '([^A-Za-z]|$)', 'i'), hit = P.man.music.find(x => x.c === 'intro' && re.test(x.t));
    return hit ? hit.f : '';
  };
  /* at (valgfritt): hvor i lyden den starter (sekunder, eller en funksjon som spørres idet lyden er klar: lydsengen til en cutscene følger låtas klokke). */
  const NOM = new Set();   /* lyden på mobil: senger uten <navn>_m.mp3 (de spørres etter én gang per økt) */
  /* lyd4 (R12): sengen ligger BEDDB dB lavere i den nye miksen (før 3–5,5 LU under låta; nå minst 8). */
  P.BEDDB = MIXOLD ? 0 : -5;
  /* sa29: sengens nivå over tid i en film (BEDFILM i ui.js): et tall, [dB før, sekund, dB etter], eller punktene [[sekund, dB], …]. bedPt gir punktene, bedDb nivået på et sekund i sengen. */
  P.bedPt = lv => !Array.isArray(lv) ? [[0, lv || 0]] : Array.isArray(lv[0]) ? lv : lv.length === 3 ? [[0, lv[0]], [lv[1], lv[2]]] : [[0, lv[0] || 0]];
  P.bedDb = (pt, t) => { let d = pt[0][1]; for (let i = 1; i < pt.length; i++) if (t >= pt[i][0]) d += (pt[i][1] - d) * Math.min(1, t - pt[i][0]); return d; };
  P.bedAuto = (g, v, pt, t0, a0) => { const L0 = P.bedDb(pt, a0), k = d => v * Math.pow(10, (d - L0) / 20); for (let i = 1; i < pt.length; i++) { const w = pt[i][0]; if (w + 1 <= a0) continue; const s = Math.max(a0, w); g.setValueAtTime(k(P.bedDb(pt, s)), t0 + s - a0); g.linearRampToValueAtTime(k(pt[i][1]), t0 + w + 1 - a0); } };
  P.sting = async (path, loop, at, lv) => {   /* lv (lyd6): dB i tillegg til BEDDB for denne filmen (BEDFILM i ui.js) */ const my = job, pm0 = /^sfx\/natur\/[^/]+\.mp3$/.test(path || '') ? path.replace(/\.mp3$/, '_m.mp3') : '', pm = NOM.has(pm0) ? '' : pm0;   /* lyden på mobil (ui.js, fast fra v108): sengen med lavpass etter avstanden, når den finnes */
    const d = (pm && (await decode(pm) || (NOM.add(pm), null))) || await decode(path); if (!d || my !== job) return false; P.stingOut(0.05); const L = P.bedPt(lv), a0 = Math.max(0, (typeof at === 'function' ? at() : at) || 0); sting = startBuf(d, { loop: !!loop, tg: tgain(path), path, lvl: P.BEDDB + P.bedDb(L, a0), bf: 1, at: a0 }); if (sting) sting.ps = [pm, path];
    if (sting && L.length > 1) { try { P.bedAuto(sting.g.gain, sting.v, L, sting.t0, a0); } catch (_) {} }
    return !!sting; };
  P.stinging = () => !!sting;
  /* FLERE LÅTER I ÉN FILM (Arceus, 3.1): låter fra «special» lagt på filmens klokke foran kamplåta. list = [{ f: sti, at: sekunder ut i filmen, out: [fra, til] uttoning }],
     og kamplåta (path) kommer inn o.at sekunder ut (negativ at: en kald start). Alt står på samme lydklokke (kamplåtas t0), så P.clock() er filmens tid hele veien, og
     kamplåta er «låta som spiller» (sløyfa, P.pos og P.seek som ellers) når filmen er over. Mangler en av de andre, er det stille der den skulle vært. */
  let seqH = [];
  P.seqStop = sec => { for (const h of seqH) fadeOut(h, sec == null ? 0.3 : sec); seqH = []; };
  P.seq = async (path, list, o = {}) => {
    const ds = await Promise.all(list.map(q => q.f ? decode(q.f) : null)), ok = await P.music(path, o); P.seqStop(0.05); if (!ok || mode !== 'wa' || !node) return ok;
    try { const a = AC, t0 = node.t0, out = (typeof master === 'function' && master()) || a.destination;
      list.forEach((q, i) => { const d = ds[i]; if (!d) return; const s = a.createBufferSource(), g = a.createGain(), v = mcap(mvol() * tgain(q.f));
        /* xin/xout (Shadow Mewtwo): biten krysstones inn og ut med lik styrke over så mange sekunder, midt på skjøten (halvparten før og etter at og end). */
        const xi = q.xin > 0 ? Math.min(q.xin, q.o || 0) : 0, xo = q.end && q.xout > 0 ? q.xout : 0, w = t0 + q.at - xi / 2; s.buffer = d;
        if (xi || xo) { const xg = a.createGain(); s.connect(xg); xg.connect(g); xg.gain.setValueAtTime(xi ? 0 : 1, a.currentTime); if (xi) xg.gain.setValueCurveAtTime(xcv(1), Math.max(a.currentTime + 0.005, w), xi); if (xo) xg.gain.setValueCurveAtTime(xcv(0), t0 + q.end - xo / 2, xo); } else s.connect(g);
        g.connect(out); g.gain.setValueAtTime(v, a.currentTime);
        /* hullet i miksen (q.duck, Giratina 4.5): [[fra, til, dB, rampe]] i filmens tid: låta dukkes så mange dB (aldri helt ut) og kommer tilbake */
        if (q.duck && MIXOLD) for (const d of q.duck) {   /* lyd4 (R9): i den nye miksen dukkes låta aldri; det som kolliderer, trimmes i filmen */ const k = Math.pow(10, -Math.min(14, d[2] == null ? 10 : d[2]) / 20), r = d[3] || 0.08, w0 = t0 + d[0], w1 = t0 + d[1]; if (w1 - r <= a.currentTime) continue; g.gain.setValueAtTime(v, Math.max(a.currentTime, w0)); g.gain.linearRampToValueAtTime(v * k, Math.max(a.currentTime + 0.005, w0 + r)); g.gain.setValueAtTime(v * k, w1 - r); g.gain.linearRampToValueAtTime(v, w1); }
        if (q.out) { g.gain.setValueAtTime(v, t0 + q.out[0]); g.gain.linearRampToValueAtTime(0.0001, t0 + q.out[1]); }
        if (q.end && !xo) { g.gain.setValueAtTime(v, t0 + q.end - 0.008); g.gain.linearRampToValueAtTime(0.0001, t0 + q.end); }   /* o: hvor i lyden biten starter, end: når den slutter (filmens tid) */
        s.start(Math.max(w, 0), Math.max(0, (q.o || 0) - xi / 2) + Math.max(0, a.currentTime - w)); if (q.out) s.stop(t0 + q.out[1] + 0.05); else if (q.end) s.stop(t0 + q.end + xo / 2 + 0.01); seqH.push({ s, g }); }); } catch (_) {}
    return ok; };
  P.stingOut = sec => { if (sting) { const f = sec == null ? 1.2 : sec; fadeOut(sting, f); decDrop(sting.ps || [], f); sting = null; } };
  /* EN SLØYFE VED SIDEN AV SENGEN (Arceus, 3.1: Hold, mens fingeren holdes mot lyset): spilles på musikkens nivå, som sengen, til den stoppes. P.loopWarm henter den på
     forhånd; P.loop gir { stop(sek) }, eller null når lyden ikke er klar ennå (den hentes da, så neste forsøk går). */
  const loopB = new Map();
  P.loopWarm = path => { if (!path || loopB.has(path)) return; loopB.set(path, null); decode(path).then(d => { if (d) loopB.set(path, d); else loopB.delete(path); }, () => loopB.delete(path)); };
  P.loop = (path, vol, fade) => { const d = loopB.get(path); if (!d) { P.loopWarm(path); return null; }
    try { const a = ac(); if (!a) return null; const s = a.createBufferSource(), g = a.createGain(), v = mcap(mvol() * (vol == null ? 1 : vol)), t = a.currentTime;
      s.buffer = d; s.loop = true; s.connect(g); g.connect((typeof master === 'function' && master()) || a.destination); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (fade == null ? 0.25 : fade)); s.start(t);
      return { stop: sec => { try { const n = a.currentTime, e = sec == null ? 0.5 : sec; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), n); g.gain.linearRampToValueAtTime(0.0001, n + e); s.stop(n + e + 0.05); } catch (_) {} } };
    } catch (_) { return null; } };
  P.playing = () => !!cur;
  /* Hvilken låt som spiller nå (stien), eller ''. */
  P.track = () => cur;
  /* Låtene i «special» velges aldri av trackFor: de hentes ved navn (Dark Mewtwo sine to). lenOf = lengden i sekunder når manifestet oppgir den (d). */
  P.special = re => { const e = P.ok && P.man.music && P.man.music.find(x => x.c === 'special' && re.test(x.t)); return e ? e.f : ''; };
  P.lenOf = path => { const e = path && ent(path); return e && e.d ? e.d : 0; };
  /* Musikkskyveren flyttes mens en låt spiller. */
  P.vol = () => { try { if (node && mode === 'wa') { node.v = mcap(mvol() * tgain(cur)) * (node.lk || 1); node.g.gain.setTargetAtTime(node.v, AC.currentTime, 0.05); } else if (au && mode === 'el') au.volume = Math.min(1, mvol() * tgain(cur)); } catch (_) {} };
  /* Sekunder siden låta som spiller nå ble startet (til å holde raid-filmene i takt med den), justert for forsinkelsen ut til høyttaleren. −1 hvis ingen låt spiller. */
  P.off = () => (node && node.off) || 0;   /* hvor mye klokka ligger foran låtas egen tid (en kald start med skip) */
  P.clock = () => { try { return node && mode === 'wa' && AC.state === 'running' ? AC.currentTime - node.t0 - (AC.outputLatency || AC.baseLatency || 0) : -1; } catch (_) { return -1; } };
  /* LÅTA STYRER (Kyogre, Jazz 19.11). pos = hvor i låta vi er (sekunder i fila), med sløyfa regnet inn. Uten raw er forsinkelsen ut til høyttaleren trukket fra
     (det man hører nå: til bildene); med raw er det lydklokka (til å planlegge hopp). −1 hvis ingen låt spiller gjennom WebAudio. */
  P.pos = raw => { try { if (!node || mode !== 'wa' || AC.state !== 'running' || node.at == null) return -1; const s = node.s, d = node.d; let p = node.at + AC.currentTime - node.t0 - (raw ? 0 : (AC.outputLatency || AC.baseLatency || 0)); if (node.sk && p >= 0) p += node.sk;   /* en kald start med skip: lyden startet så langt inne */
    if (s.loop && d) { const le = s.loopEnd > s.loopStart ? s.loopEnd : d.duration, ls = s.loopEnd > s.loopStart ? s.loopStart : 0; if (le - ls > 0.5) while (p >= le) p -= le - ls; } return p; } catch (_) { return -1; } };
  /* Hopper i låta som spiller: en ny kilde fra samme lyd starter på sec, og den gamle tones ut over x sekunder mens den nye tones inn (samme sløyfe og styrke).
     o.when = lydklokka hoppet skal skje på (et slag), ellers nå. Gir false når ingen låt spiller gjennom WebAudio. */
  P.seek = (sec, o) => {
    o = o || {}; if (!node || mode !== 'wa' || !node.d) return false;
    try {
      const a = AC, d = node.d, x = Math.max(0.01, o.x == null ? 0.06 : o.x), w = Math.max(a.currentTime + 0.005, o.when || 0), v = node.v || mcap(mvol() * tgain(cur)), s = a.createBufferSource(), g2 = a.createGain(), old = node;
      s.buffer = d; s.loop = old.s.loop; s.loopStart = old.s.loopStart; s.loopEnd = old.s.loopEnd;
      s.connect(g2); g2.connect((typeof master === 'function' && master()) || a.destination);
      const at = Math.max(0, Math.min(d.duration - 0.2, sec)); g2.gain.setValueAtTime(0.0001, a.currentTime); g2.gain.setValueAtTime(0.0001, w); g2.gain.linearRampToValueAtTime(v, w + x); s.start(w, at);
      try { const ov = old.g.gain; ov.cancelScheduledValues(w); ov.setValueAtTime(v, w); ov.linearRampToValueAtTime(0.0001, w + x); old.s.stop(w + x + 0.05); } catch (_) { try { old.s.stop(); } catch (_) {} }
      node = { s, g: g2, t0: w, at, d, v, lk: old.lk }; return true;
    } catch (_) { return false; }
  };
  /* Sekunder langs avspillingen fra «from» til x (begge er sekunder i fila), med sløyfa regnet inn: ligger x før from, og from inne i sløyfa, har låta gått rundt
     i mellomtiden (Groudon: filmen starter på tl.pre like før sløyfa hopper, og fortsetter etter hoppet). Ellers x − from (Kyogre: pre ligger før sløyfa). */
  P.rel = (from, x) => { let ls = 0, le = 0; try { const s = node && node.s, d = node && node.d; if (s && s.loop && d) { le = s.loopEnd > s.loopStart ? s.loopEnd : d.duration; ls = s.loopEnd > s.loopStart ? s.loopStart : 0; } } catch (_) {}
    return x < from && le - ls > 0.5 && from >= ls && from < le && x >= ls ? x - ls + le - from : x - from; };
  /* Kartet over låta i manifestet (tl: tidene en cutscene og arenaen følger), eller null. */
  P.tlOf = path => { const e = path && ent(path); return e && e.tl ? e.tl : null; };
  /* Korte lyder (angrep, treff, status) dekodes og spilles gjennom appens vanlige lydutgang, så volumknappen gjelder. Gir false hvis lyden ikke er klar. */
  /* Den siste lyden som ble startet, så angrepslyden kan klippes når animasjonen er over (sfxTrim). */
  let last = null;
  const sfxCut = (h, sec, f) => { try { const t = h.t0 + Math.max(f ? 0.03 : 0.15, sec), q = f || 0.16; h.g.gain.cancelScheduledValues(t); h.g.gain.setValueAtTime(h.v, t); h.g.gain.linearRampToValueAtTime(0.0001, t + q); h.s.stop(t + q + 0.04); } catch (_) {} };   /* f: egen uttoning (korte smell) */
  P.sfxTrim = sec => { const h = last; if (!h || !S.bfast || (typeof raidPace === 'function' && raidPace()) || typeof AC === 'undefined' || !AC || AC.currentTime - h.t0 > 0.12 || h.len <= sec + 0.2) return; sfxCut(h, sec); };
  /* ANGREPSLYDEN FØLGER ANIMASJONEN (i begge hastigheter). Klippene i pakken er 2–4,7 s lange, og animasjonene 1–2 s: før spilte hvert klipp ut, så
     lyden fra forrige angrep (og det før) lå under det neste og under musikken, som en maskin som går. Nå er det én angrepslyd om gangen: en ny demper
     den forrige (mvSfx), og når animasjonen er over, tones lyden ut (mvEnd). Treff, status og andre korte lyder går som før. */
  let mvH = null;
  const sfxFade = (h, sec) => { try { const t = AC.currentTime; if (!h || h.end || t >= h.t0 + h.len) return; h.end = 1; const v = Math.max(0.0001, h.g.gain.value); h.g.gain.cancelScheduledValues(t); h.g.gain.setValueAtTime(v, t); h.g.gain.linearRampToValueAtTime(0.0001, t + sec); h.s.stop(t + sec + 0.05); } catch (_) {} };
  /* lyd3 (R7): angrepslyden går 6 dB ned over 0,15 s når treffet kommer (dg, egen node, så uttoningene ikke kolliderer). */
  P.mvDip = () => { const h = mvH; if (MIXOLD || !h || !h.dg || h.end) return; try { const t = AC.currentTime; if (t >= h.t0 + h.len) return; const p = h.dg.gain, v = p.value; p.cancelScheduledValues(t); p.setValueAtTime(v, t); p.linearRampToValueAtTime(v * 0.5, t + 0.15); } catch (_) {} };
  P.mvSfx = (name, vol) => { const prev = mvH; if (!P.sfx(name, vol, { mv: 1 })) return null; if (prev && prev !== last) sfxFade(prev, 0.09); mvH = last; return mvH; };
  P.mvEnd = (h, sec) => { if (h) sfxFade(h, sec == null ? 0.35 : sec); };
  P.sfxPath = name => (P.ok && P.man.sfx && P.man.sfx[name]) || '';
  /* r1-funn (pakke 4): de korte lydene dekodes uten å lage den ekte lydkonteksten før et trykk: før den finnes, i en OfflineAudioContext (en AudioBuffer hører ikke
     til konteksten som laget den, så den spilles i den ekte etterpå). Etterpå i den ekte, så rammen er den samme. */
  let OFF = null;
  const decCtx = () => { if (typeof AC !== 'undefined' && AC) return AC; try { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (O) return OFF || (OFF = new O(1, 1, 48000)); } catch (_) {} return ac(); };
  const decAB = ab => new Promise((res, rej) => { const c = decCtx(); if (!c) return rej(new Error('ctx')); try { const q = c.decodeAudioData(ab, res, rej); if (q && q.catch) q.catch(rej); } catch (e) { rej(e); } });
  /* MINNET (r1-funn, pakke 4): før ble hver angrepslyd liggende dekodet resten av økta (0,4–1,8 MB hver, de holdt aldri opp å vokse). Nå holdes høyst SFXMAX av dem,
     og de minst brukte slippes først (hver bruk og hver oppvarming flytter lyden fremst). Systemlydene og de vanlige treffene i kampen (SFXKEEP) står alltid. */
  const SFXMAX = 60, SFXKEEP = ['Hit Super Effective', 'Hit Normal Damage', 'Hit Weak Not Very Effective', 'Stat Rise Up', 'Stat Fall', 'In-Battle Faint No Health', 'In-Battle Heal HP Restore', 'In-Battle Recall Switch Pokeball', 'Status Burned', 'Status Poisoned', 'Status Paralyzed', 'Status Frozen'];
  const touch = f => { const d = bufs.get(f); if (d) { bufs.delete(f); bufs.set(f, d); } };
  const trim = () => { const k = new Set(Object.values((P.man && P.man.sys) || {}).concat(SFXKEEP.map(P.sfxPath))); let n = 0; for (const [f, d] of bufs) if (d && !k.has(f)) n++; for (const [f, d] of bufs) { if (n <= SFXMAX) break; if (d && !k.has(f)) { bufs.delete(f); n--; } } };
  const warmF = f => { if (!f || !S.sound) return; if (bufs.has(f)) return touch(f); bufs.set(f, null); P.url(f).then(u => u && fetch(u)).then(r => r && r.arrayBuffer()).then(b => b && decAB(b)).then(d => { if (d) { bufs.set(f, d); trim(); } else bufs.delete(f); }).catch(() => bufs.delete(f)); };
  P.warm = name => warmF(P.sfxPath(name));
  /* Til testene: hvor mange lyder som holdes dekodet, og hvor mange MB (systemlydene, angrepslydene, låtene). */
  P.mem = () => { const mb = d => d ? d.length * d.numberOfChannels * 4 / 1048576 : 0, k = new Set(Object.values((P.man && P.man.sys) || {})); let sy = 0, sf = 0, m = 0, n = 0; for (const [f, d] of bufs) { if (!d) continue; if (k.has(f)) sy += mb(d); else { sf += mb(d); n++; } } for (const d of dec.values()) m += mb(d); return { sfx: n, sys: +sy.toFixed(1), sfxMb: +sf.toFixed(1), music: dec.size, musicMb: +m.toFixed(1) }; };
  /* Hvor lyden faktisk begynner: lydene fra spillene har gjerne en tiendedels sekund stillhet først. Første sted den når 2 % av toppen. Regnes én gang per lyd. */
  const onsetOf = d => { if (d._on != null) return d._on; try { const x = d.getChannelData(0); let pk = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > pk) pk = a; } let i = 0; while (i < x.length && Math.abs(x[i]) < pk * 0.02) i++; return (d._on = Math.max(0, i / d.sampleRate - 0.004)); } catch (_) { return (d._on = 0); } };
  /* op (valgfritt, til cutscenene): at = sekunder fra nå, rate = fart (under 1 er dypere og lengre), len = sekunder før den tones ut (fade = over hvor lang tid), off = sekunder inn i lyden,
     trim = hopp over stillheten først, keep = ikke krymp den i FAST (det er ikke et angrep). */
  P.sfxReady = name => { const f = P.sfxPath(name); return !!(f && bufs.get(f)); };
  P.sfx = (name, vol, op) => {
    const f = P.sfxPath(name), d = f && bufs.get(f);
    if (!f || !S.sound) return false;
    if (!d) { P.warm(name); return false; }
    touch(f); op = op || {};
    /* Lydene i pakken er tatt opp mye sterkere enn musikken. Hver lyd får derfor et tak: det sterkeste øyeblikket skal ikke ligge over SFXCAP (LUFS),
       som er så vidt over musikknivået. Svake lyder løftes ikke, så de stille effektene forblir stille. */
    try {
      const o = out(); if (!o) return false; const s = AC.createBufferSource(), g = AC.createGain(), L = loudOf(d), v = (vol == null ? 0.8 : vol) * (L > SFXCAP ? Math.pow(10, (SFXCAP - L) / 20) : 1), t = AC.currentTime + (op.at || 0);
      /* I FAST spilles kamplydene litt raskere og får et tak på lengden, så de ikke henger igjen inn i neste trekk (sfxFast i bui.js). */
      const F = !op.keep && typeof sfxFast === 'function' ? sfxFast() : null, rate = (op.rate || 1) * (F ? F.rate : 1), off = Math.max(0, Math.min(d.duration - 0.05, (op.off || 0) + (op.trim ? onsetOf(d) : 0)));
      /* lyd3 (R5): en lang angrepslyd (over 1,2 s, strålene) er full i 0,5 s og går så ned til −6 dB ved 0,9 s; dg er også noden mvDip bruker. */
      const dg = MIXOLD ? null : AC.createGain(); if (dg && op.mv && d.duration > 1.2) { dg.gain.setValueAtTime(1, t + 0.5); dg.gain.linearRampToValueAtTime(0.5, t + 0.9); }
      s.buffer = d; g.gain.setValueAtTime(v, t); s.playbackRate.value = rate; s.connect(g); if (dg) { g.connect(dg); dg.connect(o); } else g.connect(o); s.start(t, off);
      last = { s, g, v, t0: t, len: (d.duration - off) / rate, dg };
      if (op.len && last.len > op.len + (op.fade || 0.2)) sfxCut(last, op.len, op.fade); else if (F && last.len > F.max + 0.2) sfxCut(last, F.max);
      return true;
    } catch (_) { return false; }
  };
  /* SYSTEMLYDENE (manifest.sys: lydnavn → fil): trykk, åpne og lukke, kast, og de korte fanfarene fra spillene. Appens egne lyder (sfx i ui.js) spør
     her først, så pakken bytter dem ut én for én, og det som ikke finnes i pakken, låter som før. Filene er små og hentes når pakken er funnet;
     de dekodes første gang en lyd trengs (det krever at lyden er låst opp av et trykk), og da alle på en gang. Styrken har et tak, godt under
     kamplydene: SYSCAP for de korte, SYSCAPJ for fanfarene (over SYSLONG sekunder). */
  const SYSCAP = -27, SYSCAPJ = -23, SYSLONG = 1.2;
  /* lyd1 (R13, R15, R20): i den nye miksen har de korte lydene taket på de sterkeste 100 ms (SYSCAP100; rundt −30 LUFS i appen), går gjennom trykkskyveren (tout),
     varierer litt (0 til −2 dB, ±15 cent), og et trykk som ikke er dekodet ennå, er stille i stedet for reservetonen. Fanfarene er som før. */
  const SYSCAP100 = -28.2, SYSTAP = new Set(['tap', 'tab', 'chip', 'open', 'close', 'btick', 'tick', 'open_lp']);
  let sysAll = false;
  const loadSys = decode => { const m = P.ok && P.man.sys; if (!m) return; for (const k in m) { if (decode) warmF(m[k]); else P.url(m[k]); } if (decode && S.sound) sysAll = true; };
  /* NAVNENE PAKKEN IKKE HAR (r1-funn, pakke 4, 15.12): tolv av appens lyder fantes ikke i pakken og spilte de innebygde pipene, 10–25 dB under pakkelydene rundt dem
     (kampstarten og møtet, kjøp og salg, Nightfall-ballene, shiny, vinglene, gresset som åpner seg). I den nye miksen låner de en pakkelyd som likner: [navnet i pakken, dB].
     Pakken er urørt. lyd11: lånet gjelder også den gamle miksen (der går de gjennom out() som pakkens andre korte lyder). Nivåene er målt gjennom appens lydgraf: de korte rundt −35 (som pakkens trykk), fanfarene som pakkens. */
  const SYSALIAS = { appear: ['open_lp', -1], rustle: ['open_lp', -1], found: ['open_lp', 0], coin: ['fav_lp', 0], sell: ['fav_lp', 0], wob: ['tick', 4.5],
    got: ['caught', 0], hatch: ['egg', 0], evo: ['evolved', 0], shiny: ['pk_spark', 3], fpop: ['pk_spark', 3], frise: ['pk_omen', -6] };
  const alias = name => { const m = P.ok && P.man.sys, a = m && !m[name] && SYSALIAS[name]; return a && m[a[0]] ? a : null; };
  P.sysPath = name => { const m = P.ok && P.man.sys; if (!m) return ''; const a = alias(name); return m[a ? a[0] : name] || ''; };
  /* De lånte fanfarene (over SYSLONG) legger seg aldri oppå seg selv: en ny start toner den forrige av samme fil ut på 60 ms (Open all i Nightfall: ballene etter hverandre). */
  const solo = new Map();
  P.sysNames = () => (P.ok && P.man.sys ? Object.keys(P.man.sys) : []);
  P.sys = (name, vol) => {
    const f = P.sysPath(name); if (!f || !S.sound) return false;
    if (!sysAll) loadSys(true);
    const d = bufs.get(f); if (!d) { warmF(f); return !MIXOLD && SYSTAP.has(name); }
    try {
      const a = alias(name), lng = d.duration > SYSLONG, nu = !MIXOLD && !lng, o = nu ? tout() : out(); if (!o) return false; const s = AC.createBufferSource(), g = AC.createGain(), L = nu ? loudOf(d, 2) : loudOf(d), cap = lng ? SYSCAPJ : nu ? SYSCAP100 : SYSCAP;
      s.buffer = d; g.gain.value = (vol == null ? 1 : vol) * (a && a[1] ? Math.pow(10, a[1] / 20) : 1) * (L > cap ? Math.pow(10, (cap - L) / 20) : 1) * (nu ? Math.pow(10, -Math.random() * 2 / 20) : 1); if (nu) s.playbackRate.value = Math.pow(2, (Math.random() * 2 - 1) * 15 / 1200); s.connect(g); g.connect(o); s.start();
      if (a && lng) { const p = solo.get(f), t = AC.currentTime; if (p) { try { p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(p.g.gain.value, t); p.g.gain.linearRampToValueAtTime(0.0001, t + 0.06); p.s.stop(t + 0.08); } catch (_) {} } const h = { s, g }; solo.set(f, h); s.onended = () => { if (solo.get(f) === h) solo.delete(f); }; }
      return true;
    } catch (_) { return false; }
  };
  /* Gjør klart til en kamp: bane, animasjonsdata, arkene til alle angrepene på begge lag, baller og lyder. Venter høyst noen sekunder. */
  P.prep = async B => {
    if (!(await P.init())) return;
    const jobs = [loadAnims(), loadEbx()];
    const tk = B.clip ? '' : P.trackFor(B); if (tk) P.cue(tk);
    const it = B.tr.ultra && B.mode !== 'fac' ? P.introFor(B) : ''; if (it) P.cue(it);
    if (B.tr.wild && typeof CINE !== 'undefined') CINE.prep(B.tr.dk ? 'dk' + B.tr.leg : B.tr.leg, 6000);
    if (B.tr.dk) { const v = P.special(/Villain/); if (v) P.cue(v); }
    const pt = P.man.trainers && P.man.trainers[B.tr.img.split('|')[0]]; if (pt) jobs.push(P.url(pt));
    const sc = P.sceneFor(B); if (sc) jobs.push(P.url(sc));
    jobs.push(loadHud()); jobs.push(loadMenu()); jobs.push(loadFont()); jobs.push(loadVs());
    for (const b of ['pokeball', 'greatball', 'ultraball']) { jobs.push(P.url(`ui/ball_${b}.png`)); jobs.push(P.url(`ui/ball_${b}_open.png`)); }
    SFXKEEP.forEach(P.warm);
    const all = B.me.concat(B.foe);
    all.forEach(b => b.mv.forEach(x => P.warm(MOVES[x.i][0])));
    await Promise.race([Promise.all(jobs), new Promise(r => setTimeout(r, 7000))]);
    /* EBDX-animasjonene går foran arkene der de finnes. Bildene til alle angrepene i kampen hentes nå, så ingen animasjon må vente. */
    const CM = ['StatUp', 'StatDown', 'Sleep', 'Poison', 'Burn', 'Paralysis', 'Frozen', 'Confusion', 'HealthUp', 'LeechSeed'], ex = typeof EBXP !== 'undefined' && P.ebx && EBXP.able(), keys = new Set();
    if (ex) { CM.forEach(k => keys.add(P.ebxCommon(k))); all.forEach(b => b.mv.forEach(x => keys.add(P.ebxFor(MOVES[x.i])))); keys.delete(''); }
    const wj = ex ? Promise.all([...keys].map(EBXP.warm)) : null;
    if (P.anims) {
      const need = new Set(CM.filter(k => !(ex && P.ebxCommon(k))).map(k => sheetOf('Common:' + k)));
      all.forEach(b => b.mv.forEach(x => { if (!(ex && P.ebxFor(MOVES[x.i]))) need.add(sheetOf(P.animFor(MOVES[x.i]))); }));
      need.delete('');
      await Promise.race([Promise.all([...need].map(P.img)), new Promise(r => setTimeout(r, 8000))]);
    }
    if (wj) await Promise.race([wj, new Promise(r => setTimeout(r, 8000))]);
  };
  /* Er animasjonen og arket dens klart til å spilles? */
  P.ready = name => { const a = P.anims && P.anims.a[name], path = a ? sheetOf(name) : ''; if (!a) return false; if (path && !imgs.get(path)) { P.img(path); return false; } return true; };
  P.frames = name => { const a = P.anims && P.anims.a[name]; return a ? a.f.length : 0; };
  /* Bildet i animasjonen der angrepet treffer: første gang målet blinker eller skjermen lyser opp. Finnes ikke det, regnes det litt over halvveis. */
  P.hitAt = name => {
    const a = P.anims && P.anims.a[name]; if (!a) return 0;
    if (a.hf == null) { let f = -1; for (const tm of a.t) if ((tm[2] === 1 || tm[2] === 2) && (f < 0 || tm[0] < f)) f = tm[0]; if (f < 2) f = Math.round(a.f.length * 0.55); a.hf = Math.max(2, Math.min(a.f.length - 1, f)); }
    return a.hf;
  };
  /* Flytter animasjonen selv på angriperen (som i Tackle)? Da lar kampskjermen være å gjøre det. */
  P.movesUser = name => { const a = P.anims && P.anims.a[name]; if (!a) return false; if (a.mu == null) a.mu = a.f.some(fr => fr.some(c => c && c[6] === -1 && (Math.abs(c[0] - 128) > 12 || Math.abs(c[1] - 224) > 12))); return a.mu; };
  /* Treff-stopp: animasjonen står stille i ms millisekunder. */
  let holdT = 0;
  P.hold = ms => { holdT = performance.now() + ms; };
  /* Spiller en ark-animasjon på lerretet cv (512 × 384). u og t er midten av brukeren og målet. opp = motstanderen angriper.
     h = kroker inn i kampskjermen: sprite(hvem, dx, dy, synlig), flash(farge, ms), tflash(farge, ms), thide(ms). Gir false hvis arket ikke er lastet.
     Starter en ny animasjon på samme lerret mens denne spiller, gir denne seg. */
  P.play = async (name, cv, u, t, opp, speed, h) => {
    const a = P.anims && P.anims.a[name], path = sheetOf(name), im = path ? imgs.get(path) : null;
    if (!a || !cv || (path && !im)) { if (path) P.img(path); return false; }
    const g = cv.getContext('2d'), ms = 50 / (speed || 1), dx = t.x - u.x, dy = t.y - u.y, rev = dx < 0, tok = cv._tok = (cv._tok || 0) + 1;
    g.imageSmoothingEnabled = false;
    for (let fi = 0; fi < a.f.length; fi++) {
      if (!cv.isConnected || cv._tok !== tok) return true;
      const fr = a.f[fi];
      g.clearRect(0, 0, 512, 384);
      for (const tm of a.t) if (tm[0] === fi && tm[2] && h) { const c = tm[3] || [255, 255, 255, 255], css = `rgba(${c[0]},${c[1]},${c[2]},${(c[3] / 255).toFixed(2)})`; if (tm[2] === 2) h.flash(css, tm[4] * ms); else if (tm[2] === 1) h.tflash(css, tm[4] * ms); else if (tm[2] === 3) h.thide(tm[4] * ms); }
      for (let i = 0; i < fr.length; i++) {
        const c = fr[i]; if (!c) { if (i < 2 && h) h.sprite(i === 0 ? 'u' : 't', 0, 0, true); continue; }
        if (c[6] < 0) { if (h) { const who = c[6] === -1 ? 'u' : 't', ox = c[0] - (who === 'u' ? 128 : 384), oy = c[1] - (who === 'u' ? 224 : 96), s = opp ? -1 : 1; h.sprite(who, ox * s, oy * s, c[7] > 0); } continue; }
        if (!im) continue;
        let x = c[0], y = c[1], mir = c[4] > 0;
        if (c[9] === 1) { x += t.x - 384; y += t.y - 96; }
        else if (c[9] === 2) { x += u.x - 128; y += u.y - 224; }
        else if (c[9] === 3) { x = u.x + (c[0] - 128) * dx / 256; y = u.y + (c[1] - 224) * dy / -128; if (rev) mir = !mir; }
        g.save(); g.translate(Math.round(x), Math.round(y)); if (c[3]) g.rotate(-c[3] * Math.PI / 180);
        g.scale(c[2] / 100 * (mir ? -1 : 1), c[8] / 100); g.globalAlpha = Math.max(0, Math.min(1, c[7] / 255)); g.globalCompositeOperation = c[5] === 1 ? 'lighter' : 'source-over';
        if (a.h && 'filter' in g) g.filter = `hue-rotate(${a.h}deg)`;
        g.drawImage(im, (c[6] % 5) * 192, Math.floor(c[6] / 5) * 192, 192, 192, -96, -96, 192, 192); g.restore();
      }
      await new Promise(r => setTimeout(r, ms));
      while (performance.now() < holdT) await new Promise(r => setTimeout(r, 16));
    }
    if (cv._tok !== tok) return true;
    g.clearRect(0, 0, 512, 384);
    if (h) { h.sprite('u', 0, 0, true); h.sprite('t', 0, 0, true); }
    return true;
  };
  return P;
})();
