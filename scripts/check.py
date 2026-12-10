#!/usr/bin/env python3
"""Kvalitetssjekk av hele nettstedet. Kjør etter hver endring, før commit.

    python3 scripts/check.py              # statiske sjekker (ingen nettleser nødvendig)
    python3 scripts/check.py --browser    # i tillegg: åpner alle sider i Chromium (Playwright), 1280 og 390 px
    python3 scripts/check.py --browser --shots /sti/til/mappe   # lagre skjermbilder

Sjekker: sidene finnes og er bygget (build --check), én h1, tittel/beskrivelse/canonical, unike ID-er,
interne lenker og #-ankre treffer, sitemap = indekserbare sider, ingen gamle github.io-lenker,
og (med --browser) ingen JS-feil, ingen sideveis scrolling, dyplenker og delt XP mellom sider.
"""
import json, os, re, subprocess, sys, threading, http.server, socketserver, functools, urllib.parse
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cfg = json.load(open(os.path.join(ROOT, 'src', 'pages.json'), encoding='utf8'))
errors, warns = [], []


def err(m): errors.append(m)
def warn(m): warns.append(m)


def file_for(url_path):
    p = urllib.parse.unquote(url_path.split('#')[0].split('?')[0])
    cand = os.path.join(ROOT, p.lstrip('/'))
    if p.endswith('/'): cand = os.path.join(cand, 'index.html')
    return cand if os.path.isfile(cand) else None


class P(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids = []; self.links = []; self.srcs = []; self.h1 = 0; self.title = ''; self._t = False
        self.meta = {}; self.canon = None
    def handle_starttag(self, tag, a):
        a = dict(a)
        if 'id' in a: self.ids.append(a['id'])
        if tag == 'a' and a.get('href'): self.links.append(a['href'])
        if tag in ('script', 'img', 'iframe', 'audio', 'source', 'link') and (a.get('src') or a.get('href')) and tag != 'a':
            self.srcs.append(a.get('src') or a.get('href'))
        if tag == 'h1': self.h1 += 1
        if tag == 'title': self._t = True
        if tag == 'meta' and a.get('name'): self.meta[a['name']] = a.get('content', '')
        if tag == 'link' and a.get('rel') == 'canonical': self.canon = a.get('href')
    def handle_endtag(self, tag):
        if tag == 'title': self._t = False
    def handle_data(self, d):
        if self._t: self.title += d


def parse(path):
    p = P(); p.feed(open(path, encoding='utf8').read()); return p


def static():
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'build.py'), '--check'], capture_output=True, text=True)
    if r.returncode: err('build --check: ' + r.stdout.strip())
    parsed, titles, descs = {}, {}, {}
    for pg in cfg['pages']:
        f = file_for(pg['path'] if pg['path'].endswith('/') else pg['path'])
        if not f: err(f'Mangler fil for {pg["path"]}'); continue
        d = parse(f); parsed[pg['path']] = d
        if d.h1 != 1: err(f'{pg["path"]}: {d.h1} stk h1 (skal være 1)')
        if not (10 <= len(d.title) <= 75): warn(f'{pg["path"]}: tittel {len(d.title)} tegn')
        ml = len(d.meta.get('description', ''))
        if not (60 <= ml <= 170): warn(f'{pg["path"]}: beskrivelse {ml} tegn (ønsket 60–170)')
        if d.canon != cfg['site'] + pg['path']: err(f'{pg["path"]}: canonical er {d.canon}')
        if len(d.ids) != len(set(d.ids)): err(f'{pg["path"]}: dobbelte id-er: ' + ', '.join(sorted({i for i in d.ids if d.ids.count(i) > 1})))
        titles.setdefault(d.title, []).append(pg['path']); descs.setdefault(d.meta.get('description'), []).append(pg['path'])
        txt = open(f, encoding='utf8').read()
        if 'sandvold.github.io/naturfag' in txt: err(f'{pg["path"]}: gammel github.io-lenke')
        if re.search(r'(src|href)="(kjemi|lyd|assets)/', txt): err(f'{pg["path"]}: relativ ressursbane (bruk /kjemi/…)')
    for k, v in list(titles.items()) + list(descs.items()):
        if len(v) > 1: err('Samme tittel/beskrivelse på: ' + ', '.join(v))
    for path, d in parsed.items():
        for href in d.links + d.srcs:
            if re.match(r'(https?:|mailto:|tel:|data:|//|javascript:)', href): continue
            if href == '#': continue
            if href.startswith('#'):
                if href[1:] not in d.ids: err(f'{path}: dødt anker {href}')
                continue
            tgt, _, frag = href.partition('#')
            tgt = tgt.split('?')[0]
            f = file_for(tgt)
            if not f: err(f'{path}: lenke til {href} treffer ingen fil'); continue
            if frag and f.endswith('.html'):
                if frag not in parse(f).ids: err(f'{path}: {href} – ankeret finnes ikke på målsiden')
    sm = open(os.path.join(ROOT, 'sitemap.xml'), encoding='utf8').read()
    in_sm = set(re.findall(r'<loc>([^<]+)</loc>', sm))
    want = {cfg['site'] + p['path'] for p in cfg['pages'] if p.get('sitemap', True) and not p.get('noindex')}
    if in_sm != want: err(f'sitemap avviker: {sorted(in_sm ^ want)}')
    # js-filer har gyldig syntaks (node)
    for js in ('core', 'kjemi'):
        r = subprocess.run(['node', '--check', os.path.join(ROOT, 'assets', js + '.js')], capture_output=True, text=True)
        if r.returncode: err(f'assets/{js}.js: {r.stderr.strip()[:300]}')


