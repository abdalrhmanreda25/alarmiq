# Alarmiq website

The public site for the Alarmiq app: a home page, privacy policy, terms, data
deletion and support, each in English (`/`), Arabic (`/ar/`) and French (`/fr/`).
It also holds the control panel at `/admin/`: support messages from the app and
their replies, the banner shown in the app, and optional or required updates.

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
- `ADMIN_EMAIL`: the one Google account that may open the control panel

The site's domain must also be listed in Firebase console under Authentication,
Settings, Authorized domains, or Google sign-in is refused.

## Controlling the app

The banner, the update settings and the voice assistant switch are Firebase
Remote Config values, which the app reads by itself. The panel changes only its
own values and never touches the others. A publish reaches every phone, and
Remote Config has no emulator, so a local run against the Firestore emulator
also needs `FIREBASE_REMOTE_CONFIG_URL_BASE` to point at a stand-in.

An update above the version on the store is refused, because nobody could
install it.

## Where things are

- `lib/site.ts`: contact email, owner name and store links
- `content/en.ts`, `ar.ts`, `fr.ts`: every word on the site, including the policy and terms
- `lib/screens.ts` and `images/`: app screenshots (French uses the English ones)
- `lib/server/support.ts`: how support messages are stored, limited and answered
- `lib/server/app-control.ts`: the banner, update and assistant settings
- `components/admin/`: the control panel
- `components/Morning.tsx`: the interactive alarm builder at the top of the home page

When the app starts collecting or sending something new, update the privacy
policy in all three languages, along with its date.
