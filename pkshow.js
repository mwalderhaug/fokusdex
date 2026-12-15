'use strict';
/* Fokusdex – PAKKESHOWET (steg 7, område 4a; flyttet hit fra ui.js). Reglene står i game.js: openPacks, pkLvl, pkPlan, PKB og PKSTEP.
   Historien: steg 1.7 (ønske 13) · pa3 (Jazz 24.11: «tøffere animasjoner per pakke … Desto dyrere pakke desto mer spenning») · pk5 (25.11: «Åpner et og ett
   kort … kan velge å åpne alle med en gang») · pk6 (26.11: «Nei, skal ikke se skyggen. Og kortene skal være stablet i en bunke akkurat som man åpner en vanlig
   pokemon kort pakke. Så skal de sjeldneste være til slutt.») · pk7 (pakken ser lik ut uansett hva den holder).
   STEG 7 (Jazz 8.12: «animasjoner for pakken er for kjedelig»; design.md 4a, valg A): SHOWET FØLGER OVERRASKELSEN. Sjansene og økonomien er de samme.
   Før fikk hver epic, shiny, legendarisk, Giant og femstjerners det samme store øyeblikket, ti per ti Master Packs. Nå har hvert kort et NIVÅ målt mot pakken
   (pkLvl): 1 et lite smell (0,3 s), 2 et mellomstort (0,65 s), 3 hele showet (3–4 s: lyset samler seg, hjerteslag, smellet, strålene, ristingen og ordet).
   ÉN PAKKE: du river den selv med et sveip over toppen som følger fingeren (et trykk virker også). Så bunken som før, med forsiden opp og det sjeldneste
     sist: ett trykk eller sveip tar det øverste. Folien på kortene følger helningen på telefonen (eller fingeren), og spriten spretter inn.
     TRINNENE (bryteren PKSTEP): det siste kortet kommer med baksiden opp, og baksiden gløder hvitt, blått, lilla og gull, ett slag om gangen med stigende
     tone. Den stopper på kortets klasse og viser aldri hvem det er. Med PKSTEP = 0 er alt som 26.11: ingen forvarsel.
   FLERE PAKKER («Open 10») ER ÉN FORESTILLING på 15–20 s og under ti trykk:
     vifta    pakkene står i en vifte. Sveip over dem, eller trykk: de rives i en kaskade, og kortene telles opp mens de flyr ut. En gullpakke får sitt øyeblikk.
     tellingen «60 cards · 3 new · 41 sold»: de vanlige kortene vises ikke ett og ett. Duplikatene selges her når valget i Team › Duplicates står på.
     treffene ligger i rader med baksiden opp og snus ett og ett, det beste sist. Et trykk gjør det fortere. Hele showet løfter kortet fram midt på skjermen.
     etterpå  Dex-telleren tikker, og vernet fylles som en ring. Så sammendraget som før: «Face it now» og salget.
   Alt er avgjort og lagret når åpningen starter (openPacks), så ingenting går tapt om appen lukkes underveis. Alt er laget i kode (CSS og lyd), ingenting
   fra spillene.
   U.pk = { k, packs (hver sortert fra det vanligste til det sjeldneste; pakken med det beste kortet sist), plan (pkPlan), lv (kortets nivå), i = pakken som
   står framme (flere pakker: hvor mange som er revet), j = kortet øverst i bunken, demo, rel = settet som slippes, auto = det som er solgt av seg selv, fin,
   pick, tm = tidtakerne, lk = trykk venter til dette tidspunktet, sw = tidspunktet for et sveip (klikket etter det telles ikke), w = det et trykk hopper
   over, ph = hvor åpningen er. Én pakke: pack (uåpnet), pile (bunken venter), up (et kort har sitt øyeblikk), turn («Open all»), done.
   Flere: fan (vifta venter), rip (kaskaden), cnt (tellingen), hits (treffene snus), done (sammendraget) }. */
const pkIv = e => pkIvS(e);
/* Epic, shiny og legendarisk (det som alltid beholdes). Hva som får et øyeblikk, avgjør nivået (pkLv). */
const pkHot = e => !!(e.myst || e.t >= 3 || e.sh);
/* Kortet er fortsatt ditt: i samlingen (e.u = Pokémonen det ble), som pakke-raid (e.pr) eller i gresset (en legendarisk uten raid). */
const pkMine = e => S.pend.includes(e) || !!(e.u && monBy(e.u)) || !!(e.pr && praidBy(e.pr));
/* NEW: arten var ikke fanget før pakkene ble åpnet (U.pk.cw fra openPacks; kortene er alt lagt i samlingen når de vises). */
const pkNew = e => !e.myst && !((U.pk && U.pk.cw) || S.caught)[e.id];
/* Valget mellom å beholde og å slippe for mynter: på reisen først fra dag 4 (steget «nature»). */
const pkPickOn = () => !jOn() || has('nature');
/* Nivået til et kort i åpningen som står framme (0–3, regnet én gang i packShow). pkBig = kortet får et øyeblikk. */
const pkLv = e => { const X = U.pk; return (X && X.lv && X.lv.get(e)) || 0; };
const pkBig = e => pkLv(e) > 0;
const pkStars = e => !e.sh && potOn() && e.iv ? starsFor(pkIv(e)) : 0;
const pkWord = e => e.myst || e.lg ? 'Legendary' : [e.sh ? 'Shiny' : '', szOn() && e.sz === 3 ? 'Giant' : '', e.t >= 3 ? TIERS[e.t] : '', pkStars(e) >= 5 ? 'Five stars' : pkStars(e) >= 4 ? 'Four stars' : '', pkNew(e) ? 'New' : ''].filter(Boolean).slice(0, 2).join(' · ');
/* Pakkens trinn (0 Poké, 1 Great, 2 Ultra, 3 Master og League, 4 Luxury, 5 Crown; PACKS[k].tr) styrer hvor mye som skjer, i millisekunder: pausen før kortene
   kommer (PKRIP) og avstanden mellom kortene når «Open all» tar resten (PKFAN). */
const PKRIP = [330, 430, 580, 760, 820, 900], PKFAN = [140, 125, 110, 95, 90, 85];
const pkTier = X => (PACKS[X.k] || {}).tr || 0;
/* Gullpakken: alle kortene i klassen over pakkens laveste, og minst rare (pkIsGold i game.js). */
const pkGold = p => pkIsGold(p, U.pk ? U.pk.k : 'poke');
const pkCls = e => e.myst || e.lg ? 4 : e.t;
/* Fargen på lyset rundt et treff: klassens, og gull for shiny. */
const pkOc = e => e.sh && !e.myst ? 'var(--gold)' : `var(--r${pkCls(e)})`;
/* Forsiden av et kort. Rare og bedre, og alle treff, har folie som følger helningen (pk-holo). */
function pkFront(e, st) {   /* st = stille sprite: rutenettet med treff (pks16, lettere for iPhone) */
  if (e.myst) return '<span class="pk-front pkq"><span class="pkq-o" aria-hidden="true"><i>?</i></span><b>? ? ?</b><span class="tier r4">Legendary</span><span class="sm">Who is it? Face it in a pack raid</span><s class="pk-holo" aria-hidden="true"></s></span>';
  return `<span class="pk-front">${pkNew(e) ? '<i class="pk-new">NEW</i>' : ''}${spr(e.id, { ani: st ? 0 : 1, sh: e.sh, mega: defForm(e.id) })}<b>${esc(D(e.id)[0])}${gs(e)}</b><span class="tier r${e.t}">${e.sh ? 'Shiny · ' : ''}${TIERS[e.t]}</span><span class="pk-m tn">Lv ${e.lv}${potOn() && e.iv ? starRow(e) : ''}</span>${szOn() && e.sz != null && e.sz !== 1 ? `<span class="szt sz${e.sz}">${SZN[e.sz]}</span>` : ''}${e.t >= 2 || e.sh || pkLv(e) ? '<s class="pk-holo" aria-hidden="true"></s>' : ''}</span>`;
}
/* Et lite kort (raden øverst og sammendraget). o.act = knapp (trykk bytter mellom å beholde og å slippe), o.rel = slippes, o.in = kommer inn i raden,
   o.wild = venter i gresset (står «catch» under), o.raid = venter som pakke-raid («raid»). */
function pkMini(e, i, o) {
  o = o || {}; const tag = o.act ? `button type="button" data-a="${o.act}" data-k="${i}" aria-pressed="${!o.rel}" aria-label="${e.myst ? 'A legendary' : esc(D(e.id)[0])}: ${o.rel ? 'sells for ' + encValue(e) + ' coins' : 'kept'}"` : `span${o.in ? ` style="--i:${i}"` : ''}`;
  return `<${tag} class="pkm r${e.t}${e.sh ? ' shy' : ''}${o.rel ? ' rel' : ''}${o.in ? ' in' : ''}${o.wild || o.raid ? ' wild' : ''}">${e.myst ? '<span class="pkm-q">?</span>' : spr(e.id, { sh: e.sh, s: '42px', mega: defForm(e.id), lazy: 1 })}${pkNew(e) ? '<i class="pkm-n" title="New species"></i>' : ''}${e.sz === 3 && szOn() ? '<i class="pkm-g" title="Giant">G</i>' : ''}${o.act ? `<small class="tn">${o.rel ? '+' + nb(encValue(e)) : e.myst ? '? ? ?' : potOn() && e.iv ? '★'.repeat(starsFor(pkIv(e))) : 'keep'}</small>` : o.raid ? '<small class="tn">raid</small>' : o.wild ? '<small class="tn">catch</small>' : ''}</${o.act ? 'button' : 'span'}>`;
}
/* LYDENE I SHOWET (pks6; Jazz 8.12: «Veldig gjerne fikse bedre lyder også, kun lyd fra pokemon på de mest sjeldne»). Laget i kode (tone, noise, swell
   og swellN i ui.js), i C-dur pentaton så de klinger sammen, og to stemmer litt fra hverandre for fylde (pkT2). Skrik (cry) bare for shiny og epic Giant
   (pkCry, Jazz 8.12: «kun shiny eller episk giant»); en legendarisk fra en pakke har ikke noe, fordi hvem det er, er hemmelig til raidet. Nivået er målt mot resten av appen
   (pw/lyd_pkshow.js): de små under systemlydene, det mellomstore som dem, og hele showet som en fanfare. PKSV skalerer alle. */
let PKSV = 1;
const PKSC = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637, 3136];
const pkCry = e => !!e && !e.myst && !e.lg && (e.sh || (e.t >= 3 && e.sz === 3));   /* Jazz 8.12: «kun shiny eller episk giant» */
const pkT = (f, at, d, v, ty, f2) => tone(f, at, d, v * PKSV, ty || 'triangle', f2 || 0);
const pkT2 = (f, at, d, v, ty) => { pkT(f * 1.0035, at, d, v * 0.6, ty); pkT(f / 1.0035, at, d, v * 0.6, ty); };
const pkN = (at, d, v, f1, f2) => noise(at, d, v * PKSV, f1, f2);
/* Glitter som dør ut: høye toner fra skalaen, tett i starten. */
const pkGlit = (at, n, v) => { for (let k = 0; k < n; k++) pkT(PKSC[9 + ((k * 3) % 5)] * (k % 2 ? 2 : 1), at + k * 0.062 + Math.random() * 0.02, 0.16, v * (1 - k / (n + 1)), 'sine'); };
/* Et dypt smell: en sinus som faller en oktav, og et brus som lukker seg. */
const pkBoom = (at, v, f) => { f = f || 64; pkT(f, at, 1.0, v, 'sine', f / 2); pkN(at, 0.45, v * 0.5, 4800, 260); };
/* EKTE LYDER fra ressurspakken (pks15): pk_hit (orkesterslag med bass), pk_spark (krystallklokker) og pk_omen (summing og rumling). Finnes lyden i pakken,
   spilles den med styrken v (PACK.sys holder den under taket), og svaret er true; ellers spiller kallet lyden laget i kode. */
