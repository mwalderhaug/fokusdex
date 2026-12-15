'use strict';
/* Fokusdex – figurene og stjernene (v2-layout, del 3; LAYOUT_V2 «Figurene: riktig sentrert, alle sammen» og «Stjernene»).
   Jazz 15.12: «Jeg likte faktisk de nye pokemon sprites. Gå får de, men de må være sentrert korrekt alle sammen.»
   Figurene er de animerte Black/White-bildene fra PokeAPI, de samme adressene som spr() med ani (formene med bildenummeret i MEGA[i][5]). Appen har ingen
   bilder: de hentes når appen brukes og mellomlagres av sw.js som før.

   KONTRAKTEN (del 1 og 2 kaller med typeof-vern; navnene og argumentene står fast, nye valg kan bare legges til i o):
     figEl(id, o)    → HTML: en boks <span class="fg"> på o.w × o.h px (position:relative, overflow:visible) der figuren står med foten på boksens underkant og
                       midten (regelen under) midt i boksen, skalert q = min(o.cap, o.w/bw, o.h/bh). o = { w, h, cap, sh: 0|1|2, mega, sil, lazy, cls }.
                       sh 1 = shiny (samme tall), sh 2 = den mørke varianten (spr() i boksen), sil = silhuett, lazy = loading="lazy", cls = egne klasser på boksen.
     figPre(id, o)   → Promise (true når bildet er hentet, false når ingen adresse virket), som preSpr.
     figSt(id, o)    → tallene bak plasseringen (til testene).
     strsEl(t, s, g) → en stjernerad: t = fem tegn av g (født, gull), s (trent, sølv), d (shiny, diamant) og - (tom); s = størrelsen og g = mellomrommet i px.
     strsOf(m)       → t for en Pokémon (følger starRow: født = bornStars, nå = nowStars, shiny med st2 = ddddd).
     stjEl(c, s)     → én stjerne alene (c = g, s, d eller -).
     figOn()         → nøkkelen: localStorage 'fokusdex.fig2' !== '0' (på som standard). Av: figEl gir spr() i boksen med bildet nederst på midten.

   REGELEN (LAYOUT_V2, målt over hele animasjonen, ikke bare det første bildet; work/tools/figsent.js fyller tabellen, figRule under er den samme koden):
     1. boksen rundt pikslene med alfa over 40 i hvert bilde (luften rundt teller ikke);
     2. midten = snittet av boksens midte og tyngdepunktet til pikslene, medianen over bildene (en lang hale eller en vinge trekker ikke figuren skjevt);
     3. foten = den nederste raden som ni av ti bilder holder seg på eller over;
     4. bw og bh = medianen av boksens bredde og høyde; W og H = bildets størrelse.
   Midten regnes i pikselkanter (pikselen x går fra x til x + 1), så bildet settes med venstre = w/2 − cx·q og topp = h − (fot + 1)·q, avrundet til hele
   enhetspiksler. Tallene står i tabellen, så plassen er riktig før bildet er lastet (ingen hopp), og bildet toner inn (0,15 s) når det er lastet.
   Det som mangler i tabellen (eller er byttet ut hos PokeAPI), måles i siden første gang og huskes i localStorage 'fokusdex.figm'. */

/* Nøkkelen: på som standard; figSet(0, 1) lagrer av. */
let figK = 1;
try { if (typeof localStorage !== 'undefined') figK = localStorage.getItem('fokusdex.fig2') === '0' ? 0 : 1; } catch (_) {}
const figOn = () => figK === 1;
function figSet(v, keep) { figK = v ? 1 : 0; if (keep) { try { if (figK) localStorage.removeItem('fokusdex.fig2'); else localStorage.setItem('fokusdex.fig2', '0'); } catch (_) {} } return figK; }

/* FIG:START (laget av work/tools/figsent.js: ikke rett for hånd; rettingene står i FIGFIX under) */
/* Per bilde seks tall [W, H, 2·cx, fot, bw, bh], hvert som to tegn i grunntall 36. figTab.d er artene 1–649 etter hverandre (tolv tegn per art; 000000000000
   = ikke målt), figTab.m formene og Mega-formene etter bildenummeret hos PokeAPI. */
