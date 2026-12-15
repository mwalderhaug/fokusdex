'use strict';
/* Fokusdex – UKA OG DEN NYE STARTEN PÅ SKJERMEN (v2, uka4). Reglene ligger i league.js (todayMode, bak nøkkelen ukaOn()) og game.js (ngFresh, ngUndo, ngMult).
   LINJA «TONIGHT» (ukaLine): én rolig linje med dagens modus, myntgangeren og «Go», som linja nederst i kveldsbyen. Studiesiden viser den over «Done for
   today» uten knapp, så modusen kan tenkes på i løpet av dagen. Om kvelden står den over kampene med «Go», som gjør det kortet under gjør (åpner kampene,
   velger, eller går inn i modusen). Kveldsbyen kan bruke todayMode() og ukaLine() som de er. Et trykk på navnet viser uka (ukaSheet).
   PROFILE (ukaProf): etter en ny start står stjernene der hele semesteret (og angringen i dag og i morgen). Ellers står en rolig rad «Start fresh» med
   stjernene som venter, så man kan starte på nytt senere. Bekreftelseskortet (ukaFresh) er det samme som i introen (v2i.js, confirmFresh): det som
   forsvinner, vist med ikoner, og stjernene som blir med.
   ANGRINGEN (ukaUndo): i Profile, og i toppen av startskjermene etter en ny start, så et feiltrykk kan rettes før man har valgt ny starter. */
