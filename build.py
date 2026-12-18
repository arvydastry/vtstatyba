#!/usr/bin/env python3
"""VT Statyba demo: surinkimas.   Naudojimas: python3 build.py

src/pages/*.html + src/partials/*.html  ->  *.html projekto saknyje

Sablonu zymes:
  {{> dalis}}            src/partials/dalis.html (arba .svg)
  {{i:vardas}}           Phosphor ikona is src/partials/icons.svg ({{i:vardas klase}} su papildoma klase)
  {{logo}}               logotipas (src/partials/logo.html)
  {{gen:vardas [arg]}}   Python generuojamas blokas is src/data/site.json (zr. GEN)
  {{kintamasis}}         reiksme is puslapio <!--meta {...}--> bloko arba site.json "company"
  {{icons}}              ikonu rinkinys, i ji patenka tik puslapyje panaudotos ikonos
Tik standartine Python biblioteka.
"""
import hashlib, html, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / 'src'
SITE = json.loads((SRC / 'data/site.json').read_text('utf-8'))
MEDIA = json.loads((SRC / 'data/media.json').read_text('utf-8')) if (SRC / 'data/media.json').exists() else {'photos': [], 'videos': []}
ALT = {p['file']: p.get('alt', '') for p in MEDIA.get('photos', [])}
ALT.update({f'{p["id"]}-{i}': p['title'] for p in SITE['projects'] for i in range(1, 6)})       # tikros objektu nuotraukos
E = html.escape
CATS = {c['key']: c['label'] for c in SITE['categories']}
STATUS = {'igyvendinami': 'Įgyvendinamas', 'igyvendinti': 'Įgyvendintas'}
PAGE = {'key': ''}


def icon(name, cls=''):
    return f'<svg class="ic{" " + cls if cls else ""}" aria-hidden="true" focusable="false"><use href="#i-{name}"/></svg>'


def partial(name):
    for ext in ('.html', '.svg'):
        p = SRC / 'partials' / f'{name}{ext}'
        if p.exists():
            return p.read_text('utf-8')
    raise SystemExit(f'nera dalies: {name}')


def webp_w(f):
    """WebP plotis is failo antrastes (VP8 arba VP8X)."""
    h = f.read_bytes()[:30]
    return int.from_bytes(h[24:27], 'little') + 1 if h[12:16] == b'VP8X' else int.from_bytes(h[26:28], 'little') & 0x3fff


def photo(slot):
    """Kelias be pletinio: tikros objektu nuotraukos guli img/objektai, asociatyvios (Pexels) img/photos."""
    o = f'assets/img/objektai/{slot}'
    return o if (ROOT / f'{o}.webp').exists() else f'assets/img/photos/{slot}'


def img(slot, alt=None, sm=False, cls='', lazy=True, sizes=None):
    """Nuotrauka su dviem dydziais (pilnas iki 1800 px ir -sm 820 px)."""
    a = E(ALT.get(slot, '') if alt is None else alt)
    p = photo(slot)
    src = f'{p}{"-sm" if sm else ""}.webp'
    srcset = ''
    if sizes:
        w = [webp_w(ROOT / f'{p}{x}.webp') for x in ('-sm', '')]
        srcset = f' srcset="{p}-sm.webp {w[0]}w, {p}.webp {w[1]}w" sizes="{sizes}"' if w[0] < w[1] else ''
    return (f'<img{" class=" + chr(34) + cls + chr(34) if cls else ""} src="{src}"{srcset} alt="{a}"'
            f'{" loading=" + chr(34) + "lazy" + chr(34) if lazy else ""} decoding="async">')


def video(slot, cls='', poster=True):
    """Fono video: plakatas yra pirmasis kadras, src kraunamas tik priartejus (main.js)."""
    p = f' poster="assets/video/{slot}.webp"' if poster else ''
    return (f'<video{" class=" + chr(34) + cls + chr(34) if cls else ""} muted loop playsinline preload="none"{p} '
            f'data-src="assets/video/{slot}.mp4" data-autoplay aria-hidden="true"></video>')


def card_poster(slot):
    f = f'assets/video/{slot}-card.webp'
    return f if (ROOT / f).exists() else f'assets/video/{slot}.webp'


def btn(label, href, cls='btn--blue', attrs='', ic='arrow-up-right'):
    return (f'<a class="btn {cls}" href="{href}"{(" " + attrs) if attrs else ""}><span class="btn__t" data-t="{E(label)}"><span>{E(label)}</span></span>'
            f'<span class="btn__i">{icon(ic)}</span></a>')


