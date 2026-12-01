#!/usr/bin/env python3
"""Render Chengrui's static academic homepage using the standard library."""
import json
from html import escape
from pathlib import Path
from string import Template
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
profile = json.loads((ROOT / 'data/profile.json').read_text())


def authors(names, equal=False):
    labels = []
    for index, name in enumerate(names.split('; ')):
        label = escape(name)
        if name == profile['name']:
            label = f'<strong>{label}</strong>'
        if equal and index < 2:
            label += '<sup>*</sup>'
        labels.append(label)
    return ', '.join(labels)


def reference(label, url):
    return f'<a href="{escape(url)}">{escape(label)}</a>'


def figure(item):
    image = escape(item['image'])
    caption = escape(item['caption'])
    alt = escape(item['alt'])
    return f'''<figure class="plate">
    <a class="figure-link" href="{image}" data-figure data-caption="{caption}" aria-label="Enlarge figure for {escape(item['title'])}">
      <img loading="lazy" decoding="async" src="{image}" width="{item['width']}" height="{item['height']}" alt="{alt}">
      <span class="zoom-mark" aria-hidden="true">⤢</span>
    </a><figcaption>{caption}</figcaption></figure>'''


def work(item):
    field = item.get('area') or item['label']
    links = item.get('links', [])
    if 'url' in item:
        links = [{'label': item['linkLabel'], 'url': item['url']}]
    actions = ' '.join(reference(link['label'], link['url']) for link in links)
    if 'detail' in item:
        actions += f'<details><summary>Research notes</summary><p>{escape(item["detail"])}</p></details>'
    credits = ''
    if item.get('authors'):
        credits = f'<p class="authors">{authors(item["authors"], item.get("equal"))}</p>'
    if item.get('status'):
        credits += f'<p class="status">{escape(item["status"])} · {escape(item["year"])}</p>'
    field = f'{item["name"]} · {field}' if item.get('name') else field
    return f'''<article class="work" id="{item['id']}">
      {figure(item)}
      <div class="work-text"><p class="field">{escape(field)}</p>
      <h3>{escape(item['title'])}</h3>{credits}
      <p class="summary">{escape(item['summary'])}</p>
      <p class="role">{escape(item['contribution'])}</p>
      <div class="work-links">{actions}</div></div></article>'''


def experience(row):
    date, title, role, description, url, label = row
    return f'''<article class="experience"><p class="date">{escape(date)}</p><div>
      <h3>{escape(title)}</h3><p class="institution">{escape(role)}</p>
      <p>{escape(description)}</p>{reference(label, url)}</div></article>'''


schema = {'@context':'https://schema.org','@type':'Person','name':profile['name'],
          'alternateName':profile['chineseName'],'url':'https://roy823.github.io/',
          'email':profile['email'],'sameAs':[profile['github'],profile['scholar']],
          'affiliation':{'@type':'CollegeOrUniversity','name':'Tsinghua University'}}
honors = '\n'.join(f'<li><time>{escape(date)}</time><div><strong>{escape(award)}</strong><span>{escape(org)}</span></div></li>'
                   for date, award, org in profile['honors'])
# Both the margin tile and the animated band use the same molecular geometry.
svg_namespace = 'http://www.w3.org/2000/svg'
ET.register_namespace('', svg_namespace)
specimens = ET.parse(ROOT / 'assets/research-field.svg').find(f'{{{svg_namespace}}}defs')
def path_data(element_id):
    return specimens.find(f".//*[@id='{element_id}']").attrib['d']


# Render the moving strokes on the same paths as the scientific illustrations.
carbon = '<g class="carbon-art"><g class="molecular-drift"><use href="#hs-network"/></g></g>'
crystal = f'''<g class="lattice-art"><g class="crystal-rock">
    <use href="#ltp-view"/><path class="ion" pathLength="100" d="{path_data('ltp-hop')}"/>
  </g></g>'''
reactor = f'''<g class="flow-art"><use href="#flow-reactor"/>
    <path class="flow-trace" pathLength="150" d="{path_data('flow-channel')}"/>
  </g>'''


def margin_rail(side, motifs):
    tiles = ''.join(
        f'<svg class="specimen-svg" viewBox="{view_box}" focusable="false">{drawing}</svg>'
        for drawing, view_box in motifs
    )
    return f'<div class="specimen-rail rail-{side}" aria-hidden="true">{tiles}</div>'


carbon_tile = (carbon, '-152 -84 304 168')
crystal_tile = (crystal, '-43 -52 148 104')
reactor_tile = (reactor, '-6 -48 207 96')
margin_rails = (margin_rail('left', [crystal_tile, reactor_tile, carbon_tile, crystal_tile, reactor_tile])
                + margin_rail('right', [reactor_tile, carbon_tile, crystal_tile, reactor_tile, crystal_tile]))
page = Template((ROOT / 'scripts/home.html').read_text()).substitute(
    specimen_defs=ET.tostring(specimens, encoding='unicode'), margin_rails=margin_rails,
    carbon_motif=carbon, crystal_motif=crystal, flow_motif=reactor,
    workshop=(ROOT / 'scripts/workshop.html').read_text().strip(),
    schema=json.dumps(schema, ensure_ascii=False), email=escape(profile['email']),
    scholar=escape(profile['scholar']), github=escape(profile['github']),
    research='\n'.join(work(item) for item in profile['research']),
    projects='\n'.join(work(item) for item in profile['furtherWork']),
    experience='\n'.join(experience(row) for row in profile['experience']),
    honors=honors, updated=escape(profile['updated']))
(ROOT / 'index.html').write_text(page)
