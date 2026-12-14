#!/usr/bin/env python3
"""Regenerates supabase/seed.sql from src/data/seed.json so the database and the offline fallback never drift.
Run:  python3 scripts/make_seed_sql.py   (then paste supabase/seed.sql into the Supabase SQL editor)"""
import json, os
root = os.path.join(os.path.dirname(__file__), "..")
d = json.load(open(os.path.join(root, "src/data/seed.json")))
q = lambda v: "null" if v is None else "'" + str(v).replace("'", "''") + "'"
b = lambda v: "true" if v else "false"
arr = lambda xs: "array[" + ",".join(q(x) for x in xs) + "]::text[]"
out = ["-- Starter content generated from src/data/seed.json by scripts/make_seed_sql.py.",
       "-- Re-running resets THESE starter rows to their defaults (rows you added yourself are untouched).", ""]
for s in d["services"]:
    out.append(f"insert into public.services (slug,title,icon,accent,sort,published,summary,intro,items) values ({q(s['slug'])},{q(s['title'])},{q(s['icon'])},{q(s['accent'])},{s['sort']},{b(s['published'])},{q(s['summary'])},{q(s['intro'])},{arr(s['items'])}) on conflict (slug) do update set title=excluded.title,icon=excluded.icon,accent=excluded.accent,sort=excluded.sort,summary=excluded.summary,intro=excluded.intro,items=excluded.items;")
for p in d["packages"]:
    out.append(f"insert into public.packages (name,price,period,description,features,highlighted,sort,published) values ({q(p['name'])},{q(p['price'])},{q(p['period'])},{q(p['description'])},{arr(p['features'])},{b(p['highlighted'])},{p['sort']},{b(p['published'])}) on conflict (name) do update set price=excluded.price,period=excluded.period,description=excluded.description,features=excluded.features,highlighted=excluded.highlighted,sort=excluded.sort;")
for p in d["projects"]:
    out.append(f"insert into public.projects (slug,title,category,description,body,cover_url,accent,is_demo,sort,published) values ({q(p['slug'])},{q(p['title'])},{q(p['category'])},{q(p['description'])},{q(p['body'])},{q(p['cover_url'])},{q(p['accent'])},{b(p['is_demo'])},{p['sort']},{b(p['published'])}) on conflict (slug) do update set title=excluded.title,category=excluded.category,description=excluded.description,body=excluded.body,cover_url=excluded.cover_url,accent=excluded.accent,sort=excluded.sort;")
for t in d["testimonials"]:
    out.append(f"insert into public.testimonials (quote,name,company,project_type,avatar_url,is_placeholder,published) select {q(t['quote'])},{q(t['name'])},{q(t['company'])},{q(t['project_type'])},{q(t['avatar_url'])},{b(t['is_placeholder'])},{b(t['published'])} where not exists (select 1 from public.testimonials where name={q(t['name'])} and company={q(t['company'])});")
for p in d["posts"]:
    out.append(f"insert into public.posts (slug,title,excerpt,body,cover_url,published,published_at) values ({q(p['slug'])},{q(p['title'])},{q(p['excerpt'])},{q(p['body'])},{q(p['cover_url'])},{b(p['published'])},{q(p['published_at'])}) on conflict (slug) do update set title=excluded.title,excerpt=excluded.excerpt,body=excluded.body,cover_url=excluded.cover_url;")
for f in d["faqs"]:
    out.append(f"insert into public.faqs (question,answer,keywords,sort,published) values ({q(f['question'])},{q(f['answer'])},{q(f['keywords'])},{f['sort']},{b(f['published'])}) on conflict (question) do update set answer=excluded.answer,keywords=excluded.keywords,sort=excluded.sort;")
open(os.path.join(root, "supabase/seed.sql"), "w").write("\n".join(out) + "\n")
print("seed.sql written:", len(out) - 3, "statements")