const figTab = { d: '111210110z0u1m1f1m1e1m1e2e1z2d1w271w1516161510141x1k1h1j1i1i2f2h242g202e1317101612141o1l1m1k1k1k1y1u1z1t1v1p10110t100v1011120z100w111p1m1p1k141f11180v160v110v140v130m13201x291v1k1o161c161b11152a392b2v1w271m1w1h1v1j1v1717161613151l1g1l1f1k1d0x140w130w132a2x2c2r22221n191b181d1726232g221y1w1e1a1a19141a22212b1z1w1o0z130v120y121l1i1o1h1h1d0z0y120x0y0x1g1b1e191e15251y231x201x111110100y0y1g1k1h1j1f1f2e1z291y261v1b161f1513131i1g1l1f1g1e1o1e1j1d1j1922211z20221y1b1a1c190z0z1c2a1d29141i1h1a1d161g0w322a33272816111e111d0y0z1e191f181c181k1e1l1d1k1c19111910180y1q1q1t1p1j1l161h161g151g2t22311y1f1p120v110u120r1g161e151g151c1t171s181d201q1w1p1y1p131a16190z1a1o1n1q1m1k1l1t1p1v1o1r1b1u1p211o1q1j1k1d1h1c1c16231x1z1w231v1h0y1a0x1c0x221j221i1s19291l2b1k281k1q1h1o1e1i16261p291o1z1k2k1x2l1w251v1e1e1d1d1e1e1p1z1n1y1k1w1r251s241r1w1518121714171w1e1w1c1h1b1t1z1q1y1k1z1l1x1m1v1e1l2b2d2h28261u1p191p171n0p1z181x171w16201l201k1s1i1m1l1g1k1k1j22211w201z201t1i1r1h1n1e1q1o1h1n1k1n110x0z0u0z0n1w1o1x1m1j1h191d191c141c1o1h1m1g1k1e1y2421231q221q1b1k1a1m18232222211u1x1u161t151n112m1w2s1v2d1m16111310100u211t211r1p1o1v231v1z1s1h2d1x2d1s1p1f221r251q1m1j22221z211u1y1g1m1j1l1f1g1v1q1t1p1n1q1j141k131f122a1n2e1m261j1a0v140u0u0u1c1g1c1f181a1i171j161i10262125201y1x1d171h1614121v1j1x1e1s1a1v261x251s1j0y1n0w1m0x1l1w1g221f1n1f2i1n2d1k19162d1v2c1u1p1i1w1i1x1h1t1i271w231v201r1n1b1n1a1f181d161d151c16261p271o1y1p0y170v150t111l1k1i1j1g1g231l231h1s0v201t1v1r1i1e1l1d1n1b17191t1p1u1n1m1b1m1h1l1g1j1g1i1p1g1o1d1j1r1o1r1n1o1i201t221s1q1n211p221o1o1m211r251q1y1n231n1w1m1u1j1b1s181r171i2u2c2f2a2d251w201s1y1v1v1b0w180v100t1a1b181a131a1e1n1c1m1c1i1b1d181c1a1b1u1o1l1n1o1d1l1h1f1e13141719181812101q1m1q1k1i1e131513110x0u1s1p1v1o1n1l2m2a2n281x1p222328211t1v21291x281s282o1z2m1u2i1o3k2p3o2d2k22181f131d0z181s211v201p1x282a1w2920282i1x1x1w1w1t251h1r1f1k16151k0z1j11181g281c2719211n2a1j291j281811161014101r1h1p1g1m191n201l1z1k1z171m161l1110191n161m161m2a20221z211y1e1w1n1u0v1r1j1m1k1l181h1f1o1f1k1716181v181u161u181f191e161d1j1t1g1r181g170s160q140q1s1f1r1e1n1c2x21301v2g1d1u1g1s1b1l12221m211l1v1d181d1c1c0q11100y100v0q0r1j1f1h1e0q0v14121a100q0t0y1y0w1x0u1c111512140t10191o131n0y1h1e1519141513141f0z1e0z1e1p1w1m1u1f1u161k141j0y131h111d10170y211p261o1l1m1t1m241l1b1j1f271f261a1l1s1u1r1s1d151g161g12140u1u1n1t1l1j1f0z1k101j0x1i0q140o130q0w141f151e121c2f1l2d1j2612170x160w150v1v1m1s1l1n1j1r1m1d1l1c1i171f141e171b1719171814181a1x181w171w1e1l1d1j1a140p190o170j0y1h1m1l1l1a1f1n251e241g1x101m0z1l0z151r1l1p1i1m1c1519131812152l1o2k1j1r1f2m2g2p2e27241615171413131d1q1d1p191k1d1k191h121823212b201w211i1a1f191c191p1y1r1x1m1r1m1g1q1f1h1c0u100t0z0r0z1z291x281p1w131413130y131i1n1m1m1f1i0z0p100o0x0m1j1k1i1j1f1i1f171e1615161b18181610101v1d1t1c1g191d1g1c1f1a1e2a252a23211i1x1y1w1x1v1v19181d17131625201s1z1y1u1i2j1c2g181x1a0y1f0w100v2b1j2d1g211c1d1c1g170v0w1l261g251b1x1m1d1u1c1g1c101914180u172a1r2e1q1k1f0v1c0t180o0z1h171j1618150y1k0w1i0t131m1h1n1g1h1c1p1m1p1l1i1i2c1x2a1w291v241x271w221v2920271z231w111g0z1f0y171i1f1j1e11182g2425232523492m442j2v2a2z2t2z2s2o29101r131o0w14171r171k15181s1y1v1x1m1m1v221v211s1z0x1b0u1a0p171z1r201q1d1p1n231q221l22171d141c13151i1m1e1l1e1j241o271n221m1g181c171b12221s231r1w1q1m171j161j1229152314240z111a0z190z141e1b1a1a1c17261j201h1h1e1j141k131i11281b271a1f1718151813100w1e1g1b1e18192c2825271n210z120x110r12191m171l161l2p1z2m1y2c1u1710100z1410201n1r1m1q1k1r191q171m152n242l1v2j1f0n130n120n11101r0y1q0u1i1z251s221x211w1f1x1d1816211t1x1r1v1i181c181b120x1l1z191y1a1o1g0v1c0u1f0t1v1t1w1s1v1i231p251o201m1f0s1f0r1f0r1l1f1j1d1l19171c151a17181417161613111r1q1p1p1l1o201w1y1v1s1u1r1r1s1q1c1h2g2725262324181s131r1819161a1419111a1i1a1b191a141p1l1l1k1f1i171d181c1617271f2n1e1r1b0w0v0w0u0v0v1r1e1s1d1o1d25242723211z181i171g171518221421121u1e101g0z1d0z1q1y1s1x1j1v121d0v1c0v17151d151c10171s1i1s1h191e1j1g1e1f0y1a1q1j1p1i1k1a0z180z170z131s1r1q1p1o1o1m1i1l1h1c1f20201w1z1q1y2c1k2b1h1z1b2v2g2t2d2f221c1c1h1b171a271p261o221o1s1u1r1t1s1s101u111r0q1a1n1w1p1v1m1t131g141f0y1e1416151512151q1p1r1o1q191z2a27291o1x1m151n141i111y1y1x1x1r1y211d211a1y101o1s1n1r1n1p201v1u1u1n1p2u1v2x1u281n1a1n1c1l151a2f1u2a1t1s1s1c0z1h0y180r231p201n201d1n1a1n191c181y1s231q1t1o1514131211111y201w1x1l1s1o1p1o1o1a1h1m261o251h26191h1a1g191c2b1w231v201u121g101e0w1a2e2628242b211b1b1b1a0n0y1t1j2b1i181i131m131l0z131j1f1g1e1e1e1f191d1812152c1y241x231w2m282k272f250z1t121s0m1l1t1s1r1r1k1l1e1k1c1i15140w130v120v131n1q1k1o1j1k17121511130y1v1d1q1c1r1a251y221x201s191618151215292227201s1v2p1e2e1d2d1e1n1f1o1e1f1c0u1110100m0y171f1f1e0v1d1a1d181c171b2d202e1z261x1b181415150y2b1s2f1q221i2b1m2d1l251g261z271y211w2f1x2f1w221u1z1q271p1w1p2l1u2c1s1x1h2m2d2f2a1z202z2b31282l1l2i2327222621322q382l2h2b1j1b1l1a1g131w251v241t240v160u150v151p1p1n1o1k1m262822272024151k0y1i0u181y1w1p1v1o1n28221w211z1w0u150v130s0y1n1p1p1o1d1m2g262g25242512150z140z13191i151h141f1x1x1x1w1k1r1d191e1716131y1l1u1k1r1j181918180x181w1t1x1s1n1n1f121d111c101w1d1r1c1r1c251r1w1q1y1q0t1k0r1j0o141z1m1z1l1o1m151o191m0y1j1t291s281k261d151g1413131x1s1v1q1w1l1m1c1a1a0o191j1r1o1d161d2c1d2c1b1k191s161q151m0x1t231x1z1e1m1h1j1e1i181d191d111c151c1v1z1n1y1o1y15120z100v0w171e151d0v1c0z140y130w101h1p1a1n1d1i2f222g211r1w1k1x101v0v1l21201y1u1r1j141x151v0w1j201q261p1j1o1p2c1o291i1t251n2n1m1j1j201v1l1u1j1k1u1r201q1n1l121m0x1l0w111l1f1i1e1h16221l261k221k1b1n1b1d0v112m222n1w2i1m161l131j0u1e191p151n131m0t1e0u1d0t151b1d161b10151u1r1x1q1j1m1l1i1m1h1c1f1z1p221o1t1o2b28272721221a1c191b101a171e191c14181b1r1c1q1a1q1s161t151q152d1q281p2b1p1z1a1x191l182o1z2u1y291p1b1f191d11161w1o1w1n1h1k2h1v2g1t261p251e1u19150x211y251v1l1l1s1o1r1m1j1c201k211h1u1e2o272m262e1w1k291i281f1s2c1p2e1o251j1y2524241q1s2b20261y281v2p1v2p1t291t2p2d2t2a281x2h2b282a20242e1g2e1e27182h2n2k2j261o1q1n1h1m1f1e241i201h1x1g2c2a2b27221m2c212g20281x131m131l131h1m1y1k1w1g1w1t2c1r2a1q1r222328221z1u0z230x1y0x1k2h1o2i1m1p1f1c1f191c14121i2i1f2a181p221o231h1l0w2c2h282f272g2e252i24271u2d1l2i1k281h2f1x2i1w281w2u2h2w2g2h27282628241w1x1r1d1h1b1d111k1f1d1d1h132m2e2n28211v10100y0y0y0v1x2a1r271u211h1q1n1p151h1a13151214111q1m1o1l1a1k2g222m20291x111a0y190x131j1l1h1k1i1l2h262b2527220x1c0y1b0t10101k0z1j0z1j2n282y2725261h19191818141v1x1b1w0z1x141e121c0w151j1g1g1f1g1d221z221y1z1x1l1d1r1c151c2820201z1x1p1c1e191c14161x241u231p1y181d171c13171x1n1z1m1p1n1a1b1b1a18171o1m1o1l1m1m191718130v0v2522241z1s1p10120x110x101l1m1c1l171k1x241n231m221a1r1c1q151p22231q221w200o130o120k101o1h1p1f1m1e2826282428242j1h2i1c1t0v2x2t2z2g2n1h2a1f271e1l1c2j252b24241r1a1h1a1g191g1c1y1b1x1a171x291v281v1x2t1x2x1w2a1r13181017100n161l171k141b2p1u311t281r221h271g1v1g1l1r1j1q1k1m0x100w0z0u0z1f191e181d161d241d2317231e0z190y1a0y1w1q1z1p1o172v2j2v2i2d2d1f1h1f1g1e0s1r1z1n1x1j1g131g121f0r161l1y1k1x1f1v1g1c1i1a1e121g121f101b0p1n1r1f1q1k1o2n20321z221y1516131512101r1x1y1v1l1p1q1z1r1y1m1x14121611120x241w241v1y1r11150x140y131d2519231a1n3c2r3c2p2g2f1u1h1y1f1i13362h342b2m211m1b1m191k11251q271p1y1n1o1h1n1e1l13272k252j1y241h151f1217112k1y2r1x2a1x1a1e161d141a211s1x1r1z1s1s1j1x1h1j1d1u1l1t1k1l1k0y130z120s121f1p1e1o1a1g1v211w201h2010100y0y0u0s1v1u1v1q151b2s1r2s1p2j1j111418130q143t1x3v1w1f1q1j192c160o101m1t1j1r101m1r211q1x1n1q101e121d0v1d1926162518242825211x1e160w1i0w1h0s1628232h211w1t0z100y0z0u0w1p1l1p1k1l1i1t201s1y1o1n2c2c2f29251u122g142f0z261710180z150w1w1k211i1s1g0v160v150u101z261x1w1u1u1715161415151m1f1n1e1l1e1y1n1x1m1s1m1l0j1j0i120h1e1w1d1u1d1r2o272f23261r0y1f0x1d0w19181v181u151r0w180x170r111v1s1v1k1g1d2k2i2l2a1y1t1319111810191r1q1r1p1n1m1z2d1y2c1r2a0v120u100s1026242723231z222e1t271q1y1c141a13160z1t231h221o1k1o1a1s181n15161u161s15172f1y2a1x241u2h222k21291z1m1k1l1j1k1i2a292a2825261e1a1i191e171m231e221b1z2a1o261n1v1l0y1j0y1i0u1b2u32302u2g281p1q1s1o1i1n1k1z1l1y1c1x2m1l311k1w1i1i0w1k0v1e0v1d1e1l1d131d1v1r1t1q1q1l2i30272v25271a1d181c171a2k2b2j29241u1k271g261h24291p2e1o261m1p211u201h1y2u2q2p2n2024312i2l2e2524302c332b2p2a2u2j2v2i2o2h2f272e2626232r252v242m221s1s1n1r1l1l1d1r1b1o101f1o1z1s1y1l1w',
  m: {10033:'2n242l232m21',10034:'2x2m2x2l2h2g',10035:'2n2d2p2c2f2b',10036:'2i2f2m2e2g2d',10090:'2v2g312e2022',10073:'2m2o2l2l2k2d',10304:'2e232d222a21',10305:'251t1w1s1y1r',10278:'2h1y2g1w2h1s',10037:'2j2g2m2e2i2e',10279:'1s2b1p2a1p28',10071:'222825271j23',10038:'261v2b1u251t',10039:'26212220201w',10280:'1w221x211v21',10040:'2j282e262b23',10041:'2o2o2l2m2l2i',10042:'2o2e2n27291v',10281:'2f3e2f3c2c2i',10043:'1m281o271i25',10044:'2o2o2p2i1i1s',10282:'1v2g1u2f1t2e',10283:'2d2i202h2025',10045:'2o2o342a1p21',10072:'2u2j2u2i2r28',10046:'2k2a2d292728',10047:'2h2b2i292828',10284:'2k242d232c1u',10048:'222g1u2f1v2d',10049:'2m2f2f2e2i2a',10065:'2u2o332j2r2d',10050:'36372s352g2l',10064:'332r352q2t2j',10051:'2o2o2t2e1y27',10066:'1y1s1q1r1x1r',10052:'2o2o2u2a2322',10053:'2o252n242m21',10054:'2l292l282b1w',10055:'2k222j212d21',10070:'2e2e2c2c1u21',10087:'1z251y241z21',10067:'3b3a3e352t2f',10056:'29262c252723',10306:'352u2z2r2j2i',10057:'2o2o2u24211l',10307:'1y2523241x22',10074:'1q2c1s281m1u',10089:'302533242n1z',10076:'312q2z2l2p2d',10062:'2m312f2e2h1z',10063:'2s2w2q2g2g1u',10077:'3d313f2p2q1v',10078:'2o272d262d25',10079:'2x2v2u2t2o2m',10308:'3w3t3x3h342p',10088:'241x241w1i1v',10058:'2l282n272827',10309:'352w312u332m',10059:'2o2o2t271g1q',10310:'231z1z1y211x',10060:'2o2o2j2f2c22',10068:'2j2b2j282826',10285:'2d2l292k222k',10311:'49334a313x2c',10312:'3z2u422q3w2k',10286:'212o232m212g',10287:'2e202j1z2b1y',10069:'1i1w1d1v181s',10288:'2f2n292m292g',10289:'1h1u1e1t1e1s',10290:'2i1r2f1p2f1i',10291:'202n1z2m1w2h',10313:'3a2w3a2v362o',10007:'2j2g2k2e2926',10002:'2f252a241n23',10001:'272d222b1k29',10003:'2o262k252d24',10006:'1r1x1o1w1m1e',10019:'452j4i2h1x2g',10020:'3l2q2w2g2n23',10021:'2k2i2o2h232f',10022:'2x2y2z2u2o2n',10023:'2w2n2u2m2q2j',10024:'242527241n1s',10018:'1a241921131s'} };
