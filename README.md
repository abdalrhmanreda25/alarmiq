# Alarmiq website

The public site for the Alarmiq app: a home page, privacy policy, terms, data
deletion and support, each in English (`/`), Arabic (`/ar/`) and French (`/fr/`).
It builds to plain static files, so any static host can serve it.

```sh
npm install
npm run dev        # http://localhost:3000
npm run typecheck
NEXT_PUBLIC_SITE_URL=https://example.com npm run build   # writes out/
```

`NEXT_PUBLIC_SITE_URL` is the full public address with no trailing slash. It sets
the canonical links and the sitemap. If it includes a folder, such as
`https://name.github.io/alarmiq`, every link is built for that folder.

## Where things are

- `lib/site.ts`: contact email, owner name and store links
- `content/en.ts`, `ar.ts`, `fr.ts`: every word on the site, including the policy and terms
- `lib/screens.ts` and `images/`: app screenshots (French uses the English ones)
- `components/Morning.tsx`: the interactive alarm builder at the top of the home page

When the app starts collecting or sending something new, update the privacy
policy in all three languages, along with its date.
