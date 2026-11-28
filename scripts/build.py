#!/usr/bin/env python3
"""Render the static academic homepage using only the Python standard library."""
import json
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
data = json.loads((ROOT / 'data/profile.json').read_text())
e = escape

def author_line(names):
    return ', '.join('<strong>' + e(n) + '</strong>' if n == data['name'] else e(n)
                     for n in names.split('; '))

def publication(p):
    links = ''.join(f'<a class="paper-link" href="{e(x["url"])}">{e(x["label"])}</a>' for x in p['links'])
    if not links:
        links = '<span class="pending">arXiv link forthcoming</span>'
    return f'''<article class="research-entry" id="{p['id']}">
      <div class="research-visual">
        <a class="figure-link" href="{p['image']}" data-figure data-caption="{e(p['alt'])}" aria-label="Enlarge {e(p['area'])} figure">
          <img src="{p['image']}" alt="{e(p['alt'])}" loading="lazy" decoding="async" width="960" height="640">
          <span class="figure-hint">View figure</span>
        </a>
        <span class="figure-credit">From our {e(p['year'])} manuscript</span>
      </div>
      <div class="research-copy">
        <p class="eyebrow">{e(p['area'])}</p>
        <h3>{e(p['shortTitle'])}</h3>
        <p>{e(p['summary'])}</p>
        <p class="contribution">{e(p['contribution'])}</p>
        <div class="publication">
          <h4>{e(p['title'])}</h4>
          <p class="authors">{author_line(p['authors'])}</p>
          <p class="publication-status">{e(p['status'])} <span aria-hidden="true">/</span> {e(p['year'])}</p>
          <div class="paper-actions">{links}<details><summary>Research notes</summary><p>{e(p['detail'])}</p></details></div>
        </div>
      </div>
    </article>'''

research = '\n'.join(publication(p) for p in data['research'])
projects = '\n'.join(f'''<article class="project-row"><div><p class="eyebrow">{e(p['label'])}</p><h3>{e(p['title'])}</h3></div><div><p>{e(p['description'])}</p><p class="project-role">{e(p['role'])}</p></div><a class="text-link" href="{e(p['url'])}">{e(p['linkLabel'])}</a></article>''' for p in data['projects'])
honors = ''.join(f'<li><time>{e(year)}</time><div><strong>{e(title)}</strong><span>{e(org)}</span></div></li>' for year,title,org in data['honors'])
schema = json.dumps({'@context':'https://schema.org','@type':'Person','name':data['name'],'alternateName':data['chineseName'],'url':'https://roy823.github.io/','email':data['email'],'affiliation':{'@type':'CollegeOrUniversity','name':'Tsinghua University'},'sameAs':[data['github'],data['scholar']],'knowsAbout':['Chemical engineering','Computational materials','Ion migration','AI for science']},ensure_ascii=False)

