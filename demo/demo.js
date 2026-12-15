'use strict';
/* DEMO V2 (15.12, designet: dev/steg7/demo_v2.md i det private repoet). Demoen ligger i /fokusdex/demo/, på det samme opphavet som den ekte appen, og deler
   localStorage, cachene og GitHub-nøkkelen med den. Dette skriptet lastes først i demo/index.html og skiller den fra den ekte:
   1. LAGRINGEN: alle nøkler «fokusdex.*» blir «fokusdex.demo.*» her. Synk-nøkkelen og pakke-manifestet leses fra de ekte så lenge demoen ikke har sine egne
      (pakken hentes med den), men demoen skriver aldri til dem.
   2. GITHUB: ethvert kall mot api.github.com som ikke er GET eller HEAD, avvises her, uansett hvem som spør (synken er også slått av i game.js med DEMO).
   3. BARE TIL JAZZ FØRST (Jazz 15.12: «Kun til meg først og så kan jeg teste før jeg sier at alt er klart for resten»): demoen åpner bare hos eieren
      (det samme som isAdmin() i game.js: Sync koblet til et repo på eierens konto uten et vennenavn bak «save»), eller med localStorage 'fokusdex.demo2' = '1'
      (til testing). Alle andre sendes rett tilbake til appen, før noe er kopiert. ALLE = true (demo_bygg.py --alle) åpner den for alle.
   4. KOPIEN: første gang kopieres lagringen (fokusdex.v1) til demoens egne nøkler, med det samme laget (Jazz 15.12: «Demoen skal inkludere laget man har …
      Så alt blir som et nytt slipp.»). What's new i v2 vises én gang (wn = 0). v2-introen og den nye starten er av i demoen (de kommer ved nytt semester).
   5. MERKET: «Demo v2 ‹» i sidetittelen (tilbake til Fokusdex), i flyten, så det aldri dekker noe.
   1 og 2 settes alltid først, så heller ikke de millisekundene v2-koden kan rekke å kjøre før en omdirigering, kan røre de ekte nøklene eller GitHub. */
(() => {
  const P = 'fokusdex.', D = 'fokusdex.demo.', LES = new Set(['fokusdex.gh', 'fokusdex.packman', 'fokusdex.pack', 'fokusdex.packhint']);
  const SP = Storage.prototype, g0 = SP.getItem, s0 = SP.setItem, r0 = SP.removeItem;
  let ls = null; try { ls = window.localStorage; } catch (_) {}
  const map = k => typeof k === 'string' && k.indexOf(P) === 0 && k.indexOf(D) !== 0 ? D + k.slice(P.length) : k;
  SP.getItem = function (k) { if (this !== ls) return g0.call(this, k); const v = g0.call(this, map(k)); return v == null && LES.has(k) ? g0.call(this, k) : v; };
  SP.setItem = function (k, v) { return s0.call(this, this === ls ? map(k) : k, v); };
  SP.removeItem = function (k) { return r0.call(this, this === ls ? map(k) : k); };
  const f0 = window.fetch && window.fetch.bind(window);
  if (f0) window.fetch = (inp, init) => {
    try { const u = typeof inp === 'string' ? inp : inp && inp.url || '', m = String((init && init.method) || (inp && typeof inp !== 'string' && inp.method) || 'GET').toUpperCase();
      if (/^https:\/\/api\.github\.com\//.test(u) && m !== 'GET' && m !== 'HEAD') return Promise.reject(new Error('demo: no writes to GitHub')); } catch (_) {}
    return f0(inp, init); };
  window.DEMO = true;
  /* 3. Hvem slipper inn. ADMIN er den samme lista som i game.js. */
  const ALLE = false, ADMIN = ['mwalderhaug'];
  const eier = () => { try { const gh = JSON.parse(g0.call(ls, 'fokusdex.gh') || 'null'); if (!gh || !gh.ok || !gh.t || !gh.repo) return false;
    const [own, name] = String(gh.repo).split('/'); return ADMIN.includes(String(own || '').trim().toLowerCase()) && !/save[_-]+[A-Za-z0-9][\w-]*$/i.test(String(name || '').trim()); } catch (_) { return false; } };
  let apen = ALLE; try { apen = ALLE || eier() || g0.call(ls, 'fokusdex.demo2') === '1'; } catch (_) {}
  window.DEMOAPEN = apen;
  if (!apen) { try { document.documentElement.style.visibility = 'hidden'; } catch (_) {} location.replace('../'); return; }
  /* 4. Kopien. */
  const kopi = () => { let v = g0.call(ls, P + 'v1'); if (v != null) { try { const o = JSON.parse(v); o.wn = 0; v = JSON.stringify(o); } catch (_) {} s0.call(ls, D + 'v1', v); } else r0.call(ls, D + 'v1'); r0.call(ls, D + 'v1.bak'); s0.call(ls, D + 'kopi', String(Date.now())); };
  try { if (ls && g0.call(ls, D + 'kopi') == null) kopi(); } catch (_) {}
  /* 5. Linja øverst. Språket følger demolagringen (S.lang), som resten av appen. */
  const no = () => { try { return JSON.parse(g0.call(ls, D + 'v1') || '{}').lang === 'no'; } catch (_) { return false; } };
  const T = (en, nb) => no() ? nb : en;
  /* Merket står i sidetittelen (h1.big i #main: Team, Dex, Shop, Profile …), i flyten, så det aldri dekker noe (Jazz 15.12: pillen øverst dekket titlene og profilraden).
     Det settes inn på nytt hver gang en side tegnes (render bytter innholdet i #main). Et trykk tar deg tilbake til Fokusdex. */
  const css = () => { if (document.getElementById('democss')) return; const st = document.createElement('style'); st.id = 'democss';
    st.textContent = '.demochip{display:inline-flex;align-items:center;margin-left:10px;vertical-align:middle;font:600 11px/1 system-ui,-apple-system,sans-serif;letter-spacing:.02em;'
      + 'color:inherit;opacity:.8;border:1px solid currentColor;border-radius:999px;padding:4px 8px;text-decoration:none;white-space:nowrap}'
      + '.wnimg{display:block;width:100%;height:auto;border-radius:12px;margin:8px 0 4px}';
    document.head.appendChild(st); };
  const chip = () => { const m = document.getElementById('main'); if (!m) return;
    for (const h of m.querySelectorAll('h1.big')) if (!h.querySelector('.demochip')) { const a = document.createElement('a'); a.className = 'demochip'; a.href = '../'; a.textContent = 'Demo v2 ‹';
      a.title = T('Back to Fokusdex', 'Tilbake til Fokusdex'); a.setAttribute('aria-label', 'Demo v2. ' + T('Back to Fokusdex', 'Tilbake til Fokusdex')); h.appendChild(a); } };
  const bar = () => { css(); chip(); const m = document.getElementById('main'); if (m) new MutationObserver(chip).observe(m, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bar); else bar();
})();
