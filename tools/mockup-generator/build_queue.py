"""Build mock-up batch JSON + send-queue rows for Memphis team agents."""
import json, re, os, io, base64, html, csv, collections
from PIL import Image

T = '/home/claude/memphis/teams'
d = json.load(open(f'{T}/data.json'))
P, D = d['people'], d['details']
L = json.load(open('/mnt/user-data/uploads/Downloads/zh-memphis-leads.json'))
os.makedirs(f'{T}/photos', exist_ok=True)

# Already-emailed addresses and names come from the outreach ledger, never from this file.
SENT_EMAILS = set(json.load(open(os.environ.get('LEDGER_EMAILS', '/dev/null'))) if os.environ.get('LEDGER_EMAILS') else [])
SENT_NAMES = set()
ROLE = re.compile(r'^(info|sales|office|admin|offer|offers|contact|team|hello|support)@|brivity|coordinator', re.I)
NOTPERSON = re.compile(r'\b(group|team|realtors|re/max|company|realty|turnkey)\b|^null\b', re.I)

def san(k): return re.sub(r'[^a-z0-9]+', '-', k.lower()).strip('-')

recs = []
for k in P:
    x = {**P[k], **D[k]}
    x['key'] = san(k); x['screen'] = P[k]['screen']; x['src'] = 'member'
    x['photo_file'] = f"{T}/photos/{san(k)}.jpg"
    recs.append(x)
for slug, v in L['leads'].items():
    if v.get('skip'): continue
    x = dict(v); x['key'] = san(v.get('screen') or slug); x['src'] = 'lead'
    x['team'] = v.get('team') or ''
    pf = f"{T}/photos/{x['key']}.jpg"
    if slug in L['photos'] and not os.path.exists(pf):
        Image.open(io.BytesIO(base64.b64decode(L['photos'][slug]))).convert('RGB').save(pf, quality=92)
    x['photo_file'] = pf; x['profile_slug'] = slug
    recs.append(x)

def fixcase(s):
    s = re.sub(r'\s+', ' ', s or '').strip()
    if s.isupper() or s.islower(): s = s.title()
    return s

def split_name(n):
    n = fixcase(re.sub(r',.*$', '', n))            # drop ", MBA"
    n = re.sub(r'\s+(Sr|Jr|ll|II|III)\.?$', '', n).strip()
    n = re.sub(r'(?<=[a-z])III$', '', n).strip()
    if ' and ' in n.lower():
        parts = n.split(' ')
        return ' '.join(parts[:-1]), parts[-1]
    parts = n.split(' ')
    parts = [p for i, p in enumerate(parts) if not (0 < i < len(parts) - 1 and re.fullmatch(r'[A-Z]\.?', p))]
    first, last = parts[0], ' '.join(parts[1:])
    last = ' '.join(w[0].upper() + w[1:] if w else w for w in last.split(' '))
    return first, last

DEFAULT_TOWNS = ['Memphis', 'Germantown', 'Cordova', 'Bartlett', 'Collierville', 'Arlington', 'Lakeland']
def towns(x):
    t = re.findall(r'text : ([^,]+), TN', x.get('areas', ''))
    out = []
    for a in t + DEFAULT_TOWNS:
        a = a.strip()
        if a and a not in out: out.append(a)
    return out[:7], len(t)

