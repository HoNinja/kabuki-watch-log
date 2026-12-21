/*
 * Kabuki Post-war Production Lookup
 * Standalone browser module for static hosting (e.g. GitHub Pages).
 * No Firebase configuration is read or changed by this module.
 *
 * Public archive pages are opened as first-party research links. This module
 * deliberately does not scrape third-party HTML pages or bypass CORS/terms.
 * Add only authorised JSON/API adapters through the `adapters` option.
 */

const CURRENT_YEAR = new Date().getFullYear();

const SOURCES = [
  {
    id: 'kabukidb-title',
    name: 'Kabuki Performance Database — title search',
    category: 'Primary post-war production record',
    scope: 'Japan Actors’ Association · Japan-wide records from 1945 onward',
    url: 'https://kabukidb.net/play',
    searchScope: 'kabukidb.net',
    instructions: 'Search the play or scene title. Try the full title first, then a common title or scene name if necessary.',
    mode: 'title'
  },
  {
    id: 'kabukidb-month',
    name: 'Kabuki Performance Database — theatre and month',
    category: 'Primary post-war production record',
    scope: 'Venue + production year/month; useful for checking the exact engagement',
    url: 'https://kabukidb.net/theater',
    searchScope: 'kabukidb.net',
    instructions: 'Choose the theatre and the production year/month on the archive page, then check whether the entered title appears in that month’s programme.',
    mode: 'date'
  },
  {
    id: 'ntj',
    name: 'Japan Arts Council — Cultural Digital Library',
    category: 'National theatre corroboration',
    scope: 'Kabuki productions organised by the National Theatre and National Bunraku Theatre',
    url: 'https://www2.ntj.jac.go.jp/dglib/plays/search?class=kabuki&division=plays&type=prog',
    searchScope: 'www2.ntj.jac.go.jp/dglib',
    instructions: 'Use the title/production browsing controls. This is a partial collection, not a complete record of all Japanese theatres.',
    mode: 'title'
  },
  {
    id: 'jdta',
    name: 'Waseda — Japan Digital Theatre Archives (JDTA)',
    category: 'Stage-video catalogue',
    scope: 'Catalogue of Japanese stage-performance video records, including traditional performing arts; check for a Kabuki item matching the production.',
    url: 'https://enpaku-jdta.jp/en',
    searchScope: 'enpaku-jdta.jp',
    instructions: 'Search the play title, actor or troupe. Use a matching record as video-catalogue evidence; a recording date or video-release date is not automatically the original production month.',
    mode: 'media'
  },
  {
    id: 'arc-onishi',
    name: 'ARC — Onishi Kabuki Record Collection',
    category: 'Early post-war audio catalogue',
    scope: 'Digitised Kabuki SP-record collection covering 1907–1955; relevant to the early post-war overlap only.',
    url: 'https://www.dh-jac.net/db2/video/search_onishi.php',
    searchScope: 'dh-jac.net/db2/video',
    instructions: 'Search for a play or actor where relevant. This is a recording catalogue, not a complete list of stage productions; use only as corroborating evidence for early post-war material.',
    mode: 'media'
  },
  {
    id: 'ndl-rekion',
    name: 'National Diet Library — Historical Recordings Collection (Rekion)',
    category: 'Historical audio catalogue',
    scope: 'Digitised Japanese 78-rpm recordings from the first half of the 20th century; only the 1945–1950 overlap is relevant to this post-war workflow.',
    url: 'https://rekion.dl.ndl.go.jp/?__lang=en',
    searchScope: 'rekion.dl.ndl.go.jp',
    instructions: 'Search titles and actor names for relevant audio records. Many items are older than the post-war period; do not treat record issue dates as stage-production dates.',
    mode: 'media'
  },
  {
    id: 'arc-av',
    name: 'ARC — Audio/Video Portal',
    category: 'Recording / media cross-reference',
    scope: 'Catalogued audio and video materials from ARC and participating institutions',
    url: 'https://www.dh-jac.net/db2/video/search_portal.php?lang=en',
    searchScope: 'dh-jac.net/db2/video',
    instructions: 'Useful for locating a recording or media catalogue entry. A recording date or upload date is not automatically the original stage-production date.',
    mode: 'media'
  },
  {
    id: 'actors',
    name: 'Japan Actors’ Association — research and actor database',
    category: 'Cast identity cross-reference',
    scope: 'Post-war Kabuki actor profiles and related research resources',
    url: 'https://www.actors.or.jp/chosa/index.html',
    searchScope: 'actors.or.jp/chosa',
    instructions: 'Use this to check actor biographies and stage names after you have a possible cast list; it is not a substitute for a production record.',
    mode: 'cast'
  }
];

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]));