const pkReal = (k, v) => { try { return !!(S.sound && typeof PACK !== 'undefined' && PACK.sys && PACK.sys(k, v)); } catch (_) { return false; } };
/* Riseren fra ui.js (pkRiseOn) med lavere styrke: v ganger forsterkningen i PKR, så oppbyggingen aldri blir sterkere enn smellet den bygger opp til. */
function pkRise(d, t, v) { pkRiseOn(d, t); try { if (PKR && PKR.g) PKR.g.gain.value = v; } catch (_) {} }
const pksSnd = {
  /* rivingen med fingeren (korn), én pakke som går opp, én pakke i kaskaden (i = nummeret: skalaen stiger), og den siste i kaskaden */
  grain: t => { pkN(0, 0.028, 0.029 + t * 0.005, 3200 + Math.random() * 3200, 1700); if (Math.random() < 0.3) pkT(3200 + Math.random() * 1800, 0, 0.008, 0.011, 'square'); },
  rip1: t => { pkN(0, 0.24, 0.07, 7600, 650); pkT(108, 0, 0.22, 0.085, 'sine', 48); if (t >= 1) pkT2(PKSC[5 + Math.min(4, t)], 0.05, 0.3, 0.042); if (t >= 3) pkGlit(0.1, 3 + Math.min(3, t), 0.017); },
  rip: (i, t) => { const f = PKSC[Math.min(13, i)]; pkN(0, 0.11, 0.042 + t * 0.004, 6400, 1300); pkT(f, 0, 0.15, 0.04); pkT(f * 2, 0.012, 0.12, 0.013, 'sine'); },
  ripEnd: t => { pkBoom(0, 0.082, 72); pkT2(PKSC[5], 0.02, 0.42, 0.035); pkT2(PKSC[7], 0.02, 0.42, 0.028); if (t >= 2) pkGlit(0.08, 5, 0.014); },
  /* tellingen, et kort som tas av bunken, og et rare kort uten øyeblikk */
  tick: i => { pkT(1480 * Math.pow(1.025, Math.min(40, i || 0)), 0, 0.024, 0.015, 'sine'); pkN(0, 0.012, 0.005, 6000, 8000); },
  flip: j => { pkN(0, 0.075, 0.05, 4300, 1250); pkT(2600 + 60 * Math.min(8, j || 0), 0, 0.01, 0.018, 'square'); },
  rare: () => { pkT2(PKSC[5], 0, 0.16, 0.06); pkT2(PKSC[7], 0.06, 0.24, 0.055); pkT(PKSC[10], 0.1, 0.2, 0.015, 'sine'); },
  /* det lille smellet (stiger tone for tone, i = treffet), det mellomstore (c = klassen), trinnene på baksiden og hjerteslagene */
  pop: i => { const f = PKSC[Math.min(13, 2 + (i || 0))]; pkT2(f, 0, 0.17, 0.084); pkT(f * 2, 0.025, 0.22, 0.03, 'sine'); pkN(0, 0.05, 0.019, 7000, 9500); },
  pop2: c => { if (pkReal('pk_spark', 0.4)) return; const f = [523, 587, 659, 784, 880][c] || 784; swellN(0, 0.12, 0.028 * PKSV, 900, 6200, 1); [f, f * 1.25, f * 1.5, f * 2].forEach((x, k) => pkT2(x, 0.1 + k * 0.045, 0.24, 0.065)); pkT(f * 4, 0.3, 0.5, 0.017, 'sine'); pkGlit(0.3, 4, 0.017); },
  step: s => { const f = [392, 523, 659, 880][s] || 880; pkT(70, 0, 0.15, 0.09, 'sine', 42); pkT2(f, 0, 0.22, 0.068); pkT(f * 2, 0.02, 0.26, 0.024, 'sine'); if (s) swellN(0, 0.3, 0.01 * s * PKSV, 600, 3200, 1); },
  heart: ms => [0, 0.42, 0.74, 0.98, 1.16].filter(x => x * 1000 < ms).forEach((at, k) => { pkT(58 + k * 3, at, 0.13, 0.058 + k * 0.007, 'sine', 36); pkT(52 + k * 3, at + 0.13, 0.1, 0.034 + k * 0.004, 'sine', 34); }),
  /* HELE SHOWET: smellet, akkorden, fanfaren og glitteret. sh = shiny (en bjelle over), lg = legendarisk (dypere, og et kor under). */
  big: (c, sh, lg) => {
    if (pkReal('pk_hit', 1)) { setTimeout(() => pkReal('pk_spark', 0.55), 240); if (sh) { pkT(2637, 0.12, 0.9, 0.028, 'sine'); pkT(3951, 0.14, 0.7, 0.016, 'sine'); } return; }
    pkBoom(0, lg ? 0.2 : 0.17, lg ? 52 : 64);
    (lg ? [262, 330, 392, 523] : [523, 659, 784, 1047]).forEach(f => { pkT2(f, 0, 0.6, 0.048); pkT(f / 2, 0, 0.4, 0.016, 'square'); });
    [1047, 1319, 1568, 2093].forEach((f, k) => pkT2(f, 0.12 + k * 0.07, 0.32, 0.056));
    if (lg) [262, 330, 392].forEach(f => swell(f, 0.08, 1.3, 0.04 * PKSV, 'triangle', 0, 0.25));
    if (sh) { pkT(2637, 0.12, 0.9, 0.028, 'sine'); pkT(3951, 0.14, 0.7, 0.016, 'sine'); }
    pkGlit(0.42, 10, 0.024);
  },
  /* FORVARSELET: et glimt (1), en dyp rumling som rister (2), og rumling, hjerteslag og lys som stiger (3); og når en slik pakke rives */
  sig: s => { if (s >= 2 && pkReal('pk_omen', s >= 3 ? 0.6 : 0.35)) { if (s >= 3) { pksSnd.heart(800); pkGlit(0.9, 6, 0.02); } return; } pkGlit(0, 2 + s, (0.012 + s * 0.004) * (s === 1 ? 1.6 : 1)); if (s >= 2) { pkN(0, 0.7, 0.03 + s * 0.012, 260, 90); pkT(66, 0, 0.6, 0.05 + s * 0.015, 'sine', 52); }
    if (s >= 3) { swellN(0.1, 0.9, 0.034 * PKSV, 500, 5200, 1); pksSnd.heart(800); pkT2(PKSC[10], 0.85, 0.5, 0.045); pkGlit(0.9, 6, 0.02); } },
  sigOpen: s => { const v = s >= 3 ? 1.4 : 1.8; pkT2(PKSC[s >= 3 ? 10 : 8], 0, 0.4, (0.034 + s * 0.008) * v); pkN(0, 0.3, (0.02 + s * 0.008) * v, 6000, 1500); if (s >= 3) pkBoom(0, 0.12, 60); },
  gold: () => { if (pkReal('pk_spark', 0.65)) return; [1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637].forEach((f, k) => pkT(f, k * 0.035, 0.16, 0.05)); pkT(3136, 0.3, 0.7, 0.028, 'sine'); pkN(0.1, 0.5, 0.017, 3000, 9000); },
  chip: k => pkT2(PKSC[6 + (k % 4)], 0, 0.11, 0.048),
  /* DOUBLE OR NOTHING: mynten i lufta (tikk som går saktere, hjerteslag), klirret når den lander (ved land s), kron og mynt */
  toss: (ms, land) => { for (let i = 0; i < 14; i++) pkT(1500 + i * 40, 0.06 + i * i * 0.0088, 0.03, 0.013, 'sine'); pksSnd.heart(Math.min(1300, ms)); pksSnd.clink(land, 1); pksSnd.clink(land + 0.22, 0.4); },
  clink: (at, v) => { at = at || 0; v = v == null ? 1 : v; pkT(2637, at, 0.2, 0.04 * v, 'sine'); pkT(3951, at, 0.13, 0.019 * v, 'sine'); pkT(5274, at + 0.005, 0.07, 0.009 * v, 'sine'); },
  win: () => { pkReal('pk_spark', 0.45); pkBoom(0, 0.14, 70); [784, 988, 1175, 1568].forEach((f, k) => pkT2(f, k * 0.075, 0.3, 0.072)); pkGlit(0.32, 8, 0.02); },
  lose: () => { pkT(392, 0, 0.22, 0.092, 'triangle', 370); pkT(330, 0.24, 0.22, 0.092, 'triangle', 311); pkT(262, 0.48, 0.6, 0.1, 'triangle', 220); pkN(0.48, 0.4, 0.022, 600, 200); }
};
/* Et trykk hopper over ventetida (X.w). Tidtakeren ryddes av pkStop. */
const pkWait = (X, ms, tap) => new Promise(res => { const done = () => { clearTimeout(t); if (X.w === done) X.w = null; res(); }, t = setTimeout(done, Math.max(0, ms)); X.tm.push(t); X.w = tap ? done : null; });

