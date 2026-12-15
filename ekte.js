'use strict';
/* V2 ER DEN EKTE APPEN (v164; designet: dev/steg7/demo_v2.md, «v2 blir den ekte appen»). Lastes først i index.html, før all v2-kode.
   Jazz 15.12 kl. 19.34: «Nei den telles som ekte. Det blir som ny oppdatering.» Lagringen er den ekte (fokusdex.v1), og synken er på som før.
   1. NØDBRYTEREN: GAMMEL = true sender alle til den gamle appen (v1/, v163), ?gammel=1 gjør det på én enhet (?gammel=0 slår det av igjen).
      Før omdirigeringen kan ingenting her skrive til lagringen eller til GitHub.
   2. DEN GAMLE LAGRINGEN PÅ ENHETEN: første gang v2 starter, kopieres fokusdex.v1 byte for byte til fokusdex.v163, før v2 leser og migrerer den.
   3. SIKKERHETSKOPIEN I REPOET: før den første skrivingen mot spillerens repo (PUT eller DELETE, fra hvilken som helst del av appen) skrives
      fokusdex/save_backup_v163.json (den gamle lagringen: den nyeste av fokusdex.v163 og save.json i repoet, etter rev) og, finnes demolagringen,
      fokusdex/save_backup_demo.json, med spillerens egen nøkkel. Én gang: finnes fila alt, røres den ikke. Feiler det, skrives ingenting, og
      synken prøver igjen neste gang.
   4. DEMOLAGRINGEN (bak DEMOINN til Jazz har svart): er demolagringen (fokusdex.demo.v1) nyere enn den ekte (S.at), blir den grunnlaget, og øktene
      fra den gamle appen etter kopien slås inn (load i game.js: carry, syncMerge og jrMerge, som når en annen enhet tar over). Én gang (fokusdex.dflett). */
(() => {
  window.EKTE = 1;   /* game.js og ui.js sjekker dette: uten ekte.js skriver de ingenting (se ekte_bygg.py, punkt 4b) */
  const GAMMEL = false, DEMOINN = false;
  const SP = Storage.prototype, g0 = SP.getItem, s0 = SP.setItem, r0 = SP.removeItem;
  let ls = null; try { ls = window.localStorage; } catch (_) {}
  const g = k => { try { return ls ? g0.call(ls, k) : null; } catch (_) { return null; } };
  const s = (k, v) => { try { if (ls) { s0.call(ls, k, v); return true; } } catch (_) {} return false; };
  const f0 = window.fetch && window.fetch.bind(window);
  const GHW = /^https:\/\/api\.github\.com\/repos\/([^/]+\/[^/?#]+)\//;
  const url = inp => typeof inp === 'string' ? inp : (inp && inp.url) || '';
  const met = (inp, init) => String((init && init.method) || (inp && typeof inp !== 'string' && inp.method) || 'GET').toUpperCase();
  /* 1. Nødbryteren. */
  try { const q = new URLSearchParams(location.search).get('gammel'); if (q === '1') s('fokusdex.gammel', '1'); else if (q === '0' && ls) r0.call(ls, 'fokusdex.gammel'); } catch (_) {}
  if (GAMMEL || g('fokusdex.gammel') === '1') {
    SP.setItem = function (k, v) { if (this === ls && /^fokusdex\./.test(String(k))) return; return s0.call(this, k, v); };
    SP.removeItem = function (k) { if (this === ls && /^fokusdex\./.test(String(k))) return; return r0.call(this, k); };
    if (f0) window.fetch = (inp, init) => GHW.test(url(inp)) && met(inp, init) !== 'GET' ? Promise.reject(new Error('Fokusdex: v1')) : f0(inp, init);
    window.EKTESTOPP = true;
    try { document.documentElement.style.visibility = 'hidden'; } catch (_) {}
    location.replace('./v1/' + location.hash);
    return;
  }
  /* 2. Den gamle lagringen, byte for byte. */
  const RAW = 'fokusdex.v163';
  if (g('fokusdex.ekte') == null) { const v = g('fokusdex.v1'); if (v == null || g(RAW) != null || s(RAW, v)) s('fokusdex.ekte', String(Date.now())); }
  /* 4. Demolagringen (game.js gjør flettingen i load og setter fokusdex.dflett). */
  window.EKTEDEMO = null;
  if (DEMOINN && g('fokusdex.dflett') == null) {
    try { const d = JSON.parse(g('fokusdex.demo.v1') || 'null'), r = JSON.parse(g('fokusdex.v1') || 'null');
      if (d && d.v === 1 && Array.isArray(d.mons) && d.started && (!r || (d.at || '') > (r.at || ''))) window.EKTEDEMO = d; else s('fokusdex.dflett', '0');
    } catch (_) {}
  }
  /* 3. Sikkerhetskopien før den første skrivingen. */
  if (!f0) return;
  const b64 = t => { const b = new TextEncoder().encode(t); let r = ''; for (let i = 0; i < b.length; i += 0x8000) r += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(r); };
  const unb = t => new TextDecoder().decode(Uint8Array.from(atob(String(t).replace(/\s/g, '')), c => c.charCodeAt(0)));
  const rev = t => { try { const o = JSON.parse(t); return o && o.v === 1 ? (o.rev || 0) : -1; } catch (_) { return -1; } };
  async function sikre(repo, auth) {
    const base = 'https://api.github.com/repos/' + repo + '/contents/fokusdex/', h = { Authorization: auth, Accept: 'application/vnd.github+json' };
    const get = async p => { const r = await f0(base + p, { headers: h, cache: 'no-store' }); if (r.status === 404) return null; if (!r.ok) throw new Error('GET ' + p + ' ' + r.status); return unb((await r.json()).content || ''); };
    const put = async (p, txt, msg) => { const r = await f0(base + p, { method: 'PUT', headers: Object.assign({ 'Content-Type': 'application/json' }, h), body: JSON.stringify({ message: msg, content: b64(txt) }), cache: 'no-store' });
      if (!r.ok && r.status !== 422) throw new Error('PUT ' + p + ' ' + r.status); };   /* 422: fila finnes alt (en annen enhet kom først) */
    if ((await get('save_backup_v163.json')) == null) {
      const lok = g(RAW), fj = await get('save.json'), txt = lok != null && rev(lok) >= rev(fj) ? lok : fj;
      if (txt != null) await put('save_backup_v163.json', txt, 'Fokusdex: backup of the save before v2 (v163)');
    }
    const dm = g('fokusdex.demo.v1');
    if (dm != null && (await get('save_backup_demo.json')) == null) await put('save_backup_demo.json', dm, 'Fokusdex: backup of the Demo v2 save');
    s('fokusdex.bk163', repo);
  }
  let vent = null;
  window.fetch = function (inp, init) {
    let m = null, auth = '';
    try { m = GHW.exec(url(inp)); const hh = init && init.headers; auth = hh ? (typeof hh.get === 'function' ? hh.get('Authorization') : hh.Authorization || hh.authorization) || '' : ''; } catch (_) {}
    const k = met(inp, init);
    if (!m || k === 'GET' || k === 'HEAD' || g('fokusdex.bk163') === m[1]) return f0(inp, init);
    if (!vent) vent = sikre(m[1], auth).then(() => true, e => { try { console.warn('Fokusdex backup:', e && e.message); } catch (_) {} return false; }).finally(() => { vent = null; });
    return vent.then(ok => ok ? f0(inp, init) : Promise.reject(new Error('Fokusdex: the backup is not written yet')));
  };
})();