# ---------------------------------------------------------------- navigacija
def gen_nav(_=None):
    out = []
    for n in SITE['nav']:
        on = ' is-current' if n['key'] == PAGE['key'] or (n['key'] == 'paslaugos' and PAGE['key'] == 'slepetuves') else ''
        aria = (' aria-current="page"' if n['key'] == PAGE['key'] else ' aria-current="true"') if on else ''
        if n.get('mega'):
            out.append(f'<li class="nav__i has-mega{on}" data-mega><a class="nav__a" href="{n["href"]}"{aria} aria-haspopup="true" aria-expanded="false">{E(n["label"])}{icon("caret-down", "nav__car")}</a></li>')
        elif n.get('sub'):
            sub = ''.join(f'<li><a href="{s["href"]}">{E(s["label"])}{icon("arrow-right")}</a></li>' for s in n['sub'])
            out.append(f'<li class="nav__i has-sub{on}" data-sub><a class="nav__a" href="{n["href"]}"{aria} aria-haspopup="true" aria-expanded="false">{E(n["label"])}{icon("caret-down", "nav__car")}</a><ul class="nav__sub">{sub}</ul></li>')
        else:
            out.append(f'<li class="nav__i{on}"><a class="nav__a" href="{n["href"]}"{aria}>{E(n["label"])}</a></li>')
    return '\n'.join(out)


def gen_mnav(_=None):
    out = []
    for i, n in enumerate(SITE['nav']):
        on = ' is-current' if n['key'] == PAGE['key'] else ''
        subs = n.get('sub') or ([{'href': s.get('href', f'paslaugos.html#{s["slug"]}'), 'label': s['name']} for s in SITE['services']] if n.get('mega') else [])
        sub = ''
        if subs:
            sub = '<ul class="mnav__sub">' + ''.join(f'<li><a href="{s["href"]}">{E(s["label"])}</a></li>' for s in subs) + '</ul>'
        out.append(f'<li class="mnav__i{on}" style="--i:{i}"><a href="{n["href"]}"><span class="mnav__n">0{i + 1}</span>{E(n["label"])}</a>{sub}</li>')
    return '\n'.join(out)


def svc_href(s):
    return s.get('href') or f'paslaugos.html#{s["slug"]}'


def gen_mega(_=None):
    out = []
    for i, s in enumerate(SITE['services']):
        badge = f'<span class="mega__badge">{E(s["badge"])}</span>' if s.get('badge') else ''
        out.append(f'''<a class="mega__item" href="{svc_href(s)}" style="--i:{i}">
  <span class="mega__thumb"><img src="{card_poster(s['video'])}" alt="" loading="lazy" decoding="async"></span>
  <span class="mega__txt"><span class="mega__n">{s['n']}</span><span class="mega__name">{E(s['short'])}{badge}</span></span>
  {icon('arrow-up-right', 'mega__go')}
</a>''')
    return '\n'.join(out)


def gen_service_links(_=None):
    return '\n'.join(f'<li><a href="{svc_href(s)}">{E(s["short"])}</a></li>' for s in SITE['services'])