/* ---------- Åpningen starter ---------- */
function packShow(k, packs, demo, re) {   /* re = et avbrutt show spilles av på nytt (pkresume, pks16) */
  const cw = packs.cw || null, nc = packs.nc || 0;
  if (packs.length && !Array.isArray(packs[0])) packs = [packs];
  packs = packs.map(p => p.slice().sort((a, b) => pkQ(a) - pkQ(b)));
  if (packs.length > 1) { const top = p => pkQ(p[p.length - 1]); let bi = 0; packs.forEach((p, i) => { if (top(p) > top(packs[bi])) bi = i; }); packs.push(packs.splice(bi, 1)[0]); }
  const P = PACKS[k], n = packs.length, slots = packs.reduce((a, p) => a + p.length, 0), plan = pkPlan(packs, k, { cw: cw || S.caught, calm: calm() });
  U.pk = { k, packs, plan, lv: new Map(plan.hits.map(h => [h.e, h.l])), i: 0, j: 0, demo: demo ? k : '', rel: null, auto: null, fin: 0, cw, nc, ph: 'pack', tm: [], w: null }; U.pkDemo = demo ? k : '';
  if (!demo && !re) { pkStat(n > 1 ? 'o10' : 'o1');
    /* AVSLØRINGEN SOM VENTER (pks16): trekket står i S.pkv til showet er sett (pkEnd), så et avbrutt show kan spilles av igjen. nw = artene som var nye. */
    const nw = {}; packs.forEach(p => p.forEach(e => { if (cw && !e.myst && !cw[e.id]) nw[e.id] = 1; })); S.pkv = { k, packs, nc, nw: Object.keys(nw).map(Number), at: dayKey(), at0: new Date().toISOString() }; save(true); }
  ov(`<div class="pko${n > 1 ? ' shw' : ''}" id="pko" style="--pc:${P.c}">
    <div class="pk-top"${n > 1 ? '' : ' hidden'}><span class="pill tn" id="pkn"></span><button type="button" class="btn sm2 nf" data-a="pkskip">Skip to the end</button></div>
    <div class="pk-tray" id="pktray" style="--tc:${Math.min(12, slots)}" aria-hidden="true"${n > 1 ? ' hidden' : ''}>${n > 1 ? '' : '<span class="pkm e"></span>'.repeat(slots)}</div>
    <div class="pk-big" id="pkbig" aria-live="polite"></div>
    <div class="pk-stage" id="pkst"></div>
    <div class="pks-aft" id="pkaft" hidden></div>
    <p class="sm" id="pkt" style="text-align:center" aria-live="polite"></p>
    <div class="acts" id="pka"></div>${demo ? '<p class="sm tn" style="text-align:center">Demo · free, and nothing is kept</p>' : ''}</div>`, 'packov', P.c, U.pkIn = 1); U.pkIn = 0;
  pkStage(); pkTiltOn();
}
/* Tidtakerne i åpningen stoppes (neste fase, «Open all», «Skip to the end», ut av åpningen), og lyden som bygger seg opp, tones ut. */
function pkStop(X) { if (X && X.tm) { X.tm.forEach(clearTimeout); X.tm = []; X.w = null; } pkRiseOff(0.12); }
/* Det som står framme før noe er åpnet: én pakke med rivekant, eller vifta. Pakkene ser like ut uansett hva de holder (pk7). */
function pkStage() {
  const X = U.pk, st = $('#pkst'); if (!X || !st) return; const P = PACKS[X.k], n = X.packs.length, t = pkTier(X), o = $('#pko');
  pkStop(X); X.j = 0; if (o) o.classList.remove('chg');
  const ic = cls => `<span class="pk-ic ${cls} pt${t}"><i></i><s class="pk-foil" aria-hidden="true"></s></span>`;
  if (n > 1) {
    X.ph = 'fan'; X.i = 0; X.cn = 0; $('#pkn').textContent = `${n} ${P.n}s`;
    const mid = (n - 1) / 2, sp = Math.min(9, 56 / n);
    st.className = 'pk-stage fan'; st.innerHTML = `<button type="button" class="pks-fan" id="pksfan" data-a="pkopen" style="--n:${n}" aria-label="Tear the ${n} packs open">${X.packs.map((_, i) => `<span class="pks-p t${t}${X.plan.sig[i] ? ' s' + X.plan.sig[i] : ''}" data-i="${i}" style="left:calc((100% - 64px)*${(n > 1 ? i / (n - 1) : 0).toFixed(4)});--a:${((i - mid) * sp).toFixed(1)}deg;--y:${Math.round(Math.pow(Math.abs(i - mid), 1.7) * 2.2)}px;--i:${i}">${ic('')}</span>`).join('')}</button>
      <div class="pks-cnt" id="pkscnt"><b class="tn" id="pkscn">0</b><span>cards</span></div><div class="pks-chips" id="pkschips"></div>`;
    $('#pkt').textContent = 'Swipe to tear'; $('#pka').innerHTML = '';
    X.plan.hits.forEach(h => { if (!h.e.myst) preSpr(h.e.id, { ani: h.l >= 3 ? 1 : 0, sh: h.e.sh, mega: defForm(h.e.id) }); });
    const sg = Math.max(0, ...X.plan.sig); if (sg) X.tm.push(setTimeout(() => { if (U.pk === X && X.ph === 'fan') pksSnd.sig(sg); }, calm() ? 0 : 420));
    return;
  }
  X.ph = 'pack';
  const sg = X.plan.sig[0] || 0;
  st.className = 'pk-stage'; st.innerHTML = `<button type="button" class="pk-pack t${t}${sg ? ' s' + sg : ''}" data-a="pkopen" aria-label="Open the pack${sg >= 2 ? '. It glows' : ''}"><span class="pk-wrap">${ic('big')}${sg ? '<s class="pk-leak" aria-hidden="true"></s>' : ''}<s class="pk-tearx" aria-hidden="true"><s class="pk-gap"></s><s class="pk-perf"></s><s class="pk-curl"></s></s></span><b>${P.n}</b></button>`;
  if (sg) X.tm.push(setTimeout(() => { if (U.pk === X && X.ph === 'pack') pksSnd.sig(sg); }, calm() ? 0 : 380));
  $('#pkt').textContent = 'Swipe to tear'; $('#pka').innerHTML = '';
  X.packs[0].forEach(e => { if (!e.myst) preSpr(e.id, { ani: 1, sh: e.sh, mega: defForm(e.id) }); });   /* bildene hentes mens pakken venter (bare det øverste kortet står i bunken) */
}

/* ---------- Én pakke: rivingen ---------- */
/* Rivekanten følger fingeren: --tp er hvor langt den er revet (0–1), og lyden kommer i korn etter hvor langt du har kommet. d = draget (g = siste korn). */
function pkTearTo(pk, p, d) { pk.style.setProperty('--tp', p.toFixed(3)); const k = Math.floor(p / 0.06); if (d && k > d.g) { d.g = k; pksSnd.grain(pkTier(U.pk)); buzz(4); } }
/* Resten av kanten går av seg selv (et trykk, eller fingeren slapp over halvveis), og så rives pakken opp. */
function pkTearAuto(pk, from) {
  const X = U.pk; if (!X || X.ph !== 'pack' || pk.classList.contains('rip') || pk.classList.contains('auto')) return; pk.classList.add('tearing', 'auto');
  if (calm()) return pkRip();
  const t0 = performance.now(), d = { g: Math.floor(from / 0.06) }, ms = 90 + 200 * (1 - from);
  const f = now => { if (U.pk !== X || !pk.isConnected) return; const p = Math.min(1, from + (1 - from) * (now - t0) / ms); pkTearTo(pk, p, d); if (p < 1) requestAnimationFrame(f); else pkRip(); };
  requestAnimationFrame(f);
}
/* Pakken rives opp (pa3): større jo dyrere (lyden, ristingen, blinket og pausen før kortene kommer, PKRIP); pk7: aldri etter hva den holder. */
function pkRip() {
  const X = U.pk, st = $('#pkst'), pk = st && st.querySelector('.pk-pack'); if (!X || !pk || pk.classList.contains('rip')) return;
  const t = pkTier(X), cm = calm();
  const sg = X.plan.sig[0] || 0;
  pk.style.setProperty('--tp', 1); pk.classList.add('rip'); pksSnd.rip1(t); if (sg >= 2) pksSnd.sigOpen(sg); buzz(sg >= 3 ? [60, 40, 60, 40, 200] : t >= 2 ? [30, 40, 30, 40, 50] : [30, 40, 30]);
  if (!cm && (t >= 2 || sg >= 2)) pkFlash(sg ? `var(--sg${sg})` : 'var(--pc)'); if (!cm && sg >= 3) pkQuake(1);
  X.tm.push(setTimeout(() => { const s2 = $('#pkst'); if (!s2 || U.pk !== X) return; s2.classList.add('open'); s2.innerHTML = pkPile(X); X.j = 0; X.ph = 'pile'; X.lk = 0; $('#pkt').textContent = 'Tap or swipe'; $('#pka').innerHTML = '<button type="button" class="btn nf" data-a="pkall">Open all</button>'; const p = X.packs[0], el = s2.querySelector('.pk-card.top'); if (el) pkShow(el, p[0], p.length === 1); }, cm ? 220 : PKRIP[t]));
}

/* ---------- Én pakke: bunken ---------- */
const pkLab = e => e.myst ? 'A legendary Pokémon. Who it is, you find out in the pack raid' : `${D(e.id)[0]}, ${e.sh ? 'shiny, ' : ''}${TIERS[e.t]}, level ${e.lv}${pkNew(e) ? ', new species' : ''}`;
/* Et kort i bunken. dl = det første, som kommer ut av pakken. bk = baksiden opp (det siste kortet når trinnene står på): det snus når trinnene er gått. */
const pkCardEl = (e, j, dl, bk) => `<button type="button" class="pk-card top${bk ? ' bk' : ' on'} r${e.t}${e.sh ? ' shy' : ''}${dl ? ' dl' : ''}" data-a="pkflip" data-k="${j}" aria-label="${bk ? 'The last card, face down' : esc(pkLab(e))}"><span class="pk-in">${bk ? '<span class="pk-back"><i></i></span>' : ''}${pkFront(e)}</span></button>`;
/* Kantene under det øverste kortet: like for alle, så de røper ingenting. Høyst fire, så bunken ser tykkere ut jo flere som er igjen. */
const pkUnder = (left, dl) => Array.from({ length: Math.min(4, Math.max(0, left)) }, (_, k) => `<i class="pk-under${dl ? ' dl' : ''}" style="--k:${k + 1}"></i>`).join('');
/* Bunken ut av pakken: det vanligste øverst, det sjeldneste nederst (det kommer sist). */
function pkPile(X) {
  const p = X.packs[X.i], n = p.length;
  return `<div class="pk-pile" id="pkpile">${pkUnder(n - 1, 1)}${pkCardEl(p[0], 0, 1)}</div>`;
}
/* Et kort som er sett, legger seg i raden øverst. */
function pkSeen(X, j) {
  const tray = $('#pktray'); if (!tray) return; const sl = tray.children[j];
  if (sl && sl.classList.contains('e')) sl.outerHTML = pkMini(X.packs[X.i][j], j, { in: 1 });
}
/* Kortet øverst er framme: det er sett. Har det et nivå, får det øyeblikket sitt, og det siste kortet får trinnene (pkMoment). Det siste avslutter pakken. */
function pkShow(el, e, last, quiet) {
  const X = U.pk; if (!e.myst && !X.demo) S.seen[e.id] = 1;
  if (!quiet && (pkLv(e) > 0 || el.classList.contains('bk'))) return pkMoment(el, e, last);
  if (!quiet && e.t >= 2) { pksSnd.rare(); buzz(30); }
  if (last) { X.ph = 'done'; pkSeen(X, X.j); pkPackDone(false); }
}
/* Ett trykk eller sveip (pk6): det øverste kortet går ut til siden (dir: -1 venstre, 1 høyre) og legger seg i raden, og det neste ligger under og kommer fram.
   quick = «Open all» (uten lyd for hvert kort og uten øyeblikk, utenom det siste). */
function pkTake(dir, quick) {
  const X = U.pk, pile = $('#pkpile'), top = pile && pile.querySelector('.pk-card.top'); if (!X || !top) return;
  const p = X.packs[X.i], n = p.length; if (X.j >= n - 1) return;
  top.classList.remove('top', 'drag', 'rise'); top.removeAttribute('data-a'); top.style.translate = ''; top.style.rotate = ''; top.classList.add('out', dir > 0 ? 'r' : 'l');
  /* øyeblikket hører til kortet som går: ordet og strålene tas bort, så de ikke står over det neste */
  pile.querySelectorAll('.pk-hw').forEach(x => x.remove()); { const o = $('#pko'); if (o) o.classList.remove('bigr'); }
  setTimeout(() => top.remove(), 450);
  pkSeen(X, X.j); X.j++;
  const last = X.j >= n - 1, bk = last && !!PKSTEP;
  top.insertAdjacentHTML('beforebegin', pkCardEl(p[X.j], X.j, 0, bk));
  pile.querySelectorAll('.pk-under').forEach(u => u.remove()); pile.insertAdjacentHTML('afterbegin', pkUnder(n - 1 - X.j));
  const el = pile.querySelector('.pk-card.top');
  if (!quick) { pksSnd.flip(X.j); buzz(8); $('#pkt').textContent = `${X.j + 1} of ${n}`; }
  /* Et kort med et øyeblikk venter til det gamle nesten er ute (det kommer fram under det). */
  if ((!quick || last) && (pkBig(p[X.j]) || bk)) { X.ph = 'up'; X.lk = Date.now() + 15000; X.tm.push(setTimeout(() => { if (U.pk === X && el.isConnected) pkShow(el, p[X.j], last); }, calm() ? 0 : 160)); }
  else pkShow(el, p[X.j], last, quick && !last);
}
/* ØYEBLIKKET (før pkBurst): etter nivået. 1: et lite smell. 2: et mellomstort med ordet og noen gnister. 3: hele showet: lyset samler seg bak bunken
   (pko.chg), hjerteslag og en tone som stiger, så smellet i klassens farge med blinket, strålene, gnistene, ristingen, ordet og skriket.
   Det siste kortet ligger med baksiden opp når trinnene står på (bk): baksiden gløder ett slag om gangen til kortets klasse, så snus det. */
