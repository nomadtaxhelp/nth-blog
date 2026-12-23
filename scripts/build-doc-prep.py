# Builds public/pdfs/paraguay-doc-prep.pdf, the one-page document checklist (needs reportlab: python3.14 scripts/build-doc-prep.py).
# Every line repeats the guide src/content/posts/paraguay-residency-requirements.mdx. Check it against that guide, then change CHECKED.
from pathlib import Path
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph

CHECKED = '24 December 2026'
GUIDE = 'https://nomadtaxhelp.com/blog/posts/paraguay-residency-requirements'
SECTIONS = [
    ('Order at home', [
        '<b>Passport</b>, valid for the whole trip. Bring it even if you have a national ID card. Check whether your passport needs a visa.',
        '<b>Birth certificate.</b>',
        '<b>Marriage certificate, divorce judgment or spouse’s death certificate</b>, if one applies to you.',
        '<b>Police certificate</b> from the national or federal authority, from age 14. If you lived in another country for more than one of the last three years, it must come from there, with proof that you lived there.',
        '<b>An apostille</b> on every record. Countries outside the Hague Convention use the Paraguayan consulate instead.',
    ]),
    ('Check before you book flights', [
        'Names, dates and ID numbers match on every paper. If a paper shows another ID number, bring that ID too.',
        'The police certificate is valid on the day you file. With no expiry date on it, Migraciones counts six months from its issue.',
        'Spanish translations come after the apostille, from a sworn translator registered in Paraguay. A translation made abroad needs its own apostille.',
        'Yellow fever certificate, at least 10 days old, if you are aged 1 to 59 and arrive from a risk area such as São Paulo. A stop of up to 24 hours is exempt.',
        'A real address in Paraguay to declare. You need it again for the certificate of life and residence when you apply for the ID card.',
        'Four to seven days in Asunción, on working days.',
    ]),
    ('In Asunción', [
        'Entry stamp in your passport, checked before you leave the airport.',
        'INTERPOL record and the police record for foreigners, both from age 14.',
        'The original and one certified copy of each record.',
        'The government fee: PYG 2,926,925 in cash, about US$470.',
        'Two sworn declarations, signed when you file: one to respect Paraguayan law, and one that states your occupation and your address in Paraguay.',
        'The filing receipt (<i>contraseña</i>). Photograph it, because the original is needed to collect the card.',
    ]),
    ('For a child', [
        'Both parents sign, or the absent parent gives a notarised authorisation that expressly allows the child to live in Paraguay.',
    ]),
]

green, ink = HexColor('#143d30'), HexColor('#1d2b25')
out = Path(__file__).resolve().parent.parent / 'public/pdfs/paraguay-doc-prep.pdf'
width, height = A4
page = canvas.Canvas(str(out), pagesize=A4, invariant=1)
page.setTitle('Paraguay residency document checklist')
page.setAuthor('Nomad Tax Help')
page.setFillColor(green)
page.rect(0, height - 122, width, 122, stroke=0, fill=1)
page.setFillColor(HexColor('#ffffff'))
for text, size, y in [('Nomad Tax Help', 10, 32), ('Paraguay residency document checklist', 21, 62), ('Ordinary temporary residence under Migration Law 6984/2022, for one applicant', 10.5, 84), (f'Checked on {CHECKED} against a copy of the official list from 16 December 2026', 9, 102)]:
    page.setFont('Helvetica', size)
    page.drawString(42, height - y, text)

body = ParagraphStyle('body', fontName='Helvetica', fontSize=9.6, leading=12.4, textColor=ink)
y = height - 146
for heading, items in SECTIONS:
    page.setFont('Helvetica-Bold', 12)
    page.setFillColor(green)
    page.drawString(42, y, heading)
    y -= 9
    for item in items:
        line = Paragraph(item, body)
        _, tall = line.wrap(width - 62 - 42, 200)
        page.setStrokeColor(green)
        page.roundRect(43, y - 10.5, 9, 9, 2, stroke=1, fill=0)
        line.drawOn(page, 62, y - tall)
        y -= tall + 6.2
    y -= 14
foot = ParagraphStyle('foot', parent=body, fontSize=8.6, leading=11.4, textColor=green)
note = Paragraph(f'Not on the list: a bank deposit, proof of income, a property or a local sponsor. Migraciones can still ask for more in your case. The full guide, with prices, exceptions and sources: <link href="{GUIDE}">{GUIDE.removeprefix("https://")}</link>. The official list: <link href="https://migraciones.gov.py/residencia-temporal/">migraciones.gov.py/residencia-temporal</link>. This is general information, not legal advice.', foot)
_, tall = note.wrap(width - 84, 200)
assert y - tall > 24, f'the checklist no longer fits one page ({y - tall:.0f})'
note.drawOn(page, 42, y - tall)
page.save()
print(out, round(y - tall))
