-- Run once after 001_init.sql. Safe to re-run.
-- 1) Testimonial photos
alter table public.testimonials add column if not exists avatar_url text;
-- 2) Rename the old demo project URLs to the new professional slugs (only if they exist)
update public.projects set slug = 'brew-and-bloom-website'      where slug = 'demo-website' and not exists (select 1 from public.projects where slug = 'brew-and-bloom-website');
update public.projects set slug = 'studio-hearth-google-ads'    where slug = 'demo-google'  and not exists (select 1 from public.projects where slug = 'studio-hearth-google-ads');
update public.projects set slug = 'nova-footwear-meta-launch'   where slug = 'demo-meta'    and not exists (select 1 from public.projects where slug = 'nova-footwear-meta-launch');
update public.projects set slug = 'fitpulse-social-content-plan' where slug = 'demo-social'  and not exists (select 1 from public.projects where slug = 'fitpulse-social-content-plan');
update public.projects set slug = 'orbit-brand-identity-kit'    where slug = 'demo-brand'   and not exists (select 1 from public.projects where slug = 'orbit-brand-identity-kit');
