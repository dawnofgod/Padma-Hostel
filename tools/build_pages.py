#!/usr/bin/env python3
"""
Padma Hostel - build the separate page addresses.

template.html is the only page file to edit by hand. It holds every
page of the site. This script writes one file per page:

    index.html                ->  padmahostel.com.np/
    boys-hostel/index.html    ->  padmahostel.com.np/boys-hostel/
    girls-hostel/index.html   ->  padmahostel.com.np/girls-hostel/
    events/index.html         ->  padmahostel.com.np/events/
    contact/index.html        ->  padmahostel.com.np/contact/

Each file keeps the shared header and footer but only ITS OWN page
content, so Google sees five different pages (not five copies of one).
Each also gets its own Google title, description, share preview
(Facebook / WhatsApp), business details and FAQ, and sitemap.xml is
updated.

Run it from the repository folder after changing template.html:

    python3 tools/build_pages.py
"""
import html
import json
import os
import re
from datetime import date

SITE = 'https://padmahostel.com.np'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PHONE = '+977-9851236346'
LOGO = 'https://iili.io/BPQ2KdB.png'
FB_BOYS = 'https://www.facebook.com/profile.php?id=61576040811346'
FB_GIRLS = 'https://www.facebook.com/padmagirlshostel'
IG_BOYS = 'https://www.instagram.com/padma_boys_hostel/'
IG_GIRLS = 'https://www.instagram.com/padma_girls_hostel/'

AREAS = ['Lalitpur', 'Pulchowk', 'Natole', 'Jawalakhel', 'Kumaripati', 'Manbhawan', 'Lagankhel', 'Satdobato']
AREA_SERVED = [{'@type': 'Place', 'name': a + ', Lalitpur, Nepal' if a != 'Lalitpur' else 'Lalitpur, Nepal'} for a in AREAS]

AMENITIES = [{'@type': 'LocationFeatureSpecification', 'name': n, 'value': True}
             for n in ['Home-style meals', 'Wi-Fi', 'Laundry', '24/7 CCTV security', 'Study space']]

BOYS = {
    '@type': 'Hostel',
    '@id': SITE + '/boys-hostel/#hostel',
    'name': 'Padma Boys Hostel',
    'description': 'Boys hostel in Lalitpur, in Manbhawan, Kumaripati next to Virinchi College, near Jawalakhel and Lagankhel.',
    'amenityFeature': AMENITIES,
    'url': SITE + '/boys-hostel/',
    'image': 'https://iili.io/BPLSjMx.jpg',
    'logo': 'https://iili.io/BPLSIyX.png',
    'telephone': PHONE,
    'address': {'@type': 'PostalAddress', 'streetAddress': 'Manbhawan, Kumaripati (next to Virinchi College)',
                'addressLocality': 'Lalitpur', 'addressCountry': 'NP'},
    'hasMap': 'https://maps.app.goo.gl/ZfeGHFf7P1pxHiGZA',
    'geo': {'@type': 'GeoCoordinates', 'latitude': 27.6723342, 'longitude': 85.3181621},
    'areaServed': AREA_SERVED,
    'sameAs': [FB_BOYS, IG_BOYS],
}
GIRLS_1 = {
    '@type': 'Hostel',
    '@id': SITE + '/girls-hostel/#phase-1',
    'name': 'Padma Girls Hostel - Phase 1 (Pulchowk)',
    'description': 'Girls hostel in Lalitpur, in Natole, Pulchowk near Labim Mall and Pulchowk Campus.',
    'amenityFeature': AMENITIES,
    'url': SITE + '/girls-hostel/',
    'image': 'https://iili.io/BPLShnj.jpg',
    'logo': 'https://iili.io/BPLSzvt.png',
    'telephone': PHONE,
    'address': {'@type': 'PostalAddress', 'streetAddress': 'Natole, Pulchowk',
                'addressLocality': 'Lalitpur', 'addressCountry': 'NP'},
    'hasMap': 'https://maps.app.goo.gl/nYE3TVgM52KYYY8F9',
    'geo': {'@type': 'GeoCoordinates', 'latitude': 27.6751564, 'longitude': 85.317138},
    'areaServed': AREA_SERVED,
    'sameAs': [FB_GIRLS, IG_GIRLS],
}
GIRLS_2 = dict(GIRLS_1, **{
    '@id': SITE + '/girls-hostel/#phase-2',
    'name': 'Padma Girls Hostel - Phase 2 (Kumaripati)',
    'description': 'Girls hostel in Lalitpur, in Manbhawan, Kumaripati near Jawalakhel and Virinchi College.',
    'address': {'@type': 'PostalAddress', 'streetAddress': 'Manbhawan, Kumaripati',
                'addressLocality': 'Lalitpur', 'addressCountry': 'NP'},
    'hasMap': 'https://maps.app.goo.gl/LUwvL9cheCqaGyYb9',
    'geo': {'@type': 'GeoCoordinates', 'latitude': 27.6712855, 'longitude': 85.3164754},
})

# page key -> (folder, share image, business details)
PAGES = {
    'home':    ('',              'https://iili.io/BPLSjMx.jpg', [BOYS, GIRLS_1, GIRLS_2]),
    'boys':    ('boys-hostel',   'https://iili.io/BPLSjMx.jpg', [BOYS]),
    'girls':   ('girls-hostel',  'https://iili.io/BPLShnj.jpg', [GIRLS_1, GIRLS_2]),
    'events':  ('events',        'https://iili.io/BPLSjMx.jpg', []),
    'contact': ('contact',       'https://iili.io/BPLSjMx.jpg', [BOYS, GIRLS_1, GIRLS_2]),
}