def browser(shots):
    from playwright.sync_api import sync_playwright
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    class S(socketserver.TCPServer):
        def handle_error(self, *a): pass
    srv = S(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{port}'
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for w in (1280, 390):
            for pg in cfg['pages']:
                ctx = b.new_context(viewport={'width': w, 'height': 900}); page = ctx.new_page(); msgs = []
                page.on('pageerror', lambda e, m=msgs: m.append(str(e)))
                page.on('console', lambda c, m=msgs: m.append(c.text) if c.type == 'error' and 'ERR_' not in c.text and 'Failed to load resource' not in c.text else None)
                page.route(re.compile(r'^https?://(?!127\.0\.0\.1)'), lambda r: r.abort())
                page.goto(base + pg['path'], wait_until='load'); page.wait_for_timeout(500)
                if msgs: err(f'{pg["path"]} @{w}: JS-feil: {msgs[:3]}')
                sw = page.evaluate('document.documentElement.scrollWidth')
                if sw > w + 1: err(f'{pg["path"]} @{w}: sideveis scrolling (scrollWidth {sw})')
                if shots:
                    os.makedirs(shots, exist_ok=True)
                    page.screenshot(path=os.path.join(shots, (pg['path'].strip('/').replace('/', '_') or 'hjem') + f'_{w}.png'), full_page=False)
                ctx.close()
        # dyplenke åpner riktig emne i Kjemi-labben
        ctx = b.new_context(viewport={'width': 1280, 'height': 900}); page = ctx.new_page()
        page.route(re.compile(r'^https?://(?!127\.0\.0\.1)'), lambda r: r.abort())
        page.goto(base + '/8-trinn/kjemi/#oktettregelen', wait_until='load'); page.wait_for_timeout(900)
        t = page.evaluate("document.getElementById('lab3c-host').shadowRoot.getElementById('st-title').textContent")
        if t != 'Oktettregelen': err(f'Dyplenke #oktettregelen åpnet «{t}»')
        # XP deles mellom sider
        page.evaluate("awardTask('sjekk_xp', 7)")
        page.goto(base + '/', wait_until='load'); page.wait_for_timeout(300)
        xp = page.evaluate("document.getElementById('hud-xp').textContent")
        if xp != '7': err(f'XP ble ikke delt mellom sider (hovedside viser {xp})')
        # gamle ankre sendes videre
        page.goto(base + '/8-trinn/', wait_until='load'); page.goto(base + '/#kjemi-hoved', wait_until='load'); page.wait_for_timeout(400)
        if not page.url.endswith('/8-trinn/kjemi/'): err(f'Gammel lenke #kjemi-hoved endte på {page.url}')
        b.close()
    srv.shutdown()


if __name__ == '__main__':
    static()
    if '--browser' in sys.argv:
        shots = sys.argv[sys.argv.index('--shots') + 1] if '--shots' in sys.argv else None
        browser(shots)
    for w in warns: print('ADVARSEL', w)
    for e in errors: print('FEIL', e)
    print('OK – ingen feil' if not errors else f'{len(errors)} feil'); sys.exit(1 if errors else 0)
