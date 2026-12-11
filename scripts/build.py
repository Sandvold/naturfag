#!/usr/bin/env python3
"""Bygger alle sidene fra src/ til ferdige HTML-filer, og lager sitemap.xml.

    python3 scripts/build.py            # bygg (skriver filer)
    python3 scripts/build.py --check    # feiler hvis de ferdige filene ikke er oppdatert (for CI)

Ikke rediger index.html, 8-trinn/index.html osv. for hånd: de overskrives.
Rediger i src/ (pages.json, layout.html, header/footer, pages/*.html) eller assets/.
"""
import hashlib, html, json, os, sys, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')


def read(*p):
    with open(os.path.join(ROOT, *p), encoding='utf8') as f:
        return f.read()


def ver(path):
    return hashlib.md5(open(os.path.join(ROOT, path), 'rb').read()).hexdigest()[:8]


def out_file(page_path):
    return page_path.lstrip('/') if page_path.endswith('.html') else page_path.lstrip('/') + 'index.html'


def esc(s):
    return html.escape(s, quote=True)


def crumbs_html(page):
    cr = page.get('crumbs')
    if not cr:
        return ''
    parts = ['<a href="/">Naturfag</a>']
    for name, href in cr:
        parts.append(f'<a href="{href}">{esc(name)}</a>' if href else f'<span aria-current="page">{esc(name)}</span>')
    return '    <nav class="crumbs" aria-label="Brødsmulesti">' + ' <span class="sep" aria-hidden="true">›</span> '.join(parts) + '</nav>'


def jsonld(cfg, page):
    site = cfg['site']
    graph = []
    if page['path'] == '/':
        graph.append({'@type': 'WebSite', 'name': cfg['name'], 'url': site + '/', 'inLanguage': 'nb'})
    if page.get('crumbs'):
        items = [{'@type': 'ListItem', 'position': 1, 'name': 'Naturfag', 'item': site + '/'}]
        for i, (name, href) in enumerate(page['crumbs'], 2):
            items.append({'@type': 'ListItem', 'position': i, 'name': name, 'item': site + (href or page['path'])})
        graph.append({'@type': 'BreadcrumbList', 'itemListElement': items})
    if page.get('schema'):
        s = dict(page['schema']); s['url'] = site + page['path']; s['description'] = page['description']
        graph.append(s)
    if not graph:
        return ''
    data = {'@context': 'https://schema.org', '@graph': graph}
    return '  <script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + '</script>\n'


def radial_map(m):
    """Temaer rundt midten (uten undertema-tråder). Hele boksen er en lenke."""
    import math
    n = len(m['topics']); H = 600; cx, cy, rx, ry = 500, H / 2, 310, 215
    start = -90 + (180 / n if n % 2 == 0 else 0)
    px = lambda v: f'{v / 10:.2f}%'
    py = lambda v: f'{v / H * 100:.2f}%'
    paths, nodes, lis = [], [], []
    nodes.append(f'<div class="tn center" style="left:{px(cx)};top:{py(cy)};width:{px(210)}"><b>{esc(m["center"]["name"])}</b><small>{esc(m["center"]["short"])}</small></div>')
    for i, t in enumerate(m['topics']):
        a = math.radians(start + i * 360 / n)
        x, y = cx + rx * math.cos(a), cy + ry * math.sin(a)
        paths.append(f'<path d="M{cx},{cy} L{x:.0f},{y:.0f}"/>')
        soon = '<small class="snart">Kommer snart</small>' if t['soon'] else ''
        cls = 'tn topic' + (' soon' if t['soon'] else '')
        nodes.append(f'<a class="{cls}" href="{t["href"]}" style="left:{px(x)};top:{py(y)};width:{px(340)}"><b>{esc(t["name"])}</b><small>{esc(t["short"])}</small>{soon}</a>')
        lis.append(f'<li><a class="t" href="{t["href"]}"><b>{esc(t["name"])}</b> <span>{esc(t["short"])}</span></a></li>')
    svg = f'<svg viewBox="0 0 1000 {H}" preserveAspectRatio="none" aria-hidden="true">' + ''.join(paths) + '</svg>'
    return (f'<div class="tree-map" style="--tc:{m["color"]};aspect-ratio:1000/{H}" role="group" aria-label="{esc(m["label"])}">{svg}' + ''.join(nodes) + '</div>\n'
            f'      <ul class="tree-list" style="--tc:{m["color"]}" aria-label="{esc(m["label"])}">' + ''.join(lis) + '</ul>')


