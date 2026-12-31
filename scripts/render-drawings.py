# The drawings in the guides are HTML, which Google Images cannot list. This saves each one as a picture for the page
# list (sitemap-0.xml) and for the link under the drawing. Run it after a drawing changes, then build again:
#   npx astro build && python3.14 scripts/render-drawings.py && npx astro build
# Needs Playwright for Python and Chrome. scripts/check-guide-visuals.mjs fails when a picture no longer matches.
import hashlib, html, json, pathlib, re, sys, tempfile
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/images/drawings'
OUT.mkdir(parents=True, exist_ok=True)
FIGURE = re.compile(r'<figure class="gv[\s\S]*?</figure>')
FILES = {'papers': 'paraguay-residency-papers-in-order', 'trip': 'paraguay-residency-first-trip', 'income': 'paraguay-tax-income-inside-outside',
         'setup': 'us-llc-money-flow', 'years': 'paraguay-residency-year-by-year', 'cost': 'paraguay-residency-cost-by-step',
         'permits': 'paraguay-residence-permits-by-year', 'nationalities': 'paraguay-residence-permits-by-nationality', 'cedula': 'paraguay-cedula-papers-in-order',
         'accounts': 'paraguay-bank-accounts-by-stage', 'clock': 'police-certificate-apostille-timeline',
         'path': 'paraguay-residency-first-two-years'}

def words(figure):  # the same steps as in check-guide-visuals.mjs
    figure = re.sub(r'<a class="gv-save"[\s\S]*?</a>', '', figure)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', figure))).strip()

record = {}
before = json.loads((ROOT / 'src/data/drawings.json').read_text())
with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    browser = p.chromium.launch(channel='chrome', headless=True)
    page = browser.new_page(viewport={'width': 900, 'height': 1200}, device_scale_factor=2)
    def local(route):  # only this build, nothing from the internet
        path = route.request.url.removeprefix('http://build/blog/').split('?')[0]
        file = ROOT / 'dist/client' / path
        file = file / 'index.html' if file.is_dir() else file
        route.fulfill(path=file) if route.request.url.startswith('http://build/blog/') and file.is_file() else route.abort()
    page.route('**/*', local)
    # the main guide lives beside posts/, not in it (src/pages/paraguay-residency.mdx)
    for guide in [*sorted((ROOT / 'dist/client/posts').glob('*/index.html')), ROOT / 'dist/client/paraguay-residency/index.html']:
        for found in FIGURE.findall(guide.read_text()):
            name = re.search(r'data-guide-visual="(\w+)"', found)[1]
            if name in record: record[name]['guides'].append(guide.parent.name); continue
            page.goto(f'http://build/blog/{guide.parent.relative_to(ROOT / "dist/client")}', wait_until='load')
            page.add_style_tag(content='.prose .gv{width:760px!important;margin:0!important;border-radius:0!important}.gv-save,.site-header,.offer-bar{display:none!important}')
            page.evaluate('document.fonts.ready')
            shot = pathlib.Path(tmp) / f'{name}.png'
            figure = page.locator(f'figure[data-guide-visual="{name}"]')
            figure.screenshot(path=shot)
            entry = {'file': f'/blog/images/drawings/{FILES[name]}.webp', 'title': figure.locator('.gv-title').inner_text(),
                     'words': hashlib.sha256(words(found).encode()).hexdigest()[:16], 'guides': [guide.parent.name]}
            record[name] = entry
            # an unchanged drawing keeps its picture; name one on the command line to take it again
            if before.get(name, {}).get('words') == entry['words'] and (OUT / f'{FILES[name]}.webp').exists() and name not in sys.argv[1:]: continue
            Image.open(shot).convert('RGB').save(OUT / f'{FILES[name]}.webp', quality=88, method=6)
    browser.close()
if set(record) != set(FILES): raise SystemExit(f'found only {sorted(record)}: build first, and give every new drawing a file name in FILES')
(ROOT / 'src/data/drawings.json').write_text(json.dumps(record, indent=2, ensure_ascii=False) + '\n')
print({name: (OUT / f'{FILES[name]}.webp').stat().st_size for name in record})
