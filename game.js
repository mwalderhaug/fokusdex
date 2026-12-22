'use strict';
/* v164 VAKTEN (ekte_bygg.py 4b): ekte.js skal ha kjørt først. Mangler det, er dette en side fra en eldre versjon som fikk de nye filene midt i lastingen:
   ingenting skrives til lagringen eller GitHub, og siden lastes på nytt én gang. */
if (typeof window !== 'undefined' && typeof Storage !== 'undefined' && typeof location !== 'undefined' && !window.EKTE && !window.EKTEVAKT) (() => { window.EKTEVAKT = 1; const SP = Storage.prototype, s0 = SP.setItem, r0 = SP.removeItem, ls = window.localStorage;
  SP.setItem = function (k, v) { if (this === ls && /^fokusdex\./.test(String(k))) return; return s0.call(this, k, v); };
  SP.removeItem = function (k) { if (this === ls && /^fokusdex\./.test(String(k))) return; return r0.call(this, k); };
  const f0 = window.fetch && window.fetch.bind(window); if (f0) window.fetch = (i, o) => /^https:\/\/api\.github\.com\//.test(typeof i === 'string' ? i : (i && i.url) || '') && String((o && o.method) || 'GET').toUpperCase() !== 'GET' ? Promise.reject(new Error('Fokusdex: reload')) : f0(i, o);
  try { const t = +sessionStorage.getItem('fokusdex.ekterl') || 0; if (Date.now() - t > 15000) { sessionStorage.setItem('fokusdex.ekterl', String(Date.now())); setTimeout(() => location.reload(), 50); } } catch (_) {}
})();
/* Fokusdex – spillregler og lagring. Skjermene ligger i ui.js.
   Sløyfa: fokusminutter → XP og mynter → møter → fangst → lag, samling og butikk.
   Alt lagres i nettleseren (localStorage). Synk til et privat GitHub-repo er valgfritt (Profil → Synk). */

const TYN = ['Normal', 'Fighting', 'Flying', 'Poison', 'Ground', 'Rock', 'Bug', 'Ghost', 'Steel', 'Fire', 'Water', 'Grass', 'Electric', 'Psychic', 'Ice', 'Dragon', 'Dark', 'Fairy'];
const TIERS = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
/* v2-TRENING (15.12, Jazz 14.15, godkjent 15.12): stjernene (st2), shiny (sh2) og treningen (tr2), hver bak sin nøkkel. PÅ som standard; det gamle
   fås med localStorage fokusdex.st2 / .sh2 / .tr2 = '0'. v2tSet(k, på, behold) slår en av eller på (behold = lagres: '0' for av, fjernet for på);
   simene og testene bruker den uten behold. */
let ST2 = 1, SH2 = 1, TR2 = 1;
try { if (typeof localStorage !== 'undefined') { ST2 = localStorage.getItem('fokusdex.st2') === '0' ? 0 : 1; SH2 = localStorage.getItem('fokusdex.sh2') === '0' ? 0 : 1; TR2 = localStorage.getItem('fokusdex.tr2') === '0' ? 0 : 1; } } catch (_) {}
const st2On = () => ST2, sh2On = () => SH2, tr2On = () => TR2;
function v2tSet(k, v, keep) { const on = v ? 1 : 0; if (k === 'st2') ST2 = on; else if (k === 'sh2') SH2 = on; else if (k === 'tr2') TR2 = on; else return 0; if (keep) { try { if (on) localStorage.removeItem('fokusdex.' + k); else localStorage.setItem('fokusdex.' + k, '0'); } catch (_) {} } return on; }
/* Regioner = generasjoner. c er prisen for å låse opp. */
/* Områdene: a–b = artene som hører til. Et nytt område åpner seg når du er erfaren nok (trenernivå lv) eller har samlet nok arter (dex), det som kommer først. */
const REG = [null, { n: 'Kanto', a: 1, b: 151, lv: 1, dex: 0 }, { n: 'Johto', a: 152, b: 251, lv: 5, dex: 30 }, { n: 'Hoenn', a: 252, b: 386, lv: 9, dex: 70 }, { n: 'Sinnoh', a: 387, b: 493, lv: 14, dex: 120 }, { n: 'Unova', a: 494, b: 649, lv: 19, dex: 180 }];
/* Fagene ligger i lagringen (S.fag), så hver spiller har sine egne: n = navn, c = farge, ty = typer som dukker opp oftere,
   t = planlagte timer, b = minutter gjort før appen, d = eksamensdato, ms = milepæler hentet.
   Økter kan også føres på andre aktiviteter (EXTRA: jobbsøking, musikk, lesing …). De teller OTHERW av et fag: halv XP, halve mynter, halvt så
   mange møter og halv framdrift mot dagsmålet, og timene føres for seg. Har spilleren ingen egne fag, teller alt fullt. */
const OTHERW = 0.5;
/* XP fra andre ting enn fagene (XP-en fagene gir, ganget med dette). Møter og mynter er de samme som for fagene; bare kampbonusen og dagsmålet teller halvt (OTHERW). */
const OTHERXP = 0.75;
const EXTRA = { sok: { n: 'Job apps', c: '#D4BC8E', ty: [2, 9] }, musikk: { n: 'Music', c: '#C9A8B4', ty: [0, 17] }, lesing: { n: 'Reading', c: '#A8B6C9', ty: [13, 7] }, prosjekt: { n: 'Project', c: '#B4C2A0', ty: [8, 12] }, annet: { n: 'Other', c: '#AFA89E', ty: [] } };
const isSubj = k => !!(S.fag && S.fag[k]);
const rateOf = k => isSubj(k) || !Object.keys(S.fag || {}).length ? 1 : OTHERW;
/* Loggførte minutter (virkelige, ikke vektet) på fag og på andre aktiviteter. */
function focusSplit() { let a = 0, b = 0; for (const d of Object.values(S.log)) for (const k in d.f || {}) { if (EXTRA[k]) b += d.f[k]; else a += d.f[k]; } return { subj: a, other: b }; }
/* Jazz sine fag fra før fagene kunne velges. Brukes bare for å oppgradere gamle lagringer. */
const LEGACY = { bban: { n: 'BBAN', c: '#B9AFC9', ty: [12, 8] }, cf: { n: 'CF', c: '#A9C3A2', ty: [0, 1] }, met: { n: 'MET', c: '#9FBDB8', ty: [13, 7] }, bsmo: { n: 'Ø&B', c: '#BDBE92', ty: [11, 10, 6] } };
const PAL = ['#B9AFC9', '#A9C3A2', '#9FBDB8', '#BDBE92'];
let FAGS = {};
function buildFags() {
  FAGS = {};
  for (const k in S.fag) { const f = S.fag[k]; FAGS[k] = { n: f.n, c: f.c, ty: f.ty || [] }; }
  for (const k of Object.keys(EXTRA)) if (k === 'annet' || (S.extra || []).includes(k)) FAGS[k] = EXTRA[k];
}
const F = k => FAGS[k] || EXTRA.annet;
const curFag = () => FAGS[S.last.fag] ? S.last.fag : Object.keys(FAGS)[0];
const SHOP = {
  poke: { n: 'Poké Ball', p: 20, d: 'Standard ball', img: 'poke-ball', bc: '#d98f7e' },
  great: { n: 'Great Ball', p: 60, d: 'Better odds · trainer level 3', lv: 3, img: 'great-ball', bc: '#7fa8e6' },
  ultra: { n: 'Ultra Ball', p: 150, d: 'Best odds · trainer level 7', lv: 7, img: 'ultra-ball', bc: '#e3c577' },
  dusk: { n: 'Dusk Ball', p: 350, d: 'Ultra Ball odds, and a third better on legendary Pokémon · trainer level 10', lv: 10, img: 'dusk-ball', bc: '#4f8a5b' },
  master: { n: 'Master Ball', p: 60000, d: 'Never fails. You can carry one · trainer level 28', lv: 28, img: 'master-ball', bc: '#8a5fc0', max: 1 },
  /* Til kamp: brukes fra veska i ligakamper (bt = kampgjenstand). */
  potion: { n: 'Potion', p: 20, d: 'Heals 20 HP in battle', img: 'potion', bc: '#b28fe0', bt: 1 },
  super: { n: 'Super Potion', p: 45, d: 'Heals 60 HP in battle', img: 'super-potion', bc: '#e0845a', bt: 1 },
  hyper: { n: 'Hyper Potion', p: 90, d: 'Heals 120 HP in battle', img: 'hyper-potion', bc: '#e06a9a', bt: 1 },
  maxp: { n: 'Max Potion', p: 160, d: 'Heals all HP in battle', img: 'max-potion', bc: '#5a8fe0', bt: 1 },
  heal: { n: 'Full Heal', p: 40, d: 'Cures poison, burn, sleep and the rest', img: 'full-heal', bc: '#e3c577', bt: 1 },
  revive: { n: 'Revive', p: 120, d: 'Brings back a fainted Pokémon with half its HP', img: 'revive', bc: '#e3c577', bt: 1 },
  maxrev: { n: 'Max Revive', p: 300, d: 'Brings back a fainted Pokémon with all its HP', img: 'max-revive', bc: '#e3c577', bt: 1 },
  fseal: { n: 'Fortune Seal', p: 0, d: 'Nightfall: break it before the first ball of a draft, and every ball for the rest of the run holds a better Pokémon. Won from the Wardens deep in the night.', img: 'lucky-egg', bc: '#ffd75e', max: 9 },
  ash: { n: 'Sacred Ash', p: 4000, d: 'Raids only: every fainted Pokémon is back with half its HP. You can carry two · trainer level 16', lv: 16, img: 'sacred-ash', bc: '#e3c577', bt: 1, max: 2 },
  incense: { n: 'Incense', p: 80, d: 'Next session: one extra encounter and rarer finds', img: 'odd-incense', bc: '#b28fe0' },
  lure: { n: 'Lure', p: 350, d: 'One more encounter in each of your next 3 sessions · trainer level 6', lv: 6, img: 'lure', bc: '#7fa8e6' },
  slure: { n: 'Super Lure', p: 1200, d: 'Rarer Pokémon in your next 3 sessions · trainer level 12', lv: 12, img: 'super-lure', bc: '#e3c577' },
  gberry: { n: 'Golden Razz Berry', p: 600, d: 'Feed it to a Pokémon you meet: one more throw and better odds · trainer level 14', lv: 14, img: 'golden-razz-berry', bc: '#e3c577' },
  glint: { n: 'Glint Incense', p: 2000, d: 'Shiny odds ×2 for 24 hours on new encounters: sessions, packs and eggs while it burns · trainer level 8', lv: 8, img: 'luck-incense', bc: '#e3c577', sb: [2, 24] },
  gleam: { n: 'Gleam Incense', p: 6000, d: 'Shiny odds ×3 for 48 hours on new encounters while it burns · trainer level 16', lv: 16, img: 'pure-incense', bc: '#e3c577', sb: [3, 48] },
  radiant: { n: 'Radiant Incense', p: 18000, d: 'Shiny odds ×5 for 72 hours on new encounters while it burns · trainer level 24', lv: 24, img: 'full-incense', bc: '#e3c577', sb: [5, 72] },
  prism: { n: 'Prism Lure', p: 12000, d: 'The next legendary raid has a 1 in 5 chance of being shiny · trainer level 20', lv: 20, img: 'prism-scale', bc: '#b295e6' },
  candy: { n: 'Rare Candy', p: 150, d: '2,500 XP for one Pokémon', img: 'rare-candy', bc: '#7fa8e6' },
  mint: { n: 'Mint', p: 0, d: 'Gives one Pokémon a new nature. Found in the vault of the Expedition and in raid chests', ic: 'wkmint', wk: 1 },
  gcap: { n: 'Gold Bottle Cap', p: 0, d: 'Hyper trains all six stats of one Pokémon at once. Found in the vault of the Expedition and in raid chests', ic: 'wkcap', wk: 1 },
  mstone: { n: 'Mega Stone', p: 3000, d: 'Give it to one Pokémon that has a Mega form. It can then Mega Evolve once a battle', ic: 'gem', ring: 1 },
  stone: { n: 'Evolution Stone', p: 300, d: 'For those that do not evolve by level alone', ic: 'gem' },
  egg: { n: 'Egg', p: 250, d: 'Hatches after 120 focus minutes. Can be from any region', ic: 'egg' }
};
/* Varene man kjøper mange av: de kan kjøpes ti om gangen (buyN). Ikke det som har et tak, virker over tid eller trenger noe annet først. */
const SHOPTEN = new Set(['poke', 'great', 'ultra', 'dusk', 'gberry', 'candy', 'stone', 'potion', 'super', 'hyper', 'maxp', 'heal', 'revive', 'maxrev']);
/* Hyllene i butikken, i den rekkefølgen de står. Det som er låst, vises med trenernivået det krever: noe å se fram til. */
const SHELF = [['Balls', ['poke', 'great', 'ultra', 'dusk', 'master']], ['For the hunt', ['incense', 'lure', 'slure', 'gberry']], ['Shiny hunting', ['glint', 'gleam', 'radiant', 'prism']],
  ['For your Pokémon', ['candy', 'stone', 'mstone', 'egg']], ['For battles', ['potion', 'super', 'hyper', 'maxp', 'heal', 'revive', 'maxrev', 'ash']]];
/* ---------- Gjenstander en Pokémon kan HOLDE (HELD) ----------
   Hver Pokémon kan holde én (m.item). De ligger i sekken som alt annet (S.items[k]) til de gis til noen (giveHeld), og kommer tilbake dit når de tas av.
   Tre grupper (g): 'once' = brukes opp når den virker (bær og Focus Sash; da er den borte for godt) · 'plate' og 'gear' = varer.
   Virkningen leser kampmotoren (battle.js) fra feltene:
     ty: t     plate: angrep av typen × PLATEX. Arceus blir selv den typen (Multitype, se mTypes), og Judgment følger med.
     res: t    bær: halverer ett supereffektivt treff av typen (Chilan: ett Normal-treff)
     heal: f · hp: n   bær: gir tilbake f av full HP (eller n HP) når HP er nede på halvparten
     cure      Lum Berry: fjerner en tilstand eller forvirring, én gang
     pinch: i  bær: +1 i verdien i (som changeStats teller: 2 Attack … 6 Speed) når HP er nede på en firedel
     sash      Focus Sash: med full HP overlever den et slag som ville slått den ut (mot raidbossen RAIDSASH ganger per kamp for hele laget; battle.js
               legger regelen til teksten under, sashRule)
     left Leftovers · bell Shell Bell · lo Life Orb · belt Expert Belt · band Muscle Band · glass Wise Glasses · scope Scope Lens · helm Rocky Helmet · evio Eviolite
   Gjelder i ligaen, turneringen og raid (ditt eget lag). Leie-Pokémon i Battle Frontier holder ingenting, og motstanderne heller ikke. */
const PLATEX = 1.2, HELD = {};
{
  const add = (k, n, p, lv, g, fx, d) => { HELD[k] = Object.assign({ n, p, lv, g, d, img: n.toLowerCase().replace(/ /g, '-') }, fx); };
  add('oran', 'Oran Berry', 60, 2, 'once', { hp: 10 }, 'Restores 10 HP when its HP falls to half');
  add('sitrus', 'Sitrus Berry', 350, 6, 'once', { heal: 0.25 }, 'Restores a quarter of its HP when its HP falls to half');
  add('lum', 'Lum Berry', 450, 8, 'once', { cure: 1 }, 'Cures a status condition or confusion');
  add('sash', 'Focus Sash', 900, 12, 'once', { sash: 1 }, 'At full HP it survives a hit that would knock it out');
  [['Liechi', 2, 'Attack'], ['Ganlon', 3, 'Defense'], ['Petaya', 4, 'Sp. Atk'], ['Apicot', 5, 'Sp. Def'], ['Salac', 6, 'Speed']].forEach(([n, i, s]) => add(n.toLowerCase(), n + ' Berry', 300, 10, 'once', { pinch: i }, `${s} rises when its HP falls to a quarter`));
  ['Chilan', 'Chople', 'Coba', 'Kebia', 'Shuca', 'Charti', 'Tanga', 'Kasib', 'Babiri', 'Occa', 'Passho', 'Rindo', 'Wacan', 'Payapa', 'Yache', 'Haban', 'Colbur', 'Roseli'].forEach((n, t) => add('r' + t, n + ' Berry', 250, 9, 'once', { res: t }, t ? `Halves one super effective ${TYN[t]} hit` : 'Halves one Normal hit'));
  [null, 'Fist', 'Sky', 'Toxic', 'Earth', 'Stone', 'Insect', 'Spooky', 'Iron', 'Flame', 'Splash', 'Meadow', 'Zap', 'Mind', 'Icicle', 'Draco', 'Dread', 'Pixie'].forEach((n, t) => { if (n) add('p' + t, n + ' Plate', 5000, 10, 'plate', { ty: t }, `${TYN[t]} moves hit ${Math.round((PLATEX - 1) * 100)} % harder`); });
  add('eviolite', 'Eviolite', 5000, 8, 'gear', { evio: 1 }, 'Defense and Sp. Def ×1.5 for a Pokémon that can still evolve');
  add('muscleband', 'Muscle Band', 4000, 9, 'gear', { band: 1 }, 'Physical moves hit 10 % harder');
  add('wiseglasses', 'Wise Glasses', 4000, 9, 'gear', { glass: 1 }, 'Special moves hit 10 % harder');
  add('scopelens', 'Scope Lens', 5000, 11, 'gear', { scope: 1 }, 'Critical hits come more often');
  add('expertbelt', 'Expert Belt', 6000, 12, 'gear', { belt: 1 }, 'Super effective moves hit 20 % harder');
  add('shellbell', 'Shell Bell', 6000, 12, 'gear', { bell: 1 }, 'Restores an eighth of the damage it deals');
  add('rockyhelmet', 'Rocky Helmet', 6000, 13, 'gear', { helm: 1 }, 'An attacker that makes contact loses a sixth of its HP');
  add('leftovers', 'Leftovers', 9000, 14, 'gear', { left: 1 }, 'Restores a sixteenth of its HP every turn');
  add('lifeorb', 'Life Orb', 12000, 18, 'gear', { lo: 1 }, 'Moves hit 30 % harder, and every attack costs a tenth of its HP');
}
const HELDG = [['once', 'Berries · used up when they work'], ['plate', 'Plates · they last'], ['gear', 'Gear · it lasts']];
const heldOf = m => (m && m.item && HELD[m.item]) || null;
/* Gir m gjenstanden k fra sekken; den m holdt fra før, går tilbake dit. k = '' tar den av. */
function giveHeld(m, k) {
  if (locked()) return false;
  if (!m || (m.item || '') === (k || '') || (k && (!HELD[k] || !(S.items[k] > 0)))) return false;
  if (heldOf(m)) S.items[m.item] = (S.items[m.item] || 0) + 1;
  if (k) { S.items[k]--; m.item = k; dupUnmark(m); } else delete m.item;
  save(); return true;
}
/* Den som selges eller byttes bort, legger fra seg det den holder. */
function dropHeld(m) { if (heldOf(m)) S.items[m.item] = (S.items[m.item] || 0) + 1; if (m) delete m.item; }
/* BÆR FRA ØKTENE: en økt på minst BERRYMIN minutter kan gi et bær. Sjansen vokser med lengden (BERRYP per time, høyst BERRYTOP). De vanligste
   er Oran og Sitrus; så bærene mot en type, de som løfter en verdi, og sjelden Lum. Platene kommer fra raid (den legendariskes type) og butikken. */
const BERRYMIN = 25, BERRYP = 0.3, BERRYTOP = 0.6, PINCH = ['liechi', 'ganlon', 'petaya', 'apicot', 'salac'];
function berryFind(min) {
  if (!(min >= BERRYMIN) || Math.random() >= Math.min(BERRYTOP, BERRYP * min / 60)) return '';
  const r = Math.random(), k = r < 0.4 ? 'oran' : r < 0.65 ? 'sitrus' : r < 0.85 ? 'r' + rnd(18) : r < 0.95 ? PINCH[rnd(5)] : 'lum';
  S.items[k] = (S.items[k] || 0) + 1; return k;
}
/* Alt du eier av gjenstanden: i sekken og det Pokémonene dine holder. */
const heldTotal = k => (S.items[k] || 0) + S.mons.filter(m => m.item === k).length;
function buyHeld(k) { const it = HELD[k]; if (!it || S.coins < it.p || tlv() < it.lv) return false; S.coins -= it.p; S.items[k] = (S.items[k] || 0) + 1; save(); return true; }
/* Ballene. Dusk Ball er som en Ultra Ball, og LEGBALL ganger så god på legendariske (litt, ikke mye). Master Ball bommer aldri og velges aldri av seg selv.
   Golden Razz Berry (feedBerry): ett kast til på møtet og BERRYM ganger så god sjanse, én per møte. */
const BALLS = ['poke', 'great', 'ultra', 'dusk', 'master'];
const BALLM = { poke: 1, great: 1.5, ultra: 2.2, dusk: 2.2, master: 1 }, LEGBALL = 1.35, BERRYM = 1.15;
/* Lokkemidlene varer LUREN økter. Shiny-røkelsen (sb: [ganger, timer]) varer i timer på klokka, og bare én brenner om gangen. */
const LUREN = 3;
const shopOwn = k => k === 'egg' ? S.eggs.length : k === 'incense' ? (S.incOn ? 1 : 0) : k === 'lure' ? S.lure || 0 : k === 'slure' ? S.slure || 0 : k === 'prism' ? (prismHas() ? 1 : 0) : SHOP[k].sb ? (S.shb && S.shb.k === k && shinyBoost() > 1 ? 1 : 0) : S.items[k] || 0;
const shopFull = k => k === 'egg' ? S.eggs.length >= 3 : k === 'incense' ? !!S.incOn : k === 'lure' ? S.lure > 0 : k === 'slure' ? S.slure > 0 : k === 'prism' ? prismHas() : SHOP[k].sb ? shinyBoost() > 1 : SHOP[k].max ? (S.items[k] || 0) >= SHOP[k].max : false;
/* Encounter-pakker: kjøpes for mynter og åpnes med en gang, som å åpne en kortpakke. Den siste plassen er den gode: jo dyrere pakke, jo bedre
   sjanser (min = laveste sjeldenhet, ep/leg = sjansen for en epic eller en legendarisk i den plassen, shm = så mye likere er en shiny, evo = sjansen
   for at et kort er utviklet så langt nivået ditt tillater).
   FLERE KORT JO DYRERE (pa1, Jazz 24.11: «flere pokemons per pakke, men flere dårligere? slik at gode faktisk føles bedre ut … vanlig pakke … er 3,
   så blir det flere og flere pokemons per pakke og den dyreste er mer enn alle andre»): Poké 3 · Great 4 · Ultra 5 · Master 6. De ekstra er vanlige
   FYLLKORT (f = 1: flaks 0, som den første plassen i en Poké Pack), lagt foran plassene fra før, og de kan bli shiny som alle andre kort (Jazz 24.11).
   Prisene og plassene fra før er de samme, så sjansen for de gode er nesten som før (et fyllkort kan en sjelden gang bli rare eller epic selv), og shiny
   per pakke stiger med antallet kort: Great 1,1 → 1,6 %, Ultra 1,5 → 2,5 %, Master 2,0 → 4,0 % (lag på 60, ingen rekke). Salgsverdien er rundt 11–53 % av
   prisen (dup8, 1.12: PKSELL 0,5, før 7–33 %; sim/t_pa.js), så en pakke lønner seg aldri å selge.
   god = sjansen for en GULLPAKKE (pa1, «wow»): alle kortene er rare eller bedre (pkGoldSlots: hver plass får minst rare og den gode plassens flaks,
   og den gode beholder sjansene sine for epic og legendarisk). Åpningen ser det på innholdet (pkGold i ui.js), så en pakke som blir slik av seg selv,
   skinner like mye.
   Steg 1.7: plassene er satt etter den nye sjeldenheten, så pakkene gir det samme som før: like mange pseudo-legendariske (de er nå en del av
   epic) og like ofte en utviklet Pokémon. Kortene har det den er født med (stjerner, natur, størrelse), og det følger med inn i samlingen.
   lv = trenernivået pakken krever. Alle pakker har en liten sjanse for en legendarisk, som et lodd: hvem som helst av dem i områdene dine, også en du
   har fra før. Vekten per art (PKLEGW, etter sjeldenhet): vanlige 1, mytiske 1,3, de største 0,25 (også Mewtwo og Deoxys), Arceus 0,1 – så de
   mytiske kommer litt oftere, og de aller største er sjeldne her og kommer heller i raid. Oddsene er faste: hvor mange du eier, endrer dem ikke
   (legEnc). Rundt 40 % sjeldnere fra pa1 (Jazz 24.11: «Legendaries kan være litt mer sjelden her?»): Poké 0,2 → 0,1 %, Great 0,5 → 0,3 %,
   Ultra 1,2 → 0,7 %, Master 5 → 3 % per pakke. Og ×0,75 i alle butikkpakkene fra pks17 (Jazz 8.12: «juster sånn at legendaries er litt mer sjelden»):
   Poké 0,075 %, Great 0,225 %, Ultra 0,525 %, Master 2,25 %, Luxury 11,25 %, Crown 33,75 %; ligapakken og vernet (PKPITY) står, utenom Crown Pack: 3 → 4 pakker (pks18), så den gir rundt 42 % med vernet. Kortet viser ikke hvem det er (myst = 1): en legendarisk fra en pakke er et PAKKE-RAID (praidAdd),
   og hvem det er, ser du i introen. */
const PKLEGW = [0, 1, 0.25, 1.3, 0.1];
/* Et legendarisk møte utenom raid (pakker, økter, merker, bosser og ekspedisjonen): samme trekning overalt, et lodd med faste odds. Hver legendarisk i
   områdene dine har sin vekt (PKLEGW) uansett hvor mange du eier, så det kan bli en du har fra før. Bare raidene følger samlingen (raidPick).
   Før v88 ble de du eier, holdt utenfor, og den siste som manglet fikk hele sjansen: med alle andre fanget ble hvert legendariske kort Arceus
   (Jazz 20.11: «denne endringen skjer i Raids, ikke packs»; sim/t_lp.js). */
function legEnc(shm, xo) {
  const ids = typeof LEG === 'undefined' ? [] : Object.keys(LEG).map(Number).filter(id => (PKLEGW[LEG[id].t] || 0) > 0 && S.regions.includes(regOf(id)));
  if (!ids.length) return Object.assign(genEnc(Object.assign({ leg: 1, shm }, xo)), { myst: 1 });
  let tot = 0; const w = ids.map(id => { const x = PKLEGW[LEG[id].t]; tot += x; return x; });
  let x = Math.random() * tot, id = ids[ids.length - 1];
  for (let i = 0; i < ids.length; i++) { x -= w[i]; if (x <= 0) { id = ids[i]; break; } }
  return Object.assign(genEnc(Object.assign({ ids: [id], shm }, xo)), { myst: 1 });
}
const PACKS = {
  poke: { n: 'Poké Pack', p: 250, c: '#d98f7e', d: 'Three Pokémon. One is uncommon or better.', slots: [{ luck: 0 }, { luck: 0.5 }, { min: 1, luck: 0.1, leg: 0.00075 }], shm: 1, evo: 0.1, god: 0.005, tr: 0 },
  great: { n: 'Great Pack', p: 700, c: '#7fa8e6', d: 'Four Pokémon. One is rare or better, and one uncommon or better.', slots: [{ luck: 0, f: 1 }, { luck: 0.5 }, { min: 1, luck: 0.5 }, { min: 2, luck: 0.6, ep: 0.015, leg: 0.00225 }], shm: 1.2, lv: 3, evo: 0.25, god: 0.01, tr: 1 },
  ultra: { n: 'Ultra Pack', p: 1800, c: '#e3c577', d: 'Five Pokémon. Two are rare or better, and the last one is sometimes epic. Shiny odds ×1.5.', slots: [{ luck: 0, f: 1 }, { luck: 0, f: 1 }, { min: 1, luck: 1.5 }, { min: 2, luck: 1.5 }, { min: 2, luck: 2, ep: 0.18, leg: 0.00525 }], shm: 1.5, lv: 5, evo: 0.5, god: 0.015, tr: 2 },
  master: { n: 'Master Pack', p: 6000, c: '#b295e6', d: 'Six Pokémon. Three are rare or better, the last one is often epic, and now and then legendary. Shiny odds ×2.', slots: [{ luck: 0, f: 1 }, { luck: 0, f: 1 }, { luck: 0, f: 1 }, { min: 2, luck: 2 }, { min: 2, luck: 2 }, { min: 2, luck: 2, ep: 0.47, leg: 0.0225 }], shm: 2, lv: 8, evo: 0.55, god: 0.02, tr: 3 },
  /* Ligapakken (steg 7, område 2): følger divisjonen (bel1: PACKS.div er en getter i league.js; denne raden holder plassen etter Master). */
  /* Battle Frontier (fbp1, 9.12): pakkene du vinner der. fr = vises ikke i butikken. p = verdien (som prisen på de andre). */
  fr: { n: 'Night Pack', p: 2000, c: '#5ec8ff', fr: 1, d: 'Won in Nightfall. Four Pokémon: one rare or better, and the last one is sometimes epic. Shiny odds ×1.5.', slots: [{ luck: 0.5 }, { min: 1, luck: 1 }, { min: 2, luck: 1.5 }, { min: 2, luck: 2, ep: 0.22, leg: 0.004 }], shm: 1.5, evo: 0.5, god: 0.02 },
  fsym: { n: 'Sigil Pack', p: 7500, c: '#f2cc5b', fr: 1, d: 'From the first Warden of Nightfall, and from the hardest battles. Six Pokémon, all rare or better, the last two often epic. Shiny odds ×2.', slots: [{ min: 2, luck: 1.5 }, { min: 2, luck: 2 }, { min: 2, luck: 2 }, { min: 2, luck: 2 }, { min: 2, luck: 2, ep: 0.4 }, { min: 2, luck: 2, ep: 0.6, leg: 0.03 }], shm: 2, evo: 0.6, god: 0.03 },
  fbr: { n: 'Warden Pack', p: 12000, c: '#b48cff', fr: 1, d: 'For beating a Warden deep in the night. Six Pokémon, all rare or better, one sure epic, and a real chance of a legendary. Shiny odds ×2.5.', slots: [{ min: 2, luck: 2 }, { min: 2, luck: 2 }, { min: 2, luck: 2, ep: 0.5 }, { min: 2, luck: 2, ep: 0.5 }, { min: 3, luck: 2 }, { min: 2, luck: 2, ep: 0.7, leg: 0.08 }], shm: 2.5, evo: 0.7, god: 0.05 },
  div: { n: 'League Pack', p: 9000, c: '#ff9a4a', d: 'Six Pokémon from the top of the League. Every one is rare or better, two are often epic, and the last one is now and then legendary. Shiny odds ×2.', slots: [{ min: 2, luck: 2 }, { min: 2, luck: 2 }, { min: 2, luck: 2 }, { min: 2, luck: 2 }, { min: 2, luck: 2, ep: 0.5 }, { min: 2, luck: 2.5, ep: 0.7, leg: 0.06 }], shm: 2, lv: 8, dv: 7, evo: 0.6, god: 0.025, tr: 3 },
  /* DE DYRE PAKKENE (steg 7, område 4a; Jazz 8.12: «bedre og mer spennende pakker som koster mer»). Færre åpninger per kveld med mer i hver: alle kortene er
     rare eller bedre, nw = en art du ikke har fanget (så lenge det finnes en i områdene dine; ellers plassens vanlige trekk), st = minst så mange stjerner,
     og begge har vern (PKPITY). Per mynt gir de en legendarisk litt oftere enn Master Pack (sim/t_pkshow.js skriver tallet). */
  lux: { n: 'Luxury Pack', p: 20000, c: '#ec7fb2', d: 'Seven Pokémon, all rare or better. One is always a species you have not caught, while any are left. One always has four stars or more, three are often epic, and the last one is now and then legendary. Shiny odds ×4.', slots: [{ min: 2, luck: 2 }, { min: 2, luck: 2 }, { min: 2, luck: 2, st: 4 }, { min: 2, luck: 2.5, ep: 0.5 }, { min: 2, luck: 2.5, ep: 0.6 }, { min: 3, luck: 2.5, nw: 1 }, { min: 2, luck: 3, ep: 0.8, leg: 0.1125 }], shm: 4, lv: 10, evo: 0.65, god: 0.03, tr: 4 },
  crown: { n: 'Crown Pack', p: 60000, c: '#56b9e6', d: 'Eight Pokémon, all rare or better. Two are always species you have not caught, while any are left. Two always have four stars or more, four are often epic, and the last one is legendary about one time in three. Shiny odds ×8.', slots: [{ min: 2, luck: 2.5 }, { min: 2, luck: 2.5, st: 4 }, { min: 2, luck: 3, ep: 0.6 }, { min: 2, luck: 3, ep: 0.7, st: 4 }, { min: 3, luck: 3, nw: 1 }, { min: 3, luck: 3, nw: 1 }, { min: 3, luck: 3 }, { min: 3, luck: 3.5, leg: 0.3375 }], shm: 8, lv: 12, evo: 0.75, god: 0.04, tr: 5 }
};
/* Pakken i korte fakta (steg 7, 4a; Jazz 8.12: «Mindre tekst og mer konkret»): arket og Sandbox viser dem som brikker. Garantiene telles fra plassene:
   rare+ og epic+ er plassene med minst den klassen (ikke dem for en ny art, som kan bli hva som helst), ellers uncommon+. */
function pkFacts(P) {
  const s = P.slots, own = s.filter(x => !x.nw), n = m => own.filter(x => (x.min || 0) >= m).length, ra = n(2), ep = n(3), un = n(1), nw = s.length - own.length, st = s.filter(x => x.st).length;
  return [`${s.length} cards`, ra ? `${ra} rare+` : un ? `${un} uncommon+` : '', ep ? `${ep} epic+` : '', nw ? `${nw} new species` : '', st ? `${st} with ★4+` : '', P.shm > 1 ? `shiny ×${P.shm}` : ''].filter(Boolean);
}
/* Pakker åpnes ikke når så mange møter venter (et vern mot en uendelig kø; gresset selv har ingen grense fra 16.11). */
const PACKMAX = 200;
/* Innholdet i en pakke (tre til seks kort), uten å røre lagringen: brukes av butikken og av demoen. lg = plassen ga en legendarisk, ps = en av de
   pseudo-legendariske linjene. demo = den legendariske vises med en gang (det finnes ikke noe gress å møte den i).
   packCard gir kortet det Pokémonen er født med: IV-ene (stjernene), naturen og størrelsen. Det følger med når den fanges (throwBall). */
const PKPS = [147, 246, 371, 374, 443, 633];
function packCard(e) { e.pk = 1; e.iv = e.sh ? [31, 31, 31, 31, 31, 31] : rollIv(); e.nat = rnd(25); const z = rollSz(e.id); if (z !== 1) e.sz = z; return e; }
/* Plassene i en gullpakke: alle minst rare, med den gode plassens flaks; den gode beholder sjansene sine for epic og legendarisk. */
/* Gull måles mot pakken (steg 7, 4a): klassen alle kortene må ha, er én over pakkens laveste plass, og minst rare. I Poké til Master er det rare som før;
   i pakkene der alt alt er rare (League, Luxury, Crown), er det epic. pkIsGold = pakken ble slik (med vilje eller av seg selv). */
const pkGoldMin = P => Math.max(2, Math.min(...P.slots.map(sl => sl.min || 0)) + 1);
const pkIsGold = (p, k) => { const P = PACKS[k], g = P ? pkGoldMin(P) : 2; return p.length >= 3 && p.every(e => e.myst || e.t >= g); };
function pkGoldSlots(P) { const top = P.slots[P.slots.length - 1], g = pkGoldMin(P); return P.slots.map(sl => Object.assign(sl === top ? Object.assign({}, sl) : { luck: Math.max(sl.luck || 0, top.luck || 0) }, sl.nw ? { nw: 1 } : {}, sl.st ? { st: sl.st } : {}, { min: Math.max(g, sl.min || 0), gd: 1 })); }
/* Plassvalgene i de dyre pakkene (steg 7, 4a). nw: artene du ikke har fanget i områdene dine, uten legendariske og uten dem nivået ditt ikke tillater
   (reqLv, som for utviklede kort ellers); ex = artene som alt er trukket i dette kjøpet, så ti pakker ikke gir den samme nye arten to ganger.
   st: IV-ene løftes til kortet har minst så mange stjerner (fire stjerner er summen 151 av 186). */
function pkNewIds(min, ex) {
  const P = refLv(), out = [];
  for (const r of S.regions) for (let id = REG[r].a; id <= REG[r].b; id++) if (!S.caught[id] && !isLeg(id) && !(ex && ex.has(id)) && tierOf(id) >= (min || 0) && reqLv(id) <= P) out.push(id);
  return out;
}
function pkIvMin(st) { const v = rollIv(), sum = () => v.reduce((a, b) => a + b, 0); for (let i = 0; i < 400 && starsFor(sum()) < st; i++) { const j = rnd(6); v[j] = Math.min(31, v[j] + 1 + rnd(8)); } return v; }
const PGMDX = 487;
function packDraw(k, demo, ex) {
  const P0 = PACKS[k], P = k === 'master' && typeof pgOn === 'function' && pgOn() && Object.keys(S.caught || {}).length >= PGMDX ? Object.assign({}, P0, { slots: P0.slots.map((sl, i) => i === 0 ? Object.assign({}, sl, { nw: 1 }) : i === 1 ? Object.assign({}, sl, { st: 4 }) : sl) }) : P0, gold = Math.random() < (P.god || 0), sls = gold ? pkGoldSlots(P) : P.slots;
  PGPK++; const kk0 = PGPKK; PGPKK = k; try {
  const cap = typeof pgdxCap === 'function' ? pgdxCap(k) : Infinity, seen = new Set(); let nn = 0;   /* pgdx (b): nye arter i denne pakken */
  return sls.map(sl => {
    const r = Math.random(), lg = r < (sl.leg || 0) ? legEnc(P.shm, { pkr: 1 }) : null, ep = !lg && r < (sl.leg || 0) + (sl.ep || 0);
    let nw = 0; if (!lg && sl.nw) { let ids = pkNewIds(gold ? sl.min : 0, ex); if (!ids.length && gold) ids = []; if (ids.length) { nw = ids[rnd(ids.length)]; if (ex) ex.add(nw); } }
    let e = packCard(lg || genEnc(nw ? { ids: [nw], shm: P.shm, pkr: 1 } : { min: ep ? 3 : sl.min || 0, luck: sl.luck || 0, shm: P.shm, evo: P.evo || 0, pkr: 1 }));
    if (cap < Infinity && !lg && !nw && !e.myst && !S.caught[e.id] && !seen.has(e.id)) { if (nn >= cap) { const o2 = { min: ep ? 3 : sl.min || 0, luck: sl.luck || 0, shm: P.shm, evo: 0, own: 1, pkr: 1 }; if (wildPool(o2).pool.length) e = packCard(genEnc(o2)); } }
    if (!e.myst && !S.caught[e.id] && !seen.has(e.id)) { seen.add(e.id); if (!nw) nn++; }
    if (sl.st && !e.sh && !e.myst && starsFor(e.iv.reduce((a, b) => a + b, 0)) < sl.st) e.iv = pkIvMin(sl.st);
    if (demo) { delete e.myst; if (lg) e.lg = 1; if (PKPS.includes(lineRoot(e.id))) e.ps = 1; } return e; });
  } finally { PGPK--; PGPKK = kk0; }
}
/* PAKKEKORTENE ER DINE (v92, Jazz 24.11: «Valg B»; ALLE fra pk4, Jazz 25.11: «så slipper man å fange hver eneste episke encounter, un[ntatt]
   legendaries»): kortene går rett i samlingen når pakken åpnes, uten kast og uten baller, også epic og shiny (fra v92 til pk4 ventet de i gresset).
   Et kort som går rett inn, gir det en fangst ville gitt av arten: mynter for en ny art (NEWCOIN, én gang per art), men det teller ikke i rekka
   (S.cst) og starter ingen kjede. En LEGENDARISK fra en pakke er et pakke-raid (praidAdd, pa1); bare hvis arten ikke har noe raid, venter den i
   gresset (pkCatch = kortet må fanges). Pakken er urolig i åpningen når den holder noe stort (pkHot i ui.js). */
const pkCatch = e => !!(e && e.myst && !e.pr);
/* VERN MOT UFLAKS (pk4, forslag_balanse.md S6; som Hearthstone, der en legendary kommer senest i den 40. pakken): i en Master Pack kommer en
   legendarisk senest i den PKPITY.master.leg-te pakken uten, og en shiny senest i den .sh-te uten. Tellerne (S.pity[k] = { leg, sh }: pakker uten
   siden sist) teller over alle kjøp, også gratispakker og ti om gangen, og nullstilles av en pakke som har en. Den legendariske tar plassen til
   pakkens svakeste kort, og shiny blir et tilfeldig av de andre, så vernet tar aldri noe fra deg. Oddsene i Shop (packOdds) er uten vernet; hvor
   mange pakker det er igjen (pityOf), står på arket (packSheet i ui.js). */
const PKPITY = { master: { leg: 40, sh: 30 }, lux: { leg: 10, sh: 15 }, crown: { leg: 4, sh: 6 } };   /* Crown 3 → 4 pakker (pks18) */
const pityOf = k => { const c = PKPITY[k]; if (!c) return null; const s = (S.pity && S.pity[k]) || {}; return { leg: Math.max(1, c.leg - (s.leg || 0)), sh: Math.max(1, c.sh * shPityM() - (s.sh || 0)) }; };
/* sh2: shiny-vernet i pakkene ganges med SH2P.pity; 0 = ikke noe shiny-vern (Infinity: tallet nås aldri). */
const shPityM = () => typeof sh2On === 'function' && sh2On() ? (SH2P.pity || Infinity) : 1;
function pkPity(k, out) {
  const c = PKPITY[k]; if (!c) return;
  if (!S.pity || typeof S.pity !== 'object' || Array.isArray(S.pity)) S.pity = {};
  const s = S.pity[k] = Object.assign({ leg: 0, sh: 0 }, S.pity[k]), lo = e => e.t * 10 + (e.sh ? 25 : 0);
  for (const p of out) {
    s.leg++; s.sh++;
    if (p.some(e => e.myst)) s.leg = 0;
    else if (s.leg >= c.leg) { let w = 0; p.forEach((e, i) => { if (lo(e) < lo(p[w])) w = i; }); p[w] = packCard(legEnc(PACKS[k].shm, { pkr: 1 })); s.leg = 0; }
    if (p.some(e => e.sh)) s.sh = 0;
    else if (s.sh >= c.sh * shPityM()) { const ok = p.filter(e => !e.myst); if (ok.length) { const e = ok[rnd(ok.length)]; e.sh = 1; e.iv = [31, 31, 31, 31, 31, 31]; } s.sh = 0; }
  }
}
/* Kjøp og åpne n pakker på én gang (ønske 13). Gratispakker brukes først, og ti koster ti ganger prisen (ingen rabatt: pk4). Ti eller flere har alltid
   minst én rare eller bedre, og Master Pack har vernet mot uflaks (pkPity). Alt avgjøres og lagres med en gang, så ingenting går tapt om appen lukkes
   midt i åpningen: kortene går rett i samlingen (e.u = Pokémonen kortet ble; fra pk4 også epic og shiny), og en legendarisk blir et pakke-raid (praidAdd). Svaret er pakkene (en liste med tre til seks kort per pakke), eller null. På lista: cw = artene du hadde fanget før pakkene ble åpnet
   («NEW» på kortene), nc = myntene for nye arter. */
function openPacks(k, n) {
  const P = PACKS[k]; n = Math.max(1, Math.floor(n || 1)); if (!P) return null;
  const free = Math.min(n, (S.fpk && S.fpk[k]) || 0), pay = n - free;
  if (S.pend.length > PACKMAX || (pay > 0 && (S.coins < P.p * pay || (P.lv && tlv() < P.lv) || (P.dv && typeof divBest === 'function' && divBest() < P.dv)))) return null;
  const ex = new Set(), out = Array.from({ length: n }, () => packDraw(k, 0, ex));
  if (n >= 10 && !out.some(p => p.some(e => e.t >= 2))) { const p = out[n - 1], sl = P.slots[P.slots.length - 1]; PGPK++; try { p[p.length - 1] = packCard(genEnc({ min: 2, luck: sl.luck || 0, shm: P.shm, evo: P.evo || 0, pkr: 1 })); } finally { PGPK--; } }
  pkPity(k, out);
  if (free) { S.fpk[k] -= free; if (S.fpk[k] <= 0) delete S.fpk[k]; }
  S.coins -= P.p * pay; out.cw = Object.assign({}, S.caught); out.nc = 0;
  for (const p of out) for (const e of p) { if (e.myst && praidAdd(e, k)) continue; if (e.myst || pkCatch(e)) { S.pend.push(e); continue; } const nw = !S.caught[e.id]; e.u = encMon(e).u; if (nw) out.nc += NEWCOIN[e.t] || 0; }
  S.coins += out.nc; S.packs = (S.packs || 0) + n; save();
  return out;
}
/* ---------- PAKKESHOWET: reglene (steg 7, område 4a; design.md 4a, valg A: «showet følger overraskelsen») ----------
   Sjansene og økonomien er de samme. Det nye er hva som får et øyeblikk, og hvor lenge. NIVÅET (pkLvl) måles mot pakken og mot samlingen din:
     3 hele showet    shiny og legendarisk, og epic når sjansen for epic i pakken er under 5 %. En gullpakke teller også som ett (pkPlan.gold).
     2 mellomstort    ny art, fire eller fem stjerner og Giant, og epic når sjansen er 5–30 % (Poké og Great)
     1 lite smell     epic ellers (Ultra, Master og pakkene over), og en ny art når nye arter er det vanlige for deg (pkNewX)
     0 ingenting      resten: de telles opp
   Før (pkBig i ui.js) fikk hver epic, shiny, legendarisk, Giant og femstjerners det samme store øyeblikket: ti per ti Master Packs. Nå kommer hele showet
   rundt én gang per ti (sim/t_pkshow.js).
   TIDSPLANEN (pkPlan) er ren data, så skjermen (pkshow.js) og simuleringen leser det samme. Budsjettet PKB i millisekunder: rivingen av flere pakker (rip),
   opptellingen (cnt), per treff hit pluss nivåets tid (lv), per trinn på det siste kortet (step, bak bryteren PKSTEP), per gullpakke (gold) og slutten (end).
   Blir åpningen lengre enn max (mange treff i en dyr pakke, eller en ny spiller der alt er nytt), snus de laveste treffene i ett drag (fast per kort).
   TRINNENE (PKSTEP): baksiden på det siste kortet gløder hvitt, blått, lilla og gull, ett slag om gangen, og stopper på kortets klasse (pkStepOf).
   Det går mot «ingen forvarsel» fra 26.11, så Jazz velger på videoen. PKSTEP = 0 er helt uten. */
let PKSTEP = 1;
const PKB = { rip: 2500, cnt: 1200, hit: 220, lv: [0, 300, 650, 3500], step: 380, gold: 1200, end: 700, max: 24000, fast: 110 };
const pkIvS = e => e.iv ? e.iv.reduce((a, b) => a + b, 0) : 0;
/* Rekkefølgen i bunken, mellom pakkene og mellom treffene: legendarisk over alt, så klassen, shiny, stjernene og størrelsen. Stigende: det sjeldneste sist. */
const pkQ = e => (e.myst ? 100 : 0) + e.t * 10 + (e.sh ? 25 : 0) + (e.iv ? starsFor(pkIvS(e)) : 0) + (e.sz === 3 ? 4 : e.sz === 2 ? 1 : 0);
/* Trinnet baksiden stopper på: 0 hvit (common og uncommon), 1 blå (rare), 2 lilla (epic), 3 gull (legendarisk og shiny). */
const pkStepOf = e => e.myst || e.sh || e.lg ? 3 : e.t >= 3 ? 2 : e.t >= 2 ? 1 : 0;
/* Nye arter er det vanlige når du mangler over halvparten av artene i områdene dine (cw = det du hadde fanget før åpningen). Da er en ny art alene et lite smell. */
function pkNewX(cw) { cw = cw || S.caught; let tot = 0, got = 0; for (const r of S.regions) for (let id = REG[r].a; id <= REG[r].b; id++) { tot++; if (cw[id]) got++; } return tot > 0 && got < tot / 2; }
function pkLvl(e, k, cw, ep, nx) {
  if (e.myst || e.sh || e.lg) return 3;   /* e.lg = den legendariske i demoen (packDraw med demo) */
  if (ep == null) ep = packOdds(k).epic;
  let l = e.t >= 3 ? (ep < 0.05 ? 3 : ep < 0.3 ? 2 : 1) : 0;
  const nw = !!cw && !cw[e.id], pot = !jOn() || has('nature');
  if (l < 2 && ((nw && !(nx == null ? pkNewX(cw) : nx)) || (pot && e.iv && starsFor(pkIvS(e)) >= 4) || (szOn() && e.sz === 3))) l = 2;
  if (!l && nw) l = 1;
  return l;
}
/* FORVARSELET (steg 7, 4a; Jazz 8.12: «desto bedre innhold pakken har … skal gi en ekstra effekt … som indikerer "her blir det noe bra"»). Tegnet på en uåpnet
   pakke regnes av innholdet, så det er aldri falskt: hvert kort gir poeng etter nivået (1, 2 eller 4), en legendarisk 4 til, en shiny som også er epic eller Giant
   2 til for hver, og en gullpakke 3. Tegnet: 2 poeng et glimt, 4 en glød som rister, 8 det sterkeste (lys som lekker ut). Det sterkeste krever altså en
   legendarisk eller en shiny epic Giant og liknende, og kommer rundt 0,3 ganger per ti Master Packs (sim/t_pkshow.js). Målt mot pakken (pks10): det plassene
   lover (en ny art, fire stjerner: 2 poeng hver), trekkes fra, og en legendarisk gir bare de 4 ekstra der sjansen for den er under 20 % per pakke. */
const PKSIG = [2, 4, 8];
function pkSig(p, k, cw, ep, nx, od) {
  od = od || packOdds(k); if (ep == null) ep = od.epic; if (nx == null) nx = pkNewX(cw);
  const P = PACKS[k], lgx = od.leg < 0.2 ? 4 : 0;
  let s = (pkIsGold(p, k) ? 3 : 0) - 2 * P.slots.filter(sl => sl.nw || sl.st).length;
  for (const e of p) s += [0, 1, 2, 4][pkLvl(e, k, cw, ep, nx)] + (e.myst || e.lg ? lgx : 0) + (e.sh && e.t >= 3 ? 2 : 0) + (e.sh && e.sz === 3 ? 2 : 0);
  return s >= PKSIG[2] ? 3 : s >= PKSIG[1] ? 2 : s >= PKSIG[0] ? 1 : 0;
}
/* Planen for en åpning. packs = pakkene slik openPacks ga dem (packs.cw = det du hadde fanget før), o = { cw, step, calm }.
   Svaret: n pakker, cards kort, nw nye arter, hits = treffene i rekkefølgen de vises (det beste sist; e = kortet, p = pakken, l = nivået, d = tida i ms,
   fast = snus i ett drag, st = antall trinn på det siste), gold = gullpakkene, l3 = øyeblikk med hele showet, t = tida per del, og ms = hele åpningen. */
function pkPlan(packs, k, o) {
  o = o || {}; const cw = o.cw || packs.cw || null, od = packOdds(k), ep = od.epic, nx = pkNewX(cw), step = o.step != null ? o.step : PKSTEP, n = packs.length, hits = [], gold = [], sp = new Set();
  let cards = 0;
  packs.forEach((p, i) => { if (pkIsGold(p, k)) gold.push(i); p.forEach(e => { cards++; if (cw && !e.myst && !cw[e.id]) sp.add(e.id); const l = pkLvl(e, k, cw, ep, nx); if (l) hits.push({ e, p: i, l, d: 0, fast: 0, st: 0 }); }); });
  hits.sort((a, b) => a.l - b.l || pkQ(a.e) - pkQ(b.e));
  const last = hits[hits.length - 1]; if (last && step) last.st = pkStepOf(last.e) + 1;
  const t = { rip: n > 1 ? Math.min(PKB.rip, 700 + 180 * n) : 0, gold: gold.length * PKB.gold, cnt: n > 1 ? PKB.cnt : 0, hits: 0, end: PKB.end };
  const tot = () => { t.hits = hits.reduce((a, h) => a + (h.d = h.fast ? PKB.fast : PKB.hit + PKB.lv[h.l] + h.st * (o.calm ? PKB.step / 2 : PKB.step)), 0); return t.rip + t.gold + t.cnt + t.hits + t.end; };
  let ms = tot();
  for (let lv = 1; lv <= 2 && ms > PKB.max; lv++) for (const h of hits) { if (ms <= PKB.max) break; if (h.l === lv && h !== last && !h.fast) { h.fast = 1; ms = tot(); } }
  return { k, n, cards, nw: sp.size, hits, gold, l3: hits.filter(h => h.l >= 3).length + gold.length, t, ms, sig: packs.map(p => pkSig(p, k, cw, ep, nx, od)) };
}
/* TELLEREN (S.pkst): o1 og o10 = åpninger av én og av flere pakker, s1 = «Open all» i én pakke, s10 = «Skip to the end», l3 = hele show som er vist.
   Hopper man over, er det kjedelig: tallet «Skip» per åpning skal ned etter det nye showet. Ingen migrering: adopt fyller feltet fra fresh(). */
/* Pakkene som kan kjøpes nå (ligapakken bare fra divisjonen den krever, som i butikken): regelkortet (pks16). */
const PKBUY = () => Object.keys(PACKS).filter(k => !PACKS[k].dv || (typeof divBest === 'function' && divBest() >= PACKS[k].dv));
function pkStat(f, n) { if (!S.pkst || typeof S.pkst !== 'object' || Array.isArray(S.pkst)) S.pkst = { o1: 0, s1: 0, o10: 0, s10: 0, l3: 0 }; S.pkst[f] = (S.pkst[f] || 0) + (n == null ? 1 : n); }
/* ---------- DOUBLE OR NOTHING (steg 7, 4a; Jazz 8.12: «noe gambling (ikke ekte penger) men som gjør det litt spennende») ----------
   Du satser en uåpnet pakke på et myntkast: kron, og du har to; mynt, og den er borte. Vinner du, kan du åpne dem eller satse alle igjen: 2 → 4 → 8 → 16
   (PKBETMAX). Sjansen er PKBETP = 50 %, vist åpent, så forventet antall pakker er 1,0 uansett hvor langt du går: spenning, ikke en avgift (koordinatoren 8.12).
   Bare uåpnede pakker kan satses, så ingenting er kjent på forhånd, og ikke under reisen for nye spillere (pkBetOn). INNSATSEN LIGGER SOM GRATISPAKKER
   (S.fpk): pkBetStart kjøper én hvis du ikke har en gratis fra før, og pkBet legger til eller tar bort pakkene og lagrer med en gang. Lukkes appen midt i,
   har du det du hadde etter siste kast. S.pkst.b og .bw teller kastene og de vunne. */
const PKBETP = 0.5, PKBETMAX = 16;
const pkBetOn = () => !jOn();
/* Kan pakken k satses nå? '' = ja, ellers grunnen: 'off' (reisen), 'lock' (nivå eller divisjon) eller 'coins'. En gratispakke trenger verken mynter eller nivå. */
function pkBetWhy(k) {
  const P = PACKS[k]; if (!P || !pkBetOn()) return 'off';
  if (S.fpk && S.fpk[k] > 0) return '';
  if ((P.lv && tlv() < P.lv) || (P.dv && typeof divBest === 'function' && divBest() < P.dv)) return 'lock';
  return S.coins < P.p ? 'coins' : '';
}
function pkBetStart(k) { if (pkBetWhy(k)) return false; S.fpk = S.fpk || {}; if (!(S.fpk[k] > 0)) { S.coins -= PACKS[k].p; S.fpk[k] = 1; } save(); return true; }
/* Ett kast med n pakker av slaget k (1, 2, 4 eller 8; du må ha dem som gratispakker). Svaret: { win, n }, der n er det du har etterpå (2n eller 0), eller null. */
function pkBet(k, n) {
  n = Math.floor(n || 0); if (!PACKS[k] || !pkBetOn() || n < 1 || n * 2 > PKBETMAX || !S.fpk || !(S.fpk[k] >= n)) return null;
  const win = Math.random() < PKBETP;
  if (win) S.fpk[k] += n; else { S.fpk[k] -= n; if (S.fpk[k] <= 0) delete S.fpk[k]; }
  pkStat('b'); if (win) pkStat('bw'); save();
  return { win, n: win ? n * 2 : 0 };
}
function openPack(k) { const o = openPacks(k, 1); if (!o) return null; o[0].cw = o.cw; o[0].nc = o.nc; return o[0]; }
/* PAKKE-RAIDET (pa1, Jazz 24.11: «Legendaries … at man får de i raid heller istedet for å fange de? da får man intro på pokemons også. Det blir da et
   pakke-raid, ikke et vanlig raid»). En legendarisk fra en pakke venter som et eget raid i S.praid (en liste med { k, id, sh, lv, fl, hx, at, pk }),
   utenom det vanlige raidet (S.raid) og uten å røre det: ikke forsøkene, ikke dagen og ikke trekningen. Introen, arenaen og kampen er som i et vanlig
   raid (raidBattle med R0), og nivået settes etter laget når pakken åpnes, som når et raid viser seg (raidLvFor, gulvet raidFloor, raidHx; Jazz: «Som
   et vanlig raid»), så trening før kampen hjelper. ETT FORSØK (Jazz 24.11): det brukes i det kampen starter (praidUse), og taper laget, er den borte.
   Vinner det, er den din (finishPraid), med XP til laget, men uten myntene og gjenstandene fra et vanlig raid: pakken var prisen. Hvem det er, er
   hemmelig til introen. e.pr = nøkkelen, så åpningen vet hvilket raid kortet ble. false = arten har ikke noe raid (da venter den i gresset som før).
   by = navnet på bossen når raidet er premien for å slå Cynthia eller Ghetsis (cg1, Jazz 25.11; legPrize i league.js): det samme raidet med ett forsøk,
   men det heter «Legendary raid» og sier hvem det kom fra. Uten by er det et pakke-raid (pk = pakken). */
function praidAdd(e, pk, by) {
  if (typeof LEG === 'undefined' || !LEG[e.id] || typeof raidLvFor !== 'function') return false;
  const t = LEG[e.id].t, k = S.uid++;
  if (!Array.isArray(S.praid)) S.praid = [];
  /* prism1 (Jazz 19.12: «prism lure funker på raids i pakker, og alle raids»): et Prism Lure som venter, brukes av det neste raidet som dukker opp, også
     dette (som raidSpawn for det vanlige raidet): sjansen prismP for shiny, og pz = lokket ble brukt her. Er raidet alt shiny, står lokket til neste.
     Kortet i pakken (e.sh) røres ikke: om raidet ble shiny, ser du først i introen, som i det vanlige raidet. */
  let sh = e.sh ? 1 : 0, pz = 0;
  if (!sh && prismHas() && typeof prismP === 'function') { prismUse(); pz = 1; sh = Math.random() < prismP() ? 1 : 0; }   /* prism2: det faste lokket står */
  S.praid.push(Object.assign({ k, id: e.id, sh, lv: raidLvFor(t), fl: raidFloor(), hx: +raidHx(t).toFixed(2), at: dayKey(), pk: pk || '' }, by ? { by } : {}, pz ? { pz } : {}));
  e.pr = k; return true;
}
const praidBy = k => (Array.isArray(S.praid) ? S.praid : []).find(r => r.k === k) || null;
/* prg1 (Jazz 20.12: «legendaries man får i pakker … slitsomt å alltid må slåss mot de … om jeg allerede har de»; svarene: «Gresset, kast som før»,
   «Bare meg»): et pakke-raid med en art du har fanget før, kan sendes til gresset i stedet. Der er den et vanlig legendarisk møte: nivået som for et
   møte (som raidCatch), fire kast og vanlig fangstsjanse (den kan stikke av), og shiny som raidet var (også et trekk med Prism Lure). Ingen XP til
   laget og ingen duplikatregel som i raidet. Bare pakke-raid (ikke premien fra en boss, R.by), og bare for eieren (isAdmin). e.prg = kom fra et raid. */
const prgOk0 = R => !!(R && !R.by && typeof LEG !== 'undefined' && LEG[R.id] && S.caught && S.caught[R.id] && typeof isAdmin === 'function' && isAdmin());
const prgOk = (R) => nx('prgOk', prgOk0, R);
function praidGrass(k) {
  const L = Array.isArray(S.praid) ? S.praid : [], i = L.findIndex(r => r.k === k), R = i >= 0 ? L[i] : null;
  if (!prgOk(R)) return null;
  const e = genEnc({ ids: [R.id] }); e.sh = R.sh ? 1 : 0; e.prg = 1;
  L.splice(i, 1); S.pend.unshift(e); save();
  return e;
}
/* Sjansene i en pakke slik de er for deg akkurat nå (rutene og nivået ditt teller), regnet nøyaktig: hver plass har sin fordeling
   (tierDist, pluss plassens egne sjanser for epic og legendarisk), og plassene er uavhengige. rare og epic = minst én i pakken,
   t = andelen av kortene i hver klasse. Gullpakken (god) er blandet inn med sin sjanse (pa1), så tallene stemmer med trekningen. */
function packOdds(k) {
  const P = PACKS[k], g = P.god || 0, a = slotOdds(P.slots), b = g ? slotOdds(pkGoldSlots(P)) : a, mix = (x, y) => (1 - g) * x + g * y;
  const sh1 = typeof sh2On === 'function' && sh2On() ? Math.min(SH2P.cap, shinyOdds() / charmM() * SHINYN / SH2P.n * P.shm * (typeof evShiny === 'function' ? evShiny() : 1)) : Math.min(SHINYCAP, shinyOdds() * P.shm * (typeof evShiny === 'function' ? evShiny() : 1));
  return { rare: mix(a.rare, b.rare), epic: mix(a.epic, b.epic), leg: mix(a.leg, b.leg), shiny: 1 - Math.pow(1 - sh1, P.slots.length), t: a.t.map((x, i) => mix(x, b.t[i])), gold: g };
}
function slotOdds(slots) {
  const n = slots.length, t = [0, 0, 0, 0, 0]; let noRare = 1, noEpic = 1, noLeg = 1;
  for (const sl of slots) {
    const lg = sl.leg || 0, ep = sl.ep || 0, d = tierDist({ min: sl.min || 0, luck: sl.luck || 0 }), d3 = ep ? tierDist({ min: 3, luck: sl.luck || 0 }) : null;
    /* En plass for en ny art (nw): klassene blant artene du mangler, likt fordelt som i packDraw (i en gullpakke bare dem fra plassens klasse); finnes ingen, den vanlige trekningen. */
    const nwi = sl.nw && typeof pkNewIds === 'function' ? pkNewIds(sl.gd ? sl.min : 0) : null, nwd = nwi && nwi.length ? nwi.reduce((a, id) => { a[tierOf(id)] += 1 / nwi.length; return a; }, [0, 0, 0, 0, 0]) : null;
    const p = nwd || d.map((x, i) => (i === 4 ? lg : 0) + (d3 ? ep * d3[i] : 0) + (1 - lg - ep) * x);
    p.forEach((x, i) => { t[i] += x / n; }); noRare *= p[0] + p[1]; noEpic *= 1 - p[3]; noLeg *= 1 - lg;
  }
  return { rare: 1 - noRare, epic: 1 - noEpic, leg: 1 - noLeg, t };
}
/* Salgsverdi: sjeldenheten teller mest. Steg 1.7: epic er sjeldnere og verdt mer (før 450), og det den er født med teller (salgsbonus):
   STARSELL etter fødte stjerner (1–5), SZSELL etter størrelsen. En shiny har alltid fem stjerner, og det ligger alt i de fem gangene. */
const SELL = [10, 30, 100, 1000, 3000], STARSELL = [1, 1, 1, 1.2, 2, 4], SZSELL = [1, 1, 1.2, 3];
/* st2 (1A): salget følger gullstjernene sterkere. */
const STARSELL2 = [1, 1, 1.5, 2, 4, 10];
/* Et salg gir aldri under SELLMIN (dup1, 1.12): et vanlig duplikat fra en pakke ga 3 mynter. Det løfter en pakke med under 10 mynter i snitt (en Poké Pack
   gir rundt halve prisen tilbake om alt selges, med PKSELL 0,5 fra dup8), så ingen pakke blir lønnsom å kjøpe for å selge. */
const SELLMIN = 10;
const qualM = m => (m.iv && !m.sh ? (st2On() ? STARSELL2 : STARSELL)[starsFor(m.bs != null ? m.bs : m.iv.reduce((a, b) => a + b, 0))] : 1) * SZSELL[szOf(m)];
/* Et kort fra en pakke kan slippes for mynter (sammendraget etter åpningen): det gir det den ville vært verdt solgt. Et vanlig kort er alt i samlingen
   (e.u, v92) og selges derfra (sell, samme verdi); et som venter i gresset, tas bort derfra. Legendariske slippes ikke. */
const encValue = e => Math.max(SELLMIN, Math.round(SELL[e.t] * (e.sh ? 5 : 1) * (e.pk ? PKSELL : 1) * qualM(e)));
function releaseEncs(list) {
  let v = 0, n = 0;
  for (const e of list) {
    if (e.myst || e.t >= 4) continue;
    const i = S.pend.indexOf(e), m = i < 0 && e.u ? monBy(e.u) : null;
    if (i >= 0) { S.pend.splice(i, 1); const x = encValue(e); S.coins += x; v += x; n++; }
    else if (m && m.pk) { const x = sell(m); if (x) { v += x; n++; } }
  }
  if (n) save();
  return { v, n };
}
/* Pakkekort hører ikke hjemme i gresset (v92; fra pk4 heller ikke epic og shiny). Ventet noen der fra en eldre versjon av appen, går de inn i samlingen
   (ved lasting, adopt), med myntene for en ny art som en fangst ville gitt. En legendarisk som kom i gresset før pakke-raidene (pa1), blir der og møtes som før.
   Kort for kort, og et kort som feiler, blir liggende: lasting av lagringen (load) skal aldri stoppe her. */
function pkSweep() {
  let n = 0;
  for (const e of Array.isArray(S.pend) ? S.pend.slice() : []) {
    if (!(e && e.pk && e.id && !e.myst && !pkCatch(e))) continue;
    try { const nw = !S.caught[e.id]; encMon(e); S.pend.splice(S.pend.indexOf(e), 1); if (nw) S.coins += NEWCOIN[e.t] || 0; n++; } catch (_) {}
  }
  return n;
}
const STMULT = [1, 0.22, 0.07];
/* Dagens mål: tre små delmål som gir noe med en gang de nås. */
const QUESTS = [
  { m: 25, n: 'first session', r: '3 Poké Balls', give: () => { S.items.poke += 3; } },
  { m: 180, n: '3 hours', r: '100 coins', give: () => { S.coins += 100; } },
  { m: 300, n: '5 hours', r: 'Rare Candy', give: () => { S.items.candy += 1; } }
];

/* ---------- Arter ---------- */
const D = id => DEX[id - 1];
const _st = {};
const stageOf = id => { if (_st[id] != null) return _st[id]; let s = 0, d = D(id); while (d[4] && s < 2) { s++; d = D(d[4]); } return (_st[id] = s); };
const isLeg = id => !!(D(id)[6] & 3);
/* Hvor ofte en art dukker opp i trekningen: fangstraten, mindre for de utviklede. Epic-linjene er alltid vanskelige å finne: fangstraten teller
   høyst som EPICCR (Magikarp 255 og Axew 75 teller som 30), så de 19 linjene deler omtrent den samme sjansen som de tolv før v88. */
const wOf = id => (tierOf(id) === 3 ? Math.min(D(id)[3], EPICCR) : D(id)[3]) * STMULT[stageOf(id)] * TIERW[tierOf(id)];
/* SJELDENHET (steg 1, ønske 4): hele utviklingslinja har samme klasse.
     Epic      alle linjer der den sterkeste sisteformen har samlet basisverdi EPICTOP eller mer, uansett hvor vanlig førsteformen er (v88, Jazz
               20.11: «noen pokemons kan flyttes over på epic slik at det blir mer variasjon i epic, da man får mange av de samme. Tenker f.eks
               gyarados som epic»). 19 linjer, 51 arter: de pseudo-legendariske, Snorlax, Volcarona, Haxorus, Archeops, Electivire og Magmortar
               som før, og Gyarados, Milotic, Kingdra, Arcanine, Togekiss, Slaking og Blissey (før rare: like sterke, men vanlige å finne).
               De dukker sjelden opp (EPICCR i wOf). Før v88: 7 poeng (funn + styrke), 12 linjer.
   Under det er klassen summen av to ting (Jazz 16.11: «kombiner hvor vanskelig de er å finne med potensial i base power de har også»):
     funn    RTYF: fangstraten til førsteformen (den styrer også hvor ofte linja dukker opp):  ≤ 75 = 3 · ≤ 130 = 2 · ≤ 200 = 1 · ellers 0
     styrke  RTYP: samlet basisverdi for den sterkeste sisteformen:  600 = 5 · 540 = 4 · 500 = 3 · 440 = 1 · ellers 0
   RTYCUT: 4 poeng = Rare, 3 = Uncommon, ellers Common.
     Rare      sterk nok til at det teller (Gengar, Lapras, Rhyperior), eller vanskelig å finne og ikke svak (starterne med 6 poeng, Eevee,
               fossilene, Scyther).
     Uncommon  vanlige linjer som blir sterke (Crobat, Flygon, Gardevoir), og sjeldne som ikke blir det (Sableye, Ditto, Drifblim).
     Common    alt annet.
   Flaksen, plassene i pakkene, nivået på møtet, SELL og NEWCOIN følger klassen. */
const RTYF = [[75, 3], [130, 2], [200, 1]], RTYP = [[600, 5], [540, 4], [500, 3], [440, 1]], RTYCUT = [3, 4], EPICTOP = 540, EPICCR = 30;
const _lr = {}, _lt = {};
const lineRoot = id => { if (_lr[id]) return _lr[id]; let r = id; while (D(r)[4]) r = D(r)[4]; return (_lr[id] = r); };
const lineTop = id => { const r = lineRoot(id); if (_lt[r] == null) for (let i = 1; i <= DEX.length; i++) { const q = lineRoot(i), t = BST[i - 1].reduce((a, b) => a + b, 0); if (!(_lt[q] >= t)) _lt[q] = t; } return _lt[r]; };
/* Poengene bak klassen: f = funn, p = styrke, s = summen (regelkortet og hjelpen viser dem). */
const rarePts = id => { const cr = D(lineRoot(id))[3], t = lineTop(id), f = (RTYF.find(x => cr <= x[0]) || [0, 0])[1], p = (RTYP.find(x => t >= x[0]) || [0, 0])[1]; return { f, p, s: f + p, cr, top: t }; };
/* SJELDENHETEN PER LINJE (steg 7, 4a; Jazz 8.12: «Ta en agent til å rangere de og etter hvor gode spillene legger de opp til å være, hvor sjeldne de er, og hvor
   kule de er»). Tre agenter rangerte alle 281 linjene 1–10 på hver sin akse; samlet poeng = 0,4 × styrke + 0,2 × sjeldenhet + 0,4 × kul (styrke og kul teller mest,
   som Jazz sa om Gyarados). Epic fra 7,6, rare fra 4,6 og uncommon fra 3,8, og en linje flyttet seg bare når den lå minst 0,4 forbi grensa. Godkjent 8.12.
   Grunnlaget og alle endringene med grunn: dev/steg7/pakker/klasser. TIERL er rotnummeret til linja (lineRoot) per klasse; resten er Common.
   Formelen over (rarePts) brukes ikke lenger til klassen. */
const TIERL = {
  3: [1, 4, 7, 58, 92, 123, 129, 131, 133, 147, 246, 255, 258, 280, 349, 371, 374, 390, 443, 446, 447, 570, 610, 633, 636],
  2: [
    37, 54, 63, 66, 72, 77, 79, 81, 90, 95, 102, 104, 111, 115, 116, 120, 127, 128, 137, 138, 140, 142, 152, 155, 158, 172, 173, 175, 190, 193,
    198, 200, 207, 214, 215, 216, 220, 227, 228, 231, 236, 239, 240, 241, 252, 285, 287, 304, 318, 328, 333, 335, 345, 347, 355, 359, 387, 393, 396, 403,
    406, 408, 410, 440, 442, 449, 451, 453, 458, 479, 495, 498, 501, 529, 532, 551, 554, 561, 564, 566, 602, 607, 619, 621, 624, 627, 629
  ],
  1: [
    27, 29, 32, 41, 50, 52, 56, 60, 74, 88, 108, 109, 114, 132, 170, 174, 179, 194, 203, 204, 211, 213, 234, 235, 238, 270, 298, 299, 302, 303,
    307, 309, 320, 324, 336, 337, 338, 341, 343, 351, 361, 363, 369, 415, 418, 425, 436, 459, 506, 524, 535, 538, 539, 540, 543, 546, 559, 562, 577, 588,
    594, 595, 597, 613, 615, 622, 626, 632
  ]
};
const _tl = {}; for (const t of [1, 2, 3]) for (const r of TIERL[t]) _tl[r] = t;
const _tr = {};
const tierOf = id => {
  if (_tr[id] != null) return _tr[id];
  if (isLeg(id)) return (_tr[id] = 4);
  return (_tr[id] = _tl[lineRoot(id)] || 0);
};
/* Vekten per klasse i trekningen (wOf): holder andelen av hver klasse i gresset og pakkene som med formelen før (målt på lagringen til Jazz 8.12,
   dev/steg7/pakker/klasser/forslag.js), så det er hvilke arter som er hvor som endres, ikke hvor ofte. */
const TIERW = [1.305, 0.619, 0.822, 0.7, 1];
const regOf = id => id <= 151 ? 1 : id <= 251 ? 2 : id <= 386 ? 3 : id <= 493 ? 4 : 5;
const EVO = {};
DEX.forEach((d, i) => { if (d[4]) (EVO[d[4]] = EVO[d[4]] || []).push(i + 1); });
/* XP-kurven: 12 · nivå² · (1 + nivå/25). De første nivåene går omtrent som før; nivå 50 koster tre ganger så mye som med den gamle kurven (12 · nivå²)
   og nivå 100 fem ganger, så laget ikke er utlært etter en måned. xpAtOld brukes bare til å regne om lagringer fra før (migrate8). */
const xpAtOld = l => 12 * l * l;
const xpAt = l => Math.round(12 * l * l * (1 + l / 25));
const XPT = Array.from({ length: 102 }, (_, l) => xpAt(l));
/* NIVÅTAKET (steg 7, område 2): XP gir nivåer opp til lvCap() (league.js: toppen av den høyeste divisjonen du har nådd + 15). Resten spares i m.xp og gir nivåene
   når taket løftes (divCapUp). Ingen går ned: en som står over taket fra før, blir stående. Gir nivået etterpå. */
function xpAdd(m, x) { m.xp += x; const cap = typeof lvCap === 'function' ? lvCap() : 100; m.lv = Math.max(m.lv, Math.min(cap, lvOf(m.xp))); return m.lv; }
const capOf = m => !!m && m.lv >= (typeof lvCap === 'function' ? Math.min(100, lvCap()) : 100);
/* På skjermen: taket vises bare når det er under 100 (på 100 er det ikke noe tak å vise). */
const capTag = m => capOf(m) && m.lv < 100;
const lvOf = xp => { let a = 1, b = 100; while (a < b) { const m = (a + b + 1) >> 1; if (XPT[m] <= xp) a = m; else b = m - 1; } return a; };

/* ---------- Stats, natur, IV/EV og angrep ----------
   Hver Pokémon har iv (0–31 per stat, trukket ved fangst), ev (trenes av fokusminutter), nat (natur 0–24) og mv (opptil fire angrep).
   Statrekkefølge: HP, Attack, Defense, Sp. Atk, Sp. Def, Speed. */
const SN = ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'];
const NAT = ['Hardy', 'Lonely', 'Brave', 'Adamant', 'Naughty', 'Bold', 'Docile', 'Relaxed', 'Impish', 'Lax', 'Timid', 'Hasty', 'Serious', 'Jolly', 'Naive', 'Modest', 'Mild', 'Quiet', 'Bashful', 'Rash', 'Calm', 'Gentle', 'Sassy', 'Careful', 'Quirky'];
const NST = [1, 2, 5, 3, 4];
const natUp = n => NST[Math.floor(n / 5)], natDn = n => NST[n % 5];
/* Mega-former (og de to urformene): [art, tillegg i navnet, type 1, type 2, basestats, bildenummer hos PokeAPI]. De ligger utenfor Pokédexen:
   en Pokémon er Mega når den har feltet mega (plassen i lista + 1). Mega-former dukker aldri opp i vanlige møter. */
const MEGA = [[3, '', 11, 3, [80, 100, 123, 122, 120, 80], 10033], [6, 'X', 9, 15, [78, 130, 111, 130, 85, 100], 10034], [6, 'Y', 9, 2, [78, 104, 78, 159, 115, 100], 10035], [9, '', 10, -1, [79, 103, 120, 135, 115, 78], 10036], [15, '', 6, 3, [65, 150, 40, 15, 80, 145], 10090], [18, '', 0, 2, [83, 80, 80, 135, 80, 121], 10073], [26, 'X', 12, -1, [60, 135, 95, 90, 95, 110], 10304], [26, 'Y', 12, -1, [60, 100, 55, 160, 80, 130], 10305], [36, '', 17, 2, [95, 80, 93, 135, 110, 70], 10278], [65, '', 13, -1, [55, 50, 65, 175, 105, 150], 10037], [71, '', 11, 3, [80, 125, 85, 135, 95, 70], 10279], [80, '', 10, 13, [95, 75, 180, 130, 80, 30], 10071], [94, '', 7, 3, [60, 65, 80, 170, 95, 130], 10038], [115, '', 0, -1, [105, 125, 100, 60, 100, 100], 10039], [121, '', 10, 13, [60, 100, 105, 130, 105, 120], 10280], [127, '', 6, 2, [65, 155, 120, 65, 90, 105], 10040], [130, '', 10, 16, [95, 155, 109, 70, 130, 81], 10041], [142, '', 5, 2, [80, 135, 85, 70, 95, 150], 10042], [149, '', 15, 2, [91, 124, 115, 145, 125, 100], 10281], [150, 'X', 13, 1, [106, 190, 100, 154, 100, 130], 10043], [150, 'Y', 13, -1, [106, 150, 70, 194, 120, 140], 10044], [154, '', 11, 17, [80, 92, 115, 143, 115, 80], 10282], [160, '', 10, 15, [85, 160, 125, 89, 93, 78], 10283], [181, '', 12, 15, [90, 95, 105, 165, 110, 45], 10045], [208, '', 8, 4, [75, 125, 230, 55, 95, 30], 10072], [212, '', 6, 8, [70, 150, 140, 65, 100, 75], 10046], [214, '', 6, 1, [80, 185, 115, 40, 105, 75], 10047], [227, '', 8, 2, [65, 140, 110, 40, 100, 110], 10284], [229, '', 16, 9, [75, 90, 90, 140, 90, 115], 10048], [248, '', 5, 16, [100, 164, 150, 95, 120, 71], 10049], [254, '', 11, 15, [70, 110, 75, 145, 85, 145], 10065], [257, '', 9, 1, [80, 160, 80, 130, 80, 100], 10050], [260, '', 10, 4, [100, 150, 110, 95, 110, 70], 10064], [282, '', 13, 17, [68, 85, 65, 165, 135, 100], 10051], [302, '', 16, 7, [50, 85, 125, 85, 115, 20], 10066], [303, '', 8, 17, [50, 105, 125, 55, 95, 50], 10052], [306, '', 8, -1, [70, 140, 230, 60, 80, 50], 10053], [308, '', 1, 13, [60, 100, 85, 80, 85, 100], 10054], [310, '', 12, -1, [70, 75, 80, 135, 80, 135], 10055], [319, '', 10, 16, [70, 140, 70, 110, 65, 105], 10070], [323, '', 9, 4, [70, 120, 100, 145, 105, 20], 10087], [334, '', 15, 17, [75, 110, 110, 110, 105, 80], 10067], [354, '', 7, -1, [64, 165, 75, 93, 83, 75], 10056], [358, '', 13, 8, [75, 50, 110, 135, 120, 65], 10306], [359, '', 16, -1, [65, 150, 60, 115, 60, 115], 10057], [359, 'Z', 16, 7, [65, 154, 60, 75, 60, 151], 10307], [362, '', 14, -1, [80, 120, 80, 120, 80, 100], 10074], [373, '', 15, 2, [95, 145, 130, 120, 90, 120], 10089], [376, '', 8, 13, [80, 145, 150, 105, 110, 110], 10076], [380, '', 15, 13, [80, 100, 120, 140, 150, 110], 10062], [381, '', 15, 13, [80, 130, 100, 160, 120, 110], 10063], [382, 'Primal', 10, -1, [100, 150, 90, 180, 160, 90], 10077], [383, 'Primal', 4, 9, [100, 180, 160, 150, 90, 90], 10078], [384, '', 15, 2, [105, 180, 100, 180, 100, 115], 10079], [398, '', 1, 2, [85, 140, 100, 60, 90, 110], 10308], [428, '', 0, 1, [65, 136, 94, 54, 96, 135], 10088], [445, '', 15, 4, [108, 170, 115, 120, 95, 92], 10058], [445, 'Z', 15, -1, [108, 130, 85, 141, 85, 151], 10309], [448, '', 1, 8, [70, 145, 88, 140, 70, 112], 10059], [448, 'Z', 1, 8, [70, 100, 70, 164, 70, 151], 10310], [460, '', 11, 14, [90, 132, 105, 132, 105, 30], 10060], [475, '', 13, 1, [68, 165, 95, 65, 115, 110], 10068], [478, '', 14, 7, [70, 80, 70, 140, 100, 120], 10285], [485, '', 9, 8, [91, 120, 106, 175, 141, 67], 10311], [491, '', 16, -1, [70, 120, 130, 165, 130, 85], 10312], [500, '', 9, 1, [110, 148, 75, 110, 110, 75], 10286], [530, '', 4, 8, [110, 165, 100, 65, 65, 103], 10287], [531, '', 0, 17, [103, 60, 126, 80, 126, 50], 10069], [545, '', 6, 3, [60, 140, 149, 75, 99, 62], 10288], [560, '', 16, 1, [65, 130, 135, 55, 135, 68], 10289], [604, '', 12, -1, [85, 145, 80, 135, 90, 80], 10290], [609, '', 7, 9, [60, 75, 110, 175, 110, 90], 10291], [623, '', 4, 7, [89, 159, 105, 70, 105, 55], 10313]];
/* ms1 (14.12): alle Mega- og Primal-formene har animerte bilder i Black/White-stil hos PokeAPI (forfra, bakfra og shiny; sjekket 15.12), så de får flagget (plass 6) her.
   Før sto de som stillbilder på 96 × 96 med luft rundt: uten animasjon, og de svevde over plattformen (Mega Heatran, Mega Staraptor, Primal Kyogre …). */
MEGA.forEach(g => { if (g[6] == null) g[6] = 1; });
/* Giratina i Origin Forme ligger i samme liste (den er en form, ikke en Mega): [.., bildenummer, 1 = har animert bilde fra Black/White, høyde i dm]. */
MEGA.push([487, 'Origin', 7, 15, [150, 120, 100, 120, 100, 90], 10007, 1, 69]);
const ORIGIN = MEGA.length;
/* Deoxys sine former ligger her også. I raid åpner den i Attack Forme, går i Defense Forme når kampen er i gang, og tilbake i Attack Forme når den blir rasende (raidForm). */
const DEOXYS = 386;
MEGA.push([DEOXYS, 'Defense', 13, -1, [50, 70, 160, 70, 160, 90], 10002, 1, 17]);
const DEOXD = MEGA.length;
MEGA.push([DEOXYS, 'Attack', 13, -1, [50, 180, 20, 180, 20, 150], 10001, 1, 17]);
const DEOXA = MEGA.length;
/* FORMENE TIL DE LEGENDARISKE (steg 1.6, ønske 19): verdier og typer fra spillene, og de byttes på kortet (formOpts, setForm). De står sist i lista,
   for plassen i MEGA er det lagringen husker (m.mega). Meloetta og Genesect bytter i kampen, ikke her. */
MEGA.push([DEOXYS, 'Speed', 13, -1, [50, 95, 90, 95, 90, 180], 10003, 1, 17]);
MEGA.push([492, 'Sky', 11, 2, [100, 103, 75, 120, 75, 127], 10006, 1, 4]);
MEGA.push([641, 'Therian', 2, -1, [79, 100, 80, 110, 90, 121], 10019, 1, 14]);
MEGA.push([642, 'Therian', 12, 2, [79, 105, 70, 145, 80, 101], 10020, 1, 30]);
MEGA.push([645, 'Therian', 4, 2, [89, 145, 90, 105, 80, 91], 10021, 1, 13]);
MEGA.push([646, 'Black', 15, 14, [125, 170, 100, 120, 90, 95], 10022, 1, 33]);
MEGA.push([646, 'White', 15, 14, [125, 120, 90, 170, 100, 95], 10023, 1, 36]);
MEGA.push([647, 'Resolute', 10, 1, [91, 72, 90, 129, 90, 108], 10024, 1, 14]);
/* Meloetta bytter til Pirouette Forme i kampen når den bruker Relic Song (formTo i battle.js), og er alltid i Aria Forme ellers: den velges ikke på kortet. */
MEGA.push([648, 'Pirouette', 0, 1, [100, 128, 90, 77, 77, 128], 10018, 1, 6]);
const PIROU = MEGA.length;
/* Former som ikke er Mega: de teller ikke som Mega Evolution, og navnet står som det er. */
const FORMS = new Set(['Origin', 'Defense', 'Attack', 'Speed', 'Sky', 'Therian', 'Black', 'White', 'Resolute', 'Pirouette']);
/* Navnet på grunnformen til artene som har former, og det en form krever (som i spillene: Kyurem smelter sammen med Zekrom eller Reshiram). */
const FORM0 = { 386: 'Normal', 487: 'Altered', 492: 'Land', 641: 'Incarnate', 642: 'Incarnate', 645: 'Incarnate', 646: 'Kyurem', 647: 'Ordinary' };
const FORMNEED = { Black: 644, White: 643 };
/* Formen en art har når den dukker opp (Giratina kommer i Origin Forme og kan byttes på kortet). */
const defForm = id => id === 487 ? ORIGIN : 0;
const megaOf = m => m && m.mega ? MEGA[m.mega - 1] : null;
/* Formene en Pokémon kan byttes mellom på kortet: [plass i MEGA + 1 (0 = grunnformen), navnet, hva som mangler ('' = kan velges)]. */
function formOpts(m) {
  if (!m || !FORM0[m.id]) return [];
  const out = [];
  MEGA.forEach((g, k) => { if (g[0] === m.id && FORMS.has(g[1])) { const need = FORMNEED[g[1]]; out.push([k + 1, g[1], need && !S.mons.some(x => x.id === need) ? `Needs ${D(need)[0]}` : '']); } });
  return [[0, FORM0[m.id], '']].concat(out.sort((a, b) => a[1] < b[1] ? -1 : 1));
}
const formName = m => { const g = megaOf(m); return g && FORMS.has(g[1]) ? g[1] : FORM0[m.id] && !m.mega ? FORM0[m.id] : ''; };
/* KYUREM (som i spillene): smelter den sammen, blir Glaciate til Freeze Shock (Black) eller Ice Burn (White) og Scary Face til Fusion Bolt eller
   Fusion Flare, og tilbake igjen når den skilles. */
const KYU = { '': ['Glaciate', 'Scary Face'], Black: ['Freeze Shock', 'Fusion Bolt'], White: ['Ice Burn', 'Fusion Flare'] };
function kyuMoves(m, from, to) {
  const a = KYU[from] || KYU[''], b = KYU[to] || KYU[''], ix = n => MOVES.findIndex(x => x[0] === n);
  a.forEach((n, i) => { const p = m.mv.indexOf(ix(n)), q = ix(b[i]); if (p >= 0 && q >= 0) { if (m.mv.includes(q)) m.mv.splice(p, 1); else m.mv[p] = q; } });
}
function setForm(m, k) { const o = formOpts(m).find(x => x[0] === k); if (locked() || !o || o[2] || (m.mega || 0) === k) return false; const f0 = formName(m); m.mega = k; if (m.id === 646) kyuMoves(m, f0, formName(m)); save(); return true; }
const isMega = m => { const g = megaOf(m); return !!g && !FORMS.has(g[1]); };
/* Mega Evolution i kamp. megaOpts = formene en art har (plass i MEGA + 1; Charizard og Mewtwo har to). En egen Pokémon kan mega-utvikle seg når
   du har Mega Ring (S.ring, fra den første Champion du slår) og den har fått en Mega Stone (m.ms = formen; S.items.mstone er steinene du har).
   De legendariske bruker ikke vanlige steiner: deres vinnes ved å slå dem i raid (S.lst[art] = 1), og gjelder alle du eier av arten.
   Motstandere og raid-bosser bærer formen sin i ms. Én Mega per side per kamp; formen varer kampen ut. */
const megaOpts = id => MEGA.reduce((a, g, k) => { if (g[0] === id && !FORMS.has(g[1])) a.push(k + 1); return a; }, []);
const megaName = k => spName({ id: MEGA[k - 1][0], mega: k });
const hasStone = id => !!(S.lst && S.lst[id]);
function megaForm(src) {
  if (!src || src.mega) return 0;
  const o = megaOpts(src.id); if (!o.length) return 0;
  if (!src.u) return o.includes(src.ms) ? src.ms : 0;
  if (!S.ring) return 0;
  if (isLeg(src.id)) return hasStone(src.id) ? (o.includes(src.ms) ? src.ms : o[0]) : 0;
  return o.includes(src.ms) ? src.ms : 0;
}
/* Gir en Mega Stone til en av dine (bruker opp steinen), eller bytter form på en som alt har en (gratis). Legendariske bytter bare form. */
function bondMega(m, k) {
  const o = megaOpts(m.id); if (locked() || !S.ring || !o.includes(k)) return false;
  if (isLeg(m.id)) { if (!hasStone(m.id)) return false; m.ms = k; dupUnmark(m); save(); return true; }
  if (!o.includes(m.ms)) { if (!(S.items.mstone > 0)) return false; S.items.mstone--; }
  m.ms = k; dupUnmark(m); save(); return true;
}
/* Når en Pokémon forlater deg (salg, bytte), får du steinen dens tilbake. */
function unbond(m) { if (m && m.ms && !isLeg(m.id) && megaOpts(m.id).includes(m.ms)) { S.items.mstone = (S.items.mstone || 0) + 1; m.ms = 0; return true; } return false; }
/* Høyden i Pokédexen (meter), til størrelsen i kamp. */
const HT = '070a14060b11050a1003070b03060a030b0f0307030c14230408060a04080d05090e060d060b050a081005080c030a0a0f0207040a0811050a0713060a0d090d0f080f10070a110910040a0e0a110c10030a080e120b11090c030f0d100f580a10040d050c0414040a0f0e0c060c0a130b0a16040c060d080b0d0f0e0b0d0f0e09411903030a080908040a050d12151110141228161404090c12050911060b17081207100a0e050b12050c0303030306020f06080e0404080c0b0406080803080c040e090a051407050d0f060c0f0b5c060e0512060f0906120708040b060609091511060e12050b060e0c070e0406070c0f131514060c1434260605091104091304070f050a040503060a070c050c0f050a0d0307060c0408100508040c080e14050808060a0f0a17020a060b0506040915060d060f040407060304110812149107130507090b070b14040d040b0d1b0a0c0409060b050f0a0f070f063e030a060b081014060c06070f080b0e0411120a06060b0f060c101112130e142d23460311040b1605090c04081103060c050a030a05090e02090910050d020509030c04070b040503090c040c040c0909050a02040a050d050606050a070e1306070c0814080d070d0e040c0a0a160b0c11181412100f130a08141909100e160d03030303362a11252d0f04030f022004060821050a1005080f050b04090c040b060b060a060a060b03060c0810040911040903070b060c0e05080f0d0e03050c040c190307050b0a070a0f060d0a030e060b0e0511070c050e06130710040504070f03060a050d040b0d061304050a02060c160c0108060a030606020c15050a03060a060a12051a0b040807090e100a1c051010050f050c0e03080e120b101513140f0f201d0f1e0e060f';
const htOf = (id, mega) => { const g = mega ? MEGA[mega - 1] : null; return (g && g[7] ? g[7] : parseInt(HT.substr((id - 1) * 2, 2), 16) || 10) / 10; };
/* Kjønn: GR er andelen hunner i åttedeler per art (9 = uten kjønn). m.g: 0 = hann, 1 = hunn, 2 = uten kjønn. */
const GR = '1111111114444444444444444444888000666666444444444444444442244422222244444444444499444444444444444449944440044444848444499448224044491111911111199944499111111111444444444444661144444444444444444441144494444444664444444444464444444444944008228899944499911111111144444444444444444444444444444449444226466444444444440844444444444444444444449944449911114444444444444444444416444999999809999911111111144444444444411114801844444444444444664449944844444111444444444444494442214114490448999999499899999911111111144444441111114444444444444442224440044444444884444444444444411114411666664444444444444444444444999444444444444494444449944400884444444999009909999';
const rollG = (id, r) => { const q = +GR[id - 1]; return q === 9 || isNaN(q) ? 2 : (r == null ? Math.random() : r) * 8 < q ? 1 : 0; };
const GSYM = ['♂', '♀', ''];
const megaBst = k => MEGA[k][4].reduce((a, c) => a + c, 0);
/* Artsnavnet med form (Shadow, Mega, Primal). mName gir kallenavnet hvis Pokémonen har fått et. */
const spName = m => { const g = megaOf(m), n = (m.sh === 2 ? 'Shadow ' : '') + D(m.id)[0]; return g ? (g[1] === 'Primal' ? 'Primal ' + n : FORMS.has(g[1]) ? n : 'Mega ' + n + (g[1] ? ' ' + g[1] : '')) : n; };
const mName = m => m.nn || spName(m);
/* Kallenavn: bokstaver, tall og noen få tegn (de som finnes i skrifta på HP-boksene), høyst 12. Tomt navn fjerner kallenavnet. */
const cleanNick = s => String(s || '').replace(/[^A-Za-z0-9 .\-?]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12);
function setNick(m, s) { const n = cleanNick(s); if (n && n !== D(m.id)[0]) m.nn = n; else delete m.nn; save(); return m.nn || ''; }
/* Arceus med en plate er den typen (Multitype). */
const ARCEUS = 493, plateTy = m => { const h = m && m.id === ARCEUS && m.item ? HELD[m.item] : null; return h && h.ty != null ? h.ty : -1; };
const mTypes = m => { const g = megaOf(m), p = plateTy(m); return p >= 0 ? [p, -1] : g ? [g[2], g[3]] : [D(m.id)[1], D(m.id)[2]]; };
/* STØRRELSEN (steg 1.6–1.7, ønske 6 og 18): det en Pokémon er født med og som aldri kan trenes. Bare HP endres, så moderat at en favoritt aldri
   blir ubrukelig. m.sz: 0 Small, 1 Normal (feltet mangler), 2 Large, 3 Giant. Giant 2 %, Large 15 %, Small 15 %; de legendariske er alltid Normal.
   r = et tall i [0, 1) når størrelsen skal følge noe fast (migrate17). Vises bare når den ikke er Normal, og på reisen først når den er forklart. */
const SZN = ['Small', 'Normal', 'Large', 'Giant'], SZHP = [0.97, 1, 1.03, 1.06];
const szOf = m => m && m.sz != null ? m.sz : 1;
const rollSz = (id, r) => { if (isLeg(id)) return 1; r = r == null ? Math.random() : r; if (typeof pgOn === 'function' && pgOn() && Object.keys(S.caught || {}).length >= 500) return r < 0.04 ? 3 : r < 0.34 ? 2 : r < 0.49 ? 0 : 1;   /* pg6 (7c): Large og Giant ×2 */
  return r < 0.02 ? 3 : r < 0.17 ? 2 : r < 0.32 ? 0 : 1; };
const szOn = () => !jOn() || has('size');
/* Hvor mye høyere verdiene til en shiny er: SHINYST, en shiny Arceus SHINYARC, ellers 1 (statsOf, og shiny-linja i Battle Frontier, ff2). */
const shMul = m => m && m.sh ? (m.sh === 1 && m.id === ARCEUS ? SHINYARC : SHINYST) : 1;
/* m.xl (steg 7, område 2) = ekte styrke over nivå 100: verdiene regnes som på nivå lv + xl. Bare motstandere har det (Legend og raidene øverst). */
function statsOf(m) {
  const b = m.mega ? MEGA[m.mega - 1][4] : BST[m.id - 1], up = natUp(m.nat), dn = natDn(m.nat), sx = shMul(m) * goldM(m), L = m.lv + (m.xl || 0);
  return b.map((B, i) => {
    const core = Math.floor((2 * B + ivOf(m, i) + Math.floor(m.ev[i] / 4)) * L / 100);
    if (i === 0) return m.id === 292 ? 1 : Math.floor(Math.floor((core + L + 10) * sx) * SZHP[szOf(m)]);
    const v = core + 5;
    return Math.floor((up === dn ? v : i === up ? Math.floor(v * 1.1) : i === dn ? Math.floor(v * 0.9) : v) * sx);
  });
}
/* Angrepene arten kan på dette nivået, i den rekkefølgen de læres. */
function movesAt(id, lv) { const l = LEARN[id - 1], out = []; for (let i = 0; i < l.length; i += 2) if (l[i] <= lv && !out.includes(l[i + 1])) out.push(l[i + 1]); return out; }
/* De fire nyeste, men alltid minst ett som gjør skade hvis arten har det. */
function defaultMoves(id, lv) {
  const known = movesAt(id, lv), live = known.filter(x => !(window.DEADMV && DEADMV.has(x))), all = live.length ? live : known, mv = all.slice(-4);
  if (!mv.some(x => MOVES[x][2] > 0)) { const d = all.filter(x => MOVES[x][2] > 0).pop(); if (d != null) mv[0] = d; }
  return mv;
}
function nextMove(m) { const l = LEARN[m.id - 1]; for (let i = 0; i < l.length; i += 2) if (l[i] > m.lv && !m.mv.includes(l[i + 1])) return { lv: l[i], mv: l[i + 1] }; return null; }
function judge(m) {
  const s = m.iv.reduce((a, b) => a + b, 0), best = m.iv.indexOf(Math.max(...m.iv));
  if (typeof pgOn === 'function' && pgOn() && s >= PGS5) return { t: 'Exceptional', best, sum: s };   /* pg7 (forslag 9) */
  return { t: s >= 186 ? 'Flawless' : s >= 151 ? 'Outstanding' : s >= 121 ? 'Great' : s >= 91 ? 'Above average' : 'Decent', best, sum: s };
}
/* STJERNENE (ønske 18): én rad. Født = judge på de egentlige IV-ene, og endres aldri. Nå = det samme med hypertrente verdier regnet som 31.
   STYRKEN (ønske 20) = summen av verdiene slik de er nå (nivå, IV, EV, natur, shiny, form og størrelse): det den faktisk stiller med. */
const starsFor = s => s >= (typeof pgOn === 'function' && pgOn() ? PGS5 : 186) ? 5 : s >= 151 ? 4 : s >= 121 ? 3 : s >= 91 ? 2 : 1;
const bornStars = m => starsFor(m.iv.reduce((a, b) => a + b, 0)), nowStars = m => starsFor(m.iv.reduce((a, b, i) => a + ivOf(m, i), 0));
/* st2 (1A): gullkraften. Hver gullstjerne (født) over den første gir ST2G på alle verdiene, bare for spillerens egne (m.u finnes). */
const ST2G = 0.02;
const goldM = m => st2On() && m && m.u != null && m.iv ? 1 + ST2G * Math.max(0, bornStars(m) - 1) : 1;
/* st2b: raidbossen følger gullkraften til laget (Jazz 16.00). g = snittet av goldM for de seks (1 uten gullstjerner og uten st2). Bossen får
   ST2RL × (g − 1) × nivået i ekstranivåer, og Arceus HP × (1 + ST2ARC × ST2RL × (g − 1)). Stilt med sim/perleg.js mot laget til Jazz. */
const ST2RL = 2, ST2ARC = 1.5;
const goldTeam = party => { if (!st2On() || !party || !party.length) return 1; let s = 0; for (const m of party) s += goldM(m); return s / party.length; };
const goldRaidXl0 = (party, lv) => Math.round(lv * ST2RL * (goldTeam(party) - 1));
const goldRaidXl = (party, lv) => nx('goldRaidXl', goldRaidXl0, party, lv);
const goldRaidM = (party, id) => id === ARCEUS ? 1 + ST2ARC * ST2RL * (goldTeam(party) - 1) : 1;
/* st2 (1A): Dex husker den beste fødte per art (S.gsv = { art: beste IV-sum }), også når den er solgt eller byttet bort. gstBest = stjernene. */
function gstNote(m) { if (!m || !m.iv || m.sh) return; const s = m.iv.reduce((a, b) => a + b, 0), o = S.gsv || (S.gsv = {}); if ((o[m.id] || 0) < s) o[m.id] = s; }
function gstBest(id) { let s = (S.gsv || {})[id] || 0; for (const m of S.mons) if (m.id === id && m.iv && !m.sh) s = Math.max(s, m.iv.reduce((a, b) => a + b, 0)); return s ? starsFor(s) : 0; }
const pwOf0 = m => statsOf(m).reduce((a, b) => a + b, 0);
const pwOf = (m) => nx('pwOf', pwOf0, m);
/* Det en shiny har over en vanlig av samme art med de samme nivåene og treningen (IV 15 i alt): per verdi, og hvor mye av det som er IV-ene. */
function shinyGain(m) {
  if (m.sh !== 1) return null;
  const base = Object.assign({}, m, { sh: 0, iv: [15, 15, 15, 15, 15, 15], ht: null }), ivs = Object.assign({}, m, { sh: 0, ht: null }), a = statsOf(base), b = statsOf(ivs), c = statsOf(m);
  return { d: c.map((v, i) => v - a[i]), iv: b.map((v, i) => v - a[i]), sum: c.reduce((x, y) => x + y, 0) - a.reduce((x, y) => x + y, 0) };
}
/* pg6 (forslag 7b): IV-gulvet etter Dex-sporet (bak pg). */
const pgIvF = () => { if (!(typeof pgOn === 'function' && pgOn())) return 0; const n = Object.keys(S.caught || {}).length; return n >= 600 ? 10 : n >= 500 ? 8 : n >= 400 ? 5 : 0; };
const rollIv = egg => { const f = pgIvF(); return Array.from({ length: 6 }, () => { const v = egg ? Math.max(rnd(32), rnd(32)) : rnd(32); return f ? Math.max(f + rnd(32 - f), egg ? v : 0) : v; }); };
function ensure(m) {
  if (!m.iv) m.iv = rollIv(); if (!m.ev) m.ev = [0, 0, 0, 0, 0, 0]; if (m.nat == null) m.nat = rnd(25); if (!m.nm) m.nm = [];
  /* Kjønnet til dem som fantes før kjønn ble innført, følger av nummeret og fangsttidspunktet, så det blir likt på alle enheter. */
  if (m.g == null) m.g = rollG(m.id, m.u ? (((m.u * 2654435761 + (m.at || 0) % 100003 * 40503) >>> 0) % 1000) / 1000 : null);
  if (!m.mv || !m.mv.length) m.mv = defaultMoves(m.id, m.lv);
  return m;
}
/* Trening for mynter, på kortet til hver Pokémon – som i spillene, og med de samme takene.
   IV (Individual Values): det den ble født med, 0 til 31 i hver verdi. IV-er kan ikke trenes. Men fra nivå HTLV kan en verdi HYPERTRENES (Bottle Cap
   i spillene): da regnes den som 31 i kamp, mens den egentlige IV-en står (m.ht[i] = 1; Hidden Power følger fortsatt den egentlige). HTP mynter per
   verdi, uansett hvor lav den var. (Før kostet det per poeng som manglet, og fra nivå 1: da var perfekte verdier nesten gratis.)
   EV (Effort Values): det trening legger på, høyst EVMAX (252) i én verdi og EVTOT (510) til sammen, så to verdier kan trenes helt opp. Fire EV er
   ett poeng på nivå 100. Kjøpes som vitaminer (EVP mynter per poeng), og partneren får dem også av fokusøkter. Trening kan fjernes fra en verdi
   uten å få noe igjen, så poengene kan legges et annet sted.
   På nivå 100 er full IV verdt 31 poeng i en verdi og full EV 63: de to har ulike tak og trenes hver for seg, og ingen av dem kan gå over taket. */
const EVP = 10, HTP = 1000, HTLV = 50, EVMAX = 252, EVTOT = 510;
const ivOf = (m, i) => m.ht && m.ht[i] ? 31 : m.iv[i];
const VIT = ['HP Up', 'Protein', 'Iron', 'Calcium', 'Zinc', 'Carbos'];
const evSum = m => m.ev.reduce((a, b) => a + b, 0);
const evRoom = (m, i) => Math.max(0, Math.min(EVMAX - m.ev[i], EVTOT - evSum(m)));
/* Så mange poeng et ønske om n faktisk gir: aldri mer enn det er plass til og råd til. */
const trainCut = () => typeof evPrice === 'function' ? evPrice() : 1, evPriceOf = n => Math.ceil(n * EVP * trainCut());
const evCan = (m, i, n) => { n = Math.max(0, Math.min(n, evRoom(m, i))); while (n > 0 && evPriceOf(n) > S.coins) n--; return n; };
function buyEv(m, i, n) { n = locked() ? 0 : evCan(m, i, n); if (!(n > 0)) return 0; m.ev[i] += n; const pc = evPriceOf(n); S.coins -= pc; if (tr2On()) { m.evc = m.evc || [0, 0, 0, 0, 0, 0]; m.evc[i] += pc; } dupUnmark(m); save(); return n; }   /* tr2: m.evc = det EV-ene kostet */
function clearEv(m, i) { const n = locked() ? 0 : m.ev[i]; if (n) { if (tr2On() && m.evc && m.evc[i]) { S.coins += m.evc[i]; m.evc[i] = 0; } m.ev[i] = 0; save(); } return n; }   /* tr2: det de kostet, kommer tilbake */
/* Hypertrening av én verdi: prisen (0 når verdien alt er 31), og om nivået er høyt nok. */
const PGHTP = 65, PGS5 = 165;   /* pg7 (forslag 8 og 9) */
const ivCost = (m, i) => ivOf(m, i) >= 31 ? 0 : Math.ceil((typeof pgOn === 'function' && pgOn() ? PGHTP * (31 - ivOf(m, i)) : HTP) * trainCut());
const htOk = m => m.lv >= HTLV;
function buyIv(m, i) { const c = locked() ? 0 : ivCost(m, i); if (!(c > 0) || !htOk(m) || S.coins < c) return 0; if (!m.ht) m.ht = [0, 0, 0, 0, 0, 0]; m.ht[i] = 1; S.coins -= c; dupUnmark(m); save(); return c; }
/* EV-er fra økter legges først i den staten som alt er mest trent, og ellers i artens beste stat (maks 252 per stat, 510 totalt). For en Pokémon
   som bare er trent av økter, er det samme rekkefølge som før; har du selv kjøpt trening i en stat, fortsetter øktene der. */
function addEv(m, n) {
  const order = BST[m.id - 1].map((b, i) => [m.ev[i] > 0 ? 1000 + m.ev[i] : b, i]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  let tot = evSum(m);
  for (const i of order) { const add = Math.min(n, EVMAX - m.ev[i], EVTOT - tot); if (add > 0) { m.ev[i] += add; tot += add; n -= add; } if (n <= 0) break; }
}
/* Etter nivåøkning: nye angrep læres rett inn hvis det er ledig plass. Er alle fire plassene brukt, venter angrepet i m.nm til du har valgt
   om det skal læres (som i spillene). m.nw = 1 gir utropstegnet i lagoversikten til kortet er åpnet. */
function learnUp(m, l0) {
  const l = LEARN[m.id - 1], out = { learned: [], avail: [] };
  if (!m.nm) m.nm = [];
  for (let i = 0; i < l.length; i += 2) if (l[i] > l0 && l[i] <= m.lv && !m.mv.includes(l[i + 1]) && !m.nm.includes(l[i + 1])) {
    if (m.mv.length < 4) { m.mv.push(l[i + 1]); out.learned.push(MOVES[l[i + 1]][0]); m.nw = 1; } else { m.nm.push(l[i + 1]); out.avail.push(MOVES[l[i + 1]][0]); }
  }
  return out;
}
/* Utropstegnet: noe nytt som ikke er sett ennå. Angrep som venter på svar, teller bare til kortet er åpnet (m.ns = hvor mange av dem som er sett). */
const hasNews = m => !!(m.nw || (m.nm && m.nm.length > (m.ns || 0)));
const seeNews = m => { const n = (m.nm || []).length; if (m.nw || (m.ns || 0) !== n) { m.nw = 0; m.ns = n; save(true); return true; } return false; };
/* Svar på «vil lære»: forget = angrepet som byttes ut, eller null for å la være. */
function resolveMove(m, mv, forget) {
  m.nm = (m.nm || []).filter(x => x !== mv); if (m.ns > m.nm.length) m.ns = m.nm.length;
  if (forget != null) { const i = m.mv.indexOf(forget); if (i >= 0) m.mv[i] = mv; }
  save();
}
/* Nivåer for ville Pokémon følger laget: vanlige ligger rundt ditt nivå, sjeldne lavere. Utviklede former dukker først opp når du er høyt nok. */
const refLv = () => { const p = S.party.map(monBy).filter(Boolean); return p.length ? Math.max(...p.map(m => m.lv)) : 5; };
function reqLv(id) {
  const st = stageOf(id); if (!st) return 1;
  const d = D(id);
  if (st === 1 && D(d[4])[6] & 4) return 1;
  const own = d[5] || [0, 18, 34][st];
  return st === 2 ? Math.max(own, reqLv(d[4]) + 1) : own;
}
/* NIVÅET PÅ ET MØTE (steg 1c.6, Jazz 16.11): det følger arten mer enn laget, så en Dratini ikke kommer på nivå 68.
   - En som skal utvikle seg, kommer under nivået den utvikler seg på (Dratini under 30), en i midten mellom de to (Dragonair 30–54), og en
     ferdig utviklet litt over nivået den blir til på. Laget teller bare litt (pull), og aldri over lagets høyeste nivå.
   - Jo sjeldnere, jo lavere i spennet (WILDDOWN per klasse). Epic i første form kommer på WILDEPIC (5–15) og trenes opp fra bunnen.
   - De legendariske kommer på et fast nivå uansett lag: LEGLV[0] for de vanlige og LEGLV[1] for de største (raidklasse 2 og over).
   Pakkene, premiene og raidfangsten bruker samme regel (alle går gjennom genEnc). Egg klekkes som før på nivå 1.
   Før: rundt lagets høyeste nivå, litt lavere jo sjeldnere (60 % for de legendariske). */
const LEGLV = [40, 50], WILDEPIC = [5, 15], WILDDOWN = [1, 0.9, 0.65, 0.3, 0.3];
function wildLv(id, t) {
  const P = Math.max(2, refLv());
  if (isLeg(id)) return typeof LEG !== 'undefined' && LEG[id] && LEG[id].t >= 2 ? LEGLV[1] : LEGLV[0];
  const lo = Math.max(2, reqLv(id)), st = stageOf(id) && reqLv(id) > 1 ? 1 : 0, nx = (EVO[id] || []).map(reqLv).filter(x => x > lo), hi = nx.length ? Math.min(...nx) - 1 : lo + (st ? 10 : 22);
  let lv;
  if (t >= 3 && !st) lv = WILDEPIC[0] + rnd(WILDEPIC[1] - WILDEPIC[0] + 1);
  else { const pull = Math.max(0, Math.min(1, (P - lo) / 50)); lv = lo + (hi - lo) * (0.15 + 0.45 * pull + 0.3 * Math.random()) * WILDDOWN[t]; }
  return Math.max(2, Math.min(P, Math.round(lv)));
}
/* ARTEN STYRER KASTET (steg 1c.6, C2): hvert møte har et lynne som leses av artens verdier og typer, og det endrer måleren, ikke tiden.
     skit   sky (rask og skjør, som Abra): to kast, så er den borte, men sonen er bred
     heavy  tung (mye HP, eller hard og treg, som Snorlax): fire kast, treg markør og liten sone
     rest   urolig (fugler og raske insekter): markøren skifter fart
     fierce hissig (mye Attack, som Mankey): sonen flytter seg
     calm   rolig: som før
   tr = kast, g og au = tillegg til grønn og gull sone (prosent), sp = ganger farten, jit/drift = bevegelsen (aim i ui.js).
   Lynnet settes når møtet lages (e.tp), så møter som ventet fra før, er som de var. De legendariske har alltid fire kast og rolig måler. */
const TEMPER = {
  calm: { n: 'Calm', d: 'green = good · gold = perfect', tr: 3 },
  skit: { n: 'Skittish', d: 'Two throws, then it is gone. A wide zone.', tr: 2, g: 12, au: 3 },
  heavy: { n: 'Heavy', d: 'Slow marker, small zone, four throws.', tr: 4, g: -8, sp: 0.68 },
  rest: { n: 'Restless', d: 'The marker changes speed.', tr: 3, g: 2, jit: 1 },
  fierce: { n: 'Fierce', d: 'The zone moves. Wait for it.', tr: 3, g: 4, drift: 1 }
};
function temperOf(id) {
  if (isLeg(id) || typeof BST === 'undefined') return 'calm';
  const b = BST[id - 1], s = b.reduce((a, c) => a + c, 0), d = D(id), ty = t => d[1] === t || d[2] === t;
  if (b[5] / s >= 0.22 && (b[0] + b[2]) / s <= 0.24) return 'skit';
  if (b[0] / s >= 0.24 || ((b[0] + b[2]) / s >= 0.42 && b[5] / s <= 0.12)) return 'heavy';
  if (ty(2) || (ty(6) && b[5] / s >= 0.18)) return 'rest';
  if (b[1] / s >= 0.23 && b[1] >= b[3] * 1.5) return 'fierce';
  return 'calm';
}
const encTr = e => isLeg(e.id) ? 4 : (TEMPER[e.tp] || TEMPER.calm).tr;
/* KJEDER SOM I POKÉ RADAR (steg 1c.6, Jazz 15.11): fanger du samme art flere ganger på rad, stiger shiny-sjansen.
   S.chain = { id: første form i linja, n: lengden, sg: hvordan tua dens rister (0–2) }. En fangst starter en kjede når ingen er i gang.
   I gresset (radarScreen i ui.js) rister én tue som kjeden: går du inn der, møter du arten igjen, og møtet BRUKER OPP et av dem som venter
   (chainFuel: et vanlig møte av samme klasse eller sjeldnere, det minst sjeldne først, aldri en shiny, en fra en pakke eller en premie).
   Slik blir de vanlige verdt noe, og kjeden lager ikke flere eller sjeldnere Pokémon enn du ellers ville fått.
   Kjeden ryker når den stikker av eller slippes, eller når du går inn i en annen tue mens kjedetua står der. Finnes det ikke noe å bruke opp,
   hviler kjeden. chainOdds(n) = shiny-sjansen for neste i kjeden: grunnsjansen ganger 1 + CHAINK[0]·n + CHAINK[1]·n², aldri over SHINYCAP
   (uten andre bonuser: 1 av 79 ved 10, 1 av 37 ved 20, 1 av 21 ved 30 og taket 1 av 15 fra 38; rundt én shiny i en kjede på 40).
   En fanget i kjeden fødes også litt bedre: hver IV er minst CHAINIV[0]·n (høyst CHAINIV[1]), og fra CHAINEGG[0] kan den kunne et egg-angrep. */
const CHAINK = [0.2, 0.008], CHAINIV = [0.5, 15], CHAINEGG = [5, 0.05, 0.5];
const chainOdds0 = (n, id) => typeof sh2On === 'function' && sh2On() ? Math.min(SH2G.kcap, grassOdds() * (1 + CHAINK[0] * n + CHAINK[1] * n * n) * shHuntM(id)) : Math.min(SHINYCAP, shinyOdds() * (1 + CHAINK[0] * n + CHAINK[1] * n * n));   /* sh2: gresset */
const chainOdds = (n, id) => nx('chainOdds', chainOdds0, n, id);
const plainEnc = e => !e.sh && !e.myst && !e.sure && !e.pk && !e.iv && !e.rr && e.ch == null && e.t < 4 && !isLeg(e.id);
function chainFuel() { const C = S.chain; if (!C) return null; const t = tierOf(C.id); let f = null; for (const e of S.pend) if (plainEnc(e) && e.t >= t && (!f || e.t < f.t)) f = e; return f; }
function chainEnter() {
  const C = S.chain, f = chainFuel(); if (!C || !f) return null;
  const e = genEnc({ ids: [C.id] }); e.sh = Math.random() < chainOdds(C.n, C.id) ? 1 : 0; e.ch = C.n; S.pend[S.pend.indexOf(f)] = e; save();
  return e;
}
function chainCaught(e, mon) {
  const b = lineRoot(e.id), C = S.chain;
  if (e.ch != null && C && C.id === b) {
    const n0 = C.n; C.n++; S.chbest = Math.max(S.chbest || 0, C.n); let egg = -1;
    if (!mon.sh) { const fl = Math.min(CHAINIV[1], Math.floor(n0 * CHAINIV[0])); if (fl > 0) mon.iv = mon.iv.map(v => Math.max(v, fl)); }
    if (n0 >= CHAINEGG[0] && Math.random() < Math.min(CHAINEGG[2], CHAINEGG[1] * n0) && typeof eggGive === 'function') egg = eggGive(mon);
    return { n: C.n, egg };
  }
  if (!C && !isLeg(e.id) && e.t < 4 && !e.sure) { S.chain = { id: b, n: 1, sg: rnd(3) }; return { n: 1, egg: -1, start: 1 }; }
  return null;
}
/* Kjeden når et møte i den slippes (letGo og radaren i ui.js): den ender. ask = bare teksten i spørsmålet. jakt.js tar over (den mister noen ledd). */
function chainLos(ask) { const n = S.chain.n; if (!ask) S.chain = null; return ask ? `Your chain of ${n} will end.` : `Your chain of ${n} ended.`; }

/* ---------- Tilstand ---------- */
const KEY = 'fokusdex.v1';
/* NYSTART (v164): v2-introen, «Start fresh» og NG+ kommer ved nytt semester (Jazz 15.12); til da er de av. */
const NYSTART = false;
/* LYDMIKSEN (lyd1–lyd4, 15.12, LYDMIKS.md): MIXOLD = miksen fra før (main v162). lyd11 (15.12, Jazz: «Juster all lyd til slik de var før»): den er standard igjen,
   og localStorage fokusdex.mix = 'ny' gir den nye (til å sammenligne på samme bygg). Leses én gang når appen starter. */
/* ETT ORD FOR RAIDET (samlingen, huben 15.12 etter v166): «Fight» starter alle raid (før «Face it», «Challenge it», «Start · one attempt»), og navnet er «Raid»
   (før også «Pack raid» og «Legendary raid»). rw(ny, gammel) der tekstene står. localStorage fokusdex.rword = '0' gir det gamle. */
const RWORD = (() => { try { return !(typeof localStorage !== 'undefined' && localStorage.getItem('fokusdex.rword') === '0'); } catch (_) { return true; } })();
const rw = (n, o) => RWORD ? n : o;
const MIXOLD = (() => { try { return !(typeof localStorage !== 'undefined' && localStorage.getItem('fokusdex.mix') === 'ny'); } catch (_) { return true; } })();
/* lyd11: skyverne slik den gamle miksen leser dem. En lagring på mig 22 (demoen: migrate22 ga musikken 70 → 100 og skrikene ×1,434) regnes tilbake (÷1,434, som cryK),
   så den låter som før og ingen skyver flytter seg. Effektskyveren (vol) rørte migrate22 aldri, så den leses som den står. En ny migrering (mig 23) må holde dette riktig. */
const sld = k => { const v = S[k] == null ? 70 : S[k]; return MIXOLD && S.mig >= 22 && k !== 'vol' ? Math.min(100, v / 1.434) : v; };
function fresh() {
  return {
    v: 1, mig: MIXOLD ? 21 : 22, rev: 0, at: '', xp: 0, coins: 0, uid: 1, started: 0,
    items: { poke: 20, great: 0, ultra: 0, dusk: 0, master: 0, gberry: 0, candy: 0, stone: 0, mstone: 0, incense: 0, potion: 0, super: 0, hyper: 0, maxp: 0, heal: 0, revive: 0, maxrev: 0, ash: 0, fseal: 0 }, charm: 0, ring: 0, lst: {},
    lure: 0, slure: 0, prism: 0, shb: null,
    mons: [], party: [], seen: {}, caught: {}, regions: [1], region: 1, routes: [1], eggs: [], pend: [], praid: [], pity: {}, incOn: 0,
    log: {}, fm: {},
    fag: {}, extra: ['annet'],
    last: { fag: 'annet', min: 60 }, cap: 360, sound: 0, cries: 1, vol: MIXOLD ? 70 : 100, cvol: MIXOLD ? 70 : 100, mvol: MIXOLD ? 70 : 100, tvol: 100, timer: null,
    lad: { n: 0, lap: 0, best: 0, day: '', lost: '', next: null, seen: [], dv: 1, ds: 1, dsh: 0, dvb: 1, dw: 0, td: 0, dr: 0, dwk: null },
    fac: { run: null, best: 0, lost: '', fsx: [] },   /* fsx: NFO, motstandernes arter fra de siste løpene (nfoRunEnd i league.js) */
    fxp: 0,
    /* eng: løpet i enga (steg 7, område 4b; engDay i game.js). d = dagen, k = komboen, kb = dagens beste, n = fanget i dag, m = trinnene som er nådd (bit 1, 2 og 4
       for kombo 10, 20 og 30), sh = shiny-trinnet gjelder resten av dagen, b = beste kombo noensinne, x = felles-XP fra fangsten i dag, st = kast (t) og treff (h)
       for kombo 0–9, 10–19 og 20 og over. */
    eng: { d: '', k: 0, kb: 0, n: 0, m: 0, sh: 0, b: 0, x: 0, st: { t: [0, 0, 0], h: [0, 0, 0] } },
    pkst: { o1: 0, s1: 0, o10: 0, s10: 0, l3: 0, b: 0, bw: 0 },
    raid: null, boost: null, bfast: 0, music: 1, av: '',
    /* diff: vanskelighetsgrad (0 Easy, 1 Normal, 2 Hard). hfx/hty: vis effektivitet på angrepene og typer i kamp. */
    diff: 1, hfx: 1, hty: 1,
    /* isn: introene spilleren har sett helt ut, per art ({ 493: 1 }): en intro med noskip (Arceus) kan hoppes over hele veien fra andre gang (legendIntro i bui.js). */
    isn: {},
    /* sndc: lyden er avgjort (v95, Jazz 25.11: «Lyden skal være på som standard for nye spillere etter sync er skrudd på»). 0 = ikke ennå: lyden står som den
       er (av for en ny spiller), og første gang Sync kobles til, slås den på (ghLink). 1 = spilleren har slått den av eller på selv (Settings, eller knappen
       på hodetelefonkortet), 2 = slått på da Sync ble koblet til. */
    sndc: 0,
    /* r3d: Kyogre, Groudon eller Articuno som et av de neste raidene (v98, migrate19, r3dPick i league.js): arten mens det venter, −arten når det er brukt,
       0 = ingen (nye spillere fra v98, og en lagring som ikke var startet). */
    r3d: 0,
    jk: null   /* NATT: jakten (jkS i jakt.js fyller den) */
  };
}
let S = fresh();
/* Tar i bruk en lagring (fra enheten, synk eller sikkerhetskopi) og oppgraderer gamle lagringer der fagene var faste. */
/* Versjon 9: en shiny har full IV i alt (det gjelder også dem som er fanget før). */
function migrate9() { for (const m of S.mons) if (m.sh && Array.isArray(m.iv)) m.iv = [31, 31, 31, 31, 31, 31]; S.mig = 9; }
/* Raid fra før «den viser seg selv»-reglene (ingen S.raid.at) fikk aldri de nye feltene: kortet kunne si «attempt 1 of 2» og «last attempt» på én gang,
   og raidet sto framme før dagens kamper. De stilles på nytt etter reglene som gjelder nå: samme legendariske, ingen brukte forsøk, og skjult til
   dagens kamper er ferdige (er de alt ferdige, står kortet der som før). */
function migrate10() {
  const R = S.raid;
  if (R && !R.at) { let done = false; try { done = !!S.lad.day && typeof dayDone === 'function' && dayDone(); } catch (_) {} R.tries = 0; R.day = ''; R.at = dayKey(); R.hid = done ? 0 : 1; R.nw = 0; delete R.seen; raidRelevel(R); }
  S.mig = 10;
}
/* Det første raidet skal være Mewtwo eller Arceus (S.humb, se raidPick i league.js). Venter det alt et raid du verken har sett eller prøvd deg på, og
   du aldri har vunnet et raid, er det dette som blir det første møtet. Har du vunnet et raid før, er du forbi det. */
function migrate11() {
  const R = S.raid;
  if (S.st && S.st.rw > 0) S.humb = 1;
  else if (R && !R.dk && !R.seen && !R.tries && !S.humb && typeof LEG !== 'undefined') {
    const two = [150, 493].filter(id => !S.mons.some(m => m.id === id));
    if (two.length) { R.id = two[rnd(two.length)]; delete R.hx; R.sh = 0; raidRelevel(R); S.humb = 1; }
  }
  S.mig = 11;
}
/* Mewtwo og Deoxys har byttet klasse (Mewtwo står nå sammen med Arceus, Deoxys er mytisk): et raid som venter, får nivået den nye klassen gir.
   En Dark Mewtwo du alt eier, får det den mørke alltid har (IV 31, Timid, og EV fullt ut hvis den ikke er trent ferdig). */
/* SPRÅK: forklaringer og introduksjoner kan leses på norsk (S.lang = 'no'). Navn, typer, angrep, knapper og faner står alltid på engelsk.
   tl(tekst, verdier): den engelske teksten er nøkkelen, LNO[tekst] den norske; {navn} byttes med verdier.navn. Mangler en oversettelse, står den engelske. */
const LNO = {
  'Trainer League is open too': 'Trainer League er også åpen', '1 try left today': '1 forsøk igjen i dag', '{n} tries left today': '{n} forsøk igjen i dag', 'Unlimited tries until midnight': 'Ubegrenset med forsøk til midnatt', 'Catch it in the grass instead': 'Fang den i gresset i stedet', 'It is waiting in the grass.': 'Den venter i gresset.', 'You have this species already. In the grass instead: four throws as usual, and it can flee. No XP for your team.': 'Du har arten fra før. I gresset i stedet: fire kast som vanlig, og den kan stikke av. Ingen XP til laget.', 'Free choice and unlimited tries until midnight': 'Fritt valg og ubegrenset med forsøk til midnatt', 'Free choice until midnight': 'Fritt valg til midnatt', 'Continue your Gym defense': 'Fortsett gymforsvaret', 'Gym Leader is open too': 'Gym Leader er også åpen', 'Battle {n}': 'Kamp {n}', 'bonus today': 'bonus i dag',   /* lg4 */
  'See their team': 'Se laget deres', 'New rentals after battle 8': 'Nye leie-Pokémon etter kamp 8',
  'Pick 4 of 11: your four and seven new.': 'Velg 4 av 11: dine fire og sju nye.',
  'My exam is done: count today as a full 6-hour day': 'Eksamen er ferdig: tell i dag som en full dag på 6 timer', 'Exam done: today counts as a full 6-hour day.': 'Eksamen ferdig: i dag teller som en full dag på 6 timer.', 'Today already counts as a full day.': 'I dag teller allerede som en full dag.',
  /* fbn1 (v136): det nye i Battle Frontier */
  'Read this first': 'Les dette først', "It's short, and it helps you win.": 'Det er kort, og det hjelper deg å vinne.',
  'Battle Frontier has been rebuilt. Five quick cards show what is new. Take half a minute: it pays off in your first run.': 'Battle Frontier er bygget om. Fem korte kort viser hva som er nytt. Bruk et halvt minutt: det lønner seg i det første løpet.',
  'Battle Frontier is new': 'Battle Frontier er ny', 'Much better, and balanced for every level.': 'Mye bedre, og balansert for alle nivåer.',
  'Far more exciting rewards: packs for every win.': 'Mye mer spennende belønninger: pakker for hver seier.', 'Many more different Pokémon, with varied moves.': 'Mange flere ulike Pokémon, med varierte angrep.',
  'The number': 'Tallet', 'Every Pokémon has a number from 0 to 100: how many of 100 one-on-one battles against the Frontier field it wins. Higher is better.': 'Hver Pokémon har et tall fra 0 til 100: hvor mange av 100 dueller én mot én mot feltet i Frontier den vinner. Høyere er bedre.',
  "Sometimes you're unlucky": 'Noen ganger er du uheldig', 'A ball can hold a weak Pokémon, like this Parasect. Pick around it: the other balls are often better.': 'En ball kan ha en svak Pokémon, som denne Parasect. Velg rundt den: de andre ballene er ofte bedre.',
  'You can also be extremely lucky': 'Du kan også være ekstremt heldig', '…and get an insanely good Pokémon that makes it all easier. Any draft can hold one, so open every ball.': '… og få en sykt god Pokémon som gjør alt enklere. Hvert utkast kan ha en, så åpne alle ballene.',
  'The very best you can get': 'Det aller beste du kan få', 'A shiny Mega Garchomp: a SUPERSTAR. Full IVs, the best set, and one of the highest numbers in the game. Rarer than anything else.': 'En shiny Mega Garchomp: en SUPERSTAR. Full IV, det beste settet og et av de høyeste tallene i spillet. Sjeldnere enn alt annet.',
  'Back': 'Tilbake', "Let's go": 'Kjør på', 'Next win': 'Neste seier', 'Packs this run': 'Pakker i løpet', 'a pack': 'en pakke', 'a Symbol Pack': 'en Symbol Pack', 'a Brain Pack': 'en Brain Pack', 'a pack, and one more for 3 in a row': 'en pakke, og én til for tre på rad', 'Rewards': 'Premiene', 'A shiny Mega Rayquaza: the rarest SUPERSTAR of all. A legend on loan, with full IVs and the best set. Rarer than anything else.': 'En shiny Mega Rayquaza: den aller sjeldneste SUPERSTAR. En legendarisk på lån, med full IV og det beste settet. Sjeldnere enn alt annet.',
  'I work shifts too': 'Jeg jobber turnus også',
  'Then the Focus page gets a button for your shift. The app locks while you work.': 'Da får Focus-siden en knapp for vakta di. Appen låses mens du jobber.',
  'The app locks during your shift, so you can close it. Each hour of work adds {m} minutes to the battle bonus, and study after work counts ×{x} for it.': 'Appen låses i vakta, så du kan lukke den. Hver arbeidstime gir {m} minutter til kampbonusen, og studier etter jobb teller ×{x} for den.',
  'The app locks while you work, so you can close it. Each hour of work adds {m} minutes to the battle bonus that day, and study after work counts ×{x} for it. Transport and breaks do not count.': 'Appen låses mens du jobber, så du kan lukke den. Hver arbeidstime gir {m} minutter til kampbonusen den dagen, og studier etter jobb teller ×{x} for den. Reisevei og pauser teller ikke.',
  'On a work day, tap I\'m working today on the Focus page and set your shift on the clock. You can add tomorrow\'s shift the evening before.': 'På en arbeidsdag trykker du «I\'m working today» på Focus-siden og stiller vakta på klokka. Morgendagens vakt kan du legge inn kvelden før.',
  'Turn off work: nothing locks, and the Focus page has no work row.': 'Slå av jobb: ingenting låses, og Focus-siden får ingen jobbrad.',
  'Work is off. Nothing locks, and the Focus page has no work row.': 'Jobb er av. Ingenting låses, og Focus-siden har ingen jobbrad.',
  // Hodetelefonkortet før introen i et raid (hpCard i bui.js)
  'Headphones recommended': 'Hodetelefoner anbefales',
  'A lot of time and planning has gone into developing and designing the intros. Headphones give the best experience.': 'Det er brukt mye tid og planlegging på å utvikle og designe introene. Hodetelefoner gir den beste opplevelsen.',
  'Take your time. The intro starts when you tap Continue.': 'Ta den tiden du trenger. Introen starter når du trykker på Continue.',
  'Sound is off.': 'Lyden er av.',
  'Turn on sound': 'Slå på lyden',
  'Sound is on.': 'Lyden er på.',
  // v86: Electivire som kom tilbake (backSheet i ui.js)
  'Your Electivire is back': 'Electivire-en din er tilbake',
  'A trade took your shiny Electivire by mistake. Here it is again: shiny, Lv {lv}, with full IVs like every shiny.': 'Et bytte tok den shiny Electivire-en din ved et uhell. Her er den igjen: shiny, nivå {lv}, med full IV som alle shiny.',
  'It is on your team.': 'Den er på laget ditt.', 'It is in your box.': 'Den ligger i boksen din.',
  'A trade now shows who leaves your team, and asks before it happens.': 'Et bytte viser nå hvem som forlater laget, og spør før det skjer.',
  // v86: byttet i ligaen (tradeCard i bui.js)
  'You get one of these.': 'Du får en av disse.', 'One of your team leaves you for good in return.': 'En fra laget ditt forlater deg for godt i bytte.',
  'Or keep your team and get an extra encounter instead.': 'Eller behold laget og få et ekstra møte i stedet.',
  'You get': 'Du får', 'You give': 'Du gir',
  'Who leaves your team for it?': 'Hvem fra laget går i bytte?',
  'Tap one to see the trade. Nothing happens before you confirm.': 'Trykk på en for å se byttet. Ingenting skjer før du bekrefter.',
  '{n} leaves you for good.': '{n} forlater deg for godt.', 'A trade cannot be undone.': 'Et bytte kan ikke angres.',
  'It is shiny, and shinies are rare.': 'Den er shiny, og shiny er sjeldne.', 'It is legendary.': 'Den er legendarisk.',
  'It is your partner: {x} takes its place.': 'Den er partneren din: {x} tar plassen.',
  'It is {n} levels above the one you get.': 'Den er {n} nivåer over den du får.',
  'Its training leaves with it.': 'Treningen den har, forsvinner med den.',
  'The {it} it holds goes back to your bag.': '{it} som den holder, går tilbake i bagen.',
  'Its Mega Stone goes back to your bag.': 'Mega-steinen går tilbake i bagen.',
  // Steg 1c.6: radar-gresset og kjedene
  // Steg 1d: ekspedisjonen (resten av tekstene står i week.js og weekui.js)
  'Locked during your expedition.': 'Låst under ekspedisjonen.', 'It opens when the expedition is over.': 'Det åpnes når ekspedisjonen er over.',
  'One patch moves like your chain. Step in there to meet the same Pokémon again. Any other patch ends the chain.': 'Én tue rører seg som kjeden din. Gå inn der for å møte den samme Pokémonen igjen. En annen tue avslutter kjeden.',
  'Step into a patch that moves. A sparkle means a shiny is in there.': 'Gå inn i en tue som rører seg. Glitter betyr at det er en shiny der.',
  'Resting: it needs a waiting encounter as common as itself.': 'Hviler: den trenger et møte som venter, like vanlig som den selv.',
  'Catch the same Pokémon again and again, and the odds of a shiny climb with the chain.': 'Fang den samme Pokémonen igjen og igjen, så stiger sjansen for en shiny med kjeden.',
  'Hold a patch and let go when the ring is in the green. A tap opens the marked ones.': 'Hold på en tue og slipp når ringen er i det grønne. Et trykk åpner de merkede.',
  'The grass is quiet.': 'Det er stille i gresset.',
  'The number is the rating: how well it does against the field.': 'Tallet er vurderingen: hvor godt den gjør det mot feltet.',
  'Swap them': 'Bytt dem',
  'Use a Fortune Seal': 'Bruk et lykkesegl',
  'Every ball in this run holds a better Pokémon.': 'Hver ball i dette løpet har en bedre Pokémon.',
  'Fortune Seal: every ball in this run holds a better Pokémon.': 'Lykkesegl: hver ball i dette løpet har en bedre Pokémon.',
  'Frontier Brain defeated': 'Frontier Brain er slått',
  'Round boss defeated': 'Rundens boss er slått',
  'yours for the first time': 'din for første gang',
  'of 100 duels won': 'av 100 dueller vunnet',
  'The number is how many of 100 one-on-one battles against the Frontier field it wins, measured with real battles.': 'Tallet er hvor mange av 100 dueller én mot én mot feltet i Frontier den vinner, målt med ekte kamper.',
  'Seven balls on the shelf. What is inside?': 'Sju baller på hylla. Hva er inni?',
  'The numbers in Battle Frontier': 'Tallene i Battle Frontier',
  'The number is the rating': 'Tallet er vurderingen',
  'How many of 100 one-on-one battles against the Frontier field it wins, with its moves, ability and nature. Higher is better. The squares show the same in five steps.': 'Hvor mange av 100 dueller én mot én mot feltet i Frontier den vinner, med angrepene, evnen og naturen. Høyere er bedre. Rutene viser det samme i fem trinn.',
  'Two, side by side': 'To, side om side',
  'The one you look at stands against another. Gold marks the higher value, and the arrows step through the team.': 'Den du ser på, står mot en annen. Gull viser den høyeste verdien, og pilene blar gjennom laget.',
  'After a win: swap?': 'Etter en seier: bytte?',
  'The verdict sets their best against your weakest. ▲ +22 means it rates 22 higher, and Swap them does it in one tap.': 'Dommen setter deres beste mot din svakeste. ▲ +22 betyr at den er vurdert 22 høyere, og Swap them bytter med ett trykk.',
  'Team power': 'Lagets styrke',
  'best possible': 'best mulig',
  'the best four': 'de fire beste',
  'First win of the run': 'Løpets første seier',
  '{n} wins in a row': '{n} seire på rad',
  'new record': 'ny rekord',
  'best': 'best',
  'Round': 'Runde',
  'Your four are stronger.': 'Dine fire er sterkere.',
  'Nothing here beats your weakest. Keep your four, or swap for the types.': 'Ingen her slår din svakeste. Behold dine fire, eller bytt for typenes skyld.',
  'The grass, as one run': 'Gresset som ett løp',
  'Hold a patch, let go in the green': 'Hold på en tue, slipp i det grønne',
  'The ring closes in. Let go when it is in the green band. Gold is perfect.': 'Ringen lukker seg. Slipp når den er i det grønne båndet. Gull er perfekt.',
  'Catch in a row': 'Fang på rad',
  'New ones get the full encounter': 'Nye får hele møtet',
  'Tap a patch with ! or a sparkle to meet a new species or a shiny the old way.': 'Trykk på en tue med ! eller glitter for å møte en ny art eller en shiny som før.',
  'You set the pace. Nothing in the grass moves on without you.': 'Du bestemmer farten. Ingenting i gresset går videre uten deg.',
  'Got it': 'Skjønner',
  'Pour it into anyone in your box from their card.': 'Hell den i hvem som helst i boksen fra kortet deres.',
  // Steg 1c.5: utfordreren, veiskillet, den ukjente og premieballene
  'A team built around a shiny. Win, and its kind waits in your grass as a shiny, with double coins. Lose, and the lap simply goes on.': 'Et lag bygget rundt en shiny. Vinner du, venter arten som shiny i gresset, med doble mynter. Taper du, går runden bare videre.',
  'Two trainers are waiting. Pick the one you want to battle.': 'To trenere venter. Velg den du vil møte.',
  'Who it is shows in the intro, as always.': 'Hvem det er, ser du i introen, som alltid.',
  'All three are waiting in your encounters.': 'Alle tre venter i møtene dine.',
  'Three balls, three encounters. A ball that looks different holds something rare.': 'Tre baller, tre møter. En ball som ser annerledes ut, har noe sjeldent i seg.',
  'A mystery entrant is in this cup. You meet them in the final.': 'En ukjent deltaker er med i cupen. Du møter den i finalen.',
  // Startskjermen
  'Every minute you focus earns XP and coins. Every session lures out wild Pokémon you can catch, evolve and collect.': 'Hvert minutt du fokuserer gir XP og mynter. Hver økt lokker fram ville Pokémon du kan fange, utvikle og samle på.',
  'Pick your partner. You start with 20 Poké Balls, and next you add your subjects.': 'Velg partneren din. Du starter med 20 Poké Balls, og etterpå legger du inn fagene dine.',
  'Your subjects': 'Fagene dine',
  'Add up to four subjects you are studying for. The types you pick show up more often in their sessions. You can change this later in Profile.': 'Legg inn opptil fire fag du studerer. Typene du velger, dukker oftere opp i øktene til faget. Du kan endre dette senere under Profile.',
  'How long do you usually study a day?': 'Hvor lenge studerer du vanligvis om dagen?',
  'There is a bigger bonus in the exam period: more hours studied give a bigger boost.': 'Det er en økt bonus i eksamensperioden: flere timer studert gir en større boost.',
  'Each badge counts down to its exam. More hours studied give a bigger boost.': 'Hvert merke teller ned til eksamen. Flere timer studert gir en større boost.',
  'Add your subjects first: Profile → Edit subjects.': 'Legg inn fagene dine først: Profile → Edit subjects.',
  'Daily goal in the exam period': 'Dagsmålet i eksamensperioden',
  'The app is locked while you work, except in your breaks. Each hour of work adds {m} minutes to the battle bonus that day, and study after work counts ×{x} for it. Transport and breaks do not count.': 'Appen er låst mens du jobber, utenom pausene. Hver arbeidstime gir {m} minutter til kampbonusen den dagen, og studier etter jobb teller ×{x} for den. Transport og pauser teller ikke.',
  'Each hour of work adds {m} minutes to the battle bonus. Transport and breaks do not count.': 'Hver arbeidstime gir {m} minutter til kampbonusen. Transport og pauser teller ikke.',
  'Each badge counts down to its exam. 25 and 50% give a rare encounter, 75% an epic one and exam day a legendary one, once you have logged {a}, {b} and {c} hours in the subject in the period ({d} for the legendary). Outside an exam period the battle bonus and XP are a little lower.': 'Hvert merke teller ned til eksamen. 25 og 50 % gir et rare-møte, 75 % et epic-møte og eksamensdagen et legendarisk, når du har logget {a}, {b} og {c} timer i faget i perioden ({d} for det legendariske). Utenfor en eksamensperiode er kampbonusen og XP litt lavere.',
  'Explanations in': 'Forklaringer på',
  // Innstillingen
  'Language for explanations': 'Språk for forklaringer',
  'Guides and introductions to new things. Names, types and moves stay in English.': 'Guider og introduksjoner til nye ting. Navn, typer og angrep står alltid på engelsk.',
  // Reisen: navn, korte navn, tekstene og hintet om neste dag
  'Battles': 'Kamper', 'The Shop': 'Shop', 'Shiny Pokémon': 'Shiny Pokémon', 'Nature and potential': 'Nature og potensial', 'Training': 'Trening', 'Held items': 'Held items',
  'Shop': 'Shop', 'Shiny': 'Shiny', 'Nature': 'Nature', 'Items': 'Items',
  'When the day is done, your team can fight. Pick the League, the Battle Frontier or the World Tournament for the day.': 'Når dagen er ferdig, kan laget ditt kjempe. Velg League, Battle Frontier eller World Tournament for dagen.',
  'Spend your coins on balls, packs and things for your team. A free Poké Pack and 10 Great Balls are yours.': 'Bruk myntene på baller, pakker og ting til laget. En gratis Poké Pack og 10 Great Balls er dine.',
  'A shiny is rare, and here it is more than a new colour: perfect IVs, and every stat a little higher.': 'En shiny er sjelden, og her er den mer enn en ny farge: perfekte IV-er og litt høyere verdier i alt.',
  'Two of the same Pokémon are never quite equal. Here is why, and why it pays to keep the good ones.': 'To av samme Pokémon er aldri helt like. Her ser du hvorfor, og hvorfor det lønner seg å beholde de gode.',
  'Open a Pokémon in Team and tap Train to raise its stats with coins. A free Ultra Pack is yours.': 'Åpne en Pokémon under Team og trykk Train for å øke verdiene med mynter. En gratis Ultra Pack er din.',
  'A Pokémon can hold a berry, a plate or gear in battle. See its card in Team, or the Shop.': 'En Pokémon kan holde et bær, en plate eller utstyr i kamp. Se kortet dens under Team, eller i Shop.',
  'Your team gets to fight.': 'Laget ditt får kjempe.', 'Somewhere to spend your coins.': 'Et sted å bruke myntene.', 'Something rare in the grass.': 'Noe sjeldent i gresset.',
  'Why two of the same are not equal.': 'Hvorfor to like ikke er like.', 'A way to make your team stronger.': 'En måte å gjøre laget sterkere på.', 'Something for your team to carry.': 'Noe laget kan bære med seg.',
  'A free {pack}: find it under My packs in the Shop': 'En gratis {pack}: du finner den under My packs i Shop',
  'My packs': 'Mine pakker', 'to open': 'å åpne', 'Now': 'Nå', 'Open all': 'Åpne alle', 'One by one': 'Én om gangen', 'Odds': 'Sjanser', 'Claim rewards': 'Hent premiene', 'pack': 'pakke', 'packs': 'pakker', 'Buy packs': 'Kjøp pakker',
  'Weakest first. The better ones open after these.': 'De svakeste først. De bedre åpnes etter disse.', 'Your last kind of pack.': 'Den siste sorten du har.',
  'Open all goes {n} at a time.': 'Åpne alle tar {n} om gangen.', 'Reveal the packs waiting above first.': 'Se pakkene som venter over, først.', 'Reveal the packs waiting first.': 'Se pakkene som venter, først.',
  'Open your {n} first.': 'Åpne {n} først.', 'Open my packs': 'Åpne pakkene mine',
  '{n} Great Balls in your bag': '{n} Great Balls i bagen din',
  // Kortet på forsiden og låste kort
  'Your journey': 'Reisen din', 'Study day {d}': 'Studiedag {d}', 'Next': 'Neste',
  'Next study day ({min} min): {hint}': 'Neste studiedag ({min} min): {hint}',
  'Everything is open. The rest is yours to find.': 'Alt er åpnet. Resten finner du selv.',
  'Opens when today has {min} minutes of focus.': 'Åpner når dagen har {min} minutter fokus.',
  'Opens on study day {d}. You are on day {n}.': 'Åpner på studiedag {d}. Du er på dag {n}.',
  // Arkene
  'New · study day {d}': 'Nytt · studiedag {d}', 'Got it': 'Skjønner', 'Next study day: {hint}': 'Neste studiedag: {hint}',
  'New areas open as your trainer level rises, and their Pokémon then show up in your encounters. See Routes under More options on the Focus page.': 'Nye områder åpner seg når trenernivået ditt stiger, og da dukker Pokémonene deres opp i møtene dine. Se Routes under More options på Focus-siden.',
  'Born strong': 'Født sterk', 'Born weak': 'Født svak',
  'Same Pokémon, same level. Potential (IVs) is set when it is born: 0 to 31 in each stat. A nature lifts one stat by 10 % and lowers another. Keep the ones born strong: the stars on the catch screen show it.': 'Samme Pokémon, samme nivå. Potensialet (IV) settes når den blir født: 0 til 31 i hver verdi. En nature løfter én verdi med 10 % og senker en annen. Behold de som er født sterke: stjernene på fangstskjermen viser det.',
  'Contact moves. They use Attack against Defense.': 'Angrep med kontakt. De bruker Attack mot Defense.',
  'Energy from a distance. They use Sp. Atk against Sp. Def.': 'Energi på avstand. De bruker Sp. Atk mot Sp. Def.',
  'No damage. They change stats, the weather or the foe.': 'Ingen skade. De endrer verdier, været eller motstanderen.',
  'A Pokémon with a high Sp. Atk hits harder with special moves, and one with a high Attack with physical ones. Look at its stats before you pick its moves.': 'En Pokémon med høy Sp. Atk slår hardere med special-angrep, og en med høy Attack med physical-angrep. Se på verdiene før du velger angrepene.',
  'A new move': 'Et nytt angrep', 'Three kinds of moves': 'Tre slags angrep',
  'Now you know': 'Nå vet du det',
  'Now and then a legendary Pokémon shows itself after the day\'s battles. It fights your whole team. You get {n} attempts, one a day, and if you win, it joins you.': 'Av og til viser en legendarisk Pokémon seg etter dagens kamper. Den kjemper mot hele laget ditt. Du får {n} forsøk, ett om dagen, og vinner du, blir den med deg.',
  'The stronger your team, the better your chances.': 'Jo sterkere laget er, jo bedre er sjansene.',
  'The first ones are fair fights. Deoxys was not.': 'De første er rettferdige kamper. Deoxys var ikke det.',
  'The next one shows itself in a few days.': 'Den neste viser seg om noen dager.',
  'Look closer': 'Se nøyere', 'A shiny {name}': 'En shiny {name}',
  'In the main games a shiny is just another colour. Here it is stronger: born with perfect IVs, and every stat {p} % higher. This one is yours whatever ball you throw.': 'I hovedspillene er en shiny bare en annen farge. Her er den sterkere: født med perfekte IV-er, og alle verdier {p} % høyere. Denne blir din uansett hvilken ball du kaster.',
  'That is enough distraction. Study on, fill up today\'s bonus, and catch it when you like.': 'Det var nok distraksjon. Studer videre, fyll opp dagens bonus, og fang den når du vil.',
  'Catch it now': 'Fang den nå', 'Later': 'Senere',
  // Raidintroen (league.js)
  'That was {name}. You never had a chance, and that was the point: now you know what is out there. Train your team, and the next legendary Pokémon will be a fair fight. It comes in a few days.': 'Det var {name}. Du hadde aldri en sjanse, og det var meningen: nå vet du hva som finnes der ute. Tren laget ditt, så blir neste legendariske Pokémon en rettferdig kamp. Den kommer om noen dager.',
  // What's new og oppdateringer
  'What\'s new': 'Nytt i appen',
  'Other activities now give encounters every 20 minutes, like your subjects.': 'Andre aktiviteter gir nå møter hvert 20. minutt, som fagene.',
  'You can mute the encounter sound: tap the bell during a session.': 'Du kan slå av lyden når et møte dukker opp: trykk på bjella under en økt.',
  'Explanations can now be read in Norwegian: Profile → Language for explanations.': 'Forklaringer kan nå leses på norsk: Profile → Language for explanations.',
  'Some adjustments to raids, bosses and rewards, and bug fixes.': 'Noen justeringer på raid, bosser og belønninger, og feilrettinger.',
  'Minor boss adjustments.': 'Små justeringer på bossene.',
  'Out of Incense or a Lure? You can now buy them on the Focus screen before your next session.': 'Tom for Incense eller Lure? Nå kan du kjøpe dem på Focus-skjermen før neste økt.',
  'Battle Frontier: a standout among the rental Pokémon every run.': 'Battle Frontier: en ekstra god blant leie-Pokémonene i hvert løp.',
  'An extra attempt in Battle Frontier every day.': 'Et ekstra forsøk i Battle Frontier hver dag.',
  'Encounters now wait in the grass as long as you like.': 'Møtene venter nå i gresset så lenge du vil.',
  'Clearer text on how shiny incense works.': 'Tydeligere tekst om hvordan shiny-røkelsen virker.',
  'A tidier look on every page.': 'Et ryddigere utseende på hver side.',
  'Light or dark, and new colours: Profile → Appearance.': 'Lys eller mørk, og nye farger: Profile → Appearance.',
  'In battle: tap an HP box for weaknesses, and hold a move to read it.': 'I kamp: trykk på en HP-boks for svakheter, og hold på et angrep for å lese om det.',
  'Some adjustments to rarity and sounds, and bug fixes.': 'Noen justeringer av sjeldenhet og lyd, og feilrettinger.',
  '{p}: {s} at Lv 100': '{p}: {s} på nivå 100',
  'As born': 'Slik den ble født',
  'Trained': 'Ferdig trent',
  'Hyper trained': 'Med Hyper Training',
  'IV {a} of 31': 'IV {a} av 31',
  '{n} EVs': '{n} EV',
  'IV counts as 31': 'IV teller som 31',
  '<b>IV</b> · born with it, 0 to 31. Hyper Training (from Lv {l}) counts it as 31.': '<b>IV</b> · født med det, 0 til 31. Hyper Training (fra nivå {l}) regner det som 31.',
  '<b>EV</b> · from training: {a} per stat, {b} in all, so two stats can be maxed.': '<b>EV</b> · fra trening: {a} per verdi, {b} til sammen, så to verdier kan fylles helt.',
  'Exam period: Profile → Badges. Your badges count down to your exams, and subjects no longer need planned hours.': 'Eksamensperiode: Profile → Badges. Merkene teller ned til eksamen, og fagene trenger ikke lenger planlagte timer.',
  'Work days: Profile → Settings → Advanced options.': 'Arbeidsdager: Profile → Settings → Advanced options.',
  'Other activities now give encounters every 20 minutes, and the bell in a session mutes the encounter sound.': 'Andre aktiviteter gir nå møter hvert 20. minutt, og bjella i en økt slår av lyden for møter.',
  'Your journey: new things now open one study day at a time. See the card on the Focus page.': 'Reisen din: nye ting åpner seg nå én studiedag om gangen. Se kortet på Focus-siden.',
  'A new version of Fokusdex is ready.': 'En ny versjon av Fokusdex er klar.',
  // Steg 1 (Dusk): forsiden
  'opens battles and the tabs': 'åpner kampene og fanene',
  'Your team is tired today: half XP and no encounters.': 'Laget er slitent i dag: halv XP og ingen møter.',
  'counts half for the bonus': 'teller halvt for bonusen',
  'Exam period: the bonus and XP are at full strength.': 'Eksamensperiode: bonusen og XP er på full styrke.',
  'Outside the exam period the top bonus and XP are {p} % lower. Start it under Profile when your exams are near.': 'Utenfor eksamensperioden er toppen på bonusen og XP {p} % lavere. Start den under Profile når eksamenene nærmer seg.',
  'Wild Pokémon from here show up in your encounters when the route is on.': 'Ville Pokémon herfra dukker opp i møtene dine når ruta er på.',
  'Auto follows your device.': 'Auto følger enheten din.',
  'Battles, raids and films keep their own dark look.': 'Kampene, raidene og filmene beholder sitt eget mørke utseende.',
  'Snow, a tree and Pikachu on the Focus page from 1 December to 6 January. Turned off, it stays off until next December.': 'Snø, et juletre og Pikachu på Focus-siden fra 1. desember til 6. januar. Slår du det av, er det av til neste desember.',
  'Battle rewards grow with today\'s focus and peak when you reach your goal: a higher goal has a higher peak. Past the goal your team is tired (half XP, no encounters).': 'Belønningene i kampene vokser med dagens fokus og topper når du når målet: et høyere mål har en høyere topp. Etter målet er laget slitent (halv XP, ingen møter).',
  'Lower the difficulty?': 'Senke vanskelighetsgraden?',
  'You can only lower the difficulty once. Are you sure?': 'Du kan bare senke vanskelighetsgraden én gang. Er du sikker?',
  'You have used your one step down. The difficulty can only go up now.': 'Du har brukt den ene gangen du kan gå ned. Nå kan vanskelighetsgraden bare gå opp.',
  'Lower to {d}': 'Senk til {d}',
  'Cancel': 'Avbryt',
  'Move hints put 4×, 2×, ½, ¼ or 0× on each move. Type tags show the types by the HP boxes: tap a box to see what hits it hard. The i in the move menu tells what each move does.': 'Move hints setter 4×, 2×, ½, ¼ eller 0× på hvert angrep. Type tags viser typene ved HP-boksene: trykk på en boks for å se hva som treffer den hardt. i-en i angrepsmenyen forteller hva hvert angrep gjør.',
  'Battle speed, music and forfeit are in the Pause menu during a battle.': 'Kampfart, musikk og å gi opp ligger i pausemenyen under en kamp.',
  'Raids always run at normal speed.': 'Raid går alltid i vanlig fart.',
  'Tap the battle screen to skip ahead in the text.': 'Trykk på kampskjermen for å hoppe videre i teksten.',
  'Tap the battle screen to skip through battle text.': 'Trykk på kampskjermen for å hoppe gjennom teksten i kampene.',
  // v111 (frontier-fight, ff5): What's new
  'In battle, your moves stay open after an attack.': 'I kampene står angrepslista åpen etter et angrep.',
  'The Battle Frontier now shows the shiny boost in stats and base stats.': 'Battle Frontier viser nå shiny-boosten i verdiene og base stats.',
  // v112 (gx6): What's new
  'Rentals and trainers in the Battle Frontier now have roles, and each card shows the plan.': 'Leie-Pokémon og trenere i Battle Frontier har nå roller, og kortet viser planen.',
  'Some legendary Pokémon have new intros and battle arenas.': 'Noen legendariske Pokémon har fått nye introer og kamparenaer.',
  'Bug fixes and some music fixes.': 'Feilrettinger og litt bedre musikk.',
  'Selling duplicates is simpler, and Pokémon from packs sell for more.': 'Det er enklere å selge duplikater, og Pokémon fra pakker selges for mer.',
  'New option in Team › Duplicates: sell duplicates from packs at once.': 'Nytt valg i Team › Duplicates: selg duplikater fra pakker med en gang.',
  'Several legendary raids have new intros and battle arenas.': 'Flere legendariske raid har fått nye introer og kamparenaer.',
  'More legendary raids have new intros and battle arenas.': 'Enda flere legendariske raid har fått nye introer og kamparenaer.',
  'Raid bosses now shake off conditions after a while.': 'Raidbossene rister nå av seg tilstander etter en stund.',
  'A raid boss shakes it off within two of its turns.': 'En raidboss rister det av seg etter høyst to av sine runder.',
  '1 per raid': 'Én per raid',
  'How hard each type of move hits it': 'Hvor hardt hver angrepstype treffer den',
  'How hard each type of move hits your Pokémon': 'Hvor hardt hver angrepstype treffer din Pokémon',
  'Tap the foe\'s HP box to see its weaknesses': 'Trykk på motstanderens HP-boks: se svakhetene',
  'Sheets close with a swipe down, or with the ✕ in the corner.': 'Arkene lukkes med et sveip ned, eller med ✕ i hjørnet.',
  'Smarter opponents in every mode.': 'Smartere motstandere i alle modusene.',
  'A new tab in the Shop: tutors teach your Pokémon new moves.': 'En ny fane i Shop: lærere lærer Pokémonene dine nye angrep.',
  'Your team is locked during a run.': 'Laget ditt er låst under et løp.',
  'Some adjustments to raids and the Battle Frontier.': 'Noen justeringer av raid og Battle Frontier.',
  'The Battle Frontier has rare balls, and a rating that shows how good each rental really is.': 'Battle Frontier har sjeldne baller, og en vurdering som viser hvor god hver leie-Pokémon egentlig er.',
  'Something new can happen in the League and the World Tournament.': 'Noe nytt kan skje i League og World Tournament.',
  'The grass moves now: catch the same Pokémon in a row and see what happens.': 'Gresset rører seg nå: fang den samme Pokémonen flere ganger på rad og se hva som skjer.',
  'A shiny shows the moment you meet it.': 'En shiny vises i det øyeblikket du møter den.',
  'Something new opens on Fridays, after Done for today: the Expedition.': 'Noe nytt åpner på fredager, etter Done for today: ekspedisjonen.',
  'The more days you study in a week, the further it takes you.': 'Jo flere dager du studerer i løpet av en uke, jo lenger kommer du.',
  'New prizes that cannot be bought in the Shop.': 'Nye premier som ikke kan kjøpes i Shop.',
  'Battles point out where to tap to see what the foe is weak to.': 'Kampene viser hvor du trykker for å se hva motstanderen er svak mot.',
  'Size and training are easier to read on a Pokémon\'s card.': 'Størrelse og trening er lettere å lese på kortet til en Pokémon.',
  'Bug fixes.': 'Feilrettinger.',
  "🌙 After Done for today, walk straight into the night town.": "🌙 Etter Done for today går du rett inn i nattbyen.",
  "🏅 Be a Gym Leader: pick a type and defend your badge.": "🏅 Bli Gym Leader: velg en type og forsvar merket ditt.",
  "🌑 Nightfall: new opponents, and a seal that can turn your luck.": "🌑 Nightfall: nye motstandere, og et segl som kan snu lykken.",
  "⭐ Stars: gold when born, silver when trained, diamond when shiny.": "⭐ Stjernene: gull når de er født, sølv når de er trent, diamant når de er shiny.",
  "🪙 Buy levels for your Pokémon with coins.": "🪙 Kjøp nivåer til Pokémonene dine for mynter.",
  "✨ Rematch a legendary to hunt its shiny.": "✨ Ta omkamp mot en legendarisk for å jakte shiny.",
  "⚔️ Sharper battles, and bet on yourself in the finals.": "⚔️ Skarpere kamper, og sats på deg selv i finalene.",
  'Show the Spotlight Pokémon': 'Vis Spotlight-Pokémonene',
  'Battle Frontier: open every ball before you pick, and rarer stars to find.': 'Battle Frontier: åpne alle ballene før du velger, og finn sjeldnere stjerner.',
  'The Expedition has a new look: a living map, shows in the rooms and more to discover.': 'Ekspedisjonen har fått nytt utseende: et levende kart, show i rommene og mer å oppdage.',
  'Expedition: choose blessings along the way, and Fridays always give the full bonus.': 'Ekspedisjonen: velg velsignelser underveis, og fredager gir alltid full bonus.',
  'New events and trials on the Expedition.': 'Nye hendelser og prøver på ekspedisjonen.',
  'New and improved raid intros.': 'Nye og forbedrede raidintroer.',
  'Battle Frontier is now Nightfall: fight through the night, from dusk to daybreak.': 'Battle Frontier heter nå Nightfall: kjemp deg gjennom natta, fra skumring til daggry.',
  'The League has a new look.': 'Ligaen har fått nytt utseende.',
  '1 h 30 min of study is logged for today, with its rewards.': '1 t 30 min studier er logget for i dag, med belønningene.',
  'Today counts as 6 hours of study: +{x} XP, +{c} coins and {e} new encounters in the grass.': 'I dag teller som 6 timer studert: +{x} XP, +{c} mynter og {e} nye møter i gresset.',
  'You already studied 6 hours today. Well done!': 'Du har alt studert 6 timer i dag. Bra jobba!',
  'A special Friday gift!': 'En spesiell fredagsgave!',
  'You have to treat yourself today, it is Friday!!!': 'Du må kose deg i dag, det er fredag!!!',
  'The Trainer League is open tonight, as a little extra.': 'Ligaen er åpen i kveld, som en liten ekstra gave.',
  'Thank you!': 'Takk!',
  'The Expedition has a new look and gives more coins, most of all to young teams.': 'Ekspedisjonen har fått nytt utseende og gir flere mynter, mest til unge lag.',
  'League coins ×{m} tonight.': 'Myntene i ligaen ×{m} i kveld.',
  'Easy gives better rewards.': 'Easy gir bedre premier.',
  'You can lower the difficulty only once.': 'Du kan senke vanskelighetsgraden bare én gang.',
  'Battle Frontier is rebuilt: draft your team and win packs.': 'Battle Frontier er bygget på nytt: sett sammen laget og vinn pakker.',
  'The World Tournament takes a break while it gets better.': 'World Tournament tar en pause mens den blir bedre.',
  'Clearer battle screens.': 'Tydeligere kampskjermer.',
  'Packs you win are never lost.': 'Pakker du vinner, går aldri tapt.',
  'Clearer battles.': 'Tydeligere kamper.',
  'You can now meet more powerful legendaries.': 'Nå kan du møte mektigere legendariske.',
  'After a title in {d}: four battles in a row, the hardest in the League': 'Etter en tittel i {d}: fire kamper på rad, de hardeste i ligaen',
  'more powerful legendaries': 'mektigere legendariske',
  'the strongest legendaries come more often': 'de sterkeste legendariske kommer oftere',
  'some steps on the League ladder bring more powerful legendaries': 'noen trinn på stigen gir mektigere legendariske',
  'The League now has divisions to climb, with new rewards.': 'Ligaen har nå divisjoner å klatre i, med nye premier.',
  'A new look for the grass.': 'Nytt utseende i gresset.',
  'A new way to open packs, and new packs in the Shop.': 'Pakkene åpnes på en ny måte, og det er nye pakker i butikken.',
  'Double or nothing: stake an unopened pack from its sheet in the Shop.': 'Double or nothing: sats en uåpnet pakke fra arket dens i butikken.',
  'Raid bosses fight smarter.': 'Raidbossene kjemper smartere.',
  'Raids now match your strongest Pokémon.': 'Raidene måler seg nå mot den sterkeste Pokémonen din.',
  'More legendary raids have new intros and battle arenas.': 'Flere legendariske raid har fått nye introer og kamparenaer.',
  'Clearer music in raid intros.': 'Tydeligere musikk i raidintroene.',
  'Some legendary raids have reworked intros and battle arenas.': 'Noen legendariske raid har fått nye og bedre introer og kamparenaer.',
  'A calmer Focus page: pick the length with − and + beside Start.': 'En roligere Focus-side: velg lengden med − og + ved siden av Start.',
  'Work shifts: turn them on in Profile › School and work › Work, then tap I\'m working today and set your shift on the clock.': 'Vakter: slå dem på under Profile › School and work › Work, trykk så «I\'m working today» og still vakta på klokka.',
  'The app stays locked until your shift is over, even if you close it. Night shifts work too.': 'Appen er låst til vakta er over, også om du lukker den. Nattevakter virker også.',
  'Christmas comes to the app in December, with snow and a few decorations.': 'Julen kommer til appen i desember, med snø og litt pynt.',
  'You can turn it off under Profile → Appearance.': 'Du kan slå den av under Profile → Appearance.',
  'In the Battle Frontier you can now compare all rentals side by side, and switch between stats and base stats.': 'I Battle Frontier kan du nå sammenligne alle leie-Pokémon side om side, og bytte mellom verdier og base stats.',
  'Special events now show what they do to your stats, on the rental cards in the Battle Frontier and on your own Pokémon.': 'Special events viser nå hva de gjør med verdiene, på leie-kortene i Battle Frontier og på dine egne Pokémon.',
  'Packs now open one card at a time, like a real pack.': 'Pakker åpnes nå ett kort om gangen, som en ekte pakke.',
  'Pokémon from packs go straight to your collection.': 'Pokémon fra pakker går rett i samlingen.',
  'Some adjustments to packs.': 'Noen justeringer av pakkene.',
  'New and improved intros for some legendary raids.': 'Nye og bedre introer for noen legendariske raid.',
  'Smoother camera shake in the 3D intros.': 'Jevnere kameraristing i 3D-introene.',
  'Unfinished battles from your last battle day are now on the Focus page until you start a session.': 'Uferdige kamper fra forrige kampdag ligger nå på Fokus-siden til du starter en økt.',
  'Raid battles now always run at normal speed.': 'Raidkamper går nå alltid i vanlig fart.',
  'Bug fixes and some adjustments to raids.': 'Feilrettinger og noen justeringer av raid.',
  'The game now asks before you let a Pokémon go.': 'Spillet spør nå før du lar en Pokémon gå.',
  'A small tip before legendary encounters.': 'Et lite tips før du møter legendariske Pokémon.',
  'A legendary Pokémon has a new intro.': 'En legendarisk Pokémon har fått en ny intro.',
  'Some adjustments to raids and bosses.': 'Noen justeringer av raid og bosser.',
  'Opening packs is more exciting, and the dearer packs hold more Pokémon.': 'Å åpne pakker er mer spennende, og de dyreste pakkene har flere Pokémon.',
  'A legendary Pokémon from a pack is now met in a raid of its own.': 'En legendarisk Pokémon fra en pakke møter du nå i et eget raid.',
  'Pokémon from packs go straight into your collection. Only the special ones wait in the grass.': 'Pokémon fra pakker går rett i samlingen. Bare de spesielle venter i gresset.',
  'Encounters in the grass are quicker.': 'Møtene i gresset går raskere.',
  'Some legendary Pokémon have new intros.': 'Noen legendariske Pokémon har fått nye introer.',
  'The raid intros sound fuller on phone speakers.': 'Introene til raidene låter fyldigere på mobilhøyttaleren.',
  'Some adjustments to raids, sound and music.': 'Noen justeringer av raid, lyd og musikk.',
  'Some adjustments to rarity and encounter packs.': 'Noen justeringer av sjeldenhet og pakkene.',
  'Every other type: normal damage': 'Alle andre typer: vanlig skade',
  '{b} is immune to {a} moves.': '{b} er immun mot {a}-angrep.',
  '{a} moves cannot reach it right now.': '{a}-angrep når den ikke akkurat nå.',
  'Strong against {b}, but {c} resists it.': 'Sterkt mot {b}, men {c} tåler det godt.',
  '{a} is strong against {b}.': '{a} er sterkt mot {b}.',
  '{b} both resist {a}.': '{b} tåler begge {a} godt.',
  '{b} resists {a}.': '{b} tåler {a} godt.',
  'Move hints mark how well each move works against the foe. Type tags show the types by the HP boxes. Battle speed, music and forfeit are in the Pause menu during a battle.': 'Move hints merker hvor godt hvert angrep virker mot motstanderen. Type tags viser typene ved HP-boksene. Kampfart, musikk og å gi opp ligger i Pause-menyen under en kamp.',
  'Your game is saved on this device. Sync keeps it in a private GitHub repository so it follows you between devices.': 'Spillet lagres på denne enheten. Sync legger det i et privat GitHub-repo, så det følger deg mellom enheter.',
  // Steg 1.6: Team og kortet
  'Tap two to see them side by side.': 'Trykk på to for å se dem side om side.',
  'Power is what a Pokémon really brings right now: level, training, nature, shiny and size all count, not only the species.': 'Power er det en Pokémon faktisk stiller med akkurat nå: nivå, trening, natur, shiny og størrelse teller, ikke bare arten.',
  'Everyone you have is on the team. Catch more in the grass or open a pack.': 'Alle du har, er på laget. Fang flere i gresset eller åpne en pakke.',
  'The team is full. Tap the one that should make room.': 'Laget er fullt. Trykk på den som skal gi plass.',
  'The numbers are what each one has right now. A lower level catches up as it grows; stars and size do not change.': 'Tallene er det hver av dem har akkurat nå. Et lavere nivå tar igjen når den vokser; stjernene og størrelsen endrer seg ikke.',
  'Tap a move to see what it does.': 'Trykk på et angrep for å se hva det gjør.',
  'Stars': 'Stjernene',
  'The filled ones are what it was born with (its IVs) and never change. The pale ones come from Hyper Training.': 'De fylte er det den ble født med (IV-ene) og endrer seg aldri. De bleke kommer fra Hyper Training.',
  'Its nature gives {a} 10 % more and {b} 10 % less.': 'Naturen gir {a} 10 % mer og {b} 10 % mindre.',
  'Its nature changes no stat.': 'Naturen endrer ingen verdi.',
  'Size is something it is born with and can never be trained. It only changes HP: {p} %.': 'Størrelsen er noe den er født med, og den kan aldri trenes. Den endrer bare HP: {p} %.',
  'A shiny is born with perfect IVs, and every stat is {p} % higher on top. Next to a regular {n} at the same level and training that is {x} more in all: {iv} from the IVs and {r} from the {p} %.': 'En shiny er født med perfekte IV-er, og hver verdi er {p} % høyere i tillegg. Mot en vanlig {n} på samme nivå og med samme trening er det {x} mer til sammen: {iv} fra IV-ene og {r} fra de {p} %.',
  'Not sure? This picks its strongest moves in its own type, one for cover and one tactical.': 'Usikker? Dette velger de sterkeste angrepene i dens egen type, ett for dekning og ett taktisk.',
  'It has learned every move it gets by level.': 'Den har lært alle angrepene den får med nivå.',
  'Its nature stays as a Mega: {a} up, {b} down.': 'Naturen gjelder også som Mega: {a} opp, {b} ned.',
  // Steg 1.7: Box og Duplicates
  'No shiny Pokémon yet. They are rare: one may turn up in any session, pack or egg.': 'Ingen shiny Pokémon ennå. De er sjeldne: en kan dukke opp i en hvilken som helst økt, pakke eller i et egg.',
  'a glowing corner: gets today\'s bonus': 'et lysende hjørne: får dagens bonus',
  'No duplicates right now. When you catch a species you already have, it shows up here.': 'Ingen duplikater akkurat nå. Når du fanger en art du alt har, dukker den opp her.',
  'Of each species the best one stays: a shiny first, then the one born with the most stars (level can be trained), then the strongest. Shinies, legendaries, Giants and four- or five-star ones are only sold if you tap them.': 'Av hver art blir den beste: en shiny først, så den som er født med flest stjerner (nivået kan trenes), så den sterkeste. Shinies, legendariske, Giant og de med fire eller fem stjerner selges bare hvis du trykker på dem.',
  'Nothing is marked to be sold.': 'Ingenting er merket for salg.',
  'One of each species always stays.': 'Av hver art blir alltid én.',
  'When packs are opened, the duplicates no better than what you have are sold for you. Epic, shiny, Giant and four- or five-star cards are always kept.': 'Når pakker åpnes, selges duplikatene som ikke er bedre enn det du har, for deg. Epic, shiny, Giant og kort med fire eller fem stjerner blir alltid.',
  // Steg 1.7: pakkene
  'Tap a pack for the odds.': 'Trykk på en pakke for sjansene.',
  'Catch some waiting encounters first.': 'Fang noen av møtene som venter, først.',
  'Odds per pack': 'Sjansene per pakke',
  'Guaranteed within': 'Garantert innen',
  'packs to a legendary': 'pakker til en legendarisk',
  'packs to a shiny': 'pakker til en shiny',
  'to a legendary': 'til en legendarisk',
  'to a shiny': 'til en shiny',
  'Dimmed = duplicates. Tap to change.': 'Dempet = duplikater. Trykk for å endre.',
  'Tap a card to sell it.': 'Trykk på et kort for å selge det.',
  'Dimmed = duplicates.': 'Dempet = duplikater.',
  '{n} sold · +{v}': '{n} solgt · +{v}',
  // Steg 1 (Dusk): flere
  'Every number in the game. Tap a topic to open it.': 'Hvert tall i spillet. Trykk på et tema for å åpne det.',
  'Study': 'Lesing',
  'Your team can fight when the day is done. Pick one way to battle each day: the more you studied, the more a win pays.': 'Laget ditt kan kjempe når dagen er ferdig. Velg én måte å kjempe på hver dag: jo mer du har lest, jo mer gir en seier.',
  'Spend your coins on balls, packs and things for your team.': 'Bruk myntene dine på baller, pakker og ting til laget.',
  'A shiny is rare, and here it is stronger too: born as strong as its kind can be, with every stat a little higher.': 'En shiny er sjelden, og her er den sterkere også: født så sterk som arten kan bli, med hver verdi litt høyere.',
  'Potential': 'Potensial',
  'Two of the same Pokémon are not equally strong. The stars show what each was born with, so keep the ones with many.': 'To av samme Pokémon er ikke like sterke. Stjernene viser hva hver er født med, så behold dem med mange.',
  'Open a Pokémon in Team and tap Train. Coins raise the stats you choose, and your partner trains a little while you study.': 'Åpne en Pokémon i Team og trykk Train. Mynter løfter verdiene du velger, og partneren din trener litt mens du leser.',
  'A Pokémon can hold one item in battle: a berry, a plate or gear. Give it on its card in Team.': 'En Pokémon kan holde én gjenstand i kamp: et bær, en plate eller utstyr. Gi den på kortet i Team.',
  'Size': 'Størrelse',
  'Some Pokémon are born Small, Large or Giant. Size moves HP a little and is fixed for life, so keep a Giant.': 'Noen Pokémon er født Small, Large eller Giant. Størrelsen flytter HP litt og er fast for livet, så behold en Giant.',
  'Not all of them are the same size.': 'Ikke alle er like store.',
  // Steg 1b.8: lærerne
  'Move Tutors': 'Lærerne', 'Tutors': 'Lærere', 'Someone who can teach your team new moves.': 'Noen som kan lære laget ditt nye angrep.', 'In {n} study days: {hint}': 'Om {n} studiedager: {hint}',
  'Four tutors teach in the Shop. For coins, your Pokémon learns moves it never gets by level: a strong one in its own type, or cover for what it cannot hit.': 'Fire lærere holder til i Shop. For mynter lærer Pokémonene dine angrep de aldri får med nivå: et sterkt i egen type, eller dekning mot det de ikke biter på.',
  'Tutors teach moves a Pokémon never learns by level. Pick a move, see who on your team can learn it, and teach it with one tap.': 'Lærerne lærer bort angrep en Pokémon aldri lærer med nivå. Velg et angrep, se hvem på laget som kan lære det, og lær det bort med ett trykk.',
  'An evolved Pokémon can also pick the moves its earlier forms learned, and one hatched from an egg knows an egg move. Both are free: open its card in Team and tap Change.': 'En utviklet Pokémon kan også velge angrepene de tidligere formene lærte, og en som er klekket av et egg, kan et egg-angrep. Begge deler er gratis: åpne kortet i Team og trykk Change.',
  'You hold the Diamond Symbol. Everything here is free.': 'Du har diamantsymbolet. Alt her er gratis.',
  'Bronze opens the Pledge moves and Volt Tackle, Silver the three ultimate starter moves, Gold opens Draco Meteor, and with Diamond it is all free.': 'Bronse åpner Pledge-angrepene og Volt Tackle, sølv de tre ultimate-angrepene til starterne, gull åpner Draco Meteor, og med diamant er alt gratis.',
  'This week {n} takes {p} % off every move.': 'Denne uka tar {n} {p} % av prisen på alle angrep.',
  'Nothing here that your team can learn and does not already have.': 'Ingenting her som laget ditt kan lære og ikke alt har.',
  '{n} teaches this one when you hold the {s} Symbol from the Battle Frontier.': '{n} lærer bort dette når du har {s}-symbolet fra Battle Frontier.',
  'You need {n} more coins.': 'Du mangler {n} mynter.', 'On your team': 'På laget ditt', 'No one on your team can learn it, or they know it already.': 'Ingen på laget kan lære det, eller de kan det alt.',
  'Tap a move to have the tutor teach it. It is then among the moves this Pokémon can choose from.': 'Trykk på et angrep for å la læreren lære det bort. Da er det blant angrepene denne Pokémonen kan velge mellom.',
  'An egg move is never lost: when one that knows it is sold, another of the same family learns it.': 'Et egg-angrep går aldri tapt: når en som kan det, selges, lærer en annen i samme familie det.',
  'Power {n}': 'Styrke {n}',
  'A nature lifts one stat by 10 % and lowers another. You see both on its card.': 'En natur løfter én verdi med 10 % og senker en annen. Du ser begge på kortet.',
  'New in the Shop': 'Nytt i Shop',
  'Shiny incense': 'Shiny-røkelse',
  'While it burns, new encounters are shiny more often: sessions you finish, packs you open and eggs that hatch. Those already waiting in the grass do not change.': 'Mens den brenner, er nye møter oftere shiny: økter du fullfører, pakker du åpner og egg som klekkes. De som alt venter i gresset, endres ikke.',
  'That one was not a fair fight. The next ones are, and the first shows itself in a few days.': 'Den der var ingen rettferdig kamp. De neste er det, og den første viser seg om noen dager.',
  'A shiny has another colour, and here it is stronger too: born as strong as its kind can be, with every stat {p} % higher. This one is yours whatever ball you throw.': 'En shiny har en annen farge, og her er den sterkere også: født så sterk som arten kan bli, med hver verdi {p} % høyere. Denne er din uansett hvilken ball du kaster.',
  'A Pokémon with a high Sp. Atk hits harder with special moves, and one with a high Attack with physical ones.': 'En Pokémon med høy Sp. Atk treffer hardere med spesialangrep, og en med høy Attack med fysiske.',
  'Every Pokémon and every move has a type. Types beat each other like rock, paper, scissors: Water beats Fire, Fire beats Grass, Grass beats Water.': 'Hver Pokémon og hvert angrep har en type. Typene slår hverandre som stein, saks, papir: Water slår Fire, Fire slår Grass, Grass slår Water.',
  'Filled stars are what it was born with, and they never change. Fainter stars come from training.': 'Fylte stjerner er det den er født med, og de endres aldri. Svakere stjerner kommer av trening.',
  'Its nature, {n}, lifts {a} by 10 % and lowers {b}.': 'Naturen dens, {n}, løfter {a} med 10 % og senker {b}.',
  '{n}: {p} % HP against a Normal one. Size is something it is born with, and it can never be trained.': '{n}: {p} % HP mot en Normal. Størrelsen er noe den er født med, og den kan aldri trenes.',
  'Tap Throw when the marker is over the green': 'Trykk Throw når markøren er over det grønne',
  'Pick one way to battle today.': 'Velg én måte å kjempe på i dag.',
  'The Trainer League is open for everyone today, whatever you pick.': 'Trenerligaen er åpen for alle i dag, uansett hva du velger.',
  'Open today anyway': 'Åpen i dag uansett',
  'Open for everyone today': 'Åpen for alle i dag',
  'Coins ×{x} from your {t} of focus today.': 'Mynter ×{x} fra {t} med fokus i dag.',
  'Tap FIGHT and pick a move. The number on a move shows how hard it hits: 2× is strong, ½ is weak.': 'Trykk FIGHT og velg et angrep. Tallet på et angrep viser hvor hardt det treffer: 2× er sterkt, ½ er svakt.',
  "You both see each other's whole team, and both pick {n} in secret. Their ace always comes, but never first.": 'Dere ser hele laget til hverandre, og begge velger {n} i hemmelighet. Esset deres er alltid med, men aldri først.',
  'Study, and a Pokémon world grows around it.': 'Les, og en Pokémon-verden vokser fram rundt det.',
  'A little at a time': 'Litt om gangen',
  'Each study day opens a few new things, so you master one before the next.': 'Hver studiedag åpner noen få nye ting, så du mestrer én før den neste kommer.',
  'Deeper than it looks': 'Dypere enn det ser ut',
  'Bosses, legendary raids and rewards worth waiting for.': 'Bosser, legendariske raid og belønninger som er verdt å vente på.',
  'How well do you know Pokémon?': 'Hvor godt kjenner du Pokémon?',
  'It decides how much is explained along the way.': 'Det avgjør hvor mye som blir forklart underveis.',
  'New to Pokémon': 'Ny til Pokémon',
  'Played a bit': 'Har spilt litt',
  'I know it well': 'Kan det godt',
  'Everything is explained, one small thing at a time.': 'Alt blir forklart, én liten ting om gangen.',
  'I know catching, types and evolving.': 'Jeg kan fangst, typer og utvikling.',
  'Types, stats, natures and IVs. Skip the basics.': 'Typer, verdier, natur og IV-er. Hopp over det grunnleggende.',
  'How hard should the battles be?': 'Hvor vanskelige skal kampene være?',
  'For those new to Pokémon. Opponents are below your level and play simply, and one loss a day is forgiven.': 'For deg som er ny til Pokémon. Motstanderne ligger under nivået ditt og spiller enkelt, og ett tap om dagen er tilgitt.',
  'For those who have played a bit. Opponents are near your level and pick sensible moves.': 'For deg som har spilt litt. Motstanderne er nær nivået ditt og velger fornuftige angrep.',
  'For those who know types and strategy. Opponents are fully trained and play to win.': 'For deg som kan typer og strategi. Motstanderne er fullt trent og spiller for å vinne.',
  'Harder battles pay more. You can change this under Profile → Settings, except in the middle of a run.': 'Vanskeligere kamper gir mer. Du kan endre dette under Profile → Settings, men ikke midt i et løp.',
  'Choose your partner': 'Velg partneren din',
  'Grass, Fire or Water: all three are equally strong. Pick the one you like.': 'Grass, Fire eller Water: alle tre er like sterke. Velg den du liker.',
  'The region decides which Pokémon you meet first. The others open as you go.': 'Regionen avgjør hvilke Pokémon du møter først. De andre åpnes underveis.',
  'What are you studying?': 'Hva studerer du?',
  'Add up to four subjects. You can change them later in Profile.': 'Legg inn opptil fire fag. Du kan endre dem senere i Profile.',
  'These types show up more often when you study this subject. Pick up to 2.': 'Disse typene dukker oftere opp når du leser dette faget. Velg opptil 2.',
  'How well you know Pokémon': 'Hvor godt du kjenner Pokémon',
  'The basics are skipped. New things here are still explained.': 'Det grunnleggende hoppes over. Nye ting her blir fortsatt forklart.',
  'Only what differs from the main games is explained.': 'Bare det som er annerledes enn i hovedspillene, blir forklart.',
  'every 20 minutes': 'hvert 20. minutt',
  'Meet {name}': 'Møt {name}',
  'A Pokémon is a creature that grows with you. {name} gains experience for every minute you study.': 'En Pokémon er en skapning som vokser sammen med deg. {name} får erfaring for hvert minutt du leser.',
  'Study, and more appear': 'Les, så dukker flere opp',
  'Press Start and put the phone away. Every 20 minutes a wild Pokémon turns up and waits for you.': 'Trykk Start og legg bort telefonen. Hvert 20. minutt dukker en vill Pokémon opp og venter på deg.',
  'Catch them afterwards': 'Fang dem etterpå',
  'Stop the marker in the green zone, and the ball does the rest.': 'Stopp markøren i den grønne sonen, så gjør ballen resten.',
  'Then your team battles': 'Så kjemper laget ditt',
  'After {min} minutes of study in a day, press Done for today. Your Pokémon then fight other trainers.': 'Etter {min} minutter med lesing på en dag trykker du Done for today. Da kjemper Pokémonene dine mot andre trenere.',
  'A lot is new': 'Mye er nytt',
  'Fokusdex has been updated. Here is the daily round as it works now, in three cards.': 'Fokusdex er oppdatert. Her er den daglige runden slik den virker nå, på tre kort.',
  'Study is the engine': 'Lesingen er motoren',
  'Every minute gives XP and coins. Every 20 minutes a wild Pokémon waits in the grass.': 'Hvert minutt gir XP og mynter. Hvert 20. minutt venter en vill Pokémon i gresset.',
  'today\'s battle bonus': 'dagens kampbonus',
  'The day ends in battles': 'Dagen ender i kamper',
  'After {min} minutes, press Done for today. The more you studied, the more the battles pay.': 'Etter {min} minutter trykker du Done for today. Jo mer du har lest, jo mer gir kampene.',
  'One study day at a time': 'Én studiedag om gangen',
  'Shop, shinies, potential, training and raids open as you go. Some rules differ from the main games, so read the short cards.': 'Shop, shinies, potensial, trening og raid åpnes underveis. Noen regler er annerledes enn i hovedspillene, så les de korte kortene.',
  'The basics': 'Det grunnleggende',
  'Your Pokémon': 'Dine Pokémon',
  'More': 'Mer',
  'Study with the timer on. Every minute gives XP and coins, and every 20 minutes a wild Pokémon turns up. When the day is done, your team battles. The game only gives: a day you skip costs nothing.': 'Les med klokka på. Hvert minutt gir XP og mynter, og hvert 20. minutt dukker en vill Pokémon opp. Når dagen er ferdig, kjemper laget ditt. Spillet bare gir: en dag du hopper over, koster ingenting.',
  'Pick a subject and a length, and press Start. You can lock the phone: the timer follows the clock. Your own subjects count in full, and other things at half value for the battle bonus.': 'Velg et fag og en lengde, og trykk Start. Du kan låse telefonen: klokka går videre. Dine egne fag teller fullt, og andre ting teller halvt for kampbonusen.',
  'Wild Pokémon wait in the grass until you have time. Stop the marker in the green zone to catch one, or in the gold for a perfect throw. You get three throws before it runs.': 'Ville Pokémon venter i gresset til du har tid. Stopp markøren i den grønne sonen for å fange en, eller i gullet for et perfekt kast. Du får tre kast før den stikker.',
  'Six Pokémon fight for you. The first is your partner: it gets all the XP from your study minutes, the others 30 %. Tap one in Team to see its power and moves, or to swap it.': 'Seks Pokémon kjemper for deg. Den første er partneren din: den får all XP fra studieminuttene, de andre 30 %. Trykk på en i Team for å se styrken og angrepene, eller for å bytte den.',
  'Stars show how strong a Pokémon was born. Training with coins adds on top of that, and your partner trains a little for every two minutes you study.': 'Stjernene viser hvor sterk en Pokémon er født. Trening med mynter legger på mer, og partneren din trener litt for hvert andre minutt du leser.',
  'A Pokémon can hold one item in battle: a berry that heals it, a plate that makes one type hit harder, or gear. Give it on the card under Team.': 'En Pokémon kan holde én gjenstand i kamp: et bær som helbreder den, en plate som gjør én type sterkere, eller utstyr. Gi den på kortet under Team.',
  'The first Champion you beat gives you the Mega Ring. One Pokémon holding its Mega Stone can then Mega Evolve each battle, from the move menu.': 'Den første mesteren du slår, gir deg Mega Ring. Én Pokémon som holder sin Mega Stone, kan da megautvikle seg i hver kamp, fra angrepsmenyen.',
  'After {min} minutes of study, press Done for today and pick one mode: the Trainer League with your own team, the Battle Frontier with rentals, or the World Tournament.': 'Etter {min} minutter med lesing trykker du Done for today og velger én modus: Trainer League med ditt eget lag, Battle Frontier med leie-Pokémon, eller World Tournament.',
  'Every minute you study today raises today\'s battle bonus, from ×0.5 up to ×{top} at your goal. It multiplies the coins your battles pay.': 'Hvert minutt du leser i dag, øker dagens kampbonus, fra ×0.5 opp til ×{top} ved målet ditt. Den ganger opp myntene kampene gir.',
  'About every third battle day is special: more coins, Mega forms for three of yours, better shiny odds and more. Events are only ever for you, never for your opponents.': 'Omtrent hver tredje kampdag er spesiell: flere mynter, Mega-former for tre av dine, bedre shiny-sjanser og mer. Hendelsene er bare for deg, aldri for motstanderne.',
  'Now and then a legendary Pokémon shows itself after the day\'s battles. It fights your whole team, and you get {n} attempts, one a day. Win, and it is yours.': 'Av og til viser en legendarisk Pokémon seg etter dagens kamper. Den kjemper mot hele laget ditt, og du får {n} forsøk, ett om dagen. Vinn, og den er din.',
  'Coins come from study and battles. They buy balls, packs of Pokémon and things for your team. Every pack shows your own odds before you buy.': 'Mynter kommer fra lesing og kamper. De kjøper baller, pakker med Pokémon og ting til laget. Hver pakke viser dine egne sjanser før du kjøper.',
  'Medals for what you do: study hours, species caught, League wins. Each step pays coins, and your medals raise your rank, the frame around your picture.': 'Medaljer for det du gjør: studietimer, arter fanget, seire i ligaen. Hvert trinn gir mynter, og medaljene løfter rangen din, rammen rundt bildet ditt.',
  'Fokusdex cannot see whether you really study, and trusts you with that. It only closes the shortcuts it can: the clock, old saves and abandoned battles.': 'Fokusdex kan ikke se om du faktisk leser, og stoler på deg. Det stenger bare snarveiene det kan: klokka, gamle lagringer og kamper du forlater.',
  'Locked during your League lap.': 'Låst under runden din i ligaen.', 'It opens when the lap is won or lost.': 'Det åpnes når runden er vunnet eller tapt.',
  'Locked during your Frontier run.': 'Låst under løpet ditt i Battle Frontier.', 'It opens when the run is over.': 'Det åpnes når løpet er over.',
  'Locked during the cup.': 'Låst under cupen.', 'It opens when you are out or have won it.': 'Det åpnes når du er ute eller har vunnet.',
  'Your team, its levels, training, items, moves and the difficulty stay as they were at the first battle.': 'Laget, nivåene, treningen, gjenstandene, angrepene og vanskelighetsgraden står som de var ved første kamp.',
  // ff2 (1.12): shiny-boosten på leie-kortene og i tabellen i Battle Frontier (shStLine og facTable i bui.js)
  'Perfect IVs and +{p} % in every stat, included below.': 'Perfekte IV-er og +{p} % i alle verdier, tatt med i tallene under.',
  '+{p} % in every stat, included below.': '+{p} % i alle verdier, tatt med i tallene under.',
  '+{p} % in every stat. As base stats that is about +{d}, shown below.': '+{p} % i alle verdier. Som base stats er det omtrent +{d}, vist under.',
  '+{p} % in every stat. As base stats that is about +{lo} to +{hi}, shown below.': '+{p} % i alle verdier. Som base stats er det omtrent +{lo} til +{hi}, vist under.',
  'is shiny, with +{p} % in every stat, and the numbers include it.': 'er shiny, med +{p} % i alle verdier, og det er tatt med i tallene.',
  // gx (1.12): det heldige løpet i Battle Frontier (facDraw i bui.js; bare eieren, gitt i lagringen)
  'Lucky run: stronger rentals and more rare balls this run.': 'Heldig løp: sterkere leie-Pokémon og flere sjeldne baller i dette løpet.',
  // gx4 (1.12): planen på kortet i Battle Frontier (facPlan i bui.js); {a} og {b} er angrep, som står på engelsk
  '{a}, then {b}.': '{a}, så {b}.',
  '{a}, then attack.': '{a}, så angrep.',
  '{a}, then {b} to wear them down.': '{a}, så {b} for å slite dem ned.',
  '{a} to stay in, then attack.': '{a} for å holde ut, så angrep.',
  '{a} and {b}, then attack.': '{a} og {b}, så angrep.',
  'Attack, and finish with {a}.': 'Angrep, og avslutt med {a}.',
  'Attack, and {a} out of bad matchups.': 'Angrep, og {a} ut når motstanderen passer dårlig.',
  'Attack from the first turn.': 'Angrep fra første tur.',
  'Your game is saved on this device as you go. Sync keeps a copy in a private GitHub repository, so it follows you between devices.': 'Spillet lagres på denne enheten underveis. Synk holder en kopi i et privat GitHub-repo, så det følger deg mellom enheter.',
  'Battle {a} today · two against two': 'Kamp {a} i dag · to mot to',
  'Battles {a} and {b} today · two against two': 'Kamp {a} og {b} i dag · to mot to',
  'Two of yours against two of theirs. The two you tap lead, side by side.': 'To av dine mot to av deres. De to du trykker på, går ut først, side om side.',
};
const tl = (s, v) => { const x = typeof S !== 'undefined' && S && S.lang === 'no' && LNO[s] != null ? LNO[s] : s; return v ? x.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? v[k] : m) : x; };
/* REISEN: nye spillere får ting åpnet etter STUDIEDAGER (ikke trenernivå), én ny ting per dag, og ser det når dagen er ferdig («Done for today»).
   JOURNEY: [nøkkel, studiedag, navn, tekst på arket]. S.j = 1 for dem som startet etter v63 (begin). S.jd = antall studiedager (en dag teller når
   den når OPENMIN minutter, se grant). S.ulk = det som er åpnet, S.js = det som er vist. S.jx = engangsting underveis: b = første kamp er spilt,
   r = raidintroen (1 = vis forklaringen, 2 = vist), sh = den garanterte shinyen (1 = vis arket, 2 = vist), mv = angrepstypene forklart.
   JFREE = gaver når steget vises. De som startet før reisen fantes, har alt åpent (migrate13/15). */
const JOURNEY = [['battles', 1, 'Battles', 'Your team can fight when the day is done. Pick one way to battle each day: the more you studied, the more a win pays.'],
  ['shop', 2, 'The Shop', 'Spend your coins on balls, packs and things for your team.'],
  ['shiny', 3, 'Shiny Pokémon', 'A shiny is rare, and here it is stronger too: born as strong as its kind can be, with every stat a little higher.'],
  ['nature', 4, 'Potential', 'Two of the same Pokémon are not equally strong. The stars show what each was born with, so keep the ones with many.'],
  ['train', 5, 'Training', 'Open a Pokémon in Team and tap Train. Coins raise the stats you choose, and your partner trains a little while you study.'],
  ['held', 6, 'Held items', 'A Pokémon can hold one item in battle: a berry, a plate or gear. Give it on its card in Team.'],
  ['size', 7, 'Size', 'Some Pokémon are born Small, Large or Giant. Size moves HP a little and is fixed for life, so keep a Giant.'],
  ['tutor', 9, 'Move Tutors', 'Four tutors teach in the Shop. For coins, your Pokémon learns moves it never gets by level: a strong one in its own type, or cover for what it cannot hit.']];
/* Korte navn til rutene på kortet, og hintet om hva som kommer neste studiedag. */
const JSHORT = { battles: 'Battles', shop: 'Shop', shiny: 'Shiny', nature: 'Stars', train: 'Training', held: 'Items', size: 'Size', tutor: 'Tutors' };
const JHINT = { battles: 'Your team gets to fight.', shop: 'Somewhere to spend your coins.', shiny: 'Something rare in the grass.', nature: 'Why two of the same are not equal.', train: 'A way to make your team stronger.', held: 'Something for your team to carry.', size: 'Not all of them are the same size.', tutor: 'Someone who can teach your team new moves.' };
const FEATS = JOURNEY, JFREE = { shop: { pk: 'poke', great: 10 }, shiny: { pk: 'great' }, train: { pk: 'ultra' } }, JLAST = JOURNEY[JOURNEY.length - 1][1];
/* Den garanterte shinyen på dag 3: en svak art fra områdene dine (den skal vise hva en shiny er, ikke bære laget). */
const JSHINY = [19, 161, 263, 399, 504];
const jOn = () => !!S.j && !S.jdone;
/* VENNENE PÅ REISEN (v65): alle som startet før reisen, utenom eieren, går inn i den på studiedag 4. Ingenting tas fra dem: Pokémon, XP, mynter,
   gjenstander, raid som venter, gratispakker og dagens studier står som før. Bare det som vises, følger reisen herfra (nature dag 4, trening dag 5,
   holdte gjenstander dag 6), og bare dager med studier teller. Har dagen alt OPENMIN minutter, er i dag dag 4; ellers blir neste studiedag dag 4.
   Første kamp, raidintroen og shinyen er regnet som gjort (de er forbi det), og S.humb = 1 så raidene går som før. S.jf = merket for at det er gjort. */
const JFRIEND = 'f4';
function jFriend() {
  if (!S.started || (typeof SBX !== 'undefined' && SBX) || typeof isAdmin !== 'function') return false;
  /* Skulle eierens lagring en gang ha blitt merket (for eksempel på en enhet der synken ikke var koblet til ennå), tas det tilbake så snart
     eieren er kjent igjen: alt åpent som før, og merket 'own' så det aldri skjer igjen. */
  if (isAdmin()) { if (S.jf === JFRIEND) { S.j = 0; S.jdone = 1; jAll(); S.jf = 'own'; save(true); } return false; }
  if (S.j || S.jf === JFRIEND || S.jf === 'own' || (GH && !GH.ok)) return false;
  const k = dayKey(), done = (((S.log || {})[k] || {}).m || 0) >= OPENMIN;
  S.jf = JFRIEND; S.j = 1; S.jdone = 0; S.jd = done ? 4 : 3; S.jt = done ? k : ''; S.ulk = {}; featCheck();
  S.js = ['battles', 'shop', 'shiny']; S.jx = { b: 1, r: 2, sh: 2, mv: 0 }; S.humb = 1; S.news = [];
  save(true); return true;
}
const has = k => !!(S.ulk && S.ulk[k]);
/* WHAT'S NEW: vises én gang, første gang appen åpnes etter en oppdatering (S.wn < WNV). Hold det til noen få korte linjer, uten å røpe noe.
   Øk WNV og bytt linjene når en utgivelse har noe spillerne merker. Nye spillere ser det ikke (S.wn settes når spillet starter). */
const WNV = 120, WN = ["🌙 After Done for today, walk straight into the night town.", "🏅 Be a Gym Leader: pick a type and defend your badge.", "🌑 Nightfall: new opponents, and a seal that can turn your luck.", "⭐ Stars: gold when born, silver when trained, diamond when shiny.", "🪙 Buy levels for your Pokémon with coins.", "✨ Rematch a legendary to hunt its shiny.", "⚔️ Sharper battles, and bet on yourself in the finals."];   /* v164: v2 er den ekte appen (ekte_bygg.py) */
/* Første linje for dem som går reisen (whatsNew i ui.js). */
const WNJ = 'Your journey: new things now open one study day at a time. See the card on the Focus page.';
function featCheck() { S.ulk = S.ulk || {}; if (!jOn()) return 0; let ch = 0; for (const [k, d] of JOURNEY) if (!S.ulk[k] && (S.jd || 0) >= d) { S.ulk[k] = 1; ch = 1; } return ch; }
/* Alt åpent, uten ark (de som startet før reisen, og når reisen er ferdig). */
function jAll() { S.ulk = S.ulk || {}; JOURNEY.forEach(f => { S.ulk[f[0]] = 1; }); S.news = []; }
/* Gaven som hører til et steg, gitt når arket vises. Svaret er linjene til arket. */
function jGift(k) {
  const g = JFREE[k], out = []; if (!g) return out;
  if (g.pk && PACKS[g.pk]) { S.fpk = S.fpk || {}; S.fpk[g.pk] = (S.fpk[g.pk] || 0) + 1; out.push(tl('A free {pack}: find it under My packs in the Shop', { pack: PACKS[g.pk].n })); }
  if (g.great) { S.items.great = (S.items.great || 0) + g.great; out.push(tl('{n} Great Balls in your bag', { n: g.great })); }
  return out;
}
/* Den garanterte shinyen: første art fra JSHINY som finnes i områdene dine. Den blir fanget uansett (sure). */
function jShiny() { const id = JSHINY.find(x => S.regions.includes(regOf(x))) || JSHINY[0], e = genEnc({ ids: [id] }); e.sh = 1; e.sure = 1; return e; }
/* Deoxys er tilbake i øverste klasse (v62): et vanlig Deoxys-raid som venter, får nivået og HP-en den klassen gir. */
function migrate14() { const R = S.raid; if (R && !R.dk && !R.ev && R.id === 386 && typeof LEG !== 'undefined') { delete R.hx; raidRelevel(R); } S.mig = 14; }
function migrate13() { if (S.started) jAll(); S.mig = 13; }
/* Reisen (v63) gjelder bare dem som starter etter den. Alle andre får alt (også det som var nytt i reisen: butikken, shiny, nature). */
/* Mewtwo og Deoxys står blant de store fra v64: et vanlig raid som venter med en av dem, får nivået og HP-en den klassen gir. */
function migrate16() { const R = S.raid; if (R && !R.dk && !R.ev && (R.id === 150 || R.id === 386) && typeof LEG !== 'undefined') { delete R.hx; raidRelevel(R); } S.mig = 16; }
function migrate15() { if (S.started && !S.j) jAll(); S.mig = 15; }
function migrate12() {
  const R = S.raid;
  if (R && !R.dk && (R.id === 150 || R.id === 386) && typeof LEG !== 'undefined') { delete R.hx; raidRelevel(R); }
  /* En mørk som venter etter de gamle reglene (Mewtwo var ikke gitt ennå): Mewtwo er din nå, og den mørke tar plassen dens hvis du vinner. */
  if (R && R.dk && R.won1) { delete R.won1; const own = S.mons.filter(m => m.id === 150 && m.sh !== 2).sort((a, b) => (a.sh ? 1 : 0) - (b.sh ? 1 : 0) || b.lv - a.lv)[0]; try { const m = own || (typeof raidCatch === 'function' ? raidCatch(150, 0) : null); if (m && !m.sh) R.mu = m.u; } catch (_) {} }
  for (const m of S.mons) if (m.id === 150 && m.sh === 2) { m.iv = [31, 31, 31, 31, 31, 31]; m.nat = 10; if (m.ev.reduce((a, b) => a + b, 0) < EVTOT) m.ev = [6, 0, 0, 252, 0, 252]; }
  S.mig = 12;
}
/* Nivået til et raid som er stilt på nytt: det reglene gir for laget slik det er nå (raidLvFor), som for et raid som viser seg i dag. De gamle sto på
   nivået fra eldre regler, langt over laget. hx settes samtidig, og er merket på at dette er gjort. Den mørke (dk) har sitt eget nivå og røres ikke. */
function raidRelevel(R) {
  try { if (!R || R.dk || R.hx != null || typeof LEG === 'undefined' || !LEG[R.id] || typeof raidLvFor !== 'function') return; const t = LEG[R.id].t; R.lv = raidLvFor(t); R.hx = +raidHx(t).toFixed(2); } catch (_) {}
}
/* Steg 1 (størrelsene): de som alt er fanget, får sin etter et fast tall fra nummeret og fangsttidspunktet, så den blir lik på alle enheter.
   Ingen blir Small (ingen skal bli svakere av oppdateringen): 15 % Large og 2 % Giant, resten Normal. De legendariske er Normal. */
function migrate17() {
  for (const m of S.mons || []) {
    if (m.sz != null) continue;
    const r = (((m.u * 2246822519 + ((m.at || 0) % 1000003) * 3266489917) >>> 0) % 10000) / 10000, z = rollSz(m.id, r);
    if (z > 1) m.sz = z;
  }
  if (tlv() >= SHOP.glint.lv) (S.tip = S.tip || {}).inc = 1;
  /* Sjeldenheten følger nå utviklingslinja: møtene som alt venter i gresset, får klassen sin etter den nye regelen (sonene på måleren følger den). */
  for (const e of S.pend || []) if (e && e.id && e.t != null) e.t = tierOf(e.id);
  S.mig = 17;
}
/* v88: flere linjer er Epic (EPICTOP). Møtene som alt venter i gresset, får klassen etter regelen nå, som i migrate17. */
function migrate18() {
  for (const e of S.pend || []) if (e && e.id && e.t != null) e.t = tierOf(e.id);
  S.mig = 18;
}
/* v98: Kyogre, Groudon eller Articuno som et av de neste raidene (R3D og r3dPick i league.js). Valget gjøres her, første gang appen lastes etter v98, og står
   fast: S.r3d = arten (raidSpawn bruker det én gang, så −arten). Venter et av de tre alt som raid (også lagt til side, S.rst), ser spilleren den introen der, og ingen ekstra kommer. */
function migrate19() {
  const R = [S.raid, S.rst].find(x => x && !x.dk && !x.ev && typeof R3D !== 'undefined' && R3D.includes(x.id)), w = !!R;
  S.r3d = w ? -R.id : typeof r3dPick === 'function' ? r3dPick() : 0;
  S.mig = 19;
}
/* v1xx (steg 7, område 2): ligaen i divisjoner. Du starter i divisjonen laget ditt er rett over (div9a), med én stjerne og ett skjold, og den høyeste divisjonen
   er den (taket og raidportene). «Forrige runde vunnet» er det siste utfallet før overgangen, så et lag som vant sist, klatrer fra første runde.
   Ingen mister et nivå: taket stopper bare nye nivåer, XP-en spares og kommer ved opprykk, og den som står over taket, blir stående der. */
/* migrate21 (v134, fbr1: Frontier i FACEND runder à FACN kamper, før 6 à 5): et løp som står i en runde over FACEND, settes i den siste runden med bossen som
   neste, og et løp med flere seire i runden enn FACN − 1 får bossen som neste. Seirene, tilbudet og alt annet står. */
/* lyd2 (15.12, LYDMIKS.md R18): skyverne går 0–100, der 100 er nivået i reglene. Musikken på den gamle standarden (70) går til 100, skrikene skaleres så dagens nivå
   står (×1,434: Jazz 50 → 72, 70 → 100), og trykkene får sin egen skyver (100). Den gamle miksen (fokusdex.mix = 'gammel') migrerer ikke og regner skrikene tilbake. */
/* seal1 (15.12, Jazz: «alle får verdi = 1 på fortune seal … neste nightfall skal alle få to sjanser uansett (første med seal og andre uten)»): én gang per
   lagring (S.sl1): nøyaktig ett Fortune Seal (også for den som hadde flere), dagens forsøk i Nightfall nullstilt, og det første løpet bryter seglet av
   seg selv (S.fac.fs1, facStart i league.js). */
function sealReset() { S.items = S.items || {}; S.items.fseal = 1; if (!(S.fac.tries && S.lad && S.fac.tries.d === S.lad.day)) { S.fac.tries = null; S.fac.lost = ''; } S.fac.fs1 = 1; S.sl1 = 1; }
function migrate22() {
  if (S.mvol == null || S.mvol === 70) S.mvol = 100;
  S.cvol = Math.min(100, Math.round((S.cvol == null ? 70 : S.cvol) * 1.434));
  if (S.tvol == null) S.tvol = 100;
  S.mig = 22;
}
function migrate21() {
  const R = S.fac && S.fac.run, E = typeof FACEND === 'number' ? FACEND : 4, N = typeof FACN === 'number' ? FACN : 4;
  if (R) { if ((R.round || 1) > E) { R.round = E; R.w = N - 1; } else if ((R.w || 0) > N - 1) R.w = N - 1; }
  S.mig = 21;
}
function migrate20() {
  const L = S.lad;
  /* div9a (Jazz 8.12): du starter i divisjonen laget er rett over (den høyeste der toppen ikke er over snittet av de tre beste); et lag på 100 i den første på 100. */
  let dv = 1; try { const lv = leagueLv(); for (let i = 1; i < DIVS.length; i++) if (DIVS[i].hi <= lv && (DIVS[i].hi < 100 || !DIVS.slice(1, i).some(x => x.hi >= 100))) dv = i; } catch (_) {}
  L.dv = dv; L.ds = 1; L.dsh = 1; L.dvb = dv; L.dw = L.lapd && L.lapd > (L.lost || '') ? 1 : 0; L.td = 0; L.dr = 0; L.dwk = null;
  S.mig = 20;
}
function adopt(o) {
  S = Object.assign(fresh(), o);
  S.lad = Object.assign(fresh().lad, o.lad || {}); S.fac = Object.assign(fresh().fac, o.fac || {});
  for (const k in fresh().items) if (S.items[k] == null) S.items[k] = 0;
  let legacy = false;
  for (const k in S.fag) if (!S.fag[k].n) { Object.assign(S.fag[k], LEGACY[k] || { n: k.toUpperCase(), c: PAL[0], ty: [] }); legacy = true; }
  if (legacy && !o.extra) S.extra = ['sok', 'annet'];
  if (!o.mig || o.mig < 2) migrate2();
  if (!o.mig || o.mig < 3) migrate3();
  if (!o.mig || o.mig < 4) migrate4();
  if (!o.mig || o.mig < 5) migrate5();
  if (!o.mig || o.mig < 6) migrate6(o);
  if (!o.mig || o.mig < 7) migrate7();
  if (!o.mig || o.mig < 8) migrate8();
  if (!o.mig || o.mig < 9) migrate9();
  if (!o.mig || o.mig < 10) migrate10();
  if (!o.mig || o.mig < 11) migrate11();
  if (!o.mig || o.mig < 12) migrate12();
  if (!o.mig || o.mig < 13) migrate13();
  if (!o.mig || o.mig < 14) migrate14();
  if (!o.mig || o.mig < 15) migrate15();
  if (!o.mig || o.mig < 16) migrate16();
  if (!o.mig || o.mig < 17) migrate17();
  if (!o.mig || o.mig < 18) migrate18();
  if (!o.mig || o.mig < 19) migrate19();
  if (!o.mig || o.mig < 20) migrate20();
  if (!o.mig || o.mig < 21) migrate21();
  if (!MIXOLD && (!o.mig || o.mig < 22)) migrate22();
  if (S.fac && !S.sl1 && !(typeof SIMRUN !== 'undefined' && SIMRUN)) sealReset();   /* seal1: én gang per lagring (S.sl1) */
  /* Steg 7, 4a: klassene følger tabellen per linje (TIERL); møtene som venter, får klassen sin på nytt hver gang (det gir det samme svaret, så ingen migrering). */
  for (const e of S.pend || []) if (e && e.id && e.t != null) e.t = tierOf(e.id);
  /* Et forsøk kan ikke være eldre enn raidet selv (S.raid.at = dagen det kom). Et slikt merke kommer fra en eldre appversjon som flettet inn
     forsøkene fra et tidligere raid av samme art: de gjelder ikke dette. */
  if (S.raid && S.raid.at && S.raid.day && S.raid.day < S.raid.at) { S.raid.tries = 0; S.raid.day = ''; }
  /* Raid som ble stilt på nytt av den første utgaven av migrate10 (ingen hx), fikk ikke nytt nivå: det får de her. */
  if (S.raid && S.raid.at && S.raid.hx == null) raidRelevel(S.raid);
  S.routes = (S.routes || []).filter(r => S.regions.includes(r)); if (!S.routes.length) S.routes = [S.regions.includes(S.region) ? S.region : S.regions[0]];
  if (!Array.isArray(S.praid)) S.praid = [];
  if (!S.pity || typeof S.pity !== 'object' || Array.isArray(S.pity)) S.pity = {};
  try { pkSweep(); } catch (_) {}
  S.mons.forEach(ensure);
  /* Et salgsmerke (m.kp = 2, Duplicates) varer bare til appen lastes på nytt (dup4): et merke fra en tidligere økt, eller fra v111 og før (der trente og
     de med Mega-stein aldri ble solgt herfra), skal aldri selge noe du ikke ser at du velger nå. Valget om å beholde (m.kp = 1) står. */
  for (const m of S.mons) if (m.kp === 2) delete m.kp;
  unlockRegions();
  buildFags();
}
/* Versjon 2 (stats og angrep): ingen eid Pokémon er høyere enn nivået starteren ville hatt med all XP-en din, og ventende møter får nye nivåer. */
function migrate2() {
  const first = S.mons.slice().sort((a, b) => a.u - b.u)[0];
  const cap = Math.max(5, first ? first.lv : 5, lvOf(xpAt(5) + S.xp));
  for (const m of S.mons) { if (m.lv > cap) { m.lv = cap; m.xp = xpAt(cap); } delete m.mv; ensure(m); }
  for (const e of S.pend) e.lv = wildLv(e.id, e.t);
  S.mig = 2;
}
/* Versjon 3 (ligaen): den gamle stigen byttes ut med ligaen, som starter fra første trener. Den gamle rekorden tas vare på som et tall. */
function migrate3() {
  S.lad = Object.assign(fresh().lad, { old: (S.lad && S.lad.best) || 0, day: (S.lad && S.lad.day) || '' });
  S.fac = fresh().fac; S.routes = [S.region]; S.bfast = 0; S.mig = 3;
}
/* Versjon 4 (de ni klassene): ligaen er lagt om til runder på 18 kamper, og alt i Battle Frontier er på nivå 50.
   Du beholder runden og omtrent samme sted i den. En påbegynt Frontier-runde starter på nytt, rekorden står. */
function migrate4() {
  const L = S.lad; L.n = Math.max(0, Math.min(17, L.n || 0)); L.next = null; L.seen = [];
  if (S.fac) S.fac.run = null;
  S.mig = 4;
}
/* Versjon 5: en runde i ligaen er 12 kamper (en trener og så en boss, seks ganger) i stedet for 18. Du står foran samme boss som før. */
function migrate5() {
  const L = S.lad, n = Math.max(0, Math.min(17, L.n || 0)); L.n = Math.floor(n / 3) * 2 + (n % 3 === 2 ? 1 : 0); L.next = null;
  S.mig = 5;
}
/* Versjon 6: musikken har fått sin egen volumknapp (den fulgte effektene før), og skrikene er jevnet ut og stilt inn på nytt, så den knappen starter på midten igjen. */
function migrate6(o) {
  S.mvol = o.vol == null ? 70 : o.vol; S.cvol = 70;
  /* De som spilte før vanskelighetsgraden kom, spilte på det som nå heter Hard. */
  if (o.diff == null && (o.started || (o.mons || []).length)) S.diff = 2;
  S.mig = 6;
}
/* Versjon 7: en runde i ligaen er 10 kamper der klassen stiger for hver kamp (før: 12, en trener og så en boss). Du står omtrent like langt i runden. */
function migrate7() {
  const L = S.lad, n = Math.max(0, Math.min(11, L.n || 0)); L.n = Math.min(9, Math.round(n * 10 / 12)); L.c = L.n ? Math.max(1, Math.min(7, L.n - 1)) : 0; L.next = null; L.seen = [];
  S.mig = 7;
}
/* Versjon 8: (1) XP-kurven er brattere. Alle Pokémon beholder nivået sitt og like stor del av veien til neste. (2) En runde i ligaen er 8 kamper
   (før 10), og et tap avslutter den: du står omtrent like langt i runden. (3) Raid har to forsøk. */
function migrate8() {
  for (const m of S.mons) {
    const x = m.xp || 0, l = Math.max(1, Math.min(100, m.lv || Math.floor(Math.sqrt(x / 12)))), a = xpAtOld(l), b = xpAtOld(l + 1);
    const f = l >= 100 ? 0 : Math.max(0, Math.min(0.999, (x - a) / (b - a)));
    m.lv = l; m.xp = Math.round(xpAt(l) + f * (xpAt(l + 1) - xpAt(l)));
  }
  const L = S.lad, n = Math.max(0, Math.min(9, L.n || 0)); L.n = Math.min(7, Math.round(n * 8 / 10)); L.c = L.n ? Math.max(1, Math.min(7, L.c || L.n)) : 0; L.next = null; L.seen = [];
  if (S.raid && (S.raid.tries || 0) >= 2) S.raid.tries = 1;
  S.mig = 8;
}
function load() {
  try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && o.v === 1) adopt(o); } catch (_) {}
  /* EKTE (ekte.js, punkt 4): demolagringen er nyere enn den ekte og blir grunnlaget. Øktene fra den gamle appen etter kopien slås inn (jrMerge), og det som
     er brukt opp i dag, følger med (carry, syncMerge), som når en annen enhet tar over. rev over begge, så den vinner synken. */
  try { const d = typeof window !== 'undefined' && window.EKTEDEMO; if (d) { window.EKTEDEMO = null; const p = S; adopt(d); carry(p); syncMerge(p); jrMerge(p); S.rev = Math.max(S.rev || 0, p.rev || 0) + 1; save(true); localStorage.setItem('fokusdex.dflett', String(Date.now())); } } catch (_) {}
  buildFags();
}
let saveHook = null;
/* Sandkassa (show.js, bare admin): SBX = { real: den ekte lagringen, cup } mens S står for en KOPI. Da lagres og synkes ingenting, og kamper som er
   i gang, skrives ikke til enheten. Lukkes appen, er kopien borte og den ekte lagringen urørt. */
let SBX = null;
function save(quiet) {
  /* Under en simulering av kampdagen (simDay i league.js) står S for en kopi: den skal aldri lagres. */
  if ((typeof SIMRUN !== 'undefined' && SIMRUN) || SBX) return;
  S.rev++; S.at = new Date().toISOString();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {}
  if (!quiet && saveHook) saveHook();
}

/* ---------- Rent spill ----------
   Appen har ingen tjener, så den som redigerer lagringsfila for hånd, kan gi seg selv hva som helst. Det som stoppes her, er snarveiene i selve appen:
   KLOKKA: S.tmax er det seneste tidspunktet du har tjent noe (økt, kamp). Står enhetens klokke mer enn CLKSLACK bak det, er den stilt tilbake etter et
     hopp fram, og økter og kamper står stille til klokka har tatt det igjen: det du lånte av framtiden, betales tilbake. Med nett sjekkes klokka også mot
     tjenerens (Date-hodet på en HEAD-forespørsel, som service workeren ikke rører): ligger enheten mer enn CLKAHEAD foran, står alt stille til den er rettet.
     Store avvik (over CLKMARK) gir et merke under Fair play på profilen (S.fair). Merkene gjør ingenting annet enn å stå der.
   LAGRINGER: en kopi eller en lagring fra en annen enhet tar bare over når den er nyere enn den som er her (canAdopt), og dagens forsøk følger med (carry).
   KAMPER: en påbegynt kamp er lagret etter hver runde og fortsetter der den var (se league.js: live). Å gå ut er ikke en ny sjanse. */
const DEVK = 'fokusdex.dev';
const devId = () => { let d = ''; try { d = localStorage.getItem(DEVK) || ''; if (!d) { d = Math.random().toString(36).slice(2, 10); localStorage.setItem(DEVK, d); } } catch (_) {} return d || 'x'; };
const CLKSLACK = 20 * 60000, CLKAHEAD = 30 * 60000, CLKMARK = 60 * 60000, NT = { off: null, at: 0 };
function stamp() { const n = Date.now(); if (!(S.tmax > n)) S.tmax = n; }
function clockLock() {
  const n = Date.now();
  if (S.tmax && n < S.tmax - CLKSLACK) return { k: 'back', ms: S.tmax - n };
  if (NT.off != null && NT.off > CLKAHEAD) return { k: 'ahead', ms: NT.off };
  return null;
}
function fairMark(k, key) {
  const F = S.fair || (S.fair = { n: 0, l: [], key: '' });
  if (key && F.key === key) return false;
  F.key = key || ''; F.n++; F.l.push({ d: dayKey(), k }); if (F.l.length > 12) F.l.shift();
  return true;
}
/* Kalles ved oppstart, når appen kommer fram igjen og før noe som gir belønning. Gir null når klokka er i orden. */
function clockCheck() {
  const L = clockLock(); if (!L) return null;
  if (L.ms > CLKMARK && fairMark('clock', L.k === 'back' ? 'back:' + S.tmax : 'ahead:' + dayKey())) save(true);
  return L;
}
/* Tjenerens klokke. Svaret kan ha ligget i et mellomlager, så sann tid er et sted mellom Date og Date + Age: bare avvik utenfor det spennet teller. */
async function netTime() {
  try {
    const r = await fetch('./index.html?nt=' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), { method: 'HEAD', cache: 'no-store' });
    const d = Date.parse(r.headers.get('date') || ''); if (!r.ok || !isFinite(d)) return null;
    const age = Math.max(0, Math.min(3600, +(r.headers.get('age') || 0) || 0)) * 1000, now = Date.now();
    NT.off = now > d + age + 2000 ? now - (d + age) : now < d - 2000 ? now - d : 0; NT.at = now;
    return NT.off;
  } catch (_) { return null; }
}
/* En annen lagring (kopi, synk) kan bare ta over når den er nyere enn spillet på enheten, eller når spillet her ikke er startet. */
const canAdopt = o => !!o && (!S.started || (o.rev || 0) > (S.rev || 0));
/* ---------- En fullført økt går aldri tapt ----------
   To kopier av appen (to enheter, eller to faner i samme nettleser) kan begge ha lagret noe siden sist de var like. Da tar lagringen med høyest nummer
   over, og det den andre gjorde i mellomtiden, er borte. Det meste kan gjøres om igjen, men ikke en fullført økt: den er tiden din. (12. november 2026
   forsvant en økt på 90 minutter slik: en kopi uten økt hadde lagret flere ganger enn den med økta.)
   Derfor fører hver lagring en journal over de siste øktene (S.jr): t = da økta startet (det er navnet dens), e = da den sluttet, f = fag,
   r = minutter, p = planlagt, u = fullført, d = dagen. Når to lagringer møtes (ghPull, tabSync), får den som vinner, øktene den mangler fra den andre,
   med alt økta ga (grant på nytt). Det gjelder begge veier: også når lagringen her vinner, hentes først øktene bare den andre har. En økt gis aldri
   to ganger (navnet er det samme i begge), og en økt som overlapper i tid med en den andre alt har, teller ikke: klokka går ikke to steder samtidig. */
const JRN = 12;
function jrAdd(e) { const l = Array.isArray(S.jr) ? S.jr : (S.jr = []); if (l.some(x => x.t === e.t)) return; l.push(e); l.sort((a, b) => a.t - b.t); while (l.length > JRN) l.shift(); }
const jrOk = e => !!e && typeof e.t === 'number' && typeof e.e === 'number' && e.e >= e.t && e.r >= 1 && e.r <= 720 && typeof e.f === 'string' && /^\d{4}-\d\d-\d\d$/.test(e.d || '');
/* Øktene i lagringen a som lagringen b ikke har. Har b ingen journal (en lagring fra før journalen fantes), gjelder de som sluttet etter b sin siste
   økt. Er journalen til b full, regnes alt som er eldre enn dens eldste, som kjent. */
function jrMissing(a, b) {
  /* Det som skal gis på nytt, må ha sluttet før nå (en klokke stilt fram gir ingenting). Det b alt har, teller som kjent uansett hva klokka her sier. */
  const mine = (a && Array.isArray(a.jr) ? a.jr : []).filter(e => jrOk(e) && e.e <= Date.now() + 600000), theirs = (b && Array.isArray(b.jr) ? b.jr : []).filter(jrOk);
  if (!mine.length) return [];
  const has = new Set(theirs.map(x => x.t)), old = theirs.length >= JRN ? Math.min(...theirs.map(x => x.t)) : 0, last = theirs.length ? 0 : ((b && b.lastEnd) || 0);
  return mine.filter(x => !has.has(x.t) && x.t > old && x.e > last && !theirs.some(y => x.t < y.e && x.e > y.t));
}
/* Gir lagringen som gjelder nå (S), øktene den mangler fra den andre (p). Svaret er minuttene som kom til. */
function jrMerge(p) {
  let n = 0;
  for (const x of jrMissing(p, S)) { try { grant(x.f, x.r, !!x.u, x.p || x.r, { t: x.t, e: x.e, d: x.d, again: 1 }); n += x.r; } catch (_) {} }
  return n;
}
/* En annen fane eller et annet vindu av appen i samme nettleser deler lageret, men husker sin egen tilstand. Har den andre lagret noe nyere, tar denne
   det over før den gjør noe mer (ui.js kaller dette når fanen kommer fram og når lageret endres); ellers ville neste lagring herfra skrive over det.
   Har den andre bare en økt denne mangler, hentes økta. Ikke midt i en økt eller en kamp her, og ikke mens den andre står i en økt eller en kamp:
   en økt som går, eies av fanen som startet den, og når den er ferdig, hentes resultatet. Gir true når noe ble endret. */
function tabSync() {
  if (SBX || (!S.started && !ngGen(S)) || S.timer || (S.live && S.live.dev === devId()) || (typeof BT !== 'undefined' && BT.B)) return false;   /* uka2b: også den nye starten før den er i gang */
  let o = null; try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) {}
  if (!o || o.v !== 1 || !Array.isArray(o.mons) || o.live || o.timer) return false;
  { const g = ngCmp(o); if (g > 0) { if (!ngKeep(S, 'tab')) return false; adopt(o); return true; } if (g < 0) { ngKeep(o, 'tab'); save(true); return true; } }   /* uka2: generasjonene */
  if (o.rev > S.rev) { const p = S; adopt(o); carry(p); const m = syncMerge(p); if (jrMerge(p) || m) save(true); return true; }
  if ((syncMerge(o) | !!jrMerge(o))) { save(true); return true; }
  return false;
}
/* ---------- Steg 7, k0: registrene (dev/steg7/oppdrag/plan.md §5) ----------
   Områdene 2–7 bygges samtidig. For at de bare skal legge til og ikke endre de samme linjene, har handlingene, carry og flettingen hvert sitt register.
   HANDLINGENE: en skjermfil som kommer til (område 3, 4, 5 og 7), legger tabellen sin her: actReg({ navn: fn, … }, { own: ['navn'], lock: ['navn'] }).
     ui.js slår opp i ACTS etter de faste tabellene (A, BA, HA, XA, WA). own = handlinger med egen lyd (stille trykk, som OWN i ui.js), lock = de som stoppes
     under et løp (som LOCKA). Kan kalles før og etter at ui.js er lastet.
   CARRY: carryReg(f) legger til et steg i carry(p) (det som er brukt opp i dag, når en annen lagring tar over). f(p), p = lagringen som var her.
   FLETTINGEN I BEGGE RETNINGER (kontroll.md «På tvers»): carry kjøres bare når den andre lagringen har høyere rev; ellers kom bare øktene inn (jrMerge).
     Det som må flettes uansett hvem som vinner (stjernene i ligaen, område 2; kampene i mesterskapet, 3; hjertene i Frontier, 6), registreres med mergeReg(f):
     f(o) fletter o inn i S og gir true når noe ble endret. syncMerge(o) kjøres der jrMerge kjøres, i begge grenene (tabSync og synken i ghPull). */
const ACTS = [], ACTOWN = new Set(), ACTLOCK = new Set(), CARRY = [], MERGE = [];
function actReg(t, o) { ACTS.push(t); if (o && o.own) o.own.forEach(a => ACTOWN.add(a)); if (o && o.lock) o.lock.forEach(a => ACTLOCK.add(a)); return t; }
const actFind = a => { for (const t of ACTS) if (t[a]) return t[a]; return null; };
const carryReg = f => { CARRY.push(f); return f; }, mergeReg = f => { MERGE.push(f); return f; };
function syncMerge(o) { let ch = false; if (!o) return ch; for (const f of MERGE) { try { if (f(o)) ch = true; } catch (_) {} } return ch; }
/* FELLES-XP (steg 7, k0; område 3 og 4b deler den): en pott med XP som kan helles i hvem som helst i boksen. fxpAdd(n) fyller den (fangsten i gresset,
   rampelyset) og gir det som står i den. S.fxp mangler i eldre lagringer og regnes som 0, så ingen migrering trengs. Hvordan den brukes og flettes ved synk,
   bestemmer den som bygger skjermen for den. */
const fxp = () => Math.max(0, Math.round(S.fxp || 0));
function fxpAdd(n) { n = Math.round(n || 0); if (n > 0) S.fxp = fxp() + n; return fxp(); }
/* Det som er brukt opp i dag, følger med når en annen lagring tar over: forsøk, dagens modus og event, første seier. p = lagringen som var her. */
function carry(p) {
  if (!p || !p.started) return;
  const ge = (a, b) => (a || '') >= (b || ''), tr = (a, b) => !a ? b : !b ? a : a.d === b.d ? (a.n >= b.n ? a : b) : (a.d > b.d ? a : b);
  /* Et tap den andre lagringen ikke kjenner til, avslutter runden der også (ligaen: tap = runden over), og en runde som er vunnet i dag, er dagens runde. */
  if (p.lad) { S.lad.tries = tr(p.lad.tries, S.lad.tries) || null; if (ge(p.lad.lost, S.lad.lost)) { if (p.lad.lost && p.lad.lost !== S.lad.lost) { S.lad.n = 0; S.lad.c = 0; S.lad.seen = []; S.lad.next = null; S.lad.fell = p.lad.fell || 0; } S.lad.lost = p.lad.lost || ''; } if (ge(p.lad.fw, S.lad.fw) && p.lad.fw) S.lad.fw = p.lad.fw; if (p.lad.lapd && ge(p.lad.lapd, S.lad.lapd)) S.lad.lapd = p.lad.lapd; if (p.lad.lk && ge(p.lad.lk, S.lad.lk)) S.lad.lk = p.lad.lk; }
  if (p.fac) { S.fac.tries = tr(p.fac.tries, S.fac.tries) || null; if (ge(p.fac.sc, S.fac.sc) && p.fac.sc) S.fac.sc = p.fac.sc; if (ge(p.fac.lost, S.fac.lost)) S.fac.lost = p.fac.lost || ''; if (p.fac.far && (!S.fac.far || p.fac.far.d > S.fac.far.d || (p.fac.far.d === S.fac.far.d && p.fac.far.r > S.fac.far.r))) S.fac.far = p.fac.far; }
  if (p.pwt && p.pwt.day && (!S.pwt || ge(p.pwt.day, S.pwt.day))) { if (!S.pwt) S.pwt = { day: '', run: null, won: 0, cups: {} }; if (S.pwt.day !== p.pwt.day) { S.pwt.day = p.pwt.day; S.pwt.run = null; } }
  if (p.mode && p.mode.day && (!S.mode || ge(p.mode.day, S.mode.day))) S.mode = p.mode;
  if (p.evt && p.evt.day && (!S.evt || ge(p.evt.day, S.evt.day))) S.evt = p.evt;
  if (p.raid && S.raid && p.raid.id === S.raid.id && !!p.raid.dk === !!S.raid.dk && (p.raid.at || '') === (S.raid.at || '')) { S.raid.tries = Math.max(S.raid.tries || 0, p.raid.tries || 0); if (ge(p.raid.day, S.raid.day)) S.raid.day = p.raid.day || ''; if (p.raid.seen) S.raid.seen = 1; }
  if (p.wk && (p.wk.w == null ? -1 : p.wk.w) > (S.wk && S.wk.w != null ? S.wk.w : -1)) { const sy = (S.wk && S.wk.sym) || {}; S.wk = p.wk; S.wk.sym = S.wk.sym || {}; for (const k in sy) S.wk.sym[k] = Math.max(S.wk.sym[k] || 0, sy[k]); }
  if (p.tmax > (S.tmax || 0)) S.tmax = p.tmax;
  if (p.fair && (!S.fair || p.fair.n > S.fair.n)) S.fair = p.fair;
  if (p.hon && (!S.hon || ge(p.hon.d, S.hon.d))) S.hon = p.hon;
  /* v98: raidet fra R3D er alt brukt i den andre lagringen: det gjelder her også (ellers kunne en eldre lagring gitt det én gang til). */
  if (p.r3d < 0 && S.r3d > 0) S.r3d = p.r3d;
  for (const f of CARRY) { try { f(p); } catch (_) {} }   /* steg 7, k0: områdenes egne steg (carryReg) */
}

/* ---------- Hjelpere ---------- */
const pad2 = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const rnd = n => Math.floor(Math.random() * n);
const tlv = () => 1 + Math.floor(Math.sqrt(S.xp / 300));
const tlvXp = l => 300 * (l - 1) * (l - 1);
/* NG+ (v2): SEMESTERSTJERNENE (dev/steg7/v2/BELONNINGER.md §6). Den som starter på nytt, får bare stjernene: +NGPER per stjerne på XP, mynter
   og Rare Candy hele semesteret. Poengene: timer studert (1 per NGH timer, høyst NGHM), trenernivået (1 per 2 nivåer over 1, høyst NGLM) og laget
   (1 per Pokémon på nivå 50 eller mer, og 1 til per Pokémon på nivå 100, høyst NGTM). Stjernene kommer ved NGSTAR poeng.
   ngStars(s) leser en lagring (standard S) og endrer ingenting. Den gir { pts, parts: [timer, trenernivå, laget], stars (0–5), mult (gangeren),
   days (studiedager så langt: dager med minutter i loggen), dayN (studiedagen da en ny start med stjernene er der du er nå: days / mult, rundet opp),
   h (hele timer studert), tl (trenernivået) }. Jazz 14.12: 37 poeng, ★5, ×1,5, dag 24 av 35.
   ng2 (valg 3B, Jazz 15.12: «ikke såååå mye raskere progresjon»): +10 % per stjerne, høyst +50 % (før +15 % og +75 %). */
const NGH = 10, NGHM = 16, NGLM = 12, NGTM = 12, NGSTAR = [4, 10, 18, 26, 34], NGPER = 0.10;
function ngStars(s) {
  s = s || S;
  let min = 0, days = 0; for (const k in s.log || {}) { const m = (s.log[k] && s.log[k].m) || 0; min += m; if (m > 0) days++; }
  const tl = 1 + Math.floor(Math.sqrt((s.xp || 0) / 300)), by = new Map((s.mons || []).map(m => [m.u, m])), team = (s.party || []).map(u => by.get(u)).filter(Boolean);
  const parts = [Math.min(NGHM, Math.floor(min / 60 / NGH)), Math.min(NGLM, Math.floor((tl - 1) / 2)), Math.min(NGTM, team.reduce((a, m) => a + (m.lv >= 50 ? 1 : 0) + (m.lv >= 100 ? 1 : 0), 0))];
  const pts = parts[0] + parts[1] + parts[2], stars = NGSTAR.filter(x => pts >= x).length, mult = Math.round((1 + NGPER * stars) * 100) / 100;
  return { pts, parts, stars, mult, days, dayN: days ? Math.ceil(days / mult) : 0, h: Math.floor(min / 60), tl };
}
const monBy = u => S.mons.find(m => m.u === u) || null;
const partner = () => monBy(S.party[0]);
const countOf = id => S.mons.filter(m => m.id === id).length;
const todayMin = () => (S.log[dayKey()] || { m: 0 }).m;
const fagMin = f => (S.fag[f] ? S.fag[f].b : 0) + (S.fm[f] || 0);
const MSGATE = 180, BADGEGATE = 900, STARTCAP = 25 * 60;
/* EKSAMENSPERIODEN (v68): «Det er en økt bonus i eksamensperioden: flere timer studert gir en større boost.» S.exam = { s: dagen den startet }.
   I perioden teller hvert fag med eksamensdato (g.d) ned mot eksamen: merket fylles med tida fra g.xs (dagen faget kom med) til eksamensdagen.
   25, 50 og 75 % gir et episk møte og eksamensdagen et legendarisk, når det er logget MSGATE minutter i faget for hvert steg (BADGEGATE for det
   legendariske) i perioden (g.xf). g.xm = steg nådd i perioden. Utenfor perioden er framgangen litt lavere (EXN): toppen på kampbonusen, XP fra
   kampene og XP fra øktene. Perioden slutter av seg selv dagen etter den siste eksamenen (examCheck). Planlagte timer (g.t, g.b, g.ms) brukes ikke lenger. */
const EXN = 0.9;
const dIdx = k => Math.round(new Date(k + 'T12:00').getTime() / 864e5);
const examEnd = () => Object.values(S.fag || {}).reduce((a, g) => g.d && g.xs && g.d > a ? g.d : a, '');
const examOn = () => !!S.exam && !!examEnd() && dayKey() <= examEnd();
const exf = () => examOn() ? 1 : EXN;
const exFrac = g => !g || !g.d || !g.xs ? 0 : Math.max(0, Math.min(1, (dIdx(dayKey()) - dIdx(g.xs)) / Math.max(1, dIdx(g.d) - dIdx(g.xs))));
/* Minuttene som må logges i faget i perioden før neste belønning kan komme (0 = ingenting står i veien). */
const exGate = g => !g || (g.xm || 0) >= 4 ? 0 : Math.max(0, ((g.xm || 0) === 3 ? BADGEGATE : MSGATE * ((g.xm || 0) + 1)) - (g.xf || 0));
/* Et fag med eksamensdato fra i dag og fram blir med i perioden fra i dag; uten dato (eller etter eksamen) er det ute. */
function examJoin(g, k) { if (g.d && g.d >= k) { if (!g.xs) { g.xs = k; g.xf = 0; g.xm = 0; } } else delete g.xs; }
function examStart() { const k = dayKey(); S.exam = { s: k }; for (const f in S.fag) { delete S.fag[f].xs; examJoin(S.fag[f], k); } }
function examStop() { S.exam = null; for (const f in S.fag) delete S.fag[f].xs; }
/* Er perioden over (siste eksamen var i går eller før), avsluttes den. true når det skjedde. */
function examCheck() { if (S.exam && !examOn()) { examStop(); return true; } return false; }
/* ex1 (9.12): eksamen ferdig teller som en full dag. examDoneQ = faget med eksamen i dag (når det ikke alt er meldt), examDone = løft dagen til dagstaket. */
const EXDAYMIN = 360;   /* ex2: 6 timer for alle */
function examDoneQ() { const k = dayKey(), d = S.log[k]; if (d && d.ex) return null; return Object.keys(S.fag || {}).find(id => S.fag[id].d === k) || null; }
function examDone() { const f = examDoneQ(); if (!f) return 0; const k = dayKey(), d = S.log[k] || (S.log[k] = { m: 0, s: 0, f: {} }), add = Math.max(0, EXDAYMIN - (d.m || 0)); d.m = (d.m || 0) + add; d.f = d.f || {}; d.f[f] = (d.f[f] || 0) + add; d.ex = f; save(true); return add; }
/* ARBEIDSDAGER (v68): S.work = { fx: fast uke { days: [0–6, søndag = 0], s, e, br: [[fra, til]], from }, fx2: endret uke som gjelder fra i morgen,
   one: { dag: { s, e, br } } (en enkelt dag, lagt inn før den starter), early: { dag: minuttet «Done early» ble trykket }, cr: { dag: kreditt gitt } }.
   Tider er minutter fra midnatt. I arbeidstida er appen låst, utenom pausene. Når dagens arbeid er over, gir hver arbeidstime (uten pausene) WORKB
   minutter til kampbonusen den dagen (day.b), og studier etter jobb teller ×(1 + AFTERB) for kampbonusen den dagen. Ikke for XP, møter, dagsmålet
   eller for å åpne kampene. Endringer i uka gjelder fra i morgen, og en enkelt dag må legges inn før den starter: ingen kreditt i etterkant. */
const WORKB = 10, AFTERB = 0.5;
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const tmin = s => { const m = /^(\d{1,2}):(\d{2})/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
const tstr = m => `${pad2(Math.floor(m / 60) % 24)}:${pad2(m % 60)}`;
function workOf(k) {
  const W = S.work; if (!W) return null;
  if (W.one && W.one[k]) return W.one[k];
  const fx = W.fx2 && k >= W.fx2.from ? W.fx2 : W.fx;
  if (!fx || !fx.days || !(k >= (fx.from || ''))) return null;
  return fx.days.includes(new Date(k + 'T12:00').getDay()) ? fx : null;
}
/* Ny uke fra i dag tar over, og gamle dager ryddes bort. */
function workPromote() {
  const W = S.work; if (!W) return; const k = dayKey(), old = dayKey(addDays(new Date(), -14));
  if (W.fx2 && k >= W.fx2.from) { W.fx = W.fx2.days && W.fx2.days.length ? W.fx2 : null; delete W.fx2; }
  for (const o of [W.one, W.early, W.cr]) if (o) for (const d in o) if (d < old) delete o[d];
}
/* Arbeidsminutter (uten pausene) fra start til «to». */
function workMins(w, to) { if (!w) return 0; const e = Math.min(w.e, to == null ? w.e : to); let m = Math.max(0, e - w.s); for (const [a, b] of w.br || []) m -= Math.max(0, Math.min(b, e) - Math.max(a, w.s)); return Math.max(0, m); }
/* Når arbeidet den dagen var over (minutt), eller null: ikke over ennå, eller ikke arbeid. Dager før i dag er over. */
function workEnd(k) {
  const w = workOf(k); if (!w || w.e <= w.s) return null; const ea = ((S.work || {}).early || {})[k], t = dayKey();
  if (ea != null) return Math.max(w.s, Math.min(ea, w.e)); if (k > t) return null;
  /* hjem1: en nattevakt (e over 1440) fra i går er over først når klokka i dag har passert e − 1440. En fridag ({ s: 0, e: 0 }) er ikke arbeid. */
  const n = k < t ? (k < dayKey(addDays(new Date(), -1)) ? 2880 : nowMin() + 1440) : nowMin();
  return n >= w.e ? w.e : null;
}
/* hjem1: nattevakta fra i går som ikke er over ennå: minuttet i dag den slutter, ellers null. */
function workNight() {
  const W = S.work; if (!W) return null; const y = dayKey(addDays(new Date(), -1)), w = workOf(y);
  return w && w.e > 1440 && ((W.early || {})[y]) == null && nowMin() + 1440 < w.e ? w.e - 1440 : null;
}
/* Minuttet arbeidet som rører dagen k, var over: dagens eget, ellers en nattevakt fra dagen før som sluttet i dag (for «study after work»). */
function workDoneAt(k) {
  const a = workEnd(k); if (a != null) return a;
  const y = dayKey(addDays(new Date(k + 'T12:00'), -1)), yw = workOf(y), b = yw && yw.e > 1440 ? workEnd(y) : null;
  return b != null && b > 1440 ? b - 1440 : null;
}
/* Låst nå? { e: minuttet låsen slutter (neste pause eller arbeidsslutt), brk: låsen slutter med en pause, end: arbeidsslutt }, ellers null. */
function workLock() {
  if (!S.work) return null; const nn = workNight(); if (nn != null) return { e: nn, brk: false, end: nn };
  const k = dayKey(), w = workOf(k); if (!w || ((S.work.early || {})[k]) != null) return null;
  const n = nowMin(); if (n < w.s || n >= w.e) return null;
  for (const [a, b] of w.br || []) if (n >= a && n < b) return null;
  const nb = (w.br || []).map(x => x[0]).filter(a => a > n && a < w.e).sort((a, b) => a - b)[0];
  return { e: nb != null ? nb : w.e, brk: nb != null, end: w.e };
}
/* Minuttet låsen begynner neste gang i dag (nå, hvis den er på), eller null. En økt kan ikke gå inn i den. */
function workNext() {
  if (!S.work) return null; if (workNight() != null) return nowMin();
  const k = dayKey(), w = workOf(k); if (!w || ((S.work.early || {})[k]) != null) return null;
  const n = nowMin(); if (n >= w.e) return null; if (n < w.s) return w.s;
  for (const [a, b] of w.br || []) if (n >= a && n < b) return b < w.e ? b : null;
  return n;
}
/* Kreditten for arbeidet, én gang per dag når arbeidet er over (i går eller i dag). Gir minuttene som ble lagt til. */
function workCredit() {
  const W = S.work; if (!W) return 0; W.cr = W.cr || {}; let got = 0;
  for (const k of [dayKey(addDays(new Date(), -1)), dayKey()]) {
    if (W.cr[k] != null) continue; const end = workEnd(k); if (end == null) continue;
    /* hjem1: en nattevakt som sluttet etter midnatt, gir kreditten til dagen den sluttet. */
    const b = Math.round(workMins(workOf(k), end) * WORKB / 60), tk = end > 1440 ? dayKey(addDays(new Date(k + 'T12:00'), 1)) : k; W.cr[k] = b;
    if (b) { const d = S.log[tk] || (S.log[tk] = { m: 0, s: 0, f: {} }); d.b = (d.b || 0) + b; got += b; }
  }
  return got;
}
/* Minuttene som må logges i faget før neste belønning kan komme (0 = ingenting står i veien). */
function fagGate(f) {
  const g = S.fag[f]; if (!g || g.ms >= 4) return 0;
  const logged = S.fm[f] || 0, rw = g.rw == null ? Math.min(g.ms, Math.floor(logged / MSGATE)) : g.rw;
  return Math.max(0, (g.ms === 3 ? BADGEGATE : MSGATE * (rw + 1)) - logged);
}
const totalMin = () => Object.values(S.log).reduce((s, d) => s + d.m, 0);
/* Dager på rad med minst 25 fokusminutter. I dag teller først når den er nådd. */
function streak() {
  if (typeof pgOn === 'function' && pgOn()) return pgStreak();   /* pg2: to fridager i uka */
  let n = 0;
  for (let i = 0, d = new Date(); i < 400; i++, d = addDays(d, -1)) {
    const m = (S.log[dayKey(d)] || { m: 0 }).m;
    if (m >= 25) n++; else if (i > 0) break;
  }
  return n;
}
/* pg2 (10.6, forslag 12): PGFREE fridager per uke (mandag–søndag) bryter ikke rekka. pgStreak = dager på rad med de fridagene hoppet over.
   pgShLv = trinnet til shiny-bonusen: fra PGWIN dager tilbake, +1 for en studert dag (høyst 10), 0 for en fridag, −1 for en tapt dag. I dag teller når den er nådd. */
const PGFREE = 2, PGWIN = 60;
const pgWk = d => { const x = addDays(d, -((d.getDay() + 6) % 7)); return dayKey(x); };
function pgStreak() {
  let n = 0; const used = {};
  for (let i = 0, d = new Date(); i < 400; i++, d = addDays(d, -1)) {
    const m = (S.log[dayKey(d)] || { m: 0 }).m; if (m >= 25) { n++; continue; } if (i === 0) continue;
    const w = pgWk(d); if ((used[w] || 0) < PGFREE) { used[w] = (used[w] || 0) + 1; continue; } break;
  }
  return n;
}
function pgShLv() {
  let lv = 0; const used = {}, t = new Date();
  for (let i = PGWIN; i >= 0; i--) {
    const d = addDays(t, -i), m = (S.log[dayKey(d)] || { m: 0 }).m;
    if (m >= 25) { lv = Math.min(10, lv + 1); continue; } if (i === 0) continue;
    const w = pgWk(d); if ((used[w] || 0) < PGFREE) { used[w] = (used[w] || 0) + 1; continue; } lv = Math.max(0, lv - 1);
  }
  return lv;
}
/* Shiny Charm: vinnes fra de sjeldneste bossene og virker av seg selv i de neste fokusøktene (S.charm = antall økter igjen). Flere legges sammen. */
const CHARM = { n: 5, m: 6 };
/* Shiny: 1 av SHINYN, litt bedre for hver dag på rad (opp til ×1,5 etter ti dager), og mer i dyre pakker, på Lucky Day og med Shiny Charm.
   Før var grunnsjansen 1 av 150 og en Master Pack ga ×5 oppå ×2,5 for dager på rad: da var hver tjuende fangst shiny. */
const SHINYN = 300;
/* Shiny-røkelsen fra butikken (S.shb = { k, m, until }) ganger sjansen i en periode, overalt unntatt i raid. SHINYCAP er taket uansett hvor mye som
   legges oppå hverandre (røkelse, Shiny Charm, dyre pakker, Lucky Day): aldri oftere enn hver femtende.
   EN SHINY ER BEDRE: den fødes med full IV i alt, og alle verdiene er SHINYST ganger så høye (se statsOf). En shiny av de beste artene er dermed det
   sterkeste man kan ha, og det er verdt å jakte på dem. I et raid er sjansen 1 av SHINYN, eller PRISMP når en Prism Lure er kjøpt (S.prism). */
const SHINYCAP = 1 / 15, SHINYST = 1.05, PRISMP = 0.2;
/* En shiny Arceus er den eneste som får mer: SHINYARC i stedet for SHINYST, så den står over alt annet i spillet, også Mega-formene. */
const SHINYARC = 1.1;
const shinyBoost = () => S.shb && S.shb.until > Date.now() ? S.shb.m : 1;
/* sh2 (v2-trening, Jazz 14.15 «3A» og 13.50 «hovedsakelig de man finner i gresset»): shiny i linjer, bak nøkkelen sh2.
   Gresset (o.gr: møtene fra øktene og eksamensmerkene, de legendariske i gresset, kjeden og enga): 1 av SH2G.n i stedet for 1 av SHINYN, taket SH2G.cap
   (kjeden SH2G.kcap). Pakkene (o.pkr: kjøpte og gratis): 1 av SH2P.n og taket SH2P.cap; SH2P.pity = 0 betyr uten shiny-vern (sh2b, Jazz 14.35 «B, som gresset»).
   Raid: Prism Lure SH2PRISM.
   Alt annet (trenerne, egg, ekspedisjonen, reisen) er som før. Rekka, Shiny Charm, røkelsen og Lucky Day ganger som før, men aldri over taket.
   Typejakt: S.shy = { d: dag, t: type } gir ×SH2HUNT i gresset for arter med typen, den dagen. Uten nøkkelen er encShP nøyaktig det gamle uttrykket. */
const SH2G = { n: 1000, cap: 1 / 100, kcap: 1 / 50 }, SH2P = { n: 1000, cap: 1 / 100, pity: 0 }, SH2PRISM = 0.2, SH2HUNT = 3;   /* prism1 (Jazz 19.12: «1 av 5»): 0.05 → 0.2, det butikken lover */
/* Prism Lure: sjansen for shiny i raidet og i rematch (pg12), PRISMP, eller SH2PRISM (1 av 5 fra prism1, før 1 av 20) med sh2 (R2). Samlingen 15.12: huben, «rematch skal lese PRISMP (1/20 med R2)». */
const prismP0 = () => typeof sh2On === 'function' && sh2On() ? SH2PRISM : PRISMP;
const prismP = () => nx('prismP', prismP0);
/* prism2 (Jazz 19.12: «Alle mine raid framover»): et fast Prism Lure bare for eieren (S.prismAll i lagringen hans og isAdmin). prismHas = et lokk virker
   nå (kjøpt eller fast); prismUse = det neste raidet tar lokket (et kjøpt brukes opp, det faste står). */
const prismAll = () => !!S.prismAll && typeof isAdmin === 'function' && isAdmin();
const prismHas = () => !!S.prism || prismAll();
const prismUse = () => { if (!prismAll()) S.prism = 0; };
const shHunt0 = () => typeof sh2On === 'function' && sh2On() && S.shy && S.shy.d === dayKey() && S.shy.t != null ? S.shy.t : -1;
const shHunt = () => nx('shHunt', shHunt0);
const shHuntM = id => { const t = shHunt(); return t >= 0 && id && D(id) && (D(id)[1] === t || D(id)[2] === t) ? SH2HUNT : 1; };
const grassOdds = () => shinyOdds() * SHINYN / SH2G.n;
/* sh2c: gangeren fra Shiny Charm akkurat nå (1 uten), så linjene uten Charm kan regnes som shinyOdds() / charmM(). */
const charmM = () => S.charm > 0 ? CHARM.m : 1;
const shinyOdds = () => (1 / SHINYN) * (1 + Math.min(typeof pgOn === 'function' && pgOn() ? pgShLv() : streak(), 10) * 0.05) * (S.charm > 0 ? CHARM.m : 1) * shinyBoost() * (typeof pgOn === 'function' && pgOn() ? 1 + PGCR * pgCrests().length : 1);   /* pg2: trinnet; pg4: crestene */

/* pg9 (forslag 11): en ny legendarisk får 31 i tre tilfeldige verdier (bak pg). */
const pgLegIv = (id, v) => { if (!(typeof pgOn === 'function' && pgOn()) || !isLeg(id)) return v; const ix = [0, 1, 2, 3, 4, 5]; for (let i = 5; i > 0; i--) { const j = rnd(i + 1), x = ix[i]; ix[i] = ix[j]; ix[j] = x; } ix.slice(0, 3).forEach(i => { v[i] = 31; }); return v; };
function addMon(id, lv, sh, egg, g) {
  const m = { u: S.uid++, id, lv, xp: xpAt(lv), sh: sh === 2 ? 2 : sh ? 1 : 0, fav: 0, at: Date.now(), iv: sh ? [31, 31, 31, 31, 31, 31] : pgLegIv(id, rollIv(egg)), ev: [0, 0, 0, 0, 0, 0], nat: rnd(25), mv: (typeof legSet === 'function' && legSet(id, sh === 2)) || defaultMoves(id, lv), g: g == null ? rollG(id) : g };
  if (defForm(id)) m.mega = defForm(id);
  const sz = rollSz(id); if (sz !== 1) m.sz = sz;
  dupHeal(id); S.mons.push(m);
  S.seen[id] = 1; S.caught[id] = 1; unlockRegions();
  /* Mens laget er låst under et løp (steg 1b.7), går en ny rett i boksen. */
  if (S.party.length < 6 && !locked()) S.party.push(m.u);
  return m;
}

/* ---------- Møter ---------- */
/* o: fag (typebias), luck 0–2 (lengre økt og lokkeduft gir mer sjeldent), min (laveste sjeldenhet), leg (legendarisk), egg. */
/* Hvem som kan dukke opp som et vanlig møte, og med hvilken vekt: alle artene på rutene som er slått på, etter hvor vanlige de er (wOf),
   flaksen (o.luck løfter de sjeldne), fagets typer og dagens typefest. Brukes av trekningen (genEnc) og av sjansene i Shop (tierDist). */
function wildPool(o) {
  const fest = typeof evNow === 'function' && evNow() && evNow().k === 'type' ? [evNow().ty] : [];
  const bias = (o.ty || F(o.fag).ty || []).concat(fest), L = o.luck || 0, pool = [], P = refLv(), nwW = typeof pgdxW === 'function' ? pgdxW() : 1; let tot = 0;   /* pgdx (c) */
  for (const r of S.routes && S.routes.length ? S.routes : [S.region]) for (let id = REG[r].a; id <= REG[r].b; id++) {
    if (isLeg(id)) continue;
    const d = D(id), t = tierOf(id);
    if (t < (o.min || 0) || reqLv(id) > P) continue;
    let w = wOf(id) * [1, 1 + 0.3 * L, 1 + 1.2 * L, 1 + 3 * L][t];
    if (d[6] & 4) w *= 0.5;
    if (bias.includes(d[1]) || bias.includes(d[2])) w *= 2.5;
    if (!S.caught[id]) { if (o.own) continue; w *= nwW; }   /* pgdx: (b) bare arter du har, (c) en ny art veier mindre i møtene */
    pool.push([id, w]); tot += w;
  }
  return { pool, tot };
}
/* Sjansen for hver klasse i ett vanlig møte, regnet nøyaktig av vektene. Utviklingen etterpå endrer ikke klassen (linja har én), og finnes
   det ingen med o.min, senkes kravet ett trinn, som i trekningen. */
function tierDist(o) {
  PGPK++; try { return tierDist0(o); } finally { PGPK--; }
}
function tierDist0(o) {
  let q = wildPool(o), m = o.min || 0; while (!q.pool.length && m > 0) q = wildPool(Object.assign({}, o, { min: --m }));
  const d = [0, 0, 0, 0, 0]; for (const [id, w] of q.pool) d[tierOf(id)] += w; return d.map(x => (q.tot ? x / q.tot : 0));
}
function genEnc(o = {}) {
  const L = o.luck || 0, pool = [], P = refLv();
  let tot = 0;
  const push = (id, w) => { pool.push([id, w]); tot += w; };
  if (o.egg) {
    /* gd1: typeegget (o.ety = typen, o.emin = laveste sjeldenhet). Finnes ingen, slakkes kravet. */
    for (let id = 1; id <= 649; id++) { if (isLeg(id) || stageOf(id)) continue; if (typeof pgdx === 'function' && pgdx(1) && !S.regions.includes(regOf(id))) continue; if (o.ety != null && D(id)[1] !== o.ety && D(id)[2] !== o.ety) continue; const t = tierOf(id); if (o.ety != null && t < (o.emin || 0)) continue; push(id, (t >= 2 ? 3 : 1) * (D(id)[6] & 4 ? 2 : 1)); }
    if (!pool.length && o.ety != null) return genEnc(Object.assign({}, o, o.emin ? { emin: 0 } : { ety: null }));
  } else if (o.ids) {
    /* En bestemt gruppe arter (for eksempel de pseudo-legendariske), uansett rute og nivå. */
    for (const id of o.ids) push(id, 1);
  } else if (o.leg) {
    for (const r of S.regions) for (let id = REG[r].a; id <= REG[r].b; id++) if (isLeg(id)) push(id, D(id)[6] & 2 ? 0.5 : 1);
  } else {
    /* Alle rutene som er slått på, er med i trekningen. */
    const q = wildPool(o); for (const x of q.pool) pool.push(x); tot = q.tot;
  }
  if (!pool.length) return genEnc(Object.assign({}, o, { min: Math.max(0, (o.min || 0) - 1) }));
  let x = Math.random() * tot, id = pool[pool.length - 1][0];
  for (const [i, w] of pool) { x -= w; if (x <= 0) { id = i; break; } }
  /* Med flaks er den utviklet så langt nivået ditt tillater (o.evo = sjansen; i økter følger den flaksen, EVOLUCK per poeng). Før steg 1.7 kom de
     utviklede av at de hadde høyere sjeldenhet enn grunnformen; nå har linja én klasse, og dette holder dem like vanlige som før. */
  const evoP = o.egg || o.ids || o.leg ? 0 : o.evo != null ? o.evo : EVOLUCK * L;
  const nwE = !o.egg && !o.ids && !o.leg && typeof pgdxW === 'function' ? pgdxW() : 1;   /* pgdx (c)/(d) */
  if (evoP > 0 && Math.random() < evoP) for (let nx; (nx = (EVO[id] || []).filter(y => reqLv(y) <= P && !isLeg(y) && S.regions.includes(regOf(y)))).length;) { const y = nx[rnd(nx.length)]; if (nwE < 1 && !S.caught[y] && Math.random() >= nwE) break; id = y; }
  const lv = o.egg ? 1 : wildLv(id, tierOf(id));
  return { id, lv, sh: Math.random() < encShP(o, id) ? 1 : 0, t: tierOf(id), tp: temperOf(id), tr: isLeg(id) ? 4 : TEMPER[temperOf(id)].tr, g: rollG(id) };
}
/* Shiny-sjansen for et møte eller kort (sh2: linjene gresset og pakkene; ellers og uten nøkkelen som før). */
function encShP(o, id) {
  o = o || {}; const ev = typeof evShiny === 'function' ? evShiny() : 1, gd = typeof gdShm === 'function' ? gdShm(id) : 1;
  if (typeof sh2On === 'function' && sh2On()) {
    if (o.gr) return Math.min(SH2G.cap, grassOdds() * ev * gd * shHuntM(id));
    /* sh2c: Shiny Charm virker bare i gresset (møtene), ikke i pakker, premier, egg eller ekspedisjonen. */
    if (o.pkr) return Math.min(SH2P.cap, shinyOdds() / charmM() * SHINYN / SH2P.n * (o.shm || 1) * ev * gd);
    return Math.min(SHINYCAP, shinyOdds() / charmM() * (o.egg ? 4 : 1) * (o.shm || 1) * ev * gd);
  }
  return Math.min(SHINYCAP, shinyOdds() * (o.egg ? 4 : 1) * (o.shm || 1) * ev * gd);
}
/* Pokémonen et møte blir: arten, nivået, shiny og kjønnet, og fra et pakkekort det den er født med (IV-ene, naturen og størrelsen). Fangsten (throwBall)
   og et pakkekort som går rett i samlingen (openPacks, pkSweep) går begge gjennom her. */
function encMon(e) {
  const m = addMon(e.id, e.lv, e.sh, 0, e.g); if (e.pk) m.pk = 1;
  if (e.iv && e.iv.length === 6) { m.iv = e.iv.slice(); if (e.nat != null) m.nat = e.nat; if (e.sz != null && !isLeg(e.id)) m.sz = e.sz; else delete m.sz; }
  return m;
}
/* Sjansen for fangst. zone: 0 = bom, 1 = grønn sone, 2 = gull. */
const catchP = (id, ball, zone, e) => ball === 'master' || (e && e.sure) ? 1 : Math.min(0.97, Math.pow(D(id)[3] / 255, 0.45) * BALLM[ball] * (ball === 'dusk' && isLeg(id) ? LEGBALL : 1) * (e && e.fed ? BERRYM : 1) * [0.5, 1, 1.6][zone]);
/* Sonene på timing-måleren i prosent: grønn bredde og gull bredde. Sjeldnere = smalere og raskere. */
const zones = (e, ball) => { const T = TEMPER[e.tp] || TEMPER.calm; return { g: Math.max(12, Math.max(14, 36 - e.t * 5 + (ball === 'great' ? 4 : ball === 'poke' ? 0 : 8)) + (T.g || 0)), au: 7 + (T.au || 0), sp: (0.9 + e.t * 0.22) * (T.sp || 1), jit: T.jit || 0, drift: T.drift || 0 }; };
/* Det en fangst gir utover Pokémonen: mynter for en ny art (NEWCOIN etter sjeldenhet), for et perfekt kast (PERFCOIN), og for flere fangster på rad uten
   at noen slipper unna (STREAKC per fangst fra den tredje, høyst STREAKMAX). S.cst = rekka akkurat nå.
   Kritisk fangst: en sjelden gang (critP, litt oftere jo flere arter du har) sitter ballen ekstra godt, og sjansen er CRITM ganger så stor. */
const NEWCOIN = [20, 40, 80, 250, 300], EVOLUCK = 0.07, PERFCOIN = 10, STREAKC = 5, STREAKMAX = 50, CRITM = 2.5;
/* Legendariske møter i vanlige økter (se grant), og hvor mange minutter fokus en dag må ha før kampene kan åpnes og dagen teller som studiedag. */
const LEGSES = 0.0012, LEGSTIR = [0.003, 0.01], OPENMIN = 25;
const critP = () => Math.min(0.1, 0.03 + Object.keys(S.caught).length * 0.0002);
/* Hvor godt sjansen står med denne ballen i den grønne sonen: 2 = god, 1 = jevn, 0 = tøff. */
const oddsOf = (e, ball) => { const p = catchP(e.id, ball, 1, e); return p >= 0.7 ? 2 : p >= 0.4 ? 1 : 0; };
function throwBall(e, ball, zone) {
  if (!(S.items[ball] > 0) || e.tr <= 0) return null;
  S.items[ball]--; e.tr--;
  const crit = Math.random() < critP(), p = ball === 'master' ? 1 : Math.min(0.97, catchP(e.id, ball, zone, e) * (crit ? CRITM : 1)), ok = Math.random() < p;
  if (zone === 2) achInit().pf++;
  S.seen[e.id] = 1;
  let mon = null, isNew = false, chn = null, chb = 0; const bonus = { c: 0, why: [] };
  if (ok) {
    isNew = !S.caught[e.id]; mon = encMon(e);
    dropPend(e); chn = chainCaught(e, mon);
    S.cst = (S.cst || 0) + 1;
    const add = (n, s) => { if (n > 0) { bonus.c += n; bonus.why.push(`${s} +${n}`); } };
    if (isNew) add(NEWCOIN[e.t] || 0, 'New species');
    if (zone === 2) add(PERFCOIN, 'Perfect throw');
    if (S.cst >= 3) add(Math.min(STREAKMAX, STREAKC * S.cst), `${S.cst} in a row`);
    S.coins += bonus.c;
  } else if (e.tr <= 0) { dropPend(e); S.cst = 0; if (e.ch != null && S.chain) { chb = S.chain.n; S.chain = null; } }
  save();
  return { ok, p, mon, isNew, fled: !ok && e.tr <= 0, crit: crit && ok, bonus, chain: chn, chb };
}
/* ---------- ENGA: GRESSET SOM ETT LØP (steg 7, område 4b; Jazz 8.12: «blir det fort kjedelig dersom jeg skal fang 40 pokemons i gresset på rad») ----------
   Dagens møter er ett løp i enga (eng.js), ikke 40 skjermer. Reglene står her, så simene leser dem:
   HVA ET MØTE ER (engKind): 3 = hele scenen som før, og bare for det som er nytt eller stort for akkurat denne spilleren: en art du ikke har, shiny og
     Shadow, legendariske, løpets egne premier (bonustua og gulltua) og et premiemøte født med kjent potensial (e.iv). 2 = en epic du har: den fanges i enga,
     med terningen som før. 1 = en rare du har og 0 = en common eller uncommon du har: ett grep i enga uten terning.
   KASTET (engThrow): for 0 og 1 fanger et kast i sonen uten terning. En bom bruker ballen og halverer komboen (nedover), og møtet står igjen. For 2 og 3, og for alt som
     kastes i hele scenen (full), er det throwBall som før, men komboen følger kastet og ikke terningen: i sonen +1, utenfor halvert, også når den bryter seg løs.
   KOMBOEN (S.eng.k) gjelder hele dagen. Ringen går fortere jo høyere den er (engSpeed: 1 + ENGK[0] per trinn, til ENGK[1]). S.cst følger komboen, så
     myntene for rekka (STREAKC) kommer av den. S.eng.st teller kast og treff per kombobånd, så treffprosenten kan leses av lagringen etter slippet.
   TRINNENE (engStep, én gang hver per dag): ved ENGSTEP[0] kommer en bonustue (minst rare, og en art du mangler når det finnes en), ved [1] får de vanlige
     møtene ENGSH ganger shiny-sjansen resten av dagen (de som alt venter, trekkes én gang til: engShRoll, e.es = trukket), og ved [2] kommer en gulltue
     (minst fire stjerner). e.bn = 'b' eller 'g' merker de to tuene.
   KJEDEN: i enga bryter bare kjedetua selv kjeden: en bom der, eller at den stikker av. Å fange i en annen tue bryter den ikke lenger.
   POTTEN: hver fangst gir felles-XP (S.fxp): FXPC × klassen (FXPT) × (1 + komboen/30, til 30), og FXPPF for et perfekt kast. fxpPour heller den i en i boksen.
   Under ENGMIN arter står det gamle møtet urørt (engOn; samme grense som radaren hadde, RADMIN i ui.js). */
const ENGMIN = 6, ENGK = [0.05, 20], ENGSTEP = [10, 20, 26], ENGSH = 3, ENGMAX = 42, FXPC = 25, FXPT = [1, 1.5, 2, 4, 4], FXPPF = 1.5;
const engOn = () => Object.keys(S.caught).length >= ENGMIN;
function engDay() {
  const d = dayKey(); let G = S.eng;
  if (!G || typeof G !== 'object') G = S.eng = fresh().eng;
  if (!G.st || !G.st.t || !G.st.h) G.st = { t: [0, 0, 0], h: [0, 0, 0] };
  if (G.d !== d) { G.d = d; G.k = 0; G.kb = 0; G.n = 0; G.m = 0; G.sh = 0; G.x = 0; G.p = 0; }
  return G;
}
function engKind(e) {
  if (!e) return 0;
  if (e.bn || e.sh || e.myst || e.sure || e.iv || isLeg(e.id) || !S.caught[e.id]) return 3;
  return e.t >= 3 ? 2 : e.t === 2 ? 1 : 0;
}
/* ROLIG START: de første ENGEASE dagene med løpet (S.eng.dn = dager med minst ett kast) løfter komboen farten halvparten så mye, og ringen lukker seg ENGEASET saktere. */
const ENGEASE = 3, ENGEASET = 1.2;
const engEase = () => ((S.eng && S.eng.dn) || 0) <= ENGEASE;
const engSpeed = k => 1 + ENGK[0] * (engEase() ? 0.5 : 1) * Math.min(k == null ? engDay().k : k, ENGK[1]);
const engBand = k => k >= ENGSTEP[1] ? 2 : k >= ENGSTEP[0] ? 1 : 0;
const engXp = (t, k, zone) => Math.round(FXPC * FXPT[Math.min(4, t || 0)] * (1 + Math.min(k, 30) / 30) * (zone === 2 ? FXPPF : 1));
/* Bonustua: minst rare. Mangler du en art som kan komme (i regionene du har åpnet, på nivået ditt), er det en av dem. */
function engBonus() {
  const P = refLv(), miss = []; let tot = 0;
  for (const r of S.regions) for (let id = REG[r].a; id <= REG[r].b; id++) { if (isLeg(id) || S.caught[id] || tierOf(id) < 2 || reqLv(id) > P) continue; const w = wOf(id); miss.push([id, w]); tot += w; }
  let e;
  if (miss.length) { let x = Math.random() * tot, id = miss[miss.length - 1][0]; for (const [i, w] of miss) { x -= w; if (x <= 0) { id = i; break; } } e = genEnc({ ids: [id], gr: 1 }); }
  else e = genEnc({ min: 2, luck: 1.5, gr: 1 });
  e.bn = 'b'; return e;
}
/* Gulltua: minst rare og født med minst fire stjerner (som premieballene i cupen). En shiny har fulle IV-er uansett. */
function engGold() {
  const e = genEnc({ min: 2, luck: 2, gr: 1 });
  if (!e.sh) { e.iv = starterIv().map(v => Math.min(31, v + 2)); e.nat = rnd(25); }
  e.bn = 'g'; return e;
}
/* Shiny-trinnet: hvert vanlig møte som venter, får ett ekstra trekk, så sjansen i alt blir ENGSH ganger den vanlige (aldri over SHINYCAP).
   Kalles når trinnet nås, og når enga åpnes senere samme dag (nye møter fra økter og kamper). Gir hvor mange som ble shiny. */
function engShRoll() {
  const G = engDay(); if (!G.sh) return 0;
  const g2 = typeof sh2On === 'function' && sh2On(), cap = g2 ? SH2G.cap : SHINYCAP, p = Math.min(cap, (g2 ? grassOdds() : shinyOdds()) * (typeof evShiny === 'function' ? evShiny() : 1)), q = p < 1 ? Math.max(0, (Math.min(cap, p * ENGSH) - p) / (1 - p)) : 0;   /* sh2: gresset */
  let n = 0;
  for (const e of S.pend) if (!e.es && plainEnc(e)) { e.es = 1; if (Math.random() < q) { e.sh = 1; n++; } }
  return n;
}
/* Trinnene komboen har nådd nå og ikke før i dag: bit 1 = bonustua, 2 = shiny-trinnet, 4 = gulltua. De to tuene legges først i gresset. */
function engStep() {
  const G = engDay(); let r = 0;
  if (G.k >= ENGSTEP[0] && !(G.m & 1)) { G.m |= 1; r |= 1; S.pend.unshift(engBonus()); }
  if (G.k >= ENGSTEP[1] && !(G.m & 2)) { G.m |= 2; r |= 2; G.sh = 1; engShRoll(); }
  if (G.k >= ENGSTEP[2] && !(G.m & 4)) { G.m |= 4; r |= 4; S.pend.unshift(engGold()); }
  return r;
}
/* Ett kast i løpet. zone som i throwBall (0 = bom, 1 = grønn, 2 = gull). full = kastet i hele scenen: da gjelder terningen og forsøkene som før.
   Svaret er som fra throwBall, og i tillegg kind, k0 og k (komboen før og etter), xp (til potten) og step (trinnene som ble nådd, se engStep). */
function engThrow(e, ball, zone, full) {
  if (!e || !(S.items[ball] > 0)) return null;
  if (!engOn()) return throwBall(e, ball, zone);
  const G = engDay(); if (!G.p) { G.p = 1; G.dn = (G.dn || 0) + 1; }
  const kind = engKind(e), k0 = G.k, bd = engBand(k0), hit = zone > 0, k1 = hit ? k0 + 1 : Math.floor(k0 / 2), ch = e.ch != null;
  let r;
  if (full || kind >= 2) {
    if (e.tr <= 0) return null;
    /* throwBall teller S.cst opp ved fangst: da lander den på komboen, og myntene for rekka følger komboen. */
    S.cst = Math.max(0, k1 - 1);
    r = throwBall(e, ball, zone); if (!r) { S.cst = k0; return null; }
  } else {
    S.items[ball]--; S.seen[e.id] = 1;
    if (zone === 2) achInit().pf++;
    const ok = hit || ball === 'master';
    r = { ok, p: ok ? 1 : 0, mon: null, isNew: false, fled: false, crit: false, bonus: { c: 0, why: [] }, chain: null, chb: 0 };
    if (ok) {
      r.isNew = !S.caught[e.id]; r.mon = encMon(e); dropPend(e); r.chain = chainCaught(e, r.mon);
      const add = (n, s) => { if (n > 0) { r.bonus.c += n; r.bonus.why.push(`${s} +${n}`); } };
      if (r.isNew) add(NEWCOIN[e.t] || 0, 'New species');
      if (zone === 2) add(PERFCOIN, 'Perfect throw');
      if (k1 >= 3) add(Math.min(STREAKMAX, STREAKC * k1), `${k1} in a row`);
      S.coins += r.bonus.c;
    }
  }
  /* En bom på kjedetua bryter kjeden, og møtet blir et vanlig møte med arten. (Stakk den av, har throwBall alt brutt den.) */
  if (!hit && ch && S.pend.includes(e)) { if (S.chain) { r.chb = S.chain.n; S.chain = null; } delete e.ch; }
  G.st.t[bd]++; if (hit) G.st.h[bd]++;
  G.k = k1; S.cst = k1; if (k1 > G.kb) G.kb = k1; if (k1 > (G.b || 0)) G.b = k1;
  r.kind = kind; r.k0 = k0; r.k = k1; r.xp = 0;
  if (r.ok) { G.n++; r.xp = engXp(e.t, k1, zone); G.x = (G.x || 0) + r.xp; fxpAdd(r.xp); }
  r.step = engStep();
  save();
  return r;
}
/* RINGEN PÅ TUA (grepet i enga: hold og slipp). engRing(e, ball, k) gir ringen for ett kast: T = sekundene fra du trykker til ringen står midt i båndet,
   g og au = bredden på det grønne og det gylne båndet som del av veien inn (1 = hele veien), og lynnet (jit: ringen skifter fart, drift: båndet flytter seg).
   Vinduet i tid er som på måleren i hele scenen ved kombo 0 (zones: g % av måleren i farten ENGV·sp; måleren har 115 på det raskeste og er saktere mot
   kantene), og krymper med engSpeed(k). Ringen selv
   går bare roten så mye fortere, så den aldri blir for rask til å følge: resten av vanskeligheten synes som et smalere bånd.
   engRingU(R, s) = hvor ringen er s sekunder etter trykket (0 = ytterst, 1 = midt i båndet; etter ENGP runder den på nytt utenfra), engRingC = hvor båndet
   er da, og engRingZone = sonen kastet får (0 bom, 1 grønn, 2 gull). */
const ENGV = 95, ENGT = 0.62, ENGP = 1.5;
function engRing(e, ball, k) {
  const z = zones(e, ball), f = engSpeed(k), T = ENGT * Math.sqrt(0.9 / z.sp) / Math.sqrt(f) * (engEase() ? ENGEASET : 1), w = 1 / (ENGV * z.sp * f * T);
  return { T, g: z.g * w, au: z.au * w, jit: z.jit ? 1 : 0, drift: z.drift ? 1 : 0, P: ENGP * T };
}
const engRingU = (R, s) => { const x = (s % R.P) / R.T; return R.jit ? x + 0.07 * Math.sin(x * 9.4) : x; };
const engRingC = (R, s) => R.drift ? 1 + 0.1 * Math.sin(((s % R.P) / R.T) * 4.2) : 1;
function engRingZone(R, s) { const d = Math.abs(engRingU(R, s) - engRingC(R, s)); return d <= R.au / 2 ? 2 : d <= R.g / 2 ? 1 : 0; }
/* Det forsiden og kveldsbyen (område 5) trenger om enga uten å åpne den: hvor mange som venter, hvor mange av dem som er store (hele scenen),
   shiny og nye arter, og komboen i dag. */
function engPeek() {
  const G = engDay(); let hot = 0, sh = 0, nw = 0;
  for (const e of S.pend) { if (e.sh) sh++; if (!S.caught[e.id]) nw++; if (engKind(e) === 3) hot++; }
  return { n: S.pend.length, hot, sh, nw, k: G.k, kb: G.kb, got: G.n, m: G.m, on: engOn() };
}
/* Trinnene som er nådd på én enhet i dag, gjelder også når en annen lagring tar over (ellers kunne bonustua og gulltua komme to ganger). */
carryReg(p => { const a = p && p.eng, G = engDay(); if (a && a.d === G.d) { G.m |= a.m | 0; if (a.sh) G.sh = 1; } });
/* POTTEN (S.fxp, fylt av fxpAdd): helles i hvem som helst i boksen, som Rare Candy (useCandyN): ikke under et løp (locked), aldri forbi nivå 100 eller
   nivåtaket fra divisjonen (capOf, område 2). fxpNeed = XP til neste nivå (all: helt til taket). fxpPour heller så mye potten har av det, og gir
   { x: XP som ble helt, l0, l1 } eller null. Rekker ikke potten et helt nivå, står resten i Pokémonen som vanlig XP. */
const fxpTop = () => typeof lvCap === 'function' ? Math.min(100, lvCap()) : 100;
function fxpNeed(m, all) { if (!m || capOf(m)) return 0; return Math.max(0, XPT[all ? fxpTop() : Math.min(fxpTop(), m.lv + 1)] - m.xp); }
function fxpPour(m, all) {
  if (!m || locked() || capOf(m)) return null;
  const x = Math.min(fxp(), fxpNeed(m, all)); if (!(x > 0)) return null;
  const l0 = m.lv; S.fxp = fxp() - x; xpAdd(m, x);
  if (m.lv > l0) learnUp(m, l0); dupUnmark(m); save();
  return { x, l0, l1: m.lv };
}
/* Golden Razz Berry: ett kast til, og litt bedre sjanse resten av møtet. Én per møte. */
function feedBerry(e) { if (!e || e.fed || !(S.items.gberry > 0) || e.tr <= 0) return false; S.items.gberry--; e.fed = 1; e.tr++; save(); return true; }
function dropPend(e) { const i = S.pend.indexOf(e); if (i >= 0) S.pend.splice(i, 1); }
/* Køen av encounters har et tak. De eldste vanlige ryker først; kjøpte (pakker) og legendariske blir aldri kastet. */
/* Brukes ikke fra v118: gresset har ingen grense (Jazz 16.11). Står igjen for eldre tester. */
function trimPend(max) { for (let i = 0; S.pend.length > max && i < S.pend.length;) { const e = S.pend[i]; if (e.pk || e.t >= 4) i++; else S.pend.splice(i, 1); } }

/* ---------- Fokusøkt ---------- */
const elapsedMs = t => (t.pausedAt || Date.now()) - t.start - (t.paused || 0);
function startTimer(fag, min) { if (!(S.lastEnd && Date.now() - S.lastEnd < RUNGAP)) S.run = 0; S.lad.day = ''; S.timer = { fag, min, start: Date.now(), paused: 0, pausedAt: 0, seen: 0 }; S.last = { fag, min }; save(true); }
/* ---------- Ærlighetssjekk ----------
   Appen kan ikke se om du faktisk studerer. Når en økt starter under forhold som ser rare ut, spør den før klokka går:
   late = midt på natta (HONLATE), long = mer logget i dag enn en lang dag (HONLONG utover dagsmålet), run = HONRUN minutter på rad uten pause (RUNGAP).
   Hver grunn spørres det om én gang per dag. Svaret lagres bare som et antall (S.hon.n). */
const HONLATE = [0.5, 5.5], HONLONG = 120, HONRUN = 240, RUNGAP = 5 * 60000;
function honestWhy() {
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60, k = dayKey(), a = S.hon && S.hon.d === k ? S.hon.a : {};
  const real = Object.values((S.log[k] || {}).f || {}).reduce((x, y) => x + y, 0);
  if (h >= HONLATE[0] && h < HONLATE[1] && !a.late) return 'late';
  if (real >= Math.max(480, S.cap + HONLONG) && !a.long) return 'long';
  if (S.lastEnd && Date.now() - S.lastEnd < RUNGAP && (S.run || 0) >= HONRUN && !a.run) return 'run';
  return '';
}
function honestOk(why) { const k = dayKey(); if (!S.hon || S.hon.d !== k) S.hon = { d: k, a: {}, n: (S.hon && S.hon.n) || 0 }; S.hon.a[why] = 1; S.hon.n++; save(true); }
function togglePause() { const t = S.timer; if (!t) return; if (t.pausedAt) { t.paused += Date.now() - t.pausedAt; t.pausedAt = 0; } else t.pausedAt = Date.now(); save(true); }
function finishTimer() {
  const t = S.timer; if (!t) return null;
  const ms = elapsedMs(t), full = ms >= t.min * 60000 - 800, min = full ? t.min : Math.floor(ms / 60000);
  S.timer = null;
  if (min < 1) { save(true); return { min: 0 }; }
  return grant(t.fag, min, full, t.min, { t: t.start });
}
/* Belønningen for en økt. De første øktminuttene hver dag gir uthvilt-bonus, og etter dagstaket (S.cap) er laget slitent: halv XP og ingen møter.
   real = minuttene som faktisk ble brukt. min = det de er verdt (w = 1 for fag, OTHERW for andre aktiviteter): all belønning og dagsmålet regnes
   av det. Dagsloggen fører det vektede tallet i m, de virkelige minuttene per kategori i f, og virkelige minutter på andre aktiviteter i x. */
function grant(fag, real, full, plan, re) {
  /* re = { t: da økta startet }. Gis en økt på nytt etter at to lagringer har møttes (jrMerge: re.again), hører den til dagen den ble gjort (re.d). */
  const k = re && re.again && re.d ? re.d : dayKey(), day = S.log[k] || (S.log[k] = { m: 0, s: 0, f: {} });
  /* Andre ting enn fagene (rateOf < 1) teller halvt bare for kampbonusen og dagsmålet (min, day.m). Møter og mynter følger de ekte minuttene
     (okReal = de ekte minuttene som er innenfor dagsmålet), XP er OTHERXP av det fagene gir, og partneren får ikke EV av dem. */
  const w = rateOf(fag), min = w === 1 ? real : Math.round(real * w), planned = plan;
  const rested = day.s === 0, okMin = Math.max(0, Math.min(min, S.cap - day.m)), tired = okMin < min, mult = rested ? 1.5 : 1;
  const okReal = w === 1 ? okMin : Math.min(real, Math.round(okMin / w)), xw = w === 1 ? 1 : OTHERXP;
  const R = { fag, min: real, eff: min, w, full, rested, tired, ups: [], gifts: [], hatch: [], tl0: tlv(), enc: 0 };
  R.xp = Math.round((okReal * 10 + (real - okReal) * 5) * mult * xw * exf() * ngMult());   /* uka2: semesterstjernene */
  R.coins = Math.round(((okReal * 3 + (real - okReal) * 1.5) * mult + (full ? 30 : 0)) * ngMult() * pgCm());
  /* Fordel fra toppbosser: flere mynter i de neste øktene. */
  /* pg2 (10.6, forslag 13): velkommen tilbake. Første økt etter to eller flere dager uten studier gir en Master Pack, én gang per gang. */
  if (typeof pgOn === 'function' && pgOn() && rested && !(re && re.again) && S.pgwb !== k && Object.keys(S.log).some(x => x < k && S.log[x].m > 0)) { const gone = [1, 2].every(i => !((S.log[dayKey(addDays(new Date(k + 'T12:00'), -i))] || {}).m > 0)); if (gone) { S.pgwb = k; S.fpk = S.fpk || {}; S.fpk.master = (S.fpk.master || 0) + 1; R.gifts.push('Welcome back! A Master Pack is waiting for you.'); R.wb = 1; } }
  pgCrestCheck(R);   /* pg4 */
  pgShinyCheck(R);   /* pg5 */
  if (S.boost && S.boost.n > 0) { R.coins = Math.round(R.coins * S.boost.m); S.boost.n--; R.gifts.push(`Boss perk: ${S.boost.m}× coins${S.boost.n ? ` · ${S.boost.n} more session${S.boost.n > 1 ? 's' : ''}` : ''}`); if (!S.boost.n) S.boost = null; }
  S.xp += R.xp; S.coins += R.coins;
  /* Kampbonusen før og etter økta, til oppsummeringen. */
  const mulOf = m => typeof goalMin === 'function' ? Math.round((0.5 + Math.min(1, m / goalMin()) * (goalTop() - 0.5)) * 10) / 10 : null;
  const b0 = day.b || 0;
  /* Arbeidsdager: en økt som startet etter dagens arbeid, teller ×(1 + AFTERB) for kampbonusen den dagen (day.b). */
  if (S.work && !(re && re.again) && re && re.t) { const we = workDoneAt(k), st = new Date(re.t); if (we != null && dayKey(st) === k && st.getHours() * 60 + st.getMinutes() >= we) { day.b = b0 + Math.round(min * AFTERB); R.wb = day.b - b0; } }
  R.sm0 = mulOf(day.m + b0); R.sm1 = mulOf(day.m + min + (day.b || 0));
  day.m += min; day.s++; day.f[fag] = (day.f[fag] || 0) + real; if (w < 1) day.x = (day.x || 0) + real;
  S.fm[fag] = (S.fm[fag] || 0) + real;
  stamp();
  if (re && re.again) S.lastEnd = Math.max(S.lastEnd || 0, re.e || 0); else { S.run = (S.run || 0) + real; S.lastEnd = Date.now(); }
  jrAdd({ t: re && re.t ? re.t : S.lastEnd - real * 60000, e: re && re.again ? re.e : S.lastEnd, f: fag, r: real, p: plan || real, u: full ? 1 : 0, d: k });
  /* Achievements: lengste rekke dager, og dager med dagsmålet nådd (hver dag teller én gang, også om målet endres underveis). */
  { const A = achInit(), g0 = typeof goalMin === 'function' ? goalMin() : S.cap; A.bs = Math.max(A.bs || 0, streak()); if (A.gd !== k && day.m >= g0) { A.goal = (A.goal || 0) + 1; A.gd = k; } }
  S.party.forEach((u, i) => {
    const m = monBy(u); if (!m) return;
    const l0 = m.lv; xpAdd(m, Math.round(real * 10 * xw * exf() * (i ? 0.3 : 1) * ngMult()));
    if (!i && w === 1) addEv(m, Math.floor(real / 2));
    if (m.lv > l0) R.ups.push(Object.assign({ u, l0, l1: m.lv, evo: evoOpts(m).some(x => x.ok) }, learnUp(m, l0)));
  });
  for (const q of QUESTS) if (day.m - min < q.m && day.m >= q.m) { q.give(); R.gifts.push(`Daily goal, ${q.n}: ${q.r}`); }
  /* Reisen: dagen teller som en studiedag når den når OPENMIN minutter (én gang per dag). */
  if (jOn() && day.m - min < OPENMIN && day.m >= OPENMIN && S.jt !== k) { S.jt = k; S.jd = (S.jd || 0) + 1; featCheck(); R.jday = S.jd; }
  /* Raid: sjeldent, og aldri til fast tid (raidRoll i league.js). Dagens første OPENMIN minutter teller som en studiedag og gir én trekning,
     og dagsmålet nådd gir én til. */
  if (typeof raidRoll === 'function' && S.party.length) {
    const g = goalMin();
    /* Det sies ingenting her: raidet er skjult til dagens kamper er spilt, simulert eller hoppet over (raidUnhide), og kommer da som en overraskelse. */
    if (day.m - min < OPENMIN && day.m >= OPENMIN) { S.rwait = (S.rwait || 0) + 1; if (raidRoll()) R.raid = 1; }
    if (!R.raid && day.m - min < g && day.m >= g && raidRoll()) R.raid = 1;
  }
  R.tl1 = tlv();
  for (const n of unlockRegions()) R.gifts.push(`New area: ${n} is open. Its Pokémon now show up in your encounters.`);
  S.nreg = [];
  for (let l = R.tl0 + 1; l <= R.tl1; l++) {
    S.items.poke += 5; let g = '5 Poké Balls';
    if (l === 3) { S.items.great += 3; g += ' and 3 Great Balls (now in the shop)'; }
    if (l === 7) { S.items.ultra += 2; g += ' and 2 Ultra Balls (now in the shop)'; }
    R.gifts.push(`Trainer level ${l}: ${g}`);
  }
  if (S.eggs.length) {
    const e = S.eggs[0]; e.got += real;
    if (e.got >= e.need) { S.eggs.shift(); const en = genEnc(e.ty != null ? { egg: 1, ety: e.ty, emin: 2 } : { egg: 1 }); if (e.ty != null && typeof GDEGGSH !== 'undefined' && Math.random() < GDEGGSH) en.sh = 1; /* gd1: typeegget */ const isNew = !S.caught[en.id]; const m = addMon(en.id, 1, en.sh, 1, en.g), em = typeof eggGive === 'function' ? eggGive(m) : -1; R.hatch.push({ u: m.u, isNew, em }); }
  }
  const encs = [];
  let n = Math.floor(okReal / 20) + (full && planned >= 25 && okReal >= planned ? 1 : 0), luck = Math.min(1.5, planned / 60);
  if (S.incOn && okMin > 0) { n++; luck += 0.5; S.incOn = 0; }
  /* Lure: ett møte til i LUREN økter. Super Lure: sjeldnere funn i LUREN økter. */
  let cap = 6;
  if (S.lure > 0 && okMin > 0) { n++; cap++; S.lure--; R.gifts.push(`Lure: one more encounter${S.lure ? ` · ${S.lure} more session${S.lure > 1 ? 's' : ''}` : ' · it is now used up'}`); }
  if (S.slure > 0 && okMin > 0) { luck += 1; S.slure--; R.gifts.push(`Super Lure: rarer Pokémon this session${S.slure ? ` · ${S.slure} more session${S.slure > 1 ? 's' : ''}` : ' · it is now used up'}`); }
  n = Math.min(n, cap);
  /* Hvert vanlig møte kan en sjelden gang være legendarisk: LEGSES i en kort økt, opp mot det dobbelte i en lang, litt mer med dager på rad.
     En hel økt på 45 minutter eller mer har i tillegg en liten sjanse (LEGSTIR) for at noe legendarisk rører seg. Begge er en tredel av det de var:
     de store kommer i raid, og et legendarisk møte i gresset skal være en sjelden overraskelse. */
  const legP = LEGSES * (1 + luck * 0.5) + Math.min(streak(), 10) * 0.0001;
  for (let i = 0; i < n; i++) encs.push(Math.random() < legP ? legEnc(undefined, { gr: 1 }) : genEnc({ fag, luck, gr: 1 }));   /* sh2: gresset */
  if (full && planned >= 45 && okReal >= planned && Math.random() < Math.min(LEGSTIR[1], LEGSTIR[0] + 0.0015 * streak())) { encs.push(legEnc(undefined, { gr: 1 })); R.gifts.push('Something legendary is stirring in the grass.'); }
  { const bk = berryFind(okReal); if (bk) R.gifts.push(`Your team found ${/^[AEIOU]/.test(HELD[bk].n) ? 'an' : 'a'} ${HELD[bk].n}. A Pokémon can hold it in battle.`); }
  /* Eksamensperioden: merket teller ned mot eksamen. Tida i faget teller fram til og med eksamensdagen (se EXN). */
  const fg = S.fag[fag];
  if (fg && examOn() && fg.xs && fg.d && k <= fg.d) {
    fg.xf = (fg.xf || 0) + real; fg.xm = fg.xm || 0;
    const reach = Math.floor(exFrac(fg) * 4);
    while (fg.xm < reach && !exGate(fg)) {
      fg.xm++;
      if (fg.xm < 3) { encs.push(genEnc({ fag, min: 2, luck: 2, gr: 1 })); R.gifts.push(`${F(fag).n}: ${fg.xm * 25}% of the way to the exam. A rare encounter is waiting.`); }
      else if (fg.xm < 4) { encs.push(genEnc({ fag, min: 3, luck: 1.5, gr: 1 })); R.gifts.push(`${F(fag).n}: 75% of the way to the exam. An epic encounter is waiting.`); }
      else { encs.push(legEnc(undefined, { gr: 1 })); R.gifts.push(`Exam day: the ${F(fag).n} badge is yours. A legendary encounter is waiting.`); }
    }
  }
  if (jOn() && has('shiny') && !(S.jx || {}).sh) { (S.jx = S.jx || {}).sh = 1; encs.push(jShiny()); R.jsh = 1; }
  R.enc = encs.length;
  if (S.charm > 0 && n > 0) { S.charm--; R.gifts.push(`Shiny Charm: ${CHARM.m}× shiny odds this session${S.charm ? ` · ${S.charm} more session${S.charm > 1 ? 's' : ''}` : ' · it has now faded'}`); }
  S.pend.push(...encs);
  /* Jazz 16.11: ingen grense i gresset. Møtene venter til du har tid, også til etter studiedagen, og ingen går tapt (før: de 15 nyeste). */
  save();
  return R;
}

/* ---------- Achievements og rang ----------
   Hvert mål har flere trinn (t), og hvert trinn gir en belønning som hentes med ett trykk (r: mynter, c = Rare Candy, u = Ultra Balls, m = Mega Stone).
   S.ach[k] = antall trinn som er hentet. Hvor langt du er kommet, leses av spillet slik det står (v), pluss noen tellere i S.st som ikke finnes
   andre steder (ev utviklinger, pf perfekte kast, ch mestere slått, rw raid vunnet, bs lengste rekke dager, goal dager med dagsmålet nådd).
   Hvert trinn du henter, er en medalje. Rangen (RANKS) følger antall medaljer og vises som ramme og stempel rundt profilbildet:
   du rykker altså opp i det du henter en belønning, ikke midt i en kamp. */
const ACOIN = [100, 250, 600, 1500, 4000], ATY = [80, 200, 500];
const tyCount = t => Object.keys(S.caught).filter(id => { const d = D(+id); return d && (d[1] === t || d[2] === t); }).length;
function achInit() {
  if (S.st) return S.st;
  const legs = Object.keys(S.caught).filter(id => isLeg(+id)).length;
  const g0 = Math.max(60, S.cap || 360), hit = Object.keys(S.log).filter(d => S.log[d].m >= g0);
  S.st = { ev: 0, pf: 0, ch: 0, rw: legs, bs: streak(), goal: hit.length, gd: hit.includes(dayKey()) ? dayKey() : '' };
  return S.st;
}
const ACH = [
  { g: 'Study', k: 'hours', n: 'Study hours', u: 'hours of focus', v: () => Math.floor(totalMin() / 60), t: [5, 25, 75, 150, 300] },
  { g: 'Study', k: 'streak', n: 'Day streak', f: (v, n, s) => s.done >= s.max ? `Best streak: ${v} days in a row` : `Best streak: ${v} of ${n} days in a row`, v: () => Math.max(achInit().bs || 0, streak()), t: [3, 7, 14, 30, 60] },
  { g: 'Study', k: 'goal', n: 'Daily goal', u: 'days with your daily goal reached', v: () => achInit().goal || 0, t: [1, 5, 15, 40, 100] },
  { g: 'Trainer', k: 'tlv', n: 'Trainer level', f: (v, n, s) => s.done >= s.max ? `Trainer level ${v}` : `Trainer level ${v} · next medal at ${n}`, v: () => tlv(), t: [5, 10, 15, 20, 30] },
  { g: 'Trainer', k: 'top', n: 'Strong team', f: (v, n, s) => s.done >= s.max ? `Your strongest Pokémon is Lv ${v}` : `Your strongest Pokémon is Lv ${v} · next medal at Lv ${n}`, v: () => S.mons.reduce((a, m) => Math.max(a, m.lv), 0), t: [20, 35, 50, 75, 100] },
  { g: 'Trainer', k: 'train', n: 'Fully trained', u: 'Pokémon with all 510 EVs', v: () => S.mons.filter(m => evSum(m) >= EVTOT).length, t: [1, 3, 6], r: [{ c: 600, k: 2 }, { c: 1500, k: 3 }, { c: 4000, k: 5 }] },
  { g: 'Collection', k: 'dex', n: 'Species caught', u: 'different species caught', v: () => Object.keys(S.caught).length, t: [10, 30, 75, 150, 300] },
  { g: 'Collection', k: 'shiny', n: 'Shiny hunter', u: 'shiny Pokémon owned', v: () => S.mons.filter(m => m.sh === 1).length, t: [1, 3, 10, 25], r: [{ c: 250 }, { c: 600, k: 2 }, { c: 1500, k: 3 }, { c: 4000, k: 5 }] },
  { g: 'Collection', k: 'leg', n: 'Legendary collector', u: 'legendary species caught', v: () => Object.keys(S.caught).filter(id => isLeg(+id)).length, t: [1, 3, 8, 15], r: [{ c: 600, k: 2 }, { c: 1500, k: 3 }, { c: 4000, k: 5 }, { c: 8000, m: 1 }] },
  { g: 'Collection', k: 'evo', n: 'Evolver', u: 'evolutions', v: () => achInit().ev || 0, t: [3, 10, 30] },
  { g: 'Collection', k: 'perfect', n: 'Perfect throws', u: 'perfect throws', v: () => achInit().pf || 0, t: [10, 50, 200] },
  { g: 'Collection', k: 'pack', n: 'Pack opener', u: 'encounter packs opened', v: () => S.packs || 0, t: [3, 15, 50] },
  { g: 'League', k: 'lwin', n: 'League wins', u: 'League battles won', v: () => S.lad.best || 0, t: [5, 25, 75, 200, 500] },
  { g: 'League', k: 'lap', n: 'Laps cleared', u: 'laps of the League cleared', v: () => S.lad.lap || 0, t: [1, 3, 6, 12], r: [{ c: 600, k: 2 }, { c: 1500, k: 3 }, { c: 3000, k: 4 }, { c: 6000, m: 1 }] },
  { g: 'League', k: 'champ', n: 'Champion slayer', u: 'Champions beaten', v: () => achInit().ch || 0, t: [1, 3, 10], r: [{ c: 600, k: 2 }, { c: 1500, k: 3 }, { c: 4000, m: 1 }] },
  { g: 'League', k: 'cynthia', n: 'The Sinnoh Champion', u: 'Beat Cynthia in the last battle of a League lap', v: () => (S.spw || {}).Cynthia || 0, t: [1], r: [{ c: 3000, k: 5 }] },
  { g: 'League', k: 'ghetsis', n: 'No mercy', u: 'Beat Ghetsis, Champions Edition, in the last battle of a League lap', v: () => (S.spw || {}).Ghetsis || 0, t: [1], r: [{ c: 3000, k: 5 }] },
  { g: 'Nightfall and cups', k: 'fstreak', n: 'Nightfall streak', f: (v, n, s) => s.done >= s.max ? `Best run: ${v} wins in a row` : `Best run: ${v} of ${n} wins in a row`, v: () => Math.max(S.fac.best || 0, (S.fac.run || {}).streak || 0), t: [5, 10, 16] },
  { g: 'Nightfall and cups', k: 'fsym', n: 'Night Sigils', f: (v, n, s) => v >= 4 ? 'Sun Sigil: the night is yours' : v ? `${FACSYM[v]} Sigil · next: the Warden of ${FACACT[v + 1]}` : 'Beat the Warden of Dusk for the Wolf Sigil', v: () => S.fac.sym || 0, t: [1, 2, 3, 4], r: [{ c: 600, k: 2 }, { c: 1500, k: 3 }, { c: 3000, k: 3, m: 1 }, { c: 8000, k: 5, m: 1 }] },
  { g: 'Nightfall and cups', k: 'cup', n: 'Trophies', u: 'cups won in the World Tournament', v: () => (S.pwt || {}).won || 0, t: [1, 5, 15, 40] },
  { g: 'Raids', k: 'raid', n: 'Raid victories', u: 'legendary raids won', v: () => achInit().rw || 0, t: [1, 3, 8, 15], r: [{ c: 600, k: 2 }, { c: 1500, k: 3 }, { c: 4000, k: 5 }, { c: 8000, m: 1 }] },
  { g: 'Raids', k: 'dark', n: 'The shadow', u: 'Catch Shadow Mewtwo', v: () => S.mons.some(m => m.id === 150 && m.sh === 2) ? 1 : 0, t: [1], r: [{ c: 5000, m: 1 }] },
  { g: 'Raids', k: 'ring', n: 'The Mega Ring', u: 'Earn the Mega Ring', v: () => S.ring ? 1 : 0, t: [1], r: [{ c: 1000, k: 2 }] }
].concat(TYN.map((n, t) => ({ g: 'Types', k: 'ty' + t, n: `${n} collector`, ty: t, u: `${n}-type species caught`, v: () => tyCount(t), t: [5, 12, 25], r: ATY.map(c => ({ c })) })));
const achBy = k => ACH.find(a => a.k === k);
const achRew = (a, i) => (a.r && a.r[i]) || { c: ACOIN[Math.min(ACOIN.length - 1, i + (a.t.length < 5 ? 1 : 0))] };
/* done = trinn klart, got = trinn hentet, val = hvor langt du er, next = neste mål (eller det siste når alt er klart).
   Et trinn som er hentet, står: selger du en shiny etterpå, mister du ikke medaljen. */
function achState(a) { const val = a.v(), got = Math.min(a.t.length, (S.ach || {})[a.k] || 0), done = Math.max(got, a.t.filter(x => val >= x).length); return { val, done, got, max: a.t.length, next: a.t[Math.min(a.t.length - 1, done)], open: done - got }; }
const achOpen = () => ACH.reduce((n, a) => n + achState(a).open, 0);
const achPoints = () => ACH.reduce((n, a) => n + achState(a).got, 0);
const achTotal = () => ACH.reduce((n, a) => n + a.t.length, 0);
/* Henter belønningen for neste trinn som er klart. Gir det som ble gitt, eller null. */
function achClaim(k, quiet) {
  const a = achBy(k); if (!a) return null; const st = achState(a); if (st.open <= 0) return null;
  const r = achRew(a, st.got); S.coins += r.c || 0;
  if (r.k) S.items.candy = (S.items.candy || 0) + r.k; if (r.u) S.items.ultra = (S.items.ultra || 0) + r.u; if (r.m) S.items.mstone = (S.items.mstone || 0) + r.m;
  (S.ach || (S.ach = {}))[k] = st.got + 1; if (!quiet) save();
  return r;
}
/* Henter alt som venter. Gir antall og summen. */
function achClaimAll() {
  const o = { n: 0, c: 0, k: 0, u: 0, m: 0 };
  for (const a of ACH) { let r; while ((r = achClaim(a.k, 1))) { o.n++; o.c += r.c || 0; o.k += r.k || 0; o.u += r.u || 0; o.m += r.m || 0; } }
  if (o.n) save();
  return o;
}
const RANKS = [['Rookie', 0, '#a39b8f'], ['Novice', 10, '#a6c59c'], ['Skilled', 25, '#7fa8e6'], ['Expert', 50, '#b295e6'], ['Master', 80, '#e3c577'], ['Elite', 105, '#ffd9a0']];
function rankFor(p) { let i = 0; RANKS.forEach((r, j) => { if (p >= r[1]) i = j; }); return { i, n: RANKS[i][0], c: RANKS[i][2], p, at: RANKS[i][1], next: RANKS[i + 1] ? RANKS[i + 1][1] : 0, nn: RANKS[i + 1] ? RANKS[i + 1][0] : '' }; }
const rankOf = () => rankFor(achPoints());
/* Alt på én gang, til forsiden: hvor mange belønninger som venter (open), medaljer (p) og rang (R). */
function achSum() { let open = 0, p = 0; for (const a of ACH) { const s = achState(a); open += s.open; p += s.got; } return { open, p, R: rankFor(p) }; }

/* ---------- Lag, utvikling, salg, butikk ---------- */
function evoOpts(m) {
  return (EVO[m.id] || []).map(to => {
    const lv = D(to)[5];
    if (lv) return { to, ok: m.lv >= lv, why: `at level ${lv}`, s: `Lv ${lv}` };
    if (D(m.id)[6] & 4) return { to, ok: m.lv >= 10, why: 'at level 10', s: 'Lv 10' };
    return { to, ok: S.items.stone > 0 && m.lv >= 15, why: 'with an Evolution Stone at level 15', s: 'Stone · Lv 15', stone: 1 };
  });
}
function evolve(m, to) {
  const o = evoOpts(m).find(x => x.to === to);
  if (!o || !o.ok || locked()) return false;
  if (o.stone) S.items.stone--;
  achInit().ev++;
  dupHeal(to); dupUnmark(m); m.id = to; S.seen[to] = 1; S.caught[to] = 1;
  save(); return true;
}
/* Pokémon fra kjøpte pakker selges for 50 % (dup8, 1.12; før 30 %, Jazz: «kun får 13 coins»), ellers kunne en pakke kjøpes og selges med fortjeneste.
   Solgt helt gir en pakke rundt 11–53 % av prisen tilbake (Poké 51–53, Great 36–37, Ultra 26, Master 11–12 %; sim/t_pa.js). */
/* Svært gode medfødte IV («Outstanding» eller «Flawless», summen fra IVTOP av 186). Hyper Training teller ikke med: det er det den ble født med. */
const IVTOP = 151, ivTop = m => m.iv.reduce((a, b) => a + b, 0) >= IVTOP;
const PKSELL = 0.5;
/* Salgsverdien følger sjeldenheten, ikke nivået: før vokste den med nivået (og ville Pokémon følger laget ditt), så salg av duplikater ble den
   største inntektskilden sent i spillet. */
const sellValue0 = m => Math.max(SELLMIN, Math.round(SELL[tierOf(m.id)] * (m.sh ? 5 : 1) * (m.pk ? PKSELL : 1) * qualM(m)));
const sellValue = (m) => nx('sellValue', sellValue0, m);
let SOLDPASS = null;
function sell(m) {
  SOLDPASS = null;
  if (S.mons.length <= 1 || (S.party.includes(m.u) && locked())) return 0;
  const v = sellValue(m); unbond(m); dropHeld(m); if (typeof eggPass === 'function') SOLDPASS = eggPass(m); gstNote(m);   /* st2: Dex husker den */
  S.mons = S.mons.filter(x => x !== m); S.party = S.party.filter(u => u !== m.u);
  if (!S.party.length && S.mons.length) { S.party.push(S.mons[0].u); dupUnmark(S.mons[0]); }
  S.coins += v; return v;
}
/* DUPLIKATENE (steg 1.7, ønske 6; enklere fra dup1, 1.12). Før ble den største OG den med flest fødte stjerner av hver art, så et par (det vanligste)
   ble aldri solgt uten at hver enkelt ble trykket om, og en shiny kunne bare selges fra sitt eget kort. Nå blir ÉN av hver art: den beste (dupCmp:
   shiny først, så flest fødte stjerner, så den sterkeste, det lista viser: styrken følger mest nivået, så IV-ene, naturen og størrelsen; så den eldste).
   Stjernene før styrken fra dup7 (1.12, som før dup1: nivået kan trenes, det den er født med, kan ikke); dup1–dup6 tok den sterkeste først.
   Resten selges med knappen (to trykk, summen står på den),
   unntatt det som er sjeldent eller noe du har lagt arbeid i: det blir til du selv trykker på det.
     dupWhy  = hvorfor en aldri selges herfra: laget (alt som er i bruk: ligaen, Frontier, cupen, ekspedisjonen og raidene bruker laget) og favoritter.
               Den kan fortsatt selges fra sitt eget kort (står den på laget under et løp, stopper låsen det, lockStops i ui.js).
     dupKeep = hvorfor en blir når resten selges: valgt av deg (m.kp = 1), den beste av arten, det sjeldne den er født med (dupRare: shiny, legendarisk,
               Giant, fire–fem stjerner), trent, Mega-stein eller noe den holder (steinen og gjenstanden går tilbake i veska om den selges, unbond og dropHeld),
               og dagens Spotlight (dupSpot, dup6: tre fra boksen får lagets nivå og +20 % i dag).
               m.kp = 2 = du har valgt at den skal selges likevel, også en shiny. Den beste regnes blant dem som ikke er merket for salg, så av hver art
               blir alltid minst én; den siste selges bare fra sitt eget kort.
   Det som er igjen, er dupes(): det knappen «Sell» tar. Pakkene foreslår etter de samme reglene (packKeepers). */
const ivSum = m => (m.iv || []).reduce((a, b) => a + b, 0);
/* Styrken (pwOf, det lista viser), også for et kort fra en pakke, som ikke har EV ennå (og et møte uten IV, som testene lager). dupCmpOf(pw) lar dupGroups
   regne styrken én gang per Pokémon. */
const dupPw = m => pwOf(m.ev && m.iv ? m : Object.assign({}, m, { ev: m.ev || [0, 0, 0, 0, 0, 0], iv: m.iv || [0, 0, 0, 0, 0, 0] }));
const dupCmpOf = pw => (a, b) => (b.sh ? 1 : 0) - (a.sh ? 1 : 0) || starsFor(ivSum(b)) - starsFor(ivSum(a)) || pw(b) - pw(a) || ivSum(b) - ivSum(a) || szOf(b) - szOf(a) || (a.u || 1e12) - (b.u || 1e12);
const dupCmp = dupCmpOf(dupPw);
/* Det sjeldne en Pokémon (eller et kort) er født med: blir uten at du velger det, også i pakkene. sh = 2 er den mørke (Shadow Mewtwo). */
const dupRare = m => m.sh === 2 ? 'Shadow' : m.sh ? 'Shiny' : isLeg(m.id) ? 'Legendary' : szOf(m) === 3 ? 'Giant' : ivSum(m) >= IVTOP ? starsFor(ivSum(m)) + ' stars' : '';
const dupWhy0 = m => S.party.includes(m.u) ? 'Team' : m.fav ? 'Favourite' : '';
const dupWhy = (m) => nx('dupWhy', dupWhy0, m);
const dupSpot = m => { const e = typeof evNow === 'function' ? evNow() : null; return !!e && e.k === 'stars' && (e.stars || []).includes(m.u); };
const dupKeep = (m, g) => m.kp === 1 ? 'Your pick' : m === g.best ? 'Best' : m.kp === 2 ? '' : dupRare(m) || (evSum(m) || (m.ht && m.ht.some(Boolean)) ? 'Trained' : m.ms ? 'Mega Stone' : heldOf(m) ? 'Item' : dupSpot(m) ? 'Spotlight' : '');
function dupGroups() {
  const by = {}, P = new Map(), cmp = dupCmpOf(m => { let v = P.get(m); if (v == null) P.set(m, v = dupPw(m)); return v; });
  for (const m of S.mons) (by[m.id] = by[m.id] || []).push(m);
  return Object.keys(by).map(Number).filter(id => by[id].length > 1).map(id => {
    const l = by[id].slice().sort(cmp), c = l.filter(m => m.kp !== 2), g = { id, best: (c.length ? c : l)[0] };
    /* Lista: de som blir, øverst (den beste først), så de som selges. */
    const rank = m => dupWhy(m) || dupKeep(m, g) ? 0 : 1; g.list = l.sort((a, b) => rank(a) - rank(b) || cmp(a, b)); return g;
  }).sort((a, b) => tierOf(b.id) - tierOf(a.id) || a.id - b.id);
}
function dupes() { const out = []; for (const g of dupGroups()) for (const m of g.list) if (!dupWhy(m) && !dupKeep(m, g)) out.push(m); return out; }
/* SAMMENDRAGET ETTER EN PAKKEÅPNING (ønske 13; dup1: de samme reglene som duplikatene): hvilke kort det er verdt å beholde. Epic og legendariske blir,
   og det sjeldne et kort er født med (dupRare: shiny, Giant, fire–fem stjerner). Av hver art blir det beste kortet (dupCmp) hvis du ikke alt har en
   som er minst like god; har du ikke arten, blir det beste av kortene. Resten foreslås solgt (releaseEncs). Pokémonene kortene selv ble (e.u, v92),
   teller ikke som det du eier, og heller ikke det du har merket for salg. */
function packKeepers(cards) {
  const keep = new Set(), by = {}, mine = new Set(cards.map(e => e.u).filter(Boolean));
  for (const e of cards) { if (e.myst || e.t >= 3 || dupRare(e)) keep.add(e); else (by[e.id] = by[e.id] || []).push(e); }
  for (const id in by) {
    const own = S.mons.filter(m => m.id === +id && !mine.has(m.u) && m.kp !== 2), best = own.concat(by[id]).sort(dupCmp)[0];
    if (by[id].includes(best)) keep.add(best);
  }
  return keep;
}
/* Ett trykk i lista snur alltid det som står: det som blir, selges (m.kp = 2), og det som selges, blir («Your pick», m.kp = 1). Er det nye det samme som
   forslaget uten ditt valg, slettes valget, så grunnen står igjen (Best, Shiny …). Laget og favorittene kan ikke trykkes.
   Reserven bærer aldri merket (dup4): var m den siste av arten uten salgsmerke, selges den likevel, og den beste av de andre blir stående i stedet (merket
   tas av den). Før ble merket liggende på reserven og solgte den senere, også en shiny, når en ny og svakere av arten kom. Svaret er da 2, så lista kan si
   «One of each species always stays». */
function dupToggle(m) {
  const g = dupGroups().find(x => x.id === m.id); if (!g || dupWhy(m)) return false;
  const kept = !!dupKeep(m, g); delete m.kp;
  const g2 = dupGroups().find(x => x.id === m.id); if (!!dupKeep(m, g2) === kept) m.kp = kept ? 2 : 1;
  let r = true;
  if (m.kp === 2 && g2.list.every(x => x.kp === 2)) { delete g2.list.filter(x => x !== m).sort(dupCmp)[0].kp; r = 2; }
  save(); return r;
}
/* SALGSMERKET (m.kp = 2) varer bare så lenge det betyr det du valgte (dup4):
     dupUnmark = arbeid på en Pokémon fjerner det: trening, en gjenstand, Mega-stein, Rare Candy, en lærer, utvikling, en plass på laget, favoritt.
     dupHeal   = kommer det en ny av en art der alle har merket (reserven ble solgt fra kortet eller byttet bort), tas merket av den beste av dem først, så den
                 blir stående og den nye ikke tar plassen dens (addMon og evolve).
     sellDupes = salget med knappen i Duplicates: alt i dupes() selges, og etterpå tas merket av dem som ble igjen (laget, favorittene, reserven).
   Og når appen lastes, tas alle salgsmerker bort (adopt). */
function dupUnmark(m) { if (m && m.kp === 2) delete m.kp; }
function dupHeal(id) { const l = S.mons.filter(m => m.id === id); if (l.length && l.every(m => m.kp === 2)) delete l.sort(dupCmp)[0].kp; }
/* Svaret: n solgt for v mynter; bag = hvor mange som holdt noe (det er tilbake i veska), ps = hvor mange som ga et egg-angrep videre. */
function sellDupes() {
  const r = { n: 0, v: 0, bag: 0, ps: 0 };
  for (const m of dupes()) { const b = !!(heldOf(m) || (m.ms && !isLeg(m.id))), v = sell(m); if (!v) continue; r.n++; r.v += v; if (b) r.bag++; if (SOLDPASS) r.ps++; }
  for (const m of S.mons) dupUnmark(m);
  return r;
}
/* Låsen under et løp (steg 1b.7, runLock i league.js): sann fra første kamp i et løp til løpet er over. Alt som endrer laget eller gjør
   det sterkere, spør her først. */
const locked = () => typeof runLock === 'function' && !!runLock();
function setPartner(m) { if (locked()) return false; S.party = [m.u, ...S.party.filter(u => u !== m.u)].slice(0, 6); dupUnmark(m); save(); }
/* Bytt rett fra Team (ønske 1): inn på plassen til den som går ut (outU = 0: en ledig plass). Går partneren ut, blir den nye partner.
   Alt som endrer hvem som er på laget, går gjennom setPartner, swapParty og toggleParty: der skal låsen under et løp (steg 1b.7) stå. */
function swapParty(outU, inU) {
  if (locked() || !monBy(inU) || S.party.includes(inU)) return false;
  const i = S.party.indexOf(outU);
  if (i >= 0) S.party[i] = inU; else if (S.party.length < 6) S.party.push(inU); else return false;
  dupUnmark(monBy(inU)); save(); return true;
}
function toggleParty(m) {
  if (locked()) return false;
  if (S.party.includes(m.u)) { if (S.party.length > 1) S.party = S.party.filter(u => u !== m.u); }
  else if (S.party.length < 6) { S.party.push(m.u); dupUnmark(m); }
  save();
}
/* Rare Candy: n om gangen (ønske 23). Svaret er hvor mange som ble brukt. Angrepene den går forbi, læres eller venter som ellers. */
/* S3 (steg 7): én Rare Candy gir CANDYXP XP (tidlig flere nivåer, på nivå 90 en sjettedel av et), aldri forbi taket. Gir hvor mange som ble brukt. */
const CANDYXP = 2500;
function useCandyN(m, n) { let k = 0; const l0 = m.lv; while (!locked() && k < n && S.items.candy > 0 && !capOf(m)) { S.items.candy--; xpAdd(m, CANDYXP); k++; } if (k) { if (m.lv > l0) learnUp(m, l0); dupUnmark(m); save(); } return k; }
function useCandy(m) { return useCandyN(m, 1) > 0; }
/* tr2 (v2-trening, Jazz 14.15): NIVÅER FOR MYNTER rett på Pokémonen. TR2XPC = mynter per XP, det samme som Rare Candy i butikken (150 for 2 500 XP), så
   høyere nivåer koster mer per nivå og det blir ikke billigere å nå 100 enn før. Rare Candy i sekken brukes først (hele candy som ikke går forbi målet),
   resten betales med mynter. lvPlan(m, til) = { to, need, cd, coins } innenfor taket i ligaen; buyLv kjøper så høyt det er råd til. */
const TR2XPC = 150 / CANDYXP;
function lvPlan(m, to, cdv) {   /* cdv: Rare Candy å regne med (standard: det som er i sekken) */
  const cap = typeof lvCap === 'function' ? Math.min(100, lvCap()) : 100, t = Math.max(m.lv, Math.min(to, cap)), need = Math.max(0, XPT[t] - m.xp);
  const cd = Math.min(cdv != null ? cdv : S.items.candy || 0, Math.floor(need / CANDYXP)), rest = need - cd * CANDYXP;
  return { to: t, need, cd, coins: Math.ceil(rest * TR2XPC) };
}
function buyLv(m, to) {
  if (!m || locked()) return 0;
  let P = lvPlan(m, to);
  while (P.to > m.lv && P.coins > S.coins) P = lvPlan(m, P.to - 1);
  if (!(P.to > m.lv)) return 0;
  const l0 = m.lv;
  if (P.cd) { S.items.candy -= P.cd; xpAdd(m, P.cd * CANDYXP); }
  const rest = Math.max(0, XPT[P.to] - m.xp); if (rest) xpAdd(m, rest);
  S.coins -= P.coins;
  if (m.lv > l0) learnUp(m, l0); dupUnmark(m); save(); return m.lv - l0;
}
/* tr2: anbefalt EV (som trenerne i ligaen, divEv): 252 i angrepet arten bruker og 252 i fart, eller i HP for de trege, og 6 til overs. Shedinja har alltid
   1 HP, så de 6 går i forsvar. trRec = hva det koster: nye EV med dagens pris, minus det de som fjernes kostet (m.evc). */
/* tt1 (finpussen 15.12): HP får høyst 252 (før 258 for de trege: 6 + 252), og naturen teller: angrepsverdien velges med naturens ×1,1 / ×0,9, en natur som
   senker farten gir HP i stedet for fart, og en som øker den, gir fart. */
function recEv(m) {
  const b = m.mega ? MEGA[m.mega - 1][4] : BST[m.id - 1], e = [0, 0, 0, 0, 0, 0], up = natUp(m.nat), dn = natDn(m.nat), nm = i => up === dn ? 1 : i === up ? 1.1 : i === dn ? 0.9 : 1;
  e[b[1] * nm(1) >= b[3] * nm(3) ? 1 : 3] = 252;
  if (m.id === 292) { e[5] = 252; e[2] = 6; return e; }   /* Shedinja har alltid 1 HP */
  const fast = up !== dn && dn === 5 ? false : up !== dn && up === 5 ? true : b[5] >= 85;
  if (fast) { e[5] = 252; e[0] = 6; } else { e[0] = 252; e[2] = 6; }
  return e;
}
function trRec(m) {
  const T = recEv(m); let add = 0, back = 0;
  for (let i = 0; i < 6; i++) { if (T[i] > m.ev[i]) add += T[i] - m.ev[i]; else if (m.ev[i] > T[i] && m.evc && m.evc[i]) back += Math.round(m.evc[i] * (m.ev[i] - T[i]) / m.ev[i]); }
  return { T, add, back, cost: evPriceOf(add) - back, same: T.every((v, i) => v === m.ev[i]) };
}
function trRecGo(m) {
  if (!m || locked()) return 0; const R = trRec(m); if (R.same || R.cost > S.coins) return 0;
  const c = m.evc = m.evc || [0, 0, 0, 0, 0, 0], buy = evPriceOf(R.add);
  for (let i = 0; i < 6; i++) { if (m.ev[i] > R.T[i] && c[i]) c[i] -= Math.round(c[i] * (m.ev[i] - R.T[i]) / m.ev[i]); else if (R.T[i] > m.ev[i] && R.add) c[i] += Math.round(buy * (R.T[i] - m.ev[i]) / R.add); }
  m.ev = R.T.slice(); S.coins -= R.cost; dupUnmark(m); save(); return 1;
}
/* tr2: hypertrening av alle verdiene som ikke er 31 (fra nivå HTLV), med samlet pris. */
const htAllCost = m => { let n = 0, c = 0; for (let i = 0; i < 6; i++) { const x = ivCost(m, i); if (x > 0) { n++; c += x; } } return { n, cost: c }; };
function htAll(m) { if (!m || locked() || !htOk(m)) return 0; const H = htAllCost(m); if (!H.n || H.cost > S.coins) return 0; let k = 0; for (let i = 0; i < 6; i++) if (ivCost(m, i) > 0 && buyIv(m, i)) k++; return k; }
/* tr2: hele laget: nivå til taket, EV og hypertrening, i den rekkefølgen og så langt myntene rekker. teamPlan() = prisen på knappen.
   tt1 (finpussen 15.12, Jazz: «Train team» skrev over EV-ene han hadde satt selv, brukte 87 % av myntene uten å spørre, og laget ble svakere): ingen EV flyttes
   lenger. Bare ledig plass (EVTOT minus det som står) fylles mot recEv, i rekkefølgen angrepsverdien, fart eller HP, og de 6. Hvert steg prøves på en kopi av
   Pokémonen, og et steg som ikke gir mer power, hoppes over. teamSteps(bud) = stegene med bud mynter (standard: de du har; Infinity: alt), i den rekkefølgen
   trainTeam tar dem: { st, n, coins, gain, cut } (cut = myntene rakk ikke til alt). */
function teamSteps(bud) {
  const st = [], cap = typeof lvCap === 'function' ? Math.min(100, lvCap()) : 100; let coins = bud == null ? S.coins : bud, cd = S.items.candy || 0, cut = 0;
  if (locked()) return { st, n: 0, coins: 0, gain: 0, cut: 0 };
  for (const m of S.party.map(monBy).filter(Boolean)) {
    const x = Object.assign({}, m, { ev: m.ev.slice(), ht: m.ht ? m.ht.slice() : null });
    if (x.lv < cap) {
      let P = lvPlan(x, cap, cd); if (P.coins > coins) { cut = 1; while (P.to > x.lv && P.coins > coins) P = lvPlan(x, P.to - 1, cd); }
      if (P.to > x.lv) { const p0 = pwOf(x); x.lv = P.to; x.xp = Math.max(x.xp, XPT[P.to]); const g = pwOf(x) - p0; if (g > 0) { st.push({ u: m.u, k: 'lv', to: P.to, coins: P.coins, g }); coins -= P.coins; cd -= P.cd; } else { x.lv = m.lv; x.xp = m.xp; } }
    }
    { const T = recEv(x), atk = T[1] ? 1 : 3, ord = [atk, T[5] === EVMAX ? 5 : 0, 0, 2, 5].filter((i, j, a) => a.indexOf(i) === j && T[i] > x.ev[i]), add = [0, 0, 0, 0, 0, 0];
      let room = EVTOT - evSum(x), A = 0;
      for (const i of ord) { const k = Math.max(0, Math.min(T[i] - x.ev[i], EVMAX - x.ev[i], room)); add[i] = k; room -= k; A += k; }
      if (A > 0 && evPriceOf(A) > coins) { cut = 1; let n = A; while (n > 0 && evPriceOf(n) > coins) n--; let left = n; for (const i of ord) { const k = Math.min(add[i], left); add[i] = k; left -= k; } A = n; }
      if (A > 0) { const p0 = pwOf(x); for (let i = 0; i < 6; i++) x.ev[i] += add[i]; const g = pwOf(x) - p0; if (g > 0) { const c = evPriceOf(A); st.push({ u: m.u, k: 'ev', add, coins: c, g }); coins -= c; } else for (let i = 0; i < 6; i++) x.ev[i] -= add[i]; }
    }
    if (x.lv >= HTLV) {
      const l = [0, 1, 2, 3, 4, 5].filter(i => ivCost(x, i) > 0).sort((a, b) => ivOf(x, a) - ivOf(x, b)), is = []; let c = 0;
      for (const i of l) { const p = ivCost(x, i); if (p > coins - c) { cut = 1; continue; } is.push(i); c += p; }
      if (is.length) { const p0 = pwOf(x), h0 = x.ht; x.ht = (x.ht || [0, 0, 0, 0, 0, 0]).slice(); for (const i of is) x.ht[i] = 1; const g = pwOf(x) - p0; if (g > 0) { st.push({ u: m.u, k: 'ht', is, coins: c, g }); coins -= c; } else x.ht = h0; }
    }
  }
  return { st, n: st.length, coins: st.reduce((a, s) => a + s.coins, 0), gain: st.reduce((a, s) => a + s.g, 0), cut };
}
function teamPlan() { const P = teamSteps(Infinity); return { n: P.n, coins: P.coins, gain: P.gain }; }
/* Det minste ett steg kan koste (ett nivå, 4 EV, én verdi hypertrent): det knappen sier når myntene ikke rekker til noe. */
const teamLow = Q => Math.min(...Q.st.map(s => { const m = monBy(s.u); return !m ? Infinity : s.k === 'lv' ? lvPlan(m, m.lv + 1).coins : s.k === 'ev' ? evPriceOf(Math.min(4, s.add.reduce((a, b) => a + b, 0))) : Math.min(...s.is.map(i => ivCost(m, i))); }));
function trainTeam(bud) {
  if (locked()) return 0; const P = teamSteps(bud); let k = 0;
  for (const s of P.st) {
    const m = monBy(s.u); if (!m) continue;
    if (s.k === 'lv') { if (buyLv(m, s.to)) k++; }
    else if (s.k === 'ev') { const A = s.add.reduce((a, b) => a + b, 0), c = evPriceOf(A); if (A > 0 && c <= S.coins && evSum(m) + A <= EVTOT && s.add.every((v, i) => m.ev[i] + v <= EVMAX)) { const e = m.evc = m.evc || [0, 0, 0, 0, 0, 0]; for (let i = 0; i < 6; i++) if (s.add[i]) { m.ev[i] += s.add[i]; e[i] += Math.round(c * s.add[i] / A); } S.coins -= c; dupUnmark(m); k++; } }
    else if (s.k === 'ht') { let j = 0; for (const i of s.is) if (buyIv(m, i)) j++; if (j) k++; }
  }
  if (k) save(); return k;
}
function buy(k) {
  const it = SHOP[k];
  if (!it || S.coins < it.p || (it.lv && tlv() < it.lv) || (it.ring && !S.ring) || shopFull(k)) return false;
  if (k === 'egg') S.eggs.push({ need: 120, got: 0 });
  else if (k === 'incense') S.incOn = 1;
  else if (k === 'lure') S.lure = LUREN;
  else if (k === 'slure') S.slure = LUREN;
  else if (k === 'prism') S.prism = 1;
  else if (it.sb) S.shb = { k, m: it.sb[0], until: Date.now() + it.sb[1] * 36e5 };
  else S.items[k] = (S.items[k] || 0) + 1;
  S.coins -= it.p; save(); return true;
}
/* Ti om gangen (ønske 23). Bare for SHOPTEN, og bare når det er råd til alle n. */
function buyN(k, n) {
  const it = SHOP[k];
  if (!it || !SHOPTEN.has(k) || !(n > 0) || S.coins < it.p * n || (it.lv && tlv() < it.lv) || (it.ring && !S.ring)) return false;
  S.items[k] = (S.items[k] || 0) + n; S.coins -= it.p * n; save(); return true;
}
/* Områdene åpnes av trenernivå eller antall arter fanget (REG). Nye områder slås på med en gang. Gir navnene på dem som ble åpnet nå;
   de legges også i S.nreg, så skjermen kan si fra én gang. */
const dexAll = () => Object.keys(S.caught || {}).length;
/* STARTREGIONEN (steg 1.10, ønske 17): spilleren velger region og får startertrioen derfra (S.rs; mangler den, er det Kanto). De andre åpnes i
   rekkefølge fra generasjon 1 og oppover, og REGT er terskelen for region nummer to, tre, fire og fem i spillerens egen rekkefølge: trenernivå
   eller arter fanget. Litt høyere enn før steg 1 (5/30, 9/70, 14/120, 19/180). Den som alt har en region, beholder den. */
const STARTERS = { 1: [1, 4, 7], 2: [152, 155, 158], 3: [252, 255, 258], 4: [387, 390, 393], 5: [495, 498, 501] };
const REGT = [{ lv: 6, dex: 35 }, { lv: 10, dex: 80 }, { lv: 15, dex: 135 }, { lv: 20, dex: 200 }];
const regOrder = () => [1, 2, 3, 4, 5].filter(r => r !== (S.rs || 1));
const regNeed = r => REGT[regOrder().indexOf(r)] || null;
/* PROGRESJONEN 10.6 (rapport 10.5, Jazz «Ja.» 15.12) med Dex-tempoet 10.7 (Jazz 15.12: «Ja det er bra det»): på som standard i v2; localStorage fokusdex.pg = '0' gir
   progresjonen som før, og fokusdex.pgdx = '0' tempoet fra 10.6. Uten localStorage (simene som ikke har et) er den av, som før. PGREG = områdene etter trenernivå eller studiedag
   (dager med minutter i loggen), det som kommer først. PGNP = grunnantallet pakker fra Nightfall (ganges med studiefaktoren). */
let PG = 0; try { PG = typeof localStorage !== 'undefined' && localStorage.getItem('fokusdex.pg') !== '0' ? 1 : 0; } catch (_) {}
const pgOn = () => PG;
function pgSet(v, keep) { PG = v ? 1 : 0; if (keep) { try { localStorage.setItem('fokusdex.pg', PG ? '1' : '0'); } catch (_) {} } return PG; }
const PGREG = [{ lv: 3, d: 2 }, { lv: 7, d: 14 }, { lv: 10, d: 28 }, { lv: 14, d: 56 }], PGNP = 0.5;
/* pg3 (forslag 4): samlerbonusen. PGDS og PGDL er sporet (arter og legendariske), PGCM per steg. pgCm() = gangeren på myntene, pgSteps() = stegene og det neste. */
const PGDS = [200, 300, 400, 500, 600], PGDL = [10, 20, 30, 40], PGCM = 0.04;
function pgSteps() { const n = Object.keys(S.caught || {}).length, l = Object.keys(S.caught || {}).filter(id => isLeg(+id)).length, a = PGDS.filter(x => n >= x).length, b = PGDL.filter(x => l >= x).length;
  const ns = PGDS.find(x => n < x), nl = PGDL.find(x => l < x); return { n: a + b, sp: n, lg: l, next: ns ? { k: 'species', at: ns, left: ns - n } : nl ? { k: 'legendaries', at: nl, left: nl - l } : null }; }
const pgCm = () => typeof pgOn === 'function' && pgOn() && !(typeof PGNOCM !== 'undefined' && PGNOCM) ? 1 + PGCM * pgSteps().n : 1;   /* PGNOCM: simene kan slå den av */
/* pg4 (forslag 5): crestene for fullførte regioner (PGCR per crest på shiny-sjansen), og Crown Pack én gang per region. */
const PGCR = 0.1;
const pgCrests = () => [1, 2, 3, 4, 5].filter(r => { const c = S.caught || {}; for (let id = REG[r].a; id <= REG[r].b; id++) if (!c[id]) return false; return true; });
function pgCrestCheck(R) { if (!(typeof pgOn === 'function' && pgOn())) return; const got = S.pgcr || (S.pgcr = []); for (const r of pgCrests()) { if (got.includes(r)) continue; got.push(r); S.fpk = S.fpk || {}; S.fpk.crown = (S.fpk.crown || 0) + 1; if (R && R.gifts) R.gifts.push(`${REG[r].n} Crest: every ${REG[r].n} species caught. Shiny odds +${Math.round(PGCR * 100)} % for good, and a Crown Pack.`); } }
/* pg5 (forslag 6): shiny-samlingen og premiene. */
const PGSHP = [[10, 'glint'], [25, 'gleam'], [50, 'prism'], [100, 'crown', 1], [200, 'crown', 1], [400, 'crown', 2]];   /* pg12: Jazz sitt shiny-valg (pakkene like sjeldne som gresset) */
/* sh2: sjeldnere shiny, så premiene kommer ved 5 / 10 / 25 / 50 / 100 / 200 shiny-arter (huben 15.12, sammen med v2-plan). pgShp() er lista som gjelder. */
const PGSHP2 = [[5, 'glint'], [10, 'gleam'], [25, 'prism'], [50, 'crown', 1], [100, 'crown', 2], [200, 'crown', 3]];
const pgShp = () => typeof sh2On === 'function' && sh2On() ? PGSHP2 : PGSHP;
function pgShinyIds() { const o = S.pgsd || (S.pgsd = {}); for (const m of S.mons || []) if (m.sh === 1) o[m.id] = 1; return Object.keys(o).map(Number); }
function pgShinyCheck(R) { if (!(typeof pgOn === 'function' && pgOn())) return; const n = pgShinyIds().length, got = S.pgsh || (S.pgsh = []);
  for (const [at, k, c] of pgShp()) { if (n < at || got.includes(at)) continue; got.push(at); let tx = '';
    if (k === 'glint' || k === 'gleam') { const it = SHOP[k]; if (!(shinyBoost() > it.sb[0])) S.shb = { k, m: it.sb[0], until: Date.now() + it.sb[1] * 36e5 }; tx = `${it.n}, lit for ${it.sb[1]} hours`; }
    else if (k === 'prism') { S.prism = 1; tx = 'a Prism Lure for your next raid'; } else { S.fpk = S.fpk || {}; S.fpk.crown = (S.fpk.crown || 0) + c; tx = c > 1 ? `${c} Crown Packs` : 'a Crown Pack'; }
    if (R && R.gifts) R.gifts.push(`${at} shiny species: ${tx}.`); } }
const pgDays = () => { let n = 0; for (const k in S.log || {}) if (S.log[k] && S.log[k].m > 0) n++; return n; };
/* pgdx (10.7): Dex-tempoet. PGDX = grepene som er på (biter, se patch/pgdx1.py); PGDXX (simene) går foran. PGPK > 0 mens et kort til en pakke trekkes. */
let PGDX = 13, PGPK = 0, PGPKK = ''; const PGDXB = 1, PGDXC = [0.5, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.35], PGDXW = [2, 17];   /* pgdx2: valgt 15.12 (MAALING_10_7.md) */
try { const v = typeof localStorage !== 'undefined' ? localStorage.getItem('fokusdex.pgdx') : null; if (v != null && v !== '') PGDX = (+v) | 0; } catch (_) {}   /* fokusdex.pgdx = '0': tempoet fra 10.6 */
const pgdx = b => !!(typeof pgOn === 'function' && pgOn() && ((typeof PGDXX !== 'undefined' ? PGDXX : PGDX) & b));
const pgSwk = () => Math.floor(Math.max(0, pgDays() - 1) / 7) + 1;
const pgdxIn = () => { const w = pgSwk(), W = typeof PGDXWX !== 'undefined' ? PGDXWX : PGDXW; return w >= W[0] && w <= W[1]; };
const pgdxCap = k => pgdx(2) && PACKS[k] && !PACKS[k].fr && pgdxIn() ? (typeof PGDXBX !== 'undefined' ? PGDXBX : PGDXB) : Infinity;
const pgdxW = () => { if (!(typeof pgOn === 'function' && pgOn()) || !pgdxIn()) return 1; const C = typeof PGDXCX !== 'undefined' ? PGDXCX : PGDXC, W = typeof PGDXWX !== 'undefined' ? PGDXWX : PGDXW,
    c = Array.isArray(C) ? C[Math.min(C.length - 1, pgSwk() - W[0])] : C;   /* en trapp: C[0] i første uke av vinduet, C[1] i neste, osv. */
  if (PGPK) return pgdx(8) && PGPKK && PACKS[PGPKK] && !PACKS[PGPKK].fr ? c : 1; return pgdx(4) ? c : 1; };
const regReady = r => { if (pgOn()) { const g = PGREG[regOrder().indexOf(r)]; return !!g && (tlv() >= g.lv || pgDays() >= g.d); } const g = regNeed(r); return !!g && (tlv() >= g.lv || dexAll() >= g.dex); };
function unlockRegions() {
  const out = [];
  for (const r of regOrder()) { if (S.regions.includes(r)) continue; if (!regReady(r)) break; S.regions.push(r); S.regions.sort(); if (!S.routes.includes(r)) { S.routes.push(r); S.routes.sort(); } out.push(REG[r].n); }
  if (out.length) S.nreg = (S.nreg || []).concat(out);
  return out;
}
/* Slår en rute av eller på. Minst én må stå på. */
function toggleRoute(r) {
  if (!S.regions.includes(r)) return;
  if (S.routes.includes(r)) { if (S.routes.length > 1) S.routes = S.routes.filter(x => x !== r); } else { S.routes.push(r); S.routes.sort(); S.region = r; }
  if (!S.routes.includes(S.region)) S.region = S.routes[0];
  save();
}
function dexCount(r) { const g = REG[r]; let c = 0; for (let id = g.a; id <= g.b; id++) if (S.caught[id]) c++; return c; }
/* Første start: timer som alt er gjort i fagene gir 60 mynter per time og et forsprang på merkene. */
/* Starteren er født med høyere potensial enn et vanlig møte: alltid fire stjerner («Outstanding»), aldri feilfri. Det vises først når
   potensial introduseres på reisen (dag 4), og den fødte stjerneraden står der for alltid. */
function starterIv() { for (let i = 0; i < 200; i++) { const iv = Array.from({ length: 6 }, () => 21 + rnd(11)), s = iv.reduce((a, b) => a + b, 0); if (s >= 151 && s < 186) return iv; } return [27, 25, 26, 28, 24, 26]; }
/* HVOR MYE SPILLEREN KAN OM POKÉMON (S.know, ønske 16): 0 = helt ny, 1 = har spilt litt, 2 = kan det godt. Styrer guiden, hvor mye som forklares
   underveis og forslaget til vanskelighetsgrad. De som spilte før valget fantes, regnes som 2 (ingen grunnleggende forklaringer dukker opp). */
const know = () => S.know == null ? 2 : S.know;
/* o = { reg, know, diff } fra startskjermene. Uten o: regionen arten hører til, og resten som før. */
function begin(id, o) {
  o = o || {}; const reg = STARTERS[o.reg] && STARTERS[o.reg].includes(id) ? o.reg : STARTERS[regOf(id)] ? regOf(id) : 1;
  S.rs = reg; S.regions = [reg]; S.region = reg; S.routes = [reg];
  if (o.know != null) S.know = Math.max(0, Math.min(2, +o.know || 0)); if (o.diff != null && DIFF[o.diff]) S.diff = +o.diff;
  S.started = 1; S.wn = WNV; S.j = 1; S.jd = 0; S.ulk = {}; S.js = []; S.jx = {}; if (typeof TOURV !== 'undefined') S.tour = TOURV;
  if (S.ng && S.ng.ark && typeof ukaOn === 'function' && ukaOn() && ngoOn()) ngOpenAll();   /* ngo1: NG+ med alt åpent (ngo2: fokusdex.ngo = '0' gir reisen som før) */
  let head = 0;
  for (const f in S.fag) { const g = S.fag[f]; head += g.b || 0; g.ms = g.t > 0 ? Math.min(3, Math.floor((g.b || 0) / (g.t * 60) * 4)) : 0; }
  const coins = Math.round(Math.min(head, STARTCAP) / 60 * 60);
  S.coins += coins; S.last.fag = Object.keys(S.fag)[0] || 'annet';
  const m = addMon(id, 5, 0); m.iv = starterIv(); m.st0 = 1; save();
  return coins;
}
/* Lagrer fagene fra redigeringen. Eksisterende fag beholder nøkkel, minutter og milepæler. */
function setSubjects(list) {
  const old = S.fag, out = {};
  list.forEach((s, i) => {
    const k = s.k && old[s.k] ? s.k : 's' + Date.now().toString(36) + i;
    const o = old[k] || { ms: 0, t: 0, b: 0, c: PAL[Object.keys(out).length % PAL.length] };
    out[k] = Object.assign({}, o, { n: s.n, ty: s.ty.slice(0, 2), d: s.d || '' });
    if (S.exam) examJoin(out[k], dayKey());
  });
  S.fag = out; buildFags();
  if (!FAGS[S.last.fag]) S.last.fag = curFag();
}

/* ---------- NG+ (v2, uka2): den nye starten, arkivet og generasjonen (dev/steg7/v2/uka.md) ----------
   Jazz 14.12: «det som følger med i NG+ er ingenting her … kan selv velge å starte på nytt (få bedre og raskere progresjon) eller fortsette.»
   Jazz 15.12: «man ikke få såååå mye raskere progresjon? En del ja, men ikke helt villt raskere.» → +NGP per stjerne, høyst NGMAX (+10 % og +50 %).
   GANGEREN: den nye lagringen får S.ng = { s: stjernene, m: gangeren, d: dagen, at, pts, ark: arkivet med den gamle, from: den gamles rev }, som står
     hele semesteret. ngMult() er gangeren (1 uten ny start). Den brukes der XP, mynter og Rare Candy gis: øktene (grant), kampene (xpMult og smFor i
     league.js), ekspedisjonen (wkSm og wkXm i week.js) og raidet (finishRaid). Stjernene kommer fra ngStars (plan-økta), og gangeren regnes her av
     stjernene (ngM), så den er +10 % per stjerne også før NGPER i ngStars er endret.
   ARKIVET: ingenting kastes. ngKeep(o, why) legger en kopi av lagringen o på enheten (localStorage NGAK + id, lista i NGAL), og ngArkUp() laster den opp
     til lagringsrepoet (fokusdex/archive/save_<tid>_r<rev>_<why>.json, med nøkkelen til synken) før neste lagring lastes opp (ghPush). En kopi på
     enheten slettes først når den er lastet opp, og aldri den angringen trenger.
   GENERASJONEN: en ny start (og angringen av den) gir S.ngen = tidspunktet. Synken (ghPull og tabSync) tar aldri inn eller fletter med en lagring fra en
     eldre generasjon, og en nyere tas over uten fletting, etter at lagringen her er arkivert. Ellers kunne en annen enhet med den gamle lagringen
     (høyere rev, eller øktene i journalen via jrMerge) skrevet over eller fylt opp den nye starten.
   ANGRINGEN: et feiltrykk rettes med ngUndo() i dag og i morgen (NGUNDO): den gamle lagringen kommer tilbake slik den var, og den nye arkiveres.
     Etterpå rettes det etter protokollen i HANDOFF.md, med fila i fokusdex/archive. */
const NGP = 0.1, NGMAX = 1.5, NGUNDO = 1, NGAL = 'fokusdex.ark', NGAK = 'fokusdex.ark.';
/* Det som følger med til den nye lagringen: bare innstillingene (som i reserven i v2i.js). Laget, boksen, myntene, tingene, fagene og nivået starter på nytt. */
const NGKEEP = ['sound', 'cries', 'vol', 'cvol', 'mvol', 'tvol', 'music', 'lang', 'av', 'diff', 'hfx', 'hty', 'sndc', 'bfast', 'tour', 'wn'];
const ngM = n => Math.round((1 + Math.min(NGMAX - 1, NGP * Math.max(0, Math.min(5, n | 0)))) * 100) / 100;
const ngMult = () => { const g = typeof S !== 'undefined' && S ? S.ng : null, m = g ? +g.m : 1; return m > 1 ? Math.min(NGMAX, m) : 1; };
/* Faste Rare Candy med gangeren: hele tall, og resten som en sjanse (som candyRoll). Uten ny start trekkes det ingenting (simene er like). */
const ngCandy = n => { const y = n * ngMult(); if (y === Math.floor(y)) return y; return Math.floor(y) + (Math.random() < y - Math.floor(y) ? 1 : 0); };
const ngGen = o => (o && +o.ngen) || 0;
const ngCmp = o => Math.sign(ngGen(o) - ngGen(S));
const ngArk = () => { try { const l = JSON.parse(localStorage.getItem(NGAL) || '[]'); return Array.isArray(l) ? l : []; } catch (_) { return []; } };
const ngArkGet = id => { try { const o = JSON.parse(localStorage.getItem(NGAK + id) || 'null'); return o && o.v === 1 && Array.isArray(o.mons) ? o : null; } catch (_) { return null; } };
const ngUndoOk = () => !!(typeof S !== 'undefined' && S && S.ng && S.ng.ark && S.ng.d && dIdx(dayKey()) - dIdx(S.ng.d) <= NGUNDO);
const ngUndoId = () => ngUndoOk() ? S.ng.ark : '';
/* Fletter endringene i e-ene inn i lista slik den står nå (en annen kopi kan ha kommet til mens noe ble lastet opp). */
function ngArkSet(l) { try { const cur = ngArk(); for (const e of l) { const x = cur.find(y => y.id === e.id); if (x) Object.assign(x, e); else cur.push(e); } localStorage.setItem(NGAL, JSON.stringify(cur.slice(-40))); return true; } catch (_) { return false; } }
/* Legger en kopi av lagringen o i arkivet på enheten. Gir id-en, eller '' når den ikke fikk plass (da gjøres ikke det som skulle skje etterpå). */
function ngKeep(o, why) {
  if (!o || o.v !== 1) return '';
  const l = ngArk(), gen = ngGen(o), dup = l.find(e => e.rev === (o.rev || 0) && e.gen === gen && e.at0 === (o.at || '') && (!e.gone || e.up));
  if (dup) return dup.id;
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), txt = JSON.stringify(o);
  const put = () => { try { localStorage.setItem(NGAK + id, txt); return localStorage.getItem(NGAK + id) === txt; } catch (_) { return false; } };
  let ok = put();
  /* Ingen plass: kopier som alt ligger i repoet (og som angringen ikke trenger), gis plassen først. */
  if (!ok) { for (const e of l) if (e.up && !e.gone && e.id !== ngUndoId()) { try { localStorage.removeItem(NGAK + e.id); } catch (_) {} e.gone = 1; } ngArkSet(l); ok = put(); }
  if (!ok) { try { localStorage.removeItem(NGAK + id); } catch (_) {} return ''; }
  const by = new Map((o.mons || []).map(m => [m.u, m])), team = (o.party || []).map(u => by.get(u)).filter(Boolean);
  ngArkSet([{ id, at: Date.now(), why: why || '', rev: o.rev || 0, gen, at0: o.at || '', lv: 1 + Math.floor(Math.sqrt((o.xp || 0) / 300)), team: team.slice(0, 6).map(m => m.id), up: '' }]);
  return id;
}
/* Laster opp lagringen o (eller teksten txt) som en egen fil i arkivet i lagringsrepoet. Gir stien, eller '' når det ikke gikk. */
async function ngArkPut(txt, at, rev, why) {
  if (typeof GH === 'undefined' || !GH || !GH.ok || SBX) return '';
  const st = new Date(at || Date.now()).toISOString().replace(/[:.]/g, '-').slice(0, 19), p = `fokusdex/archive/save_${st}_r${rev || 0}${why ? '_' + String(why).replace(/[^a-z0-9]/gi, '') : ''}.json`;
  try {
    const r = await fetch(`https://api.github.com/repos/${GH.repo}/contents/${p}`, { method: 'PUT', headers: { Authorization: 'Bearer ' + GH.t, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: `Fokusdex: archive (${why || 'save'})`, content: b64e(txt) }), cache: 'no-store' });
    /* 422: fila finnes alt (samme tid og rev: et svar som ble borte på veien), så den er lastet opp. */
    return r.ok || r.status === 422 ? p : '';
  } catch (_) { return ''; }
}
let ngUpBusy = false;
/* Laster opp kopiene som ikke er i repoet ennå. Gir true når ingen står igjen. */
async function ngArkUp() {
  if (ngUpBusy || typeof GH === 'undefined' || !GH || !GH.ok || SBX) return false;
  const l = ngArk(), todo = l.filter(e => !e.up && !e.gone); if (!todo.length) return true;
  ngUpBusy = true; let all = true;
  try {
    for (const e of todo) {
      let txt = null; try { txt = localStorage.getItem(NGAK + e.id); } catch (_) {}
      if (!txt) { e.gone = 1; continue; }
      const p = await ngArkPut(txt, e.at, e.rev, e.why); if (p) e.up = p; else all = false;
    }
    for (const e of l) if (e.up && !e.gone && e.id !== ngUndoId()) { try { localStorage.removeItem(NGAK + e.id); } catch (_) {} e.gone = 1; }
    ngArkSet(l);
  } catch (_) { all = false; }
  ngUpBusy = false; return all;
}
/* Henter en kopi fra repoet (når den ikke lenger ligger på enheten). */
async function ngArkFetch(id) {
  const e = ngArk().find(x => x.id === id); if (!e || !e.up || typeof GH === 'undefined' || !GH || !GH.ok) return null;
  try { const r = await fetch(`https://api.github.com/repos/${GH.repo}/contents/${e.up}`, { headers: { Authorization: 'Bearer ' + GH.t, Accept: 'application/vnd.github.raw' }, cache: 'no-store' }); if (!r.ok) return null; const o = JSON.parse(await r.text()); return o && o.v === 1 && Array.isArray(o.mons) ? o : null; } catch (_) { return null; }
}
/* Kan en ny start gjøres nå? Ikke midt i en økt, en kamp eller Sandkassa, og bare for en lagring som er i gang. */
const ngCan = () => typeof S !== 'undefined' && !!S && !!S.started && !S.timer && !S.live && !SBX;
/* DEN NYE STARTEN (fra introen, v2i.js choose, og fra Profile). ng = { stars } fra introen brukes ikke: stjernene regnes på nytt fra lagringen her.
   Først arkiveres den gamle (på enheten nå, i repoet før neste opplasting), så nullstilles alt utenom innstillingene, og stjernene følger med.
   Gir true når det er gjort. Uten plass til kopien på enheten gjøres ingenting (da står laget som før). */
/* ngo1 (Jazz 15.12): den som starter på nytt (NG+), får alt åpent fra første dag, men ikke trenernivået. Kalles av begin for en lagring fra ngFresh. */
const ngoOn = () => { try { return typeof localStorage === 'undefined' || localStorage.getItem('fokusdex.ngo') !== '0'; } catch (_) { return true; } };
function ngOpenAll() {
  S.jdone = 1; S.humb = 1; S.jx = Object.assign({}, S.jx, { b: 1, sh: 1 }); S.ulk = S.ulk || {}; for (const f of JOURNEY) S.ulk[f[0]] = 1;
  S.regions = [1, 2, 3, 4, 5]; S.routes = [1, 2, 3, 4, 5]; S.ng.open = 1;
  if (typeof wkSt === 'function') try { wkSt().on = 1; } catch (_) {}
}
function ngFresh(ng) {
  if (!NYSTART || !ngCan()) return false;
  const old = S, st = ngStars(old), stars = Math.max(0, Math.min(5, st.stars | 0)), id = ngKeep(old, 'fresh');
  if (!id) return false;
  const o = fresh();
  for (const k of NGKEEP) if (old[k] !== undefined) o[k] = old[k];
  o.rev = (old.rev || 0) + 1; o.ngen = Date.now();
  o.ng = { s: stars, m: ngM(stars), d: dayKey(), at: o.ngen, pts: st.pts, ark: id, from: old.rev || 0 };
  o.ngs = stars; o.v2i = 2; o.v2c = 'fresh';
  S = o; if (typeof buildFags === 'function') try { buildFags(); } catch (_) {}
  save();
  ngArkUp().catch(() => 0);
  return true;
}
/* ANGRINGEN: den gamle lagringen tilbake (fra enheten, ellers fra repoet), som en ny generasjon, og den nye arkiveres. Gir true når det er gjort. */
async function ngUndo() {
  if (!ngUndoOk() || S.timer || S.live || SBX) return false;
  const cur = S, o = ngArkGet(cur.ng.ark) || await ngArkFetch(cur.ng.ark);
  if (!o || S !== cur) return false;
  if (!ngKeep(cur, 'undo')) return false;
  adopt(o); S.rev = Math.max(cur.rev || 0, o.rev || 0) + 1; S.ngen = Date.now(); S.v2i = 2; S.v2c = 'keep';
  if (typeof buildFags === 'function') try { buildFags(); } catch (_) {}
  save();
  ngArkUp().catch(() => 0);
  return true;
}

/* ---------- Synk (valgfri): hele lagringen som én fil i et privat GitHub-repo. Høyeste rev vinner. ---------- */
const GHK = 'fokusdex.gh';
let GH = null, ghSha = '', ghBusy = false, ghT = 0, ghState = '', ghHook = null;
const b64e = s => { const b = new TextEncoder().encode(s); let r = ''; for (let i = 0; i < b.length; i += 0x8000) r += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(r); };
const b64d = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
function ghLoad() { try { GH = JSON.parse(localStorage.getItem(GHK) || 'null'); } catch (_) { GH = null; } if (GH && !(GH.t && GH.repo)) GH = null; }
function ghStore() { try { if (GH) localStorage.setItem(GHK, JSON.stringify(GH)); else localStorage.removeItem(GHK); } catch (_) {} }
/* Sandkassa (prøv hvilken som helst klasse, raid, film og pakke, og hele spillet på en kopi av lagringen) er et testverktøy for den som eier appen. Den vises bare på enheter der Sync er koblet til
   et lagringsrepo hos eieren (ADMIN = GitHub-brukere). Det ligger ingen hemmelighet i koden: tilkoblingen krever en nøkkel til det private repoet, og
   ok settes først når nøkkelen har virket. Appen har ingen tjener, så dette er en lukket dør, ikke en lås: den som endrer lagringen eller koden for
   hånd, kommer forbi – som med alt annet her. */
const ADMIN = ['mwalderhaug'];
/* SPILLEREN (Jazz 21.11): en ny venn får sitt eget lagringsrepo på eierens konto, med navnet sitt bak «save» i reponavnet (for eksempel
   noe_save_Ola). Navnet skiller spillerne fra hverandre: det står i Sync-arket og på raden i Profile, og det er det koden ser etter når noe
   skal gis til én bestemt venn (sammenlign ghWho().toLowerCase()). Et repo med navn er aldri eierens eget, selv om det ligger på kontoen hans.
   ghWho() = navnet med stor forbokstav ('Ola', 'Ola Nordmann'), '' når reponavnet ikke har noe navn bak save. Skilletegnet er _ eller -. */
function ghWho() {
  const n = (String((GH && GH.repo) || '').split('/')[1] || '').trim(), m = /save[_-]+([A-Za-z0-9][\w-]*)$/i.exec(n);
  return m ? m[1].split(/[_-]+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join(' ') : '';
}
function isAdmin() { return !!(GH && GH.ok && ADMIN.includes(String(GH.repo || '').split('/')[0].trim().toLowerCase()) && !ghWho()); }
/* KODEN (Jazz 21.11): eieren sender en ny spiller repoet og nøkkelen i én melding. Hele meldingen kan limes inn i ett av feltene i Sync-arket.
   ghCode(tekst) = { r: 'eier/navn' eller '', t: nøkkelen eller '' }: nøkkelen er det som ser ut som en GitHub-nøkkel, repoet det første
   ordet på formen eier/navn (ikke en nettadresse). Står det noe rundt, som «Repo:» eller lenken til appen, hoppes det over. */
function ghCode(s) {
  s = String(s || '');
  const t = (/(?:^|[^\w])(github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{20,})(?![\w])/.exec(s) || [])[1] || '';
  let r = '';
  for (const w of s.split(/\s+/)) { const x = w.replace(/^[^\w]+|[^\w]+$/g, ''); if (/^[\w.-]+\/[\w.-]+$/.test(x) && !/\.(io|com|no|net|org)\//i.test(x)) { r = x; break; } }
  return { r, t };
}
/* ok = 1 først når brukeren har valgt hvilken lagring som gjelder (ghLink). Før det synkes ingenting. */
function ghSet(t, repo) { GH = t && repo ? { t, repo, ok: 0 } : null; ghSha = ''; ghState = ''; ghStore(); }
function ghReq(method, body) {
  const h = { Authorization: 'Bearer ' + GH.t, Accept: 'application/vnd.github+json' };
  if (body) h['Content-Type'] = 'application/json';
  return fetch(`https://api.github.com/repos/${GH.repo}/contents/fokusdex/save.json`, { method, headers: h, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
}
const ghErr = st => st === 401 ? 'The key does not work' : st === 403 ? 'The key lacks permission (Contents)' : st === 404 ? 'Repo not found' : 'Sync failed (' + st + ')';
/* Første tilkobling: ser om repoet alt har en lagring. Gir { st: 'none' | 'remote' | 'err', o }. */
async function ghProbe() {
  try {
    const r = await ghReq('GET');
    if (r.status === 404) { ghSha = ''; return { st: 'none' }; }
    if (!r.ok) { ghState = ghErr(r.status); return { st: 'err' }; }
    const j = await r.json(); ghSha = j.sha;
    const o = JSON.parse(b64d(j.content));
    return o && o.v === 1 && Array.isArray(o.mons) ? { st: 'remote', o } : { st: 'none' };
  } catch (_) { ghState = 'Offline'; return { st: 'err' }; }
}
/* use = 'remote': denne enheten tar over lagringen fra GitHub (den lokale legges til side som sikkerhetskopi). use = 'local': denne enheten laster opp sin og erstatter den. */
const saveScore = o => (o.mons || []).reduce((a, m) => a + m.lv, 0) + (o.xp || 0) / 50 + Object.values(o.log || {}).reduce((a, d) => a + (d.m || 0), 0);
async function ghLink(use, o) {
  if (SBX) return;
  if (use === 'remote' && o) { const p = S; try { localStorage.setItem(KEY + '.bak', JSON.stringify(S)); } catch (_) {} adopt(o); carry(p); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} }
  else if (o) S.rev = Math.max(S.rev, o.rev || 0) + 1;
  GH.ok = 1; ghStore(); ghState = 'ok';
  /* LYDEN PÅ VED FØRSTE SYNK (v95, Jazz 25.11): første gang denne lagringen kobles til, og spilleren ikke selv har valgt lyd av eller på (S.sndc), slås lyden
     på. En lagring som hentes fra GitHub (remote), har vært synket før og står som den er. */
  if (use !== 'remote' && !S.sndc) { S.sndc = 2; S.sound = 1; save(true); }
  if (use !== 'remote') await ghPush();
}
async function ghPull() {
  if (!GH || !GH.ok || ghBusy || SBX || S.timer || (S.live && S.live.dev === devId())) return;
  ghBusy = true;
  let push = false, adopted = false, kept = 0;
  try {
    const r = await ghReq('GET');
    if (r.status === 404) { ghSha = ''; push = true; }
    else if (!r.ok) ghState = ghErr(r.status);
    else {
      const j = await r.json(); ghSha = j.sha;
      const o = JSON.parse(b64d(j.content));
      /* En økt eller en kamp som startet mens svaret var på vei, røres ikke: lagringen her står til den er ferdig. */
      if (S.timer || (S.live && S.live.dev === devId())) { ghBusy = false; ghState = 'ok'; return; }
      /* Øktene følger med begge veier (jrMerge). Kom det noen til, lagres og lastes det sammenslåtte opp. */
      /* uka2: en ny start på én av sidene (S.ngen): ingen fletting mellom generasjonene. Den nyere vinner, og lagringen her arkiveres først. */
      const ng = o && o.v === 1 ? ngCmp(o) : 0;
      if (ng > 0) { if (ngKeep(S, 'device') || await ngArkPut(JSON.stringify(S), Date.now(), S.rev, 'device')) { adopt(o); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} adopted = true; ngArkUp().catch(() => 0); } else ghSha = ''; }
      else if (ng < 0) push = true;
      else if (o && o.v === 1 && o.rev > S.rev) { const p = S; adopt(o); carry(p); const mg = syncMerge(p); kept = jrMerge(p); if (kept || mg) { save(true); push = true; } try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} adopted = true; }
      else { if (o && o.v === 1) { const mg = syncMerge(o); kept = jrMerge(o); if (kept || mg) save(true); } if (o && S.rev > o.rev) push = true; }
      ghState = 'ok';
    }
  } catch (_) { ghState = 'Offline'; }
  ghBusy = false;
  if (push) await ghPush();
  if (ghHook) ghHook(adopted, kept);
}
async function ghPush() {
  if (!GH || !GH.ok || ghBusy || SBX) return;
  ghBusy = true;
  let again = false;
  try { await ngArkUp(); } catch (_) {}   /* uka2: arkivet først */
  try {
    const body = { message: 'Fokusdex: save', content: b64e(JSON.stringify(S)) };
    if (ghSha) body.sha = ghSha;
    const r = await ghReq('PUT', body);
    if (r.ok) { ghSha = (await r.json()).content.sha; ghState = 'ok'; }
    else if (r.status === 409 || r.status === 422) again = true;
    else ghState = ghErr(r.status === 404 ? 404 : r.status);
  } catch (_) { ghState = 'Offline'; }
  ghBusy = false;
  if (again) { ghSha = ''; await ghPull(); }
  else if (ghHook) ghHook(false);
}
function ghSoon() { if (!GH || !GH.ok) return; clearTimeout(ghT); ghT = setTimeout(ghPush, 5000); }
