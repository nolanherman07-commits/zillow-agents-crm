import os, sys, re, shutil, subprocess, hashlib, json
from PIL import Image
BASE='/home/claude/karl'; OUT='/home/claude/sites'; SH='/home/claude/shots'
A=json.load(open(sys.argv[1])); tag=os.path.basename(sys.argv[1]).split('.')[0]
def card(q, hidden=False):
    return '<figure class="rw-card"%s><div class="rw-stars">★★★★★</div><blockquote>“%s”</blockquote><figcaption><b>%s</b> · Zillow</figcaption></figure>' % (' aria-hidden="true"' if hidden else '', q[0], q[1])
def stat(v,l,t='li'):
    return f'<{t}><b>{v}</b>{l if t=="li" else "<span>"+l+"</span>"}</{t}>'
SHOT='<style>*,*::before,*::after{animation-delay:0s!important;animation-duration:.01s!important}.curtain,.scroll-cue,.cursor-glow{display:none!important}.reveal{opacity:1!important;transform:none!important}.split-words .w>span{transform:none!important;animation:none!important}</style></head>'
res=[]
for a in A:
    d=f"{OUT}/{a['slug']}"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d+'/images')
    for f in ('elite.css','elite.js'): shutil.copy(f'{BASE}/{f}', d)
    shutil.copytree(f'{BASE}/fonts', d+'/fonts'); shutil.copy(f'{BASE}/images/city-night.jpg', d+'/images')
    im=Image.open(a['photo']).convert('RGB'); im=im.resize((im.width*3,im.height*3), Image.LANCZOS); im.save(d+'/images/headshot.jpg', quality=92)
    f1=a['first']; last=a['last']; n=f"{f1} {last}"; tel='+1'+''.join(c for c in a['tel'] if c.isdigit())
    rating=a.get('rating','5.0'); rev=a['reviews']
    stats=[tuple(x) for x in a['stats']] if a.get('stats') else [(rev,'Zillow reviews'),(rating+'★','average rating'),tuple(a['stat3'])]
    counters=[(v,l.capitalize()) for v,l in stats]+([tuple(a['stat4'])] if a.get('stat4') else [])
    badge=a.get('badge', f"{rev} reviews · {rating}★"); rwk=a.get('rwk', f"{rating} on Zillow · {rev} reviews")
    note=a.get('note', f"{rating} on Zillow · {rev} reviews")
    qs=a['quotes']; cols=''
    for c in range(5):
        q4=[qs[(c+i)%len(qs)] for i in range(4)]
        cols+='<div class="rw-col rw-c%d"><div class="rw-track">%s%s</div></div>'%(c,''.join(card(q) for q in q4),''.join(card(q,True) for q in q4))
    mq=a['towns'][:7]
    marq=''.join('<span>%s</span><i>✦</i>'%(t if i%2==0 else '<em>%s</em>'%t) for i,t in enumerate(mq))*2
    plain=re.sub('<[^>]+>','',a['h1'])
    two='<style>.trace-line{top:22%}.cta-card .cta-face img{object-position:center 4%}'+('.hero h1{font-size:clamp(3rem,5.9vw,5.4rem)}' if len(plain)>18 else '')+'</style>'
    kb=a.get('kicker', a['brokerage'])
    page=f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="robots" content="noindex, nofollow" />
<title>{n}, REALTOR® | {a['brokerage']} (mock-up)</title>
<meta name="description" content="Mock-up home page for {n}, REALTOR® with {a['brokerage']}." />
<link rel="stylesheet" href="elite.css" />{two}
</head>
<body>
<div class="curtain" aria-hidden="true"><span class="cur-name">{n}</span></div>
<div class="cursor-glow" aria-hidden="true"></div>
<header class="nav-wrap">
  <nav class="nav-pill"><a href="#top" class="nav-logo wordmark">{f1} <em>{last}</em></a><a href="#about">About</a><a href="#top">Buying?</a><a href="#top">Selling?</a><a href="#top">Relocating?</a><a href="#reviews">Reviews</a></nav>
  <a href="#contact" class="nav-cta">Let's talk</a>
  <nav class="tabbar" aria-label="Pages"><a href="#about">About</a><a href="#top">Buying?</a><a href="#top">Selling?</a><a href="#reviews">Reviews</a><a href="#contact">Contact</a></nav>
