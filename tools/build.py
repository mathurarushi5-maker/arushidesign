"""Generates the static site from content/site.json and content/images.json.

Usage: python3 tools/build.py
"""
import glob
import re
import json
import time
import html
import os
import shutil
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import decor
import decor_cozy

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
data = json.load(open(f"{ROOT}/content/site.json", encoding="utf-8"))
images = json.load(open(f"{ROOT}/content/images.json", encoding="utf-8"))
site, projects, experience = data["site"], data["projects"], data["experience"]
e = html.escape

FONTS = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Inter:wght@400;500;600'
    '&family=Instrument+Serif:ital@0;1&family=Cherry+Bomb+One&family=Fredoka:wght@300..700&family=Shrikhand&family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;1,9..144,500&family=Gochi+Hand&family=Nunito:wght@500;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">'
)


def hl(t, words):
    for w in words:
        t = t.replace(w, '<mark class="hl">' + w + '</mark>', 1)
    return t.replace('to product designer', 'to <mark class="hl">product designer</mark>', 1)

def head(title, desc, og_image=None):
    og = f'<meta property="og:image" content="/assets/img/{og_image}">' if og_image else ""
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
{og}
<script>if(/[?&]embed/.test(location.search))document.documentElement.classList.add("embed");try{{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=(t==="sunset"||t==="cottage")?t:"sunset"}}catch(e){{document.documentElement.dataset.theme="sunset"}}</script>
<script src="/assets/js/petals.js?v={ASSET_V}"></script>
<link rel="icon" href="/assets/favicon.png" type="image/png">
{FONTS}
<link rel="stylesheet" href="/assets/css/style.css?v={ASSET_V}">
<link rel="stylesheet" href="/assets/css/sunset.css?v={ASSET_V}">
</head>"""


def nav(active=""):
    def a(href, label, key):
        cls = ' class="on"' if key == active else ""
        return f'<a href="{href}"{cls}>{label}</a>'

    return f"""<nav class="pill" aria-label="Main">
  <a class="dot" href="/" aria-label="Home"></a>
  {a('/#work', 'Work', 'work')}
  {a('/#about', 'Journey', 'about')}
  {a('/#life', 'Off the clock', 'life')}
  {a('/#blog', 'Research<span class="xs"> &amp; writing</span>', 'blog')}
  {a('/#contact', 'Contact', 'contact')}
</nav>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="wob" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter></svg>
<div class="themer" data-themer role="group" aria-label="Pick your vibe">
  <button type="button" class="themer-btn" data-toggle-theme aria-label="Toggle garden theme"><span class="themer-label">Enter the garden</span></button>
</div>"""


FACT_ICONS = [
    '<path d="M8 14c8-4 17-3 24 2 7-5 16-6 24-2v34c-8-4-17-3-24 2-7-5-16-6-24-2z"/><path d="M32 16v34"/><path d="M14 22c5-1.500 9-1 13 1M14 30c5-1.500 9-1 13 1M37 23c4-2 8-2.500 13-1M37 31c4-2 8-2.500 13-1"/>',
    '<path d="M46 8c6 4 8 10 4 16L30 44l-12 4 4-12z"/><path d="M40 14l8 8M12 56c6 0 6-4 12-4s6 4 12 4 6-4 12-4"/>',
    '<path d="M32 8C17 8 8 19 8 31c0 11 8 19 18 19 4 0 5-3 3-6-2-4 0-8 5-8h8c7 0 12-4 12-11C54 16 44 8 32 8z"/><circle cx="19" cy="30" r="3.500"/><circle cx="28" cy="19" r="3.500"/><circle cx="41" cy="20" r="3.500"/>',
    '<path d="M26 8c1 10 4 13 14 14-10 1-13 4-14 14-1-10-4-13-14-14 10-1 13-4 14-14z"/><path d="M46 34c.700 6 2.500 8 8 9-5.500 1-7.300 3-8 9-.700-6-2.500-8-8-9 5.500-1 7.300-3 8-9z"/>',
]


def life_section():
    return """<section id="life" class="life otc-sec">
    <iframe class="otc" src="/assets/off-the-clock.html?v=""" + str(ASSET_V) + """" title="Beyond the portfolio: off the clock" loading="lazy"></iframe>
  </section>"""


BLOG_ART = [
    # AI-powered research to presentation: slide with chart + sparkle
    '<rect x="14" y="16" width="84" height="58" rx="8" fill="#fff"/><path d="M26 58l16-16 12 10 20-24" fill="none"/><circle cx="74" cy="28" r="3" fill="#bfeed6"/><path d="M56 74v14M40 90h32"/><path d="M98 10l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#bfeed6"/>',
    # generative AI + design thinking: pen nib on a bezier with handles
    '<path d="M14 78C30 30 70 100 100 36" fill="none"/><circle cx="14" cy="78" r="6" fill="#fff"/><circle cx="100" cy="36" r="6" fill="#bfeed6"/><path d="M14 78L34 46M100 36L84 70" stroke-dasharray="3 6"/><rect x="31" y="42" width="8" height="8" rx="2" fill="#ffb4a2"/><rect x="80" y="66" width="8" height="8" rx="2" fill="#ffb4a2"/><path d="M60 10l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#bfeed6"/>',
    # mobile-first banking: phone with card and coin
    '<rect x="34" y="8" width="52" height="86" rx="12" fill="#fff"/><path d="M52 16h16"/><rect x="42" y="34" width="36" height="24" rx="5" fill="#ffb4a2"/><path d="M42 42h36"/><path d="M44 70h32M44 80h20"/><circle cx="94" cy="30" r="12" fill="#bfeed6"/><path d="M94 25v10M90 28h6"/>',
    # crowded market: a gem that stands out
    '<path d="M36 36h48l14 18-38 36L22 54z" fill="#bfeed6"/><path d="M22 54h76M46 36l-8 18 22 36 22-36-8-18M50 36l10 18 10-18"/><path d="M100 14l2 7 7 2-7 2-2 7-2-7-7-2 7-2zM14 24l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffb4a2"/>',
    # TransferWise to Wise: paper plane over a dotted route
    '<path d="M12 80C30 80 40 50 62 54" stroke-dasharray="2 7"/><path d="M104 18L18 50l30 10 10 30z" fill="#fff"/><path d="M104 18L48 60l10 30 14-22z" fill="#bfeed6"/><circle cx="14" cy="80" r="5" fill="#ffb4a2"/>',
    # Revolut brand evolution: pencil sketching a rounded card
    '<rect x="14" y="30" width="72" height="48" rx="12" fill="#fff"/><path d="M14 46h72"/><path d="M26 64h20" /><circle cx="70" cy="64" r="6" fill="#ffb4a2"/><path d="M110 12l-4-4-34 34-4 14 14-4z" fill="#bfeed6"/><path d="M72 52l8 8"/>',
]


def short(t, n=4):
    if t.startswith("Mobile-First Banking"):
        n = 3
    w = t.split()
    return t if len(w) <= n else " ".join(w[:n]) + "…"


HOME_POSTS = 5
NUM = re.compile(r"^\d+\. ")


def load_posts():
    """Reads content/blog/*.md. Only published, non-future posts are returned, newest first."""
    from datetime import date
    out = []
    for f in sorted(glob.glob(f"{ROOT}/content/blog/*.md")):
        slug = os.path.basename(f)[:-3]
        raw = open(f, encoding="utf-8").read()
        m = re.match(r"---\n(.*?)\n---\n(.*)", raw, re.S)
        if not m:
            sys.exit(f"blog/{slug}.md: missing front matter (--- ... ---)")
        meta = {}
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip()] = v.strip()
        for req in ("title", "date"):
            if not meta.get(req):
                sys.exit(f"blog/{slug}.md: '{req}' is required")
        try:
            d = date.fromisoformat(meta["date"])
        except ValueError:
            sys.exit(f"blog/{slug}.md: date must be YYYY-MM-DD")
        if meta.get("status", "draft").lower() != "published" or d > date.today():
            continue
        body = m.group(2).strip()
        meta.update(slug=slug, d=d, body=body)
        meta.setdefault("summary", "")
        out.append(meta)
    out.sort(key=lambda x: x["d"], reverse=True)
    return out


def md_inline(t):
    t = e(t, quote=False)
    t = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", r'<img src="\2" alt="\1" loading="lazy">', t)
    t = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2" target="_blank" rel="noopener">\1</a>', t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)", r"<em>\1</em>", t)
    return t.replace("\n", "<br>")