/* FIG:END */

/* Rettet for hånd etter kontaktarket (work/out/lay/del3/rettet_for.png og rettet_etter.png): [flytt midten, flytt foten] i bildepiksler, lagt til regelens tall.
   De åtte fra LAYOUT_V2 (Fearow, Koffing, Gyarados, Yanma, Illumise, Woobat, Lampent og Volcarona) og to former (Mega Pidgeot 10073, Mega Staraptor 10308): hvilebildet
   deres står 2–7 px fra regelen, fordi vingene eller svevet drar snittet. Tallene flytter figuren så hvilebildet står midt i og på linja. */
const FIGFIX = { 22: [-2.7, 0], 109: [2.9, 0], 130: [2.8, 0], 193: [0, -4], 314: [-0.8, -6], 527: [0, -5], 608: [-3.8, -2], 637: [-3.3, -1], 10073: [2.2, 0], 10308: [-7.3, 0] };

/* De som svever i Black/White-bildene (FLOAT i work/tools/sprfot.py, samme liste): samme fotlinje som de andre, og en myk skygge under. */
const figFly = new Set([12, 15, 17, 22, 41, 42, 49, 72, 73, 81, 82, 92, 93, 109, 110, 116, 117, 118, 119, 137, 142, 144, 145, 146, 151, 166, 169, 170, 171, 176, 187, 188, 189, 193,
  200, 201, 207, 211, 223, 226, 230, 233, 249, 250, 251, 267, 269, 278, 279, 284, 291, 292, 313, 314, 318, 319, 329, 330, 333, 334, 337, 338, 339, 344, 349,
  351, 353, 355, 358, 362, 368, 369, 370, 374, 375, 380, 381, 382, 384, 385, 412, 413, 414, 415, 416, 425, 426, 429, 436, 437, 455, 456, 457, 458, 462, 468,
  469, 472, 474, 477, 478, 479, 480, 481, 482, 488, 489, 490, 491, 517, 518, 527, 528, 546, 550, 561, 562, 563, 567, 577, 578, 579, 582, 583, 584, 587, 592,
  593, 594, 599, 600, 601, 602, 603, 604, 605, 608, 609, 615, 628, 635, 637, 641, 642, 645,
  10007, 10019, 10020,
  10035, 10090, 10073, 10304, 10305, 10278, 10037, 10040, 10042, 10281, 10284, 10067, 10306, 10074, 10089, 10076, 10062, 10063, 10077, 10079, 10308, 10285,
  10312, 10290, 10291, 10070]);

