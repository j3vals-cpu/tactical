# Tactical Capital

The Tactical Capital website: the desk (Tyler, Antonio, Charlie), the stream schedule, partner prop firm deals with code TAC, the Discord, and a Tradovex section.

Static pages plus two small Vercel functions:

- `index.html` – the site. The schedule and deals load from `/api/site`, with a built-in copy as the fallback.
- `admin.html` (at `/admin`) – password-protected editor for the schedule, the deals and the Discord webhooks. "Save" updates the site straight away and can post the schedule and deals to Discord.
- `api/site.js`, `api/admin.js` – read and save. Data lives in Supabase (`tac_site`); the admin password is checked in the database.

Tradovex links use the TAC referral (`tradovex.app/r/tac`) so sign-ups from this site are tracked.

To do: put the real Discord invite in the "Join the Discord" buttons (they point at `#join` for now) and add the Alpha Futures referral link.