# ---------------------------------------------------------------- formos
def gen_form(prefix='f'):
    p = prefix
    opts = ''.join(f'<option>{E(s["name"])}</option>' for s in SITE['services'])
    return f'''<form class="form" data-form novalidate>
  <div class="form__grid">
    <div class="fld"><input id="{p}-name" name="name" type="text" autocomplete="name" placeholder=" " required><label for="{p}-name">Vardas, pavardė *</label></div>
    <div class="fld"><input id="{p}-org" name="org" type="text" autocomplete="organization" placeholder=" "><label for="{p}-org">Įmonė ar įstaiga</label></div>
    <div class="fld"><input id="{p}-tel" name="tel" type="tel" autocomplete="tel" placeholder=" " required><label for="{p}-tel">Telefonas *</label></div>
    <div class="fld"><input id="{p}-mail" name="email" type="email" autocomplete="email" placeholder=" " required><label for="{p}-mail">El. paštas *</label></div>
    <div class="fld fld--sel fld--w"><select id="{p}-svc" name="type" required><option value="" selected disabled hidden></option>{opts}<option>Kita</option></select><label for="{p}-svc">Paslauga *</label>{icon('caret-down')}</div>
    <div class="fld fld--w"><input id="{p}-place" name="place" type="text" placeholder=" "><label for="{p}-place">Objekto vieta (miestas, adresas)</label></div>
    <div class="fld fld--w"><textarea id="{p}-msg" name="msg" rows="3" placeholder=" "></textarea><label for="{p}-msg">Trumpai apie darbus, terminus, plotą</label></div>
  </div>
  <label class="chk"><input type="checkbox" name="ok" required><span class="chk__b">{icon('check')}</span><span>Sutinku, kad mano duomenys būtų naudojami atsakyti į užklausą.</span></label>
  <div class="form__foot">
    <button class="btn btn--blue" type="submit" data-magnet><span class="btn__t" data-t="Siųsti užklausą"><span>Siųsti užklausą</span></span><span class="btn__i">{icon('paper-plane-tilt')}</span></button>
    <span class="form__note">{icon('lock-key')}Duomenis naudojame tik atsakymui</span>
  </div>
  <div class="form__ok" aria-live="polite">{icon('check')}<strong>Ačiū! Užklausa gauta.</strong><span>Netrukus su jumis susisieksime.</span></div>
</form>'''


# ---------------------------------------------------------------- pradzia
def gen_svc_cards(_=None):
    out = []
    for i, s in enumerate(SITE['services']):
        feat = ' svc--feat' if i == 0 else ''
        badge = f'<span class="svc__badge">{E(s["badge"])}</span>' if s.get('badge') else ''
        items = ''.join(f'<li>{E(x[0].upper() + x[1:])}</li>' for x in s['items'][:3])
        out.append(f'''<a class="svc{feat}" href="{svc_href(s)}" data-svc data-rv style="--d:{(i % 3) * 0.07:.2f}s" data-cursor="Plačiau">
  <span class="svc__media">
    <img src="{card_poster(s['video'])}" alt="" loading="lazy" decoding="async">
    <video muted loop playsinline preload="none" data-src="assets/video/{s['video']}.mp4" aria-hidden="true"></video>
  </span>
  <span class="svc__shade"></span>
  <span class="svc__corners" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
  <span class="svc__top"><span class="svc__n">{s['n']}</span>{badge}<span class="svc__ic">{icon(s['icon'])}</span></span>
  <span class="svc__body">
    <span class="svc__name">{E(s['name'])}</span>
    <span class="svc__lead">{E(s['lead'])}</span>
    <ul class="svc__list">{items}</ul>
    <span class="svc__go">Plačiau {icon('arrow-right')}</span>
  </span>
</a>''')
    out.append(f'''<div class="svc svc--cta on-dark" data-rv style="--d:.14s">
  <span class="svc__corners" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
  <span class="svc__top"><span class="svc__n">10</span><span class="svc__ic">{icon('chats-circle')}</span></span>
  <span class="svc__body">
    <span class="svc__name">Neradote reikiamų darbų?</span>
    <span class="svc__lead">Aprašykite objektą – įvertinsime, ką galime atlikti patys, o ką koordinuosime kaip generalinis rangovas.</span>
    <span class="svc__btns">{btn('Gauti pasiūlymą', 'kontaktai.html#forma', 'btn--white', 'data-quote')}<a class="link link--light" href="tel:+37067365489">{icon('phone')}+370 673 65489</a></span>
  </span>
</div>''')
    return '\n'.join(out)


def proj_attrs(p):
    return f'data-cat="{p["cat"]}" data-status="{p["status"]}" data-pid="{p["id"]}"'


def gen_hprojects(_=None):
    out = []
    feat = [p for p in SITE['projects'] if p.get('featured')]
    for i, p in enumerate(feat):
        st = f'<span class="tag tag--live">{icon("hourglass-medium")}Įgyvendinamas</span>' if p['status'] == 'igyvendinami' else ''
        out.append(f'''<article class="hp" data-hp {proj_attrs(p)} tabindex="0" role="button" aria-label="{E(p['title'])}" data-cursor="Peržiūrėti">
  <div class="hp__media"><div class="hp__img" data-hp-img>{img(p['photo'], alt=p['title'], sizes='(max-width: 820px) 86vw, 46vw')}</div></div>
  <div class="hp__meta"><span class="hp__n num">{i + 1:02d}</span><span class="tag">{E(CATS[p['cat']])}</span>{st}</div>
  <h3 class="hp__t">{E(p['title'])}</h3>
  <p class="hp__c">{icon('map-pin')}{E(p['place'])}</p>
</article>''')
    return '\n'.join(out)