def rd(n):
    n = int(n)
    if n >= 1000: return f"{n // 50 * 50:,}"
    if n >= 100: return str(n // 10 * 10)
    return str(n)

def sentences(t):
    t = re.sub(r'\s+', ' ', t or '').strip()
    return [s.strip() for s in re.split(r'(?<=[.!?])\s+', t) if s.strip()]

BAD = re.compile(r'\d{3}[)\-. ]\s?\d{3}|http|www\.|@|\.com', re.I)
def emlast(s):
    s = s.rstrip()
    m = re.match(r'^(.*\s)(\S+)$', s)
    return f"{m.group(1)}<em>{m.group(2)}</em>" if m else f"<em>{s}</em>"

def esc(s): return html.escape(s or '', quote=False)

BROKER_DOMS = {'kw.com', 'exprealty.com', 'remax.com', 'remax.net', 'compass.com', 'zillow.com', 'linktr.ee', 'facebook.com',
               'instagram.com', 'crye-leike.com', 'century21.com', 'c21.com', 'bhhs.com', 'coldwellbanker.com', 'realtor.com',
               'homes.com', 'linkedin.com', 'youtube.com', 'tiktok.com', 'x.com', 'twitter.com', 'kwmemphis.com'}
def base(u):
    u = re.sub(r'^https?://', '', (u or '').lower()).split('/')[0].split('?')[0]
    p = u.split('.')
    return '.'.join(p[-2:]) if len(p) >= 2 else ''
domcount = collections.Counter(base(r.get('website')) for r in recs if r.get('website'))

batch, queue, skipped = [], [], []
teamidx = collections.Counter()
for x in recs:
    name = x.get('name') or ''
    email = (x.get('email') or '').strip()
    why = None
    if not email: why = 'no email'
    elif email.lower() in SENT_EMAILS or fixcase(name).lower() in SENT_NAMES: why = 'already emailed'
    elif ROLE.search(email): why = 'shared/office inbox'
    elif NOTPERSON.search(name): why = 'team or company profile, not a person'
    elif not os.path.exists(x['photo_file']): why = 'no photo on Zillow'
    tel = x.get('cell') or x.get('bphone') or ''
    if not why and not tel: why = 'no phone'
    if why:
        skipped.append((name, email, why)); continue

    first, last = split_name(name)
    team = fixcase((x.get('team') or '').strip())
    brok = fixcase(x.get('biz') or x.get('brokerage') or '')
    brok = re.sub(r'^.*:\s*', '', brok) or team or 'REALTOR®'
    if team.lower() in (name.lower(), f"{first} {last}".lower()): team = ''
    tw, nreal = towns(x)
    rc = int(x.get('rc') or 0); ra = float(x.get('ra') or 0)
    if rc and ra < 4.5: rc = 0
    sales = int(x.get('sales') or 0)
    yrs = int(x['years']) if str(x.get('years') or '').isdigit() else 0
    i = teamidx[team or brok]; teamidx[team or brok] += 1

    cands = []
    if sales >= 100: cands.append((f"{rd(sales)}+ homes <em>sold.</em>", 'sales'))
    if rc >= 15 and ra >= 4.95: cands.append((f"{rc} five-star <em>reviews.</em>", 'reviews'))
    elif rc >= 15: cands.append((f"{rc} reviews, {ra:.1f} <em>stars.</em>", 'reviews'))
    if yrs >= 10: cands.append((f"{yrs} years of <em>results.</em>", 'years'))
    if not cands:
        generic = [f"Your {tw[0]} <em>REALTOR®.</em>", "Let's get you <em>home.</em>", "Home starts <em>here.</em>",
                   f"{tw[0]}, made <em>simple.</em>"]
        generic = [g for g in generic if len(re.sub('<[^>]+>', '', g)) <= 24] or ["Home starts <em>here.</em>"]
        cands = [(g, 'generic') for g in generic]
    h1, _ = cands[i % len(cands)]

    area_txt = f"{tw[0]}, {tw[1]} and {tw[2]}"
    bits = []
    if yrs >= 2: bits.append(f"{yrs} years in real estate")
    if sales >= 10: bits.append(f"{sales:,} closed sales")
    if bits: sub = f"{' and '.join(bits)}, helping buyers and sellers across {area_txt}."
    elif team: sub = f"Part of {team}, helping buyers and sellers across {area_txt}."
    else: sub = f"Helping buyers and sellers across {area_txt}."
    sub = sub[0].upper() + sub[1:]

    st = []
    if rc > 0: st += [(str(rc), 'Zillow reviews'), (f"{ra:.1f}★", 'average rating')]
    if sales >= 5: st.append((f"{rd(sales)}+" if sales >= 100 else str(sales), 'homes sold'))
    if yrs >= 2: st.append((str(yrs), 'years of experience'))
    if nreal >= 2: st.append((str(nreal), 'areas served'))
    st.append(('TN', 'licensed REALTOR®'))
    st += [(tw[0], 'home base'), ('Buyers', '& sellers')]
    st = st[:3]

    sents = [s for s in sentences(x.get('bio')) if not BAD.search(s)]
    story = next((s for s in sents[:3] if 40 <= len(s) <= 160), None)
    if story:
        rest = [s for s in sents if s != story]
        body = ''
        for s in rest:
            if len(body) + len(s) > 300: break
            body += (' ' if body else '') + s
        story_h = emlast(esc(story))
    else:
        tmpl = [f"Helping {tw[0]} buyers and sellers feel right at home.",
                f"Real estate in {tw[0]} should feel simple. I make sure it does.",
                f"Local knowledge, straight answers, and a smooth move across {tw[0]}."]
        story_h = emlast(esc(tmpl[i % 3])); body = ''
    if not body:
        body = f"{first} is a REALTOR® with {team + ' at ' if team and team != brok else ''}{brok}, working with buyers and sellers across {area_txt}."

    quotes = []
    for r in x.get('revs') or []:
        ss = sentences(r.get('t'))
        q = ''
        for s in ss:
            if len(q) + len(s) > 150: break
            q += (' ' if q else '') + s
        if len(q) < 20: continue
        n = (r.get('n') or '').strip()
        who = f"{n.split()[0].title()} {n.split()[1][0].upper()}." if len(n.split()) >= 2 and n.replace(' ', '').isalpha() else 'Verified client'
        quotes.append([esc(q), who])
    if not quotes: quotes = [["Your client reviews will appear here, pulled straight from Zillow.", "Sample"]]

    a = dict(slug='t-' + x['key'], first=esc(first), last=esc(last), brokerage=esc(brok), tel=tel, email=email,
             photo=x['photo_file'],
             zillow='https://www.zillow.com/profile/' + (x.get('profile_slug') or re.sub(' ', '%20', x['screen'])),
             chip=esc(f"{tw[0]}, {tw[1]} & {tw[2]}"), h1=h1, sub=esc(sub), reviews=str(rc), rating=f"{ra:.1f}" if rc else '5.0',
             stats=[[v, l] for v, l in st], stat3=list(st[-1]), foot=esc(f"{tw[0]} · {tw[1]} · {tw[2]}, TN"),
             story=story_h, body=esc(body), where=esc(f"{tw[0]} and Shelby County"), towns=[esc(t) for t in tw], quotes=quotes)
    if team: a['kicker'] = esc(team)
    if rc == 0:
        a['note'] = esc(f"REALTOR® · {team or brok}")[:60]
        a['badge'] = esc((team or brok)[:30]); a['rwk'] = 'Client reviews'
    batch.append(a)

    if rc >= 10 and ra >= 4.95: det, short = f"your {rc} five-star reviews stood out", f"{rc} five-star reviews"
    elif rc >= 10: det, short = f"your {rc} Zillow reviews stood out", f"{rc} Zillow reviews"
    elif sales >= 50: det, short = f"I saw you've closed {sales:,} sales", f"{sales:,} closed sales"
    elif yrs >= 10: det, short = f"I saw you've been in real estate for {yrs} years", f"{yrs} years in real estate"
    elif rc >= 1: det, short = f"your client reviews stood out", f"your Zillow reviews"
    elif team: det, short = f"saw that you're part of {team}", team
    else: det, short = f"saw that you're with {brok}", brok
    b = base(x.get('website'))
    if not x.get('website'): ws = 'No website'
    elif b in BROKER_DOMS or domcount[b] >= 3: ws = 'Team/brokerage site only'
    else: ws = 'Has own site'
    queue.append(dict(First=first, Last=last, Email=email, Cell=tel, Team=team, Brokerage=brok, Reviews=rc, Sales=sales,
                      Years=yrs or '', WebsiteStatus=ws, Website=x.get('website') or '',
                      Subject=f"{tw[0]} + {short} + Real Estate Web Design",
                      Detail=f"I came across your Zillow profile and {det}.",
                      ImageURL='', Slug=a['slug'], Zillow=a['zillow'], Status='Not sent'))

json.dump(batch, open('/home/claude/batches/mt.json', 'w'), indent=1)
json.dump(queue, open(f'{T}/queue.json', 'w'), indent=1)
json.dump(skipped, open(f'{T}/skipped.json', 'w'), indent=1)
print('build', len(batch), 'skipped', len(skipped))
print(collections.Counter(w for _, _, w in skipped))
for s in skipped: print('  SKIP', s)
print(collections.Counter(q['WebsiteStatus'] for q in queue))
for a, q in list(zip(batch, queue))[:0]: pass
for a in batch: print(f"{a['first']} {a['last']:22}| {re.sub('<[^>]+>','',a['h1']):26}| {a['stats']}")
