'use strict';
/* Fokusdex – NATT (21.12.2026): nøkkelen og krokene for den store ombyggingen. Alt nytt fra natta ligger bak nxOn('<del>'), så det gamle kan slås på igjen.
   NØKKELEN: localStorage 'fokusdex.natt' === '0' gir hele den gamle appen (?natt=0 for siden). Én del av: ?nx=-raid,-jakt eller localStorage 'fokusdex.nx' = '-raid,-jakt'.
   DELENE: ds (designsystemet) · rom (navigeringen) · rate (karakteren F–SS+) · bygg (lagforslag og Make ready) · raid (raidreglene) · jakt (Hunt, eid legendary, packs, duplikater) ·
   mega (mega, primal, permanent) · vekst (nivå, trening, EV, IV, størrelse, shiny) ·
   gjen (items: Equip team, Sash og bær tilbake, Workshop) · modus (liga, Nightfall, Gym, ekspedisjon, pass) · kamp (kampskjermen) · lyd.
   KROKENE: gamle funksjoner som er const, kan ikke pakkes inn utenfra. De kaller nx('<navn>', <den gamle>, ...argumentene), og en ny fil tar over med
   nxHook('<navn>', '<del>', (gammel, ...argumentene) => …). Uten krok, eller med delen av, svarer den gamle. En ny krok i en gammel fil er én linje og skrives i work/steg7/natt/KROKER.md. */
let NATTK = 1;
const NXOFF = new Set();
try {
  NATTK = localStorage.getItem('fokusdex.natt') === '0' ? 0 : 1;
  const q = typeof location !== 'undefined' ? location.search || '' : '';
  if (/[?&]natt=0(&|$)/.test(q)) NATTK = 0; else if (/[?&]natt=1(&|$)/.test(q)) NATTK = 1;
  const m = /[?&]nx=([^&]*)/.exec(q);
  for (const x of String(m ? decodeURIComponent(m[1]) : localStorage.getItem('fokusdex.nx') || '').split(',')) if (x[0] === '-') NXOFF.add(x.slice(1));
} catch (_) {}
const nxOn = k => !!NATTK && !(k && NXOFF.has(k));
function nxSet(v) { NATTK = v ? 1 : 0; return NATTK; }
function nxPart(k, v) { if (v) NXOFF.delete(k); else NXOFF.add(k); return nxOn(k); }
const NXH = Object.create(null);
function nxHook(name, part, fn) { NXH[name] = { part, fn }; return fn; }
function nx(name, old, ...a) { const h = NXH[name]; return h && nxOn(h.part) ? h.fn(old, ...a) : old(...a); }
try { if (typeof document !== 'undefined' && document.documentElement && document.documentElement.classList) document.documentElement.classList.toggle('natt', !!NATTK); } catch (_) {}
