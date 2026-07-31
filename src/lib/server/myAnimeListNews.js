import { XMLParser } from 'fast-xml-parser';

const FEED_URL = 'https://myanimelist.net/rss/news.xml';

// MAL's news feed only turns over a handful of times per day, but there's no
// need to refetch on every page load — a 20 minute cache keeps the home page
// fast without serving stale news for long.
const CACHE_TTL_MS = 20 * 60_000;

/** @type {{ value: NewsItem[], expiresAt: number } | null} */
let cache = null;
/** @type {Promise<NewsItem[]> | null} */
let inFlight = null;

// htmlEntities:true is required to decode numeric entities like &#039; —
// fast-xml-parser's default entity handling only covers &amp;/&lt;/&gt;/&quot;.
const parser = new XMLParser({ ignoreAttributes: false, htmlEntities: true });

/**
 * @typedef {{ id: string, title: string, summary: string, link: string, pubDate: string, category: string | null, image: string | null }} NewsItem
 */

/**
 * MAL's <description> is HTML-entity-encoded twice (e.g. "&amp;#039;s"
 * instead of "&#039;s"), so after the parser's one decode pass, artifacts
 * like a literal "&#039;" are still left in the text. This mops up what's
 * left over.
 * @param {string} text
 */
function decodeResidualEntities(text) {
	return text
		.replace(/&#0?39;|&apos;/g, "'")
		.replace(/&quot;/g, '"')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&amp;/g, '&');
}

/**
 * @param {string} html
 */
function cleanText(html) {
	return decodeResidualEntities(html)
		.replace(/<[^>]*>/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * MAL's feed always ships <media:thumbnail>, but this also covers
 * <media:content> and <enclosure> defensively in case that ever changes.
 * @param {any} item
 * @returns {string | null}
 */
function extractImage(item) {
	const thumbnail = Array.isArray(item['media:thumbnail'])
		? item['media:thumbnail'][0]
		: item['media:thumbnail'];
	if (typeof thumbnail === 'string' && thumbnail) return thumbnail;
	if (thumbnail?.['@_url']) return thumbnail['@_url'];

	const media = item['media:content'];
	const mediaItem = Array.isArray(media) ? media[0] : media;
	if (mediaItem?.['@_url']) return mediaItem['@_url'];

	const enclosure = Array.isArray(item.enclosure) ? item.enclosure[0] : item.enclosure;
	const enclosureType = enclosure?.['@_type'] ?? '';
	if (enclosure?.['@_url'] && (enclosureType === '' || enclosureType.startsWith('image/'))) {
		return enclosure['@_url'];
	}

	return null;
}

/**
 * @param {any} item
 * @returns {NewsItem | null}
 */
function normalizeItem(item) {
	const title = typeof item.title === 'string' ? cleanText(item.title) : '';
	const link = typeof item.link === 'string' ? item.link.trim() : '';
	if (!title || !link) return null;

	const guid = typeof item.guid === 'object' ? item.guid?.['#text'] : item.guid;
	const rawCategory = Array.isArray(item.category) ? item.category[0] : item.category;
	const category = typeof rawCategory === 'object' ? rawCategory?.['#text'] : rawCategory;

	return {
		id: String(guid ?? link),
		title,
		summary: typeof item.description === 'string' ? cleanText(item.description) : '',
		link,
		pubDate: typeof item.pubDate === 'string' ? item.pubDate : '',
		category: category ? String(category) : null,
		image: extractImage(item)
	};
}

/**
 * Fetches and parses MyAnimeList's official news RSS feed, cached in memory
 * for `CACHE_TTL_MS`. Concurrent callers during a cache miss share one fetch.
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
				throw new Error(`MyAnimeList respondió ${response.status}`);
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