def gen_clients(_=None):
    items = ''.join(f'<span class="cli__w">{E(c)}</span><span class="cli__x" aria-hidden="true">{icon("plus")}</span>' for c in SITE['clients'])
    return f'<div class="cli__g">{items}</div><div class="cli__g" aria-hidden="true">{items}</div>'


def gen_kin(_=None):
    words = SITE['marquee']
    items = ''.join(f'<span class="kin__w{" kin__w--o" if i % 2 else ""}">{E(w)}</span><span class="kin__sep" aria-hidden="true">{icon("vt")}</span>' for i, w in enumerate(words))
    return f'<div class="kin__g">{items}</div><div class="kin__g" aria-hidden="true">{items}</div>'


def gen_reasons(_=None):
    out = []
    n = len(SITE['reasons'])
    for i, r in enumerate(SITE['reasons']):
        out.append(f'''<article class="stk" style="--i:{i}" data-stk>
  <div class="stk__card">
    <div class="stk__dim" data-stk-dim></div>
    <span class="stk__n num">0{i + 1}<small>/0{n}</small></span>
    <div class="stk__ic">{icon(r['icon'])}</div>
    <h3 class="stk__t">{E(r['title'])}</h3>
    <p class="stk__p">{E(r['text'])}</p>
  </div>
</article>''')
    return '\n'.join(out)


def gen_certs(_=None):
    out = []
    for i, c in enumerate(SITE['certs']):
        out.append(f'''<article class="cert" data-tilt="7" data-rv style="--d:{i * 0.06:.2f}s">
  <span class="cert__glare" aria-hidden="true"></span>
  <span class="cert__ic">{icon(c['icon'])}</span>
  <span class="cert__code">{E(c['code'])}</span>
  <h3 class="cert__name">{E(c['name'])}</h3>
  {f'<span class="cert__by">{E(c["by"])}</span>' if c['by'] else '<span class="cert__by cert__by--muted">Įmonės atestatas</span>'}
  <svg class="cert__seal" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="38"/></svg>
</article>''')
    return '\n'.join(out)


def gen_news_cards(arg='3'):
    out = []
    byid = {n['id']: n for n in SITE['news']}
    lst = [byid[k] for k in SITE.get('home_news', [])] or SITE['news'][:int(arg)]
    for i, n in enumerate(lst[:int(arg)]):
        out.append(f'''<a class="nw" href="naujienos.html#{n['id']}" data-rv style="--d:{i * 0.08:.2f}s" data-cursor="Skaityti">
  <span class="nw__media">{img(n['photo'], sm=True)}</span>
  <span class="nw__date">{icon('calendar-blank')}{E(n['date_lt'])}</span>
  <span class="nw__t">{E(n['title'])}</span>
  <span class="nw__go">Skaityti {icon('arrow-right')}</span>
</a>''')
    return '\n'.join(out)


# ---------------------------------------------------------------- vidiniai puslapiai
def gen_svc_sections(_=None):
    out = []
    for i, s in enumerate(SITE['services']):
        if s.get('href'):                                       # slėptuvės turi atskirą puslapį: čia tik santrauka
            body = f'''<p class="lead">{E(s['lead'])}</p>
      <ul class="sv__list sv__list--check">{''.join(f'<li>{icon("check")}<span>{E(x)}</span></li>' for x in s['items'])}</ul>
      <div class="sv__btns">{btn('Apie slėptuves plačiau', s['href'])}{btn('Užklausa', 'kontaktai.html#forma', 'btn--line', 'data-quote data-type="' + E(s['name']) + '"', 'arrow-right')}</div>'''
        else:
            intro = f'<p class="sv__intro">{E(s["intro"])}</p>' if s.get('intro') else ''
            label = s.get('label', 'Darbų sritys:')
            if s.get('todo'):
                intro += f'<p class="sv__todo">{icon("info")}Demo: originalioje svetainėje šis skyrius dar ruošiamas, todėl sąrašas preliminarus.</p>'
            body = f'''<p class="lead">{E(s['lead'])}</p>{intro}
      <h3 class="sv__lbl">{label}</h3>
      <ul class="sv__list">{''.join(f'<li><span class="sv__dot"></span><span>{E(x[0].upper() + x[1:])}</span></li>' for x in s['items'])}</ul>
      <div class="sv__btns">{btn('Teirautis dėl paslaugos', 'kontaktai.html#forma', 'btn--blue', 'data-quote data-type="' + E(s['name']) + '"')}</div>'''
        flip = ' sv--flip' if i % 2 else ''
        out.append(f'''<section class="sv{flip}" id="{s['slug']}" aria-labelledby="sv-{s['slug']}">
  <div class="sv__media" data-cursor="{E(s['short'])}">
    <div class="sv__frame" data-reveal>
      {video(s['video'], 'sv__vid')}
      <span class="sv__corners" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    </div>
    <span class="sv__num num" aria-hidden="true">{s['n']}</span>
  </div>
  <div class="sv__body">
    <div class="sv__head"><span class="sv__ic">{icon(s['icon'])}</span><span class="eyebrow">Paslauga {s['n']}</span></div>
    <h2 class="h2 sv__t" id="sv-{s['slug']}" data-split>{E(s['name'])}</h2>
    <div data-rv>{body}</div>
  </div>
</section>''')
    return '\n'.join(out)


