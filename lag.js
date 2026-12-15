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
const lgTy = (t, s) => t >= 0 && typeof TYG !== 'undefined' && TYG[t] ? `<span class="tyi lg-ty" style="--c:var(--t${t});--ts:${s}px" title="${TYN[t]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TYG[t]}"/></svg></span>` : '';
const lgFrame = () => new Promise(r => requestAnimationFrame(() => r()));

/* Toppen på hver skjerm: ‹ (44 × 44), tittelen og knappen til høyre (r). */
const lgHead = (t, r) => `<button type="button" class="lg-bk lg-a" data-a="lgbk" aria-label="${tl('Back')}">${lgI('back', 22, 2.6)}</button>${t ? `<h2 class="lg-tit lg-a">${t}</h2>` : ''}${r || ''}`;
/* Linja nederst: b = { i: ikonet, t: tittelen, s: underteksten, l: den lille over, x: et merke, b: { t, a, u, k, off } knappen }. */
const lgBarHtml = b => `<span class="lg-bic">${b.i || ''}</span><span class="lg-btx">${b.l ? `<small>${b.l}</small>` : ''}<b>${b.t}</b>${b.s ? `<em class="tn">${b.s}</em>` : ''}</span>${b.x || ''}`
  + (b.b ? `<button type="button" class="lg-bb" data-a="${b.b.a}"${b.b.u != null ? ` data-u="${b.b.u}"` : ''}${b.b.k != null ? ` data-k="${b.b.k}"` : ''}${b.b.off ? ' disabled' : ''}>${b.b.t}</button>` : '');

/* ---------- Rommet ---------- */
function lgRoot() {
  if (LG.el) { if (!LG.el.isConnected) document.body.appendChild(LG.el); return LG.el; }
  const e = document.createElement('div'); e.id = 'lgrom'; e.className = 'lg'; e.hidden = true; e.setAttribute('role', 'region'); e.setAttribute('aria-label', tl('Team'));
  e.innerHTML = '<i class="lg-tone" aria-hidden="true"></i><i class="lg-tone lg-ice" aria-hidden="true"></i><div class="lg-bar" hidden></div><div class="lg-fly" aria-hidden="true"></div>';
  /* reserven for figurene: størrelsen settes når bildet er lastet (load bobler ikke, så den fanges på vei ned) */
  e.addEventListener('load', ev => { const t = ev.target; if (t && t.tagName === 'IMG' && t.closest && t.closest('.lgf')) lgFit(t); }, true);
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
    if (typeof figPre === 'function') { for (const [w, h, cap] of [[136, 112, 1.4], [250, 216, 3]]) try { figPre(m.id, { w, h, cap, sh: m.sh || 0, mega: m.mega || 0 }); } catch (_) {} continue; }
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
LGV.team = () => {
  const P = S.party.map(monBy).filter(Boolean);
  return { h: `<div class="lg-col">${lgHead(tl('Team'), `<button type="button" class="lg-kn lg-a" data-a="lgbox" aria-label="${tl('Box')}">${lgI('chest', 20, 1.9)}<b class="tn">${nb(S.mons.length)}</b></button>`)}<div class="lg-tg"></div></div>`, bar: { i: lgI('spark', 25, 1.9, 1), t: tl('Fully grown') } };
};

/* ---------- Handlingene ---------- */
actReg({
  lgbk: () => lgBack()
}, { own: [] });

/* Norsk (S.lang = 'no'): bare ord som ikke alt har en oversettelse. */
if (typeof LNO !== 'undefined') for (const [k, v] of Object.entries({
  'Open': 'Åpne', 'Back': 'Tilbake', 'Team': 'Laget', 'Box': 'Boksen', 'Fully grown': 'Fullt utvokst', '{b} of 5 stars': '{b} av 5 stjerner'
})) if (LNO[k] == null) LNO[k] = v;
