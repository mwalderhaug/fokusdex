'use strict';
/* Fokusdex – LAGET OG POKÉMON-VISNINGEN (v2-layout, del 1; Opus 15.12). LAYOUT_V2.md «Laget» og skissene 14–19: om kvelden er TEAM i byen et rom.
   Jazz 15.12: «Syns og laget kan være mer ryddig.» «pokemons i egne hyller var alt for rotete» «Trenger ikke å være sånn at ma må ha en "inne bakgrunn"»
   «Sykt viktig at overganger er smooth, ting henger sammen og gir intuitiv mening.»
   NØKKELEN lagOn(): townOn() og localStorage 'fokusdex.lag2' !== '0' (på som standard; ?lag2=0 slår av for siden, lagSet(0, 1) for enheten). Av: Team-fanen
   og det gamle kortet som i dag.
   ROMMET (#lgrom): et eget lag i body (z-index 30: over byen og flaten i town.js, under #ov, arket og toasten), uten faner og gjennomsiktig over flaten. Inn og
   ut går gjennom townRoom, townEnter og townBack (town.js). Skjermene ligger i en stabel (LG.st), og ‹ går ett steg tilbake; fra Team går den ut i byen.
   Hver skjerm har ‹ oppe til venstre, tittelen i Georgia midt på og en knapp til høyre; linja nederst (66 px) står på samme sted som byens linje og bytter
   bare innhold. Tallene i skissene er punkter på 390 × 844: skjermene med fast oppsett står i en sone på 646 punkter (fra under toppen til over linja,
   y 104–750 i skissene) som sentreres mellom toppen og linja, og krympes på lave skjermer (--lgk). Bredere enn 440 px: én kolonne på 440 px midt på.
   FIGURENE: figEl og figPre fra del 3 (typeof-vern). Reserven er en boks på w × h med spr() nederst på midten, skalert som regelen (min(tak, w/bw, h/bh)) når
   bildet er lastet; størrelsen huskes (LG.nat), så samme figur står riktig med en gang neste gang. Stjernene: strsEl/strsOf (del 3), ellers lgStars.
   Kommentarene er norske, appens tekst engelsk; norsk står i LNO-blokka nederst. Notatet: dev/steg7/v2/lay/del1.md. */

/* ---------- Nøkkelen ---------- */
let LGK = 1;
try { LGK = localStorage.getItem('fokusdex.lag2') === '0' ? 0 : 1; const q = typeof location !== 'undefined' ? location.search || '' : ''; if (/[?&]lag2=0(&|$)/.test(q)) LGK = 0; else if (/[?&]lag2=1(&|$)/.test(q)) LGK = 1; } catch (_) {}
const lagOn = () => !!LGK && typeof townOn === 'function' && townOn();
const LGROOM = { open: () => lagOpen(), get btn() { return tl('Open'); } };
function lagSet(v, keep) {
  LGK = v ? 1 : 0; if (keep) try { if (LGK) localStorage.removeItem('fokusdex.lag2'); else localStorage.setItem('fokusdex.lag2', '0'); } catch (_) {}
  if (typeof townRoom === 'function') { if (LGK) townRoom('team', LGROOM); else if (typeof TOWNROOMS !== 'undefined') delete TOWNROOMS.team; }
  return LGK;
}
if (LGK && typeof townRoom === 'function') townRoom('team', LGROOM);

/* ---------- Tilstanden ---------- */
/* st = stabelen ({ s: skjerm, u, l: lista du kom fra }), all = «All details» slipper monSheet gjennom, sh = et ark eller #ov står over rommet, sig = dataene skjermen
   ble tegnet med (lgRefresh tegner på nytt bare når de er endret), nat = bildestørrelsene (reserven), bx = Box (m: best/new/shiny, ty: typen, q: søket, so: søket
   er åpent, tyo: typeraden er åpen, sp: bare reservene, n: hvor mange som er tegnet, un: kopien av lagringen før salget), gs = valgt rad i Grow, mv = valgt plass
   i angrepene, ms = valgt forslag. */
const LG = { el: null, st: [], all: 0, sh: 0, obs: null, sig: '', nat: new Map(), bx: { m: 'best', ty: -1, q: '', so: 0, tyo: 0, sp: 0, n: 40, un: null }, gs: '', mv: -1, ms: -1 };
const lgCalm = () => typeof calm === 'function' && calm();
const lgTop = () => LG.st[LG.st.length - 1] || null;
const lgOpenQ = () => !!LG.el && !LG.el.hidden && LG.st.length > 0;

/* ---------- Småbitene ---------- */
const LGIC = { back: 'M15 5l-7 7 7 7', more: 'M6 12h.01M12 12h.01M18 12h.01', up: 'M12 19V6M6 11.5l6-6 6 6', chest: 'M4 10V8.5A3.5 3.5 0 0 1 7.5 5h9A3.5 3.5 0 0 1 20 8.5V10M4 10h16v8.5H4zM10.5 10v3h3v-3',
  swap: 'M5 9h12l-3-3.5M19 15H7l3 3.5', spark: 'M12 3c.8 5 2.8 7.2 8.5 9-5.7 1.8-7.7 4-8.5 9-.8-5-2.8-7.2-8.5-9C9.2 10.2 11.2 8 12 3z', plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18',
  search: 'M10.5 4.5a6 6 0 1 0 0 12 6 6 0 1 0 0-12zM15 15l5 5', ice: 'M12 4v16M5 8l14 8M19 8L5 16', bolt: 'M13 3L5.5 13.5H11L10 21l8-11h-5.6z', check: 'M5 12.5l4.5 4.5L19 7' };
const lgI = (k, s = 22, w = 2.2, fill) => `<svg class="lg-i" viewBox="0 0 24 24" width="${s}" height="${s}" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${k === 'more' ? 4 : w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${LGIC[k]}"/></svg>`;
const lgCoin = n => `<span class="lg-my tn"><i class="lg-coin"></i>${nb(n)}</span>`;
const lgEsc = s => typeof esc === 'function' ? esc(s) : String(s);
/* Typeikonene i rommet (Jazz 15.12: «de fargene på moves var aaaalt for dårlig … mer tydelig farger og mer ryddig symbol»): en skive i typens egen farge fra spillene
   (--k0–--k17 i lag.css) med et fylt symbol (LGTY, 24 × 24, egne tegninger: pakken har ingen typeikoner) i blekket: hvitt, eller mørkt blått på de lyse typene (LGINK),
   så kontrasten holder. Bare rommet bruker dem: tyIc, TYG og --t0–--t17 (Dex, kampen) er som før. */
