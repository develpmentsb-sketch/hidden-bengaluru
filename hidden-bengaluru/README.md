# Hidden Bengaluru

Plain HTML/CSS/JS. No build step.

## Files
- index.html / style.css / script.js — public site
- admin.html / admin.css / admin.js — admin dashboard (noindex)
- store.js — shared data layer (localStorage now, Supabase later)

## Run locally
Open a terminal in this folder and run `python -m http.server 8000`, then visit http://localhost:8000
(or just double-click index.html).

## Deploy (free)
Netlify: drag this folder onto app.netlify.com/drop. Or GitHub Pages / Cloudflare Pages: push the folder, enable Pages.

## Add or edit places
Open /admin.html, create a passcode, then use "Add new place". Fields: name, category, area, budget, description,
image URL, plus verified address/hours (leave blank if you have not verified them). Untick "Demo" only for places you verified.
Tip: data is saved in YOUR browser. Use Export JSON for backups.

## Customize
- Colors and fonts: variables at the top of style.css and admin.css.
- Hero photo: the url(...) in `.hero` in style.css.
- Social links: `CONFIG` at the top of script.js.
- Categories: admin dashboard > Categories.
- Privacy/Terms text: `DOCS` in script.js (replace before launch).

## Move to Supabase (when ready)
Full step-by-step guide: SETUP-SUPABASE.md (schema in supabase-schema.sql, keys in config.js). Summary:
1. Create tables `places` and `categories` (columns match the fields in store.js) and a `subscribers` table.
2. Rewrite the async methods in store.js (listPlaces, savePlace, deletePlace, listCategories, saveCategories, addSubscriber...)
   with supabase-js calls. index/admin code needs no changes.
3. Replace the passcode gate with Supabase Auth, and add row-level security so only admins can write places.
   The current passcode is NOT secure authentication.

## Honesty note
All sample listings are fictional demo content with no addresses, hours or reviews. Only add verified details for real places.
