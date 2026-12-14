#!/usr/bin/env python3
"""Generates every static illustration used by the Kavreo site into public/images.
Re-run:  python3 scripts/generate_images.py
Replace any generated file with your own photo/graphic using the SAME filename (or update the path
in src/data/seed.json / Admin) and the site picks it up."""
import os, math, random

ROOT = os.path.join(os.path.dirname(__file__), "..", "public", "images")
NAVY, NAVY7, NAVY8 = "#111827", "#1B2438", "#0B1020"
BRAND, LIME, PAPER = "#7547F5", "#A3E635", "#F8FAFC"
VIOLET, AMBER, SKY, PINK = "#9B7BFF", "#FBBF24", "#38BDF8", "#F472B6"
FONT = "font-family=\"Helvetica,Arial,sans-serif\""


def save(path, body, w, h):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>')


def grad(id_, a, b, x2="1", y2="1"):
    return f'<linearGradient id="{id_}" x1="0" y1="0" x2="{x2}" y2="{y2}"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'


def glow(id_, color, op=0.55):
    return f'<radialGradient id="{id_}"><stop offset="0" stop-color="{color}" stop-opacity="{op}"/><stop offset="1" stop-color="{color}" stop-opacity="0"/></radialGradient>'


def bg(w, h, accent, dark=True):
    """Branded backdrop: gradient + glows + dotted grid."""
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="1.6" fill="#fff" opacity=".10"/>' for x in range(30, w, 60) for y in range(30, h, 60))
    return (f'<defs>{grad("bg", accent, NAVY7)}{glow("g1", accent, .5)}{glow("g2", BRAND, .45)}</defs>'
            f'<rect width="{w}" height="{h}" fill="url(#bg)"/><circle cx="{w*.9}" cy="{h*.1}" r="{h*.55}" fill="url(#g1)"/>'
            f'<circle cx="{w*.05}" cy="{h*.95}" r="{h*.5}" fill="url(#g2)"/>{dots}')


def shadow(id_="sh"):
    return f'<filter id="{id_}" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="22" stdDeviation="22" flood-color="#000" flood-opacity=".38"/></filter>'


def t(x, y, s, size=24, fill=PAPER, weight=700, anchor="start", op=1, extra=""):
    s = s.replace("&", "&amp;")
    return f'<text x="{x}" y="{y}" {FONT} font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}" opacity="{op}" {extra}>{s}</text>'


def bars(x, y, w, h, vals, c1, c2, gap=12):
    n = len(vals); bw = (w - gap * (n - 1)) / n; out = ""
    for i, v in enumerate(vals):
        bh = h * v
        out += f'<rect x="{x + i*(bw+gap):.1f}" y="{y + h - bh:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="8" fill="{c2 if i == n-1 else c1}"/>'
    return out


# --------------------------------------------------------------------------- PROJECT COVERS (1200x900)
def project_website():
    W, H = 1200, 900
    b = bg(W, H, BRAND) + f'<defs>{shadow()}</defs>'
    b += f'<g filter="url(#sh)"><rect x="120" y="110" width="960" height="680" rx="26" fill="{PAPER}"/></g>'
    b += f'<path d="M120 136a26 26 0 0 1 26-26h908a26 26 0 0 1 26 26v52H120z" fill="#E2E8F0"/>'
    b += "".join(f'<circle cx="{156+i*28}" cy="149" r="8" fill="{c}"/>' for i, c in enumerate(["#F87171", "#FBBF24", "#4ADE80"]))
    b += f'<rect x="330" y="132" width="540" height="34" rx="17" fill="#fff"/>' + t(600, 156, "brewandbloom.cafe", 17, "#64748B", 500, "middle")
    # hero of cafe site
    b += f'<defs>{grad("cafe", "#F59E0B", "#B45309")}</defs><rect x="120" y="188" width="960" height="330" fill="url(#cafe)"/>'
    b += t(180, 295, "Brew & Bloom", 58, "#fff") + t(180, 345, "Specialty coffee, baked fresh every morning.", 24, "#FEF3C7", 500)
    b += f'<rect x="180" y="378" width="210" height="54" rx="27" fill="{NAVY}"/>' + t(285, 412, "Book a table", 21, "#fff", 700, "middle")
    # cup
    b += '<ellipse cx="860" cy="470" rx="130" ry="22" fill="#78350F" opacity=".45"/><path d="M750 330h220l-22 130a40 40 0 0 1-40 34h-96a40 40 0 0 1-40-34z" fill="#fff"/>'
    b += '<path d="M965 355h12a38 38 0 0 1 0 76h-26" fill="none" stroke="#fff" stroke-width="16"/><ellipse cx="860" cy="332" rx="110" ry="14" fill="#92400E"/>'
    b += '<path d="M830 300c-18-20 18-30 0-52M870 300c-18-20 18-30 0-52" stroke="#FEF3C7" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>'
    # menu cards
    for i, (n, p, c) in enumerate([("Flat white", "3.80", "#FDE68A"), ("Croissant", "3.20", "#FCD9B6"), ("Cold brew", "4.20", "#BAE6FD")]):
        x = 160 + i * 300
        b += f'<rect x="{x}" y="550" width="270" height="190" rx="20" fill="#fff" stroke="#E2E8F0"/><rect x="{x+18}" y="568" width="234" height="84" rx="14" fill="{c}"/>'
        b += t(x + 20, 692, n, 24, NAVY) + t(x + 20, 722, "Fresh daily", 16, "#64748B", 500) + t(x + 250, 722, p, 22, BRAND, 700, "end")
    save("projects/cafe-website.svg", b, W, H)


