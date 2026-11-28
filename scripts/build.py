#!/usr/bin/env python3
"""Build the static homepage; Python standard library only."""
import json
from html import escape as e
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
data = json.loads((ROOT / 'data/profile.json').read_text())

def authors(names, equal=False):
    result = []
    for i, name in enumerate(names.split('; ')):
        label = '<strong>' + e(name) + '</strong>' if name == data['name'] else e(name)
        result.append(label + ('<sup>*</sup>' if equal and i < 2 else ''))
    return ', '.join(result)

def figure(p):
    return f'''<a class="figure-link" href="{e(p['image'])}" data-figure data-caption="{e(p['alt'])}" aria-label="Enlarge {e(p.get('name', p.get('area', 'research')))} figure"><img src="{e(p['image'])}" alt="{e(p['alt'])}" loading="lazy" decoding="async" width="{p.get('width',800)}" height="{p.get('height',800)}"><span aria-hidden="true">↗</span></a>'''

def publication(p):
    links = ''.join(f'<a href="{e(x["url"])}">{e(x["label"])}</a>' for x in p['links'])
    if not links: links = '<span class="pending">arXiv link forthcoming</span>'
    return f'''<article class="research-entry" id="{p['id']}">
    <div class="research-visual">{figure(p)}<span class="area">{e(p['area'])}</span></div>
    <div class="research-copy"><h3>{e(p['title'])}</h3>
    <p class="authors">{authors(p['authors'],p.get('equal'))}</p>
    <p class="status">{e(p['status'])} · {e(p['year'])}</p>
    <p class="summary">{e(p['summary'])}</p>
    <p class="contribution"><span>My work</span> {e(p['contribution'])}</p>
    <div class="paper-links">{links}</div>
    <details class="research-notes"><summary>Research notes</summary><p>{e(p['detail'])}</p></details>
    </div></article>'''

def project(p):
    people = '<p class="authors">'+authors(p['authors'])+'</p>' if p.get('authors') else ''
    illustration = '<details class="project-figure"><summary>View a configuration</summary>'+figure(p)+'</details>' if p.get('image') else ''
    return f'''<article class="project-entry" id="{p['id']}"><div class="project-meta"><h3>{e(p['name'])}</h3><p>{e(p['label'])}</p></div><div class="project-copy"><h4>{e(p['title'])}</h4>{people}<p class="summary">{e(p['summary'])}</p><p class="contribution"><span>My work</span> {e(p['contribution'])}</p><div class="paper-links"><a href="{e(p['url'])}">{e(p['linkLabel'])}</a></div>{illustration}</div></article>'''

