#!/usr/bin/env python3
"""Static site generator for dcower.com.

Reads structured data from data/{bio,experience,projects}.json and outputs
clean, zero-runtime-bloat static HTML pages for GitHub Pages.

Usage:
    uv run build.py
"""

from __future__ import annotations

import datetime
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"

THEME_INIT_SCRIPT = """<script>
(function(){try{var t=localStorage.getItem('theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();
</script>"""

SUN_ICON = '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
MOON_ICON = '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'


def esc(text: str) -> str:
    return html.escape(str(text), quote=True)


def render_inline_md(text: str) -> str:
    """Escape text while converting safe inline [label](https://...) markdown links."""
    parts: list[str] = []
    last = 0
    for m in re.finditer(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", text):
        parts.append(esc(text[last : m.start()]))
        label, url = m.group(1), m.group(2)
        parts.append(f'<a href="{esc(url)}" target="_blank" rel="noopener noreferrer">{esc(label)}</a>')
        last = m.end()
    parts.append(esc(text[last:]))
    return "".join(parts)


def load_json(name: str):
    return json.loads((DATA_DIR / name).read_text(encoding="utf-8"))


def render_inline_links(items: list[dict[str, str]], extra_html: list[str] | None = None) -> str:
    parts: list[str] = []
    for item in items:
        url = item["url"]
        label = esc(item["label"])
        external = url.startswith("http://") or url.startswith("https://")
        attrs = ' target="_blank" rel="noopener noreferrer"' if external else ""
        parts.append(f'<a href="{esc(url)}"{attrs}>{label}</a>')
    if extra_html:
        parts.extend(extra_html)
    return '\n          <span class="sep" aria-hidden="true">/</span>\n          '.join(parts)


INSTITUTIONS = {
    "Waymo": "Waymo",
    "Google": "Google",
    "York University": "York University",
    "Boise State University": "Boise State",
}


def format_institution(p: dict) -> str:
    return INSTITUTIONS.get(p.get("context", ""), "")


def render_media_block(p: dict, *, include_gallery: bool = False) -> tuple[str, bool]:
    gallery = p.get("gallery") if include_gallery else None
    has_video = bool(p.get("video"))
    has_image = bool(p.get("image")) and not gallery
    has_yt = bool(p.get("youtubeId"))

    img_classes = []
    if p.get("brightImage"):
        img_classes.append("bright-image")
    fit_mode = p.get("fitContain")
    media_extra = ""
    if fit_mode:
        img_classes.append("fit-contain")
        media_extra = f" bg-{fit_mode}"
    img_cls = f' class="{" ".join(img_classes)}"' if img_classes else ""

    if has_video:
        return (
            f"""
        <div class="project-media">
          <video src="{esc(p['video'])}" autoplay loop muted playsinline preload="metadata" aria-label="{esc(p.get('imageAlt', p['title']))}"></video>
        </div>""",
            True,
        )
    if has_image and has_yt:
        return (
            f"""
        <div class="project-media{media_extra}">
          <button type="button" class="media-trigger" data-youtube-id="{esc(p['youtubeId'])}" data-youtube-title="{esc(p['title'])}" aria-label="Play video for {esc(p['title'])}">
            <img src="{esc(p['image'])}" alt="{esc(p.get('imageAlt', p['title']))}"{img_cls} loading="lazy">
            <span class="play-badge" aria-hidden="true"><span>&#9654;</span></span>
          </button>
        </div>""",
            True,
        )
    if has_image:
        return (
            f"""
        <div class="project-media{media_extra}">
          <button type="button" class="media-trigger" data-lightbox-src="{esc(p['image'])}" data-lightbox-caption="{esc(p.get('imageAlt', p['title']))}" aria-label="Enlarge image for {esc(p['title'])}">
            <img src="{esc(p['image'])}" alt="{esc(p.get('imageAlt', p['title']))}"{img_cls} loading="lazy">
          </button>
        </div>""",
            True,
        )
    return ("", False)


def render_project_row(p: dict, *, show_gallery: bool = False, show_groups: bool = True) -> str:
    gallery = p.get("gallery") if show_gallery else None
    media_html, has_media = render_media_block(p, include_gallery=show_gallery)

    gallery_html = ""
    if gallery:
        tiles = []
        for item in gallery:
            tiles.append(
                f'<a class="gallery-tile" href="{esc(item["url"])}" target="_blank" rel="noopener noreferrer">'
                f'<img src="{esc(item["image"])}" alt="{esc(item["label"])}" loading="lazy">'
                f'<span class="gallery-tile-label">{esc(item["label"])}</span></a>'
            )
        if p.get("galleryMoreUrl"):
            tiles.append(
                f'<a class="gallery-tile gallery-tile-more" href="{esc(p["galleryMoreUrl"])}" target="_blank" rel="noopener noreferrer">'
                f'All exhibits ↗<span>dcower.com/anachronisms</span></a>'
            )
        gal_cls = "project-gallery cols-2" if len(tiles) == 2 else "project-gallery"
        gallery_html = f'\n          <div class="{gal_cls}">\n            ' + "\n            ".join(tiles) + "\n          </div>"

    active_links = p.get("homeLinks") if (not show_groups and p.get("homeLinks")) else p.get("links", [])
    primary_url = p.get("galleryMoreUrl") or (active_links[0]["url"] if active_links else "")
    if primary_url:
        title_html = f'<a href="{esc(primary_url)}" target="_blank" rel="noopener noreferrer">{esc(p["title"])}</a>'
    else:
        title_html = esc(p["title"])

    extra_links: list[str] = []
    if p.get("auxImage"):
        aux_label = esc(p.get("auxLabel", "Poster"))
        extra_links.append(
            f'<button type="button" class="link-btn" data-lightbox-src="{esc(p["auxImage"])}" '
            f'data-lightbox-caption="{esc(p["title"])} — {aux_label}">{aux_label}</button>'
        )

    footer_block = ""
    if active_links or extra_links:
        footer_block = f"""
          <div class="project-footer">
            <div class="project-links">
              {render_inline_links(active_links, extra_links)}
            </div>
          </div>"""

    institution = format_institution(p)
    badge_html = f'<span class="meta-badge">{esc(p["badge"])}</span>' if (show_groups and p.get("badge")) else ""
    meta_text = f"{esc(institution)} · {esc(p['date'])}" if institution else esc(p["date"])

    row_cls = "project-row" if has_media else "project-row no-media"
    cats = p.get("categories") or ([p["category"]] if p.get("category") else ["other"])
    cat_attr = f' data-categories="{esc(",".join(cats))}"'

    return f"""
      <article class="{row_cls}"{cat_attr}>{media_html}
        <div class="project-content">
          <div class="project-header">
            <h3 class="project-title">{title_html}</h3>
            <div class="project-meta-wrap">
              {badge_html}
              <span class="project-meta">{meta_text}</span>
            </div>
          </div>
          <p class="project-summary">{esc(p['summary'])}</p>{gallery_html}{footer_block}
        </div>
      </article>"""


def render_shell(
    *,
    title: str,
    description: str,
    canonical_path: str,
    active_nav: str,
    body_html: str,
    json_ld: dict,
    bio: dict,
    include_lightbox: bool = False,
) -> str:
    canonical_url = bio["url"].rstrip("/") + canonical_path
    year = datetime.date.today().year
    ld_str = json.dumps(json_ld, indent=2)

    nav_items = [
        ("home", "Home", "/"),
        ("experience", "Experience", "/experience/"),
        ("projects", "Projects", "/projects/"),
    ]
    nav_links = []
    for key, label, href in nav_items:
        active_attrs = ' class="active" aria-current="page"' if key == active_nav else ""
        nav_links.append(f'<a href="{href}"{active_attrs}>{label}</a>')
    nav_html = "\n          ".join(nav_links)

    lightbox_html = ""
    if include_lightbox:
        lightbox_html = """
  <dialog id="lightbox" class="lightbox" aria-label="Image preview">
    <div class="lightbox-bar">
      <p id="lightbox-caption" class="lightbox-caption"></p>
      <button type="button" id="lightbox-close" class="lightbox-close" aria-label="Close image preview">Close</button>
    </div>
    <img id="lightbox-img" class="lightbox-img" src="" alt="">
  </dialog>"""

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(description)}">
  <link rel="canonical" href="{esc(canonical_url)}">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="{esc(canonical_url)}">
  <meta property="og:image" content="{esc(bio['url'].rstrip('/') + bio['photo'])}">
  <link rel="icon" type="image/svg+xml" href="/img/favicon.svg?v=2">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&display=swap" rel="stylesheet">
  {THEME_INIT_SCRIPT}
  <link rel="stylesheet" href="/css/site.css?v=3">
  <script src="/brand/brand.js?v=7" defer></script>
  <script type="application/ld+json">
{ld_str}
  </script>
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <dc-brand href="/" label="{esc(bio['name'])}"><a class="site-brand" href="/">{esc(bio['name'])}</a></dc-brand>
      <nav class="site-nav" aria-label="Primary">
        {nav_html}
        <button type="button" id="theme-toggle" class="theme-toggle" aria-label="Toggle color theme" title="Toggle light/dark mode">
          {SUN_ICON}{MOON_ICON}
        </button>
      </nav>
    </div>
  </header>

  <main>
    <div class="container">
{body_html}
    </div>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span><a href="mailto:{esc(bio['email'])}">{esc(bio['email'])}</a></span>
      <span>© {year} {esc(bio['name'])}</span>
    </div>
  </footer>{lightbox_html}
  <script src="/js/site.js?v=2" defer></script>