def tree_map(name):
    """Tankekart (venstre mot høyre) fra src/maps/<name>.json. Barn-noder lenker rett til undersider/dyplenker."""
    m = json.loads(read('src', 'maps', name + '.json'))
    has_kids = any(t['children'] for t in m['topics'])
    if not has_kids:
        return radial_map(m)
    rowh = 64 if has_kids else 104
    rows = []  # y-sentre
    ty = []
    y = rowh / 2 + 20
    for t in m['topics']:
        k = max(1, len(t['children']))
        rh = rowh if t['children'] else max(rowh, 96)   # temaer uten undertemaer trenger plass til forklaringen
        ys = [y + i * rh for i in range(k)]
        if not t['children']: ys = [y + (rh - rowh) / 2]
        t['_ys'] = ys if t['children'] else []
        ty.append(sum(ys) / len(ys)); y += k * rh
    H = y + 20
    cx, tx, lx = 135, (440 if has_kids else 600), 830
    cw, tw, lw = 220, 290, 210
    cy = (ty[0] + ty[-1]) / 2
    px = lambda v: f'{v / 10:.2f}%'
    py = lambda v: f'{v / H * 100:.2f}%'
    paths, nodes, lis = [], [], []
    def curve(x1, y1, x2, y2):
        mx = (x1 + x2) / 2
        return f'<path d="M{x1:.0f},{y1:.0f} C{mx:.0f},{y1:.0f} {mx:.0f},{y2:.0f} {x2:.0f},{y2:.0f}"/>'
    nodes.append(f'<div class="tn center" style="left:{px(cx)};top:{py(cy)};width:{px(cw)}"><b>{esc(m["center"]["name"])}</b><small>{esc(m["center"]["short"])}</small></div>')
    for t, yy in zip(m['topics'], ty):
        cls = 'tn topic' + (' soon' if t['soon'] else '')
        paths.append(curve(cx + cw / 2, cy, tx - tw / 2, yy))
        soon = '<small class="snart">Kommer snart</small>' if t['soon'] else ''
        nodes.append(f'<a class="{cls}" href="{t["href"]}" style="left:{px(tx)};top:{py(yy)};width:{px(tw)}"><b>{esc(t["name"])}</b><small>{esc(t["short"])}</small>{soon}</a>')
        sub = ''
        for c, cy2 in zip(t['children'], t['_ys']):
            paths.append(curve(tx + tw / 2, yy, lx - lw / 2, cy2))
            nodes.append(f'<a class="tn leaf" href="{c["href"]}" style="left:{px(lx)};top:{py(cy2)};width:{px(lw)}">{esc(c["name"])}</a>')
            sub += f'<li><a href="{c["href"]}">{esc(c["name"])}</a></li>'
        lis.append(f'<li><a class="t" href="{t["href"]}"><b>{esc(t["name"])}</b> <span>{esc(t["short"])}</span></a>' + (f'<ul>{sub}</ul>' if sub else '') + '</li>')
    svg = f'<svg viewBox="0 0 1000 {H:.0f}" preserveAspectRatio="none" aria-hidden="true">' + ''.join(paths) + '</svg>'
    return (f'<div class="tree-map" style="--tc:{m["color"]};aspect-ratio:1000/{H:.0f}" role="group" aria-label="{esc(m["label"])}">{svg}' + ''.join(nodes) + '</div>\n'
            f'      <ul class="tree-list" style="--tc:{m["color"]}" aria-label="{esc(m["label"])}">' + ''.join(lis) + '</ul>')