def project_google():
    W, H = 1200, 900
    b = bg(W, H, "#65A30D") + f'<defs>{shadow()}</defs>'
    b += f'<g filter="url(#sh)"><rect x="110" y="100" width="980" height="700" rx="28" fill="{PAPER}"/></g>'
    b += f'<rect x="160" y="140" width="880" height="64" rx="32" fill="#fff" stroke="#CBD5E1" stroke-width="2"/>'
    b += '<circle cx="206" cy="172" r="12" fill="none" stroke="#64748B" stroke-width="4"/><path d="M215 181l12 12" stroke="#64748B" stroke-width="4" stroke-linecap="round"/>'
    b += t(250, 181, "best interior designer near me", 26, "#334155", 500)
    for i, (title, d) in enumerate([("Studio Hearth | Interior Design Experts", "Book a free consultation this week. Fixed-price packages."), ("Modern Interiors for Small Homes", "See our recent projects and request a quote online.")]):
        y = 240 + i * 150
        b += f'<rect x="160" y="{y}" width="540" height="128" rx="16" fill="#fff" stroke="#E2E8F0"/>'
        b += f'<rect x="180" y="{y+18}" width="44" height="26" rx="6" fill="{NAVY}"/>' + t(202, y + 37, "Ad", 17, "#fff", 700, "middle") + t(238, y + 38, "www.studiohearth.com", 17, "#475569", 500)
        b += t(180, y + 76, title, 25, "#1D4ED8", 700) + t(180, y + 108, d, 17, "#64748B", 500)
    # analytics card
    b += f'<rect x="730" y="240" width="310" height="278" rx="20" fill="{NAVY7}"/>' + t(756, 282, "Campaign overview", 19, PAPER, 700) + t(756, 308, "Leads per week", 15, PAPER, 500, op=.6)
    b += bars(756, 330, 258, 150, [.35, .48, .42, .66, .6, .82, 1], BRAND, LIME, 9)
    b += f'<rect x="160" y="545" width="880" height="215" rx="20" fill="{NAVY}"/>'
    b += f'<path d="M190 610C260 625 300 650 380 640S500 660 580 680 720 690 800 685 930 705 1010 712" fill="none" stroke="{LIME}" stroke-width="7" stroke-linecap="round"/>'
    b += f'<path d="M190 610C260 625 300 650 380 640S500 660 580 680 720 690 800 685 930 705 1010 712V752H190z" fill="{LIME}" opacity=".12"/>'
    b += t(190, 590, "Cost per lead trending down", 22, PAPER, 700)
    save("projects/google-ads-campaign.svg", b, W, H)


def phone(x, y, w, h, rot, inner, id_):
    return (f'<g transform="rotate({rot} {x+w/2} {y+h/2})"><g filter="url(#sh)"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="46" fill="#0B1020" stroke="#334155" stroke-width="4"/></g>'
            f'<rect x="{x+14}" y="{y+14}" width="{w-28}" height="{h-28}" rx="34" fill="{PAPER}"/><rect x="{x+w/2-48}" y="{y+22}" width="96" height="22" rx="11" fill="#0B1020"/>{inner}</g>')