const LGTY = ['M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17zM12 7.8a4.2 4.2 0 1 1 0 8.4a4.2 4.2 0 1 1 0-8.4z',
  'M4.35 11.2V6.65a1.65 1.65 0 0 1 3.3 0V11.2zM8.35 11.2V6.65a1.65 1.65 0 0 1 3.3 0V11.2zM12.35 11.2V6.65a1.65 1.65 0 0 1 3.3 0V11.2zM16.35 11.2V6.65a1.65 1.65 0 0 1 3.3 0V11.2zM4.35 11.9H19.65V16.6a3 3 0 0 1-3 3H7.35a3 3 0 0 1-3-3zM4.35 14.4h9.1a.4.4 0 0 1 0 .8h-9.1z',
  'M20.3 5.3C14.2 4.8 7.6 6.1 3.4 9.6c2.6.2 4.6.6 6 1.3-2.4.5-4.3 1.4-5.6 2.8 2.6 0 4.8.3 6.4 1-1.7.8-3 1.9-3.8 3.4 4.6.5 8.7-.6 11.6-3.4 2.1-2 2.9-5.4 2.3-9.4z',
  'M12 2.8c-4 0-7.2 3.1-7.2 7.1 0 2.4 1.1 4.4 3 5.7V18a1.8 1.8 0 0 0 1.8 1.8h4.8a1.8 1.8 0 0 0 1.8-1.8v-2.4c1.9-1.3 3-3.3 3-5.7 0-4-3.2-7.1-7.2-7.1zM9.3 8.3a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM14.7 8.3a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM12 12.8l1 1.7h-2zM10.85 16.7h.75v3.1h-.75zM12.4 16.7h.75v3.1h-.75z',
  'M6.3 12.1C7.5 9 9.6 7.1 12 7.1s4.5 1.9 5.7 5zM5.2 13.5h13.6l1.1 2.7H4.1zM3.6 17.5h16.8l.9 2.3H2.7z',
  'M8.2 4.2h7.4l5 5.6-1.6 8.3-6.6 2.3-6.8-2.4-2.1-7.3zM12 12.6l-4.7-2.5.45-.8 4.25 2.25 4.3-2.25.45.8zM11.6 12.4h.8v7.4h-.8z',
  'M12 8.1c3.5 0 6.3 2.8 6.3 6.2s-2.8 6.2-6.3 6.2-6.3-2.8-6.3-6.2 2.8-6.2 6.3-6.2zM11.6 8.1h.8v12.4h-.8zM8.9 11.9a1.4 1.4 0 1 0 0 2.8a1.4 1.4 0 1 0 0-2.8zM15.1 11.9a1.4 1.4 0 1 0 0 2.8a1.4 1.4 0 1 0 0-2.8zM12 4.5a3 3 0 0 1 3 3H9a3 3 0 0 1 3-3zM9.9 4.9L8.1 2.9l.7-.6 1.9 2.1zM14.1 4.9l1.8-2-.7-.6-1.9 2.1z',
  'M12 3.3c-4 0-7 3.1-7 7.3v9.9l2.35-1.7 2.3 1.7 2.35-1.7 2.35 1.7 2.3-1.7 2.35 1.7v-9.9c0-4.2-3-7.3-7-7.3zM9.6 9.1c-.9 0-1.5.9-1.5 2s.6 2 1.5 2 1.5-.9 1.5-2-.6-2-1.5-2zM14.4 9.1c-.9 0-1.5.9-1.5 2s.6 2 1.5 2 1.5-.9 1.5-2-.6-2-1.5-2z',
  'M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9zM12 8.4a3.6 3.6 0 1 0 0 7.2a3.6 3.6 0 1 0 0-7.2z',
  'M12.3 2.6c.5 3.1 2.4 4.7 4.1 6.5 1.6 1.7 2.8 3.6 2.8 6.1 0 3.8-3.1 6.3-7.2 6.3s-7.2-2.5-7.2-6.3c0-2.4 1.1-4.3 2.7-5.7.2 1.6 1 2.9 2.3 3.6-.5-3.8 1.4-7.2 2.5-10.5zM12 13.4c.8 1.2 2.3 2.1 2.3 3.9 0 1.4-1 2.4-2.3 2.4s-2.3-1-2.3-2.4c0-1.6 1.4-2.6 2.3-3.9z',
  'M12 2.8c3.3 4.3 6.6 7.9 6.6 11.7a6.6 6.6 0 0 1-13.2 0c0-3.8 3.3-7.4 6.6-11.7zM8.6 14.3c0 1.9 1.2 3.6 3 4.2l-.35 1c-2.3-.8-3.75-2.8-3.75-5.2z',
  'M19.6 4.4C11.3 4.1 5.6 8 5.1 15.4c-.1 1.3 0 2.6.4 3.8l1.4-1.5c1.1.4 2.3.5 3.6.4 6.6-.8 9.3-6.6 9.1-13.7zM7.4 17.9l8.4-8.6.7.7-8.4 8.6z',
  'M13.8 2.5L5.6 13.6h5.6L9.8 21.5l8.6-11.6h-5.7z',
  'M2.6 12C5 7.8 8.3 5.6 12 5.6s7 2.2 9.4 6.4c-2.4 4.2-5.7 6.4-9.4 6.4S5 16.2 2.6 12zM12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM12 10.1a1.9 1.9 0 1 0 0 3.8a1.9 1.9 0 1 0 0-3.8z',
  'M10.95 3.1L10.95 20.9L13.05 20.9L13.05 3.1zM19.18 6.64L3.77 15.54L4.82 17.36L20.23 8.46zM20.23 15.54L4.82 6.64L3.77 8.46L19.18 17.36zM11.38 17.18L13.83 19.81L15.08 18.65L12.62 16.02zM11.38 16.02L8.92 18.65L10.17 19.81L12.62 17.18zM7.2 14.05L6.15 17.49L7.77 17.99L8.83 14.55zM8.21 13.47L4.7 12.66L4.32 14.32L7.83 15.13zM7.83 8.87L4.32 9.68L4.7 11.34L8.21 10.53zM8.83 9.45L7.77 6.01L6.15 6.51L7.2 9.95zM12.62 6.82L10.17 4.19L8.92 5.35L11.38 7.98zM12.62 7.98L15.08 5.35L13.83 4.19L11.38 6.82zM16.8 9.95L17.85 6.51L16.23 6.01L15.17 9.45zM15.79 10.53L19.3 11.34L19.68 9.68L16.17 8.87zM16.17 15.13L19.68 14.32L19.3 12.66L15.79 13.47zM15.17 14.55L16.23 17.99L17.85 17.49L16.8 14.05z',
  'M10 20H5l-.05-1-1.65-.6 1.55-1.2-.05-1.2-1.7-1 1.6-1-.1-1.6C4.5 9.8 4 7.2 2.8 4.6 5.2 5.6 7.4 7 9 8.7c1.4-.5 2.8-.7 4.2-.6l7.8 2.2.2 1.9-6.6.5-1 .7 6 1-1.4 1.6-6.8.6c-.9 1-1.3 2.2-1.4 3.4zM15.2 9.4a.95.95 0 1 0 0 1.9a.95.95 0 1 0 0-1.9z',
  'M14.8 3.3a8.8 8.8 0 1 0 5.9 12.9A7.4 7.4 0 0 1 14.8 3.3z',
  'M11 3.6c.9 5.1 3.3 7.6 8.9 9.4-5.6 1.8-8 4.3-8.9 9.4-.9-5.1-3.3-7.6-8.9-9.4 5.6-1.8 8-4.3 8.9-9.4zM18.4 2.2c.3 1.6 1 2.4 2.6 2.9-1.6.5-2.3 1.3-2.6 2.9-.3-1.6-1-2.4-2.6-2.9 1.6-.5 2.3-1.3 2.6-2.9z'];
const LGINK = new Set([0, 1, 2, 5, 6, 8, 12, 14, 17]);   // Normal, Fighting, Flying, Rock, Bug, Steel, Electric, Ice, Fairy: mørkt blekk
const lgTy = (t, s) => t >= 0 && LGTY[t] ? `<span class="lg-ty${LGINK.has(t) ? ' dk' : ''}" style="--k:var(--k${t});--ts:${s}px" title="${TYN[t]}" role="img" aria-label="${TYN[t]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="${t === 14 ? 'nonzero' : 'evenodd'}" d="${LGTY[t]}"/></svg></span>` : '';
const lgFrame = () => new Promise(r => requestAnimationFrame(() => r()));

/* Toppen på hver skjerm: ‹ (44 × 44), tittelen og knappen til høyre (r). */
const lgHead = (t, r) => `<button type="button" class="lg-bk lg-a" data-a="lgbk" aria-label="${tl('Back')}">${lgI('back', 22, 2.6)}</button>${t ? `<h2 class="lg-tit lg-a">${t}</h2>` : ''}${r || ''}`;
/* Linja nederst: b = { i: ikonet, t: tittelen, s: underteksten, l: den lille over, x: et merke, b: { t, a, u, k, off } knappen }. */
const lgBarHtml = b => `<span class="lg-bic">${b.i || ''}</span><span class="lg-btx">${b.l ? `<small>${b.l}</small>` : ''}<b>${b.t}</b>${b.s ? `<em class="tn">${b.s}</em>` : ''}</span>${b.x || ''}`
  + (b.b ? `<button type="button" class="lg-bb" data-a="${b.b.a}"${b.b.u != null ? ` data-u="${b.b.u}"` : ''}${b.b.k != null ? ` data-k="${b.b.k}"` : ''}${b.b.off ? ' disabled' : ''}>${b.b.t}</button>` : '');

/* ---------- Rommet ---------- */
function lgRoot() {
  if (LG.el) { if (!LG.el.isConnected) document.body.appendChild(LG.el); return LG.el; }
  const e = document.createElement('div'); e.id = 'lgrom'; e.className = 'lg-rom'; e.hidden = true; e.setAttribute('role', 'region'); e.setAttribute('aria-label', tl('Team'));
  e.innerHTML = '<i class="lg-tone" aria-hidden="true"></i><i class="lg-tone lg-ice" aria-hidden="true"></i><div class="lg-bar" hidden></div><div class="lg-fly" aria-hidden="true"></div>';
  /* reserven for figurene: størrelsen settes når bildet er lastet (load bobler ikke, så den fanges på vei ned) */
  e.addEventListener('load', ev => { const t = ev.target; if (t && t.tagName === 'IMG' && t.closest && t.closest('.lgf')) lgFit(t); }, true);
  e.addEventListener('touchstart', () => {}, { passive: true });   /* så :active (trykklyset) virker på iPhone, som i dex.js */
  document.body.appendChild(e); LG.el = e;
  if (typeof lgGest === 'function') lgGest(e);
  return e;
}
/* Åpnes av townEnter når byen har gått inn (0,3 s): Team, med innholdet som toner inn (8 px opp, 0,18 s, rutene 20 ms etter hverandre). */
function lagOpen() {
  const e = lgRoot(), tw = document.querySelector('.town'), ln = tw && tw.querySelector('.tw-line');
  LG.st = [{ s: 'team' }]; LG.all = 0; LG.sh = 0; LG.gs = ''; LG.mv = LG.ms = -1; Object.assign(LG.bx, { so: 0, tyo: 0, sp: 0, un: null });
  e.querySelectorAll('.lg-scr').forEach(x => x.remove()); e.classList.remove('lg-out', 'lg-sh');
  e.classList.toggle('lg-solid', !(tw && tw.classList.contains('tw-rom')));   /* uten byen under (rommet åpnet uten flate): egen mørk bakgrunn */
  e.hidden = false; lgObserve(); lgPre();
  lgShow('in', { bar: ln && !ln.classList.contains('off') ? 'now' : 'fade' });   /* sto byens linje, tar rommets linje over på samme sted */
}
/* Ut: rommet toner seg ut på 0,2 s og kaller townBack() i det det starter (byen går tilbake og flaten toner ut under). */
function lgClose() {
  const e = LG.el; if (!e || e.hidden || e.classList.contains('lg-out')) return;
  LG.st = []; LG.all = 0; LG.bx.un = null; lgUnobserve();
  const done = () => { e.hidden = true; e.classList.remove('lg-out'); e.querySelectorAll('.lg-scr').forEach(x => x.remove()); const b = e.querySelector('.lg-bar'); b.hidden = true; b.innerHTML = ''; };
  if (lgCalm()) { done(); if (typeof townBack === 'function') townBack(); return; }
  e.classList.add('lg-out'); if (typeof townBack === 'function') townBack();
  clearTimeout(LG.ct); LG.ct = setTimeout(done, 210);
}
/* Arkene og #ov over rommet: når de lukkes, tegnes skjermen på nytt om dataene er endret (bytte, gjenstand, angrep, utvikling, salg, «All details»). */
function lgObserve() {
  if (LG.obs || typeof MutationObserver === 'undefined') return;
  const w = document.getElementById('sheet'), o = document.getElementById('ov'); if (!w) return;
  LG.obs = new MutationObserver(() => { const up = (w && !w.hidden) || (o && !o.hidden); if (up) { LG.sh = 1; return; } if (LG.sh) { LG.sh = 0; LG.all = 0; lgRefresh(); } });
  LG.obs.observe(w, { attributes: true, attributeFilter: ['hidden'] }); if (o) LG.obs.observe(o, { attributes: true, attributeFilter: ['hidden'] });
}
function lgUnobserve() { if (LG.obs) LG.obs.disconnect(); LG.obs = null; }