/* Tallene målt på denne enheten (det som mangler i tabellen): { bildenummer: [W, H, 2·cx, fot, bw, bh] }. Leses én gang. */
let figMemo = null;
const figMem = () => { if (figMemo) return figMemo; try { figMemo = JSON.parse(localStorage.getItem('fokusdex.figm') || '{}') || {}; } catch (_) { figMemo = {}; } return figMemo; };
function figMemSet(k, v) { const m = figMem(); m[k] = v; try { localStorage.setItem('fokusdex.figm', JSON.stringify(m)); } catch (_) {} }
/* Tabellens tall for et bildenummer (art 1–649 eller formens nummer), eller null. Det som er målt på enheten, går foran. */
function figNums(k) {
  const m = figMem()[k]; if (Array.isArray(m) && m.length === 6) return m;
  const c = k >= 1 && k <= 649 ? figTab.d.substr((k - 1) * 12, 12) : figTab.m[k] || '';
  if (c.length < 12) return null;
  const v = [0, 1, 2, 3, 4, 5].map(i => parseInt(c.substr(i * 2, 2), 36));
  return v[0] > 0 && v[1] > 0 && v[4] > 0 && v[5] > 0 ? v : null;
}
/* Adressene, i samme rekkefølge som spr() med ani: det animerte bildet, så den statiske PNG-en, så Showdown (formene: animert og statisk). */
const figUrls = (id, o) => spr(id, { ani: 1, sh: o.sh === 1 ? 1 : 0, mega: o.mega || 0, urls: 1 });
/* Hele enhetspiksler: posisjonene rundes til skjermens egne piksler, så kantene ikke blir uskarpe. */
const figR = v => { const d = (typeof devicePixelRatio === 'number' && devicePixelRatio > 0) ? devicePixelRatio : 1; return +(Math.round(v * d) / d).toFixed(3); };

