# Kabuki Post-war Production Lookup

A standalone, mobile-friendly lookup panel for a Kabuki watch-log website hosted on GitHub Pages. The user searches with:

- Play / production title
- Original production year
- Original production month

The module opens official archive search pages, supports authorised JSON/API adapters, collects manually verified candidates, and emits a structured record for the host app. It does **not** change Firebase configuration, Firestore rules, or existing watch-date fields.

## Important access limitation

The public archive websites do not advertise a documented, general-purpose API for the production records covered here. Their ordinary HTML search pages are not treated as APIs. A browser page also cannot freely read another website's HTML because of cross-origin restrictions. The Japan Arts Council site states that unauthorised reproduction/modification and copying are prohibited. For those reasons this release does not scrape those pages or claim that a search link is an automatic data import.

The `adapters` option is ready for an official API, licensed data feed, or a backend endpoint whose access has been authorised. Once you have that feed, it can return JSON records using the schema below.

## Files

- `kabuki-postwar-lookup.js` — lookup interface, source links, match scoring, manual source capture, confirmation event.
- `kabuki-postwar-lookup.css` — responsive styling.
- `providers/authorised-json-adapter.example.js` — adapter example for an approved JSON feed.
- `example.html` — standalone test page.
- `SOURCE-STATUS.md` — current coverage and access notes for each source.

## Install in the existing GitHub Pages website

1. Back up the current repository first.
2. Copy `kabuki-postwar-lookup.js` and `kabuki-postwar-lookup.css` into the same folder as your site's `index.html` (or update the paths below to match your folders).
3. Copy the `providers` folder only if you plan to connect an authorised JSON endpoint.
4. Add this mount point where you want the production-search panel to appear:

```html
<div id="kabuki-postwar-lookup"></div>
```

5. Add the CSS in the page `<head>`:

```html
<link rel="stylesheet" href="./kabuki-postwar-lookup.css">
```

6. In the JavaScript module that already initialises your page, import and mount it:

```js
import { mountKabukiPostwarLookup } from './kabuki-postwar-lookup.js';

mountKabukiPostwarLookup('#kabuki-postwar-lookup', {
  onConfirm(record) {
    // Map these values into the existing form fields.
    // Suggested fields:
    // record.productionTitle
    // record.productionYear
    // record.productionMonth
    // record.theatre
    // record.cast            // [{ actor, role }]
    // record.sourceName
    // record.sourceUrl
    // record.originalProductionDate // YYYY-MM
    // record.confirmedByUser
  }
});
```

If the existing website uses plain script files rather than ES modules, use `<script type="module">` for the import. GitHub Pages serves ES modules normally when paths and filenames are correct.

## Preserve the existing Firebase setup

- Do not replace or edit `firebase-config.js` as part of this installation.
- Do not replace your Firebase initialisation code or Firestore security rules.
- This panel does not save to Firestore by itself. The `onConfirm(record)` callback lets your existing app decide how to populate its current entry form and save through its existing Firebase code.
- Do not store an API secret or private credential in frontend JavaScript. Put secrets on a protected backend endpoint.

## Date handling

`productionYear` and `productionMonth` refer to the original stage production. `watchDate` is intentionally `null` in the selected record so the host app must preserve the separate date the user actually watched the production.

The interface starts at 1945 and rejects pre-war years. This reflects the post-war focus of the Japan Actors' Association's Kabuki Performance Database.

## Authorised adapter format

An adapter can be a function or an object with a `lookup(input)` method. It receives:

```js
{ title: '...', year: 1985, month: 7 }
```

It can return one record, an array of records, or `{ matches: [...] }`. A candidate may include:

```js
{
  sourceId: 'archive-id',
  sourceName: 'Official archive name',
  sourceUrl: 'https://official-record-url',
  productionTitle: 'Exact title in the source',
  sceneTitle: 'Scene / alternate title',
  productionYear: 1985,
  productionMonth: 7,
  theatre: 'Theatre name',
  cast: [
    { actor: 'Actor name', role: 'Character name' }
  ],
  notes: 'Source notes',
  evidence: 'Why this is a match',
  verified: false
}
```

Example:

```js
import { mountKabukiPostwarLookup } from './kabuki-postwar-lookup.js';

const authorisedArchiveAdapter = {
  name: 'Approved archive API',
  async lookup({ title, year, month }) {
    const url = new URL('/api/kabuki/search', location.origin);
    url.searchParams.set('title', title);
    url.searchParams.set('year', year);
    url.searchParams.set('month', month);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }
};

mountKabukiPostwarLookup('#kabuki-postwar-lookup', {
  adapters: [authorisedArchiveAdapter],
  onConfirm: (record) => {
    // Populate existing UI / pass to your existing Firestore save routine.
  }
});
```

## Events

The component dispatches a bubbling browser event when a candidate is selected:

```js
document.addEventListener('kabuki:production-selected', (event) => {
  const production = event.detail;
  console.log(production);
});
```

A selected record has `confirmedByUser: true` and `confirmedAt`. Its `requiresConfirmation` remains a provenance field describing that the source match was not machine-verified; the user confirmation is recorded separately.

## Test locally

Because the files use JavaScript modules, serve the folder through a local static server rather than opening `example.html` as a `file://` URL. For example:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/example.html`.