def gen_svc_jump(_=None):
    return '\n'.join(f'<a href="#{s["slug"]}"><span class="num">{s["n"]}</span>{E(s["short"])}</a>' for s in SITE['services'])


def gen_filters(_=None):
    counts = {}
    for p in SITE['projects']:
        counts[p['cat']] = counts.get(p['cat'], 0) + 1
    cat = [f'<button type="button" class="flt__b is-on" data-f-cat="all" aria-pressed="true">Visi <span class="num">{len(SITE["projects"])}</span></button>']
    for c in SITE['categories']:
        cat.append(f'<button type="button" class="flt__b" data-f-cat="{c["key"]}" aria-pressed="false">{E(c["label"])} <span class="num">{counts.get(c["key"], 0)}</span></button>')
    return '\n'.join(cat)


def gen_pgrid(_=None):
    out = []
    for i, p in enumerate(SITE['projects']):
        live = p['status'] == 'igyvendinami'
        st = f'<span class="tag tag--live">{icon("hourglass-medium")}Įgyvendinamas</span>' if live else f'<span class="tag tag--done">{icon("check")}Įgyvendintas</span>'
        client = f'<p class="pc__cl">{icon("buildings")}{E(p["client"])}</p>' if p['client'] else ''
        out.append(f'''<article class="pc" data-pc {proj_attrs(p)} tabindex="0" role="button" aria-label="{E(p['title'])}" data-cursor="Peržiūrėti" style="--i:{i}">
  <div class="pc__media">{img(p['photo'], alt=p['title'], sm=True)}<span class="pc__corners" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="pc__zoom">{icon('arrows-out-simple')}</span></div>
  <div class="pc__meta"><span class="tag">{E(CATS[p['cat']])}</span>{st}</div>
  <h3 class="pc__t">{E(p['title'])}</h3>
  <p class="pc__pl">{icon('map-pin')}{E(p['place'])}</p>
  {client}
</article>''')
    return '\n'.join(out)


def gen_projects_json(_=None):
    data = {p['id']: {'title': p['title'], 'full': p['full'], 'client': p['client'], 'place': p['place'],
                      'cat': CATS[p['cat']], 'status': STATUS[p['status']], 'work': p['work'], 'photo': photo(p['photo']) + '.webp'} for p in SITE['projects']}
    return '<script type="application/json" id="projects-data">' + json.dumps(data, ensure_ascii=False).replace('</', '<\\/') + '</script>'


def gen_search_json(_=None):
    idx = [{'t': s['name'], 'u': svc_href(s), 'k': 'Paslauga', 'x': s['lead']} for s in SITE['services']]
    idx += [{'t': p['title'], 'u': f'projektai.html#{p["id"]}', 'k': 'Projektas', 'x': p['place'] + ' ' + p['client'] + ' ' + p['full']} for p in SITE['projects']]
    idx += [{'t': n['title'], 'u': f'naujienos.html#{n["id"]}', 'k': 'Naujiena', 'x': n['lead']} for n in SITE['news']]
    idx += [{'t': 'Kontaktai ir rekvizitai', 'u': 'kontaktai.html', 'k': 'Puslapis', 'x': 'adresas telefonas el. paštas rekvizitai'},
            {'t': 'Atestatai ir sertifikatai', 'u': 'apie-mus.html#atestatai', 'k': 'Puslapis', 'x': 'ISO 9001 14001 45001 atestatas'}]
    return '<script type="application/json" id="search-data">' + json.dumps(idx, ensure_ascii=False).replace('</', '<\\/') + '</script>'