/* Plasseringen i en boks på w × h px med taket cap, for et bildenummer k: tallene, skalaen og stilen til bildet (og skyggen for dem som svever). */
function figPos(k, w, h, cap) {
  const fly = figFly.has(k), L = { k, w, h, cap, fly, W: 0, H: 0 }, v = figNums(k);
  if (!v) return L;
  const fx = FIGFIX[k] || [0, 0], cx = v[2] / 2 + fx[0], fot = v[3] + fx[1], bw = v[4], bh = v[5], q = Math.min(cap, w / bw, h / bh);
  Object.assign(L, { W: v[0], H: v[1], cx, fot, bw, bh, q, left: figR(w / 2 - cx * q), top: figR(h - (fot + 1) * q), width: figR(v[0] * q), height: figR(v[1] * q) });
  L.st = `left:${L.left}px;top:${L.top}px;width:${L.width}px;height:${L.height}px`;
  if (fly) { const a = 0.7 * bw * q, b = 0.12 * bw * q; L.ss = `left:${figR(w / 2 - a / 2)}px;top:${figR(h - b / 2)}px;width:${figR(a)}px;height:${figR(b)}px`; }
  return L;
}
/* Det samme for en art med o (formene har sitt eget bildenummer i MEGA[o.mega - 1][5]). */
function figLay(id, o) {
  o = o || {};
  const mg = o.mega && typeof MEGA !== 'undefined' ? MEGA[o.mega - 1] : null;
  return Object.assign(figPos(mg ? mg[5] : id, +o.w || 96, +o.h || 96, +o.cap || 2), { id, sh: o.sh || 0 });
}
const figSt = (id, o) => figLay(id, o);

function figEl(id, o) {
  o = o || {};
  const w = +o.w || 96, h = +o.h || 96, cls = o.cls ? ' ' + o.cls : '', box = `width:${w}px;height:${h}px`;
  /* Nøkkelen av, og den mørke varianten (som farges om på et lerret i spr): spr() i boksen, nederst på midten. */
  if (!figOn() || o.sh === 2) return `<span class="fg fg-sp${cls}" style="${box}" data-n="${id}">${spr(id, { ani: o.sh === 2 ? 0 : 1, sh: o.sh || 0, mega: o.mega || 0, sil: o.sil, lazy: o.lazy, s: Math.min(w, h) + 'px' })}</span>`;
  const L = figLay(id, o), U = figUrls(id, o), d = typeof D === 'function' && D(id) ? D(id)[0] : '';
  const img = `<img class="fg-i" alt="${o.sil ? 'Unknown' : esc(d)}" ${o.lazy ? 'loading="lazy" ' : ''}decoding="async" draggable="false" src="${U[0]}" data-f="${U.slice(1).join('|')}"${L.W ? ` style="${L.st}"` : ''} onload="figOk(this)" onerror="figErr(this)">`;
  /* Er det første bildet statisk (en form uten animasjon), står det nederst på midten som reservene. */
  const fb = !/\.gif$/.test(U[0]) ? ' fg-fb' : '';
  return `<span class="fg${o.sil ? ' fg-sil' : ''}${fb}${cls}" style="${box}" data-n="${id}" data-k="${L.k}" data-c="${L.cap}"${L.W ? ` data-wh="${L.W}x${L.H}"` : ' data-m="1"'}>${L.fly ? `<i class="fg-sh"${L.ss ? ` style="${L.ss}"` : ''}></i>` : ''}${img}</span>`;
}

