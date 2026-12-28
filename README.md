# Alarmiq website

The public site for the Alarmiq app: a home page, privacy policy, terms, data
deletion and support, each in English (`/`), Arabic (`/ar/`) and French (`/fr/`).
It also holds the support inbox: people write from the app, and the replies are
written at `/admin/`.

```sh
npm install
npm run dev        # http://localhost:3000
npm run typecheck
NEXT_PUBLIC_SITE_URL=https://example.com npm run build
```

`NEXT_PUBLIC_SITE_URL` is the full public address with no trailing slash. It sets
the canonical links and the sitemap. On Vercel it can be left out: the address
comes from the project's production domain, so redeploy after changing it.

## Support inbox

The app talks to `/api/support/` and the inbox to `/api/admin/`. Both run on the
server, the only thing allowed to touch the messages in Firestore
(`firestore.rules` refuses everyone else). Set these in the host's environment
variables, and never commit them:

- `FIREBASE_SERVICE_ACCOUNT`: the JSON key from Firebase console, Project
  settings, Service accounts
- `ADMIN_EMAIL`: the one Google account that may open the inbox

The site's domain must also be listed in Firebase console under Authentication,
Settings, Authorized domains, or Google sign-in is refused.

## Where things are

- `lib/site.ts`: contact email, owner name and store links
- `content/en.ts`, `ar.ts`, `fr.ts`: every word on the site, including the policy and terms
- `lib/screens.ts` and `images/`: app screenshots (French uses the English ones)
- `lib/server/support.ts`: how support messages are stored, limited and answered
- `components/Inbox.tsx`: the inbox page
- `components/Morning.tsx`: the interactive alarm builder at the top of the home page

When the app starts collecting or sending something new, update the privacy
policy in all three languages, along with its date.
