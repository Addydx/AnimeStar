const BASE_URL = 'https://api.jikan.moe/v4';

// Jikan's rate limit is roughly 3 requests/second; space calls out to stay under it.
const MIN_REQUEST_INTERVAL_MS = 350;
const DEFAULT_CACHE_TTL_MS = 60_000;
const MAX_CACHE_ENTRIES = 300;

let requestQueue = Promise.resolve();
let lastRequestTime = 0;

/** @type {Map<string, { value: any, expiresAt: number }>} */
const cache = new Map();

export class JikanError extends Error {
	/**
	 * @param {string} message
	 * @param {number} [status]
	 */
	constructor(message, status) {
		super(message);
		this.name = 'JikanError';
		this.status = status;
	}
}

function getCached(key) {
	const hit = cache.get(key);
	if (!hit) return undefined;
	if (hit.expiresAt <= Date.now()) {
		cache.delete(key);
		return undefined;
	}
	return hit.value;
}

function setCached(key, value, ttlMs) {
	if (ttlMs <= 0) return;
	if (cache.size >= MAX_CACHE_ENTRIES) {
		// Evict the oldest entry (Map preserves insertion order) rather than
		// growing forever across a long-lived dev/prod process.
		const oldestKey = cache.keys().next().value;
		if (oldestKey !== undefined) cache.delete(oldestKey);
	}
	cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

/**
 * @template T
 * @param {() => Promise<T>} task
 * @returns {Promise<T>}
 */
function scheduleRequest(task) {
	const result = requestQueue.then(async () => {
		const wait = Math.max(0, lastRequestTime + MIN_REQUEST_INTERVAL_MS - Date.now());
		if (wait > 0) {
			await new Promise((resolve) => setTimeout(resolve, wait));
		}
		lastRequestTime = Date.now();
		return task();
	});
	// Keep the queue alive even if this task fails.
	requestQueue = result.then(
		() => undefined,
		() => undefined
	);
	return result;
}

/**
 * Fetch a Jikan path and return the full parsed response (data + pagination,
 * when present). Identical paths are served from an in-memory cache within
 * `ttlMs`, so repeated searches/filters don't re-queue a Jikan request.
 * @param {string} path
 * @param {{ ttlMs?: number }} [options]
 * @returns {Promise<any>}
 */
function jikanFetchRaw(path, { ttlMs = DEFAULT_CACHE_TTL_MS } = {}) {
	const cached = getCached(path);
	if (cached !== undefined) return Promise.resolve(cached);

	return scheduleRequest(async () => {
		// Another queued call for the same path may have populated the cache
		// while this one was waiting its turn.
		const cachedAgain = getCached(path);
		if (cachedAgain !== undefined) return cachedAgain;

		let response;
		try {
			response = await fetch(`${BASE_URL}${path}`);
		} catch (err) {
			throw new JikanError(
				`Network error while calling Jikan API: ${err instanceof Error ? err.message : err}`
			);
		}
		if (!response.ok) {
			throw new JikanError(
				`Jikan request failed with status ${response.status} for ${path}`,
				response.status
			);
		}
		const json = await response.json();
		setCached(path, json, ttlMs);
		return json;
	});
}

/**
 * @param {string} path
 * @param {{ ttlMs?: number }} [options]
 * @returns {Promise<any>}
 */
async function jikanFetch(path, options) {
	const json = await jikanFetchRaw(path, options);
	return json.data;
}

/**
 * Fetch the current top/popular anime, ranked by popularity.
 * @returns {Promise<any[]>}
 */
export function getPopularAnime() {
	return jikanFetch('/top/anime?filter=bypopularity', { ttlMs: 30 * 60_000 });
}

/**
 * Fetch anime currently airing this season, for the "Del momento" home section.
 * @returns {Promise<any[]>}
 */
export function getSeasonNow() {
	return jikanFetch('/seasons/now', { ttlMs: 30 * 60_000 });
}

/**
 * Fetch anime details by ID. Cached longer than searches since a single
 * anime's data changes rarely, and this is re-fetched on every mis-animes
 * list load.
 * @param {number} id
 * @returns {Promise<any>}
 */
export function getAnimeById(id) {
	return jikanFetch(`/anime/${id}`, { ttlMs: 10 * 60_000 });
}

/**
 * Fetch the full anime record (adds relations, theme songs, trailer, external
 * links) for the anime detail page.
 * @param {number} id
 * @returns {Promise<any>}
 */
export function getAnimeFullById(id) {
	return jikanFetch(`/anime/${id}/full`, { ttlMs: 10 * 60_000 });
}

/**
 * The full genre list, used to populate the genre filter. Genres change
 * essentially never, so this is cached for a full day.
 * @returns {Promise<{ mal_id: number, name: string, count: number }[]>}
 */
export function getAnimeGenres() {
	return jikanFetch('/genres/anime', { ttlMs: 24 * 60 * 60_000 });
}

/**
 * @typedef {Object} AnimeSearchParams
 * @property {string} [query]
 * @property {number[]} [genres] - genre mal_ids, combined with OR by Jikan
 * @property {string} [type] - tv | movie | ova | special | ona | music
 * @property {string} [status] - airing | complete | upcoming
 * @property {string} [orderBy] - e.g. popularity | score | start_date | title
 * @property {'asc' | 'desc'} [sort]
 * @property {number} [minScore]
 * @property {number} [year]
 * @property {number} [page] - 1-based
 * @property {number} [limit] - page size
 * @property {boolean} [sfw] - exclude adult content
 */

/**
 * Search anime with Jikan's native filters and pagination.
 * @param {AnimeSearchParams} [params]
 * @returns {Promise<{ animes: any[], pagination: any }>}
 */
export async function searchAnime(params = {}) {
	const qs = new URLSearchParams();
	if (params.query) qs.set('q', params.query);
	if (params.genres?.length) qs.set('genres', params.genres.join(','));
	if (params.type) qs.set('type', params.type);
	if (params.status) qs.set('status', params.status);
	if (params.orderBy) qs.set('order_by', params.orderBy);
	if (params.sort) qs.set('sort', params.sort);
	if (params.sfw) qs.set('sfw', 'true');
	if (params.minScore) qs.set('min_score', String(params.minScore));
	if (params.year) {
		qs.set('start_date', `${params.year}-01-01`);
		qs.set('end_date', `${params.year}-12-31`);
	}
	qs.set('page', String(params.page ?? 1));
	qs.set('limit', String(params.limit ?? 12));

	const json = await jikanFetchRaw(`/anime?${qs.toString()}`);
	return { animes: json.data, pagination: json.pagination };
}

/**
 * Fetch details for multiple animes by ID. Requests are rate-limited and
 * cached automatically. Individual failures don't abort the batch; they're
 * collected and returned alongside the successful results so callers can
 * surface them in the UI.
 * @param {number[]} ids
 * @returns {Promise<{ animes: any[], errors: { id: number, error: JikanError }[] }>}
 */
export async function getAnimesByIds(ids) {
	const animes = [];
	const errors = [];
	for (const id of ids) {
		try {
			animes.push(await getAnimeById(id));
		} catch (error) {
			errors.push({ id, error: /** @type {JikanError} */ (error) });
		}
	}
	return { animes, errors };
}