/* Bildet er lastet: tones inn. Mangler tallene (eller har PokeAPI byttet bildet, så størrelsen ikke stemmer), måles det først og huskes. */
function figOk(img) {
  const b = img.parentNode; if (!b) return;
  if (b.classList.contains('fg-fb') || (!b.dataset.m && b.dataset.wh === img.naturalWidth + 'x' + img.naturalHeight)) return img.classList.add('ok');
  const k = +b.dataset.k; if (b.dataset.mi) return; b.dataset.mi = '1';
  figMeasure(img.currentSrc || img.src).then(r => {
    if (r && r.v[0] === img.naturalWidth && r.v[1] === img.naturalHeight) { figMemSet(k, r.v); figPlace(b, img); } else b.classList.add('fg-fb');
    img.classList.add('ok');
  });
}
/* Setter bildet (og skyggen) på nytt etter tallene, når de er målt i siden. */
function figPlace(b, img) {
  const L = figPos(+b.dataset.k, parseFloat(b.style.width), parseFloat(b.style.height), +b.dataset.c); if (!L.W) return;
  img.setAttribute('style', L.st); b.removeAttribute('data-m'); b.dataset.wh = L.W + 'x' + L.H;
  const s = b.querySelector('.fg-sh'); if (s && L.ss) s.setAttribute('style', L.ss);
}
/* Feil: neste adresse (den statiske PNG-en, så Showdown), som spr(). Et statisk bilde står nederst på midten. Til slutt nummeret i en ring. */
function figErr(img) {
  const f = (img.dataset.f || '').split('|').filter(Boolean), b = img.parentNode;
  if (f.length) { img.dataset.f = f.slice(1).join('|'); if (b) b.classList.add('fg-fb'); img.src = f[0]; }
  else { if (b) b.classList.add('fg-no'); img.remove(); }
}
if (typeof window !== 'undefined') { window.figOk = figOk; window.figErr = figErr; }

/* Henter bildet på forhånd (som preSpr), og måler det som mangler i tabellen, så figEl står riktig med en gang. */
const figPreM = new Map();
function figPre(id, o) {
  o = o || {};
  if (!figOn() || o.sh === 2) return typeof preSpr === 'function' ? preSpr(id, Object.assign({ ani: o.sh === 2 ? 0 : 1 }, o)) : Promise.resolve(false);
  const l = figUrls(id, o), key = l[0]; if (figPreM.has(key)) return figPreM.get(key);
  const mg = o.mega && typeof MEGA !== 'undefined' ? MEGA[o.mega - 1] : null, k = mg ? mg[5] : id;
  const p = new Promise(res => { let i = 0; const im = new Image(); im.onload = () => res(i); im.onerror = () => { i++; if (i < l.length) im.src = l[i]; else res(-1); }; im.src = l[0]; })
    .then(i => i === 0 && /\.gif$/.test(l[0]) && !figNums(k) ? figMeasure(l[0]).then(r => { if (r) figMemSet(k, r.v); return true; }) : i >= 0);
  figPreM.set(key, p); if (figPreM.size > 80) figPreM.delete(figPreM.keys().next().value);
  return p;
}

/* ---------- Regelen ---------- */
/* Ett bilde: boksen rundt pikslene med alfa over 40 og tyngdepunktet. Gir [x0, x1, y0, y1, snitt-x] eller null (tomt bilde). */
function figFrame(d, w, h) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1, sx = 0, n = 0;
  for (let y = 0; y < h; y++) for (let x = 0, i = y * w * 4 + 3; x < w; x++, i += 4) if (d[i] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; sx += x; n++; }
  return n ? [x0, x1, y0, y1, sx / n] : null;
}
/* Alle bildene → tallene [W, H, 2·cx, fot, bw, bh], og hvor langt hvilebildet (det nærmeste midten og foten) står fra dem (rx, ry, i bildepiksler). */
function figRule(F, W, H) {
  const G = F.filter(Boolean); if (!G.length) return null;
  const pr = (f, q) => G.map(f).sort((a, b) => a - b)[Math.floor(q * (G.length - 1))], mid = f => ((f[0] + f[1]) / 2 + f[4]) / 2 + 0.5;
  const cx = pr(mid, 0.5), fot = pr(f => f[3], 0.9), bw = pr(f => f[1] - f[0] + 1, 0.5), bh = pr(f => f[3] - f[2] + 1, 0.5);
  let best = G[0], bd = 1e9; for (const f of G) { const e = Math.abs(mid(f) - cx) + Math.abs(f[3] - fot); if (e < bd) { bd = e; best = f; } }
  return { v: [W, H, Math.round(2 * cx), fot, bw, bh], cx, rx: +(mid(best) - cx).toFixed(2), ry: best[3] - fot, n: G.length, rest: G.indexOf(best) };
}
/* Måler et bilde i siden: alle bildene i animasjonen med ImageDecoder der den finnes, ellers bare det første. Adressen får ?fm=1, så forespørselen går med CORS
   forbi en ugjennomsiktig kopi i sw.js sin bildecache (spr() henter uten CORS). */