honors = ''.join(f'<li><time>{e(y)}</time><span>{e(t)}<small>{e(o)}</small></span></li>' for y,t,o in data['honors'])
schema = json.dumps({'@context':'https://schema.org','@type':'Person','name':data['name'],'alternateName':data['chineseName'],'url':'https://roy823.github.io/','email':data['email'],'affiliation':{'@type':'CollegeOrUniversity','name':'Tsinghua University'},'sameAs':[data['github'],data['scholar']]},ensure_ascii=False)
page = r'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#faf9f6">
  <title>Chengrui Xu | Tsinghua University</title>
  <meta name="description" content="Chengrui Xu, undergraduate at Tsinghua University. Research in continuous-flow synthesis, ion-migration networks, and AI for molecular discovery.">
  <link rel="canonical" href="https://roy823.github.io/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="Chengrui Xu · 许呈睿">
  <meta property="og:description" content="Chemical engineering, materials, and computation. Tsinghua University.">
  <meta property="og:url" content="https://roy823.github.io/">
  <meta property="og:image" content="https://roy823.github.io/assets/geosaddle-framework.webp">
  <meta property="og:image:alt" content="GeoSaddle framework for periodic ion-migration networks">
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  <script>try{if(localStorage.getItem('cx-theme')==='night')document.documentElement.dataset.theme='night'}catch(e){}</script>
  <link rel="stylesheet" href="styles.css">
  <script type="application/ld+json">__SCHEMA__</script>
  <script src="main.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="page">
    <header class="site-header">
      <a class="wordmark" href="#about" aria-label="Chengrui Xu, home">roy823<span aria-hidden="true"> /</span></a>
      <nav id="site-nav" aria-label="Main navigation"><a href="#research">Research</a><a href="#background">Background</a><a href="#projects">Other work</a><a href="#beyond">Elsewhere</a></nav>
      <button class="theme-toggle" type="button" aria-label="Use night theme" title="After hours" hidden><span aria-hidden="true">◐</span></button>
    </header>
    <main id="main">
      <section class="intro section-row" id="about" aria-labelledby="name">
        <div class="margin-note intro-note"><span class="seal" lang="zh-CN" aria-hidden="true">许</span><span>Tsinghua<br>Tanwei College</span></div>
        <div class="section-body">
          <h1 id="name">Chengrui Xu <span lang="zh-CN">许呈睿</span></h1>
          <p class="affiliation">Chemical engineering · Materials · Computation</p>
          <p>I am a senior at <strong>Tsinghua University</strong>, studying chemistry, chemical engineering, and computer science.</p>
          <p>My research combines continuous-flow experiments, atomistic simulation, and machine learning to study how materials form and evolve. I am interested in connecting reaction mechanisms with transition-state networks, and in computational methods inspired by chemical processes.</p>
          <div class="profile-links"><a href="mailto:__EMAIL__">__EMAIL__</a><a href="__SCHOLAR__">Scholar ↗</a><a href="__GITHUB__">GitHub ↗</a></div>
        </div>
      </section>
      <section class="section-row" id="research" aria-labelledby="research-title">
        <div class="margin-note"><span class="section-index">01</span><h2 id="research-title">Research</h2><p>Selected work<br> 2026</p></div>
        <div class="section-body research-list">__RESEARCH__<p class="authorship-note">* Equal contribution.</p></div>
      </section>
      <section class="section-row" id="background" aria-labelledby="background-title">
        <div class="margin-note"><span class="section-index">02</span><h2 id="background-title">Background</h2></div>
        <div class="section-body">
          <div class="experience"><div><h3>Tsinghua University</h3><p class="date">2023–2027 (expected)</p></div><p>Dual bachelor’s program in Fundamental Science (Chemistry & Biology) and Interdisciplinary Engineering (Chemical Engineering & Computer Science).<br><span class="gpa">GPA 3.98 / 4.00</span></p></div>
          <div class="experience"><div><h3>National University of Singapore</h3><p class="date">Summer 2026</p></div><p>Visiting Undergraduate Researcher with <strong>Prof. Shyue Ping Ong</strong>, Materials Science and Engineering.</p></div>
          <p class="mentors">At Tsinghua, I work with <strong>Prof. Jianhong Xu</strong> on continuous-flow synthesis and <strong>Prof. Xiaonan Wang</strong> on AI for molecular and materials discovery.</p>
          <details class="honors-details"><summary>Selected honors</summary><ul class="honors">__HONORS__</ul></details>
        </div>
      </section>
      <section class="section-row" id="projects" aria-labelledby="projects-title">
        <div class="margin-note"><span class="section-index">03</span><h2 id="projects-title">Other work</h2><p>Research &<br> course projects</p></div>
        <div class="section-body">__PROJECTS__
          <details class="software-details"><summary>More code & contributions</summary><ul class="software"><li><a href="https://github.com/roy823/LithiumVision">LithiumVision</a> — crystal generation, screening, and conductivity prediction for solid-state electrolytes, using MatterGen and CEGNet.</li><li><a href="https://github.com/coleygroup/FRIGID/issues/1">FRIGID</a> — aromatic-atom counting bug report, with a proposed fix and regression tests.</li></ul></details>
        </div>
      </section>
      <section class="section-row personal-section" id="beyond" aria-labelledby="beyond-title">
        <div class="margin-note"><span class="section-index">04</span><h2 id="beyond-title">Elsewhere</h2><p lang="ja">余白</p></div>
        <div class="section-body"><p>I play saxophone and lead the saxophone section of Tsinghua’s Military Band. Away from rehearsals, I enjoy Chinese calligraphy, science fiction (especially Lem’s <em>Solaris</em>), and the music of <em>Touhou</em> and <em>Octopath Traveler</em>.</p><p class="personal-note">Occasionally: arranging music, or trying a haiku with a calligraphy brush.</p></div>
      </section>
    </main>
    <footer class="site-footer"><span class="footer-signature">cx <span aria-hidden="true">/</span> 许呈睿</span><span>Updated __UPDATED__</span><button class="secret-toggle" type="button" aria-label="Open the extra stage" title="Extra stage" hidden>☆</button><a href="#about" aria-label="Back to top">↑</a></footer>
  </div>
  <dialog class="figure-dialog" aria-labelledby="figure-caption"><div class="dialog-top"><p id="figure-caption"></p><button type="button" class="dialog-close" aria-label="Close figure">×</button></div><img class="dialog-image" alt=""></dialog>
  <dialog class="extra-dialog" aria-labelledby="extra-title"><div class="dialog-top"><h2 id="extra-title"><span>EXTRA</span> <span lang="ja">幻想郷</span></h2><button type="button" class="extra-close" aria-label="Close extra stage">×</button></div><canvas width="720" height="600" aria-label="A small purple and pink spiral pattern inspired by Touhou"></canvas><div class="extra-footer"><p>A small nod to Touhou.</p><button class="replay" type="button">Replay ↻</button></div></dialog>
</body>
</html>'''
for key, value in {'SCHEMA':schema,'RESEARCH':'\n'.join(publication(p) for p in data['research']),'PROJECTS':'\n'.join(project(p) for p in data['furtherWork']),'HONORS':honors,'UPDATED':data['updated'],'EMAIL':e(data['email']),'SCHOLAR':e(data['scholar']),'GITHUB':e(data['github'])}.items():
    page=page.replace('__'+key+'__',value)
(ROOT/'index.html').write_text(page)
print('Rendered index.html')
