/*
 * Example only: connect an endpoint only when the database owner permits
 * programmatic access and your endpoint is authorised to provide the data.
 *
 * The adapter contract is:
 *   async ({ title, year, month }) => Array<Candidate> | { matches: Array<Candidate> }
 *
 * Do not point this at a normal archive HTML page. It expects JSON from an
 * official API or a backend feed whose use has been approved.
 */
export function createAuthorisedJsonAdapter({ name, endpoint, getHeaders = () => ({}) }) {
  if (!name || !endpoint) throw new Error('Adapter name and endpoint are required.');

  return {
    name,
    async lookup({ title, year, month }) {
      const url = new URL(endpoint, window.location.href);
      url.searchParams.set('title', title);
      url.searchParams.set('year', String(year));
      url.searchParams.set('month', String(month));

      const response = await fetch(url, {
        method: 'GET',
        headers: getHeaders(),
        credentials: 'same-origin',
        redirect: 'error'
      });
      if (!response.ok) throw new Error(`${name} responded with HTTP ${response.status}.`);
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) throw new Error(`${name} did not return JSON.`);
      const payload = await response.json();
      if (!Array.isArray(payload) && !Array.isArray(payload?.matches)) {
        throw new Error(`${name} returned an unsupported data format.`);
      }
      return payload;
    }
  };
}

/*
 * Example integration in your main module:
 *
 * import { mountKabukiPostwarLookup } from './kabuki-postwar-lookup.js';
 * import { createAuthorisedJsonAdapter } from './providers/authorised-json-adapter.example.js';
 *
 * const adapters = [
 *   createAuthorisedJsonAdapter({
 *     name: 'Your approved Kabuki archive feed',
 *     endpoint: '/api/kabuki/approved-feed'
 *   })
 * ];
 *
 * mountKabukiPostwarLookup('#kabuki-postwar-lookup', {
 *   adapters,
 *   onConfirm: (record) => {
 *     // Populate your existing entry form here.
 *     // Keep watchDate independent from originalProductionDate.
 *   }
 * });
 */