const UKAIC = { league: 'flag', factory: 'tower', pwt: 'cup', week: 'globe', gym: 'gym', '': 'spark' };
const UKADAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const UKACSS = `.ukl{display:flex;align-items:center;gap:10px;padding:9px 10px 9px 12px;border-radius:20px;background:var(--card);box-shadow:inset 0 0 0 1px var(--line),inset 0 1px 0 0 var(--hi)}
.ukl.ev{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--gold) 45%,var(--line)),inset 0 1px 0 0 var(--hi),0 12px 26px -18px var(--gold)}
.ukl-l{flex:1;min-width:0;display:flex;align-items:center;gap:11px;background:none;border:0;padding:0;color:inherit;text-align:left;font:inherit;cursor:pointer}
.ukl-ic{flex:none;width:36px;height:36px;border-radius:13px;display:grid;place-items:center;color:var(--gold);background:color-mix(in srgb,var(--gold) 15%,transparent)}
.ukl-ic .icn{width:20px;height:20px}.ukl-t{min-width:0;display:flex;flex-direction:column;line-height:1.15}
.ukl-t small{font-size:10.5px;font-weight:700;letter-spacing:.24em;color:var(--ink3)}.ukl-t b{font-size:16.5px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ukl-t i{font-style:normal;font-size:12px;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ukl-x{flex:none;font-weight:700;font-size:15px;color:var(--gold);font-variant-numeric:tabular-nums}
.ukl-go{flex:none;min-width:64px;height:40px;padding:0 18px;border-radius:20px;border:0;font:inherit;font-size:15.5px;font-weight:700;color:#2a2109;background:linear-gradient(180deg,#ffe9b4,#f6cf7e 48%,#e0a646);box-shadow:inset 0 0 0 1px rgba(255,244,214,.5),0 8px 20px -10px rgba(224,166,70,.9);cursor:pointer}
.ukl-ok{flex:none;width:34px;height:34px;border-radius:17px;display:grid;place-items:center;color:var(--gold);background:color-mix(in srgb,var(--gold) 13%,transparent)}.ukl-ok .icn{width:18px;height:18px}
.ukw{display:flex;flex-direction:column;gap:6px;margin:4px 0 2px}
.ukw-d{display:grid;grid-template-columns:42px 30px 1fr auto;align-items:center;gap:8px;padding:8px 10px;border-radius:14px;background:var(--soft)}
.ukw-d.on{background:color-mix(in srgb,var(--gold) 16%,var(--soft));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--gold) 55%,transparent)}.ukw-d.past{opacity:.5}
.ukw-n{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--ink2)}.ukw-d.on .ukw-n{color:var(--gold)}
.ukw-ic{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;color:var(--ink2);background:var(--card)}.ukw-d.on .ukw-ic{color:var(--gold)}.ukw-ic .icn{width:17px;height:17px}
.ukw-d b{font-size:14.5px;font-weight:600}.ukw-d .pill{font-size:10.5px}
.ukp{display:flex;align-items:center;gap:12px;width:100%;text-align:left;color:inherit;font:inherit}
.ukp .sp{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.ukp b{font-size:15.5px}
.ukp-st{flex:none;display:inline-flex;gap:1px;color:var(--gold)}.ukp-st svg{width:17px;height:17px}
.ukp.ukp-go{cursor:pointer;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--gold) 40%,var(--line)),inset 0 1px 0 0 var(--hi)}
.ukp-u{margin-top:10px}
.ukundo-chip{margin-left:auto}
#ukf{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;background:rgba(5,4,10,.72);font-family:inherit;color:#f3f1f8;-webkit-tap-highlight-color:transparent;animation:ukfIn .25s ease}
@keyframes ukfIn{from{opacity:0}to{opacity:1}}
#ukf button{font-family:inherit;cursor:pointer;-webkit-appearance:none;appearance:none}
#ukf .ukf-card{width:min(332px,calc(100% - 32px));padding:22px 20px 18px;border-radius:26px;background:linear-gradient(180deg,#191630,#0f0d1d);border:1px solid rgba(255,255,255,.1);box-shadow:0 30px 80px rgba(0,0,0,.6);text-align:center}
#ukf h3{margin:0 0 14px;font-size:21px;font-weight:700;letter-spacing:.01em}#ukf p{margin:0 0 6px;color:#bdb8d2;font-size:14.5px;line-height:1.4}
#ukf .ukf-team{display:flex;justify-content:center;gap:2px;min-height:54px}#ukf .ukf-team img,#ukf .ukf-team .spr{width:50px;height:50px;image-rendering:pixelated;object-fit:contain;filter:grayscale(.55) brightness(.8);opacity:.75}
#ukf .ukf-lose{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 4px}
#ukf .ukf-chip{display:flex;align-items:center;gap:9px;padding:9px 12px;border-radius:14px;background:rgba(255,255,255,.045);color:#a9a5bf;font-size:15px;font-weight:600;font-variant-numeric:tabular-nums}
#ukf .ukf-chip svg{flex:none;opacity:.8}#ukf .ukf-chip s{text-decoration-color:rgba(231,154,140,.9);text-decoration-thickness:1.5px}
#ukf .ukf-arrow{margin:8px auto 6px;color:#6f6a88;line-height:0}
#ukf .ukf-stay{display:flex;align-items:center;justify-content:center;gap:12px;padding:12px;border-radius:16px;background:rgba(246,207,126,.09);border:1px solid rgba(246,207,126,.35);color:#f6cf7e;font-size:19px;font-weight:700}
#ukf .ukf-stay .st{display:inline-flex;gap:1px}#ukf .ukf-stay svg{width:20px;height:20px}
#ukf .ukf-acts{display:flex;flex-direction:column;gap:9px;margin-top:16px}
#ukf .ukf-acts button{height:52px;border-radius:26px;border:0;font-size:17px;font-weight:700}
#ukf .ukf-acts .g{color:#2a2109;background:linear-gradient(180deg,#ffe9b4,#f6cf7e 48%,#e0a646)}#ukf .ukf-acts .n{background:transparent;border:1px solid rgba(243,241,248,.22);color:#cfcbe0;font-weight:500;height:44px}`;
const ukaCss = () => { if (typeof document === 'undefined' || document.getElementById('uka-css')) return; const st = document.createElement('style'); st.id = 'uka-css'; st.textContent = UKACSS; document.head.appendChild(st); };
/* Stjernene og ikonene til kortet, tegnet som i introen (v2i.js), så det er det samme kortet. */
const ukaStar = on => `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M12 1.2Q12.9 9.6 20.2 12Q12.9 14.4 12 22.8Q11.1 14.4 3.8 12Q11.1 9.6 12 1.2Z" fill="currentColor" opacity="${on ? 1 : 0.22}"/></svg>`;
const ukaStars = n => Array.from({ length: 5 }, (_, i) => ukaStar(i < n)).join('');
const UKAI = { box: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.7"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.7"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.7"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.7"/>', coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.2"/>', bag: '<path d="M6 9h12l1.2 10.5H4.8z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/>', lv: '<path d="M12 20V5M6 11l6-6 6 6"/>' };
const ukaI = k => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${UKAI[k]}</svg>`;
const ukaNum = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const ukaMn = k => k === 'week' ? 'Expedition' : k === 'gym' ? 'Gym Leader' : MODEN[k] || k;

/* ---------- Linja «Tonight» ----------
   ev = 0 på studiesiden (før «Done for today»): bare dagens modus og gangeren. ev = 1 om kvelden: med «Go» (todayMode().go), «Done» når dagens modus er
   spilt, og hva som kommer i morgen. Ingenting når nøkkelen er av, før kampene er låst opp på reisen, eller når dagen er stengt («Not today»). */
function ukaLine(ev) {
  if (typeof ukaOn !== 'function' || !ukaOn() || !S.started || !S.party.length || (typeof has === 'function' && !has('battles'))) return '';
  ukaCss();
  const T = ev ? todayMode() : todayMode(dayKey());
  if (ev && T.shut) return '';
  const name = T.pick ? tl('Your pick') : tl(ukaMn(T.k));
  const sub = T.done ? tl('Done. Tomorrow: {m}', { m: tl(T.next.n) }) : T.first ? tl('Start here') : T.pick && T.base === 'week' ? tl('Friday: you choose') : T.soon === 'gym' ? tl('Gym Leader opens soon') : T.lock === 'week' && T.wk === 'open' ? tl('The only mode tonight') : '';
  const right = T.done ? `<span class="ukl-ok" role="img" aria-label="${tl('Done')}">${icn('check')}</span>` : ev && T.go ? `<button type="button" class="ukl-go" data-a="${T.go}">${T.go === 'mopen' ? tl('Choose') : tl('Go')}</button>` : '';
  const x = T.done ? '' : `<span class="ukl-x" aria-label="${tl('Coins')} ×${T.x}">×${T.x}</span>`;
  return `<div class="ukl${ev && !T.done ? ' ev' : ''}" id="ukl"><button type="button" class="ukl-l" data-a="ukweek" aria-label="${tl('Tonight')}: ${esc(name)}. ${tl('See the week')}"><span class="ukl-ic">${icn(UKAIC[T.pick ? '' : T.k] || 'spark')}</span><span class="ukl-t"><small>${tl('TONIGHT')}</small><b>${esc(name)}</b>${sub ? `<i>${esc(sub)}</i>` : ''}</span></button>${x}${right}</div>`;
}
/* Uka: sju dager med ikon og modus, i dag markert. Fredag sier ikke noe om det frie valget før ekspedisjonen er ferdig (det er en overraskelse). */
function ukaSheet() {
  ukaCss();
  const T = todayMode(), fri = T.base === 'week' && T.free && T.dow === 5;
  const row = x => { const soon = x.soon, mine = x.on && T.k && x.k !== T.k && !T.lock, n = mine ? ukaMn(T.k) : x.on && T.pick ? 'Your pick' : soon ? 'Gym Leader' : ukaMn(x.k), tag = x.on ? `<span class="pill tn au">${tl(fri && T.pick ? 'your pick' : 'today')}</span>` : soon ? `<span class="pill tn">${tl('soon · your pick')}</span>` : '';
    return `<div class="ukw-d${x.on ? ' on' : ''}${x.past ? ' past' : ''}"><span class="ukw-n">${tl(UKADAY[x.dow])}</span><span class="ukw-ic">${icn(UKAIC[mine ? T.k : x.k] || 'spark')}</span><b>${esc(tl(n))}</b>${tag}</div>`; };
  openSheet(`<h2 class="h" style="margin:0">${tl('This week')}</h2><p class="sm" style="margin:4px 0 8px">${tl('One mode a day. Tonight\'s mode pays the day\'s bonus.')}</p>
    <div class="ukw">${T.week.map(row).join('')}</div><button type="button" class="btn wide" data-a="close" style="margin-top:12px">${tl('Close')}</button>`);
}

/* ---------- Profile: stjernene, eller «Start fresh» ---------- */
/* «Start fresh» (NG+) står av i «Demo v2» selv om uka er på (huben 15.12: «lg2 og NG+ (Start fresh) står av»): localStorage 'fokusdex.ngf' = '1' viser den, eller v2-introen. */
const ngfOn = () => { try { return typeof localStorage !== 'undefined' && localStorage.getItem('fokusdex.ngf') === '1'; } catch (_) { return false; } };
function ukaProf() {
  if (typeof S === 'undefined' || !S || (typeof DEMO !== 'undefined' && DEMO)) return '';
  ukaCss();
  if (S.ng && S.ng.m > 1) {
    const n = Math.max(0, Math.min(5, S.ng.s | 0)), pct = Math.round((ngMult() - 1) * 100);
    return `<div class="card"><div class="ukp"><span class="ukp-st" role="img" aria-label="${n} ${tl('stars')}">${ukaStars(n)}</span><span class="sp"><b>${tl('Semester stars')}</b><span class="sm">${tl('+{p} % XP, coins and Rare Candy all semester', { p: pct })}</span></span></div>${ngUndoOk() ? `<button type="button" class="btn wide nf ukp-u" data-a="ukundo">${tl('Undo the fresh start')}</button>` : ''}</div>`;
  }
  if (!S.started || !((typeof ukaOn === 'function' && ukaOn() && ngfOn()) || (typeof V2I !== 'undefined' && V2I.on()))) return '';
  const st = ngStars(); if (!st.stars) return '';
  return `<button type="button" class="card ukp ukp-go" data-a="ukfresh"><span class="ukp-st" role="img" aria-label="${st.stars} ${tl('stars')}">${ukaStars(st.stars)}</span><span class="sp"><b>${tl('Start fresh')}</b><span class="sm">${tl('A new team, and faster all semester')}</span></span>${icn('chev')}</button>`;
}
/* Kortet over alt annet (#ukf): det samme som i introen. kind = 'fresh' eller 'undo'. */
function ukaCard(html, on) {
  ukaCss(); ukaCardX();
  const el = document.createElement('div'); el.id = 'ukf'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.innerHTML = `<div class="ukf-card">${html}</div>`;
  el.addEventListener('click', ev => { const b = ev.target.closest('[data-uk]'); if (!b) { if (ev.target === el) ukaCardX(); return; } ev.stopPropagation(); on(b.dataset.uk); });
  document.body.appendChild(el); try { el.querySelector('.g').focus({ preventScroll: true }); } catch (_) {}
}
const ukaCardX = () => { const el = document.getElementById('ukf'); if (el) el.remove(); };
/* Det onboarding-skjermene husker (ui.js: reset gjør det samme), så den nye starten begynner på første skjerm. */
function ukaOnb() { try { pick = 0; } catch (_) {} try { U.step = 0; U.sd = null; U.seo = {}; } catch (_) {} try { START.know = null; START.diff = null; START.reg = 1; } catch (_) {} }
function ukaFresh() {
  if (!ngCan()) { sfx.warn(); return toast(tl('Not now: finish the session or the battle first.')); }
  const st = ngStars(), by = new Map(S.mons.map(m => [m.u, m])), team = S.party.map(u => by.get(u)).filter(Boolean).slice(0, 6), items = Object.values(S.items || {}).reduce((a, b) => a + (+b || 0), 0), pct = Math.round((ngM(st.stars) - 1) * 100);
  ukaCard(`<h3>${tl('Start fresh?')}</h3>
    <div class="ukf-team">${team.map(m => spr(m.id, { sh: m.sh, s: '50px' })).join('')}</div>
    <div class="ukf-lose"><span class="ukf-chip">${ukaI('box')}<s>${ukaNum(S.mons.length)}</s></span><span class="ukf-chip">${ukaI('coin')}<s>${ukaNum(S.coins)}</s></span><span class="ukf-chip">${ukaI('bag')}<s>${ukaNum(items)}</s></span><span class="ukf-chip">${ukaI('lv')}<s>Lv ${tlv()}</s></span></div>
    <div class="ukf-arrow"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg></div>
    <div class="ukf-stay"><span class="st">${ukaStars(st.stars)}</span><span>+${pct} %</span></div>
    <div class="ukf-acts"><button type="button" class="g" data-uk="yes">${tl('Start fresh')}</button><button type="button" class="n" data-uk="no">${tl('Back')}</button></div>`,
  v => { if (v !== 'yes') return ukaCardX(); const ok = ngFresh({ stars: st.stars }); ukaCardX(); if (!ok) { sfx.warn(); return toast(tl('No room for a copy of your game on this device, so nothing was changed.')); } ukaOnb(); try { closeSheet(); } catch (_) {} if (typeof music === 'function') try { music(''); } catch (_) {} render(); });
}
function ukaUndo() {
  if (!ngUndoOk()) return;
  ukaCard(`<h3>${tl('Undo the fresh start?')}</h3><p>${tl('Your old team comes back, just as it was. This fresh start is kept in the archive.')}</p>
    <div class="ukf-acts"><button type="button" class="g" data-uk="yes">${tl('Undo')}</button><button type="button" class="n" data-uk="no">${tl('Back')}</button></div>`,
  async v => { if (v !== 'yes') return ukaCardX(); const b = document.querySelector('#ukf .g'); if (b) b.disabled = true; const ok = await ngUndo(); ukaCardX(); if (!ok) { sfx.warn(); return toast(tl('It could not be undone right now. Try again with the internet on.')); } try { closeOv(); closeSheet(); } catch (_) {} render(); toast(tl('Your old team is back.')); });
}
/* Angringen i toppen av startskjermene (stTop i ui.js), mens den nye starten ikke er i gang ennå. */
const ukaUndoChip = () => typeof S !== 'undefined' && S && !S.started && S.ng && typeof ngUndoOk === 'function' && ngUndoOk() ? `<button type="button" class="btn sm2 ukundo-chip" data-a="ukundo">${tl('Undo')}</button>` : '';

actReg({ ukweek: () => ukaSheet(), ukfresh: () => ukaFresh(), ukundo: () => ukaUndo() });

/* Norsk (S.lang = 'no'): bare ord som ikke alt har en oversettelse, så teksten ellers i appen står som før. */
for (const [k, v] of Object.entries({
  'Your pick': 'Valgfritt', 'TONIGHT': 'I KVELD', 'Tonight': 'I kveld', 'See the week': 'Se uka', 'Go': 'Gå', 'Choose': 'Velg', 'Done': 'Ferdig', 'Coins': 'Mynter',
  'Done. Tomorrow: {m}': 'Ferdig. I morgen: {m}', 'Start here': 'Start her', 'Friday: you choose': 'Fredag: du velger', 'Gym Leader opens soon': 'Gym Leader kommer snart',
  'The only mode tonight': 'Kveldens eneste modus', 'This week': 'Denne uka', "One mode a day. Tonight's mode pays the day's bonus.": 'Én modus om dagen. Kveldens modus gir dagens bonus.',
  'soon · your pick': 'snart · valgfritt', 'your pick': 'valgfritt', 'today': 'i dag', 'Close': 'Lukk', 'Sun': 'Søn', 'Mon': 'Man', 'Tue': 'Tir', 'Wed': 'Ons', 'Thu': 'Tor', 'Fri': 'Fre', 'Sat': 'Lør',
  'Trainer League': 'Ligaen', 'Expedition': 'Ekspedisjonen', 'Semester stars': 'Semesterstjerner', 'stars': 'stjerner', '+{p} % XP, coins and Rare Candy all semester': '+{p} % XP, mynter og Rare Candy hele semesteret',
  'Undo the fresh start': 'Angre den nye starten', 'Start fresh': 'Start på nytt', 'A new team, and faster all semester': 'Et nytt lag, og raskere hele semesteret', 'Start fresh?': 'Starte på nytt?', 'Back': 'Tilbake',
  'Not now: finish the session or the battle first.': 'Ikke nå: gjør ferdig økta eller kampen først.', 'No room for a copy of your game on this device, so nothing was changed.': 'Det er ikke plass til en kopi av spillet ditt på enheten, så ingenting er endret.',
  'Undo the fresh start?': 'Angre den nye starten?', 'Your old team comes back, just as it was. This fresh start is kept in the archive.': 'Det gamle laget ditt kommer tilbake, akkurat som det var. Den nye starten tas vare på i arkivet.',
  'Undo': 'Angre', 'It could not be undone right now. Try again with the internet on.': 'Det gikk ikke å angre nå. Prøv igjen med nett.', 'Your old team is back.': 'Det gamle laget ditt er tilbake.'
})) if (LNO[k] == null) LNO[k] = v;