</body>
</html>
"""


def build_home(bio: dict, projects: list[dict]) -> str:
    by_id = {p["id"]: p for p in projects}
    featured = [by_id[pid] for pid in bio.get("featuredProjectIds", []) if pid in by_id]

    paragraphs_html = "\n          ".join(f"<p>{render_inline_md(p)}</p>" for p in bio["paragraphs"])
    featured_html = "\n".join(render_project_row(p, show_groups=False) for p in featured)

    body = f"""      <section class="hero">
        <div class="hero-body">
          <h1 class="sr-only">{esc(bio['name'])}</h1>
          <p class="hero-lead">{esc(bio['lead'])}</p>
          {paragraphs_html}
          <div class="inline-links">
            {render_inline_links(bio['links'])}
          </div>
        </div>
        <img class="hero-photo" src="{esc(bio['photo'])}" alt="{esc(bio['name'])}">
      </section>

      <dc-wave aria-hidden="true"></dc-wave>

      <section class="section" aria-labelledby="selected-work">
        <div class="section-header">
          <h2 id="selected-work" class="section-title">Selected Work</h2>
          <a class="section-more" href="/projects/">All projects →</a>
        </div>
        <div class="project-list plain">{featured_html}
        </div>
      </section>"""

    ld = {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": bio["name"],
        "url": bio["url"] + "/",
        "jobTitle": "Tech Lead / Manager",
        "worksFor": {"@type": "Organization", "name": "Waymo"},
        "sameAs": [l["url"] for l in bio["links"] if l["url"].startswith("http")],
    }
    return render_shell(
        title=bio["title"],
        description=bio["metaDescription"],
        canonical_path="/",
        active_nav="home",
        body_html=body,
        json_ld=ld,
        bio=bio,
        include_lightbox=True,
    )


def render_role(role: dict) -> str:
    if role.get("highlights"):
        items = "\n            ".join(f"<li>{esc(h)}</li>" for h in role["highlights"])
        body_inner = f'<ul class="role-highlights">\n            {items}\n          </ul>'
    else:
        body_inner = "\n          ".join(f"<p>{esc(p)}</p>" for p in role["description"])
    tags_html = ""
    if role.get("tags"):
        tags_str = " · ".join(esc(t) for t in role["tags"])
        tags_html = f'\n        <p class="role-skills">{tags_str}</p>'

    subsections: list[str] = []

    if role.get("awards"):
        items = []
        for aw in role["awards"]:
            meta_parts = [p for p in (aw.get("venue"), aw.get("date")) if p]
            meta_html = f' <span class="artifact-meta">{" · ".join(esc(p) for p in meta_parts)}</span>' if meta_parts else ""
            if aw.get("url"):
                items.append(f'<li><a href="{esc(aw["url"])}" target="_blank" rel="noopener noreferrer">{esc(aw["title"])}</a>{meta_html}</li>')
            else:
                items.append(f'<li><span>{esc(aw["title"])}</span>{meta_html}</li>')
        items_html = "\n            ".join(items)
        subsections.append(f"""
        <div class="role-subsection">
          <h3 class="role-subsection-label">Awards</h3>
          <ul class="artifact-list">
            {items_html}
          </ul>
        </div>""")

    if role.get("publications"):
        items = "\n            ".join(
            f'<li><a href="{esc(pub["url"])}" target="_blank" rel="noopener noreferrer">{esc(pub["title"])}</a> '
            f'<span class="artifact-meta">{esc(pub["venue"])} · {esc(pub["date"])}</span></li>'
            for pub in role["publications"]
        )
        subsections.append(f"""
        <div class="role-subsection">
          <h3 class="role-subsection-label">Publications</h3>
          <ul class="artifact-list">
            {items}
          </ul>
        </div>""")

    if role.get("patents"):
        items = "\n            ".join(
            f'<li><a href="{esc(pat["url"])}" target="_blank" rel="noopener noreferrer">{esc(pat["title"])}</a> '
            f'<span class="artifact-meta">{esc(pat["id"])} · {esc(pat["date"])}</span></li>'
            for pat in role["patents"]
        )
        subsections.append(f"""
        <div class="role-subsection">
          <h3 class="role-subsection-label">Patents</h3>
          <ul class="artifact-list">
            {items}
          </ul>
        </div>""")

    if role.get("links"):
        subsections.append(f"""
        <div class="role-subsection">
          <h3 class="role-subsection-label">Links</h3>
          <div class="project-links">
            {render_inline_links(role['links'])}
          </div>
        </div>""")

    return f"""
      <article class="role-item">
        <div class="role-top">
          <div class="role-heading">
            <div class="role-company-row">
              <h2 class="role-company">{esc(role['company'])}</h2>
              <span class="role-meta">{esc(role['duration'])} · {esc(role['location'])}</span>
            </div>
            <p class="role-title">{esc(role['title'])}</p>
          </div>
        </div>
        <div class="role-body">
          {body_inner}
        </div>{tags_html}{''.join(subsections)}
      </article>"""


def build_experience(bio: dict, exp: dict) -> str:
    roles_html = "\n".join(render_role(r) for r in exp["roles"])

    edu_rows = []
    for edu in exp.get("education", []):
        honors = ""
        if edu.get("honors"):
            honors = f'<div class="simple-row-sub">{" · ".join(esc(h) for h in edu["honors"])}</div>'
        edu_rows.append(f"""
          <div>
            <div class="simple-row">
              <span class="simple-row-main">{esc(edu['institution'])} — {esc(edu['degree'])}</span>
              <span class="simple-row-meta">{esc(edu['date'])} · {esc(edu['location'])}</span>
            </div>
            {honors}
          </div>""")

    talk_rows = []
    for talk in exp.get("talks", []):
        if talk.get("url"):
            title_el = f'<a href="{esc(talk["url"])}" target="_blank" rel="noopener noreferrer">{esc(talk["title"])}</a>'
        else:
            title_el = esc(talk["title"])
        talk_rows.append(f"""
          <div class="simple-row">
            <span class="simple-row-main">{title_el} <span class="artifact-meta">— {esc(talk['venue'])}</span></span>
            <span class="simple-row-meta">{esc(talk['date'])}</span>
          </div>""")

    body = f"""      <header class="page-header">
        <h1>Experience</h1>
        <p class="page-subtitle">Roles across ML data infrastructure, AR/VR media, compiler optimization, and graphics research.</p>
      </header>

      <dc-wave aria-hidden="true"></dc-wave>

      <section class="role-list" aria-label="Work experience">{roles_html}
      </section>

      <section class="section-divider" aria-labelledby="education">
        <div class="section-header">
          <h2 id="education" class="section-title">Education</h2>
        </div>
        <div class="simple-list">{''.join(edu_rows)}
        </div>
      </section>

      <section class="section-divider" aria-labelledby="talks">
        <div class="section-header">
          <h2 id="talks" class="section-title">Selected Talks &amp; Presentations</h2>
        </div>
        <div class="simple-list">{''.join(talk_rows)}
        </div>
      </section>"""

    ld = {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        "name": f"Experience — {bio['name']}",
        "url": bio["url"] + "/experience/",
        "mainEntity": {"@type": "Person", "name": bio["name"], "url": bio["url"] + "/"},
    }
    return render_shell(
        title=f"Experience — {bio['name']}",
        description=f"Professional experience, publications, patents, and talks of {bio['name']}.",
        canonical_path="/experience/",
        active_nav="experience",
        body_html=body,
        json_ld=ld,
        bio=bio,
    )


def build_projects(bio: dict, projects: list[dict]) -> str:
    visible_projects = [p for p in projects if not p.get("homeOnly")]
    recent = [p for p in visible_projects if not p.get("archive")]
    archive = [p for p in visible_projects if p.get("archive")]

    recent_html = "\n".join(render_project_row(p, show_gallery=True) for p in recent)
    archive_html = "\n".join(render_project_row(p, show_gallery=False) for p in archive)

    body = f"""      <header class="page-header">
        <h1>Projects</h1>
        <p class="page-subtitle">Selected work across computer graphics, audio, ML systems, and side projects.</p>
      </header>

      <dc-wave aria-hidden="true"></dc-wave>

      <div class="filter-bar" role="group" aria-label="Filter projects by category">
        <button type="button" class="filter-btn active" data-filter="all" aria-pressed="true"><span class="led" aria-hidden="true"></span>All ({len(visible_projects)})</button>
        <button type="button" class="filter-btn" data-filter="graphics-audio" aria-pressed="false"><span class="led" aria-hidden="true"></span>Graphics &amp; Audio</button>
        <button type="button" class="filter-btn" data-filter="ml-systems" aria-pressed="false"><span class="led" aria-hidden="true"></span>ML &amp; Systems</button>
        <button type="button" class="filter-btn" data-filter="retro-games" aria-pressed="false"><span class="led" aria-hidden="true"></span>Retro &amp; Games</button>
      </div>

      <section class="project-list" data-filter-section aria-label="Recent and industry work">{recent_html}
      </section>

      <section class="section-divider" data-filter-section aria-labelledby="earlier-archive">
        <div class="section-header">
          <h2 id="earlier-archive" class="section-title">Earlier Archive (2005 – 2013)</h2>
        </div>
        <div class="project-list compact">{archive_html}
        </div>
      </section>"""

    ld = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": f"Projects — {bio['name']}",
        "url": bio["url"] + "/projects/",
        "isPartOf": {"@type": "WebSite", "name": bio["name"], "url": bio["url"] + "/"},
    }
    return render_shell(
        title=f"Projects — {bio['name']}",
        description=f"Projects by {bio['name']} in computer graphics, audio DSP, ML systems, and retro computing.",
        canonical_path="/projects/",
        active_nav="projects",
        body_html=body,
        json_ld=ld,
        bio=bio,
        include_lightbox=True,
    )


def build_404(bio: dict) -> str:
    body = """      <section class="page-header" style="border-bottom: none;">
        <h1>Page not found</h1>
        <p class="page-subtitle">That page doesn't exist. Try heading back <a href="/">home</a> or browsing <a href="/projects/">projects</a>.</p>
      </section>"""
    ld = {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": f"404 — {bio['name']}",
        "url": bio["url"] + "/404.html",
    }
    return render_shell(
        title=f"404 — {bio['name']}",
        description="Page not found.",
        canonical_path="/404.html",
        active_nav="",
        body_html=body,
        json_ld=ld,
        bio=bio,
    )


def main() -> None:
    bio = load_json("bio.json")
    exp = load_json("experience.json")
    projects = load_json("projects.json")

    outputs = {
        ROOT / "index.html": build_home(bio, projects),
        ROOT / "experience" / "index.html": build_experience(bio, exp),
        ROOT / "projects" / "index.html": build_projects(bio, projects),
        ROOT / "404.html": build_404(bio),
    }

    for path, content in outputs.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
        print(f"Wrote {path.relative_to(ROOT)} ({len(content):,} bytes)")


if __name__ == "__main__":
    main()