const cleanText = (value, max = 1200) => String(value ?? '').trim().slice(0, max);

function normaliseCandidate(candidate, input, adapterName = 'External source') {
  const year = Number(candidate.productionYear ?? candidate.year ?? input.year);
  const month = Number(candidate.productionMonth ?? candidate.month ?? input.month);
  const castInput = candidate.cast ?? candidate.performers ?? [];
  const cast = Array.isArray(castInput)
    ? castInput.map((item) => typeof item === 'string'
      ? { actor: cleanText(item, 180), role: '' }
      : { actor: cleanText(item.actor ?? item.name, 180), role: cleanText(item.role ?? item.character, 180) })
      .filter((item) => item.actor || item.role)
    : [];

  return {
    sourceId: cleanText(candidate.sourceId ?? adapterName, 100),
    sourceName: cleanText(candidate.sourceName ?? adapterName, 160),
    sourceUrl: cleanText(candidate.sourceUrl ?? candidate.url, 1000),
    searchTitle: input.title,
    productionTitle: cleanText(candidate.productionTitle ?? candidate.title ?? input.title, 240),
    sceneTitle: cleanText(candidate.sceneTitle ?? candidate.scene ?? '', 240),
    productionYear: Number.isInteger(year) && year >= 1945 ? year : input.year,
    productionMonth: Number.isInteger(month) && month >= 1 && month <= 12 ? month : input.month,
    theatre: cleanText(candidate.theatre ?? candidate.venue ?? '', 240),
    productionCompany: cleanText(candidate.productionCompany ?? candidate.company ?? candidate.troupe ?? '', 240),
    cast,
    notes: cleanText(candidate.notes ?? candidate.description ?? '', 3000),
    evidence: cleanText(candidate.evidence ?? '', 1200),
    confidence: scoreCandidate(input, candidate),
    verified: candidate.verified === true,
    requiresConfirmation: candidate.verified !== true,
    raw: candidate.raw ?? null
  };
}

export function scoreCandidate(input, candidate = {}) {
  const target = cleanText(input.title).toLocaleLowerCase();
  const found = cleanText(candidate.productionTitle ?? candidate.title ?? '').toLocaleLowerCase();
  const scene = cleanText(candidate.sceneTitle ?? candidate.scene ?? '').toLocaleLowerCase();
  const titleScore = ((found && found === target) || (scene && scene === target))
    ? 60
    : ((found && (found.includes(target) || target.includes(found))) || (scene && (scene.includes(target) || target.includes(scene))) ) && target.length > 1
      ? 35
      : 0;
  const year = Number(candidate.productionYear ?? candidate.year);
  const month = Number(candidate.productionMonth ?? candidate.month);
  const dateScore = (year === input.year ? 25 : 0) + (month === input.month ? 15 : 0);
  return Math.min(100, titleScore + dateScore);
}

function sourceSearchText(input) {
  return `${input.title} ${input.year}年${String(input.month).padStart(2, '0')}月 歌舞伎 公演`;
}

function productionDateSearchTerms(input) {
  const month = input.month;
  const padded = String(month).padStart(2, '0');
  const terms = [`${input.year}年${month}月`, `${input.year}年${padded}月`];

  // Japanese records may use era years rather than Gregorian years.
  if (input.year >= 1945 && input.year <= 1988) {
    terms.push(`昭和${input.year - 1925}年${month}月`);
  } else if (input.year === 1989) {
    // January 1989 was Showa 64; Heisei began during January.
    terms.push(`昭和64年${month}月`, `平成元年${month}月`, `平成1年${month}月`);
  } else if (input.year >= 1990 && input.year <= 2018) {
    terms.push(`平成${input.year - 1988}年${month}月`);
  } else if (input.year === 2019) {
    terms.push(`平成31年${month}月`, `令和元年${month}月`, `令和1年${month}月`);
  } else if (input.year >= 2020) {
    terms.push(`令和${input.year - 2018}年${month}月`);
  }
  return [...new Set(terms)];
}

/**
 * Build a pre-filled web-results page restricted to the archive's own domain.
 * These are search-engine index results, not a native archive API/query.
 */