/* ---------- Skjermene ---------- */
/* LGV[s](top) = { h: HTML-en, bar: linja (null = ingen), ice: shiny-tonen, after(el): etter at den står i DOM-en }. */
const LGV = {};
const lgSig = () => { const t = lgTop(); try { return JSON.stringify([t && t.s, S.party.map(monBy), S.mons.length, S.coins, (S.items || {}).candy || 0, t && t.u != null ? monBy(t.u) : 0]); } catch (_) { return String(Math.random()); } };
/* how: 'in' (rommet åpnes), 'fade' (kryssfade 0,2 s), 'fly' (én figur flyr, LGFLY), 'slide' (sveip, o.dir), 'none' (på stedet). */
function lgShow(how, o = {}) {
  const e = LG.el, top = lgTop(); if (!e || !top || !LGV[top.s]) return;
  const V = LGV[top.s](top), old = [...e.querySelectorAll('.lg-scr:not(.lg-gone)')];
  const n = document.createElement('div'); n.className = 'lg-scr lg-' + top.s; n.innerHTML = V.h; e.insertBefore(n, e.querySelector('.lg-bar'));
  LG.sig = lgSig(); e.classList.toggle('lg-sh', !!V.ice); lgK(n);
  lgBarSet(V.bar, how === 'none' ? 'none' : o.bar || 'fade');
  if (V.after) V.after(n);
  old.forEach(x => x.classList.add('lg-gone'));
  if (how === 'none' || lgCalm()) { old.forEach(x => x.remove()); return; }
  if (how === 'in') { lgParts(n).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 180, delay: Math.min(i, 14) * 20, easing: 'ease-out', fill: 'backwards' })); old.forEach(x => x.remove()); return; }
  if (how === 'slide') {
    const d = o.dir || 1, ez = 'cubic-bezier(.2,.8,.2,1)';
    old.forEach(x => x.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-d * 48}px)` }], { duration: 250, easing: ez, fill: 'forwards' }).finished.then(() => x.remove(), () => x.remove()));
    n.animate([{ opacity: 0, transform: `translateX(${d * 48}px)` }, { opacity: 1, transform: 'none' }], { duration: 250, easing: ez });
    return;
  }
  if (how === 'fly' && typeof lgFly === 'function') return lgFly(old, n, o);
  old.forEach(x => x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease', fill: 'forwards' }).finished.then(() => x.remove(), () => x.remove()));
  n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease' });
}
/* Delene som toner inn hver for seg (toppen, rutene, flisene, radene); figurene følger delen de står i. */
const lgParts = n => [...n.querySelectorAll('.lg-a')];
/* Sonen på 646 punkter krympes når det er for lavt mellom toppen og linja (iPhone SE). */
function lgK(n) { const s = n && n.querySelector('.lg-stg'); if (!s || !LG.el) return; const h = s.clientHeight; if (h) LG.el.style.setProperty('--lgk', Math.min(1, h / 646).toFixed(3)); }
/* Linja: bytter bare innhold (0,15 s kryssfade); står byens linje der (now), er bakgrunnen der med en gang. */
function lgBarSet(b, how) {
  const bar = LG.el.querySelector('.lg-bar'), html = b ? lgBarHtml(b) : '', cur = bar.querySelector('.lg-bi:not(.lg-gone)');
  if (!b) { if (!bar.hidden && !lgCalm() && how !== 'none') bar.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150 }).finished.then(() => { if (!bar.querySelector('.lg-bi:not(.lg-gone)')) bar.hidden = true; }, () => {}); else bar.hidden = true; if (cur) cur.classList.add('lg-gone'); setTimeout(() => { bar.querySelectorAll('.lg-gone').forEach(x => x.remove()); }, 160); return; }
  if (cur && cur._h === html && !bar.hidden) return;
  const was = !bar.hidden; bar.hidden = false;
  const n = document.createElement('div'); n.className = 'lg-bi'; n.innerHTML = html; n._h = html; bar.appendChild(n);
  if (cur) cur.classList.add('lg-gone');
  if (lgCalm() || how === 'none') { bar.querySelectorAll('.lg-gone').forEach(x => x.remove()); return; }
  if (!was && how !== 'now') bar.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease' });
  n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease' });
  if (cur) cur.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: 'ease', fill: 'forwards' }).finished.then(() => cur.remove(), () => cur.remove());
}
/* Fram og tilbake i stabelen. */
function lgGo(nx, how, o) { LG.bx.un = null; LG.st.push(nx); lgShow(how || 'fade', o); }
function lgBack() {
  if (LG.st.length <= 1) return lgClose();
  const from = LG.st.pop(), to = lgTop(); LG.bx.un = null;
  lgShow(LGFLY[`${from.s}>${to.s}`] && from.u != null ? 'fly' : 'fade', { u: from.u });
}
/* Når et ark eller #ov lukkes: skjermer for en Pokémon som ikke finnes lenger (solgt), tas bort, og skjermen tegnes på nytt om noe er endret. */
function lgRefresh() {
  if (!lgOpenQ()) return;
  let n = 0; while (LG.st.length > 1 && lgTop().u != null && !monBy(lgTop().u)) { LG.st.pop(); n++; }
  if (!n && lgSig() === LG.sig) return;
  lgShow(n ? 'fade' : 'none');
}
const LGFLY = {};
addEventListener('resize', () => { if (lgOpenQ()) lgK(LG.el.querySelector('.lg-scr:not(.lg-gone)')); });

/* ---------- Figurene og stjernene ---------- */
/* figEl(id, o) fra del 3; reserven er en boks på w × h med spr() nederst på midten. */
function lgFig(m, w, h, cap, o = {}) {
  const q = { w, h, cap, sh: m.sh || 0, mega: m.mega || 0, lazy: o.lazy ? 1 : 0 };
  if (typeof figEl === 'function') return figEl(m.id, q);
  const so = { ani: 1, sh: m.sh, mega: m.mega, lazy: o.lazy }, L = spr(m.id, Object.assign({ urls: 1 }, so)), nt = L && L[0] ? LG.nat.get(L[0]) : null;
  let s = spr(m.id, so);
  if (nt) { const k = Math.min(cap, w / nt[0], h / nt[1]); s = s.replace(`src="${L[0]}"`, `src="${nt[2]}"`).replace('class="spr"', `class="spr ok" style="width:${Math.round(nt[0] * k)}px;height:${Math.round(nt[1] * k)}px"`); }
  return `<span class="fg lgf" style="width:${w}px;height:${h}px" data-c="${cap}" data-p="${L && L[0] ? L[0] : ''}">${s}</span>`;
}
function lgFit(im) {
  const b = im.closest('.lgf'); if (!b || !im.naturalWidth) return;
  const w = parseFloat(b.style.width), h = parseFloat(b.style.height), c = +b.dataset.c || 1, k = Math.min(c, w / im.naturalWidth, h / im.naturalHeight);
  im.style.width = Math.round(im.naturalWidth * k) + 'px'; im.style.height = Math.round(im.naturalHeight * k) + 'px';
  if (b.dataset.p) LG.nat.set(b.dataset.p, [im.naturalWidth, im.naturalHeight, im.currentSrc || im.src]);
}
/* figPre for laget (når byen vises og før et kort åpnes, så ingen figur dukker opp sent); reserven henter bildet og husker størrelsen. */
function lgPre(list) {
  const L = (list || (typeof S !== 'undefined' && S && S.party ? S.party.map(monBy) : [])).filter(Boolean);
  for (const m of L) {
    if (typeof figPre === 'function') { for (const [w, h, cap] of [[104, 84, 1.15], [216, 184, 2.6]]) try { figPre(m.id, { w, h, cap, sh: m.sh || 0, mega: m.mega || 0 }); } catch (_) {} continue; }
    const U0 = spr(m.id, { urls: 1, ani: 1, sh: m.sh, mega: m.mega }); if (!U0 || !U0[0] || LG.nat.has(U0[0])) continue;
    let i = 0; const im = new Image(); im.onload = () => LG.nat.set(U0[0], [im.naturalWidth, im.naturalHeight, im.src]); im.onerror = () => { if (++i < U0.length) im.src = U0[i]; }; im.src = U0[0];
  }
}
if (typeof window !== 'undefined') window.addEventListener('load', () => setTimeout(() => { try { if (lagOn() && S && S.started) lgPre(); } catch (_) {} }, 1500));
/* Stjernene: t = fem tegn, g (født, gull), s (trent, sølv), d (shiny, diamant), - (tom). */
function lgT(m) {
  if (typeof strsOf === 'function') return strsOf(m);
  const b = bornStars(m), n = Math.max(b, nowStars(m)), d = m.sh === 1;
  return Array.from({ length: 5 }, (_, i) => i < b ? (d ? 'd' : 'g') : i < n ? 's' : '-').join('');
}
function lgStars(m, s, g, t, nx) {
  t = t || lgT(m);
  if (typeof strsEl === 'function' && nx == null) return strsEl(t, s, g);
  const b = (t.match(/[gd]/g) || []).length, n = b + (t.match(/s/g) || []).length;
  return `<span class="strs lg-st${t.includes('d') ? ' dia' : ''}" style="--s:${s}px;--g:${g}px" role="img" aria-label="${tl('{b} of 5 stars', { b: n })}">${[...t].map((c, i) => `<i class="${c === 'g' ? 'on' : c === 'd' ? 'on dm' : c === 's' ? 'sv' : ''}${i === nx ? ' nx' : ''}"></i>`).join('')}</span>`;
}

/* ---------- Kan vokse ---------- */
const lgCan = m => !!m && (lvPlan(m, 100).to > m.lv || !trRec(m).same || (htOk(m) && htAllCost(m).n > 0));

/* ---------- Team (skisse 14) ---------- */
/* Seks like ruter (2 × 3), høyden delt likt mellom toppen og linja; navn, nivå og stjerner på samme linje i alle. Den som kan vokse, har pil og et svakt lys. */
function lgTile(m, i) {
  const g = lgCan(m);
  return `<button type="button" class="lg-tile lg-a${g ? ' opp' : ''}" data-a="lgmon" data-u="${m.u}" aria-label="${lgEsc(mName(m))}, Lv ${m.lv}">${i ? '' : `<small>${tl('Partner')}</small>`}<span class="lg-fig" data-u="${m.u}">${lgFig(m, 104, 84, 1.15)}</span><b>${lgEsc(mName(m))}</b><u class="tn">${g ? lgI('up', 15, 3.4) : ''}${m.lv}</u>${lgStars(m, 15, 2)}</button>`;
}
LGV.team = () => {
  const P = S.party.map(monBy).filter(Boolean), G = P.filter(lgCan);
  const add = P.length < 6 ? `<button type="button" class="lg-tile lg-add lg-a" data-a="lgadd0" aria-label="${tl('Add to the team')}">${lgI('plus', 30, 2.2)}</button>` : '';
  const bar = G.length === 1 ? { i: lgI('up', 25, 2.8), t: tl('{n} can grow', { n: lgEsc(mName(G[0])) }), b: { t: tl('Grow'), a: 'lggrow', u: G[0].u } }
    : G.length ? { i: lgI('up', 25, 2.8), t: tl('{n} can grow', { n: G.length }), b: { t: tl('Grow'), a: 'lggrowt' } } : { i: lgI('spark', 25, 1.9, 1), t: tl('Fully grown') };
  return { h: `<div class="lg-col">${lgHead(tl('Team'), `<button type="button" class="lg-kn lg-a" data-a="lgbox" aria-label="${tl('Box')}">${lgI('chest', 20, 1.9)}<b class="tn">${nb(S.mons.length)}</b></button>`)}<div class="lg-tg">${P.map(lgTile).join('')}${add}</div></div>`, bar };
};

/* ---------- Kortet (skisse 15, shiny 16) ---------- */
/* Nivåringen (SVG): fylt etter XP i nivået fra bunnen og med klokka, full på 100; gull med glød. Shiny er diamant (Jazz 15.12: «mer "diamant farge på"
   litt mer glinsende»): kald blåhvit med svake regnbuefarger, en hvit kant på innsiden og en glans som går rolig rundt den fylte delen (lag.css .lg-rsh,
   6 s per runde). Med «reduser bevegelse» står glansen stille oppe til venstre (midt på den fylte delen når den er kortere). */
function lgRing(r, w, f, cy, sh) {
  const s = r + w + 14, D2 = 2 * s, id = 'lgr' + (LG.rn = (LG.rn || 0) + 1), c = sh ? ['#ffffff', '#cdeeff', '#8fd0ff', '#f2faff', '#ffe0f1', '#bdefff', '#e4ddff', '#ffffff'] : ['#ffe9b0', '#f0a84a'];
  const C = 2 * Math.PI * r, F = Math.max(0, Math.min(1, f)), L = (F * C).toFixed(1), ri = r - w * 0.3, h = C * 0.075, o = -(Math.min(C * 0.375, F * C / 2) - h / 2);
  const arc = (sw, x, rr, st) => { const q = 2 * Math.PI * (rr || r); return `<circle cx="${s}" cy="${s}" r="${rr || r}" fill="none" stroke="${st || `url(#${id})`}" stroke-width="${sw}" stroke-linecap="${rr ? 'butt' : 'round'}" stroke-dasharray="${(F * q).toFixed(1)} ${q.toFixed(1)}"${x || ''}/>`; };
  const shn = (sw, op) => `<circle class="lg-rsh" cx="${s}" cy="${s}" r="${r}" fill="none" stroke="#fff" stroke-width="${sw}" stroke-linecap="round" opacity="${op}" stroke-dasharray="${h.toFixed(1)} ${(C - h).toFixed(1)}" stroke-dashoffset="${o.toFixed(1)}" style="--o:${(o - C).toFixed(1)}px"/>`;
  const dia = sh && F > 0 ? `${arc(1.2, ' opacity=".6"', ri, '#fff')}${F < 1 ? `<mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${D2}" height="${D2}">${arc(w * 2.4, '', 0, '#fff')}</mask>` : ''}<g${F < 1 ? ` mask="url(#${id}m)"` : ''}>${shn(w * 2.2, 0.26)}${shn(w * 0.75, 0.95)}</g>` : '';
  return `<svg class="lg-ring lg-a" style="left:calc(50% - ${s}px);top:${cy - s}px" width="${D2}" height="${D2}" viewBox="0 0 ${D2} ${D2}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1=".2" x2="1" y2=".8">${c.map((q, i) => `<stop offset="${(i / (c.length - 1)).toFixed(3)}" stop-color="${q}"/>`).join('')}</linearGradient><filter id="${id}g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${(w * 0.7).toFixed(1)}"/></filter></defs>`
    + `<circle cx="${s}" cy="${s}" r="${r}" fill="none" stroke="${sh ? 'rgba(10,18,52,.75)' : 'rgba(20,10,6,.55)'}" stroke-width="${w}"/>${f > 0 ? `<g transform="rotate(90 ${s} ${s})">${arc(w * 1.5, ` filter="url(#${id}g)" opacity="${sh ? '.7' : '.85'}"`)}${arc(w)}${dia}</g>` : ''}</svg>`;
}
const lgXpF = m => m.lv >= 100 ? 1 : (m.xp - xpAt(m.lv)) / Math.max(1, xpAt(m.lv + 1) - xpAt(m.lv));
const lgPrice = P => P.coins > S.coins ? tl('{n} coins short', { n: nb(P.coins - S.coins) }) : `<i class="lg-coin"></i>${nb(Math.max(0, P.coins))}${P.cd ? ` · ${tl('{n} Rare Candy', { n: P.cd })}` : ''}`;
LGV.card = t => {
  const m = monBy(t.u); if (!m) return LGV.team();
  const sh = m.sh === 1, ty = mTypes(m).filter(x => x >= 0), bs = bornStars(m), tr = Math.max(0, nowStars(m) - bs);
  const tx = sh ? `<b class="lg-ic">${tl('Shiny')}</b> · <b>${tl('{n} born', { n: bs })}</b>` : `<b class="lg-go">${tl('{n} born', { n: bs })}</b>${tr ? ` · <b class="lg-sv">${tl('{n} trained', { n: tr })}</b>` : ''}`;
  const gl = sh ? [[-125, 46, 22], [123, 26, 16], [143, 196, 24], [-143, 212, 14], [97, -16, 12], [-91, -8, 13], [-69, 60, 8], [106, 102, 9]].map(([x, y, z], i) => `<svg class="lg-gl lg-a" style="left:calc(50% + ${x - z}px);top:${y - z}px;animation-delay:${(-i * 1.7 % 4.8).toFixed(1)}s" width="${z * 2}" height="${z * 2}" viewBox="0 0 24 24" aria-hidden="true"><path fill="#f4fcff" d="${LGIC.spark}"/></svg>`).join('') : '';
  const it = m.item && typeof HELD !== 'undefined' && HELD[m.item] ? heldEl(m.item, '34px') : '<span class="lg-noit"></span>';
  return { ice: sh, bar: lgCardBar(m), h: `<div class="lg-col">${lgHead('', `<button type="button" class="lg-rb lg-a" data-a="lgmore" data-u="${m.u}" aria-label="${tl('More')}">${lgI('more', 22)}</button>`)}<div class="lg-stg lg-sw"><div class="lg-dz">
    ${lgRing(120, 10, lgXpF(m), 172, sh)}${gl}<span class="lg-fig lg-fc" data-u="${m.u}">${lgFig(m, 216, 184, 2.6)}</span><span class="lg-lv tn lg-a${sh ? ' sh' : ''}">Lv ${m.lv}</span>
    <div class="lg-mid lg-nm lg-a"><span>${lgEsc(mName(m))}</span>${ty.map(x => lgTy(x, 26)).join('')}</div><div class="lg-mid lg-cs lg-a">${lgStars(m, 36, 5)}</div><div class="lg-mid lg-bt lg-a">${tx}</div>
    <div class="lg-fl3"><button type="button" class="lg-a" data-a="lgmv" data-u="${m.u}"><span class="o">${m.mv.slice(0, 4).map(x => lgTy(MOVES[x][1], 22)).join('')}</span>${tl('Moves')}</button><button type="button" class="lg-a" data-a="lgitem" data-u="${m.u}"><span class="o">${it}</span>${tl('Item')}</button><button type="button" class="lg-a" data-a="lgpow" data-u="${m.u}"><span class="o tn lg-pw">${nb(pwOf(m))}</span>${tl('Power')}</button></div></div></div></div>` };
};
/* Linja på kortet: klar til å utvikle seg → Evolve; kan vokse → målet og prisen for alle tre (Grow åpner Grow, kjøper ingenting); ferdig → Make partner / Add to team. */
function lgCardBar(m) {
  if (evoOpts(m).some(o => o.ok)) return { i: lgI('spark', 25, 1.9, 1), t: tl('Ready to evolve'), b: { t: tl('Evolve'), a: 'lgevo', u: m.u } };
  if (lgCan(m)) { const P = lgPlan(m, 'all'); return { i: lgI('up', 25, 2.8), t: P.lv ? tl('Level {n}', { n: P.L.to }) : P.tr ? tl('Training') : tl('Stars'), s: lgPrice(P), b: { t: tl('Grow'), a: 'lggrow', u: m.u } }; }
  const inP = S.party.includes(m.u);
  return { i: lgI('spark', 25, 1.9, 1), t: tl('Fully grown'), b: S.party[0] === m.u ? null : inP ? { t: tl('Make partner'), a: 'lglead', u: m.u } : { t: tl('Add to team'), a: 'lgparty', u: m.u } };
}