def md_html(src):
    out = []
    for blk in re.split(r"\n{2,}", src.strip()):
        blk = blk.strip()
        if not blk:
            continue
        lines = blk.splitlines()
        if blk.startswith("!["):
            out.append(f'<figure>{md_inline(blk)}</figure>')
        elif blk.startswith("<"):
            out.append(blk)
        elif re.match(r"#{1,6} ", blk):
            lvl = min(len(blk.split()[0]) + 1, 4)
            out.append(f"<h{lvl}>{md_inline(blk.lstrip('# ').strip())}</h{lvl}>")
        elif all(l.startswith("- ") for l in lines):
            out.append("<ul>" + "".join(f"<li>{md_inline(l[2:])}</li>" for l in lines) + "</ul>")
        elif all(re.match(r"\d+\. ", l) for l in lines):
            out.append("<ol>" + "".join("<li>" + md_inline(NUM.sub("", l)) + "</li>" for l in lines) + "</ol>")
        elif blk.startswith("> "):
            out.append("<blockquote>" + md_inline(" ".join(l.lstrip("> ") for l in lines)) + "</blockquote>")
        else:
            out.append(f"<p>{md_inline(blk)}</p>")
    return "\n".join(out)


def blog_section():
    allp = load_posts()
    posts = "".join(
        f'<a class="post reveal" href="/writing/{b["slug"]}/">'
        f'<h3 title="{e(b["title"])}">{e(short(b["title"]))}</h3><span class="tag">{b["d"].strftime("%b %Y")}</span>'
        f'<svg class="art" viewBox="0 0 120 100" fill="none" stroke="#16150f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{BLOG_ART[i % len(BLOG_ART)]}</svg></a>'
        for i, b in enumerate(allp[:HOME_POSTS])
    )
    more = '<a class="blog-all" href="/writing/">All posts &rarr;</a>' if len(allp) > HOME_POSTS else ""
    return f"""<section id="blog" class="section blog">
    <div class="sec-head reveal"><h2>Research &amp; <em>writing</em></h2><span class="note n2">on design &amp; AI</span></div>
    <div class="posts">{posts}</div>
    {more}
    <script src="/assets/js/blog-alt.js?v={ASSET_V}" defer></script>
  </section>"""


def blog_shell(title, desc, body, og=None, active='blog'):
    return head(title, desc, None) + f"""
<body class="blogpage">
<div class="grain"></div>
{nav(active)}
<main>
{body}
</main>
<footer><span>© 2026 Arushi</span><span><a href="/#contact">Let's talk</a></span></footer>
<div class="lightbox" hidden><img alt=""></div>
<script src="/assets/js/main.js?v={ASSET_V}" defer></script>
<script src="/assets/js/critters.js?v={ASSET_V}" defer></script>
</body>
</html>
"""


def blog_index_page():
    rows = "".join(
        f'<a class="bl-row" href="/writing/{b["slug"]}/"><span class="bl-date">{b["d"].strftime("%b %Y")}</span>'
        f'<span class="bl-main"><h2>{e(b["title"])}</h2><p>{e(b["summary"])}</p></span><i>&rarr;</i></a>'
        for b in load_posts()
    )
    body = f"""<header class="bl-head"><a class="back" href="/#blog">← Home</a><h1>Research &amp; <em>writing</em></h1><p class="lede">On design &amp; AI.</p></header>
<section class="bl-list">{rows}</section>"""
    return blog_shell("Research & writing — Arushi", "Research and writing on design and AI.", body)


def short_txt(t, n=110):
    t = " ".join(t.split())
    return t if len(t) <= n else t[:n].rsplit(" ", 1)[0] + "…"


def drop_cover_dupe(html, cover):
    """Removes the first body image when it is the same picture as the cover."""
    m = re.search(r'<figure[^>]*>\s*<img[^>]*src="([^"]+)"[^>]*>\s*</figure>|<p>\s*<img[^>]*src="([^"]+)"[^>]*>\s*</p>', html)
    if not (m and cover):
        return html
    src = m.group(1) or m.group(2)
    try:
        from PIL import Image
        def sig(f):
            im = Image.open(f).convert("L").resize((16, 16))
            px = list(im.getdata()); avg = sum(px) / len(px)
            return [v > avg for v in px]
        a, c = sig(f"{ROOT}{src}"), sig(f"{ROOT}{cover}")
    except Exception:
        return html
    same = sum(x == y for x, y in zip(a, c)) / len(a)
    return html[:m.start()] + html[m.end():] if same > .9 else html


def blog_post_page(i, b, allp):
    cover = ""
    if b.get("cover") and os.path.exists(f"{ROOT}{b['cover']}"):
        cover = f'<img class="bp-cover" src="{e(b["cover"])}" alt="">'
    def card(p, label, cls):
        img = p.get("cover") if p.get("cover") and os.path.exists(f"{ROOT}{p['cover']}") else ""
        th = f'<img src="{e(img)}" alt="" loading="lazy">' if img else ""
        return (f'<div class="bp-col {cls}"><span class="note">{label}</span><a class="bp-card" href="/writing/{p["slug"]}/"><span class="bpc-img">{th}</span>'
                f'<span class="bpc-txt"><h3>{e(p["title"])}</h3>'
                f'<p>{e(short_txt(p["summary"], 80))}</p></span></a></div>')
    prv = allp[i - 1] if i > 0 else None
    nxt = allp[i + 1] if i + 1 < len(allp) else None
    cards = (card(prv, "← previous", "is-prev") if prv else "") + (card(nxt, "next →", "is-next") if nxt else "")
    nx = f'<nav class="bp-nav">{cards}</nav>' if cards else ""
    body = f"""<article class="bp">
  <header class="bp-head">
    <a class="back" href="/writing/">← All posts</a>
    <span class="note n1">{b["d"].strftime("%d %b %Y").lstrip("0")}</span>
    <h1>{e(b["title"])}</h1>
  </header>
  {cover}
  <div class="bp-body">
{drop_cover_dupe(md_html(b["body"]), b.get("cover"))}
  </div>
</article>
{nx}"""
    return blog_shell(f"{b['title']} — Arushi", b["summary"], body)


PRIV = f"{ROOT}/private/adobe"
SEALED = f"{ROOT}/content/adobe.sealed.json"


def adobe_story(cs):
    """Renders private/adobe/case-study.json with the same classes the other project pages use."""
    def media(m, show=True):
        cap = f'<figcaption>{e(m["cap"])}</figcaption>' if show and m.get("cap") else ""
        if m["file"].endswith(".mp4"):
            return (f'<figure class="shot"><video src="{m["file"]}" poster="{m["poster"]}" controls muted playsinline loop '
                    f'preload="metadata" aria-label="{e(m["cap"])}"></video>{cap}</figure>')
        return f'<figure class="shot"><img src="{m["file"]}" alt="{e(m["cap"])}">{cap}</figure>'
    stats = '<div class="stats">' + "".join(f"<div><b>{e(n)}</b><span>{e(l)}</span></div>" for n, l in cs["stats"]) + "</div>"
    out = ""
    for k, sec in enumerate(cs["sections"], 1):
        body = "".join(f"<p>{e(t)}</p>" for t in sec.get("p", []))
        if sec.get("figs"):
            body += '<div class="st-figs">' + "".join(f"<div><b>{e(n)}</b><span>{e(l)}</span></div>" for n, l in sec["figs"]) + "</div>"
        if sec.get("list"):
            body += '<dl class="st-list">' + "".join(f"<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>" for a, b in sec["list"]) + "</dl>"
        if sec.get("steps"):
            body += '<ol class="st-steps">' + "".join(f'<li style="--i:{i}"><b>{e(a)}</b><span>{e(b)}</span></li>' for i, (a, b) in enumerate(sec["steps"])) + "</ol>"
        if sec.get("bullets"):
            body += '<ul class="st-bullets">' + "".join(f"<li>{e(b)}</li>" for b in sec["bullets"]) + "</ul>"
        if sec.get("links"):
            body += '<p class="st-links">' + "".join(
                f'<a class="btn" href="{e(u)}" target="_blank" rel="noopener">{e(t)} ↗</a>' for t, u in sec["links"]) + "</p>"
        if sec.get("note"):
            body += f'<p class="st-note">{e(sec["note"])}</p>'
        imgs = "".join(
            f'<div class="st-imgs" style="--cols:{r.get("cols", 1)}">' + "".join(media(m) for m in r["items"]) + "</div>"
            for r in sec.get("media", []))
        if sec.get("moments"):
            imgs += '<div class="st-moments">' + "".join(
                f'<div class="st-moment{" flip" if m.get("flip") else ""}">{media(m, False)}<div class="st-ann"><h4>{e(m["t"])}</h4><p>{e(m["d"])}</p></div></div>'
                for m in sec["moments"]) + "</div>"
        out += (f'<section class="st" id="{e(sec["id"])}"><div class="st-head"><span class="st-num">{k:02d}</span>'
                f'<span class="st-label">{e(sec["label"])}</span></div><div class="st-body"><h2>{e(sec["title"])}</h2>{body}</div>{imgs}</section>')
    return stats + f'<div class="story">{out}</div>'