def project_meta():
    W, H = 1200, 900
    b = bg(W, H, "#BE185D") + f'<defs>{shadow()}{grad("ad1", PINK, BRAND)}{grad("ad2", AMBER, PINK)}</defs>'
    ix, iy = 270, 130
    inner = (f'<circle cx="{ix+44}" cy="{iy+92}" r="22" fill="{BRAND}"/>' + t(ix + 78, iy + 90, "Nova Footwear", 19, NAVY) + t(ix + 78, iy + 112, "Sponsored", 14, "#64748B", 500)
             + f'<rect x="{ix+14+14}" y="{iy+130}" width="{330-28-28}" height="300" rx="18" fill="url(#ad1)"/>'
             + '<path d="M%d %d c40-90 120-110 170-60 l40 20 c20 40 -20 70 -80 70 h-120z" fill="#fff" opacity=".92"/>' % (ix + 60, iy + 360)
             + t(ix + 165, iy + 205, "NEW DROP", 34, "#fff", 800, "middle") + f'<rect x="{ix+40}" y="{iy+458}" width="{330-28-52}" height="52" rx="26" fill="{NAVY}"/>' + t(ix + 165, iy + 492, "Shop now", 22, "#fff", 700, "middle")
             + '<path d="M%d %d c-14-14-30-30-30-44a18 18 0 0 1 30-12 18 18 0 0 1 30 12c0 14-16 30-30 44z" fill="#F43F5E"/>' % (ix + 54, iy + 575) + t(ix + 100, iy + 568, "2,418 likes", 17, NAVY, 700))
    b += phone(ix, iy, 330, 640, -5, inner, "p1")
    ix2, iy2 = 640, 190
    inner2 = (f'<rect x="{ix2+28}" y="{iy2+70}" width="{330-56}" height="330" rx="18" fill="url(#ad2)"/>' + t(ix2 + 165, iy2 + 190, "Summer", 46, "#fff", 800, "middle") + t(ix2 + 165, iy2 + 240, "Collection", 46, "#fff", 800, "middle")
              + f'<rect x="{ix2+90}" y="{iy2+280}" width="150" height="46" rx="23" fill="#fff"/>' + t(ix2 + 165, iy2 + 311, "-30% off", 21, NAVY, 800, "middle")
              + t(ix2 + 30, iy2 + 450, "Story ad · 5s", 18, "#64748B", 600))
    b += phone(ix2, iy2, 330, 640, 6, inner2, "p2")
    for (cx, cy, r, c) in [(200, 250, 38, PINK), (1010, 170, 30, LIME), (1040, 640, 44, AMBER), (150, 700, 26, SKY)]:
        b += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{c}" opacity=".85"/>'
    save("projects/meta-ads-launch.svg", b, W, H)


