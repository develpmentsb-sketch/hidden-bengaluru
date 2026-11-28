# Connect Hidden Bengaluru to Supabase

Until you complete these steps the site keeps running on localStorage (prototype mode).

1. **Create a project** at supabase.com (free plan is fine). Choose a region close to India, e.g. Mumbai.
2. **Run the schema.** Dashboard > SQL Editor > New query > paste all of `supabase-schema.sql` > Run.
3. **Copy your keys.** Project Settings > API. Copy the Project URL and the `anon public` key into `config.js`.
   Never use the `service_role` key in this project.
4. **Create your admin user.** Authentication > Users > Add user > enter your email and a strong password (tick Auto Confirm).
   Also turn off public sign-ups: Authentication > Sign In / Providers > disable "Allow new users to sign up".
5. **Make that user an admin.** SQL Editor, replace the email and run:
   `insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';`
6. **Move your sample data (optional).** With `config.js` still empty, open admin.html, click Export JSON.
   Then fill `config.js`, reopen admin.html, sign in with your email and password, and click Import JSON.
7. **Redeploy** (drag the folder to Netlify again, or push to GitHub).

Check it works: add a place in admin.html, then open index.html in a private window. The place should appear there.
If you see "Could not load places", open the browser console (F12) and check the URL and key in config.js.

Notes
- Favorites stay in each visitor's own browser by design.
- Newsletter signups and contact messages now reach your database. View counts in the dashboard, and the rows in Supabase > Table Editor.
- Add your site's address under Authentication > URL Configuration once it is live.