export function buildArchiveResultsUrl(source, input) {
  const scope = source.searchScope || new URL(source.url).hostname;
  const title = cleanText(input.title, 180).replace(/[\"“”]/g, ' ').trim();
  const dateTerms = productionDateSearchTerms(input);
  const dateQuery = dateTerms.map((term) => `\"${term}\"`).join(' OR ');
  const query = `site:${scope} \"${title}\" (${dateQuery}) ${input.year} ${input.month} 歌舞伎 Kabuki`;
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

function sourceCard(source, input) {
  const copied = sourceSearchText(input);
  const resultsUrl = buildArchiveResultsUrl(source, input);
  const modeLabel = source.mode === 'date' ? 'Date-focused' : source.mode === 'media' ? 'Media catalogue' : source.mode === 'cast' ? 'Cast reference' : 'Title-focused';
  return `
    <article class="kpl-source-card">
      <div class="kpl-source-topline"><span class="kpl-source-category">${esc(source.category)}</span><span class="kpl-source-mode">${modeLabel}</span></div>
      <h3>${esc(source.name)}</h3>
      <p class="kpl-source-scope">${esc(source.scope)}</p>
      <p>${esc(source.instructions)}</p>
      <div class="kpl-card-actions">
        <a class="kpl-button kpl-button-primary" href="${esc(resultsUrl)}" target="_blank" rel="noopener noreferrer">Search this archive (pre-filled) ↗</a>
        <a class="kpl-button kpl-button-secondary" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">Open archive website</a>
        <button class="kpl-button kpl-button-secondary" type="button" data-copy="${esc(copied)}">Copy search details</button>
      </div>
      <p class="kpl-source-footnote">The first button opens pre-filled web-index results restricted to this archive’s website, so you do not need to retype the title or production date. These are not live/native archive results and may omit records that search engines have not indexed. Use “Open archive website” for its own search controls.</p>
    </article>`;
}

function matchCard(match, index) {
  const cast = match.cast.length
    ? `<ul class="kpl-cast-list">${match.cast.map((person) => `<li>${esc(person.actor)}${person.role ? ` — ${esc(person.role)}` : ''}</li>`).join('')}</ul>`
    : '<p class="kpl-muted">No cast details entered.</p>';
  return `
    <article class="kpl-match-card">
      <div class="kpl-match-head"><span class="kpl-confidence">Match score: ${match.confidence}%</span><span class="kpl-unconfirmed">Needs your confirmation</span></div>
      <h3>${esc(match.productionTitle)}</h3>
      <p class="kpl-match-meta">${esc(match.productionYear)}-${String(match.productionMonth).padStart(2, '0')}${match.theatre ? ` · ${esc(match.theatre)}` : ''}</p>
      ${match.sceneTitle ? `<p><strong>Scene:</strong> ${esc(match.sceneTitle)}</p>` : ''}
      ${match.sourceName ? `<p><strong>Source:</strong> ${esc(match.sourceName)}</p>` : ''}
      ${match.productionCompany ? `<p><strong>Production company:</strong> ${esc(match.productionCompany)}</p>` : ''}
      ${cast}
      ${match.notes ? `<p>${esc(match.notes)}</p>` : ''}
      ${match.sourceUrl ? `<p><a href="${esc(match.sourceUrl)}" target="_blank" rel="noopener noreferrer">Open source record ↗</a></p>` : ''}
      <button class="kpl-button kpl-button-primary" type="button" data-use-match="${index}">Use these details</button>
    </article>`;
}

export class KabukiPostwarLookup {
  constructor(root, options = {}) {
    this.root = typeof root === 'string' ? document.querySelector(root) : root;
    if (!this.root) throw new Error('KabukiPostwarLookup: mount element was not found.');
    this.options = options;
    this.matches = [];
    this.lastInput = null;
    this.adapters = Array.isArray(options.adapters) ? options.adapters : [];
    this.render();
  }

  render() {
    this.root.innerHTML = `
      <section class="kpl-shell" aria-labelledby="kpl-title">
        <div class="kpl-heading">
          <div class="kpl-kicker">POST-WAR ARCHIVE · 1945–PRESENT</div>
          <h2 id="kpl-title">Find a Kabuki production</h2>
          <p>Enter the title and original production year/month. Each source button opens pre-filled web results restricted to that archive’s website, so you do not need to retype the search. These are search-engine index results, not automatic imports or native archive API results. Verify a record before adding it to your entry.</p>
        </div>
        <div class="kpl-search-form" role="group" aria-label="Search post-war Kabuki archives">
          <label class="kpl-field kpl-field-title"><span>Play / production title</span><input name="title" type="text" autocomplete="off" required maxlength="180" placeholder="e.g. Kanadehon Chūshingura / 仮名手本忠臣蔵"></label>
          <label class="kpl-field"><span>Production year</span><input name="year" type="number" inputmode="numeric" min="1945" max="${CURRENT_YEAR}" required placeholder="e.g. 1985"></label>
          <label class="kpl-field"><span>Production month</span><select name="month" required><option value="">Month</option>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${String(i + 1).padStart(2, '0')} — ${new Date(2000, i, 1).toLocaleString('en', { month: 'long' })}</option>`).join('')}</select></label>
          <button class="kpl-button kpl-button-search" type="button" data-search-archives>Search archives</button>
        </div>
        <p class="kpl-date-note"><strong>Important:</strong> These fields describe the original stage production, not the date you watched a DVD or online video.</p>
        <div class="kpl-status" role="status" aria-live="polite"></div>
        <section class="kpl-api-results" aria-live="polite" hidden>
          <h3>Connected data feeds</h3>
          <div class="kpl-match-grid"></div>
        </section>
        <section class="kpl-source-section" hidden>
          <div class="kpl-section-heading"><div><span class="kpl-kicker">OFFICIAL SOURCE SEARCH</span><h3>Check the archive records</h3></div><div class="kpl-card-actions"><span class="kpl-count">${SOURCES.length} sources</span><button class="kpl-button kpl-button-secondary" type="button" data-add-manual>Enter a source record manually</button></div></div>
          <div class="kpl-source-grid">${SOURCES.map((source) => sourceCard(source, { title: 'TITLE', year: 1945, month: 1 })).join('')}</div>
        </section>
        <section class="kpl-manual-section" hidden>
          <div class="kpl-section-heading"><div><span class="kpl-kicker">MANUAL SOURCE CAPTURE</span><h3>Add a candidate you found</h3></div></div>
          <div class="kpl-candidate-form" role="group" aria-label="Enter archive candidate details">
            <label class="kpl-field"><span>Exact title shown by the archive</span><input name="productionTitle" required maxlength="240"></label>
            <label class="kpl-field"><span>Scene / alternate title</span><input name="sceneTitle" maxlength="240"></label>
            <label class="kpl-field"><span>Theatre / venue</span><input name="theatre" maxlength="240"></label>
            <label class="kpl-field"><span>Production company / troupe</span><input name="productionCompany" maxlength="240"></label>
            <label class="kpl-field"><span>Cast and roles (one per line: actor — role)</span><textarea name="cast" rows="3" placeholder="Nakamura ... — Yuranosuke"></textarea></label>
            <label class="kpl-field"><span>Source name</span><input name="sourceName" maxlength="160" placeholder="e.g. Kabuki Performance Database"></label>
            <label class="kpl-field"><span>Source record URL</span><input name="sourceUrl" type="url" maxlength="1000" placeholder="https://..."></label>
            <label class="kpl-field"><span>Source notes</span><textarea name="notes" rows="3" placeholder="What did the source actually say? Note any uncertainty."></textarea></label>
            <div class="kpl-form-actions"><button class="kpl-button kpl-button-primary" type="button" data-submit-candidate>Add candidate for confirmation</button><button class="kpl-button kpl-button-secondary" type="button" data-cancel-manual>Cancel</button></div>
          </div>
        </section>
        <section class="kpl-manual-list-section" hidden>
          <div class="kpl-section-heading"><div><span class="kpl-kicker">CANDIDATES</span><h3>Review before using</h3></div><button class="kpl-button kpl-button-secondary" type="button" data-add-manual>Add another candidate</button></div>
          <div class="kpl-manual-list"></div>
        </section>
        <p class="kpl-disclaimer">Archive results are references, not automatic proof of identity. Kabuki titles, scene names and spellings may differ between productions. Confirm the theatre, month, cast and source record yourself. The source pages remain the authoritative records.</p>
      </section>`;

    this.form = this.root.querySelector('.kpl-search-form');
    this.status = this.root.querySelector('.kpl-status');
    this.sourceSection = this.root.querySelector('.kpl-source-section');
    this.apiResults = this.root.querySelector('.kpl-api-results');
    this.manualSection = this.root.querySelector('.kpl-manual-section');
    this.manualListSection = this.root.querySelector('.kpl-manual-list-section');
    this.sourceGrid = this.root.querySelector('.kpl-source-grid');
    this.matchGrid = this.root.querySelector('.kpl-match-grid');
    this.manualList = this.root.querySelector('.kpl-manual-list');

    this.root.addEventListener('click', (event) => this.handleClick(event));
    this.root.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.target.tagName === 'TEXTAREA') return;
      if (event.target.closest('.kpl-search-form')) {
        event.preventDefault();
        this.search();
      } else if (event.target.closest('.kpl-candidate-form')) {
        event.preventDefault();
        this.addManualCandidate(this.root.querySelector('.kpl-candidate-form'));
      }
    });
  }

  readInput() {
    const value = (name) => this.form.querySelector(`[name="${name}"]`)?.value ?? '';
    const title = cleanText(value('title'), 180);
    const year = Number(value('year'));
    const month = Number(value('month'));
    if (!title) throw new Error('Enter the play or production title.');
    if (!Number.isInteger(year) || year < 1945 || year > CURRENT_YEAR) {
      throw new Error(`Enter a production year from 1945 to ${CURRENT_YEAR}.`);
    }
    if (!Number.isInteger(month) || month < 1 || month > 12) throw new Error('Choose the original production month.');
    return { title, year, month };
  }

  async search() {
    let input;
    try { input = this.readInput(); }
    catch (error) { this.status.textContent = error.message; this.status.className = 'kpl-status kpl-error'; return; }

    this.lastInput = input;
    this.matches = [];
    this.manualList.innerHTML = '';
    this.manualListSection.hidden = true;
    this.manualSection.hidden = false;
    this.sourceSection.hidden = false;
    this.status.textContent = `Prepared pre-filled results for “${input.title}” · ${input.year}-${String(input.month).padStart(2, '0')}. Each source button opens a search limited to that archive’s website; authorised feeds are checked separately.`;
    this.status.className = 'kpl-status';
    this.sourceGrid.innerHTML = SOURCES.map((source) => sourceCard(source, input)).join('');
    this.apiResults.hidden = this.adapters.length === 0;
    this.matchGrid.innerHTML = '';

    if (!this.adapters.length) {
      this.status.textContent += ' No authorised automatic data feed is connected. Use the pre-filled archive-site results below, verify a record, enter its details in “Enter a source record manually”, and use the candidate to fill this entry.';
      return;
    }

    this.status.textContent += ' Checking connected data feeds…';
    const tasks = this.adapters.map(async (adapter, index) => {
      const name = adapter.name || `Connected source ${index + 1}`;
      try {
        const raw = typeof adapter === 'function'
          ? await adapter(input)
          : await adapter.lookup(input);
        const rows = Array.isArray(raw) ? raw : Array.isArray(raw?.matches) ? raw.matches : raw ? [raw] : [];
        return rows.map((row) => normaliseCandidate(row, input, name));
      } catch (error) {
        return [{
          sourceId: `error-${index}`, sourceName: name, productionTitle: 'Feed unavailable',
          productionYear: input.year, productionMonth: input.month, theatre: '', cast: [],
          notes: cleanText(error?.message || 'The connected feed returned an error.', 500), confidence: 0,
          requiresConfirmation: true, isError: true
        }];
      }
    });

    const groups = await Promise.all(tasks);
    this.matches = groups.flat().sort((a, b) => b.confidence - a.confidence);
    this.renderMatches();
    const successCount = this.matches.filter((m) => !m.isError).length;
    this.status.textContent = `${successCount} candidate record(s) returned by connected feed(s). Review every result before confirming it.`;
    if (successCount === 0) this.status.textContent += ' No connected feed returned a match; use the official archive search links below.';
  }

  renderMatches() {
    if (!this.matches.length) {
      this.apiResults.hidden = true;
      return;
    }
    this.apiResults.hidden = false;
    this.matchGrid.innerHTML = this.matches.map((match, index) => matchCard(match, index)).join('');
  }

  addManualCandidate(form) {
    if (!this.lastInput) return;
    const value = (name) => form.querySelector(`[name="${name}"]`)?.value ?? '';
    const productionTitle = cleanText(value('productionTitle'), 240);
    if (!productionTitle) {
      this.status.textContent = 'Enter the exact title shown in the archive before adding a candidate.';
      this.status.className = 'kpl-status kpl-error';
      form.querySelector('[name="productionTitle"]')?.focus();
      return;
    }
    const rawCast = cleanText(value('cast'), 4000);
    const cast = rawCast.split(/\r?\n/).map((line) => {
      const parts = line.split(/\s+[—–-]\s+/);
      return { actor: cleanText(parts[0], 180), role: cleanText(parts.slice(1).join(' — '), 180) };
    }).filter((item) => item.actor);
    const notes = cleanText(value('notes'), 3000);
    const manual = normaliseCandidate({
      sourceId: 'manual', sourceName: cleanText(value('sourceName'), 160) || 'Manual archive notes',
      sourceUrl: value('sourceUrl'), productionTitle,
      sceneTitle: value('sceneTitle'), theatre: value('theatre'), productionCompany: value('productionCompany'), cast, notes
    }, this.lastInput, 'Manual archive notes');
    manual.sourceId = 'manual';
    manual.sourceName = manual.sourceName || 'Manual archive notes';
    manual.verified = false;
    manual.requiresConfirmation = true;
    this.matches.push(manual);
    this.renderManualList();
    form.querySelectorAll('input, textarea').forEach((input) => { input.value = ''; });
    this.manualSection.hidden = true;
  }

  renderManualList() {
    this.manualListSection.hidden = this.matches.length === 0;
    const manualMatches = this.matches.filter((match) => match.sourceId === 'manual');
    this.manualList.innerHTML = manualMatches.map((match) => matchCard(match, this.matches.indexOf(match))).join('');
  }

  handleClick(event) {
    const searchButton = event.target.closest('[data-search-archives]');
    if (searchButton) {
      this.search();
      return;
    }
    const candidateButton = event.target.closest('[data-submit-candidate]');
    if (candidateButton) {
      this.addManualCandidate(this.root.querySelector('.kpl-candidate-form'));
      return;
    }
    const copyButton = event.target.closest('[data-copy]');
    if (copyButton) {
      this.copyText(copyButton.dataset.copy, copyButton);
      return;
    }
    const useButton = event.target.closest('[data-use-match]');
    if (useButton) {
      const match = this.matches[Number(useButton.dataset.useMatch)];
      if (match) this.confirmMatch(match);
      return;
    }
    if (event.target.closest('[data-add-manual]')) {
      this.manualSection.hidden = false;
      this.manualSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }
    if (event.target.closest('[data-cancel-manual]')) {
      this.manualSection.hidden = true;
    }
  }

  async copyText(text, button) {
    const original = button.textContent;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        const copied = document.execCommand('copy');
        temp.remove();
        if (!copied) throw new Error('Clipboard access is unavailable in this browser.');
      }
      button.textContent = 'Copied';
      window.setTimeout(() => { button.textContent = original; }, 1400);
    } catch (error) {
      this.status.textContent = 'Could not copy automatically. Select and copy the title/year/month shown in the search form.';
      this.status.className = 'kpl-status kpl-error';
    }
  }

  confirmMatch(match) {
    const detail = {
      ...match,
      confirmedByUser: true,
      confirmedAt: new Date().toISOString(),
      originalProductionDate: `${match.productionYear}-${String(match.productionMonth).padStart(2, '0')}`,
      watchDate: null
    };
    try {
      this.root.dispatchEvent(new CustomEvent('kabuki:production-selected', { bubbles: true, detail }));
      if (typeof this.options.onConfirm === 'function') this.options.onConfirm(detail);
      this.status.textContent = 'Details copied into the entry form. Review the fields below, then select “Save to my archive” to store the record. The lookup does not save automatically.';
      this.status.className = 'kpl-status kpl-success';
      const saveButton = document.getElementById('saveBtn');
      if (saveButton) {
        saveButton.scrollIntoView({ behavior: 'smooth', block: 'center' });
        saveButton.focus({ preventScroll: true });
      }
    } catch (error) {
      console.error('Could not transfer the selected Kabuki production into the entry form:', error);
      this.status.textContent = `The candidate was selected, but the entry form could not be filled: ${error.message || 'unknown error'}. Please check the entry form and try again.`;
      this.status.className = 'kpl-status kpl-error';
    }
  }
}

export function mountKabukiPostwarLookup(root, options = {}) {
  return new KabukiPostwarLookup(root, options);
}

export const KABUKI_POSTWAR_SOURCES = SOURCES.map(({ id, name, category, scope, url }) => ({ id, name, category, scope, url }));