def project_social():
    W, H = 1200, 900
    b = bg(W, H, "#0369A1") + f'<defs>{shadow()}</defs>'
    b += f'<g filter="url(#sh)"><rect x="130" y="90" width="940" height="720" rx="30" fill="{PAPER}"/></g>'
    for i, c in enumerate([PINK, BRAND, AMBER, SKY, LIME]):
        b += f'<circle cx="{200+i*96}" cy="170" r="36" fill="none" stroke="{c}" stroke-width="5"/><circle cx="{200+i*96}" cy="170" r="26" fill="{c}" opacity=".55"/>'
    b += t(690, 160, "fitpulse.studio", 30, NAVY) + t(690, 195, "Monthly content plan · Reels · Posts", 18, "#64748B", 500)
    # calendar strip
    for i in range(7):
        on = i in (1, 3, 5)
        b += f'<rect x="{170+i*122}" y="235" width="108" height="56" rx="14" fill="{BRAND if on else "#E2E8F0"}"/>' + t(224 + i * 122, 271, ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i], 20, "#fff" if on else "#475569", 700, "middle")
    cols = [(BRAND, PINK), (LIME, SKY), (AMBER, PINK), (SKY, BRAND), (PINK, AMBER), (NAVY, BRAND), (LIME, AMBER), (BRAND, SKY), (PINK, NAVY)]
    for i, (a, c) in enumerate(cols):
        x, y = 170 + (i % 3) * 297, 325 + (i // 3) * 155
        b += f'<defs>{grad(f"t{i}", a, c)}</defs><rect x="{x}" y="{y}" width="283" height="142" rx="16" fill="url(#t{i})"/>'
        if i % 3 == 0:
            b += f'<circle cx="{x+141}" cy="{y+71}" r="30" fill="#fff" opacity=".9"/><path d="M{x+132} {y+55}l26 16-26 16z" fill="{NAVY}"/>'
        elif i % 3 == 1:
            b += t(x + 141, y + 84, ["Quick tips", "Week 2", "Results", "Q&A"][i // 3], 32, "#fff", 800, "middle")
        else:
            b += f'<rect x="{x+60}" y="{y+40}" width="163" height="14" rx="7" fill="#fff" opacity=".85"/><rect x="{x+60}" y="{y+68}" width="110" height="14" rx="7" fill="#fff" opacity=".6"/>'
    save("projects/social-content-plan.svg", b, W, H)


def project_brand():
    W, H = 1200, 900
    b = bg(W, H, "#B45309") + f'<defs>{shadow()}</defs>'
    b += f'<g filter="url(#sh)"><rect x="120" y="100" width="960" height="700" rx="30" fill="{PAPER}"/></g>'
    b += f'<rect x="160" y="140" width="400" height="300" rx="22" fill="{NAVY}"/><rect x="250" y="190" width="100" height="100" rx="26" fill="{BRAND}"/>'
    b += f'<path d="M285 215v50M285 240l30-25M292 238l26 27" stroke="{LIME}" stroke-width="10" stroke-linecap="round" fill="none"/>'
    b += t(370, 268, "ORBIT", 44, PAPER, 800, extra='letter-spacing="4"') + t(360, 345, "Primary logo", 19, PAPER, 500, "middle", .6).replace('x="360"', 'x="360"')
    b += f'<rect x="590" y="140" width="450" height="300" rx="22" fill="#fff" stroke="#E2E8F0"/>' + t(620, 232, "Aa", 90, NAVY, 800) + t(620, 278, "Space Grotesk · Bold", 20, "#64748B", 600) + t(620, 312, "Inter · Regular", 20, "#64748B", 500)
    b += t(620, 395, "Heading / Body / Caption", 20, BRAND, 700)
    for i, c in enumerate([NAVY, BRAND, LIME, AMBER, PINK]):
        b += f'<rect x="{160+i*92}" y="475" width="80" height="110" rx="16" fill="{c}"/>'
    # business card
    b += f'<g transform="translate(60 20) rotate(-6 760 640)"><rect x="620" y="500" width="360" height="215" rx="18" fill="{BRAND}" filter="url(#sh)"/>'
    b += f'<rect x="650" y="530" width="56" height="56" rx="14" fill="{NAVY}"/><path d="M668 545v26M668 558l16-14" stroke="{LIME}" stroke-width="6" stroke-linecap="round" fill="none"/>'
    b += t(650, 650, "Orbit Studio", 28, "#fff") + t(650, 680, "hello@orbit.studio", 18, "#fff", 500, op=.8) + "</g>"
    b += f'<circle cx="240" cy="690" r="64" fill="{NAVY}"/><rect x="208" y="658" width="64" height="64" rx="16" fill="{BRAND}"/>'
    b += f'<path d="M232 675v30M232 690l18-15" stroke="{LIME}" stroke-width="6" stroke-linecap="round" fill="none"/>'
    b += t(390, 680, "Social avatar", 20, "#64748B", 600) + t(390, 710, "Templates · Guidelines", 18, "#94A3B8", 500)
    save("projects/brand-identity-kit.svg", b, W, H)


# --------------------------------------------------------------------------- PEOPLE (400x400)
def avatar(name, bgc, skin, hair, shirt, style, glasses=False):
    b = f'<defs>{grad("b", bgc[0], bgc[1])}</defs><rect width="400" height="400" fill="url(#b)"/><circle cx="330" cy="70" r="130" fill="#fff" opacity=".09"/><circle cx="50" cy="360" r="110" fill="#000" opacity=".1"/>'
    b += f'<path d="M40 400c0-90 70-135 160-135s160 45 160 135z" fill="{shirt}"/><path d="M165 262l35 52 35-52z" fill="{PAPER}" opacity=".9"/>'
    b += f'<rect x="170" y="220" width="60" height="55" rx="22" fill="{skin}"/>'
    if style == "long":
        b += f'<path d="M115 200c-10-110 50-140 85-140s95 30 85 140c4 60 12 100 22 130h-60l-12-90h-70l-12 90H93c10-30 18-70 22-130z" fill="{hair}"/>'
    if style == "bun":
        b += f'<circle cx="200" cy="62" r="40" fill="{hair}"/>'
    b += f'<ellipse cx="200" cy="175" rx="70" ry="82" fill="{skin}"/>'
    if style == "short":
        b += f'<path d="M128 170c-6-80 40-108 74-108s84 24 70 108c-12-34-30-52-72-54s-58 20-72 54z" fill="{hair}"/>'
    elif style == "curly":
        b += "".join(f'<circle cx="{200+math.cos(a/10*math.pi)*72:.0f}" cy="{125+math.sin(a/10*math.pi)*38:.0f}" r="26" fill="{hair}"/>' for a in range(10, 21)) + f'<ellipse cx="200" cy="118" rx="74" ry="40" fill="{hair}"/>'
    elif style == "long":
        b += f'<path d="M130 160c20-50 110-70 142 0-30-24-100-34-142 0z" fill="{hair}"/>'
    elif style == "bun":
        b += f'<path d="M128 165c8-62 56-78 80-76s60 22 64 76c-24-30-48-40-72-38s-52 12-72 38z" fill="{hair}"/>'
    elif style == "bald":
        b += f'<path d="M135 178c6-30 24-40 65-40s60 10 65 40c-20 -18 -40 -22 -65 -22s-45 4 -65 22z" fill="{hair}" opacity=".5"/>'
    # face
    b += f'<circle cx="172" cy="182" r="7" fill="{NAVY}"/><circle cx="228" cy="182" r="7" fill="{NAVY}"/>'
    b += f'<path d="M168 220c20 22 44 22 64 0" fill="none" stroke="{NAVY}" stroke-width="6" stroke-linecap="round"/>'
    b += f'<circle cx="150" cy="208" r="12" fill="#F472B6" opacity=".25"/><circle cx="250" cy="208" r="12" fill="#F472B6" opacity=".25"/>'
    if glasses:
        b += f'<g fill="none" stroke="{NAVY}" stroke-width="5"><circle cx="172" cy="182" r="24"/><circle cx="228" cy="182" r="24"/><path d="M196 182h8"/></g>'
    if style == "beard":
        b += f'<path d="M132 200c4 70 40 96 68 96s64-26 68-96c-14 26-30 38-68 38s-54-12-68-38z" fill="{hair}"/><path d="M132 160c0-70 44-98 68-98s68 28 68 98c-14-34-30-46-68-46s-54 12-68 46z" fill="{hair}"/>'
    return b


PEOPLE = {
    "priya": dict(bgc=(BRAND, "#4C1D95"), skin="#E8B48F", hair="#1F1720", shirt=NAVY7, style="long"),
    "daniel": dict(bgc=("#0369A1", NAVY), skin="#F1C9A5", hair="#3B2A20", shirt="#334155", style="short", glasses=True),
    "amara": dict(bgc=("#BE185D", NAVY), skin="#9A6A4A", hair="#140F10", shirt="#4C1D95", style="curly"),
    "marcus": dict(bgc=("#65A30D", NAVY), skin="#7A4E36", hair="#120D0C", shirt=NAVY7, style="beard"),
    "team-strategy": dict(bgc=(BRAND, NAVY), skin="#E0A883", hair="#2B1D16", shirt=NAVY7, style="short"),
    "team-creative": dict(bgc=(PINK, "#4C1D95"), skin="#F2CDAA", hair="#A16207", shirt="#0F172A", style="bun", glasses=True),
    "team-performance": dict(bgc=(LIME, NAVY7), skin="#8D5A3C", hair="#0F0B0A", shirt="#334155", style="short"),
    "team-developer": dict(bgc=(SKY, NAVY), skin="#EBB994", hair="#18181B", shirt=BRAND, style="long", glasses=True),
}


# --------------------------------------------------------------------------- BLOG COVERS (1200x675)
def blog_budget():
    W, H = 1200, 675
    b = bg(W, H, "#65A30D") + f'<defs>{shadow()}</defs><g filter="url(#sh)"><rect x="150" y="90" width="520" height="500" rx="28" fill="{NAVY7}"/></g>'
    b += t(190, 160, "Ad budget split", 30) + bars(190, 200, 440, 300, [.9, .62, .4, .22], BRAND, LIME, 22)
    for i, l in enumerate(["Search", "Meta", "Retarget", "Test"]):
        b += t(190 + 55 + i * 118, 545, l, 17, PAPER, 600, "middle", .7)
    for i in range(4):
        b += f'<circle cx="{820+i*30}" cy="{470-i*58}" r="64" fill="{AMBER}" stroke="#B45309" stroke-width="6"/>' + t(820 + i * 30, 483 - i * 58, "$", 52, "#92400E", 800, "middle")
    save("blog/ad-budget-guide.svg", b, W, H)


def blog_reels():
    W, H = 1200, 675
    b = bg(W, H, "#BE185D") + f'<defs>{shadow()}</defs>'
    b += phone(440, 50, 280, 580, 0, f'<defs>{grad("rp", PINK, BRAND)}</defs><rect x="468" y="100" width="224" height="440" rx="22" fill="url(#rp)"/><circle cx="580" cy="320" r="44" fill="#fff"/><path d="M566 298l38 22-38 22z" fill="{NAVY}"/>' + t(580, 520, "Hook in 3 seconds", 19, "#fff", 700, "middle"), "p")
    for (x, y, r, c) in [(250, 200, 56, LIME), (900, 160, 70, AMBER), (860, 460, 46, SKY), (200, 470, 38, PINK)]:
        b += f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" opacity=".85"/>'
    b += t(250, 207, "♥", 52, NAVY, 800, "middle") + t(900, 170, "▶", 46, NAVY, 800, "middle")
    save("blog/instagram-reels-tips.svg", b, W, H)


def blog_speed():
    W, H = 1200, 675
    b = bg(W, H, "#0369A1") + f'<defs>{shadow()}</defs><g filter="url(#sh)"><rect x="200" y="90" width="800" height="500" rx="30" fill="{PAPER}"/></g>'
    b += f'<path d="M370 430a230 230 0 0 1 460 0" fill="none" stroke="#E2E8F0" stroke-width="46" stroke-linecap="round"/>'
    b += f'<path d="M370 430a230 230 0 0 1 350-196" fill="none" stroke="{LIME}" stroke-width="46" stroke-linecap="round"/>'
    b += f'<g transform="rotate(38 600 430)"><path d="M600 430L600 250" stroke="{NAVY}" stroke-width="12" stroke-linecap="round"/></g><circle cx="600" cy="430" r="24" fill="{NAVY}"/>'
    b += t(600, 520, "Loads in under 2 seconds", 30, NAVY, 800, "middle") + t(600, 555, "Core Web Vitals · Mobile first", 19, "#64748B", 600, "middle")
    save("blog/website-speed-checklist.svg", b, W, H)


# --------------------------------------------------------------------------- SERVICE ILLUSTRATIONS (1200x700)
def service(slug, accent, draw):
    W, H = 1200, 700
    b = bg(W, H, accent) + f'<defs>{shadow()}</defs>' + draw()
    save(f"services/{slug}.svg", b, W, H)


def s_perf():
    o = f'<g filter="url(#sh)"><rect x="170" y="110" width="860" height="480" rx="30" fill="{NAVY7}"/></g>'
    for r, c in [(170, "#334155"), (125, "#475569"), (80, LIME), (36, BRAND)]:
        o += f'<circle cx="420" cy="350" r="{r}" fill="{c}" opacity="{1 if r in (80,36) else .8}"/>'
    o += f'<circle cx="420" cy="350" r="36" fill="{BRAND}"/><path d="M420 350L560 210" stroke="{PAPER}" stroke-width="8" stroke-linecap="round"/><path d="M560 210l-8 40M560 210l-40 8" stroke="{PAPER}" stroke-width="8" stroke-linecap="round"/>'
    o += bars(660, 200, 300, 230, [.3, .45, .4, .62, .78, 1], BRAND, LIME, 14) + t(660, 490, "Leads, not clicks", 30)
    return o


def s_social():
    o = f'<g filter="url(#sh)"><rect x="170" y="110" width="860" height="480" rx="30" fill="{NAVY7}"/></g>'
    nodes = [(600, 350, 70, BRAND), (360, 230, 46, PINK), (850, 240, 50, LIME), (380, 470, 40, AMBER), (830, 470, 44, SKY)]
    for (x, y, r, c) in nodes[1:]:
        o += f'<line x1="600" y1="350" x2="{x}" y2="{y}" stroke="#475569" stroke-width="4" stroke-dasharray="10 10"/>'
    for (x, y, r, c) in nodes:
        o += f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
    o += t(600, 365, "♥", 60, "#fff", 800, "middle") + t(360, 245, "▶", 32, NAVY, 800, "middle") + t(850, 256, "★", 36, NAVY, 800, "middle")
    return o


def s_influencer():
    o = f'<g filter="url(#sh)"><rect x="170" y="110" width="860" height="480" rx="30" fill="{NAVY7}"/></g>'
    o += f'<path d="M330 400l260-120v240z" fill="{AMBER}"/><rect x="280" y="370" width="70" height="100" rx="14" fill="#F59E0B"/><path d="M350 470l30 80h50l-24-80z" fill="#B45309"/>'
    for i, r in enumerate([70, 120, 170]):
        o += f'<path d="M{640+i*10} {400-r}a{r} {r} 0 0 1 0 {2*r}" fill="none" stroke="{LIME}" stroke-width="12" stroke-linecap="round" opacity="{1-i*.25}"/>'
    for i, c in enumerate([PINK, SKY, BRAND]):
        o += f'<circle cx="{820+i*60}" cy="{500-i*30}" r="34" fill="{c}"/>'
    return o


def s_web():
    o = f'<g filter="url(#sh)"><rect x="170" y="110" width="860" height="480" rx="30" fill="{NAVY8}"/></g>'
    o += "".join(f'<circle cx="{210+i*26}" cy="146" r="7" fill="{c}"/>' for i, c in enumerate(["#F87171", "#FBBF24", "#4ADE80"]))
    lines = [(0, 120, "#7DD3FC"), (1, 260, "#C4B5FD"), (1, 180, "#A3E635"), (2, 300, "#FBBF24"), (2, 210, "#F9A8D4"), (1, 120, "#C4B5FD"), (0, 90, "#7DD3FC")]
    for i, (ind, w, c) in enumerate(lines):
        o += f'<rect x="{220+ind*40}" y="{190+i*44}" width="{w}" height="16" rx="8" fill="{c}"/>'
    o += f'<g filter="url(#sh)"><rect x="640" y="200" width="320" height="330" rx="22" fill="{PAPER}"/></g><rect x="664" y="226" width="272" height="110" rx="14" fill="{BRAND}"/><rect x="664" y="356" width="180" height="16" rx="8" fill="#CBD5E1"/><rect x="664" y="386" width="240" height="16" rx="8" fill="#E2E8F0"/><rect x="664" y="440" width="130" height="46" rx="23" fill="{LIME}"/>'
    return o


def s_brand():
    o = f'<g filter="url(#sh)"><rect x="170" y="110" width="860" height="480" rx="30" fill="{NAVY7}"/></g>'
    o += f'<path d="M300 480c60-200 160-260 300-260" fill="none" stroke="{PINK}" stroke-width="10" stroke-linecap="round"/><circle cx="300" cy="480" r="14" fill="#fff"/><circle cx="600" cy="220" r="14" fill="#fff"/>'
    o += f'<path d="M300 480L360 380M600 220L540 330" stroke="#64748B" stroke-width="3"/><rect x="340" y="360" width="30" height="30" rx="4" fill="{LIME}"/><rect x="525" y="320" width="30" height="30" rx="4" fill="{LIME}"/>'
    for i, c in enumerate([BRAND, LIME, AMBER, PINK, SKY]):
        o += f'<circle cx="{760+(i%3)*80}" cy="{250+(i//3)*100}" r="36" fill="{c}"/>'
    o += t(760, 480, "Aa", 90, PAPER, 800)
    return o


# --------------------------------------------------------------------------- ABOUT / HERO / BRAND
def about_collage():
    W, H = 1200, 900
    b = bg(W, H, BRAND) + f'<defs>{shadow()}</defs>'
    b += f'<g filter="url(#sh)"><rect x="110" y="120" width="620" height="420" rx="28" fill="{NAVY7}"/></g>' + t(150, 180, "Growth overview", 28) + bars(150, 215, 540, 250, [.3, .42, .5, .46, .7, .86, 1], BRAND, LIME, 16)
    b += f'<g filter="url(#sh)"><rect x="560" y="300" width="500" height="320" rx="28" fill="{PAPER}"/></g><rect x="590" y="330" width="440" height="120" rx="16" fill="{LIME}"/>' + t(610, 392, "Strategy first", 36, NAVY, 800) + t(610, 425, "Plan, launch, optimize", 20, NAVY, 600, op=.7)
    b += "".join(f'<rect x="{590+i*150}" y="470" width="136" height="120" rx="14" fill="{c}"/>' for i, c in enumerate([BRAND, PINK, AMBER]))
    b += phone(160, 440, 250, 400, -6, f'<rect x="190" y="500" width="190" height="170" rx="16" fill="{BRAND}"/><rect x="190" y="690" width="190" height="16" rx="8" fill="#CBD5E1"/><rect x="190" y="722" width="120" height="16" rx="8" fill="#E2E8F0"/>', "pa")
    save("brand/about-collage.svg", b, W, H)


def hero_poster():
    W, H = 1920, 1080
    rnd = random.Random(7)
    b = f'<defs>{grad("h", "#0B1020", "#1B2438")}{glow("a", BRAND, .55)}{glow("c", LIME, .22)}{glow("d", SKY, .25)}</defs><rect width="{W}" height="{H}" fill="url(#h)"/>'
    b += f'<circle cx="300" cy="200" r="620" fill="url(#a)"/><circle cx="1650" cy="900" r="560" fill="url(#c)"/><circle cx="1500" cy="160" r="420" fill="url(#d)"/>'
    b += "".join(f'<line x1="{x}" y1="0" x2="{x}" y2="{H}" stroke="#fff" stroke-opacity=".035"/>' for x in range(0, W, 96))
    b += "".join(f'<line x1="0" y1="{y}" x2="{W}" y2="{y}" stroke="#fff" stroke-opacity=".035"/>' for y in range(0, H, 96))
    b += "".join(f'<circle cx="{rnd.randint(0,W)}" cy="{rnd.randint(0,H)}" r="{rnd.randint(2,5)}" fill="{rnd.choice([LIME, VIOLET, SKY])}" opacity=".5"/>' for _ in range(40))
    save("brand/hero-poster.svg", b, W, H)
    # lightweight copy used as <video poster> (jpg preferred by browsers) is created by build script; SVG poster also works


def og():
    W, H = 1200, 630
    b = f'<defs>{grad("h", "#0B1020", "#1B2438")}{glow("a", BRAND, .6)}{glow("c", LIME, .25)}</defs><rect width="{W}" height="{H}" fill="url(#h)"/><circle cx="1050" cy="80" r="420" fill="url(#a)"/><circle cx="120" cy="620" r="360" fill="url(#c)"/>'
    b += f'<rect x="80" y="90" width="72" height="72" rx="18" fill="{BRAND}"/><path d="M104 108v36M104 126l22-18M110 124l18 20" stroke="{LIME}" stroke-width="7" stroke-linecap="round" fill="none"/>' + t(172, 142, "KAVREO", 44, PAPER, 800, extra='letter-spacing="3"')
    b += t(80, 300, "Your Vision.", 92) + t(80, 400, "Our Strategy.", 92, LIME) + t(80, 500, "Your Growth.", 92)
    b += t(80, 570, "Performance marketing · Social · Websites · Branding", 26, PAPER, 500, op=.7)
    save("brand/og-image.svg", b, W, H)


def favicon():
    save("../icon.svg" if False else "brand/icon.svg", f'<rect width="64" height="64" rx="16" fill="{BRAND}"/><path d="M20 14v36M20 32l22-18M26 30l18 20" stroke="{LIME}" stroke-width="6.5" stroke-linecap="round" fill="none"/>', 64, 64)


if __name__ == "__main__":
    project_website(); project_google(); project_meta(); project_social(); project_brand()
    for k, v in PEOPLE.items():
        style = v["style"]
        save(f"people/{k}.svg", avatar(k, v["bgc"], v["skin"], v["hair"], v["shirt"], style, v.get("glasses", False)), 400, 400)
    blog_budget(); blog_reels(); blog_speed()
    service("performance-marketing", "#65A30D", s_perf); service("social-media-marketing", BRAND, s_social)
    service("influencer-marketing", "#B45309", s_influencer); service("website-development", "#0369A1", s_web)
    service("branding-creative-design", "#BE185D", s_brand)
    about_collage(); hero_poster(); og(); favicon()
    print("images generated")