def _slug_tag(s):
    import re as _re
    s = s.lower().strip()
    s = s.replace('æ', 'ae').replace('ø', 'o').replace('å', 'a')
    return _re.sub(r'[^a-z0-9-]+', '-', s).strip('-')


def _clean_text(s):
    import re as _re
    return _re.sub(r'\s+', ' ', html.unescape(_re.sub(r'<[^>]+>', ' ', s))).strip()


def build_search_index(cfg):
    """Bygger kompakt søkeindeks (tittel, lenke, kategori, beskrivelse, #tagger) fra hele nettstedet."""
    import re as _re
    items = []
    seen = set()

    def add(title, url, cat, desc='', tags=()):
        title = _clean_text(title)
        desc = _clean_text(desc)[:150]
        if not title or not url:
            return
        key = (url, title.lower())
        if key in seen:
            return
        seen.add(key)
        tag_set = []
        def push_tag(raw):
            t = _clean_text(raw).lstrip('#').lower()
            if t and len(t) >= 2 and t not in tag_set:
                tag_set.append(t)
            sl = _slug_tag(t)
            if sl and len(sl) >= 2 and sl != t and sl not in tag_set:
                tag_set.append(sl)
        # Hent #id fra url som automatisk tag
        if '#' in url:
            h = url.split('#', 1)[1]
            push_tag(h)
            if h.startswith('tema-'):
                push_tag(h[5:])
        for tg in tags:
            push_tag(tg)
        items.append({'t': title, 'u': url, 'k': cat, 'd': desc, 'tags': tag_set[:10]})

    # 1. Sider fra src/pages.json
    for page in cfg['pages']:
        if page.get('noindex'):
            continue
        p = page['path']
        cat = page.get('nav') or page.get('topnav') or 'Naturfag'
        tags = []
        if p.startswith('/8-trinn'): tags.append('8-trinn')
        elif p.startswith('/9-trinn'): tags.append('9-trinn')
        elif p.startswith('/10-trinn'): tags.append('10-trinn')
        if page.get('schema', {}).get('teaches'):
            tags.extend(page['schema']['teaches'])
        if page.get('schema', {}).get('learningResourceType'):
            tags.extend(page['schema']['learningResourceType'])
        add(page.get('og_title') or page['title'], p, cat, page.get('description', ''), tags)

        # 2. Seksjoner og <details> med id i kildefilen
        body = read('src', 'pages', page['body'] + '.html')
        skip_ids = {'top', 'kjemi-hoved', 'trinn-8', 'trinn-9', 'trinn-10', 'lab3c-host'}
        # <details id="..."><summary>...</summary>...</details>
        for m in _re.finditer(r'<details[^>]*\bid="([^"]+)"[^>]*>(.*?)</details>', body, _re.S):
            sid, inner = m.group(1), m.group(2)
            if sid in skip_ids:
                continue
            sm = _re.search(r'<summary[^>]*>(.*?)</summary>', inner, _re.S)
            stitle = _clean_text(sm.group(1)) if sm else sid
            rest = _clean_text(_re.sub(r'<summary[^>]*>.*?</summary>', '', inner, count=1, flags=_re.S))
            extra_tags = list(tags[:2])
            if 'begrep' in sid: extra_tags.extend(['begreper', 'ordliste', 'definisjoner'])
            if 'teoribok' in sid: extra_tags.extend(['teori', 'bok', 'lese', 'pdf'])
            add(stitle, p + '#' + sid, cat, rest, extra_tags)

        # <article/section id="..."> med første h2/h3
        for m in _re.finditer(r'<(?:article|section)([^>]*\bid="([^"]+)"[^>]*)>(.*?)(?=</(?:article|section)>)', body, _re.S):
            attrs, sid, inner = m.group(1), m.group(2), m.group(3)
            if sid in skip_ids or sid.startswith('tema-'):
                continue
            hm = _re.search(r'<h[23][^>]*>(.*?)</h[23]>', inner, _re.S)
            if not hm:
                am = _re.search(r'aria-label="([^"]+)"', attrs)
                stitle = am.group(1) if am else ''
            else:
                stitle = _clean_text(hm.group(1))
            if not stitle:
                continue
            pm = _re.search(r'<p[^>]*>(.*?)</p>', inner, _re.S)
            sdesc = _clean_text(pm.group(1)) if pm else ''
            dt_m = _re.search(r'data-tags="([^"]+)"', attrs)
            extra = [x.strip() for x in dt_m.group(1).split(',')] if dt_m else []
            extra.extend(tags[:2])
            if 'quiz' in sid: extra.extend(['quiz', 'sporsmal', 'test'])
            if 'spill' in sid or 'lab' in sid: extra.extend(['spill', 'interaktiv'])
            if 'media' in sid: extra.extend(['podkast', 'sang', 'tegneserie', 'lyd'])
            if 'flashcard' in sid: extra.extend(['flashcards', 'begreper', 'kort'])
            if 'ovingsoppgaver' in sid: extra.extend(['oppgaver', 'oving'])
            add(stitle, p + '#' + sid, cat, sdesc, extra)

        # 3. Begrepsliste (<dt>/<dd>)
        if '<dl' in body:
            for dm in _re.finditer(r'<dt[^>]*>(.*?)</dt>\s*<dd[^>]*>(.*?)</dd>', body, _re.S):
                term, dfn = _clean_text(dm.group(1)), _clean_text(dm.group(2))
                add(term, p + '#begrepsliste', cat + ' · Begrep', dfn, [term, 'begrep', 'ordliste'] + tags[:2])

    # 4. Tankekart-noder fra src/maps/*.json
    maps_dir = os.path.join(SRC, 'maps')
    if os.path.isdir(maps_dir):
        for fn in sorted(os.listdir(maps_dir)):
            if not fn.endswith('.json'):
                continue
            m = json.loads(read('src', 'maps', fn))
            cat = m['center']['name']
            trinn_tag = fn.replace('.json', '').replace('trinn', '') + '-trinn'
            for t in m.get('topics', []):
                add(t['name'], t['href'], cat, t.get('short', ''), [trinn_tag, t['name']])
                for c in t.get('children', []):
                    add(c['name'], c['href'], cat + ' · ' + t['name'], '', [trinn_tag, t['name'], c['name']])

    return json.dumps(items, ensure_ascii=False, separators=(',', ':'))


