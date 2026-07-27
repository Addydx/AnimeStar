const BASE_URL = 'https://api.jikan.moe/v4';

// Jikan's rate limit is roughly 3 requests/second; space calls out to stay under it.
const MIN_REQUEST_INTERVAL_MS = 350;

let requestQueue = Promise.resolve();
let lastRequestTime = 0;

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
 * @param {string} path
 * @returns {Promise<any>}
 */
function jikanFetch(path) {
	return scheduleRequest(async () => {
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
		return json.data;
	});
}

/**
 * Fetch the current top/popular anime.
 * @returns {Promise<any[]>}
 */
export function getPopularAnime() {
	return jikanFetch('/top/anime');
}

/**
 * Fetch anime details by ID.
 * @param {number} id
 * @returns {Promise<any>}
 */
export function getAnimeById(id) {
	return jikanFetch(`/anime/${id}`);
}

/**
 * Search for animes by title.
 * @param {string} query
 * @returns {Promise<any[]>}
 */
export function searchAnime(query) {
	return jikanFetch(`/anime?q=${encodeURIComponent(query)}&limit=10`);
}

/**
 * Fetch details for multiple animes by ID. Requests are rate-limited automatically.
 * Individual failures don't abort the batch; they're collected and returned alongside
 * the successful results so callers can surface them in the UI.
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