function pkMoment(el, e, last) {
  const X = U.pk, l = pkLv(e), c = pkCls(e), t = pkTier(X), cm = calm(), o = $('#pko'), bk = el.classList.contains('bk'), st = bk ? pkStepOf(e) + 1 : 0;
  const alive = () => U.pk === X && el.isConnected;
  const done = (lock, big) => { X.lk = Date.now() + lock; X.ph = last ? 'done' : 'pile'; if (last) { pkSeen(X, X.j); pkPackDone(big); } };
  const hit = () => {
    if (!alive()) return;
    if (bk) { el.classList.remove('bk'); el.classList.add('on'); el.removeAttribute('data-st'); el.setAttribute('aria-label', pkLab(e)); }
    if (l <= 0) { if (e.t >= 2) { pksSnd.rare(); buzz(30); } else pksSnd.flip(X.j); return done(bk ? 300 : 0, false); }
    if (l === 1) { el.classList.add('pop1'); pksSnd.pop(Math.min(9, 2 + c)); buzz(18); if (!cm) pkSparks(el, e, 0, 6); if (pkCry(e)) cry(e.id, 140, 0.28); return done(PKB.lv[1], false); }
    if (l === 2) { el.classList.add('burst', 'pop2'); pksSnd.pop2(c); buzz([40, 30, 50]); pkHero(el, e, el.parentElement, 1); if (!cm) { pkSparks(el, e, t, 14); pkWave(el, pkOc(e), 1); } if (pkCry(e)) cry(e.id, 200, 0.3); return done(PKB.lv[2], true); }
    el.classList.add('burst'); pksSnd.big(c, e.sh, e.myst || e.lg); buzz([70, 40, 70, 40, 260]); pkHero(el, e, el.parentElement);
    if (!cm) { pkFlash(pkOc(e)); pkSparks(el, e, t); pkQuake(2); pkWave(el, pkOc(e)); pkConf(pkOc(e)); }
    if (pkCry(e)) cry(e.id, 280, 0.4); if (!X.demo) pkStat('l3');
    done(cm ? 700 : 1500, true);
  };
  const build = () => {
    if (!alive()) return; if (l < 3) return hit();
    const up = cm ? 0 : 1300; el.style.setProperty('--up', up + 'ms'); el.classList.remove('dl'); el.classList.add('rise');
    if (o) { o.style.setProperty('--hc', pkOc(e)); o.classList.add('chg'); }
    if (up) { pkRise(up / 1000 + 0.1, Math.min(4, t + 1), 0.5); pksSnd.heart(up); }
    X.tm.push(setTimeout(() => { if (!alive()) return; pkRiseOff(0.08); el.classList.remove('rise'); if (o) o.classList.remove('chg'); hit(); }, up));
  };
  X.ph = 'up'; X.lk = Date.now() + 15000;
  if (!st) return build();
  const beat = cm ? PKB.step / 2 : PKB.step;
  for (let s = 0; s < st; s++) X.tm.push(setTimeout(() => { if (!alive()) return; el.dataset.st = s; pksSnd.step(s); buzz(10); }, s * beat));
  X.tm.push(setTimeout(build, st * beat));
}
/* «Open all» (pk6, Jazz 25.11: «kan velge å åpne alle med en gang»): resten av bunken går raskt (PKFAN), og det sjeldneste blir liggende øverst med sitt øyeblikk. */
function pkAll() {
  const X = U.pk; if (!X || !['pile', 'up'].includes(X.ph)) return;
  pkStop(X); const n = X.packs[X.i].length, k = n - 1 - X.j, gap = calm() ? 40 : PKFAN[pkTier(X)], o = $('#pko'), top = document.querySelector('#pkpile .pk-card.top');
  if (!k) return; if (!X.demo) pkStat('s1');
  if (o) o.classList.remove('chg'); if (top) top.classList.remove('rise');
  X.ph = 'turn'; X.lk = 0; $('#pkt').textContent = ''; $('#pka').innerHTML = '';
  for (let i = 0; i < k; i++) X.tm.push(setTimeout(() => { if (U.pk === X) pkTake(-1, i < k - 1); }, i * gap));
}
/* Fingeren (pk6 og steg 7): et kort i bunken følger fingeren sidelengs og går ut til den siden det sveipes; rivekanten på pakken følger fingeren; og i vifta
   rives pakkene fingeren går over. Et kort trykk gjør det samme (klikket: A.pkflip og A.pkopen). Et sveip eller et avbrutt drag merker X.sw, så klikket etterpå
   ikke teller en gang til. Folien følger fingeren når telefonen ikke gir helningen. */
(function pkTouch() {
  let d = null;
  document.addEventListener('pointerdown', ev => {
    const X = U.pk, t = ev.target; if (!X || !t || !t.closest) return;
    const c = t.closest('#pkpile .pk-card.top'), pk = t.closest('.pk-pack'), fan = t.closest('#pksfan');
    if (c && X.ph === 'pile' && !(X.lk && Date.now() < X.lk)) d = { kind: 'pile', el: c, x: ev.clientX, id: ev.pointerId, t: Date.now(), mv: 0 };
    else if (pk && X.ph === 'pack' && !pk.classList.contains('rip') && !pk.classList.contains('auto')) d = { kind: 'tear', el: pk, x: ev.clientX, id: ev.pointerId, mv: 0, p: 0, g: 0, dir: 1 };
    else if (fan && (X.ph === 'fan' || X.ph === 'rip')) d = { kind: 'fan', el: fan, x: ev.clientX, px: ev.clientX, id: ev.pointerId, mv: 0 };
    else if ((X.ph === 'hits' || X.ph === 'cnt') && X.w && t.closest('#pkst')) X.w();   /* et trykk gjør det fortere */
  });
  document.addEventListener('pointermove', ev => {
    const X = U.pk; if (X && !pkTilt.dev) { const o = $('#pko'); if (o) { const r = o.getBoundingClientRect(); pkTiltSet((ev.clientX - r.left) / Math.max(1, r.width) * 2 - 1, (ev.clientY - r.top) / Math.max(1, r.height) * 2 - 1); } }
    if (!d || ev.pointerId !== d.id) return; const dx = ev.clientX - d.x; if (!d.mv && Math.abs(dx) < 6) return;
    if (!d.mv) { d.mv = 1; try { d.el.setPointerCapture(d.id); } catch (_) {} if (d.kind === 'pile') d.el.classList.add('drag'); if (d.kind === 'tear') { d.dir = dx < 0 ? -1 : 1; d.el.classList.add('tearing'); d.el.classList.toggle('rtl', d.dir < 0); } }
    if (d.kind === 'pile') { d.el.style.translate = `${dx}px ${(Math.abs(dx) * 0.05).toFixed(1)}px`; d.el.style.rotate = `${(dx / 16).toFixed(2)}deg`; }
    else if (d.kind === 'tear') { const r = (d.el.querySelector('.pk-ic') || d.el).getBoundingClientRect(), q = (ev.clientX - r.left) / Math.max(1, r.width); d.p = Math.max(d.p, Math.min(1, d.dir > 0 ? q : 1 - q)); pkTearTo(d.el, d.p, d); if (d.p >= 0.97) { d = null; if (X) X.sw = Date.now(); pkRip(); } }
    else { pksCross(X, d.px, ev.clientX); d.px = ev.clientX; }
  });
  const end = ev => {
    if (!d || ev.pointerId !== d.id) return; const g = d; d = null; if (!g.mv) return; const X = U.pk; if (X) X.sw = Date.now();
    if (g.kind === 'pile') { const dx = ev.clientX - g.x, v = Math.abs(dx) / Math.max(1, Date.now() - g.t);
      if (ev.type === 'pointerup' && X && X.ph === 'pile' && g.el.isConnected && (Math.abs(dx) > 56 || v > 0.55)) return pkTake(dx > 0 ? 1 : -1);
      g.el.classList.remove('drag'); g.el.style.translate = ''; g.el.style.rotate = ''; }
    else if (g.kind === 'tear') { if (ev.type === 'pointerup' && g.p >= 0.45) return pkTearAuto(g.el, g.p); g.el.classList.remove('tearing', 'rtl'); g.el.style.removeProperty('--tp'); }
    else if (X && X.ph === 'rip') pksAuto(X);
  };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
})();
/* HELNINGEN: folien på kortene og en liten vipp på kortet øverst følger telefonen (deviceorientation) når nettleseren gir den uten å spørre. iPhone krever et
   ja i en dialog (DeviceOrientationEvent.requestPermission): appen spør bare når PKTILT står på (Jazz avgjør), ellers følger folien fingeren (pkTouch).
   --hx og --hy på #pko går fra -1 til 1. */