def build():
    cfg = json.loads(read('src', 'pages.json'))
    layout = read('src', 'layout.html')
    header = read('src', 'header.html').rstrip('\n')
    footer = read('src', 'footer.html').rstrip('\n')
    favicon = read('src', 'favicon.html').rstrip('\n')
    nav_pages = [p for p in cfg['pages'] if p.get('nav')]
    sitenav = '<nav class="site-nav" aria-label="Sider">\n' + '\n'.join(
        f'        <a href="{p["path"]}">{esc(p["nav"])}</a>' for p in nav_pages) + '\n      </nav>'
    footer = footer.replace('{{sitenav}}', sitenav)
    tops = [p for p in cfg['pages'] if p.get('topnav')]
    def topnav(page):
        out = []
        cr = page.get('crumbs') or []
        if page['path'] != '/' and not page.get('noindex'):
            if len(cr) >= 2:
                href, label = cr[-2][1], cr[-2][0]
            else:
                href, label = '/', 'forsiden'
            out.append(f'<a class="btn btn-secondary btn-sm back" href="{href}">← Tilbake til {esc(label)}</a>')
        for t in tops:
            cur = page['path'] == t['path'] or (t['path'] != '/' and page['path'].startswith(t['path']))
            cls = 'btn btn-primary btn-sm' if cur else 'btn btn-soft btn-sm'
            out.append(f'<a class="{cls}" href="{t["path"]}"' + (' aria-current="page"' if cur else '') + f'>{esc(t["topnav"])}</a>')
        for e in cfg.get('external_nav', []):
            out.append(f'<a class="btn btn-soft btn-sm ext" href="{e["href"]}">{esc(e["label"])} ↗</a>')
        return '<nav class="topnav" aria-label="Hovedmeny">' + ''.join(out) + '</nav>'
    files = {}
    files['assets/search-index.json'] = build_search_index(cfg)
    css_v, core_v = ver('assets/site.css'), ver('assets/core.js')
    for page in cfg['pages']:
        body = read('src', 'pages', page['body'] + '.html').rstrip('\n')
        import re as _re
        body = _re.sub(r'\{\{map:(\w+)\}\}', lambda mo: tree_map(mo.group(1)), body)
        scripts = ''.join(f'  <script src="/assets/{n}.js?v={ver(f"assets/{n}.js")}"></script>\n' for n in page.get('scripts', []))
        legacy = ''
        if page.get('legacy'):
            legacy = ('  <script>/* Gamle lenker fra enkeltsideversjonen (#kjemi-hoved osv.) sendes til riktig side */\n'
                      '  (function(){var m=' + json.dumps(cfg['legacy_hashes'], ensure_ascii=False) + ';\n'
                      '  function go(){var h=location.hash.replace("#","");if(m[h])location.replace(m[h]);}go();addEventListener("hashchange",go);})();</script>\n')
        url = cfg['site'] + page['path']
        repl = {
            'title': esc(page['title']), 'description': esc(page['description']), 'url': url,
            'og_title': esc(page.get('og_title', page['title'])), 'site_name': esc(cfg['name']),
            'robots': '<meta name="robots" content="noindex,follow">\n  ' if page.get('noindex') else '',
            'favicon': favicon.strip(), 'css_v': css_v, 'core_v': core_v, 'jsonld': jsonld(cfg, page),
            'header': header.replace('{{topnav}}', topnav(page)), 'crumbs': crumbs_html(page), 'body': body, 'footer': footer,
            'scripts': scripts, 'legacy': legacy,
        }
        out = layout
        for k, v in repl.items():
            out = out.replace('{{' + k + '}}', v)
        assert '{{' not in out.replace('{{sitenav}}', ''), f'Ubrukt plassholder i {page["path"]}'
        files[out_file(page['path'])] = out
    today = datetime.date.today().isoformat()
    urls = ''.join(
        f'  <url>\n    <loc>{cfg["site"]}{p["path"]}</loc>\n    <lastmod>{p.get("lastmod", today)}</lastmod>\n'
        f'    <changefreq>{p.get("changefreq", "monthly")}</changefreq>\n    <priority>{p.get("priority", "0.5")}</priority>\n  </url>\n'
        for p in cfg['pages'] if p.get('sitemap', True) and not p.get('noindex'))
    files['sitemap.xml'] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '</urlset>\n'
    return files


def strip_lastmod(s):
    import re
    return re.sub(r'<lastmod>[^<]*</lastmod>', '', s)


def main():
    files = build()
    check = '--check' in sys.argv
    bad = []
    for rel, content in files.items():
        full = os.path.join(ROOT, rel)
        if check:
            cur = open(full, encoding='utf8').read() if os.path.exists(full) else None
            same = cur is not None and (strip_lastmod(cur) == strip_lastmod(content) if rel == 'sitemap.xml' else cur == content)
            if not same:
                bad.append(rel)
        else:
            os.makedirs(os.path.dirname(full), exist_ok=True)
            with open(full, 'w', encoding='utf8') as f:
                f.write(content)
            print('skrev', rel)
    if check:
        if bad:
            print('Ikke oppdatert (kjør python3 scripts/build.py):', ', '.join(bad)); sys.exit(1)
        print('Alle sider er oppdatert.')


if __name__ == '__main__':
    main()
