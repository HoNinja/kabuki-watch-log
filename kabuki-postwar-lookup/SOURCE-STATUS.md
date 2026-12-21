# Source coverage and access notes

This package is focused on post-war Kabuki (1945 onward). “Open search” means it opens the official public search interface; it does not imply a machine-readable API or automatic import.

| Source | Useful scope | Integration status in this package |
|---|---|---|
| Japan Actors’ Association — Kabuki Performance Database (`kabukidb.net`) | Post-war Kabuki records from 1945 onward, including theatres, production year/month, title / scene names, cast / roles and notes. | Primary source. Two official search pages are linked (title and theatre/month). No public API contract was identified, so no HTML scraper is included. |
| Japan Arts Council — Cultural Digital Library | Kabuki productions organised by the National Theatre and National Bunraku Theatre, with programme, date, venue and cast details for its own productions. | Secondary corroboration source. Official Kabuki search is linked. Use the archive's own permitted access methods; no unapproved copying or automated extraction is included. |
| Waseda — Japan Digital Theatre Archives (JDTA) | Searchable information about Japanese performing-arts video recordings, including traditional performing arts. | Video-catalogue cross-reference. A recording date or video release date is not automatically the production month. |
| ARC — Onishi Kabuki Record Collection | Digitised Kabuki SP records dated 1907–1955; relevant only for the early post-war overlap from 1945 to 1955. | Audio-catalogue cross-reference, not a complete stage-production register. |
| National Diet Library — Historical Recordings Collection (Rekion) | Japanese 78-rpm sound recordings from the first half of the 20th century; only the late 1940s overlap is relevant to a 1945+ search. | Historical-audio cross-reference. Some materials have access restrictions; recording/publication dates must not be used as stage-production dates. |
| ARC — Audio/Video Portal | Catalogue entries for audio/video material, including Kabuki-related recordings and materials from collaborating institutions. | Media cross-reference only. A catalogue recording date must not be assumed to be the original production month. |
| Japan Actors’ Association actor research page | Profiles and related research about post-war Kabuki actors. | Cast-name cross-reference, not a production search API. |

## Search and match policy

1. Treat title + production year + production month as the user's search key.
2. Preserve each archive's exact displayed title and scene name; do not silently normalise away historical spelling differences.
3. Keep venue, cast/role and source URL as separate evidence fields.
4. Do not infer the original performance date from a video's upload date, recording date or later release date.
5. Keep original production month separate from the user's watch date.
6. Require the user to confirm a candidate before inserting it into a watch-log entry.

## Official source pages

- Kabuki Performance Database: https://kabukidb.net/
- KabukiDB title search: https://kabukidb.net/play
- KabukiDB theatre / production month search: https://kabukidb.net/theater
- Cultural Digital Library — Kabuki title search: https://www2.ntj.jac.go.jp/dglib/plays/search?class=kabuki&division=plays&type=prog
- Japan Digital Theatre Archives (JDTA): https://enpaku-jdta.jp/en
- ARC Onishi Kabuki Record Collection: https://www.dh-jac.net/db2/video/search_onishi.php
- ARC Audio/Video Portal: https://www.dh-jac.net/db2/video/search_portal.php?lang=en
- National Diet Library Historical Recordings Collection (Rekion): https://rekion.dl.ndl.go.jp/?__lang=en
- Japan Actors’ Association research: https://www.actors.or.jp/chosa/index.html

## Important access limitation

No general-purpose public production-record API was identified for KabukiDB or the linked institutional archives during preparation of this package. The interface therefore opens each archive for user-led searching and supports structured entry of a source record. The `providers/authorised-json-adapter.example.js` file shows how to connect an official API, licensed dataset or backend feed where access is explicitly authorised. Do not deploy a scraper or copy archive records without checking the provider's current terms and permissions.
