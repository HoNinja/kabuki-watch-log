# Post-war archive lookup fix

This version fixes a browser-compatibility bug in the lookup integration.

## What was wrong

The archive lookup generated `<form>` elements inside the website's main `watchForm`. Nested HTML forms are invalid and browsers can silently ignore or close form elements while parsing the page. That can prevent the lookup controls and the outer save form from behaving consistently.

## What changed

- Replaced the lookup's nested forms with accessible `<div role="group">` controls.
- Changed lookup actions to explicit buttons, so they do not submit the main record form accidentally.
- Added Enter-key handling for the lookup and candidate fields.
- Added required-title validation to manual candidates.
- Made the “Use these details” action show an explicit message and move focus to “Save to my archive”.
- Added error handling if selected candidate details cannot be transferred into the entry form.
- Saved records now visibly show the scene/alternate title and the research source, where provided.
- Bumped the service-worker cache version so the updated module is picked up after deployment.
- Updated the explanatory text so it does not imply the external archives automatically send data into the website.

## Pre-filled archive results

The primary button on each source card now opens a pre-filled web search restricted to that archive website, including the entered title and production year/month. It may also include the Japanese era-year form (Showa, Heisei or Reiwa). This avoids retyping search terms. A separate “Open archive website” link remains available. These are search-engine index results, not native live results returned by the archive, and they may omit records that are not indexed.

## Important source limitation

This build does not scrape archive pages or import their records. No authorised public API/data feed has been connected. The workflow is: open the pre-filled archive-site results, verify the record, manually capture its details, select “Use these details”, review the main entry form, then click “Save to my archive”.

## Install

Upload all files and folders from this ZIP to the root of your existing GitHub Pages repository, allowing matching files to be replaced. Keep your existing `firebase-config.js` unchanged; it is not included in this package. The Firebase sync module and Firestore rules have not been changed.