async function figMeasure(url) {
  const u = url + (url.indexOf('?') < 0 ? '?' : '&') + 'fm=1', cv = (w, h) => { const c = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d', { willReadFrequently: true })]; };
  if (typeof ImageDecoder === 'function' && /\.gif(\?|$)/.test(u)) {
    try {
      const r = await fetch(u, { mode: 'cors' }); if (!r.ok) throw new Error(r.status);
      const dec = new ImageDecoder({ data: await r.arrayBuffer(), type: 'image/gif' }); await dec.tracks.ready; await dec.completed;
      const N = dec.tracks.selectedTrack.frameCount, F = []; let W = 0, H = 0, g = null;
      for (let i = 0; i < N; i++) { const { image } = await dec.decode({ frameIndex: i }); if (!g) { W = image.displayWidth; H = image.displayHeight; g = cv(W, H)[1]; } g.clearRect(0, 0, W, H); g.drawImage(image, 0, 0); image.close(); F.push(figFrame(g.getImageData(0, 0, W, H).data, W, H)); }
      dec.close(); const R = figRule(F, W, H); if (R) return R;
    } catch (_) {}
  }
  return new Promise(res => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { try { const W = im.naturalWidth, H = im.naturalHeight, g = cv(W, H)[1]; g.drawImage(im, 0, 0); res(figRule([figFrame(g.getImageData(0, 0, W, H).data, W, H)], W, H)); } catch (_) { res(null); } }; im.onerror = () => res(null); im.src = u; });
}

/* ---------- Stjernene (LAYOUT_V2 «Stjernene»; stj() i mock/skjermer.js) ----------
   Ti fasetter som metall. Født = gull, trent = sølv i samme form, shiny = diamant, tom = utskåret plass. Hver stjernetype lages én gang, som et bilde i CSS
   (stjCss), så Box med hundrevis av rader ikke får hundrevis av gradienter.
   Diamanten (Jazz 15.12: «gjør shiny litt mer "diamant farge på" litt mer glinsende»): kald blåhvit i samme slipte form som gull og sølv (lyset oppe til
   venstre), en hvit tavle i midten med kanter ut til tuppene, ild (svake regnbuefarger) i fire fasetter og en hvit kant innenfor den mørkeblå. En rad med
   diamanter glinser rolig: en glans med regnbuekanter går over raden, stjerne for stjerne, og små gnister i tuppene blinker sakte hver for seg (fig.css).
   Med «reduser bevegelse» står glansen stille midt på stjernen og gnistene står tent. Dex-en (.dx-s) beholder diamantene fra før (d0, Jazz likte Dex-en). */