def seal_adobe():
    """Encrypts private/adobe/case-study.md and its images with ADOBE_PASSWORD into content/adobe.sealed.json.
    Runs only when both exist, so the plain case study never enters the public repo."""
    src, pw = f"{PRIV}/case-study.json", os.environ.get("ADOBE_PASSWORD")
    if not (os.path.exists(src) and pw):
        return
    import base64, mimetypes
    from cryptography.hazmat.primitives import hashes
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

    def inline(m):
        p = os.path.join(PRIV, m.group(2))
        if not os.path.exists(p):
            sys.exit(f"private/adobe: file not found: {m.group(2)}")
        mt = mimetypes.guess_type(p)[0] or "image/png"
        return f'{m.group(1)}="data:{mt};base64,{base64.b64encode(open(p, "rb").read()).decode()}"'

    body = re.sub(r'\b(src|poster)="(?!https?:|data:|/)([^"]+)"', inline, adobe_story(json.load(open(src, encoding="utf-8"))))
    salt, iv, it = os.urandom(16), os.urandom(12), 600000
    key = PBKDF2HMAC(hashes.SHA256(), 32, salt, it).derive(pw.encode())
    b64 = lambda b: base64.b64encode(b).decode()
    ct = AESGCM(key).encrypt(iv, body.encode(), None)
    json.dump({"salt": b64(salt), "iv": b64(iv), "iter": it, "ct": b64(ct)}, open(SEALED, "w"))
    print("sealed Adobe case study")


def adobe_page():
    priv = data["private"]
    sealed = open(SEALED, encoding="utf-8").read().strip().replace("</", "<\\/")
    meta = "".join(f"<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>" for k, v in priv["meta"].items())
    tags = "".join(f"<li>{e(t)}</li>" for t in priv["tags"])
    page = head("Adobe — Arushi", priv["summary"], None) + f"""
<body class="case-page adobe-pg" data-p="adobe" style="--tint:#f6c9c4">
<div class="grain"></div>
{nav('work')}
<main>
  <header class="case-hero">
    <a class="back" href="/#work">← All work</a>
    <div class="case-title"><h1>{e(priv['title'])}</h1><span class="note n1">confidential · password protected</span></div>
    <p class="lede">{e(priv['intro'])}</p>
    <div class="tags-row"><ul class="tags">{tags}</ul></div>
    <dl class="meta">{meta}</dl>
  </header>
  <form class="gate" id="gate">
    <label for="pw">Enter the password I shared with you</label>
    <div class="gate-row"><input id="pw" type="password" autocomplete="current-password" required><button class="btn" type="submit">Unlock</button></div>
    <p class="gate-err" role="alert" hidden>That password didn't work. Try again, or <a href="mailto:{e(site['email'])}?subject=Adobe%20case%20study%20password">ask me for it</a>.</p>
  </form>
  <div id="cs" hidden></div>
</main>
<footer><span>© 2026 Arushi</span><span><a href="/#contact">Let's talk</a></span></footer>
<div class="lightbox" hidden><img alt=""></div>
<script>window.__SEAL={sealed}</script>
<script src="/assets/js/gate.js?v={ASSET_V}" defer></script>
<script src="/assets/js/main.js?v={ASSET_V}" defer></script>
<script src="/assets/js/critters.js?v={ASSET_V}" defer></script>
</body>
</html>
"""
    return page.replace("</head>", '<meta name="robots" content="noindex">\n</head>', 1)


def redirect_page(to):
    return (f'<!doctype html><meta charset="utf-8"><title>Redirecting…</title>'
            f'<link rel="canonical" href="{to}"><meta http-equiv="refresh" content="0;url={to}">'
            f'<script>location.replace("{to}")</script><a href="{to}">Continue</a>')


ICONS = {
    "linkedin": '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 10.5v6M8 7.6v.1M12 16.5v-6M12 13c0-1.6 1-2.5 2.3-2.5s1.7 1 1.7 2.3v3.7"/>',
    "behance": '<path d="M3 7h5a2.2 2.2 0 010 4.5H3zM3 11.5h5.5a2.4 2.4 0 010 5H3zM3 7v9.5M14 8.5h6M14.2 13.5h6c0-2-1-3-3-3s-3 1.1-3 3.2 1.1 3.3 3 3.3c1.3 0 2.2-.5 2.7-1.5"/>',
    "instagram": '<rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4"/><path d="M17.3 6.7v.1"/>',
}


ASSET_V = int(time.time())


def socials():
    out = []
    for k, label in (("linkedin", "LinkedIn"), ("behance", "Behance"), ("instagram", "Instagram")):
        if site.get(k):
            out.append(f'<a href="{e(site[k])}" target="_blank" rel="noopener" aria-label="{label}" title="{label}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{ICONS[k]}</svg></a>')
    return "".join(out)


def thumb(p):
    t = data["thumbs"].get(p["slug"])
    if not t:
        return (f'<div class="work-art" data-tilt><img src="/assets/img/{p["cover"]}" '
                f'alt="{e(p["title"])} preview" loading="lazy"></div>')

    def img(path, cls, rot, alt=""):
        return (f'<div class="t {cls}" style="--r:{rot}deg"><img src="/assets/img/{path}" '
                f'alt="{e(alt)}" loading="lazy"></div>')

    inner = ""
    if t["type"] == "device":
        fl = t["floats"]
        sattr = f' data-fit style="background:{t["sbg"]}"' if t.get("sbg") else ""
        main = (f'<div class="t photo"><img src="/assets/img/{t["main"]}" alt="{e(p["title"])} main image" loading="lazy"></div>'
                if t.get("plain") else
                f'<div class="laptop"><div class="screen"{sattr}><img src="/assets/img/{t["main"]}" alt="{e(p["title"])} main screen" loading="lazy"></div>'
            '<div class="base"></div></div>')
        inner = (
            main
            + (img(fl[0], "f1", 5) + img(fl[1], "f2", -5) if fl else "")
        )
    elif t["type"] == "stat":
        fl = t["floats"]
        inner = (f'<b class="big">{e(t["stat"])}</b><p class="lbl">{e(t["label"])}</p>'
                 + img(fl[0], "f1", 5) + img(fl[1], "f2", -4))
    else:
        a, b, c = t["imgs"]
        inner = img(a, "c1", -5, p["title"]) + img(b, "c2", 6) + img(c, "c3", -2)
    return (f'<div class="work-art stage {t["type"]} s-{p["slug"]}{" cut" if t.get("cut") else ""}" data-tilt style="--stage:{t["stage"]}" '
            f'role="img" aria-label="{e(p["title"])} preview">{inner}</div>')