page = r'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f8f9fc">
  <title>Chengrui Xu | Chemical Engineering, Materials & AI</title>
  <meta name="description" content="Chengrui Xu, undergraduate researcher at Tsinghua University. Continuous-flow synthesis, ion-migration mechanisms, and AI for molecular discovery.">
  <link rel="canonical" href="https://roy823.github.io/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="Chengrui Xu · Chemistry, materials, and computation">
  <meta property="og:description" content="Understanding how chemical systems form and change, through experiment and computation.">
  <meta property="og:url" content="https://roy823.github.io/">
  <meta property="og:image" content="https://roy823.github.io/assets/geosaddle-framework.webp">
  <meta property="og:image:alt" content="The GeoSaddle framework for periodic ion-migration networks">
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="styles.css">
  <script type="application/ld+json">__SCHEMA__</script>
  <script src="main.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="header-inner">
      <a class="wordmark" href="#about" aria-label="Chengrui Xu, home"><span class="name-seal" lang="zh-CN">许</span><span>Chengrui Xu</span></a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav" hidden>Menu <span aria-hidden="true">＋</span></button>
      <nav id="site-nav" aria-label="Main navigation">
        <a href="#research">Research</a><a href="#projects">Projects</a><a href="#background">Background</a><a href="#beyond">Beyond the lab</a><a href="#contact">Contact</a>
      </nav>
    </div>
  </header>
  <main id="main">
    <section class="hero container" id="about" aria-labelledby="name">
      <div class="hero-copy">
        <p class="eyebrow">Tsinghua University <span aria-hidden="true">/</span> Tanwei College</p>
        <h1 id="name">Chengrui Xu <span lang="zh-CN">许呈睿</span></h1>
        <p class="hero-thought">What happens <em>between</em><br>the states we observe?</p>
        <p class="intro">I study how chemical systems form and change. My work combines experiments and computation to understand the intermediate states, transitions, and pathways behind their behavior.</p>
        <p class="intro">I am a senior at Tsinghua University, with training in chemistry, chemical engineering, and computer science. My recent research spans continuous-flow materials synthesis, ion-migration networks, and the use of AI models to guide molecular screening.</p>
        <div class="hero-links"><a class="button" href="#research">Explore my research</a><a class="text-link" href="__SCHOLAR__">Google Scholar</a><a class="text-link" href="https://github.com/roy823">GitHub</a><a class="text-link" href="mailto:xucr23@mails.tsinghua.edu.cn">Email</a></div>
      </div>
      <figure class="hero-figure">
        <div class="figure-topline"><span>States, paths & possibilities</span><span class="small-cross" aria-hidden="true">＋</span></div>
        <div class="hero-image-wrap"><img src="assets/lgps-relays.webp" width="1005" height="615" alt="Three-lithium and four-lithium relay pathways through the LGPS crystal, identified with GeoSaddle." fetchpriority="high"></div>
        <figcaption><span class="caption-title">Following ions through a crystal.</span><span>Cooperative migration in LGPS, from GeoSaddle.</span><a href="#geosaddle">About this work</a></figcaption>
      </figure>
    </section>

    <div class="news-strip container" aria-label="Latest updates"><span class="eyebrow">November 2026</span><p>New preprints on <a href="#hsgdy">HsGDY synthesis</a> and <a href="#dti">drug–target screening</a>. <a href="#geosaddle">GeoSaddle</a> has been submitted to arXiv.</p></div>

    <section class="section container" id="research" aria-labelledby="research-title">
      <div class="section-heading"><div><p class="eyebrow">Selected research & preprints</p><h2 id="research-title">From formation to mechanism.</h2></div><p class="section-intro">I work across the lab and the computer, using each to ask questions the other leaves open.</p></div>
      __RESEARCH__
      <p class="authorship-note">Co-first authorship denotes equal contribution.</p>
    </section>

    <section class="project-section" id="projects" aria-labelledby="projects-title"><div class="container section">
      <div class="section-heading"><div><p class="eyebrow">Methods & open source</p><h2 id="projects-title">Thinking in processes.</h2></div><p class="section-intro">I am also interested in how chemical processes organize computation: how candidates are formed, retained, refined, and selected.</p></div>
      __PROJECTS__
      <div class="forward-note"><span class="eyebrow">Looking ahead</span><p>I would like to connect chemical reaction proposals with three-dimensional transition-state searches, and use verified connectivity and barriers to distinguish competing mechanisms.</p></div>
    </div></section>

    <section class="section container" id="background" aria-labelledby="background-title">
      <div class="section-heading"><div><p class="eyebrow">Education & research experience</p><h2 id="background-title">Across disciplines, in practice.</h2></div></div>
      <div class="background-grid"><div class="experience-list">
        <article class="experience"><p class="date">2023 – 2027 <span>(expected)</span></p><h3>Tsinghua University</h3><p class="role">Undergraduate · Tanwei College</p><p>Dual bachelor's program in Fundamental Science (Chemistry & Biology) and Interdisciplinary Engineering, with a Chemical Engineering & Computer Science focus.</p><p class="gpa">GPA <strong>3.98 / 4.00</strong></p></article>
        <article class="experience"><p class="date">Summer 2026</p><h3>National University of Singapore</h3><p class="role">Visiting Undergraduate Researcher</p><p>With <strong>Prof. Shyue Ping Ong</strong>, Department of Materials Science and Engineering. Developed GeoSaddle for geometry-guided saddle searches and periodic ion-migration networks.</p></article>
        <article class="experience"><p class="date">Research at Tsinghua</p><h3>Experiment and computation</h3><p>Continuous-flow HsGDY synthesis with <strong>Prof. Jianhong Xu</strong>; drug–target model evaluation and generative materials discovery with <strong>Prof. Xiaonan Wang</strong>.</p></article>
      </div><aside class="background-aside" aria-labelledby="honors-title"><h3 id="honors-title">Selected honors</h3><ul class="honors">__HONORS__</ul><div class="toolbox"><h3>Research toolkit</h3><p><strong>Computation</strong><br>Python · PyTorch · ASE · pymatgen · RDKit · VASP · NEB & saddle searches</p><p><strong>Experiment</strong><br>Chemical synthesis · Continuous-flow microreactors · Diffraction, spectroscopy & sorption analysis</p></div></aside></div>
    </section>

    <section class="beyond-section" id="beyond" aria-labelledby="beyond-title"><div class="container section">
      <div class="section-heading"><div><p class="eyebrow">A little beyond the lab</p><h2 id="beyond-title">Music, ink, and imagined worlds.</h2></div><span class="personal-mark" lang="zh-CN" aria-hidden="true">听 · 书 · 想</span></div>
      <div class="personal-grid">
        <article><span class="personal-label">Music</span><h3>Listening as part of an ensemble.</h3><p>I play saxophone and lead the saxophone section of Tsinghua's Military Band. Rehearsals, teaching younger players, and performing together are a substantial part of my university life. I performed in the band's 110th-anniversary concert.</p></article>
        <article><span class="personal-label">Calligraphy</span><h3>A long-standing practice.</h3><p>Calligraphy and saxophone are the interests I have stayed with longest. I still make time for brush and ink, and have tried writing haiku with a calligraphy brush.</p></article>
        <article><span class="personal-label">Science fiction</span><h3>The questions that stay.</h3><p>I am drawn to Stanisław Lem's <em>Solaris</em>: the attempt to understand a material world whose behavior exceeds our familiar explanations. That question also finds its way into how I think about science.</p></article>
      </div>
      <p class="small-personal-note">Also in the mix: game music, learning to arrange music, and the worlds of Touhou and Octopath Traveler.</p>
    </div></section>

    <section class="contact-section container" id="contact" aria-labelledby="contact-title"><div><p class="eyebrow">Get in touch</p><h2 id="contact-title">Let's compare notes.</h2><p>I welcome conversations about chemical mechanisms, materials, and computation.</p></div><div class="contact-links"><a class="email-link" href="mailto:xucr23@mails.tsinghua.edu.cn">xucr23@mails.tsinghua.edu.cn</a><div><a href="__SCHOLAR__">Google Scholar</a><a href="https://github.com/roy823">GitHub</a></div></div></section>
  </main>
  <footer class="site-footer container"><p>Chengrui Xu <span lang="zh-CN">许呈睿</span></p><p>Last updated __UPDATED__</p><a href="#about">Back to top</a></footer>
  <dialog class="figure-dialog" aria-labelledby="figure-caption"><div class="dialog-top"><p id="figure-caption"></p><button type="button" class="dialog-close">Close <span aria-hidden="true">×</span></button></div><img class="dialog-image" alt=""></dialog>
</body>
</html>'''
for name,value in {'SCHEMA':schema,'RESEARCH':research,'PROJECTS':projects,'HONORS':honors,'UPDATED':data['updated'],'SCHOLAR':e(data['scholar'])}.items():
    page = page.replace('__'+name+'__',value)
(ROOT / 'index.html').write_text(page)
print('Rendered index.html from data/profile.json')