def gen_news_list(_=None):
    out = []
    for i, n in enumerate(SITE['news']):
        body = ''.join(f'<p>{E(x)}</p>' for x in n['body'])
        src = f'<p class="art__src">Šaltinis: {E(n["source"])}</p>' if n.get('source') else ''
        out.append(f'''<article class="art" id="{n['id']}" data-acc data-rv>
  <div class="art__media">{img(n['photo'], sm=True)}</div>
  <div class="art__body">
    <span class="art__date">{icon('calendar-blank')}{E(n['date_lt'])}</span>
    <h2 class="art__t">{E(n['title'])}</h2>
    <p class="art__lead">{E(n['lead'])}</p>
    {f'<div class="art__more" data-acc-panel id="{n["id"]}-txt"><div class="art__in">{body}{src}</div></div>' if body else ''}
    {f'<button class="link art__btn" type="button" data-acc-btn aria-expanded="false" aria-controls="{n["id"]}-txt"><span class="art__open">Skaityti visą</span><span class="art__close">Suskleisti</span>{icon("caret-down")}</button>' if body else ''}
  </div>
</article>''')
    return '\n'.join(out)


def gen_values(_=None):
    out = []
    for i, v in enumerate(SITE['values']):
        out.append(f'<article class="val" data-rv style="--d:{i * 0.06:.2f}s"><span class="val__n num">0{i + 1}</span><h3 class="val__k">{E(v["key"])}</h3><p>{E(v["text"])}</p></article>')
    return '\n'.join(out)


def gen_people(_=None):
    out = []
    for i, p in enumerate(SITE['people']):
        name = f'<strong class="ppl__n">{E(p["name"])}</strong>' if p['name'] else ''
        mail = f'<a href="mailto:{p["email"]}">{icon("envelope-simple")}{p["email"]}</a>' if p['email'] else ''
        out.append(f'''<article class="ppl" data-rv style="--d:{i * 0.07:.2f}s">
  <span class="ppl__role">{E(p['role'])}</span>{name}
  <a href="tel:{p['href']}">{icon('phone')}{p['phone']}</a>{mail}
</article>''')
    return '\n'.join(out)


GEN = {'nav': gen_nav, 'mnav': gen_mnav, 'mega': gen_mega, 'service_links': gen_service_links, 'form': gen_form,
       'svc_cards': gen_svc_cards, 'hprojects': gen_hprojects, 'clients': gen_clients, 'kin': gen_kin, 'reasons': gen_reasons,
       'certs': gen_certs, 'news_cards': gen_news_cards, 'svc_sections': gen_svc_sections, 'svc_jump': gen_svc_jump,
       'filters': gen_filters, 'pgrid': gen_pgrid, 'projects_json': gen_projects_json, 'search_json': gen_search_json,
       'news_list': gen_news_list, 'values': gen_values, 'people': gen_people}


# ---------------------------------------------------------------- surinkimas
def render(text, meta, depth=0):
    if depth > 6:
        raise RuntimeError('per gilus iterpimas')
    text = re.sub(r'\{\{>\s*([\w-]+)\s*\}\}', lambda m: render(partial(m.group(1)), meta, depth + 1), text)
    text = re.sub(r'\{\{gen:([\w_]+)(?:\s+([\w-]+))?\}\}', lambda m: GEN[m.group(1)](m.group(2)) if m.group(2) else GEN[m.group(1)](), text)
    text = re.sub(r'\{\{img:([\w-]+)(?:\s+(sm))?\}\}', lambda m: img(m.group(1), sm=bool(m.group(2))), text)
    text = re.sub(r'\{\{vid:([\w-]+)(?:\s+([\w -]+))?\}\}', lambda m: video(m.group(1), (m.group(2) or '').strip()), text)
    text = re.sub(r'\{\{alt:([\w-]+)\}\}', lambda m: E(ALT.get(m.group(1), '')), text)
    text = re.sub(r'\{\{i:([\w-]+)(?:\s+([\w -]+))?\}\}', lambda m: icon(m.group(1), m.group(2) or ''), text)
    text = re.sub(r'\{\{logo\}\}', lambda m: partial('logo').strip(), text)
    text = re.sub(r'\{\{(\w+)\}\}', lambda m: str(meta[m.group(1)]) if m.group(1) in meta else m.group(0), text)
    return text


