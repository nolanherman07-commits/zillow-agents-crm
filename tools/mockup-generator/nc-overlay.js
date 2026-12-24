window.NCR_last = null; window.NCR = (() => {
const RAW = 'https://raw.githubusercontent.com/nolanherman07-commits/zillow-agents-crm/main/tools/mockup-generator/base/';
let CSS = null, JS = null;
const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fixcase = s => { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s === s.toUpperCase() || s === s.toLowerCase()) s = s.replace(/\w\S*/g, w => (w.length <= 3 && w === w.toUpperCase() && /[A-Z]/.test(w) && s.split(' ').length > 1) ? w : w[0].toUpperCase() + w.slice(1).toLowerCase()); return s; };
function splitName(n) {
  n = fixcase(String(n).replace(/,.*$/, ''));
  n = n.replace(/\s+(Sr|Jr|ll|II|III)\.?$/, '').trim();
  let p = n.split(' ');
  p = p.filter((w, i) => !(i > 0 && i < p.length - 1 && /^[A-Z]\.?$/.test(w)));
  const first = p[0], last = p.slice(1).map(w => w ? w[0].toUpperCase() + w.slice(1) : w).join(' ');
  return [first, last];
}
const rd = n => n >= 1000 ? (Math.floor(n / 50) * 50).toLocaleString() : n >= 100 ? String(Math.floor(n / 10) * 10) : String(n);
async function assets() {
  if (CSS) return;
  CSS = (await (await fetch(RAW + 'elite.css')).text()).replace(/url\(fonts\//g, 'url(' + RAW + 'fonts/');
  JS = await (await fetch(RAW + 'elite.js')).text();
}
const SOC = /(^|\.)(kw\.com|exprealty\.com|remax\.(com|net)|compass\.com|zillow\.com|linktr\.ee|facebook\.com|instagram\.com|century21\.com|c21\.com|bhhs\.com|coldwellbanker\.com|coldwellbankerhomes\.com|realtor\.com|homes\.com|linkedin\.com|youtube\.com|tiktok\.com|x\.com|twitter\.com|kwrealty\.com|kellerwilliams\.com|howardhanna\.com|allentate\.com|fonvillemorisey\.com|longandfoster\.com|redfin\.com|era\.com|sothebysrealty\.com|bit\.ly|pinterest\.com|threads\.net|movoto\.com|trulia\.com)$/i;
const dom = u => { u = String(u || '').toLowerCase().replace(/^https?:\/\//, '').split(/[/?#]/)[0]; const p = u.split('.'); return p.length >= 2 ? p.slice(-2).join('.') : ''; };


const FIRMS = [["DASH Carolina", "\\bdash\\b", "#5989B2", "#FFFFFF", "#8FB3D3", "#3F6E96"], ["Keller Williams", "keller[\\s-]*williams|\\bkw\\b", "#B40101", "#FFFFFF", "#E8474C", "#B40101"], ["RE/MAX", "re/?max", "#DC1C2E", "#FFFFFF", "#5B8DEF", "#003DA5"], ["Coldwell Banker", "coldwell", "#1F69FF", "#FFFFFF", "#6FA0FF", "#012169"], ["Compass", "compass", "#FFFFFF", "#000000", "#FFFFFF", "#000000"], ["eXp Realty", "\\bexp\\b|exp realty", "#19469D", "#FFFFFF", "#699ABD", "#19469D"], ["Better Homes and Gardens Real Estate", "better homes|bhgre", "#4C8C2B", "#FFFFFF", "#7BC24F", "#4C8C2B"], ["Century 21", "century\\s*21|\\bc21\\b", "#BEAF87", "#252526", "#BEAF87", "#252526"], ["Berkshire Hathaway HomeServices", "berkshire|bhhs", "#670038", "#FFFFFF", "#E7D9C3", "#670038"], ["Realty ONE Group", "realty one", "#FFC72C", "#000000", "#FFC72C", "#000000"], ["Crye-Leike", "crye[- ]?leike", "#C8102E", "#FFFFFF", "#F06A75", "#C8102E"], ["Sotheby's International Realty", "sotheby", "#002349", "#FFFFFF", "#C29B40", "#002349"], ["Engel & Völkers", "engel\\s*(&|and)\\s*v", "#E4002B", "#FFFFFF", "#FF6B7F", "#000000"], ["Weichert", "weichert", "#FFD100", "#000000", "#FFD100", "#000000"], ["Redfin", "redfin", "#A02021", "#FFFFFF", "#E5676B", "#A02021"], ["Howard Hanna", "howard hanna|allen tate", "#00703C", "#FFFFFF", "#FFC72C", "#00703C"], ["Corcoran", "corcoran", "#FFFFFF", "#000000", "#FFFFFF", "#000000"], ["Elam Real Estate", "\\belam real estate", "#B5282E", "#FFFFFF", "#D37E82", "#B5282E"], ["Benchmark Realty", "bench\\w*ark", "#4B626E", "#FFFFFF", "#93A1A8", "#4B626E"], ["Bryan Realty Group", "bryan realty", "#2A592D", "#FFFFFF", "#95AC96", "#2A592D"], ["Emmett Baird Realty", "emmett baird", "#020066", "#FFFFFF", "#9A99C2", "#020066"]];
const NEU = {"primary": "#1F3A5F", "text": "#FFFFFF", "highlight": "#9FB8D9", "dark": "#1F3A5F"};
const hx = h => { h = h.replace('#',''); if (h.length===3) h = h.split('').map(c=>c+c).join(''); return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)); };
const toHex = a => '#' + a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const lum = h => { const c = hx(h).map(v=>{v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055,2.4);}); return .2126*c[0]+.7152*c[1]+.0722*c[2]; };
const mix = (h, w, t) => { const a = hx(h), b = hx(w); return toHex(a.map((v,i)=>v+(b[i]-v)*t)); };
function colorsFor(names, brand) {
  const txt = names.filter(Boolean).join(' | ');
  for (const [k, re, P, T, H, D] of FIRMS) if (new RegExp(re, 'i').test(txt)) return { firm: k, P, T, H, D, src: 'firm' };
  if (brand && /^#[0-9a-f]{6}$/i.test(brand) && !/^#(eff3f9|ffffff|000000|f4f4f4)$/i.test(brand)) {
    const L = lum(brand); let H = brand; let t = 0; while (lum(H) < .30 && t < 1) { t += .1; H = mix(brand, '#ffffff', t); }
    const D = L > .45 ? '#17161a' : brand;
    return { firm: 'zillow-brand:' + brand, P: brand, T: L > .45 ? '#000000' : '#FFFFFF', H, D, src: 'zillow' };
  }
  return { firm: 'neutral', P: NEU.primary, T: NEU.text, H: NEU.highlight, D: NEU.dark, src: 'neutral' };
}

async function pull(slug) {
  const r = await fetch('/profile/' + slug, { credentials: 'include' });
  const h = await r.text();
  if (r.status !== 200 || /captcha|px-captcha|Press &amp; Hold|perimeterx/i.test(h.slice(0, 20000))) return { stop: 'HTTP ' + r.status + (/captcha/i.test(h) ? ' captcha' : '') };
  const doc = new DOMParser().parseFromString(h, 'text/html'); const nd = doc.querySelector('#__NEXT_DATA__');
  if (!nd) return { stop: 'no NEXT_DATA (sign-in or block?)' };
  return { pp: JSON.parse(nd.textContent).props.pageProps };
}

function build(pp, q, idx) {
  // q = [i, slug, team, market]
  const d = pp.displayUser || {}, PI = pp.professionalInformation || [];
  const term = t => PI.find(x => x.term === t);
  const name = d.name || '';
  const flags = [];
  if (/\band\b|&|\bteam\b|\bgroup\b/i.test(name)) flags.push('multi/team name');
  const [first, last] = splitName(name);
  const email = String(d.email || '').trim();
  const ph = d.phoneNumbers || {}; const cell = ph.cell || ph.business || ph.brokerage || (term('Cell phone') || {}).description || '';
  let brok = fixcase((term('Broker address') || {}).lines?.[0] || d.businessName || '');
  let team = fixcase(q[2] || '');
  if (!team || team.toLowerCase() === brok.toLowerCase() || team.toLowerCase() === name.toLowerCase() || team.toLowerCase() === (first + ' ' + last).toLowerCase()) team = '';
  if (!brok) brok = team || 'REALTOR®';
  const photo = /photos\.zillowstatic\.com\/(fp|h_)/.test(d.profilePhotoSrc || '') && !/default|no-photo|placeholder|anonymous/i.test(d.profilePhotoSrc) ? d.profilePhotoSrc : '';
  const rat = d.ratings || {}; let rc = +rat.count || 0; const ra = +rat.average || 0; if (rc && ra < 4.5) rc = 0;
  const sales = +((pp.pastSales || {}).total) || 0;
  const mk = String(q[3] || '').split(',').map(s => s.trim()).filter(Boolean);
  const ST = q[5] || 'NC', DEF = q[6] || ['Raleigh', 'Cary', 'Wilmington'], stRe = new RegExp(', ' + ST + '$');
  const sa = (pp.serviceAreas || []).map(x => String(x.text || '')).filter(t => stRe.test(t)).map(t => t.replace(stRe, '').split(',')[0].trim());
  const tw = []; for (const t of mk.concat(sa, DEF)) if (t && !tw.includes(t)) tw.push(t);
  const links = ((term('Websites') || {}).links || []).map(l => dom(l.url)).filter(Boolean);
  const own = links.filter(x => !SOC.test(x));
  const ws = !links.length ? 'No website' : own.length ? 'Has own site' : 'Team/brokerage site only';
  // headline
  const c = [];
  if (sales >= 100) c.push(`${rd(sales)}+ homes <em>sold.</em>`);
  if (rc >= 15 && ra >= 4.95) c.push(`${rc} five-star <em>reviews.</em>`); else if (rc >= 15) c.push(`${rc} reviews, ${ra.toFixed(1)} <em>stars.</em>`);
  if (!c.length) { const g = [`Your ${tw[0]} <em>REALTOR®.</em>`, "Let's get you <em>home.</em>", "Home starts <em>here.</em>", `${tw[0]}, made <em>simple.</em>`].filter(x => x.replace(/<[^>]+>/g, '').length <= 24); c.push(...(g.length ? g : ["Home starts <em>here.</em>"])); }
  const h1 = c[idx % c.length];
  const area = `${tw[0]}, ${tw[1]} and ${tw[2]}`;
  let sub = sales >= 10 ? `${sales.toLocaleString()} closed sales, helping buyers and sellers across ${area}.` : team ? `Part of ${team}, helping buyers and sellers across ${area}.` : `Helping buyers and sellers across ${area}.`;
  let st = [];
  if (rc > 0) st.push([String(rc), rc === 1 ? 'Zillow review' : 'Zillow reviews'], [ra.toFixed(1) + '★', 'average rating']);
  if (sales >= 5) st.push([sales >= 100 ? rd(sales) + '+' : String(sales), 'homes sold']);
  if (sa.length >= 2) st.push([String(sa.length), 'areas served']);
  st.push([ST, 'licensed REALTOR®'], [tw[0], 'home base'], ['Buyers', '& sellers']); st = st.slice(0, 3);
  const note = rc ? `${ra.toFixed(1)} on Zillow · ${rc} review${rc === 1 ? '' : 's'}` : `REALTOR® · ${team || brok}`.slice(0, 60);
  // email detail
  let det, short;
  if (rc >= 10 && ra === 5) { det = `your ${rc} five-star reviews stood out.`; short = `${rc} five-star reviews`; }
  else if (rc >= 10) { det = `your ${rc} Zillow reviews stood out.`; short = `${rc} Zillow reviews`; }
  else if (sales >= 50) { det = `I saw you've closed ${sales.toLocaleString()} sales.`; short = `${sales.toLocaleString()} closed sales`; }
  else if (rc >= 1) { det = `your client reviews stood out.`; short = `your Zillow reviews`; }
  else if (team) { det = `saw that you're part of ${team}.`; short = team; }
  else { det = `saw that you're with ${brok}.`; short = brok; }
  const gq = pp.graphQLData || {};
  const premium = gq.isPremium === true;
  const bc = ((gq.premiumAgentHeader || {}).businessCard || {});
  const col = colorsFor([brok, (bc.companyInfo || {}).name, q[4] || ''], bc.brandColor);
  if (!premium) flags.push('not Zillow Preferred');
  if (!photo) flags.push('no photo');
  if (!email) flags.push('no email');
  if (!cell) flags.push('no phone');
  return { premium, col, first, last, name, email, cell, brok, team, photo, rc, ra, sales, tw, ws, own, h1, sub, st, note, det, short, flags };
}

function page(a) {
  const n = `${a.first} ${a.last}`, kb = a.team || a.brok;
  const plain = a.h1.replace(/<[^>]+>/g, '');
  const two = '<style>.trace-line{top:22%}.cta-card .cta-face img{object-position:center 4%}' + (plain.length > 18 ? '.hero h1{font-size:clamp(3rem,5.9vw,5.4rem)}' : '') + '</style>';
  const c = a.col, rgb = hx(c.H).join(',');
  const COL = `<style>:root{--accent:${c.P};--accent-soft:${c.H}}em{color:${c.H}}.nav-logo.wordmark em{color:${c.D}}.pill.solid,.nav-cta{background:${c.P}!important;border-color:${c.P}!important;color:${c.T}!important}.chip i{background:${c.H}}.cta-card .cta-note b{color:${c.H}}</style>`;
  const SHOT = '<style>*,*::before,*::after{animation-delay:0s!important;animation-duration:.01s!important}.curtain,.scroll-cue,.cursor-glow{display:none!important}.reveal{opacity:1!important;transform:none!important}.split-words .w>span{transform:none!important;animation:none!important}html,body{overflow:hidden!important}.trace-line::after{animation:none!important;left:69%!important}::-webkit-scrollbar{display:none}</style>';
  const stat = ([v, l]) => `<li><b>${esc(v)}</b>${esc(l)}</li>`;
  const mq = a.tw.slice(0, 7); const marq = mq.map((t, i) => `<span>${i % 2 ? '<em>' + esc(t) + '</em>' : esc(t)}</span><i>✦</i>`).join('').repeat(2);
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><style>${CSS.replace(/rgba\(247,141,45/g, 'rgba(' + rgb)}</style>${two}${COL}${SHOT}</head><body>
<div class="curtain" aria-hidden="true"><span class="cur-name">${esc(n)}</span></div><div class="cursor-glow" aria-hidden="true"></div>
<header class="nav-wrap"><nav class="nav-pill"><a href="#top" class="nav-logo wordmark">${esc(a.first)} <em>${esc(a.last)}</em></a><a href="#about">About</a><a href="#top">Buying?</a><a href="#top">Selling?</a><a href="#top">Relocating?</a><a href="#reviews">Reviews</a></nav><a href="#contact" class="nav-cta">Let's talk</a>
<nav class="tabbar" aria-label="Pages"><a href="#about">About</a><a href="#top">Buying?</a><a href="#top">Selling?</a><a href="#reviews">Reviews</a><a href="#contact">Contact</a></nav></header>
<section class="hero" id="top"><div class="frame"><div class="photo-bg" style="background-image:url('${RAW}images/city-night.jpg')"></div>
<div class="fog f1"></div><div class="fog f2"></div><div class="fog f3"></div><div class="shade"></div>
<div class="trace-line" aria-hidden="true"><span class="chip"><i></i> Serving ${esc(a.tw[0])}, ${esc(a.tw[1])} &amp; ${esc(a.tw[2])}</span></div>
<div class="hero-copy"><p class="kicker">${esc(n)} · REALTOR® · ${esc(kb)}</p><h1 class="split-words">${a.h1}</h1><p class="hero-sub">${esc(a.sub)}</p>
<div class="hero-btns big"><a class="pill light" href="#contact">Talk to ${esc(a.first)}</a><a class="pill" href="#contact">What's my home worth?</a></div></div>
<ul class="hero-stats">${a.st.map(stat).join('')}</ul>
<aside class="glass-card cta-card"><div class="cta-face"><img id="hs" src="${a.photo}" alt=""><span>${esc(n)} · REALTOR®</span></div>
<h3>Thinking about a move? <em>Let's talk.</em></h3><p>Free 15-minute call. Straight answers, no pressure.</p>
<a class="pill solid" href="#">Call ${esc(a.first)} · ${esc(a.cell)}</a><span class="cta-note"><b>★★★★★</b> ${esc(a.note)}</span></aside>
<div class="scroll-cue"><span></span></div></div></section>
<div class="marquee" aria-hidden="true"><div class="track">${marq}</div></div>
<section class="statement" id="about"><div class="wrap"><p>&nbsp;</p></div></section>
<script>${JS}<\/script></body></html>`;
}

function clear() { document.getElementById('ncr-ov')?.remove(); }
async function show(a) {
  await assets(); clear();
  const s = window.NCR_S || 0.8; if (innerWidth < Math.round(1440*s) || innerHeight < Math.round(900*s)) throw new Error('viewport too small ' + innerWidth + 'x' + innerHeight);
  const box = document.createElement('div'); box.id = 'ncr-ov';
  box.style.cssText = `position:fixed;left:0;top:0;width:${innerWidth}px;height:${innerHeight}px;background:#000;z-index:2147483647;overflow:hidden`;
  const f = document.createElement('iframe');
  f.style.cssText = `position:absolute;left:0;top:0;width:1440px;height:900px;border:0;zoom:${s};background:#fff`;
  f.srcdoc = page(a); box.appendChild(f); document.body.appendChild(box);
  await new Promise(r => f.onload = r);
  const fd = f.contentDocument; await fd.fonts.ready;
  const img = fd.getElementById('hs');
  if (img && !img.complete) await new Promise(r => { img.onload = img.onerror = r; setTimeout(r, 8000); });
  await sleep(2600);
  // keep a long "Call {First} · {phone}" button (and the photo above it) inside the card
  const card = fd.querySelector('.cta-card'), btn = fd.querySelector('.cta-card .pill.solid');
  if (card && btn) {
    const W = fd.defaultView, cs = W.getComputedStyle(card);
    const inner = card.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    let fs = parseFloat(W.getComputedStyle(btn).fontSize), n = 0;
    while (btn.getBoundingClientRect().width > inner + 0.5 && n++ < 14) { fs *= 0.96; btn.style.fontSize = fs + 'px'; if (n > 3) btn.style.letterSpacing = '.03em'; }
    if (n) await sleep(150);
  }
  const k = fd.querySelector('.nav-logo'); const trunc = k && k.scrollWidth > k.clientWidth + 1;
  return { s, w: Math.round(1440 * s), h: Math.round(900 * s), imgOk: !!(img && img.naturalWidth), iw: img ? img.naturalWidth : 0, trunc };
}

async function run(q, idx) {
  // q = [i, slug, team, market]
  if (localStorage.ncrStop) { clear(); return 'STOPPED|' + q[0] + '|' + localStorage.ncrStop; }
  const done = JSON.parse(localStorage.ncrDone || '{}');
  await sleep(3000 + Math.random() * 1500);
  const p = await pull(q[1]);
  if (p.stop) { clear(); localStorage.ncrStop = p.stop; return 'STOP|' + q[0] + '|' + p.stop; }
  const a = build(p.pp, q, idx); NCR_last = a;
  let v = {};
  if (a.photo && a.premium) v = await show(a); else clear();
  if (v.trunc) a.flags.push('name truncated');
  if (a.photo && !v.imgOk) a.flags.push('photo failed to load');
  const line = [q[0], a.email, a.first, a.last, a.team ? a.brok : a.brok, a.ws, a.own.join(' '), a.tw[0], a.short, a.det, a.rc, a.ra, a.sales, a.flags.join(';'), v.w + 'x' + v.h, v.iw, a.col.firm].join('|');
  done[q[0]] = line; localStorage.ncrDone = JSON.stringify(done);
  localStorage.ncrCount = (+localStorage.ncrCount || 0) + 1;
  return line;
}

async function scan(list, idx0) {
  const out = [];
  for (let k = 0; k < list.length; k++) {
    const q = list[k];
    if (localStorage.ncrStop) { out.push('STOPPED|' + localStorage.ncrStop); break; }
    if (localStorage['ncrA_' + q[0]]) { const a = JSON.parse(localStorage['ncrA_' + q[0]]); out.push(q[0] + '|' + (a.premium ? 'P' : 'N') + '|' + (a.photo ? 'ph' : 'noph') + '|cached'); continue; }
    await sleep(3000 + Math.random() * 1500);
    const p = await pull(q[1]);
    localStorage.ncrCount = (+localStorage.ncrCount || 0) + 1;
    if (p.stop) { localStorage.ncrStop = p.stop; out.push('STOP|' + q[0] + '|' + p.stop); break; }
    const a = build(p.pp, q, idx0 + k);
    localStorage['ncrA_' + q[0]] = JSON.stringify(a);
    out.push(q[0] + '|' + (a.premium ? 'P' : 'N') + '|' + (a.photo ? 'ph' : 'noph') + '|' + a.flags.join(';'));
  }
  return out.join('\n') + '\nreq=' + localStorage.ncrCount;
}
async function render(id) {
  const a = JSON.parse(localStorage['ncrA_' + id]);
  const c2 = colorsFor([a.brok, a.team], null); if (c2.src === 'firm') a.col = c2;
  let v = {};
  if (a.photo && a.premium) v = await show(a); else clear();
  if (v.trunc) a.flags.push('name truncated');
  if (a.photo && a.premium && !v.imgOk) a.flags.push('photo failed to load');
  return [id, a.email, a.first, a.last, a.brok, a.ws, a.own.join(' '), a.tw[0], a.short, a.det, a.rc, a.ra, a.sales, a.flags.join(';'), v.w + 'x' + v.h, v.iw, a.col.firm].join('|');
}
// Background scan (poll window.NCR_bg / localStorage): list = [[key, slug, team, market, extra, ST, DEF], ...]
// Hard cap by localStorage[capKey] (running count of Zillow profile requests for the day).
function scanBg(list, pre, capKey, cap) {
  window.NCR_bg = { state: 'run', i: 0, n: list.length, last: '' };
  (async () => {
    for (let k = 0; k < list.length; k++) {
      const q = list[k]; NCR_bg.i = k;
      if (localStorage.ncrStopDay) { NCR_bg.state = 'STOPPED ' + localStorage.ncrStopDay; return; }
      if (localStorage[pre + q[0]]) continue;
      if ((+localStorage[capKey] || 0) >= cap) { NCR_bg.state = 'CAP'; return; }
      await sleep(3000 + Math.random() * 1500);
      localStorage[capKey] = (+localStorage[capKey] || 0) + 1;
      let p; try { p = await pull(q[1]); } catch (e) { p = { stop: 'fetch error ' + e.message }; }
      if (p.stop === 'HTTP 404') { localStorage[pre + q[0]] = JSON.stringify({ gone: true, premium: false, flags: ['profile not found (404)'] }); NCR_bg.last = q[0] + ' 404'; continue; }
      if (p.stop) { localStorage.ncrStopDay = new Date().toISOString().slice(0, 10) + ' ' + p.stop + ' at ' + q[0]; NCR_bg.state = 'STOP ' + p.stop; return; }
      const a = build(p.pp, q, k);
      localStorage[pre + q[0]] = JSON.stringify(a);
      NCR_bg.last = q[0] + (a.premium ? ' P' : ' N');
    }
    NCR_bg.i = list.length; NCR_bg.state = 'done';
  })();
  return 'started ' + list.length;
}
async function renderKey(pre, key, hint) {
  // hint = brokerage name from the queue sheet, for agents whose Zillow broker line is a team or person name
  const a = JSON.parse(localStorage[pre + key]);
  const c2 = colorsFor([a.brok, a.team, hint || ''], null); if (c2.src === 'firm') a.col = c2;
  let v = {};
  if (a.photo && a.premium) v = await show(a); else clear();
  const f = []; if (v.trunc) f.push('name truncated'); if (a.photo && a.premium && !v.imgOk) f.push('photo failed');
  return [key, a.first, a.last, a.brok, a.tw[0], a.rc, a.ra, a.sales, a.col.firm, (v.w || 0) + 'x' + (v.h || 0), 'img' + (v.iw || 0), f.join(';')].join('|');
}
return { run, clear, build, pull, show, assets, scan, render, scanBg, renderKey, colorsFor };
})(); 'ok'