# search words for each page (keywords tag - Google mostly ignores it,
# other search engines may use it; the title/description/business details matter more)
KEYWORDS = {
    'home':    'Padma Hostel, hostel in Lalitpur, boys hostel Lalitpur, girls hostel Lalitpur, hostel Pulchowk, hostel Jawalakhel, hostel Kumaripati, hostel Lagankhel, hostel Satdobato, student hostel Lalitpur',
    'boys':    'Padma Boys Hostel, boys hostel Lalitpur, boys hostel Kumaripati, boys hostel Jawalakhel, boys hostel Pulchowk, boys hostel Lagankhel, boys hostel Satdobato, boys hostel near Virinchi College, student hostel Lalitpur',
    'girls':   'Padma Girls Hostel, girls hostel Lalitpur, girls hostel Pulchowk, girls hostel Natole, girls hostel Kumaripati, girls hostel Jawalakhel, girls hostel Lagankhel, girls hostel Satdobato, ladies hostel Lalitpur, girls hostel near Pulchowk Campus',
    'events':  'Padma Hostel events, Padma Boys Hostel, Padma Girls Hostel, hostel Lalitpur',
    'contact': 'Padma Hostel contact, hostel booking Lalitpur, Padma Boys Hostel phone, Padma Girls Hostel phone',
}

START, END = '    <!-- SEO:START (written by tools/build_pages.py) -->', '    <!-- SEO:END -->'


def page_meta(source, key):
    m = re.search(r'<main id="page-%s"[^>]*>' % key, source)
    tag = m.group(0)
    get = lambda a: html.unescape(re.search(r'%s="([^"]*)"' % a, tag).group(1))
    return get('data-url'), get('data-title'), get('data-description')


def faq_items(source, key):
    """Questions and answers shown in that page's FAQ, so Google can show them too."""
    m = re.search(r'<main id="page-%s".*?</main>' % key, source, re.S)
    if not m:
        return []
    return [(html.unescape(q).strip(), html.unescape(re.sub(r'<[^>]+>', '', a)).strip())
            for q, a in re.findall(r'<summary>(.*?)</summary>\s*<div class="faq-a">(.*?)</div>', m.group(0), re.S)]


def seo_block(source, key):
    url, title, desc = page_meta(source, key)
    folder, image, business = PAGES[key]
    e = lambda v: html.escape(v, quote=True)
    lines = [
        START,
        f'    <title>{e(title)}</title>',
        f'    <meta name="description" content="{e(desc)}">',
        f'    <meta name="keywords" content="{e(KEYWORDS[key])}">',
        f'    <link rel="canonical" href="{SITE}{url}">',
        f'    <meta property="og:type" content="website">',
        f'    <meta property="og:site_name" content="Padma Hostel">',
        f'    <meta property="og:title" content="{e(title)}">',
        f'    <meta property="og:description" content="{e(desc)}">',
        f'    <meta property="og:url" content="{SITE}{url}">',
        f'    <meta property="og:image" content="{image}">',
        f'    <meta property="og:locale" content="en_US">',
        f'    <meta name="twitter:card" content="summary_large_image">',
    ]
    graph = list(business)
    faq = faq_items(source, key)
    if faq:
        graph.append({'@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]})
    if graph:
        data = {'@context': 'https://schema.org', '@graph': graph}
        lines.append('    <script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + '</script>')
    lines.append(END)
    return '\n'.join(lines)


def set_seo(doc, block):
    if START in doc:
        i = doc.index(START)
        j = doc.index(END) + len(END)
        return doc[:i] + block + doc[j:]
    # first run: replace the old title + description lines
    doc = re.sub(r'    <meta name="description"[^>]*>\n', '', doc, count=1)
    return re.sub(r'    <title>.*?</title>', lambda _: block, doc, count=1)


def set_active(doc, key):
    doc = re.sub(r'(<main id="page-\w+" class="page) active"', r'\1"', doc)
    return doc.replace(f'<main id="page-{key}" class="page"', f'<main id="page-{key}" class="page active"', 1)


def only_page(doc, key):
    """Remove every <main> page except the one for key, and mark it active."""
    def keep(m):
        return m.group(0) if m.group(1) == key else ''
    doc = re.sub(r'<!-- =+ [^>]*PAGE =+ -->\s*(?=<main id="page-)', '', doc)
    doc = re.sub(r'<main id="page-(\w+)".*?</main>\s*', keep, doc, flags=re.S)
    return set_active(doc, key)


def main():
    src_path = os.path.join(ROOT, 'template.html')
    source = open(src_path, encoding='utf-8').read()
    banner = '<!DOCTYPE html>\n<!-- GENERATED from template.html by tools/build_pages.py - edit template.html, not this file -->'

    for key, (folder, _, _) in PAGES.items():
        doc = only_page(set_seo(source, seo_block(source, key)), key)
        doc = doc.replace('<!DOCTYPE html>', banner, 1)
        out_dir = os.path.join(ROOT, folder) if folder else ROOT
        os.makedirs(out_dir, exist_ok=True)
        open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8').write(doc)

    today = date.today().isoformat()
    urls = ''.join(
        f'  <url><loc>{SITE}{page_meta(source, k)[0]}</loc><lastmod>{today}</lastmod></url>\n' for k in PAGES)
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '</urlset>\n')
    print('Built:', ', '.join('/' + (f + '/' if f else '') for f, _, _ in PAGES.values()))


if __name__ == '__main__':
    main()