def sprite(page_html):
    used = set(re.findall(r'#i-([\w-]+)', page_html))
    for js in (ROOT / 'assets/js').glob('*.js'):                # ikonos, kurias kuria skriptai (modalas, paieska)
        used |= set(re.findall(r'#i-([\w-]+)', js.read_text('utf-8')))
    src = partial('icons')
    syms = {m.group(1): m.group(0) for m in re.finditer(r'<symbol id="i-([\w-]+)".*?</symbol>', src, re.S)}
    missing = used - set(syms)
    if missing:
        raise SystemExit(f'nera ikonu: {sorted(missing)}')
    return ('<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">'
            + ''.join(syms[n] for n in sorted(used)) + '</svg>')


def versioned(page_html):
    """Prie CSS ir JS nuorodu prideda ?v=<turinio santrauka>, kad po atnaujinimo narsykle neimtu senu failu is podelio."""
    def add(m):
        f = ROOT / m.group(2)
        if not f.exists():
            return m.group(0)
        return f'{m.group(1)}="{m.group(2)}?v={hashlib.md5(f.read_bytes()).hexdigest()[:8]}"'
    return re.sub(r'(href|src)="(assets/(?:css|js)/[^"?#]+\.(?:css|js))"', add, page_html)


def check_media(page_html, name):
    miss = sorted({m for m in re.findall(r'(?<![\w-])(?:src|data-src|poster)="(assets/(?:img|video)/[^"?#]+)"', page_html) if not (ROOT / m).exists()}
                  | {m for m in re.findall(r'(assets/img/(?:photos|objektai)/[\w-]+\.webp) \d+w', page_html) if not (ROOT / m).exists()})
    if miss:
        print(f'  {name}: truksta {len(miss)} failu, pvz. {miss[:4]}')


NB = '\u00a0'


def nbsp(page_html):
    """Teksto mazguose (ne zymose, ne script/style) sujungia tai, kas neturi luztis: „g. 43“, skaiciu grupes, „43 m.“, „+370 ...“."""
    def fix(s):
        s = re.sub(r'\b(g|pr|al|k|sen|mstl)\. (\d)', lambda m: f'{m.group(1)}.{NB}{m.group(2)}', s)
        s = re.sub(r'(\d) (?=\d{3}\b)', lambda m: m.group(1) + NB, s)
        s = re.sub(r'(\d) (Eur|€|m\.|d\.|kV|MW|V|cm|m²|%)', lambda m: f'{m.group(1)}{NB}{m.group(2)}', s)
        s = re.sub(r'\+370 (\d+) (\d+)', lambda m: f'+370{NB}{m.group(1)}{NB}{m.group(2)}', s)
        s = re.sub(r'LT-(\d{5})', lambda m: f'LT\u2011{m.group(1)}', s)
        return s
    parts = re.split(r'(<script\b.*?</script>|<style\b.*?</style>|<[^>]+>)', page_html, flags=re.S)
    return ''.join(x if (x.startswith('<') or not x.strip()) else fix(x) for x in parts)


def build():
    for p in sorted((SRC / 'pages').glob('*.html')):
        raw = p.read_text('utf-8')
        m = re.match(r'\s*<!--meta\s*(\{.*?\})\s*-->', raw, re.S)
        meta = dict(SITE['company'])
        meta.update(json.loads(m.group(1)) if m else {})
        body = raw[m.end():] if m else raw
        meta.setdefault('page', p.stem)
        PAGE['key'] = meta['page']
        for k in ('bodyclass', 'scripts', 'preload'):
            meta.setdefault(k, '')
        out = render(partial('layout').replace('{{content}}', body), meta)
        out = out.replace('{{icons}}', sprite(out))
        out = nbsp(out)
        out = versioned(out)
        left = re.findall(r'\{\{[^}]+\}\}', out)
        if left:
            raise SystemExit(f'{p.name}: neisspresta {sorted(set(left))[:6]}')
        (ROOT / p.name).write_text(out, 'utf-8')
        print(f'{p.name:18s} {len(out) / 1024:.0f} KB')
        check_media(out, p.name)


if __name__ == '__main__':
    build()