def index():
    by_slug = {p["slug"]: p for p in projects}
    featured = [by_slug[s] for s in data["featured"]]
    more = [by_slug[s] for s in data["more"]]
    priv = data["private"]
    cards = [f"""
    <a class="work reveal private" href="{'/adobe/' if os.path.exists(SEALED) else f"mailto:{e(site['email'])}?subject=Adobe%20case%20study%20request"}" data-p="adobe" style="--tint:#bfeed6">
      <div class="work-text">
        <h3>{e(priv['title'])}</h3>
        <p>{e(priv['summary'])}</p>
        <ul class="tags">{''.join(f"<li>{e(t)}</li>" for t in priv['tags'])}</ul>
        <span class="more">{'Read the case study (password needed)' if os.path.exists(SEALED) else e(priv['note'])} <i>→</i></span>
      </div>
      <div class="work-art lock" data-tilt>
        <span class="note">shh, it's confidential</span>
        <b>Ad<em>obe</em></b>
        <small>{e(priv['kind'])}</small>
      </div>
    </a>"""]
    grid = "".join(f"""
      <a class="tile reveal" data-cat="{p['cat']}" href="/{p['slug']}/" data-p="{p['slug']}" style="--tint:{p['color']}">
        {thumb(p)}
        <div class="tile-info"><h3>{e(p['title'])}</h3><p>{e(p['kind'])}</p><i>→</i></div>
      </a>""" for p in featured + more)
    cards.append(f'<div class="grid">{grid}<p class="empty" hidden>Coming soon — illustrations &amp; art are on the way.</p></div>')

    PINS = {
      "work": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/></svg>',
      "grad": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.500 6-3v-4.500M22 9v6"/></svg>',
    }
    exp = "".join(f"""
      <li>
        <i class="pin" aria-hidden="true">{PINS.get(x.get('icon','work'))}</i>
        <span class="when">{e(x['when'])}</span>
        <div><span class="when2">{e(x['when'])}</span><h4>{e(x['role'])} <em>· {e(x['org'])}</em></h4>
        <span class="loc">{x.get('flag','')} {e(x.get('loc',''))}</span>
        <p>{e(x['desc'])}</p></div>
        <span class="where">{e(x['where'])}</span>
      </li>""" for x in experience)

    chips = "".join(f'<button class="chip" data-filter="{c["id"]}">{e(c["label"])}</button>' for c in data["categories"])
    marquee_words = ["Product design", "B2B / B2C", "UX research", "Generative AI", "Design systems", "Human-centric AI", "Design strategy", "Brand identity", "Illustration & art", "Team leadership"]
    marquee = "".join(f"<span>{w}</span><b>✿</b>" for w in marquee_words) * 2
    email = f'<a class="big-link" href="mailto:{e(site["email"])}">{e(site["email"])}</a>' if site["email"] else ""

    return head(site["title"], site["tagline"], projects[0]["cover"]) + f"""
<body>
<div class="grain"></div>
{nav()}
<main>
  <header class="hero" id="top">
    <div class="note n1">hi, I'm Arushi <svg viewBox="0 0 80 40"><path d="M2 8 C30 2 60 12 74 32 M74 32 l-10 -2 M74 32 l-3 -10"/></svg></div>
    <h1>I design things <br>people <em>actually</em> <span class="u">use.</span><span class="h1-sub">And a few they just like.</span></h1>
    <p class="lede">{hl(e(site['intro']), ["lead product designer", "8+ years", "retail banker", "what people need"])}</p>
    <div class="cta"><a class="btn" href="#work">See my work</a><a class="btn ghost" href="#contact">Say hello</a></div>
    <div class="sticker s1" data-drag><svg class="blob" viewBox="0 0 150 150" aria-hidden="true"><path d="M137.0,75.0 A11.0,11.0 0 0 1 132.3,98.7 A11.0,11.0 0 0 1 118.8,118.8 A11.0,11.0 0 0 1 98.7,132.3 A11.0,11.0 0 0 1 75.0,137.0 A11.0,11.0 0 0 1 51.3,132.3 A11.0,11.0 0 0 1 31.2,118.8 A11.0,11.0 0 0 1 17.7,98.7 A11.0,11.0 0 0 1 13.0,75.0 A11.0,11.0 0 0 1 17.7,51.3 A11.0,11.0 0 0 1 31.2,31.2 A11.0,11.0 0 0 1 51.3,17.7 A11.0,11.0 0 0 1 75.0,13.0 A11.0,11.0 0 0 1 98.7,17.7 A11.0,11.0 0 0 1 118.8,31.2 A11.0,11.0 0 0 1 132.3,51.3 A11.0,11.0 0 0 1 137.0,75.0 Z" fill="#ff4f8b"/><circle cx="75" cy="75" r="56" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/></svg><span>lead product designer<br>@ Adobe</span></div>
    <div class="sticker s2" data-drag aria-hidden="true"><svg viewBox="0 0 100 100" width="100" height="100" fill="currentColor"><ellipse cx="50" cy="24" rx="12" ry="22" transform="rotate(0 50 50)"/><ellipse cx="50" cy="24" rx="12" ry="22" transform="rotate(45 50 50)"/><ellipse cx="50" cy="24" rx="12" ry="22" transform="rotate(90 50 50)"/><ellipse cx="50" cy="24" rx="12" ry="22" transform="rotate(135 50 50)"/><ellipse cx="50" cy="24" rx="12" ry="22" transform="rotate(180 50 50)"/><ellipse cx="50" cy="24" rx="12" ry="22" transform="rotate(225 50 50)"/><ellipse cx="50" cy="24" rx="12" ry="22" transform="rotate(270 50 50)"/><ellipse cx="50" cy="24" rx="12" ry="22" transform="rotate(315 50 50)"/><circle cx="50" cy="50" r="13" fill="#bfeed6"/></svg></div>
    <div class="sticker s3" data-drag><svg class="blob" viewBox="0 0 150 150" aria-hidden="true"><rect x="12" y="12" width="126" height="126" rx="16" fill="#ff8a1f"/></svg><span>8+ yrs</span></div>
    <div class="sticker s4" data-drag aria-hidden="true"><svg viewBox="0 0 90 90" fill="none" stroke="#16150f" stroke-width="5" stroke-linecap="round"><g class="f f1"><circle cx="31" cy="38" r="4" fill="#16150f" stroke="none"/><circle cx="59" cy="38" r="4" fill="#16150f" stroke="none"/><path d="M26 54Q45 74 64 54"/></g><g class="f f2"><path d="M25 40Q31 32 37 40M53 40Q59 32 65 40"/><path d="M26 52Q45 78 64 52Z" fill="#16150f"/></g><g class="f f3"><circle cx="31" cy="38" r="4" fill="#16150f" stroke="none"/><path d="M53 40h12"/><path d="M26 54Q45 70 64 54"/></g><g class="f f4"><circle cx="31" cy="38" r="4" fill="#16150f" stroke="none"/><circle cx="59" cy="38" r="4" fill="#16150f" stroke="none"/><ellipse cx="45" cy="60" rx="7" ry="9" fill="#16150f"/></g></svg></div>
    <div class="sticker ck ck1" data-drag aria-hidden="true"><svg viewBox="0 0 100 100" fill="none" stroke="#7a5a40" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M50 94V56" stroke-width="3.5"/><path d="M50 84c-14-1-21-9-23-17 12 0 21 6 23 17z" fill="#a9bf8c"/><g fill="#f0c9cf"><circle cx="50" cy="24" r="16"/><circle cx="29" cy="38" r="14"/><circle cx="71" cy="38" r="14"/><circle cx="36" cy="58" r="13"/><circle cx="64" cy="58" r="13"/></g><circle cx="50" cy="42" r="10" fill="#f5e2a0"/></svg></div>
    <div class="sticker ck ck2" data-drag aria-hidden="true"><svg viewBox="0 0 100 100" fill="none" stroke="#7a5a40" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="mcap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0805a"/><stop offset="1" stop-color="#b0502f"/></linearGradient><linearGradient id="mst" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fbf3df"/><stop offset="1" stop-color="#e3d3b0"/></linearGradient></defs>
<path d="M36 94c1-16 3-26 3-36h22c0 10 2 20 3 36z" fill="url(#mst)"/><path d="M39 66q11 6 22 0" stroke-width="2"/>
<path d="M30 94q-8 0-12-5M70 94q8 0 12-5M44 94q-2-5-7-6" stroke="#4c7a34" stroke-width="3"/>
<path d="M8 60C8 28 28 10 50 10s42 18 42 50c-14 6-70 6-84 0z" fill="url(#mcap)"/>
<path d="M14 60q36 8 72 0" stroke-width="2"/><path d="M22 34q6-12 18-16" stroke="#f6c8a8" stroke-width="3" opacity=".8"/>
<g fill="#fbf3df" stroke-width="2"><circle cx="32" cy="38" r="6.5"/><circle cx="60" cy="28" r="5.5"/><circle cx="76" cy="46" r="4.5"/><circle cx="50" cy="48" r="3.5"/></g></svg></div>
    <div class="sticker ck ck3" data-drag aria-hidden="true"><svg viewBox="0 0 100 100" fill="none" stroke="#7a5a40" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="jjam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a8b8"/><stop offset="1" stop-color="#cf6f88"/></linearGradient></defs>
<path d="M24 34h52c6 6 8 14 8 24v22a12 12 0 0 1-12 12H28a12 12 0 0 1-12-12V58c0-10 2-18 8-24z" fill="#f4ecd8" fill-opacity=".7"/>
<path d="M20 52h60v28a10 10 0 0 1-10 10H30a10 10 0 0 1-10-10z" fill="url(#jjam)" stroke-width="2.5"/>
<rect x="25" y="58" width="50" height="24" rx="5" fill="#fbf3df" stroke-width="2.5"/>
<text x="50" y="75" text-anchor="middle" font-family="Caveat,cursive" font-size="19" font-weight="700" fill="#4a3524" stroke="none" transform="rotate(-3 50 70)">8+ yrs</text><path d="M26 36q-3 8-3 16" stroke="#fff" stroke-width="3" opacity=".8"/>
<rect x="20" y="20" width="60" height="16" rx="5" fill="#7ea85a"/><path d="M26 27h48" stroke="#fbf3df" stroke-width="2.5"/>
<path d="M18 30q32 12 64 0" stroke="#c0623f" stroke-width="2.5"/></svg></div>
    <div class="sticker ck ck5" data-drag aria-hidden="true"><svg viewBox="0 0 100 100" fill="none" stroke="#7a5a40" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="wcb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#dfe9c8"/><stop offset="1" stop-color="#a9bf8c"/></linearGradient></defs>
<path d="M30 38C10 34 8 62 28 70" stroke-width="5"/>
<path d="M66 60L90 30" stroke-width="8"/><path d="M66 60L90 30" stroke="#cfdcb8" stroke-width="3.5"/>
<path d="M84 22l14 12-5 6-14-10z" fill="#a9bf8c"/>
<path d="M26 36h42l4 48a7 7 0 0 1-7 8H29a7 7 0 0 1-7-8z" fill="url(#wcb)"/>
<ellipse cx="47" cy="36" rx="21" ry="5" fill="#8fa874"/>
<path d="M24 54h46M25 72h45" stroke-width="2.5"/><path d="M31 44l2 40" stroke="#fff" stroke-width="3" opacity=".7"/>
<g fill="#8fb2d6" stroke-width="1.5"><path d="M96 46q-3 5 0 7q3-2 0-7zM88 50q-3 5 0 7q3-2 0-7zM98 58q-3 5 0 7q3-2 0-7z"/></g></svg></div>
    <div class="sticker ck ck4" data-drag aria-hidden="true"><svg viewBox="0 0 100 100" fill="none" stroke="#7a5a40" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M50 48C26 8 4 24 12 46C14 56 34 64 50 50z" fill="#d9ccf0"/><path d="M50 52C28 56 20 76 32 84C42 90 50 70 50 52z" fill="#c9b6f0"/>
<path d="M50 48C74 8 96 24 88 46C86 56 66 64 50 50z" fill="#d9ccf0"/><path d="M50 52C72 56 80 76 68 84C58 90 50 70 50 52z" fill="#c9b6f0"/>
<g fill="#f4b3a3" stroke-width="2"><circle cx="28" cy="34" r="7"/><circle cx="72" cy="34" r="7"/><circle cx="36" cy="72" r="4"/><circle cx="64" cy="72" r="4"/></g>
<g fill="#fbf3df" stroke="none"><circle cx="28" cy="34" r="2.5"/><circle cx="72" cy="34" r="2.5"/></g>
<path d="M50 40v34" stroke-width="5"/><path d="M48 40q-6-12-14-14M52 40q6-12 14-14" stroke-width="2.5"/></svg></div>
    <p class="hint">psst — the stickers are draggable</p>
  </header>

  <div class="marquee" aria-hidden="true"><div>{marquee}</div></div>

  <section id="work" class="section">
    <div class="sec-head reveal"><h2>Selected <em>work</em></h2><span class="note n2">recent favourites</span></div>
    <div class="works">{''.join(cards)}
    </div>
    <script src="/assets/js/work-alt.js?v={ASSET_V}" defer></script>
  </section>

  <section id="about" class="about">
    <div class="about-in">
      <span class="note n3">a bit about me</span>
      <p class="about-big reveal">Bank-teller turned risk analyst turned <em>designer</em>. I don't believe in labels. I believe in <em>recognition</em> for the work I do, and in figuring out what people <span class="need">need.</span></p>
      <div class="jv" id="jv" hidden></div>
      <div class="exp-wrap">
      <ul class="exp" data-v="path">{exp}
      </ul></div>
      <script src="/assets/js/journey-v.js?v={ASSET_V}" defer></script>
      <script src="/assets/js/journey-alt.js?v={ASSET_V}" defer></script>
    </div>
    <div class="sticker a1" data-drag><span>ex-bank<br>teller</span></div>
    <div class="sticker a4" data-drag><span>now:<br>designer</span></div>
  </section>

  {life_section()}

  {blog_section()}

  <section id="contact" class="contact">
    <p class="note n4">currently seeking new opportunities · Adobe case study available on request</p>
    <h2 class="reveal">Work with <em>me.</em></h2>
    {email}
    <div class="social">{socials()}</div>
    <div class="sticker c2" data-drag data-pop><span>let's<br>talk!</span></div>
    <div class="sticker c3" data-drag data-pop aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 5L17.5 10.5L12.5 12.5L10.5 17.5Z" fill="#6b4eff" stroke="#6b4eff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg><svg class="ckflower" viewBox="0 0 100 100" stroke="#33271c" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M50 96V54" fill="none"/><path d="M50 82c-14-1-21-9-23-17 12 0 21 6 23 17z" fill="#7a9556"/><g fill="#e8a3b4"><circle cx="50" cy="24" r="16"/><circle cx="29" cy="38" r="14"/><circle cx="71" cy="38" r="14"/><circle cx="36" cy="58" r="13"/><circle cx="64" cy="58" r="13"/></g><circle cx="50" cy="42" r="10" fill="#f2c14e"/></svg></div>
  </section>
</main>
<footer><span>© {2026} Arushi</span><span>Designed &amp; built by hand</span></footer>
<script src="/assets/js/main.js?v={ASSET_V}" defer></script>
<script src="/assets/js/critters.js?v={ASSET_V}" defer></script>
</body>
</html>
"""