</header>
<section class="hero" id="top">
  <div class="frame">
    <div class="photo-bg" style="background-image:url('images/city-night.jpg')"></div>
    <div class="fog f1"></div><div class="fog f2"></div><div class="fog f3"></div><div class="shade"></div>
    <div class="trace-line" aria-hidden="true"><span class="chip"><i></i> Serving {a['chip']}</span></div>
    <div class="hero-copy">
      <p class="kicker">{n} · REALTOR® · {kb}</p>
      <h1 class="split-words">{a['h1']}</h1>
      <p class="hero-sub">{a['sub']}</p>
      <div class="hero-btns big"><a class="pill light" href="#contact">Talk to {f1}</a><a class="pill" href="#contact">What's my home worth?</a></div>
    </div>
    <ul class="hero-stats">{''.join(stat(v,l) for v,l in stats)}</ul>
    <aside class="glass-card cta-card">
      <div class="cta-face"><img src="images/headshot.jpg" alt="{n}" /><span>{n} · REALTOR®</span></div>
      <h3>Thinking about a move? <em>Let's talk.</em></h3>
      <p>Free 15-minute call. Straight answers, no pressure.</p>
      <a class="pill solid" href="tel:{tel}">Call {f1} · {a['tel']}</a>
      <span class="cta-note"><b>★★★★★</b> {note}</span>
    </aside>
    <div class="scroll-cue"><span></span></div>
  </div>
</section>
<div class="marquee" aria-hidden="true"><div class="track">{marq}</div></div>
<section class="statement" id="about">
  <div class="wrap st-grid">
    <div class="st-photo reveal"><div class="kb"><img src="images/headshot.jpg" alt="{n}" /></div><span class="tag-glass">{badge}</span></div>
    <div>
      <p class="eyebrow reveal">Meet {f1}</p>
      <h2 class="words home-story">{a['story']}</h2>
      <p class="body reveal">{a['body']}</p>
      <p class="body reveal" style="margin-top:-1rem"><a class="pill solid" href="#contact">Talk to {f1}</a></p>
      <div class="counters reveal">{''.join(stat(v,l,'div') for v,l in counters)}</div>
    </div>
  </div>
</section>
<section class="rw" id="reviews" aria-label="Client reviews">
  <div class="rw-head">
    <div class="rw-kick">★★★★★ <span>{rwk}</span></div>
    <h2>Don't take <em>my</em> word for it.</h2>
    <p>Real reviews from buyers and sellers across {a['where']}.</p>
    <a href="{a['zillow']}" target="_blank" rel="noopener">Read all reviews on Zillow →</a>
  </div>
  <div class="rw-stage"><div class="rw-grid">{cols}</div></div>
</section>
<section class="contact" id="contact">
  <div class="frame small">
    <div class="still-bg" style="background-image:url('images/city-night.jpg')"></div><div class="shade"></div>
    <div class="c-copy">
      <img class="c-face" src="images/headshot.jpg" alt="{n}" />
      <h2>Ready when <em>you</em> are.</h2>
      <p>Call, text, or email. I respond fast.</p>
      <div class="hero-btns center">
        <a class="pill solid" href="tel:{tel}">Call {a['tel']}</a><a class="pill light" href="sms:{tel}">Text {f1}</a>
        <a class="pill" href="mailto:{a['email']}">Email {f1}</a>
      </div>
    </div>
  </div>
</section>
<footer class="foot">
  <div class="wrap foot-grid">
    <a href="#top" class="nav-logo wordmark" style="padding:0;background:none">{f1} <em>{last}</em></a>
    <p>{n}, REALTOR® · {a['brokerage']}<br />{a.get('foot', ' · '.join(a['towns'][:3])+', NC')}</p>
    <div class="soc"><a href="#about">About</a><a href="#reviews">Reviews</a><a href="#contact">Contact</a></div>
    <div class="soc"><a href="{a['zillow']}" target="_blank" rel="noopener">Zillow</a></div>
  </div>
  <div class="wrap foot-areas"><span>Areas I serve</span>{''.join('<a href="#top">%s</a>'%t for t in a['towns'])}</div>
  <div class="wrap fine eho-line"><span>Design mock-up prepared for {n} · Equal Housing Opportunity · REALTOR®</span></div>
</footer>
<script src="elite.js"></script>
</body>
</html>'''
    open(d+'/index.html','w').write(page); open(d+'/shot.html','w').write(page.replace('</head>',SHOT))
    png=f"{SH}/{a['slug']}.png"
    subprocess.run(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--window-size=1440,900','--virtual-time-budget=6000',f'--screenshot={png}',f'file://{d}/shot.html'],capture_output=True)
    jpg=f"{SH}/{a['slug']}-mockup.jpg"; Image.open(png).convert('RGB').save(jpg, quality=88); os.remove(png)
    res.append(dict(slug=a['slug'], name=n, first=f1, email=a['email'], jpg=jpg, sha=hashlib.sha256(open(jpg,'rb').read()).hexdigest()))
json.dump(res, open(f'{SH}/{tag}-manifest.json','w'), indent=1)
ims=[Image.open(r['jpg']).resize((800,500)) for r in res]
for k in range(0,len(ims),4):
    part=ims[k:k+4]; s=Image.new('RGB',(1600,500*((len(part)+1)//2)))
    for i,im in enumerate(part): s.paste(im,((i%2)*800,500*(i//2)))
    s.save(f'{SH}/{tag}-sheet{k//4}.jpg', quality=85)
for r in res: print(r['slug'], r['email'], r['sha'])