const stjP = (i, r) => { const a = -Math.PI / 2 + i * Math.PI / 5; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]; };
function stjSvg(k) {
  const P = Array.from({ length: 10 }, (_, i) => stjP(i, i % 2 ? 22.5 : 49)), f = p => p.map(n => n.toFixed(1)).join(','), o = P.map(f).join(' ');
  const S = b => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${b}</svg>`;
  if (k === 'm') return S(`<polygon points="${o}" fill="#000"/>`);
  if (k === '-') return S(`<polygon points="${o}" fill="rgba(0,0,0,.42)" stroke="rgba(255,226,178,.34)" stroke-width="5" stroke-linejoin="round"/>`);
  if (k === '*') return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 2 2"><defs><radialGradient id="b"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#dff6ff" stop-opacity=".75"/><stop offset="1" stop-color="#9fe0ff" stop-opacity="0"/></radialGradient></defs><circle r=".62" fill="url(#b)"/><path d="M0 -1C.09 -.16 .16 -.09 1 0C.16 .09 .09 .16 0 1C-.09 .16 -.16 .09 -1 0C-.16 -.09 -.09 -.16 0 -1z" fill="#fff"/></svg>`;
  if (k === 'd') {
    const c = ['#ffffff', '#e2f4ff', '#a9d9fb', '#6fb0e8', '#1f4f93'], ild = { 1: '#ffbfe6', 4: '#b6ffe4', 6: '#ffe9a6', 9: '#d2c2ff' }, tv = [0, 2, 4, 6, 8].map(i => stjP(i, 13));
    return S(`<defs><radialGradient id="t" cx=".4" cy=".36" r=".75"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cdeeff"/></radialGradient></defs>`
      + `<polygon points="${o}" fill="${c[2]}" stroke="${c[4]}" stroke-width="5" stroke-linejoin="round"/>` + P.map((p, i) => {
        const q = P[(i + 1) % 10], a = (i + 0.5) * Math.PI / 5 - Math.PI / 2, l = -(Math.cos(a) * 0.55 + Math.sin(a) * 0.85) + (i % 2 ? -0.34 : 0.34), n = l > 0.75 ? 0 : l > 0.2 ? 1 : l > -0.35 ? 2 : 3, t = `points="50,50 ${f(p)} ${f(q)}"`;
        return `<polygon ${t} fill="${c[n]}"/>` + (ild[i] ? `<polygon ${t} fill="${ild[i]}" opacity=".42"/>` : '');
      }).join('')
      + tv.map((p, j) => `<path d="M${f(p)}L${f(P[2 * j])}" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".6"/>`).join('')
      + `<polygon points="${tv.map(f).join(' ')}" fill="url(#t)" stroke="#fff" stroke-width="1.1" stroke-linejoin="round"/>`
      + `<polygon points="${o}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" opacity=".9"/>`);
  }
  if (k === 'd0') {
    const T = P.map((p, i) => [f(p), f(P[(i + 1) % 10]), f(stjP(i + 0.5, 12)), f(stjP(i - 0.5, 12))]), bx = 26;
    const F = ['rgba(255,255,255,.92)', 'rgba(38,120,240,.5)', 'rgba(255,255,255,.35)', 'rgba(150,90,255,.42)', 'rgba(255,255,255,.75)', 'rgba(30,150,240,.46)', 'rgba(255,170,230,.5)', 'rgba(255,255,255,.6)', 'rgba(70,90,235,.46)', 'rgba(255,255,255,.85)'];
    return S(`<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".2" stop-color="#9beaff"/><stop offset=".4" stop-color="#4fa8ff"/><stop offset=".56" stop-color="#d9c2ff"/><stop offset=".72" stop-color="#ffc4ea"/><stop offset=".86" stop-color="#7fe0ff"/><stop offset="1" stop-color="#fff"/></linearGradient><clipPath id="c"><polygon points="${o}"/></clipPath></defs>`
      + `<polygon points="${o}" fill="url(#a)" stroke="#3f7fe0" stroke-width="6" stroke-linejoin="round"/>`
      + T.map(([p, q, m, n], i) => `<polygon points="${p} ${q} ${m}" fill="${F[i]}"/><polygon points="50,50 ${m} ${n}" fill="${i % 2 ? '#fff' : '#a9e4ff'}"/><polygon points="${p} ${m} ${n}" fill="${F[(i + 5) % 10]}"/>`).join('')
      + `<g clip-path="url(#c)"><path d="M${bx - 22} 104L${bx + 34} -4H${bx + 54}L${bx - 2} 104z" fill="#fff" opacity=".72"/><path d="M${bx + 6} 104L${bx + 62} -4H${bx + 67}L${bx + 11} 104z" fill="#fff" opacity=".6"/></g>`
      + `<polygon points="${o}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>`);
  }
  const c = k === 'g' ? ['#fff3c0', '#ffd463', '#eba92c', '#b97410', '#7c4a08'] : ['#ffffff', '#dfe6f1', '#aeb9cd', '#77839a', '#4b566c'];
  return S(`<polygon points="${o}" fill="${c[2]}" stroke="${c[4]}" stroke-width="5.5" stroke-linejoin="round"/>` + P.map((p, i) => {
    const q = P[(i + 1) % 10], a = (i + 0.5) * Math.PI / 5 - Math.PI / 2, l = -(Math.cos(a) * 0.55 + Math.sin(a) * 0.85) + (i % 2 ? -0.34 : 0.34), n = l > 0.75 ? 0 : l > 0.2 ? 1 : l > -0.35 ? 2 : 3;
    return `<polygon points="50,50 ${f(p)} ${f(q)}" fill="${c[n]}"/>`;
  }).join(''));
}
/* Bildene til stjernene, lagt inn én gang per side (første gang en rad tegnes). Resten av utseendet og bevegelsen står i fig.css. */
let stjOk = 0;
function stjCss() {
  if (stjOk || typeof document === 'undefined' || !document.head) return; stjOk = 1;
  const u = k => `url("data:image/svg+xml,${encodeURIComponent(stjSvg(k))}")`, e = document.createElement('style'), m = u('m');
  e.id = 'fgs-img';
  e.textContent = `.fgs-g{background-image:${u('g')}}.fgs-s{background-image:${u('s')}}.fgs-e{background-image:${u('-')}}.fgs-d{background-image:${u('d')}}.dx-s .fgs-d{background-image:${u('d0')}}`
    + `.fgs-d::before{-webkit-mask-image:${m};mask-image:${m}}.fgs-d::after{background-image:${u('*')}}`;
  document.head.appendChild(e);
}
/* En stjernerad. t = fem tegn (g, s, d, -), s = størrelsen og g = mellomrommet i px. */
function strsEl(t, s, g) {
  stjCss();
  t = String(t == null ? '-----' : t); s = s == null ? 14 : +s; g = g == null ? 2 : +g;
  const n = c => [...t].filter(x => x === c).length, nd = n('d'), b = n('g') + nd, tr = n('s');
  const lab = nd === t.length ? tl('Shiny') : (nd ? tl('Shiny') + ', ' : '') + tl('Born with {b} of 5 stars', { b }) + (tr ? ', ' + tl('{n} with training', { n: b + tr }) : '');
  return `<span class="fgs${nd ? ' fgs-dia' : ''}${s >= 28 ? ' fgs-l' : ''}" style="--s:${s}px;--g:${g}px" role="img" aria-label="${lab}">${[...t].map(c => `<i class="fgs-${c === 'g' || c === 's' || c === 'd' ? c : 'e'}"></i>`).join('')}</span>`;
}
/* t for en Pokémon, som starRow: født = bornStars(m), nå = nowStars(m); shiny (m.sh === 1 og st2On()) = fem diamanter. */
function strsOf(m) {
  if (!m) return '-----';
  if (m.sh === 1 && typeof st2On === 'function' && st2On()) return 'ddddd';
  const b = Math.max(0, Math.min(5, bornStars(m))), n = Math.max(b, Math.min(5, nowStars(m)));
  return 'g'.repeat(b) + 's'.repeat(n - b) + '-'.repeat(5 - n);
}
/* Én stjerne alene. */
const stjEl = (c, s) => strsEl(c === 'g' || c === 's' || c === 'd' ? c : '-', s, 0);

/* Norsk (S.lang = 'no'): bare ord som ikke alt har en oversettelse. */
for (const [k, v] of Object.entries({
  'Shiny': 'Shiny', 'Unknown': 'Ukjent', 'Born with {b} of 5 stars': 'Født med {b} av 5 stjerner', '{n} with training': '{n} med trening'
})) if (LNO[k] == null) LNO[k] = v;
