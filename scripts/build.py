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
        for t in tops:
            cur = page['path'] == t['path'] or (t['path'] != '/' and page['path'].startswith(t['path']))
            cls = 'btn btn-primary btn-sm' if cur else 'btn btn-soft btn-sm'
            out.append(f'<a class="{cls}" href="{t["path"]}"' + (' aria-current="page"' if cur else '') + f'>{esc(t["topnav"])}</a>')
        return '<nav class="topnav" aria-label="Hovedmeny">' + ''.join(out) + '</nav>'
    files = {}
    css_v, core_v = ver('assets/site.css'), ver('assets/core.js')
    for page in cfg['pages']:
        body = read('src', 'pages', page['body'] + '.html').rstrip('\n')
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
