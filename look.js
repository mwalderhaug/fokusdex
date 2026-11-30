'use strict';
/* Fokusdex – utseendet (lys eller mørk, og fargesettet). Lastes i <head> før stilarket, så siden tegnes riktig med en gang.
   Valget ligger per enhet (localStorage), ikke i lagringen: telefonen kan være mørk mens Mac-en er lys.
   t: 'auto' (følger enheten, standard), 'light' eller 'dark' · c: 'dusk' (standard), 'night' (mørkere) eller 'sage'. Fargene selv står
   i style.css; bar er fargen på statuslinja i mørk og lys modus.
   x: 0 = juletemaet er slått av (jul1), xs = sesongåret det gjelder (desember-året): «av» varer sesongen ut, og temaet kommer igjen neste desember.
   x: 0 uten xs er av i alle sesonger (testene). x: 1 = slått på (utenfor sesongen bare som forhåndsvisning i Admin view, LOOK.pv settes av ui.js). */
const LOOK = {
  K: 'fokusdex.look',
  COLORS: { dusk: { n: 'Dusk', bar: ['#1a1729', '#efedf7'] }, night: { n: 'Night', bar: ['#121117', '#f2f1f5'] }, sage: { n: 'Sage', bar: ['#1a1814', '#f1eee4'] } },
  get() { let o = null; try { o = JSON.parse(localStorage.getItem(LOOK.K)); } catch (_) {} o = o || {}; const r = { t: o.t === 'light' || o.t === 'dark' ? o.t : 'auto', c: LOOK.COLORS[o.c] ? o.c : 'dusk' };
    if (o.x === 0 || o.x === 1) r.x = o.x; if (typeof o.xs === 'number') r.xs = o.xs; return r; },
  sys() { try { return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'; } catch (_) { return 'dark'; } },
  /* Det som faktisk vises nå: { t: 'light' | 'dark', c } */
  now() { const o = LOOK.get(); return { t: o.t === 'auto' ? LOOK.sys() : o.t, c: o.c }; },
  /* JULETEMAET: sesongen er 1. desember til og med 6. januar (lokal dato). sy = sesongåret (desember-året). */
  season(d) { d = d || new Date(); const m = d.getMonth(); return m === 11 || (m === 0 && d.getDate() <= 6); },
  sy(d) { d = d || new Date(); return d.getMonth() === 11 ? d.getFullYear() : d.getFullYear() - 1; },
  pv: false,
  xmas(d) { d = d || new Date(); const o = LOOK.get(); if (!LOOK.season(d)) return !!LOOK.pv && o.x === 1; return !(o.x === 0 && (o.xs == null || o.xs === LOOK.sy(d))); },
  /* Snølaget: lages én gang (etter DOMContentLoaded) foran #main, utenfor den, så render() ikke starter snøen på nytt. Fjernes når temaet slås av. */
  snow() {
    if (document.readyState === 'loading') return;
    const el = document.querySelector('.xsnow'), m = document.getElementById('main');
    if (!('xmas' in document.documentElement.dataset)) { if (el) el.remove(); return; }
    if (el || !m) return;
    const s = document.createElement('div'), n = innerWidth <= 480 ? 16 : 26, R = Math.random; let h = '';
    for (let i = 0; i < n; i++) h += `<i style="--x:${(i + R()) * 100 / n | 0}%;--s:${(2.4 + R() * 2.6).toFixed(1)}px;--t:${(13 + R() * 9).toFixed(1)}s;--d:${(-R() * 22).toFixed(1)}s;--o:${(.5 + R() * .45).toFixed(2)}"></i>`;
    s.className = 'xsnow'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = h; m.parentNode.insertBefore(s, m);
  },
  apply() {
    const o = LOOK.now(), r = document.documentElement; r.dataset.theme = o.t; r.dataset.color = o.c;
    if (LOOK.xmas()) r.dataset.xmas = '1'; else delete r.dataset.xmas; LOOK.snow();
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', LOOK.COLORS[o.c].bar[o.t === 'light' ? 1 : 0]);
  },
  set(k, v) { const o = LOOK.get(); o[k] = v; try { localStorage.setItem(LOOK.K, JSON.stringify(o)); } catch (_) {} LOOK.apply(); }
};
LOOK.apply();
try { matchMedia('(prefers-color-scheme: light)').addEventListener('change', LOOK.apply); } catch (_) {}
document.addEventListener('DOMContentLoaded', LOOK.snow);