def pcls(v):
    return "" if not v else (" paper" + (f" paper-{v}" if isinstance(v, str) else ""))


def story_html(p, shots):
    def fig(m, cls="shot"):
        s = shots[m["n"] - 1]
        cap = f'<figcaption>{e(m["cap"])}</figcaption>' if m.get("cap") else ""
        if s["file"].endswith(".mp4"):
            return (f'<figure class="{cls} laptop reveal"><div class="lt-screen"><video src="/{s["file"]}" width="{s.get("w", "")}" height="{s.get("h", "")}" '
                    f'autoplay muted loop playsinline preload="metadata"></video></div><div class="lt-base"></div>{cap}</figure>')
        if m.get("c") or m.get("r"):
            cls += " fill" if m.get("r", 1) > 1 else ""
            sp = f' style="--c:{m.get("c", 1)};--r:{m.get("r", 1)};aspect-ratio:{s.get("w")}/{s.get("h")}"'
        else:
            sp = ""
        return (f'<figure class="{cls} reveal"{sp}><img src="/{s["file"]}" alt="{e(m.get("cap") or p["title"])}" '
                f'width="{s.get("w", "")}" height="{s.get("h", "")}" loading="lazy">{cap}</figure>')
    out = ""
    for k, sec in enumerate(p["story"], 1):
        body = f'<blockquote class="st-pull reveal">{e(sec["pull"])}</blockquote>' if sec.get("pull") else ""
        body += "".join(f"<p>{e(t)}</p>" for t in sec.get("p", []))
        if sec.get("compare"):
            c = sec["compare"]
            body += ('<div class="st-table reveal"><table><thead><tr>' + "".join(f"<th>{e(h)}</th>" for h in c["head"]) +
                     "</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{e(x)}</td>" for x in r) + "</tr>" for r in c["rows"]) +
                     "</tbody></table></div>")
        if sec.get("figs"):
            body += '<div class="st-figs">' + "".join(f'<div class="reveal"><b>{e(n)}</b><span>{e(l)}</span></div>' for n, l in sec["figs"]) + "</div>"
        if sec.get("bars"):
            body += '<div class="st-bars">' + "".join(
                f'<div class="reveal"><h5>{e(b["t"])}</h5><div class="st-bar-cols">'
                f'<i style="--h:{b["base"] / b["max"] * 100:.1f}%"><em>{e(b.get("bl", str(b["base"])))}</em></i>'
                f'<i class="t" style="--h:{b["target"] / b["max"] * 100:.1f}%"><em>{e(b.get("tl", str(b["target"])))}</em></i></div>'
                f'<div class="st-bar-lab"><span>Baseline</span><span>Projected</span></div></div>' for b in sec["bars"]) + "</div>"
        if sec.get("list"):
            body += '<dl class="st-list">' + "".join(f'<div class="reveal"><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a, b in sec["list"]) + "</dl>"
        if sec.get("bullets"):
            body += '<ul class="st-bullets">' + "".join(f"<li>{e(b)}</li>" for b in sec["bullets"]) + "</ul>"
        if sec.get("rejected"):
            body += f'<p class="st-note"><b>Rejected:</b> {e(sec["rejected"])}</p>'
        if sec.get("note"):
            body += f'<p class="st-note">{e(sec["note"])}</p>'
        insights = ""
        if sec.get("insights"):
            insights = '<div class="st-insights">' + "".join(
                f'<article class="reveal"><span class="st-num">{j:02d}</span><h4>{e(c["t"])}</h4><p>{e(c["d"])}</p>'
                f'<blockquote>“{e(c["q"])}”</blockquote><cite>{e(c["who"])}</cite></article>'
                for j, c in enumerate(sec["insights"], 1)) + "</div>"
        moments = ""
        h2 = f'<h2 class="reveal">{e(sec["title"])}</h2>'
        # a moments section with no intro text carries its heading into the first annotation
        lift = bool(sec.get("moments")) and not body
        if sec.get("moments"):
            moments = '<div class="st-moments">' + "".join(
                f'<div class="st-moment{pcls(m.get("paper"))}{" panel" if m.get("panel") else ""}">{fig(m)}<div class="st-ann reveal">{h2 if lift and j == 0 else ""}<h4>{e(m["t"])}</h4><p>{e(m["d"])}</p></div></div>'
                for j, m in enumerate(sec["moments"])) + "</div>"
        rows = sec.get("img_rows") or ([{"cols": sec.get("cols", 1), "imgs": sec["imgs"]}] if sec.get("imgs") else [])
        def row_html(r):
            grid = " grid" if r.get("grid") else ""
            return (f'<div class="st-imgs{grid}{pcls(r.get("paper", sec.get("paper")))}" style="--cols:{r["cols"]}">'
                    + "".join(fig(m) for m in r["imgs"]) + "</div>")
        imgs = "".join(row_html(r) for r in rows)
        if sec.get("ld"):
            lt, dk = (shots[n - 1] for n in sec["ld"])
            moon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'
            sun = ('<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4'
                   'M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>')
            imgs += (f'<div class="ld-wrap reveal"><figure class="ld" style="--x:50%;aspect-ratio:{lt["w"]}/{lt["h"]}">'
                     f'<img src="/{lt["file"]}" alt="{e(lt["alt"])}" width="{lt["w"]}" height="{lt["h"]}" loading="lazy" draggable="false">'
                     f'<img class="ld-dark" src="/{dk["file"]}" alt="{e(dk["alt"])}" width="{dk["w"]}" height="{dk["h"]}" loading="lazy" draggable="false">'
                     '<div class="ld-line"><button class="ld-knob" role="slider" aria-label="Drag to compare dark and light mode" '
                     f'aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-valuetext="50% dark">{moon}{sun}</button></div>'
                     '</figure><p class="ld-cap"><span>&larr; Dark</span><span>Drag the handle to switch themes</span><span>Light &rarr;</span></p></div>')
        if sec.get("carousel"):
            imgs += ('<div class="st-car reveal"><div class="st-track">' + "".join(fig(m, "slide" + pcls(m.get("paper"))) for m in sec["carousel"]) +
                     '</div><div class="st-car-nav"><button class="st-prev" aria-label="Previous">&larr;</button>'
                     '<button class="st-next" aria-label="Next">&rarr;</button></div></div>')
        out += (f'<section class="st" id="{e(sec["id"])}"><div class="st-head"><span class="st-num">{k:02d}</span>'
                f'<span class="st-label">{e(sec["label"])}</span></div><div class="st-body">{"" if lift else h2}{body}</div>'
                f'{insights}{moments}{imgs}</section>')
    return f'<div class="story">{out}</div>'


def project_page(i, p):
    meta = "".join(f"<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>" for k, v in p["meta"].items())
    stats = ""
    if p.get("stats"):
        stats = '<div class="stats">' + "".join(
            f'<div class="reveal"><b>{e(n)}</b><span>{e(l)}</span></div>' for n, l in p["stats"]
        ) + "</div>"
    blocks = ""
    for key, label in (("challenge", "The challenge"), ("insight", "Key insight"), ("vision", "Vision"), ("mission", "Mission")):
        if p.get(key):
            blocks += f'<div class="block reveal"><h3>{label}</h3><p>{e(p[key])}</p></div>'
    shots = images[p["slug"]]
    gallery = "".join(
        f'<figure class="shot reveal"><img src="/{s["file"]}" alt="{e(p["title"])} — image {n}" '
        f'width="{s.get("w", "")}" height="{s.get("h", "")}" loading="lazy"></figure>'
        for n, s in enumerate(shots, 1)
    )
    order = [x for x in data.get("featured", []) + data.get("more", [])]
    order += [x["slug"] for x in projects if x["slug"] not in order]
    by = {x["slug"]: x for x in projects}
    k = order.index(p["slug"])
    prv, nxt = by[order[k - 1]], by[order[(k + 1) % len(order)]]
    tags = "".join(f"<li>{e(t)}</li>" for t in p["tags"])
    return head(f"{p['title']} — Arushi", p["summary"], p["cover"]) + f"""
<body class="case-page" data-p="{p['slug']}" style="--tint:{p['color']}">
<div class="grain"></div>
{nav('work')}
<main>
  <header class="case-hero">
    <a class="back" href="/#work">← All work</a>
    <div class="case-title"><h1>{e(p['title'])}</h1><span class="note n1">{e(p['kind'])}</span></div>
    <p class="lede">{e(p['intro'])}</p>
    <div class="tags-row"><ul class="tags">{tags}</ul>{f'<a class="btn case-live" href="{e(p["live"])}" target="_blank" rel="noopener">Try the live prototype ↗</a>' if p.get("live") else ""}</div>
    <dl class="meta">{meta}</dl>
  </header>
  {stats}
  {story_html(p, shots) if p.get("story") else f'<section class="blocks">{blocks}</section><section class="gallery">{gallery}</section>'}
  <nav class="pn" aria-label="More projects">
    <a class="next prev" href="/{prv['slug']}/" data-p="{prv['slug']}" style="--tint:{prv['color']}">
      <span class="note">previous</span>
      <h2><i>←</i> {e(prv['title'])}</h2>
    </a>
    <a class="next" href="/{nxt['slug']}/" data-p="{nxt['slug']}" style="--tint:{nxt['color']}">
      <span class="note">up next</span>
      <h2>{e(nxt['title'])} <i>→</i></h2>
    </a>
  </nav>
</main>
<footer><span>© 2026 Arushi</span><span><a href="/#contact">Let's talk</a></span></footer>
<div class="lightbox" hidden><img alt=""></div>
<script src="/assets/js/main.js?v={ASSET_V}" defer></script>
<script src="/assets/js/critters.js?v={ASSET_V}" defer></script>
</body>
</html>
"""


def cover_colors(path):
    """Spine colours taken from the cover: dominant saturated colour, a second accent, and a readable text colour."""
    try:
        from PIL import Image
        im = Image.open(path).convert("RGB").resize((40, 60))
    except Exception:
        return None
    buckets = {}
    for r, g, b in im.getdata():
        mx, mn = max(r, g, b), min(r, g, b)
        w = 1 + 3 * (mx - mn) / (mx or 1) + (0.5 if 50 < mx < 235 else 0)
        a = buckets.setdefault((r // 40, g // 40, b // 40), [0, 0, 0, 0, 0])
        a[0] += w; a[1] += 1; a[2] += r; a[3] += g; a[4] += b
    top = sorted(buckets.values(), reverse=True)[:2]
    avg = lambda a: tuple(round(a[i] / a[1]) for i in (2, 3, 4))
    c1 = avg(top[0]); c2 = avg(top[-1])
    lum = lambda c: (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2])
    fg = "#16150f" if lum(c1) > 140 else "#fbf6ea"
    hx = lambda c: "#%02x%02x%02x" % c
    return hx(c1), fg, hx(c2)


def cozy_rows(sp):
    flame = lambda x, y, d: f'<g transform="translate({x} {y})"><path d="M0 0C-4.5 -6 -2.5 -12 0 -17C2.5 -12 4.5 -6 0 0z" fill="#ffd36e"><animateTransform attributeName="transform" type="scale" values="1 1;.88 1.14;1.06 .94;1 1" dur="{d}s" repeatCount="indefinite"/></path><path d="M0 -1C-2 -4 -1 -8 0 -10C1 -8 2 -4 0 -1z" fill="#fff4c9"/></g>'
    glow = lambda x, y: f'<circle cx="{x}" cy="{y}" r="16" fill="#ffe6a0" opacity=".35"><animate attributeName="opacity" values=".25;.45;.3;.25" dur="2.6s" repeatCount="indefinite"/></circle>'
    bookend = lambda flip="": f'<svg class="deco bookend {flip}" viewBox="0 0 40 110" aria-hidden="true"><defs><linearGradient id="beg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9573a"/><stop offset=".45" stop-color="#ee9d7c"/><stop offset="1" stop-color="#a94d33"/></linearGradient><linearGradient id="beb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8b04f"/><stop offset="1" stop-color="#9a6a1c"/></linearGradient></defs><ellipse cx="20" cy="106" rx="19" ry="3" fill="#000" opacity=".2"/><path d="M14 98 V20 Q14 4 26 4 Q36 4 36 18 V98z" fill="url(#beg)"/><path d="M19 22 V92" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/><path d="M14 40 H36 M14 60 H36" stroke="#7d3a26" stroke-opacity=".35" stroke-width="1.5"/><path d="M26 12 l3 5 -3 5 -3 -5z" fill="url(#beb)"/><rect x="2" y="96" width="36" height="9" rx="3" fill="url(#beb)"/><rect x="2" y="96" width="36" height="3" rx="1.5" fill="#fff" opacity=".35"/></svg>'
    candles = '<svg class="deco candles" viewBox="0 0 76 100" aria-hidden="true"><ellipse cx="38" cy="96" rx="34" ry="4" fill="#000" opacity=".12"/><rect x="6" y="90" width="64" height="8" rx="3" fill="#caa070"/><rect x="12" y="36" width="20" height="54" rx="3" fill="#fbf1de"/><rect x="12" y="36" width="6" height="54" rx="3" fill="#fff" opacity=".6"/><rect x="42" y="56" width="20" height="34" rx="3" fill="#f6c9c4"/><rect x="42" y="56" width="6" height="34" rx="3" fill="#fff" opacity=".45"/><path d="M22 36 v-5 M52 56 v-5" stroke="#6b4a33" stroke-width="2"/>' + glow(22, 22) + glow(52, 44) + flame(22, 31, 1.9) + flame(52, 51, 2.4) + '</svg>'
    jar = '<svg class="deco jar" viewBox="0 0 44 50" aria-hidden="true"><rect x="6" y="20" width="32" height="28" rx="6" fill="#cfe6dc" opacity=".9"/><rect x="9" y="26" width="26" height="19" rx="3" fill="#fbe6c8"/><path d="M12 22 v22" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/><rect x="8" y="16" width="28" height="6" rx="2" fill="#caa070"/><path d="M22 26 v-4" stroke="#6b4a33" stroke-width="2"/>' + glow(22, 10) + flame(22, 20, 2.1) + '</svg>'
    stack = lambda items, top="": '<div class="hstack">' + ''.join(f'<span class="fl">{x}</span>' for x in items) + top + '</div>'
    row = lambda *c: '<div class="srow">' + ''.join(c) + '</div>'
    lean = lambda x: x.replace('class="bk-w"', 'class="bk-w lean"', 1)
    flat = lambda x: x.replace('class="bk-w"', 'class="bk-w flat"', 1)
    return (
        row(*sp[0:8], candles)
        + row(*sp[8:14], stack([flat(x) for x in (sp[16], sp[15], sp[14])], jar))
        + row(*sp[17:21], lean(sp[21]), jar, candles)
    ).replace('<div class="srow">', '<div class="srow">')


PAL = [("#D2F26F", "#16150f", "#16150f"), ("#F4B3A3", "#16150f", "#16150f"), ("#2233FF", "#fff", "#D2F26F")]
ROT = ["-1.6deg", "1.2deg", "-0.8deg"]
RAD = ["28px 14px 26px 16px", "14px 28px 16px 26px", "24px 18px 30px 14px"]


def library_page():
    lib = json.load(open(f"{ROOT}/content/library.json", encoding="utf-8"))
    byt = {b["title"]: b for b in lib["books"]}
    cards = ""
    for i, s in enumerate(lib["shelf"]):
        b = byt[s["title"]]
        cc = cover_colors(f"{ROOT}{b['cover']}") or ("#d2f26f", "#16150f", "#16150f")
        cards += (
            f'<article class="rl-card" style="--bg:{PAL[i%3][0]};--fg:{PAL[i%3][1]};--hc:{PAL[i%3][2]};--r:{ROT[i%3]};--rad:{RAD[i%3]};--i:{i}">'
            f'<div class="rl-cv"><img src="{e(b["cover"])}" alt="Cover of {e(b["title"])}"></div>'
            f'<div class="rl-info"><h3 class="rl-l">{e(s["label"])}</h3><h2>{e(b["title"])}</h2><p>by {e(b["author"])}</p></div></article>'
        )
    return head("Library — Arushi", lib["intro"]) + f"""
<body class="lib-page rl-page">
{nav('life')}
<main class="rl">
  <header class="rl-head">
    <a class="back" href="/#life">← Beyond the portfolio</a>
    <div class="lib-title"><h1>{e(lib['title'])}</h1><span class="note n3">always reading</span></div>
    <p class="lede">{e(lib['intro'])}</p>
  </header>
  <section class="rl-row" aria-label="Reading list">{cards}</section>
</main>
<footer><span>© 2026 Arushi</span><span><a href="/#life">Back to Off the clock</a></span></footer>
<script src="/assets/js/main.js?v={ASSET_V}" defer></script>
<script src="/assets/js/reading-plants.js?v={ASSET_V}" defer></script>
<script src="/assets/js/critters.js?v={ASSET_V}" defer></script>
</body>
</html>
"""


def poems_page():
    pm = json.load(open(f"{ROOT}/content/poems.json", encoding="utf-8"))
    pj = json.dumps(pm["poems"], ensure_ascii=False).replace("</", "<\\/")
    return head("Poems — Arushi", pm["intro"]) + f"""
<body class="pm-page">
{nav('life')}
<main class="pm">
  <header class="pm-head">
    <a class="back" href="/#life">← Beyond the portfolio</a>
    <div class="pm-title"><h1>{e(pm['title'])}</h1><span class="note n3">poetry on the side</span></div>
    <p class="lede">{e(pm['intro'])}</p>
    <p class="pm-count"><b id="poemN">{len(pm['poems'])}</b> poems</p>
  </header>
  <div class="pm-grid" id="poemGrid"></div>
  <p class="pm-hint">move your cursor left or right to flip through ↔</p>
  <section class="pm-desk" id="pmDesk" hidden aria-label="Poetry notebook on a desk">
    <svg class="dk dk-pencil" viewBox="0 0 220 28" aria-hidden="true"><path d="M8 14 L34 3 H196 a8 8 0 0 1 0 22 H34 Z" fill="#ffe27a" stroke="#16150f" stroke-width="3" stroke-linejoin="round"/><path d="M8 14 L34 3 V25 Z" fill="#f2d3a8" stroke="#16150f" stroke-width="3" stroke-linejoin="round"/><path d="M8 14 L18 9.5 V18.5 Z" fill="#16150f"/><rect x="190" y="3" width="26" height="22" rx="8" fill="#ffb4a2" stroke="#16150f" stroke-width="3"/><path d="M60 8 H180 M60 20 H180" stroke="#16150f" stroke-width="2" opacity=".35"/></svg>
    <svg class="dk dk-mug" viewBox="0 0 150 120" aria-hidden="true"><path d="M112 40 a26 26 0 0 1 0 46" fill="none" stroke="#16150f" stroke-width="14" stroke-linecap="round"/><path d="M112 40 a26 26 0 0 1 0 46" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="62" cy="62" r="52" fill="#fff" stroke="#16150f" stroke-width="3.5"/><circle cx="62" cy="62" r="42" fill="#a9d8ff" stroke="#16150f" stroke-width="3"/><circle cx="62" cy="62" r="34" fill="#6b4331"/><path d="M42 54 q20 -14 40 0" fill="none" stroke="#c8a083" stroke-width="3" stroke-linecap="round"/></svg>
    <svg class="dk dk-clip" viewBox="0 0 40 90" aria-hidden="true"><path d="M12 72 V22 a8 8 0 0 1 16 0 V74 a12 12 0 0 1 -24 0 V28" fill="none" stroke="#16150f" stroke-width="3.5" stroke-linecap="round"/></svg>
  </section>
  <p class="pm-empty" hidden>Poems are on their way. Check back soon.</p>
  <noscript><p>Please enable JavaScript to read the poems.</p></noscript>
  <div class="pm-admin" hidden>
    <b>Edit mode</b> <span>Changes show only in this browser until you export poems.json and replace content/poems.json.</span>
    <form><input type="text" name="title" placeholder="Title" required><input type="text" name="date" placeholder="Date, e.g. March 2025"><textarea name="text" placeholder="The poem (line breaks are kept)" required></textarea>
    <label><input type="checkbox" name="published"> Published somewhere</label><input type="text" name="link" placeholder="Link to where it was published (optional)">
    <button>Add poem</button></form>
    <div><button class="pm-export">Export poems.json</button> <button class="pm-reset">Discard my edits</button></div>
  </div>
</main>
<div class="pm-pop" id="pmPop" hidden role="dialog" aria-modal="true" aria-label="Poem">
  <div class="pm-sheet"><button class="pm-x" aria-label="Close">×</button>
    <h2 class="pm-h"></h2><div class="pm-d"></div><span class="pm-b">★ published</span><a class="pm-l" target="_blank" rel="noopener">read it where it was published →</a>
    <div class="pm-t"></div>
    <button class="pm-del" hidden>Remove this poem</button>
    <div class="pm-nav"><button class="pm-prev">← previous</button><button class="pm-next">next →</button></div></div>
</div>
<footer><span>© 2026 Arushi</span><span><a href="/#life">Back to Off the clock</a></span></footer>
<script src="/assets/js/main.js?v={ASSET_V}" defer></script>
<script src="/assets/js/critters.js?v={ASSET_V}" defer></script>
<script>window.__POEMS={pj};</script>
<script src="/assets/js/reading-plants.js?v={ASSET_V}" defer></script>
<script src="/assets/js/poems.js?v={ASSET_V}" defer></script>
</body>
</html>
"""


def gallery_page():
    g = json.load(open(f"{ROOT}/content/gallery.json", encoding="utf-8"))
    gj = json.dumps(g["items"], ensure_ascii=False).replace("</", "<\\/")
    return head("Pen & colors — Arushi", g["intro"]) + f"""
<body class="gl-page">
{nav('life')}
<main class="gl">
  <header class="gl-head">
    <a class="back" href="/#life">← Beyond the portfolio</a>
    <div class="gl-title"><h1>{e(g['title'])}</h1><span class="note n3">hands busy, eye sharp</span></div>
    <p class="lede">{e(g['intro'])}</p>
    <div class="gl-filters" role="group" aria-label="Filter">
      <button class="on" data-f="all">All</button><button data-f="pencil">Pen</button><button data-f="paint">Colors</button>
      <span class="gl-count"><b id="glN">0</b> pieces</span>
    </div>
  </header>
  <section class="gl-wall" id="glWall" aria-label="Art wall"></section>
  <p class="gl-empty" hidden>The wall is being hung. Check back soon.</p>
  <noscript><p>Please enable JavaScript to see the art.</p></noscript>
  <div class="gl-admin" hidden>
    <b>Edit mode</b> <span>Put image files in assets/art/, add them here, then export gallery.json and replace content/gallery.json. Changes show only in this browser until then.</span>
    <form><input type="text" name="title" placeholder="Title" required><input type="text" name="image" placeholder="Image path, e.g. /assets/art/cat.jpg">
    <select name="medium"><option value="pencil">Pen</option><option value="paint">Colors</option></select>
    <input type="text" name="year" placeholder="Year"><input type="text" name="note" placeholder="Short note (optional)">
    <label><input type="checkbox" name="wip"> Work in progress</label><button>Add piece</button></form>
    <div><button class="gl-export">Export gallery.json</button> <button class="gl-reset">Discard my edits</button></div>
  </div>
</main>
<div class="gl-lb" id="glLb" hidden role="dialog" aria-modal="true" aria-label="Artwork">
  <button class="gl-x" aria-label="Close">×</button><button class="gl-prev" aria-label="Previous">←</button><button class="gl-next" aria-label="Next">→</button>
  <figure><div class="gl-img"></div><figcaption><h2></h2><p class="gl-meta"></p><p class="gl-note"></p><button class="gl-del" hidden>Remove this piece</button></figcaption></figure>
</div>
<div class="es" id="es" hidden aria-label="Artwork on an easel">
  <div class="es-stage">
    <svg class="es-legs" viewBox="0 0 300 450" aria-hidden="true">
      <g stroke-linecap="round"><path d="M150 190 L150 430" stroke="#16150f" stroke-width="8" stroke-opacity=".7"/><path d="M150 190 L150 430" stroke="#9c6a40" stroke-width="5.5"/>
      <path d="M70 20 L28 440" stroke="#16150f" stroke-width="11" stroke-opacity=".7"/><path d="M70 20 L28 440" stroke="#b98355" stroke-width="8"/><path d="M68.6 30 L31 430" stroke="#fff" stroke-opacity=".22" stroke-width="2"/>
      <path d="M230 20 L272 440" stroke="#16150f" stroke-width="11" stroke-opacity=".7"/><path d="M230 20 L272 440" stroke="#b98355" stroke-width="8"/><path d="M228.6 30 L269 430" stroke="#fff" stroke-opacity=".22" stroke-width="2"/>
      <path d="M44 372 L256 372" stroke="#16150f" stroke-width="8" stroke-opacity=".7"/><path d="M44 372 L256 372" stroke="#9c6a40" stroke-width="5.5"/></g>
      <rect x="24" y="298" width="252" height="12" rx="3" fill="#b98355" stroke="#16150f" stroke-opacity=".7" stroke-width="1.5"/>
      <rect x="96" y="10" width="108" height="13" rx="3" fill="#b98355" stroke="#16150f" stroke-opacity=".7" stroke-width="1.5"/>
      <g fill="#9c6a40" stroke="#16150f" stroke-opacity=".6" stroke-width="1"><circle cx="70" cy="304" r="2.4"/><circle cx="230" cy="304" r="2.4"/><circle cx="150" cy="16.5" r="2.4"/></g>
    </svg>
    <div class="es-canvas"><img id="esImg" alt=""></div>
    <div class="es-cap"><span id="esCap"></span></div>
    <button class="es-nav es-prev" aria-label="Previous">←</button><button class="es-nav es-next" aria-label="Next">→</button>
  </div>
</div>
<footer><span>© 2026 Arushi</span><span><a href="/#life">Back to Off the clock</a></span></footer>
<script src="/assets/js/main.js?v={ASSET_V}" defer></script>
<script src="/assets/js/critters.js?v={ASSET_V}" defer></script>
<script>window.__ART={gj};</script>
<script src="/assets/js/easel.js?v={ASSET_V}" defer></script>
<script src="/assets/js/reading-plants.js?v={ASSET_V}" defer></script>
<script src="/assets/js/gallery.js?v={ASSET_V}" defer></script>
</body>
</html>
"""


from lab_art import GARLAND, HANG1, HANG2, VINE, DOODLES, MUG, MONSTERA, VASE, DISH


SCREEN_SPOTS = [
 ("moodboard","Moodboard",[(170,245),(395,225),(400,208),(565,205),(570,265),(603,300),(603,420),(560,440),(235,478),(210,470)]),
 ("wireframe","Wireframe",[(607,205),(885,180),(920,383),(648,420)]),
 ("sketch","Sketch",[(220,515),(405,490),(418,595),(245,630)]),
 ("concept","Concept",[(440,490),(580,470),(608,590),(460,620)]),
 ("landscape","Landscape",[(610,475),(752,445),(770,560),(630,592)]),
 ("mockup","Mockup",[(790,440),(925,422),(948,530),(810,558)]),
 ("code","Code",[(248,645),(430,630),(443,700),(430,745),(262,763),(248,700)]),
 ("build","Build",[(820,580),(880,578),(885,640),(822,648)]),
 ("flow","Flow",[(905,568),(962,563),(968,625),(910,632)]),
]
def screen_links(links):
    out=[]
    for k,label,pts in SCREEN_SPOTS:
        poly=" ".join(f"{580+x/3:.0f},{490+y/3:.0f}" for x,y in pts)
        l=links.get(k,{})
        u=l.get("url",""); name=l.get("name","")
        href=f' href="{e(u)}" target="_blank" rel="noopener"' if u else ''
        aria=f' aria-label="{e(name)}"' if name else ' aria-hidden="true" tabindex="-1"'
        tag=""
        if name:
            cx=sum(580+x/3 for x,_ in pts)/len(pts); ty=min(490+y/3 for _,y in pts)
            w=len(name)*7+18
            tag=f'<g class="tag" transform="translate({cx:.0f},{ty-6:.0f})"><rect x="{-w/2:.0f}" y="-20" width="{w}" height="20" rx="10"/><text y="-6" text-anchor="middle">{e(name)}</text></g>'
        out.append(f'<a{href}{aria}><polygon points="{poly}"/>{tag}</a>')
    return '<svg class="sc-links" viewBox="0 0 1536 1024" preserveAspectRatio="none">'+"".join(out)+'</svg>'

def lab_page(v2=False):
    g = json.load(open(f"{ROOT}/content/lab.json", encoding="utf-8"))
    gj = json.dumps(g["items"], ensure_ascii=False).replace("</", "<\\/")
    return head("AI Garden — Arushi", g["intro"]).replace("</head>", f'<link rel="stylesheet" href="/assets/css/lab2.css?v={ASSET_V}">\n</head>') + f"""
<body>
<div class="grain"></div>
{nav('life')}
<main class="li">
  <div class="li-top"><a class="li-back" href="/#life">← Beyond the portfolio</a></div>
  <h1><span class="h-sun">My AI Lab</span><span class="h-cot">My AI Garden</span></h1>
  <p class="li-sub">A little garden of AI side projects: finished blooms, seedlings still growing and ideas waiting to be planted. Prompts, prototypes and the occasional face-plant.</p>
  <div id="views"></div>
</main>
<div class="pop" id="pop"><div class="pop-s"><button aria-label="Close">×</button><div id="popIn"></div></div></div>
<footer><span>© 2026 Arushi</span><span><a href="/#life">Back to Off the clock</a></span></footer>
<script src="/assets/js/main.js?v={ASSET_V}" defer></script>
<script src="/assets/js/critters.js?v={ASSET_V}" defer></script>
<script>window.__LAB={gj};</script>
<script src="/assets/js/lab2.js?v={ASSET_V}" defer></script>
</body>
</html>
"""


def write(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "w", encoding="utf-8").write(content)


seal_adobe()
write(f"{ROOT}/index.html", index())
shutil.rmtree(f"{ROOT}/adobe", ignore_errors=True)
if os.path.exists(SEALED):
    write(f"{ROOT}/adobe/index.html", adobe_page())
for i, p in enumerate(projects):
    shutil.rmtree(f"{ROOT}/{p['slug']}", ignore_errors=True)
    write(f"{ROOT}/{p['slug']}/index.html", project_page(i, p))
shutil.rmtree(f"{ROOT}/library", ignore_errors=True)
write(f"{ROOT}/library/index.html", library_page())
shutil.rmtree(f"{ROOT}/poems", ignore_errors=True)
write(f"{ROOT}/poems/index.html", poems_page())
shutil.rmtree(f"{ROOT}/gallery", ignore_errors=True)
write(f"{ROOT}/gallery/index.html", gallery_page())
shutil.rmtree(f"{ROOT}/lab", ignore_errors=True)
write(f"{ROOT}/lab/index.html", lab_page())
shutil.rmtree(f"{ROOT}/writing", ignore_errors=True)
shutil.rmtree(f"{ROOT}/post", ignore_errors=True)
_posts = load_posts()
write(f"{ROOT}/writing/index.html", blog_index_page())
for _i, _b in enumerate(_posts):
    write(f"{ROOT}/writing/{_b['slug']}/index.html", blog_post_page(_i, _b, _posts))
    write(f"{ROOT}/post/{_b['slug']}/index.html", redirect_page(f"/writing/{_b['slug']}/"))
write(f"{ROOT}/.nojekyll", "")
print("built", 3 + len(projects) + len(_posts), "pages")
