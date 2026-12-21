# Pre-filled archive search links

This update changes the post-war archive cards so the primary action opens a web-results page whose query is already filled with the play title, Gregorian year/month, Japanese month notation, and (where relevant) Japanese era-year notation. Each query is restricted to that source site (for example `site:kabukidb.net`). You no longer need to type the title/year/month into the search engine yourself.

A secondary **Open archive website** link remains available to open the archive's native search interface. This is important because the public source sites do not consistently document URL parameters for pre-filling their internal search forms. The pre-filled results are search-engine index matches, not a live query/API from the archive and may miss unindexed records.

For KabukiDB specifically, the site supports post-war performance searches by title/scene and by theatre/month, and documents that title spellings/aliases vary; treat the result list as a research aid and verify the underlying record.

## Install

Upload all files and folders from this ZIP to the root of your existing GitHub Pages repository (the folder containing `index.html`) and allow matching files to be replaced. Keep your existing `firebase-config.js` unchanged; it is not included in this package.
