import { XMLParser } from 'fast-xml-parser';

const FEED_URL = 'https://www.animenewsnetwork.com/all/rss.xml';

// ANN's feed changes multiple times per hour, but there's no need to refetch
// on every page load — a 20 minute cache keeps the home page and /novedades
// fast without serving stale news for long.
const CACHE_TTL_MS = 20 * 60_000;

/** @type {{ value: NewsItem[], expiresAt: number } | null} */
let cache = null;
/** @type {Promise<NewsItem[]> | null} */
let inFlight = null;

const parser = new XMLParser({ ignoreAttributes: false });

/**
 * @typedef {{ id: string, title: string, summary: string, link: string, pubDate: string }} NewsItem
 */

/**
 * Strips the HTML tags ANN embeds in its <description> (e.g. <i>, &quot;)
 * so cards can render plain text summaries.
 * @param {string} html
 */
function stripHtml(html) {
	return html
		.replace(/<[^>]*>/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * @param {any} item
 * @returns {NewsItem | null}
 */
function normalizeItem(item) {
	const title = typeof item.title === 'string' ? item.title.trim() : '';
	const link = typeof item.link === 'string' ? item.link.trim() : '';
	if (!title || !link) return null;

	const guid = typeof item.guid === 'object' ? item.guid?.['#text'] : item.guid;

	return {
		id: String(guid ?? link),
		title,
		summary: typeof item.description === 'string' ? stripHtml(item.description) : '',
		link,
		pubDate: typeof item.pubDate === 'string' ? item.pubDate : ''
	};
}

/**
 * Fetches and parses the Anime News Network RSS feed, cached in memory for
 * `CACHE_TTL_MS`. Concurrent callers during a cache miss share one fetch.
 * @returns {Promise<NewsItem[]>}
 */
export async function getLatestNews() {
	if (cache && cache.expiresAt > Date.now()) return cache.value;
	if (inFlight) return inFlight;

	inFlight = (async () => {
		try {
			const response = await fetch(FEED_URL, {
				headers: { Accept: 'application/rss+xml, application/xml, text/xml' }
			});
			if (!response.ok) {
				throw new Error(`ANN respondió ${response.status}`);
			}

			const xml = await response.text();
			const parsed = parser.parse(xml);
			const rawItems = parsed?.rss?.channel?.item ?? [];
			const items = (Array.isArray(rawItems) ? rawItems : [rawItems])
				.map(normalizeItem)
				.filter((item) => item !== null);

			cache = { value: items, expiresAt: Date.now() + CACHE_TTL_MS };
			return items;
		} finally {
			inFlight = null;
		}
	})();

	return inFlight;
}