let PKTILT = 0;
const pkTilt = { on: 0, dev: 0 };
function pkTiltSet(x, y) { const o = $('#pko'); if (!o || calm()) return; o.style.setProperty('--hx', Math.max(-1, Math.min(1, x)).toFixed(3)); o.style.setProperty('--hy', Math.max(-1, Math.min(1, y)).toFixed(3)); }
function pkTiltOn() {
  if (pkTilt.on || typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') return;
  const go = () => { pkTilt.on = 1; window.addEventListener('deviceorientation', ev => { if (ev.gamma == null || !U.pk) return; pkTilt.dev = 1; pkTiltSet(ev.gamma / 28, (ev.beta - 45) / 28); }); };
  if (typeof DeviceOrientationEvent.requestPermission === 'function') { if (PKTILT) DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') go(); }).catch(() => {}); }
  else go();
}
/* Gnister ut fra kortet i klassens farge (shiny: gull): flere jo bedre kortet og jo dyrere pakken. n = et fast antall (de mindre øyeblikkene). */
function pkSparks(el, e, t, n, col) {
  const o = $('#pko'); if (!o) return; const a = o.getBoundingClientRect(), b = el.getBoundingClientRect(), c = pkCls(e); n = n || 8 + c * 4 + t * 3 + (e.sh ? 6 : 0);
  pkCap(o, 'pk-spk', PKFXN); const w = document.createElement('div'); w.className = 'pk-spk'; w.style.cssText = `left:${Math.round(b.left - a.left + b.width / 2)}px;top:${Math.round(b.top - a.top + b.height / 2)}px;--sc:${col || (e.sh ? 'var(--gold)' : `var(--r${c})`)}`;
  w.innerHTML = Array.from({ length: n }, (_, k) => { const g = k / n * 6.283 + Math.random() * 0.4, d = 70 + Math.random() * (60 + t * 22); return `<i style="--dx:${Math.round(Math.cos(g) * d)}px;--dy:${Math.round(Math.sin(g) * d)}px;--z:${(0.6 + Math.random() * 0.9).toFixed(2)};animation-delay:${(Math.random() * 0.08).toFixed(2)}s"></i>`; }).join('');
  o.appendChild(w); setTimeout(() => w.remove(), 1400);
}
function pkQuake(k) { const o = $('#pko'); if (!o) return; o.classList.remove('quake', 'quake2'); void o.offsetWidth; o.classList.add(k > 1 ? 'quake2' : 'quake'); setTimeout(() => { if (o.isConnected) o.classList.remove('quake', 'quake2'); }, 760); }
/* Lyset når noe rives opp eller smeller: et blink og stråler i fargen c. */
/* Krasjet 11.12: ett blink om gangen (det startes på nytt), ikke ett nytt lag over hele skjermen per pakke; og høyst PKFXN gnistskyer, én bølge og én konfetti. */
const PKFXN = 2, pkCap = (o, cls, n) => { const l = o.querySelectorAll(`:scope > .${cls}`); for (let i = 0; i <= l.length - n; i++) l[i].remove(); };
function pkFlash(c) { const o = $('#pko'); if (!o) return; let f = o.querySelector(':scope > .pk-flash'); if (f) { clearTimeout(f._t); f.remove(); } f = document.createElement('i'); f.className = 'pk-flash'; f.style.setProperty('--fc', c); o.appendChild(f); f._t = setTimeout(() => f.remove(), 950); }
/* Sjokkbølgen ut fra et kort (sm = den lille, for det mellomstore), konfettien over scenen og rykket i scenen: bare i de største øyeblikkene. */
function pkWave(el, col, sm) { const o = $('#pko'); if (!o || calm()) return; pkCap(o, 'pk-wave', 1); const a = o.getBoundingClientRect(), b = el.getBoundingClientRect(), w = document.createElement('i'); w.className = 'pk-wave' + (sm ? ' sm' : ''); w.style.cssText = `left:${Math.round(b.left - a.left + b.width / 2)}px;top:${Math.round(b.top - a.top + b.height / 2)}px;--wc:${col}`; o.appendChild(w); setTimeout(() => w.remove(), 900); }
function pkConf(col) { const o = $('#pko'); if (!o || calm()) return; pkCap(o, 'pk-conf', 1); const w = document.createElement('div'); w.className = 'pk-conf'; w.innerHTML = Array.from({ length: 30 }, (_, k) => `<i style="left:${(4 + Math.random() * 92).toFixed(1)}%;--d:${(Math.random() * 0.45).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg;--x:${Math.round(Math.random() * 90 - 45)}px;--c:${k % 3 ? col : '#fff'};--z:${(0.6 + Math.random() * 0.8).toFixed(2)}"></i>`).join(''); o.appendChild(w); setTimeout(() => w.remove(), 2500); }
function pkPunch() { const s = $('#pkst'); if (!s || calm()) return; s.classList.remove('punch'); void s.offsetWidth; s.classList.add('punch'); setTimeout(() => { if (s.isConnected) s.classList.remove('punch'); }, 520); }
/* Et treff i bunken: lyset samler seg i klassens farge, kortet løftes fram, og ordet står over bunken (w). soft = det mellomstore: ordet uten strålene. */
function pkHero(el, e, w, soft) {
  const o = $('#pko'), b = $('#pkbig'); if (!o || !b) return;
  o.style.setProperty('--hc', e.sh ? 'var(--gold)' : e.myst ? 'var(--r4)' : e.t >= 3 ? `var(--r${e.t})` : soft ? 'var(--acc)' : 'var(--gold)');
  if (w) { b.innerHTML = ''; const q = w.querySelector('.pk-hw'); if (q) q.remove(); w.insertAdjacentHTML('beforeend', `<b class="pk-hw${soft ? ' soft' : ''}" aria-hidden="true">${pkWord(e)}</b>`); } else b.innerHTML = `<b>${pkWord(e)}</b>`;
  o.classList.remove('bigr'); if (!soft) { void o.offsetWidth; o.classList.add('bigr'); el.classList.add('hero'); }
  if (e.sh === 1) { if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; shinyFx(el); }
  document.querySelectorAll('#pkst .pk-card.hero').forEach(x => { if (x !== el) x.classList.remove('hero'); });
  clearTimeout(pkHero.t); pkHero.t = setTimeout(() => { const q = $('#pko'); if (q) q.classList.remove('bigr'); el.classList.remove('hero'); }, 1700);
}
/* Alle kortene i pakken er sett (det sjeldneste ligger øverst i bunken): slutten (big = det siste kortet fikk et øyeblikk, som får stå ferdig). En gullpakke
   merkes her, når alle kortene er sett (pk7): lyden etter øyeblikket, og den teller som et helt show. */
function pkPackDone(big) {
  const X = U.pk, gold = pkGold(X.packs[X.i]);
  if (gold) { if (!X.demo) pkStat('l3'); X.tm.push(setTimeout(() => { if (U.pk === X) { pksSnd.gold(); buzz([20, 50, 20, 50, 60]); if (!calm()) pkFlash('var(--gold)'); } }, big ? 900 : 250)); }
  pkEnd();
}

/* ---------- Flere pakker: vifta, kaskaden og tellingen ---------- */
/* Én pakke i vifta rives. Pakkene er like, så innholdet følger rekkefølgen de rives i (X.i): pakken med det beste kortet er den siste. Kortene flyr ned til
   telleren. En gullpakke får sitt øyeblikk (gull, blink, ordet og lyden), og svaret er hvor lenge kaskaden skal vente på det. */
function pksTear(X, el) {
  if (!el || el.classList.contains('rip') || X.i >= X.packs.length) return 0;
  const i = el.dataset.i != null ? +el.dataset.i : X.i, q = X.i++, p = X.packs[i], n = X.packs.length, gold = pkIsGold(p, X.k), cm = calm(), t = pkTier(X), st = $('#pkst'), cnt = $('#pkscnt'), sg = X.plan.sig[i] || 0;
  X.ph = 'rip'; el.classList.add('rip'); pksSnd.rip(q, t); if (sg >= 2) { pksSnd.sigOpen(sg); if (!cm) { pkFlash(`var(--sg${sg})`); if (sg >= 3) pkQuake(1); } } if (sg && !cm) pkSparks(el, { t: 0 }, 0, [0, 8, 14, 22][sg], `var(--sg${sg})`); buzz(sg >= 3 ? [40, 30, 60] : q === n - 1 ? [20, 30, 40] : 10); $('#pkt').textContent = '';
  if (!cm) pkSparks(el, { t: 0 }, 0, gold ? 16 : 6, gold ? 'var(--gold)' : 'var(--pc)');
  if (gold) { el.classList.add('gold'); pksSnd.gold(); buzz([20, 50, 20, 50, 60]); if (!cm) pkFlash('var(--gold)'); pksWord('Golden pack', 'var(--gold)', 0.3); pksChip('gd', 'Golden pack'); if (!X.demo) pkStat('l3'); }
  if (st && cnt && !cm) { const a = st.getBoundingClientRect(), b = el.getBoundingClientRect(), c = cnt.getBoundingClientRect(), x = b.left - a.left + b.width / 2 - 8, y = b.top - a.top + b.height / 2 - 11;
    for (let k = 0; k < 3; k++) { const s = document.createElement('i'); s.className = 'pks-c' + (gold ? ' gd' : ''); s.style.cssText = `left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--dx:${(c.left - a.left + c.width / 2 - 8 - x).toFixed(0)}px;--dy:${(c.top - a.top + 20 - y).toFixed(0)}px;--r:${(k - 1) * 40}deg;--k:${k}`; st.appendChild(s); setTimeout(() => s.remove(), 700); } }
  X.tm.push(setTimeout(() => { if (U.pk !== X) return; X.cn += p.length; const b = $('#pkscn'); if (b) { b.textContent = X.cn; if (cnt) { cnt.classList.remove('tick'); void cnt.offsetWidth; cnt.classList.add('tick'); } } pksSnd.tick(q * 3); }, cm ? 0 : 260));
  const hold = gold && !cm ? PKB.gold : 0;
  if (X.i >= n) { if (!cm) pkQuake(1); if (!cm && t >= 2) pkFlash('var(--pc)'); pksSnd.ripEnd(t); X.tm.push(setTimeout(() => { if (U.pk === X) pksCount(X); }, (cm ? 120 : 520) + hold)); }
  return hold;
}
/* Fingeren gikk fra x0 til x1 over vifta: pakkene den krysset, rives. */
function pksCross(X, x0, x1) {
  if (!X || (X.ph !== 'fan' && X.ph !== 'rip')) return; const lo = Math.min(x0, x1), hi = Math.max(x0, x1);
  document.querySelectorAll('#pksfan .pks-p:not(.rip)').forEach(el => { const r = el.getBoundingClientRect(), c = r.left + r.width / 2; if (c >= lo - 14 && c <= hi + 14) pksTear(X, el); });
}
/* Kaskaden går av seg selv (et trykk, eller fingeren slapp): resten rives én og én, så hele rivingen tar budsjettet (plan.t.rip, 2,5 s for ti). */
function pksAuto(X) {
  if (!X || (X.ph !== 'fan' && X.ph !== 'rip') || X.auto1) return; X.auto1 = 1; X.ph = 'rip';
  const n = X.packs.length, gap = calm() ? 50 : Math.max(90, X.plan.t.rip / n);
  const next = () => { if (U.pk !== X || X.ph !== 'rip') return; const el = document.querySelector('#pksfan .pks-p:not(.rip)'); if (!el) return; const hold = pksTear(X, el); if (X.i < n) X.tm.push(setTimeout(next, gap + hold)); };
  next();
}
/* Ordet over scenen (gullpakken og hele showet blant treffene). y = hvor høyt i scenen (0–1). */
function pksWord(txt, col, y) {
  const st = $('#pkst'); if (!st) return; let b = $('#pksw'); if (!b) { b = document.createElement('b'); b.id = 'pksw'; b.className = 'pks-word'; b.setAttribute('aria-hidden', 'true'); st.appendChild(b); }
  b.textContent = txt; b.style.setProperty('--hc', col); b.style.top = `${Math.round((y == null ? 0.1 : y) * 100)}%`; b.classList.remove('wgo'); void b.offsetWidth; b.classList.add('wgo');
}
function pksChip(cls, txt) { const c = $('#pkschips'); if (c) c.insertAdjacentHTML('beforeend', `<span class="pks-chip ${cls}">${txt}</span>`); }
/* TELLINGEN: vifta er borte, tallet står midt på, og brikkene kommer én og én: nye arter, og duplikatene. Står valget i Team › Duplicates på (S.dauto),
   selges de vanlige duplikatene her (treffene vurderes i sammendraget, som før), og brikka sier hvor mange og for hvor mye. Så treffene. */
async function pksCount(X) {
  const st = $('#pkst'), all = X.packs.reduce((a, p) => a.concat(p), []), hitS = new Set(X.plan.hits.map(h => h.e)), cm = calm();
  X.ph = 'cnt'; if (st) st.classList.add('cnt');
  document.querySelectorAll('#pksfan .pks-p').forEach(p => p.remove());   /* krasjet 11.12: de revne pakkene (folie, skygge og animasjon) skal ikke stå igjen usynlige */ { const b = $('#pkscn'); if (b) b.textContent = all.length; }
  if (!X.demo) {
    all.forEach(e => { if (!e.myst) S.seen[e.id] = 1; });
    if (pkPickOn()) { const keep = packKeepers(all.filter(pkMine)), dup = all.filter(e => pkMine(e) && !keep.has(e) && !hitS.has(e));
      if (S.dauto && dup.length) { const r = releaseEncs(dup); if (r.n) X.auto = r; } else X.dup = dup.length; }
    save(true);
  }
  const chips = [X.plan.nw ? ['nw', `${X.plan.nw} new`] : null, X.auto ? ['sl', `${X.auto.n} sold · +${nb(X.auto.v)}`] : X.dup ? ['sl', `${X.dup} ${X.dup === 1 ? 'duplicate' : 'duplicates'}`] : null].filter(Boolean), gap = cm ? 60 : Math.min(330, (X.plan.t.cnt - 300) / Math.max(1, chips.length));
  await pkWait(X, cm ? 60 : 260, 1);
  for (let i = 0; i < chips.length; i++) { if (U.pk !== X || X.ph !== 'cnt') return; pksChip(chips[i][0], chips[i][1]); if (chips[i][0] === 'sl' && X.auto) sfx.sell(); else pksSnd.chip(i); await pkWait(X, gap, 1); }
  if (U.pk !== X || X.ph !== 'cnt') return;
  await pkWait(X, cm ? 60 : Math.max(120, X.plan.t.cnt - 260 - chips.length * gap), 1);
  if (U.pk !== X || X.ph !== 'cnt') return;
  $('#pkn').textContent = [`${all.length} cards`, X.plan.nw ? `${X.plan.nw} new` : '', X.auto ? `${X.auto.n} sold` : ''].filter(Boolean).join(' · ');
  pksHits(X);
}
/* ---------- Flere pakker: treffene ---------- */
/* Treffene ligger i rader med baksiden opp, og snus ett og ett fra det laveste nivået til det høyeste (plan.hits). Uten treff går det rett til sammendraget. */
function pksHits(X) {
  const st = $('#pkst'), H = X.plan.hits; if (!st) return;
  if (!H.length) { X.ph = 'hits'; return void pkWait(X, calm() ? 100 : X.plan.t.end, 1).then(() => { if (U.pk === X && X.ph === 'hits') pkEnd(); }); }
  const c = H.length <= 4 ? H.length : H.length <= 10 ? 5 : H.length <= 18 ? 6 : 7;
  X.ph = 'hits'; st.className = 'pk-stage hits';
  st.innerHTML = `<div class="pks-grid" id="pksg" style="--c:${c}">${H.map((h, j) => `<span class="pks-h r${h.e.t}${h.e.sh ? ' shy' : ''} l${h.l}" style="--j:${j}"><span class="pk-in"><span class="pk-back"><i></i></span>${pkFront(h.e, 1)}</span></span>`).join('')}</div>`;
  $('#pkt').textContent = 'Tap to hurry';
  pksRun(X);
}
async function pksRun(X) {
  const H = X.plan.hits, g = $('#pksg'), dead = () => U.pk !== X || X.ph !== 'hits' || !g || !g.isConnected;
  await pkWait(X, calm() ? 60 : 300 + Math.min(400, H.length * 28));
  for (let j = 0; j < H.length; j++) { if (dead()) return; await pksReveal(X, H[j], g.children[j], j, j === H.length - 1, dead); }
  if (dead()) return; await pkWait(X, X.plan.t.end, 1);
  if (!dead()) pkEnd();
}
/* Ett treff snus. Det lille: kortet snus med en tone som stiger for hvert. Det mellomstore: ordet over kortet og noen gnister. Hele showet: kortet løftes
   fram midt på scenen, lyset samler seg med hjerteslag, og så smellet. Det siste treffet har trinnene på baksiden (h.st) når bryteren står på. */
async function pksReveal(X, h, el, j, last, dead) {
  const e = h.e, cm = calm(), c = pkCls(e), t = pkTier(X), o = $('#pko'), g = el.parentElement, st = $('#pkst');
  if (h.fast) { el.classList.add('on'); pksSnd.tick(j); setTimeout(() => pksFlat(el, e, 0), 450); return pkWait(X, PKB.fast); }
  const big = h.l >= 3, lift = !cm && (big || h.st > 0);
  if (big && !e.myst) { const f = el.querySelector('.pk-front'); if (f) f.outerHTML = pkFront(e); }   /* hele showet får den levende spriten (pks16) */
  if (lift) { const a = st.getBoundingClientRect(), b = el.getBoundingClientRect(); el.style.setProperty('--tx', `${(a.left + a.width / 2 - b.left - b.width / 2).toFixed(1)}px`); el.style.setProperty('--ty', `${(a.top + a.height / 2 - b.top - b.height / 2).toFixed(1)}px`); el.style.setProperty('--sc', ((big ? 178 : 132) / Math.max(1, b.width)).toFixed(3));
    g.classList.add('pksd'); el.classList.add('cur', 'lift'); await pkWait(X, 260); if (dead()) return; }
  for (let s = 0; s < h.st; s++) { el.dataset.st = s; pksSnd.step(s); buzz(10); await pkWait(X, cm ? PKB.step / 2 : PKB.step); if (dead()) return; }
  if (big) { const up = cm ? 150 : X.b3 ? 700 : 1300; X.b3 = 1;   /* fra det andre hele showet i samme åpning: kortere (pks16) */ if (o) { o.style.setProperty('--hc', pkOc(e)); o.classList.add('chg'); } el.classList.add('rise'); if (!cm) { pkRise(up / 1000 + 0.1, Math.min(4, t + 1), 0.5); pksSnd.heart(up); }
    await pkWait(X, up, 1); pkRiseOff(0.08); el.classList.remove('rise'); if (o) o.classList.remove('chg'); if (dead()) return; }
  if (big && !cm) { el.classList.add('hs'); await pkWait(X, 90); el.classList.remove('hs'); if (dead()) return; }   /* et kort frys før smellet */
  el.classList.add('on'); el.removeAttribute('data-st');
  let hold = PKB.hit + PKB.lv[h.l];
  if (h.l === 1) { el.classList.add('pop1'); pksSnd.pop(j); buzz(15); if (!cm) pkSparks(el, e, 0, 5); if (pkCry(e)) cry(e.id, 60, 0.2); }
  else if (h.l === 2) { el.classList.add('pop2'); el.insertAdjacentHTML('beforeend', `<b class="pks-lw" aria-hidden="true">${pkWord(e)}</b>`); pksSnd.pop2(c); buzz([30, 30, 40]); if (!cm) { pkSparks(el, e, 0, 12); pkWave(el, pkOc(e), 1); } if (pkCry(e)) cry(e.id, 120, 0.26); }
  else { pksSnd.big(c, e.sh, e.myst || e.lg); buzz([70, 40, 70, 40, 260]); if (!cm) { pkFlash(pkOc(e)); pkQuake(2); pkSparks(el, e, t); pkWave(el, pkOc(e)); pkConf(pkOc(e)); pkPunch(); if (o) { o.style.setProperty('--hc', pkOc(e)); o.classList.remove('bigr'); void o.offsetWidth; o.classList.add('bigr'); setTimeout(() => { if (o.isConnected) o.classList.remove('bigr'); }, 1700); } }
    pksWord(pkWord(e), pkOc(e), 0.06); if (e.sh === 1) shinyFx(el); if (pkCry(e)) cry(e.id, 280, 0.4); if (!X.demo) pkStat('l3');
    $('#pkt').textContent = e.myst ? 'Legendary · pack raid' : e.sh ? 'Shiny!' : ''; hold = cm ? 900 : hold - 1300 - 260 - 300 - 90; }
  await pkWait(X, hold, 1); if (dead()) return;
  if (lift) { el.classList.remove('lift'); g.classList.remove('pksd'); el.classList.remove('cur'); await pkWait(X, big ? 300 : 200); }
  if (big && !last) $('#pkt').textContent = 'Tap to hurry';
  pksFlat(el, e, big);
}
/* KRASJET (Jazz 11.12: «pakkene krasjer når man åpner flere packs om gangen, spesielt crown pack»; S.pkx r = 1 hos to venner: iPhone lastet siden på nytt).
   Mange snudde kort med 3D-lag, folie med blandingsmodus og levende sprite ble for mye minne for Safari. Et kort som er ferdig snudd, blir flatt (fl: ingen
   3D, ingen bakside, folien uten blanding), og den levende spriten fra hele showet byttes tilbake til stillbildet. */
function pksFlat(el, e, big) {
  if (!el || !el.isConnected) return;
  if (big && !e.myst) { const f = el.querySelector('.pk-front'); if (f) f.outerHTML = pkFront(e, 1); }
  el.classList.add('fl');
}

/* ---------- Slutten ---------- */
/* ETTERPÅ: Dex-telleren tikker opp for de nye artene, og vernet fylles som en ring (bare pakkene med vern: PKPITY). Ringen viser hvor nær garantien er;
   tallet i den er pakkene som er igjen. Kom det en i denne åpningen, starter ringen full og tømmes til det nye tallet. */
function pkAfter(X) {
  const el = $('#pkaft'); if (!el || X.aft || X.demo) return; X.aft = 1;
  const d1 = Object.keys(S.caught).filter(id => S.caught[id]).length, nw = Math.min(d1, X.plan.nw), c = PKPITY[X.k], pt = c ? pityOf(X.k) : null, n = X.packs.length, all = X.packs.reduce((a, p) => a.concat(p), []);
  if (!nw && !pt) return;
  const ring = (cls, tot, left, had, txt) => { const f1 = 1 - left / tot, f0 = had ? 1 : 1 - Math.min(tot, left + n) / tot; return `<span class="pks-ring ${cls}" data-f="${(f1 * 100).toFixed(1)}"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="bg" cx="22" cy="22" r="18"/><circle class="fg" cx="22" cy="22" r="18" pathLength="100" style="stroke-dasharray:${(f0 * 100).toFixed(1)} 100"/></svg><b class="tn">${left}</b><small>${tl(txt)}</small></span>`; };
  el.innerHTML = `<span class="pks-dex"><small>Pokédex</small><span><b class="tn" id="pksdx">${d1 - nw}</b>${nw ? `<i class="tn">+${nw}</i>` : ''}</span></span>${pt ? ring('lg', c.leg, pt.leg, all.some(e => e.myst), 'to a legendary') + (isFinite(pt.sh) ? ring('sh', c.sh * (typeof shPityM === 'function' ? shPityM() : 1), pt.sh, all.some(e => e.sh), 'to a shiny') : '') : ''}`;
  el.hidden = false;
  const cm = calm(), b = $('#pksdx');
  for (let i = 1; i <= nw; i++) setTimeout(() => { if (b && b.isConnected) { b.textContent = d1 - nw + i; b.classList.remove('tick'); void b.offsetWidth; b.classList.add('tick'); pksSnd.tick(8 + i * 3); } }, cm ? 0 : 350 + i * Math.min(160, 900 / nw));
  setTimeout(() => el.querySelectorAll('.pks-ring').forEach(r => { const f = r.querySelector('.fg'); if (f) f.style.strokeDasharray = `${r.dataset.f} 100`; }), cm ? 0 : 420);
}
/* Slutten. Én pakke: kortene blir stående. Flere: sammendraget med det beste først. X.rel = de som slippes (forslaget følger reglene for duplikater).
   v92 (Valg B) og pk4: kortene er alt i samlingen, og bare en legendarisk uten raid venter i gresset. live = kortene som fortsatt er dine (i samlingen, i gresset
   eller som pakke-raid), wild = de som venter i gresset («Catch them now»), rd = legendariske som venter som pakke-raid (pa1: «Face it now» tar den
   første; resten står på forsiden). X.nc = myntene for nye arter (openPacks). */
function pkEnd() {
  const X = U.pk, st = $('#pkst'); if (!X || !st) return; pkStop(X); X.ph = 'done'; { const o = $('#pko'); if (o) o.classList.remove('chg', 'bigr'); }
  if (!X.demo && S.pkv) { delete S.pkv; save(true); }   /* showet er sett (pks16) */
  const all = X.packs.reduce((a, p) => a.concat(p), []), n = X.packs.length;
  const tray = $('#pktray'), top = $('#pko .pk-top'), sum = n > 1 || !!X.pick; if (tray && sum) tray.hidden = true; if (top) top.hidden = true;
  if (sum && !pkPickOn()) X.fin = 1;
  /* Forslaget følger reglene for duplikatene (packKeepers, bare kortene som fortsatt er dine), også etter én pakke (dup3). Står valget i Team › Duplicates
     på (S.dauto), selges det med en gang (X.auto = det som ble solgt, også det tellingen solgte), og kortene som er solgt, er borte fra sammendraget (pkMine). */
  if (!X.rel) { const keep = X.demo || !pkPickOn() ? null : packKeepers(all.filter(pkMine)); X.rel = new Set(keep ? all.filter(e => !keep.has(e)) : []);
    if (S.dauto && !X.demo && !X.fin && !X.pick && X.rel.size) { const r = releaseEncs([...X.rel]), a0 = X.auto || { n: 0, v: 0 }; X.auto = { n: a0.n + r.n, v: a0.v + r.v }; X.rel = new Set(); X.fin = 1; if (r.n) sfx.sell(); } }
  if (!X.demo && !X.sv) { X.sv = 1; save(true); }
  const live = all.filter(e => X.demo || pkMine(e)), wild = X.demo ? [] : live.filter(e => S.pend.includes(e)), rd = X.demo ? [] : all.filter(e => e.pr && praidBy(e.pr));
  const best = all.reduce((a, x) => Math.max(a, x.t + (x.sh ? 2 : 0)), 0), nw = new Set(all.filter(pkNew).map(e => e.id)).size, cnt = f => live.filter(f).length;
  const lead = n === 1 && pkGold(X.packs[0]) ? 'Golden pack!' : best >= 4 ? 'What a pull!' : best >= 3 ? 'Great pack!' : '';
  const word = X.demo ? lead || 'An ordinary pack.'
    : [lead, rd.length ? `${rd.length} pack ${rd.length === 1 ? 'raid' : 'raids'}` : '', wild.length ? `${wild.length} to catch` : '', X.nc ? `+${nb(X.nc)} new species` : ''].filter(Boolean).join(' · ');
  if (sum) {
    const sorted = all.map((e, i) => [e, i]).filter(x => X.demo || pkMine(x[0])).sort((a, b) => pkQ(b[0]) - pkQ(a[0]));
    const bits = [`${live.length} ${live.length === 1 ? 'card' : 'cards'}`, nw ? `${nw} new` : '', cnt(e => e.myst) ? `${cnt(e => e.myst)} legendary` : '', cnt(e => !e.myst && e.t === 3) ? `${cnt(e => !e.myst && e.t === 3)} epic` : '', cnt(e => e.sh) ? `${cnt(e => e.sh)} shiny` : ''].filter(Boolean);
    st.className = 'pk-stage sum'; st.innerHTML = `<div class="pk-sum"><div class="pk-sh"><b>Your pull</b><span class="sm tn">${bits.join(' · ')}</span></div>
      <div class="pk-grid">${sorted.map(([e, i]) => pkMini(e, i, X.demo ? {} : X.fin ? { wild: S.pend.includes(e), raid: !!(e.pr && praidBy(e.pr)) } : { act: 'pktog', rel: X.rel.has(e) })).join('')}</div></div>`;
  }
  pkAfter(X);
  const rel = [...X.rel].filter(e => X.demo || pkMine(e)), val = rel.reduce((s, e) => s + encValue(e), 0);
  /* Én pakke med duplikater (dup3): de dempes i raden øverst, og ett trykk selger dem. Det som er solgt, står dempet i raden etterpå. */
  const one = !sum && !X.fin && !X.demo && rel.length > 0 && !wild.length && !rd.length;
  if (tray && !sum) [...tray.children].forEach((c, i) => c.classList.toggle('rel', !!all[i] && ((one && rel.includes(all[i])) || (!X.demo && !pkMine(all[i])))));
  const au = X.auto && X.auto.n ? tl('{n} sold · +{v}', { n: X.auto.n, v: nb(X.auto.v) }) : '', dot = (...a) => a.filter(Boolean).join(' · ');
  $('#pkt').textContent = X.demo ? word : sum && !X.fin ? (rel.length ? tl('Dimmed = duplicates. Tap to change.') : tl('Tap a card to sell it.'))
    : one ? dot(word, tl('Dimmed = duplicates.')) : live.length ? dot(word, au) : dot('All sold', au);
  $('#pka').innerHTML = X.demo ? `<button type="button" class="btn gold" data-a="pkdemo" data-k="${X.k}">Open another</button><button type="button" class="btn" data-a="pkdemo" data-k="${X.k}" data-n="10">Open ten</button><button type="button" class="btn nf" data-a="${U.pkFrom === 'odds' ? 'packlab' : 'lab'}">${U.pkFrom === 'odds' ? 'Back to the odds' : 'Back to the Sandbox'}</button>`
    : sum && !X.fin ? `${rel.length ? `<button type="button" class="btn gold" data-a="pkrel">Sell ${rel.length} for ${coinEl(val)}</button>` : ''}<button type="button" class="btn${rel.length ? ' nf' : ' gold'}" data-a="pkkeep">${rel.length ? 'Keep them all' : 'Done'}</button>`
    : one ? `<button type="button" class="btn gold" data-a="pkrel">Sell ${rel.length} for ${coinEl(val)}</button><button type="button" class="btn nf" data-a="pkdone">Done</button>`
    : `${rd.length ? `<button type="button" class="btn gold" data-a="pkraid" data-k="${rd[0].pr}">${rw('Fight now', 'Face it now')}</button>` : ''}${wild.length ? `<button type="button" class="btn${rd.length ? '' : ' gold'}" data-a="pkhunt">${wild.length === 1 ? 'Catch it now' : 'Catch them now'}</button>` : ''}${pkMore(X, !wild.length && !rd.length)}<button type="button" class="btn ${wild.length || rd.length || pkMore(X) ? 'nf' : 'gold'}" data-a="pkdone">${wild.length || rd.length ? 'Later' : 'Done'}</button>${!sum && pkPickOn() && live.some(e => !e.myst) ? '<button type="button" class="btn nf pk-lg" data-a="pkpick">Sell some for coins</button>' : ''}`;
}

/* pk10 (polish 15.12): står det flere pakker i My packs, kan neste runde åpnes rett fra sammendraget («Open 10 more», høyst PKGRP om gangen), så 77 pakker
   ikke blir åtte turer tilbake til butikken. Den billigste sorten først, som i My packs (myPacks). gold = knappen er den viktigste (ingenting å fange). */
function pkMore(X, gold) {
  if (!X || X.demo || typeof myPacks !== 'function') return '';
  const L = myPacks(); if (!L.length) return ''; const [k, c] = L[0], n = Math.min(PKGRP, c), P = PACKS[k];
  const t = k === X.k ? (n > 1 ? tl('Open {n} more', { n }) : tl('Open one more')) : `${tl('Open')} ${n} × ${esc(P.n)}`;
  return gold == null ? 'x' : `<button type="button" class="btn${gold ? ' gold' : ''}" data-a="mpopen" data-k="${k}" data-n="${n}">${t}</button>`;
}
if (typeof LNO !== 'undefined') for (const [k, v] of Object.entries({ 'Open {n} more': 'Åpne {n} til', 'Open one more': 'Åpne én til' })) if (LNO[k] == null) LNO[k] = v;
/* ---------- Handlingene (actReg, k0): de som har egen lyd, står i OWN i ui.js fra før (pack, pkopen, pkflip, pkhunt, pkrel) ---------- */
actReg({
  pack: el => { closeSheet(); const k = el.dataset.k, out = openPacks(k, Math.max(1, +el.dataset.n || 1)); if (!out) return toast(S.pend.length > PACKMAX ? 'Catch some of your waiting encounters first.' : 'Not enough coins.'); sfx.coin(); packShow(k, out); },
  /* Et trykk på pakken river den av seg selv, og et trykk på vifta starter kaskaden. Klikket rett etter et drag telles ikke (X.sw). */
  pkopen: () => {
    const X = U.pk, st = $('#pkst'); if (!X || !st || (X.sw && Date.now() - X.sw < 450)) return;
    if (X.packs.length > 1) return pksAuto(X);
    const pk = st.querySelector('.pk-pack'); if (pk && X.ph === 'pack') pkTearAuto(pk, 0);
  },
  /* Et trykk på bunken (pk6): det øverste kortet går, og det neste kommer fram. X.lk = en kort sperre etter et øyeblikk; X.sw = klikket etter et sveip
     telles ikke (sveipet har alt tatt kortet). */
  pkflip: () => { const X = U.pk; if (!X || (X.lk && Date.now() < X.lk) || (X.sw && Date.now() - X.sw < 450)) return; if (X.ph === 'pile') pkTake(-1); },
  /* «Open all» (pk5, pk6): resten av bunken går med en gang, og det sjeldneste blir liggende øverst. */
  pkall: () => pkAll(),
  pkskip: () => { const X = U.pk; if (!X || X.ph === 'done') return; pkStop(X); if (!X.demo) { pkStat('s10'); X.packs.forEach(p => p.forEach(e => { if (!e.myst) S.seen[e.id] = 1; })); save(true); } X.i = X.packs.length; pkEnd(); },
  pktog: el => { const X = U.pk; if (!X || X.fin || X.demo) return; const e = X.packs.reduce((a, p) => a.concat(p), [])[+el.dataset.k]; if (!e || e.myst) return; if (X.rel.has(e)) X.rel.delete(e); else X.rel.add(e); pkEnd(); },
  pkrel: () => { const X = U.pk; if (!X) return; const r = releaseEncs([...X.rel]); X.rel = new Set(); X.fin = 1; if (r.n) { sfx.sell(); toast(`${r.n} sold for ${nb(r.v)} coins.`); } pkEnd(); },
  pkkeep: () => { const X = U.pk; if (!X) return; X.rel = new Set(); X.fin = 1; pkEnd(); },
  pkpick: () => { const X = U.pk; if (!X) return; X.pick = 1; X.fin = 0; X.rel = null; pkEnd(); },
  pkdone: () => { pkStop(U.pk); U.pk = null; closeOv(); render(); },
  /* «Face it now» (pa1): pakke-raidet med en gang, på raidskjermen. */
  pkraid: el => { pkStop(U.pk); U.pk = null; praidScreen(+el.dataset.k); },
  /* Fang nå (v92): de store fra pakkene står først i gresset, så de møtes før det som ventet der fra før. */
  pkhunt: () => { const X = U.pk; pkStop(X); if (X && !X.demo) { const w = X.packs.reduce((a, p) => a.concat(p), []).filter(e => S.pend.includes(e)); if (w.length) { S.pend = w.concat(S.pend.filter(e => !w.includes(e))); save(true); } } U.pk = null; hunt('pk'); }   /* steg 7, 4b: et legendarisk kort går rett til filmen, ikke til enga */
});

/* ---------- DOUBLE OR NOTHING på skjermen (pks4; reglene: pkBet i game.js) ----------
   Fra arket til en pakke («Double or nothing · 50 %»). Pakkene som står på spill, ligger i en vifte under mynten, og stigen viser 1 → 2 → 4 → 8 → 16.
   Et kast er avgjort og lagret før mynten snurrer (pkBet), så det som vises, er bare visning. Kron: pakkene deler seg, med blink og konfetti. Mynt: de
   smuldrer. Du kan åpne dem når som helst («Open 4» går rett i showet), eller la dem ligge som gratispakker («Later»).
   U.pkb = { k, n = pakkene på spill (0 etter et tap), ph: idle | spin | lost }. */
function pkBetShow(k) {
  const P = PACKS[k]; U.pkb = { k, n: 1, ph: 'idle' };
  ov(`<div class="pko pkbo" id="pko" style="--pc:${P.c}">
    <div class="pk-top"><span class="pill tn">Double or nothing</span><span class="pill tn">${Math.round(PKBETP * 100)} % chance</span></div>
    <div class="pk-stage pkb-st" id="pkst"></div>
    <div class="pkb-lad" id="pkblad" aria-hidden="true"></div>
    <p class="sm" id="pkt" style="text-align:center" aria-live="polite"></p>
    <div class="acts" id="pka"></div></div>`, 'packov', P.c);
  pkBetDraw();
}
function pkBetDraw(msg) {
  const X = U.pkb, st = $('#pkst'); if (!X || !st) return; const P = PACKS[X.k], t = P.tr || 0, n = X.n, mid = (n - 1) / 2, sp = Math.min(9, 56 / Math.max(1, n)), pct = Math.round(PKBETP * 100);
  st.innerHTML = `<div class="pkb-coinw"><span class="pkb-coin${X.ph === 'lost' ? ' tl' : ''}" id="pkbcoin"><b class="h">×2</b><b class="t">0</b></span></div>
    <div class="pks-fan pkb-fan" style="--n:${Math.max(1, n)}">${Array.from({ length: n }, (_, i) => `<span class="pks-p t${t}" style="left:calc((100% - 64px)*${(n > 1 ? i / (n - 1) : 0.5).toFixed(4)});--a:${((i - mid) * sp).toFixed(1)}deg;--y:${Math.round(Math.pow(Math.abs(i - mid), 1.7) * (n > 10 ? 1 : 2.2))}px;--i:${i}"><span class="pk-ic pt${t}"><i></i><s class="pk-foil" aria-hidden="true"></s></span></span>`).join('')}</div>
    <div class="pks-cnt pkb-n"><b class="tn" id="pkbn">${n}</b><span>${n === 1 ? 'pack' : 'packs'}</span></div>`;
  $('#pkblad').innerHTML = [1, 2, 4, 8, 16].filter(v => v <= PKBETMAX).map(v => `<i class="${v === n ? 'on' : v < n ? 'was' : ''}">${v}</i>`).join('<s></s>');
  const max = n >= PKBETMAX, lost = X.ph === 'lost', why = lost ? pkBetWhy(X.k) : '', free = !!(S.fpk && S.fpk[X.k] > 0);
  $('#pkt').textContent = msg || (lost ? 'Tails.' : max ? `Max ${PKBETMAX}. Open them!` : `Heads: ${n * 2} · Tails: 0`);
  $('#pka').innerHTML = lost ? `${why ? '' : `<button type="button" class="btn gold" data-a="pkbet" data-k="${X.k}">Try again · ${free ? 'free pack' : nb(P.p)}</button>`}<button type="button" class="btn nf" data-a="pkbdone">Close</button>`
    : `${max ? '' : `<button type="button" class="btn gold" data-a="pkbflip">${n === 1 ? 'Flip the coin' : `Flip: ${n * 2} or nothing`}</button>`}<button type="button" class="btn${max ? ' gold' : ''}" data-a="pkbopen">${n === 1 ? 'Open it' : `Open ${n}`}</button><button type="button" class="btn nf" data-a="pkbdone">Later</button>`;
}
function pkBetFlip() {
  const X = U.pkb; if (!X || X.ph !== 'idle' || X.n < 1 || X.n >= PKBETMAX) return;
  const r = pkBet(X.k, X.n); if (!r) return toast('That cannot be staked now.');   /* avgjort og lagret før mynten snurrer */
  const cm = calm(), coin = $('#pkbcoin'), ms = cm ? 300 : 2100; X.ph = 'spin';
  $('#pka').innerHTML = ''; $('#pkt').textContent = '';
  if (coin) { coin.style.setProperty('--end', `${r.win ? 1800 : 1980}deg`); coin.classList.remove('spin', 'won'); void coin.offsetWidth; coin.classList.add('spin'); }
  if (!cm) { pkRise(ms / 1000, 2, 0.55); pksSnd.toss(ms, ms * 0.82 / 1000); }
  buzz([10, 60, 10, 60, 10]);
  setTimeout(() => {
    if (U.pkb !== X) return; pkRiseOff(0.08);
    if (r.win) {
      X.n = r.n; X.ph = 'idle'; pksSnd.win(); buzz([40, 30, 40, 30, 160]); pkBetDraw(X.n >= PKBETMAX ? '' : `Heads! ${X.n} packs`);
      const c2 = $('#pkbcoin'), f = document.querySelector('.pkb-fan'); if (c2) c2.classList.add('won');
      if (!cm) { pkFlash('var(--gold)'); pkConf('var(--gold)'); pkQuake(1); if (f) { f.classList.add('split'); pkSparks(f, { t: 0 }, 2, 18, 'var(--gold)'); pkWave(f, 'var(--gold)'); } }
    } else {
      X.n = 0; X.ph = 'lost'; pksSnd.lose(); buzz(220);
      const f = document.querySelector('.pkb-fan'); if (f && !cm) { f.classList.add('dust'); $('#pkt').textContent = 'Tails.'; setTimeout(() => { if (U.pkb === X) pkBetDraw(); }, 750); } else pkBetDraw();
    }
  }, ms);
}
actReg({
  pkbet: el => { const k = el.dataset.k, why = pkBetWhy(k); closeSheet(); if (why) return toast(why === 'coins' ? 'Not enough coins.' : why === 'lock' ? 'That pack is still locked.' : 'Not yet.');
    const paid = !(S.fpk && S.fpk[k] > 0); if (!pkBetStart(k)) return; if (paid) sfx.coin(); if (U.pkb && $('#pkblad')) { U.pkb = { k, n: 1, ph: 'idle' }; pkBetDraw(); } else pkBetShow(k); },
  pkbflip: () => pkBetFlip(),
  pkbopen: () => { const X = U.pkb; if (!X || X.ph !== 'idle' || X.n < 1) return; const out = openPacks(X.k, X.n); U.pkb = null; if (!out) { closeOv(); render(); return toast('Catch some waiting encounters first. The packs are saved.'); } sfx.coin(); packShow(X.k, out); },
  pkbdone: () => { const X = U.pkb; U.pkb = null; closeOv(); render(); if (X && X.n > 0 && X.ph !== 'lost') toast(X.n === 1 ? 'Saved as a free pack.' : `${X.n} free packs saved.`); }
}, { own: ['pkbet', 'pkbflip', 'pkbopen'] });
/* ---------- Avsløringen som venter (pks16) ---------- */
/* Kortet i butikken og på Focus når et show ble avbrutt (S.pkv). Et trykk spiller showet av det lagrede trekket: kortene er de samme som i S.pend (samme
   innhold, så det som venter i gresset, telles riktig), og NEW står på artene som var nye da pakkene ble åpnet. Telleren (o1, o10) telles ikke igjen. */
function pkvCard() {
  const v = S.pkv, P = v && PACKS[v.k]; if (!P || !Array.isArray(v.packs) || !v.packs.length) return ''; const n = v.packs.length;
  return `<button type="button" class="card pkv" data-a="pkresume" style="--pc:${P.c}"><span class="pk-ic pt${P.tr || 0}"><i></i></span><span class="sp"><b>Packs to reveal</b><span class="sm tn">${n} ${P.n}${n > 1 ? 's' : ''} · tap to open</span></span></button>`;
}
/* ---------- MY PACKS (v146; Jazz 9.12: «en egen plass der det står "my packs"», «man starter alltid på de dårligste pakkene først») ----------
   Pakkene du eier (S.fpk: Frontier, gaver, double or nothing) samles øverst i Packs-fanen i butikken, i butikkens rekkefølge etter prisen (dyreste nederst).
   Bare den billigste sorten kan åpnes: «X × pakke», med «Open all» og «One by one». Når den er tom, er neste sort klar. Et show har høyst PKGRP pakker, så
   mange Frontier-pakker ikke legger hundrevis av kort i minnet på en gang (iPhone laster siden på nytt); resten står igjen med tallet. Showet går gjennom
   vernet fra v144 (S.pkv settes i packShow), og venter et avbrutt show, må det ses før noe nytt åpnes. */
const PKGRP = 10;
const myPacks = () => Object.keys(S.fpk || {}).filter(k => PACKS[k] && S.fpk[k] > 0).sort((a, b) => PACKS[a].p - PACKS[b].p).map(k => [k, S.fpk[k]]);
const myPacksN = () => myPacks().reduce((a, x) => a + x[1], 0);
function myPacksCard() {
  const L = myPacks(); if (!L.length) return '';
  const [k, n] = L[0], P = PACKS[k], one = n > PKGRP ? PKGRP : n, wait = !!S.pkv;
  const tiles = L.map(([q, m], i) => { const Q = PACKS[q]; return `<button type="button" class="mpk-t${i ? ' lk' : ' on'}" data-a="mptile" data-k="${q}" style="--pc:${Q.c}" aria-label="${m} × ${Q.n}${i ? ', opens after the ones before it' : ', open now'}"><span class="pk-ic pt${Q.tr || 0}"><i></i></span><b class="tn">×${m}</b><small>${Q.n.replace(/ Pack$/, '')}</small>${i ? '' : `<em>${tl('Now')}</em>`}</button>`; }).join('');
  return `<div class="card mpk" id="mypk"><div class="row mpk-h"><h2>${tl('My packs')}</h2><span class="sm tn">${myPacksN()} ${tl('to open')}</span></div>
    <div class="mpk-g">${tiles}</div>
    <div class="mpk-now" style="--pc:${P.c}"><span class="pk-ic pt${P.tr || 0}"><i></i></span><div class="sp"><b class="mpk-x tn">${n} × ${P.n}</b><span class="sm">${L.length > 1 ? tl('Weakest first. The better ones open after these.') : tl('Your last kind of pack.')}${n > PKGRP ? ' ' + tl('Open all goes {n} at a time.', { n: PKGRP }) : ''}</span></div></div>
    ${wait ? `<p class="sm au">${tl('Reveal the packs waiting above first.')}</p>` : ''}
    <div class="acts mpk-a"><button type="button" class="btn gold" data-a="mpopen" data-k="${k}" data-n="${one}"${wait ? ' disabled' : ''}>${n > 1 ? `${tl('Open all')} · ${one}` : tl('Open')}</button>${n > 1 ? `<button type="button" class="btn" data-a="mpopen" data-k="${k}" data-n="1"${wait ? ' disabled' : ''}>${tl('One by one')}</button>` : ''}<button type="button" class="btn nf" data-a="pinfo" data-k="${k}">${tl('Odds')}</button></div></div>`;
}
/* Åpner de n første av den billigste sorten (A.fpk på forsiden før v146 gjør det samme). */
function myPacksOpen(k, n) {
  const L = myPacks(); if (!L.length) return render();
  if (S.pkv) { snd('warn'); return toast(tl('Reveal the packs waiting first.')); }
  if (k !== L[0][0]) { snd('warn'); return toast(tl('Open your {n} first.', { n: `${L[0][1]} × ${PACKS[L[0][0]].n}` })); }
  n = Math.max(1, Math.min(PKGRP, +n || 1, L[0][1]));
  const out = openPacks(k, n); if (!out) { snd('warn'); return toast(tl('Catch some of your waiting encounters first.')); }
  sfx.coin(); render(); packShow(k, out);
}
actReg({
  mpopen: el => { closeSheet(); myPacksOpen(el.dataset.k, el.dataset.n); },
  mptile: el => { const L = myPacks(); if (L.length && el.dataset.k !== L[0][0]) { snd('warn'); toast(tl('Open your {n} first.', { n: `${L[0][1]} × ${PACKS[L[0][0]].n}` })); } },
  claim: () => { closeOv(); closeSheet(); U.tab = 'butikk'; U.shop = 'packs'; render(); setTimeout(() => { const e = $('#mypk') || $('.pkv'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); },
  pkresume: () => { const v = S.pkv; if (!v || !PACKS[v.k] || !Array.isArray(v.packs) || !v.packs.length) { delete S.pkv; save(true); return render(); }
    const pj = new Map(S.pend.map(x => [JSON.stringify(x), x])), cw = Object.assign({}, S.caught); (v.nw || []).forEach(id => { delete cw[id]; });
    const packs = v.packs.map(p => p.map(e => pj.get(JSON.stringify(e)) || e)); packs.cw = cw; packs.nc = v.nc || 0; sfx.coin(); packShow(v.k, packs, false, 1); }
}, { own: ['pkresume', 'mpopen', 'mptile', 'claim'] });
/* ---------- Ferdskriveren (pks20) ---------- */
/* Et show som går (ikke demo, ikke ferdig), skal bare ende i sammendraget. Lukker eller bytter noe annet ut overlegget, stoppes showet rent (trekket står i
   S.pkv som «Packs to reveal»), og S.pkx = { at, ph, why, st } husker hva som skjedde. r = 1: siden ble lastet på nytt midt i et show. */
function pkGuard(why) {
  const X = U.pk; if (!X || X.demo || X.ph === 'done' || U.pkIn) return;
  S.pkx = { at: new Date().toISOString(), ph: X.ph, why, n: X.packs.length, k: X.k, st: (new Error().stack || '').split('\n').slice(2, 8).map(x => x.trim()).join(' | ').slice(0, 700) };
  pkStop(X); U.pk = null; save(true);
  setTimeout(() => toast('The pack show stopped. Your packs wait under Packs to reveal.'), 400);
}
setTimeout(() => { try { if (S.pkv && PACKS[S.pkv.k] && !(S.pkx && S.pkx.at > (S.pkv.at0 || ''))) { S.pkx = { at: new Date().toISOString(), r: 1, n: S.pkv.packs.length, k: S.pkv.k }; save(true); } } catch (_) {} }, 1500);