/* ---------- Grow (skisse 17) ---------- */
/* Planen for én Pokémon: sel = 'all' (alle tre) eller 'lv', 'tr', 'st' (én rad). coins = det linja viser og kjøpet trekker; Rare Candy brukes først (lvPlan). */
function lgPlan(m, sel) {
  const L = lvPlan(m, 100), R = trRec(m), to = Math.max(m.lv, L.to), H = htAllCost(Object.assign({}, m, { lv: to })), on = k => sel === 'all' || sel === k;
  const lv = L.to > m.lv, tr = !R.same, st = H.n > 0 && (sel === 'st' ? htOk(m) : to >= HTLV);
  return { L, R, H, lv, tr, st, coins: (on('lv') && lv ? L.coins : 0) + (on('tr') && tr ? R.cost : 0) + (on('st') && st ? H.cost : 0), cd: on('lv') && lv ? L.cd : 0, n: [lv, tr, st].filter(Boolean).length };
}
function lgBuy(m, sel) {
  const P = lgPlan(m, sel), on = k => sel === 'all' || sel === k; if (!P.n || P.coins > S.coins || (typeof locked === 'function' && locked())) return 0;
  let k = 0; if (on('lv') && P.lv && buyLv(m, 100)) k++; if (on('tr') && P.tr && trRecGo(m)) k++; if (on('st') && P.st && htAll(m)) k++; return k;
}
LGV.grow = t => {
  const m = monBy(t.u); if (!m) return LGV.team();
  const sel = LG.gs || 'all', P = lgPlan(m, sel), on = k => sel === 'all' || sel === k, sh = m.sh === 1, A = lgPlan(m, 'all');
  const y = Object.assign({}, m, { lv: on('lv') && P.lv ? P.L.to : m.lv, ev: on('tr') && P.tr ? P.R.T.slice() : m.ev, ht: on('st') && P.st ? [1, 1, 1, 1, 1, 1] : m.ht }), p0 = pwOf(m), p1 = pwOf(y);
  const T = P.R.T, ts = T.reduce((a, b) => a + b, 0), tn = ts ? m.ev.reduce((a, v, i) => a + Math.min(v, T[i]), 0) / ts : 1, t0 = lgT(m), nx = A.st ? t0.indexOf('-') : -1;
  const dn = { lv: m.lv >= 100, tr: !A.tr, st: !A.st && !(A.H && A.H.n) };
  const row = (k, i, h, w, ok) => `<div class="lg-gr lg-a${LG.gs === k ? ' on' : ''}${ok ? '' : ' off'}" style="top:${290 + i * 108}px" data-a="lggs" data-k="${k}" role="button"><div><h3>${h}</h3>${w}</div><button type="button" class="lg-pl${!ok && dn[k] ? ' dn' : ''}" data-a="lggs" data-k="${k}" aria-label="${!ok && dn[k] ? tl('Fully grown') : tl('Grow')}"${ok ? '' : ' disabled'}>${!ok && dn[k] ? lgI('check', 22, 2.6) : lgI('plus', 24, 2.4)}</button></div>`;
  const rows = row('lv', 0, `${tl('Level')} <span class="tn">${m.lv}${A.lv ? ` <em>${lgI('up', 15, 3.2)} ${A.L.to}</em>` : ''}</span>`, `<div class="lg-sl"><i class="ny" style="width:${A.L.to}%"></i><i style="width:${m.lv}%"></i></div>`, A.lv)
    + row('tr', 1, `${tl('Training')} <i>${tl('Recommended')}</i>`, `<div class="lg-sl"><i class="ny" style="width:100%"></i><i style="width:${Math.round(tn * 100)}%"></i></div>`, A.tr)
    + row('st', 2, `${tl('Stars')}${!A.st && A.H.n ? ` <i>${tl('From Lv {n}', { n: HTLV })}</i>` : ''}`, `<span class="lg-gs">${lgStars(m, 31, 8, t0, nx)}</span>`, A.st && (sel !== 'st' || P.st));
  const one = { lv: P.lv ? tl('Level {n}', { n: P.L.to }) : '', tr: tl('Training'), st: tl('Stars') };
  const bar = !A.n ? { i: lgI('spark', 25, 1.9, 1), t: tl('Fully grown') } : { i: lgI('up', 25, 2.8), t: sel === 'all' ? (P.n === 3 ? tl('All three') : P.n === 2 ? tl('Both') : one[P.lv ? 'lv' : P.tr ? 'tr' : 'st']) : one[sel], s: lgPrice(P), b: { t: tl('Grow'), a: 'lgbuy', u: m.u, off: !P.n || P.coins > S.coins } };
  return { ice: sh, bar, h: `<div class="lg-col">${lgHead('', `<span class="lg-rt lg-a">${lgCoin(S.coins)}</span>`)}<div class="lg-stg"><div class="lg-dz">${lgRing(92, 10, lgXpF(m), 102, sh)}<span class="lg-fig lg-gfc" data-u="${m.u}">${lgFig(m, 170, 150, 2)}</span>
    <div class="lg-mid lg-gn tn lg-a"><span class="a" data-n="${p0}">${nb(p0)}</span>${p1 > p0 ? `${lgI('up', 23, 3.4)}<span class="b">${nb(p1)}</span>` : ''}</div>${rows}</div></div></div>` };
};
/* Etter kjøpet: tallet teller opp (0,4 s) og stjernene som ble trent, tennes én og én. */
function lgGrown(p0, t0) {
  const n = LG.el.querySelector('.lg-scr:not(.lg-gone) .lg-gn .a'); if (!n || lgCalm()) return; const p1 = +n.dataset.n, a = performance.now();
  if (p1 > p0) { const f = () => { const k = Math.min(1, (performance.now() - a) / 400); n.textContent = nb(p0 + (p1 - p0) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }; f(); }
  const st = LG.el.querySelectorAll('.lg-scr:not(.lg-gone) .lg-gs .strs > *'), t1 = lgT(monBy(lgTop().u));
  [...t1].forEach((c, i) => { if (c !== t0[i] && st[i]) st[i].animate([{ opacity: 0.2, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.18)', offset: 0.6 }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 120 + i * 110, easing: 'ease-out', fill: 'backwards' }); });
}
/* Grow for laget (flere kan vokse): hver med nivå før → etter og pris; totalen er teamPlan(), og knappen kjører trainTeam(). */
function lgTeamRows() {
  let cd = S.items.candy || 0; const cap = typeof lvCap === 'function' ? Math.min(100, lvCap()) : 100;
  return S.party.map(monBy).filter(Boolean).filter(lgCan).map(m => {
    const t = Math.max(m.lv, cap), need = Math.max(0, XPT[t] - m.xp), c = Math.min(cd, Math.floor(need / CANDYXP)); cd -= c; let p = need > 0 ? Math.ceil((need - c * CANDYXP) * TR2XPC) : 0;
    const R = trRec(m); if (!R.same) p += Math.max(0, R.cost); if (t >= HTLV) { const H = htAllCost(Object.assign({}, m, { lv: t })); if (H.n) p += H.cost; }
    return { m, to: t, p, tr: !R.same };
  });
}
LGV.growt = () => {
  const L = lgTeamRows(), T = teamPlan(), P = { coins: T.coins, cd: 0 };
  const rows = L.map(r => `<button type="button" class="lg-gt lg-a" data-a="lggrow" data-u="${r.m.u}"><span class="lg-fig" data-u="${r.m.u}">${lgFig(r.m, 72, 64, 1)}</span><span class="t"><b>${lgEsc(mName(r.m))}</b><span class="tn">${r.to > r.m.lv ? `Lv ${r.m.lv} <em>${lgI('up', 13, 3.2)} ${r.to}</em>` : r.tr ? tl('Training') : tl('Stars')}</span></span><span class="p tn">${lgCoin(r.p)}</span></button>`).join('');
  return { bar: L.length ? { i: lgI('up', 25, 2.8), t: tl('{n} can grow', { n: L.length }), s: lgPrice(P), b: { t: tl('Grow'), a: 'lgtrain', off: !T.n || T.coins > S.coins } } : { i: lgI('spark', 25, 1.9, 1), t: tl('Fully grown') },
    h: `<div class="lg-col">${lgHead(tl('Grow'), `<span class="lg-rt lg-a">${lgCoin(S.coins)}</span>`)}<div class="lg-gl2">${rows}</div></div>` };
};

/* ---------- Box (skisse 19) ---------- */
/* Bare figurene, fire i bredden; stjernene bare fra fire fødte og på shiny. Best (sterkest først), New (m.at), Shiny, Type og søk. Tegnes i biter på 40. */
function lgBoxList(sp) {
  const B = LG.bx; let L = sp ? dupes().slice() : S.mons.slice();
  if (!sp) {
    if (B.m === 'shiny') L = L.filter(m => m.sh === 1);
    if (B.ty >= 0) L = L.filter(m => mTypes(m).includes(B.ty));
    if (B.q) L = L.filter(m => (mName(m) + ' ' + D(m.id)[0] + ' ' + mTypes(m).filter(t => t >= 0).map(t => TYN[t]).join(' ')).toLowerCase().includes(B.q));
  }
  if (B.m === 'new' && !sp) return L.sort((a, b) => (b.at || 0) - (a.at || 0) || b.u - a.u);
  const pw = new Map(L.map(m => [m, pwOf(m)])); return L.sort((a, b) => pw.get(b) - pw.get(a));
}
const lgBxEmp = t => `<p class="lg-emp">${t.sp ? tl('No spare') : LG.bx.q || LG.bx.ty >= 0 ? tl('No match') : LG.bx.m === 'shiny' ? tl('No shiny yet') : tl('No match')}</p>`;
const lgCell = m => `<button type="button" class="lg-bc" data-a="lgmon" data-u="${m.u}" aria-label="${lgEsc(mName(m))}"><span class="lg-fig" data-u="${m.u}">${lgFig(m, 82, 74, 1.1, { lazy: 1 })}</span>${bornStars(m) >= 4 || m.sh === 1 ? lgStars(m, 14, 1) : ''}</button>`;
function lgBoxBar(t) {
  const B = LG.bx;
  if (t.sp) { if (B.un) return { i: lgI('check', 24, 2.6), t: tl('Sold {n}', { n: B.un.n }), s: `<i class="lg-coin"></i>+${nb(B.un.v)}`, b: { t: tl('Undo'), a: 'lgundo' } };
    const du = dupes(), v = du.reduce((a, m) => a + sellValue(m), 0); return du.length ? { i: lgI('swap', 24, 2.2), t: tl('{n} spare', { n: du.length }), s: `${tl('Sell')} · <i class="lg-coin"></i>${nb(v)}`, b: { t: tl('Sell'), a: 'lgsellsp' } } : { i: lgI('check', 24, 2.6), t: tl('No spare') }; }
  const n = dupes().length; return n ? { i: lgI('swap', 24, 2.2), t: tl('{n} spare', { n }), b: { t: tl('See'), a: 'lgsee' } } : { i: lgI('chest', 22, 1.9), t: tl('{n} in all', { n: nb(S.mons.length) }) };
}
LGV.box = t => {
  const B = LG.bx, L = LG.bl = lgBoxList(t.sp); B.n = Math.max(40, Math.min(B.n, L.length));
  const tyb = B.ty >= 0 ? `${lgTy(B.ty, 22)}${TYN[B.ty]}` : tl('Type');
  const head = t.sp ? lgHead(tl('Spare')) : B.so ? `${lgHead('')}<input class="lg-q lg-a" type="search" value="${lgEsc(B.q)}" placeholder="${tl('Name or type')}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${tl('Search')}"><button type="button" class="lg-rb lg-a" data-a="lgsq" aria-label="${tl('Close')}">${lgI('x', 20, 2.4)}</button>`
    : lgHead(tl('Box'), `<button type="button" class="lg-rb lg-a" data-a="lgsq" aria-label="${tl('Search')}">${lgI('search', 22, 2.2)}</button>`);
  const fa = t.sp ? '' : `<div class="lg-fa3 lg-a">${[['best', tl('Best')], ['new', tl('New')], ['shiny', tl('Shiny')]].map(([k, n]) => `<button type="button" class="${B.m === k ? 'on' : ''}" data-a="lgbf" data-k="${k}" aria-pressed="${B.m === k}">${n}</button>`).join('')}<button type="button" class="ty${B.ty >= 0 ? ' on' : ''}" data-a="lgbf" data-k="type" aria-pressed="${B.ty >= 0}">${tyb}</button></div>`
    + (B.tyo ? `<div class="lg-typ">${Array.from({ length: 18 }, (_, i) => `<button type="button" class="${B.ty === i ? 'on' : ''}" data-a="lgbt" data-k="${i}" aria-label="${TYN[i]}">${lgTy(i, 28)}</button>`).join('')}</div>` : '');
  return { bar: lgBoxBar(t), h: `<div class="lg-col${t.sp ? ' lg-spv' : ''}">${head}${fa}<div class="lg-bxg">${L.slice(0, B.n).map(lgCell).join('') || lgBxEmp(t)}</div></div>`,
    after: n => { const g = n.querySelector('.lg-bxg'), q = n.querySelector('.lg-q');
      if (g) g.addEventListener('scroll', () => { if (g.scrollTop + g.clientHeight > g.scrollHeight - 360 && B.n < LG.bl.length) { const a = B.n; B.n = Math.min(LG.bl.length, B.n + 40); g.insertAdjacentHTML('beforeend', LG.bl.slice(a, B.n).map(lgCell).join('')); } }, { passive: true });
      if (q) { q.addEventListener('input', () => { B.q = q.value.trim().toLowerCase(); B.n = 40; const L2 = LG.bl = lgBoxList(0); g.innerHTML = L2.slice(0, B.n).map(lgCell).join('') || lgBxEmp(t); g.scrollTop = 0; }); if (!q.value) setTimeout(() => q.focus(), 60); } } };
};

/* ---------- Angrepene (skisse 18) ---------- */
/* Styrkeprikkene: styrke × treffsikkerhet (fem ved 110); virkningen i ett ord. */
const lgDots = x => { const v = MOVES[x]; if (!v[4]) return 0; const p = (v[2] || 60) * (v[3] ? v[3] / 100 : 1); return p >= 110 ? 5 : p >= 90 ? 4 : p >= 70 ? 3 : p >= 50 ? 2 : 1; };
function lgEf(x) {
  const v = MOVES[x]; if (v[5] > 0 && v[4] > 0) return [lgI('bolt', 15, 1.6, 1), tl('first')];
  if (v[12] && v[12].length) { const self = v[6] === 7 || (v[6] !== 6 && v[17] === 1); if (self && v[12].some(q => q[1] > 0)) return [lgI('up', 15, 3), tl('power')]; if (!self && v[12].some(q => q[0] === 6 && q[1] < 0)) return [lgI('ice', 15, 2.2), tl('slows')]; }
  const A0 = { 1: 'paralyzes', 2: 'sleep', 3: 'freezes', 4: 'burns', 5: 'poisons', 6: 'confuses' }[v[7]]; if (A0) return ['', tl(A0)];
  return v[9] > 0 || (v[10] > 0 && !v[4]) ? ['', tl('heals')] : null;
}
const lgBeats = mv => { const out = []; for (let T = 0; T < 18; T++) if (mv.some(x => MOVES[x][4] > 0 && typeEff(MOVES[x][1], { ty: [T, -1] }) > 1)) out.push(T); return out; };
/* Det lengste ordet i navnet, målt i px på 16 px i appens skrift (--w): «Swap for»-flisene krymper skriften til ordet får plass (lag.css), så det aldri brytes
   midt i («Flamethrowe / r»). Huskes per navn. */
const LGW = new Map();
function lgWw(s) {
  let w = LGW.get(s); if (w != null) return w;
  try { const c = LGW.c || (LGW.c = document.createElement('canvas').getContext('2d')); c.font = `720 16px ${getComputedStyle(LG.el || document.body).fontFamily}`; w = Math.ceil(Math.max(...s.split(/[ -]/).map(x => c.measureText(x).width))); } catch (_) { w = s.length * 9; }
  LGW.set(s, w); return w;
}
const lgMvBox = (x, a, k, on) => { const v = MOVES[x], d = lgDots(x), e = lgEf(x); return `<button type="button" class="lg-mvb lg-a${LGINK.has(v[1]) ? ' dk' : ''}${on ? ' on' : ''}" data-a="${a}" data-k="${k}" style="--k:var(--k${v[1]});--w:${lgWw(v[0])}"><span class="u">${lgTy(v[1], 30)}<span class="lg-kr">${[0, 1, 2, 3, 4].map(i => `<i class="${i < d ? 'on' : ''}"></i>`).join('')}</span></span><span><h4>${lgEsc(v[0])}</h4>${e ? `<span class="lg-ef">${e[0]}${e[1]}</span>` : ''}</span></button>`; };
function lgSugs(m) {
  const a = suggestMoves(m).filter(x => !m.mv.includes(x)), pool = movesAt(m.id, m.lv).concat(typeof extraMoves === 'function' ? extraMoves(m) : []).filter((x, i, l) => l.indexOf(x) === i && !m.mv.includes(x) && !a.includes(x) && !(typeof DEADMV !== 'undefined' && DEADMV.has(x)));
  return a.concat(pool.sort((p, q) => lgDots(q) - lgDots(p))).slice(0, 3);
}
LGV.moves = t => {
  const m = monBy(t.u); if (!m) return LGV.team();
  const best = suggestMoves(m), bN = lgBeats(best).length, B = lgBeats(m.mv), same = best.length && best.every(x => m.mv.includes(x)) && m.mv.length === best.length;
  return { ice: m.sh === 1, bar: { i: lgI('spark', 25, 1.9, 1), t: tl('Best four'), s: same || bN === B.length ? tl('{n} types', { n: bN }) : tl('{n} types, now {m}', { n: bN, m: B.length }), b: same ? null : { t: tl('Pick'), a: 'lgpick', u: m.u } },
    h: `<div class="lg-col">${lgHead('')}<div class="lg-stg"><div class="lg-dz"><span class="lg-fig lg-mfc" data-u="${m.u}">${lgFig(m, 150, 130, 2)}</span>
    <div class="lg-mg">${m.mv.map((x, i) => lgMvBox(x, 'lgslot', i, LG.mv === i)).join('')}${Array.from({ length: Math.max(0, 4 - m.mv.length) }, (_, j) => j ? '<span class="lg-mve" aria-hidden="true"></span>'
      : `<button type="button" class="lg-mve lg-a${LG.mv === m.mv.length ? ' on' : ''}" data-a="lgslot" data-k="${m.mv.length}" aria-label="${tl('Empty')}">${lgI('plus', 26, 2.2)}</button>`).join('')}</div>
    <div class="lg-swf lg-a"><b>${tl('Swap for')}</b><button type="button" data-a="lgall" data-u="${m.u}">${tl('See all')}</button></div><div class="lg-sg">${lgSugs(m).map(x => lgMvBox(x, 'lgsug', x, LG.ms === x)).join('') || `<p class="lg-emp">${tl('No other moves yet')}</p>`}</div>
    <div class="lg-beat lg-a"><b>${tl('Beats')}</b><span${B.length && B.length <= 10 ? '' : ' class="w"'}>${B.map(x => lgTy(x, 28)).join('') || `<em>${tl('nothing yet')}</em>`}</span></div></div></div></div>` };
};
function lgMvSwap(m) {
  if (LG.mv < 0 || LG.ms < 0 || !m || m.mv.includes(LG.ms) || (typeof locked === 'function' && locked())) return;
  m.mv[LG.mv] = LG.ms; LG.mv = LG.ms = -1; save(); lgShow('none'); snd('ok');
}

/* ---------- Arkene over kortet ---------- */
function lgMore(m, re) {
  const inP = S.party.includes(m.u), h = `<h2 class="h" style="margin:0">${lgEsc(mName(m))}</h2><div class="stack lg-mo">
    <button type="button" class="btn wide" data-a="lgnick" data-u="${m.u}">${tl('Nickname')}</button>
    <button type="button" class="btn wide${m.fav ? ' pri' : ''}" data-a="lgfav" data-u="${m.u}" aria-pressed="${!!m.fav}">${icn('heart')} ${tl('Favourite')}</button>
    ${S.mons.length > 1 ? `<button type="button" class="btn wide" data-a="cmpw" data-u="${m.u}">${icn('scale')} ${tl('Compare')}</button>` : ''}${inP ? `<button type="button" class="btn wide" data-a="tsw" data-u="${m.u}">${icn('swap')} ${tl('Swap')}</button>` : ''}
    <button type="button" class="btn wide" data-a="lgparty" data-u="${m.u}"${inP && S.party.length < 2 ? ' disabled' : ''}>${inP ? tl('Take off the team') : tl('Add to the team')}</button>
    <button type="button" class="btn wide danger" data-a="lgsell" data-u="${m.u}"${S.mons.length > 1 ? '' : ' disabled'}>${tl('Sell for')} ${coinEl(sellValue(m))}</button>
    <button type="button" class="btn wide" data-a="lgdet" data-u="${m.u}">${tl('All details')}</button></div>`;
  re ? reSheet(h) : openSheet(h);
}
function lgPow(m) {
  const up = natUp(m.nat), dn = natDn(m.nat), ab = typeof abShow === 'function' ? abShow(m.id, m.mega) : null, sg = shinyGain(m);
  openSheet(`<h2 class="h" style="margin:0">${tl('Power')} <span class="tn">${nb(pwOf(m))}</span></h2><div class="card2 mc-s" style="--tc:var(--t${mTypes(m)[0]})">${hexEl(m)}
    <div class="mc-n"><b>${NAT[m.nat]}</b>${up !== dn ? `<span class="up">${icn('up')}${SN[up]}</span><span class="dn">${icn('dn')}${SN[dn]}</span>` : `<span>${tl('no stat up or down')}</span>`}</div>${szLine(m)}
    ${ab ? `<div class="mc-x"><span><b>${ab.n}</b> · ${ab.d}</span></div>` : ''}${sg ? `<div class="mc-x au">${icn('spark')}<span><b>${tl('Shiny')}</b> · +${nb(sg.sum)}</span></div>` : ''}</div>
    <div><div class="lab">${tl('Base stats of the species')}</div>${bstEl(m.id, m.mega, 0)}</div><button type="button" class="btn wide" data-a="close">${tl('Close')}</button>`);
}
function lgEvolve(m, to) {
  const from = m.id; if (!evolve(m, to)) return;
  closeSheet(); lgShow('none'); evoShow(m, from);
}
/* Kroken i monSheet (ui.js): mens rommet står, lukker den arket og viser eller oppdaterer kortet for m (Back fra heldSheet og movePick, Save moves,
   utviklingen). «All details» slipper monSheet gjennom (LG.all) til arket lukkes. */
function lagMon(m) {
  if (!m || !lgOpenQ() || LG.all) return false;
  try { closeSheet(); } catch (_) {}
  const i = LG.st.findIndex(x => x.s === 'card' && x.u === m.u);
  if (i >= 0) { const cut = LG.st.length - 1 - i; LG.st.length = i + 1; lgShow(cut ? 'fade' : 'none'); }
  else { const t = lgTop(), l = t && t.l && t.l.includes(m.u) ? t.l : [m.u]; lgGo({ s: 'card', u: m.u, l }, 'fade'); }
  return true;
}
/* ---------- Overgangene ---------- */
/* Én figur flyr (Team ↔ kortet, kortet ↔ Grow og angrepene): figuren på den nye skjermen løftes over alt (.lg-fly), starter der den gamle sto og glir på plass
   (0,32 s, cubic-bezier(.2,.8,.2,1)), mens resten av den gamle toner ut (0,15 s) og resten av den nye toner inn. Bare transform og opacity. Står ikke bildet
   klart innen 160 ms, blir det en vanlig kryssfade. */
Object.assign(LGFLY, { 'team>card': 1, 'card>team': 1, 'card>grow': 1, 'grow>card': 1, 'card>moves': 1, 'moves>card': 1 });
async function lgFly(old, n, o) {
  const u = o.u, src = old.map(x => x.querySelector(`.lg-fig[data-u="${u}"]`)).find(Boolean), dst = n.querySelector(`.lg-fig[data-u="${u}"]`);
  const end = () => old.forEach(x => x.remove()), fade = (x, a, b, d, dl) => x.animate([{ opacity: a }, { opacity: b }], { duration: d, delay: dl || 0, easing: 'ease', fill: a > b ? 'forwards' : 'backwards' });
  old.forEach(x => [...lgParts(x), ...x.querySelectorAll('.lg-fig')].forEach(p => fade(p, 1, 0, 150)));
  lgParts(n).forEach(p => fade(p, 0, 1, 200, 60)); n.querySelectorAll('.lg-fig').forEach(p => { if (p !== dst && !p.closest('.lg-a')) fade(p, 0, 1, 200, 60); });
  const si = src && src.querySelector('img'), di = dst && dst.querySelector('img');
  if (!dst) { setTimeout(end, 220); return; }
  const st0 = dst.getAttribute('style') || ''; dst.style.visibility = 'hidden';
  const t0 = performance.now(), ready = () => si && di && di.complete && di.naturalWidth > 0 && di.getBoundingClientRect().width > 2 && si.getBoundingClientRect().width > 2;
  while (!ready() && performance.now() - t0 < 160) await lgFrame();
  if (!ready() || !LG.el) { dst.style.visibility = ''; fade(dst, 0, 1, 200); setTimeout(end, 220); return; }
  await lgFrame(); di.classList.add('ok');
  const r0 = si.getBoundingClientRect(), r1 = di.getBoundingClientRect(), fl = LG.el.querySelector('.lg-fly'), fr = fl.getBoundingClientRect(), wr = dst.getBoundingClientRect();
  const par = dst.parentNode, nx = dst.nextSibling, W = dst.offsetWidth, H = dst.offsetHeight;
  if (src) src.style.visibility = 'hidden';
  fl.appendChild(dst); dst.setAttribute('style', `position:absolute;left:${wr.left - fr.left}px;top:${wr.top - fr.top}px;right:auto;bottom:auto;width:${W}px;height:${H}px;margin:0;transform-origin:0 0`);
  const e = dst.getBoundingClientRect(), r1u = di.getBoundingClientRect(), T = r => { const k = r.width / r1u.width; return `translate(${(r.left - e.left - k * (r1u.left - e.left)).toFixed(2)}px,${(r.top - e.top - k * (r1u.top - e.top)).toFixed(2)}px) scale(${k.toFixed(4)})`; };
  const an = dst.animate([{ transform: T(r0) }, { transform: T(r1) }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
  const done = () => { an.cancel(); if (par && par.isConnected) par.insertBefore(dst, nx && nx.parentNode === par ? nx : null); else dst.remove(); dst.setAttribute('style', st0); end(); };
  an.finished.then(done, done);
}
/* Sveip på kortet: neste eller forrige i lista du kom fra (laget eller utvalget i Box), 0,25 s. */
function lgSwipe(d) {
  const t = lgTop(); if (!t || t.s !== 'card' || !t.l || t.l.length < 2) return;
  const j = t.l.indexOf(t.u) + d; if (j < 0 || j >= t.l.length || !monBy(t.l[j])) return;
  LG.st[LG.st.length - 1] = { s: 'card', u: t.l[j], l: t.l }; lgPre([monBy(t.l[j])]); lgShow('slide', { dir: d });
}
/* Fingeren: sveip sideveis på kortet, og hold 0,35 s på en rute i Team for å dra den til en ny plass (den første er partneren). */
function lgGest(e) {
  let g = null;
  const xy = ev => [ev.clientX, ev.clientY];
  e.addEventListener('pointerdown', ev => {
    if (ev.button > 0 || g) return; const t = lgTop(); if (!t) return;
    const [x, y] = xy(ev), tile = t.s === 'team' && ev.target.closest('.lg-tile[data-u]'), card = t.s === 'card' && ev.target.closest('.lg-sw');
    if (!tile && !card) return;
    g = { x, y, id: ev.pointerId, tile, card, on: 0 };
    if (tile) g.tm = setTimeout(() => { if (g && !g.mv) lgDragStart(g); }, 350);
  });
  e.addEventListener('pointermove', ev => {
    if (!g || ev.pointerId !== g.id) return; const [x, y] = xy(ev), dx = x - g.x, dy = y - g.y;
    if (g.on) { ev.preventDefault(); lgDragMove(g, x, y); return; }
    if (Math.hypot(dx, dy) > 10) { g.mv = 1; clearTimeout(g.tm); }
  });
  const up = ev => {
    if (!g || ev.pointerId !== g.id) return; clearTimeout(g.tm); const G = g; g = null;
    const [x, y] = xy(ev), dx = x - G.x, dy = y - G.y;
    if (G.on) { LG.nox = performance.now() + 400; return lgDragEnd(G); }
    if (G.card && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && ev.type === 'pointerup') { LG.nox = performance.now() + 400; lgSwipe(dx < 0 ? 1 : -1); }
  };
  e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
  e.addEventListener('click', ev => { if (LG.nox && performance.now() < LG.nox) { ev.stopPropagation(); ev.preventDefault(); LG.nox = 0; } }, true);
}
function lgDragStart(g) {
  if (typeof locked === 'function' && locked()) { if (typeof lockMsg === 'function') toast(lockMsg()); return; }
  const tiles = [...g.tile.parentNode.querySelectorAll('.lg-tile[data-u]')]; if (tiles.length < 2) return;
  g.on = 1; g.tiles = tiles; g.rs = tiles.map(t => t.getBoundingClientRect()); g.i = g.j = tiles.indexOf(g.tile); g.tile.classList.add('lg-drag');
  if (typeof buzz === 'function') buzz(12);
}
function lgDragMove(g, x, y) {
  g.tile.style.transform = `translate(${x - g.x}px,${y - g.y}px) scale(1.04)`;
  let j = g.rs.findIndex(r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom); if (j < 0) j = g.j;
  if (j === g.j) return; g.j = j;
  const ord = g.tiles.map((_, i) => i).filter(i => i !== g.i); ord.splice(j, 0, g.i);
  ord.forEach((ti, pos) => { if (ti === g.i) return; const a = g.rs[ti], b = g.rs[pos]; g.tiles[ti].style.transition = 'transform .18s ease'; g.tiles[ti].style.transform = `translate(${b.left - a.left}px,${b.top - a.top}px)`; });
}
function lgDragEnd(g) {
  const P = S.party.slice(), u = P.splice(g.i, 1)[0]; P.splice(g.j, 0, u);
  if (g.j !== g.i && !(typeof locked === 'function' && locked())) { S.party = P; if (typeof dupUnmark === 'function') dupUnmark(monBy(u)); save(); }
  lgShow('none');
}

/* ---------- Handlingene ---------- */
const lgM = el => monBy(+el.dataset.u);
const LGA = {
  lgbk: () => lgBack(),
  lgbox: () => { Object.assign(LG.bx, { so: 0, tyo: 0, n: 40 }); lgGo({ s: 'box' }, 'fade'); },
  lgmon: el => { const m = lgM(el), t = lgTop(); if (!m || !t) return; const l = t.s === 'team' ? S.party.slice() : t.s === 'box' ? (LG.bl || []).map(x => x.u) : [m.u]; lgPre([m]); LG.mv = LG.ms = -1; lgGo({ s: 'card', u: m.u, l }, LGFLY[`${t.s}>card`] ? 'fly' : 'fade', { u: m.u }); },
  lggrow: el => { const m = lgM(el), t = lgTop(); if (!m) return; LG.gs = ''; lgGo({ s: 'grow', u: m.u }, t && t.s === 'card' && t.u === m.u ? 'fly' : 'fade', { u: m.u }); },
  lggrowt: () => lgGo({ s: 'growt' }, 'fade'),
  lggs: el => { const k = el.dataset.k; LG.gs = LG.gs === k ? '' : k; lgShow('none'); },
  lgbuy: el => { const m = lgM(el); if (!m) return; const p0 = pwOf(m), t0 = lgT(m); if (!lgBuy(m, LG.gs || 'all')) return snd('warn'); snd('coin'); LG.gs = ''; lgShow('none'); lgGrown(p0, t0); },
  lgtrain: () => { const T = teamPlan(); if (!T.n || T.coins > S.coins) return snd('warn'); if (trainTeam()) { snd('coin'); lgBack(); } },
  lgadd0: () => { U.sw = { mode: 'swap', u: 0 }; U.swq = ''; swapSheet(); },
  lgevo: el => { const m = lgM(el); if (!m) return; const o = evoOpts(m).filter(x => x.ok); if (o.length === 1) return lgEvolve(m, o[0].to);
    openSheet(`<h2 class="h" style="margin:0">${tl('Evolve')}</h2><div class="stack">${o.map(x => `<button type="button" class="btn gold wide" data-a="lgevk" data-u="${m.u}" data-k="${x.to}">${lgEsc(D(x.to)[0])}</button>`).join('')}</div>`); },
  lgevk: el => { const m = lgM(el); if (m) lgEvolve(m, +el.dataset.k); },
  lglead: el => { const m = lgM(el); if (!m || setPartner(m) === false) return; snd('ok'); lgShow('none'); toast(tl('{n} is now your partner.', { n: D(m.id)[0] })); },
  lgparty: el => { const m = lgM(el); if (!m) return; const inP = S.party.includes(m.u);
    if (!inP && S.party.length >= 6) { U.sw = { mode: 'slot', u: m.u }; U.swq = ''; return swapSheet(); }
    toggleParty(m); snd(S.party.includes(m.u) === inP ? 'warn' : 'ok'); closeSheet(); lgShow('none'); },
  lgmore: el => { const m = lgM(el); if (m) lgMore(m); },
  lgnick: el => { const m = lgM(el); if (!m) return; openSheet(`<h2 class="h" style="margin:0">${tl('Nickname')}</h2><div class="nkrow"><input class="nkin" id="lgnk" maxlength="12" value="${lgEsc(m.nn || '')}" placeholder="${lgEsc(D(m.id)[0])}" autocomplete="off" autocapitalize="words" aria-label="${tl('Nickname')}"><button type="button" class="btn sm2 pri" data-a="lgnks" data-u="${m.u}">${tl('Save')}</button></div>`); setTimeout(() => { const i = document.getElementById('lgnk'); if (i) i.focus(); }, 60); },
  lgnks: el => { const m = lgM(el), i = document.getElementById('lgnk'); if (!m) return; setNick(m, i ? i.value : ''); snd('ok'); closeSheet(); },
  lgfav: el => { const m = lgM(el); if (!m) return; m.fav = m.fav ? 0 : 1; if (m.fav) dupUnmark(m); save(); lgMore(m, 1); },
  lgsell: el => { const m = lgM(el); if (!m) return; if (el.dataset.ok !== '1') { el.dataset.ok = '1'; el.innerHTML = `${tl('Tap again to sell for')} ${coinEl(sellValue(m))}`; return; }
    const v = sell(m); if (!v) return snd('warn'); save(); snd('sell'); closeSheet(); toast(tl('Sold for {n} coins.', { n: nb(v) })); },
  lgdet: el => { const m = lgM(el); if (!m) return; LG.all = 1; U.nick = 0; U.mvx = null; monSheet(m); },
  lgitem: el => { const m = lgM(el); if (m) { sfx.open(); heldSheet(m); } },
  lgpow: el => { const m = lgM(el); if (m) lgPow(m); },
  lgmv: el => { const m = lgM(el); if (!m) return; LG.mv = LG.ms = -1; lgGo({ s: 'moves', u: m.u }, 'fly', { u: m.u }); },
  lgslot: el => { const i = +el.dataset.k; LG.mv = LG.mv === i ? -1 : i; if (LG.ms >= 0 && LG.mv >= 0) return lgMvSwap(monBy(lgTop().u)); lgShow('none'); },
  lgsug: el => { const x = +el.dataset.k; LG.ms = LG.ms === x ? -1 : x; if (LG.ms >= 0 && LG.mv >= 0) return lgMvSwap(monBy(lgTop().u)); lgShow('none'); },
  lgall: el => { const m = lgM(el); if (!m) return; U.mvsel = m.mv.slice(); U.mvu = m.u; movePick(m); },
  lgpick: el => { const m = lgM(el); if (!m) return; const b = suggestMoves(m).slice(0, 4); if (!b.length) return; m.mv = b; LG.mv = LG.ms = -1; save(); snd('ok'); lgShow('none'); },
  lgbf: el => { const k = el.dataset.k, B = LG.bx; if (k === 'type') { if (B.ty >= 0) { B.ty = -1; B.tyo = 0; } else B.tyo = B.tyo ? 0 : 1; } else { B.m = k; B.tyo = 0; } B.n = 40; lgShow('none'); },
  lgbt: el => { const B = LG.bx, t = +el.dataset.k; B.ty = B.ty === t ? -1 : t; B.tyo = 0; B.n = 40; lgShow('none'); },
  lgsq: () => { const B = LG.bx; B.so = B.so ? 0 : 1; if (!B.so) B.q = ''; B.n = 40; lgShow('none'); },
  lgsee: () => { LG.bx.n = 40; lgGo({ s: 'box', sp: 1 }, 'fade'); },
  lgsellsp: () => { const du = dupes(); if (!du.length) return; const snap = JSON.stringify(S), r = sellDupes(); if (!r.n) return snd('warn'); save(); snd('sell'); LG.bx.un = { snap, n: r.n, v: r.v }; lgShow('none'); },
  lgundo: () => { const B = LG.bx, un = B.un; if (!un) return; const o = JSON.parse(un.snap), rev = S.rev; for (const k of Object.keys(S)) delete S[k]; Object.assign(S, o); S.rev = Math.max(S.rev || 0, rev || 0); save(); snd('ok'); B.un = null; lgShow('none'); }
};
/* «Undo» gjelder bare så lenge du står i visningen og ikke har gjort noe annet. */
for (const k of Object.keys(LGA)) if (k !== 'lgundo') { const f = LGA[k]; LGA[k] = el => { LG.bx.un = null; return f(el); }; }
actReg(LGA, { own: ['lgbk', 'lggs', 'lgslot', 'lgsug', 'lgbf', 'lgbt', 'lgsq'], lock: ['lgbuy', 'lgtrain', 'lgevo', 'lgevk', 'lglead', 'lgparty', 'lgpick', 'lgslot', 'lgsug'] });

/* Norsk (S.lang = 'no'): bare ord som ikke alt har en oversettelse. */
if (typeof LNO !== 'undefined') for (const [k, v] of Object.entries({
  'Open': 'Åpne', 'Back': 'Tilbake', 'Team': 'Laget', 'Box': 'Boksen', 'Fully grown': 'Fullt utvokst', '{b} of 5 stars': '{b} av 5 stjerner', 'Partner': 'Partner', '{n} can grow': '{n} kan vokse',
  'Grow': 'Voks', 'Add to the team': 'Sett på laget', 'Add to team': 'Sett på laget', 'Take off the team': 'Ta av laget', 'Shiny': 'Shiny', '{n} born': '{n} født', '{n} trained': '{n} trent', 'More': 'Mer', 'Moves': 'Angrep',
  'Item': 'Gjenstand', 'Power': 'Styrke', 'Ready to evolve': 'Klar til å utvikle seg', 'Evolve': 'Utvikle', 'Level {n}': 'Nivå {n}', 'Training': 'Trening', 'Stars': 'Stjerner', 'Make partner': 'Gjør til partner',
  '{n} coins short': '{n} mynter for lite', '{n} Rare Candy': '{n} Rare Candy', 'Level': 'Nivå', 'Recommended': 'Anbefalt', 'From Lv {n}': 'Fra nivå {n}', 'All three': 'Alle tre', 'Both': 'Begge',
  'Sold {n}': 'Solgte {n}', 'Undo': 'Angre', '{n} spare': '{n} til overs', 'Sell': 'Selg', 'No spare': 'Ingen til overs', 'See': 'Se', '{n} in all': '{n} i alt', 'Spare': 'Til overs', 'Name or type': 'Navn eller type',
  'Search': 'Søk', 'Close': 'Lukk', 'Best': 'Best', 'New': 'Nye', 'Type': 'Type', 'first': 'først', 'power': 'styrke', 'slows': 'bremser', 'paralyzes': 'lammer', 'sleep': 'søvn', 'freezes': 'fryser', 'burns': 'brenner',
  'poisons': 'forgifter', 'confuses': 'forvirrer', 'heals': 'heler', 'Best four': 'Beste fire', '{n} types': '{n} typer', '{n} types, now {m}': '{n} typer, nå {m}', 'Pick': 'Velg', 'Swap for': 'Bytt med', 'See all': 'Se alle',
  'Beats': 'Slår', 'Nickname': 'Kallenavn', 'Favourite': 'Favoritt', 'Compare': 'Sammenlign', 'Swap': 'Bytt', 'Sell for': 'Selg for', 'All details': 'Alle detaljer', 'no stat up or down': 'ingen verdi opp eller ned',
  'Base stats of the species': 'Grunnverdiene til arten', '{n} is now your partner.': '{n} er nå partneren din.', 'Save': 'Lagre', 'Tap again to sell for': 'Trykk igjen for å selge for', 'Sold for {n} coins.': 'Solgt for {n} mynter.',
  'Empty': 'Tom', 'No other moves yet': 'Ingen andre angrep ennå', 'nothing yet': 'ingenting ennå', 'No match': 'Ingen treff', 'No shiny yet': 'Ingen shiny ennå'
})) if (LNO[k] == null) LNO[k] = v;
