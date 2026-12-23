const ANILIST_URL = 'https://graphql.anilist.co';

// getTrending/getSeasonNow feed the home page and barely change minute to
// minute, so a short cache avoids re-querying AniList on every visit.
const SECTION_CACHE_TTL_MS = 5 * 60_000;
const DEFAULT_CACHE_TTL_MS = 60_000;
const DETAIL_CACHE_TTL_MS = 10 * 60_000;
const GENRES_CACHE_TTL_MS = 24 * 60 * 60_000;
const MAX_CACHE_ENTRIES = 300;
const MAX_RETRIES = 3;

/** @type {Map<string, { value: any, expiresAt: number }>} */
const cache = new Map();

export class AniListError extends Error {
	/**
	 * @param {string} message
	 * @param {number} [status]
	 */
	constructor(message, status) {
		super(message);
		this.name = 'AniListError';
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
		const oldestKey = cache.keys().next().value;
		if (oldestKey !== undefined) cache.delete(oldestKey);
	}
	cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

/**
 * @template T
 * @param {string} key
 * @param {number} ttlMs
 * @param {() => Promise<T>} run
 * @returns {Promise<T>}
 */
async function cached(key, ttlMs, run) {
	const hit = getCached(key);
	if (hit !== undefined) return hit;
	const value = await run();
	setCached(key, value, ttlMs);
	return value;
}

/**
 * POST a GraphQL query to AniList. Handles 429s by waiting out the
 * `Retry-After` header (falling back to 1s) and retrying, up to `retries`
 * times.
 * @param {string} query
 * @param {Record<string, any>} [variables]
 * @param {{ retries?: number }} [options]
 * @returns {Promise<any>}
 */
async function queryAniList(query, variables = {}, { retries = MAX_RETRIES } = {}) {
	let response;
	try {
		response = await fetch(ANILIST_URL, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
			body: JSON.stringify({ query, variables })
		});
	} catch (err) {
		throw new AniListError(
			`Error de red al conectar con AniList: ${err instanceof Error ? err.message : err}`
		);
	}

	if (response.status === 429) {
		if (retries <= 0) {
			throw new AniListError('Se alcanzó el límite de solicitudes de AniList', 429);
		}
		const retryAfter = Number(response.headers.get('retry-after'));
		const waitMs = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 1000;
		await new Promise((resolve) => setTimeout(resolve, waitMs));
		return queryAniList(query, variables, { retries: retries - 1 });
	}

	const json = await response.json().catch(() => null);

	if (!response.ok || json?.errors) {
		const message =
			json?.errors?.[0]?.message ?? `La solicitud a AniList falló con estado ${response.status}`;
		throw new AniListError(message, json?.errors?.[0]?.status ?? response.status);
	}

	return json.data;
}

const FORMAT_LABELS = {
	TV: 'TV',
	TV_SHORT: 'TV Corto',
	MOVIE: 'Película',
	SPECIAL: 'Especial',
	OVA: 'OVA',
	ONA: 'ONA',
	MUSIC: 'Música'
};

const STATUS_LABELS = {
	RELEASING: 'Emitiendo',
	FINISHED: 'Finalizado',
	NOT_YET_RELEASED: 'Próximamente'
};

const GENRE_LABELS = {
	Action: 'Acción',
	Adventure: 'Aventura',
	Comedy: 'Comedia',
	Drama: 'Drama',
	Ecchi: 'Ecchi',
	Fantasy: 'Fantasía',
	Hentai: 'Hentai',
	Horror: 'Terror',
	'Mahou Shoujo': 'Mahou Shoujo',
	Mecha: 'Mecha',
	Music: 'Música',
	Mystery: 'Misterio',
	Psychological: 'Psicológico',
	Romance: 'Romance',
	'Sci-Fi': 'Ciencia Ficción',
	'Slice of Life': 'Vida Cotidiana',
	Sports: 'Deportes',
	Supernatural: 'Sobrenatural',
	Thriller: 'Suspenso'
};

const GENRE_NAMES_BY_LABEL = new Map(
	Object.entries(GENRE_LABELS).flatMap(([name, label]) => [
		[name.toLocaleLowerCase('es'), name],
		[label.toLocaleLowerCase('es'), name]
	])
);

/** @param {string} genre */
function normalizeGenreForAniList(genre) {
	return GENRE_NAMES_BY_LABEL.get(genre.trim().toLocaleLowerCase('es')) ?? genre;
}

const SOURCE_LABELS = {
	MANGA: 'Manga',
	ORIGINAL: 'Original',
	LIGHT_NOVEL: 'Novela Ligera',
	VISUAL_NOVEL: 'Novela Visual',
	VIDEO_GAME: 'Videojuego',
	GAME: 'Videojuego',
	NOVEL: 'Novela',
	WEB_NOVEL: 'Novela Web',
	WEB_MANGA: 'Manga Web',
	FOUR_KOMA_MANGA: 'Manga de 4 Viñetas',
	DOUJINSHI: 'Doujinshi',
	ANIME: 'Anime',
	OTHER: 'Otro',
	PICTURE_BOOK: 'Libro Ilustrado',
	CARD_GAME: 'Juego de Cartas',
	COMIC: 'Cómic',
	MULTIMEDIA_PROJECT: 'Proyecto Multimedia',
	RHYTHM_GAME: 'Juego Musical',
	TABLETOP_GAME: 'Juego de Mesa',
	LIVE_ACTION: 'Acción Real'
};

const TYPE_TO_FORMAT = {
	tv: 'TV',
	movie: 'MOVIE',
	ova: 'OVA',
	special: 'SPECIAL',
	ona: 'ONA',
	music: 'MUSIC'
};

const STATUS_TO_ANILIST = {
	airing: 'RELEASING',
	complete: 'FINISHED',
	upcoming: 'NOT_YET_RELEASED'
};

const ORDER_TO_SORT_FIELD = {
	popularity: 'POPULARITY',
	score: 'SCORE',
	start_date: 'START_DATE',
	title: 'TITLE_ROMAJI'
};

function formatSource(source) {
	if (!source) return null;
	return (
		SOURCE_LABELS[source] ??
		source
			.replace(/_/g, ' ')
			.toLowerCase()
			.replace(/\b\w/g, (c) => c.toUpperCase())
	);
}

function stripHtml(html) {
	if (!html) return null;
	return html
		.replace(/<br\s*\/?>/gi, '\n')
		.replace(/<[^>]+>/g, '')
		.replace(/\s*\n\s*\n\s*/g, '\n\n')
		.trim();
}

function mapTrailer(trailer) {
	if (!trailer?.id) return null;
	if (trailer.site === 'youtube') {
		return { embed_url: `https://www.youtube-nocookie.com/embed/${trailer.id}` };
	}
	return null;
}

/**
 * Normalize an AniList `Media` object into the shape the UI (AnimeCard,
 * Search, the anime detail page, mis-animes) already expects from the old
 * Jikan-backed service — `mal_id`, `images.jpg.*`, `score` on a 0-10 scale,
 * Jikan-style status strings, etc. Keeps every existing component untouched.
 * @param {any} media
 */
function mapAniListMedia(media) {
	if (!media) return null;
	const image = media.coverImage ?? {};

	return {
		// Prefer the real MyAnimeList ID: the DB (`userAnimeList.animeId`) and
		// the /anime/[id] route were built around MAL IDs, so this keeps
		// existing saved lists and links working. Falls back to AniList's own
		// id for the rare anime with no MAL cross-reference.
		mal_id: media.idMal ?? media.id,
		url: media.siteUrl,
		title: media.title?.english ?? media.title?.romaji ?? media.title?.native ?? 'Sin título',
		title_japanese: media.title?.native ?? null,
		images: {
			jpg: {
				image_url: image.large ?? image.medium ?? '',
				large_image_url: image.extraLarge ?? image.large ?? image.medium ?? ''
			}
		},
		color: image.color ?? null,
		type: FORMAT_LABELS[media.format] ?? media.format ?? null,
		episodes: media.episodes ?? null,
		score: typeof media.averageScore === 'number' ? Math.round(media.averageScore) / 10 : null,
		status: STATUS_LABELS[media.status] ?? null,
		year: media.seasonYear ?? media.startDate?.year ?? null,
		synopsis: stripHtml(media.description) ?? null,
		source: formatSource(media.source),
		duration: typeof media.duration === 'number' ? `${media.duration} min/ep` : null,
		genres: (media.genres ?? []).map((name) => ({
			mal_id: name,
			name: GENRE_LABELS[name] ?? name
		})),
		themes: (media.tags ?? [])
			.filter((tag) => !tag.isMediaSpoiler)
			.slice(0, 5)
			.map((tag) => ({ mal_id: tag.name, name: tag.name })),
		studios: (media.studios?.nodes ?? []).map((s) => ({ name: s.name })),
		trailer: mapTrailer(media.trailer),
		characters: (media.characters?.edges ?? []).map((edge) => ({
			name: edge.node?.name?.full ?? 'Desconocido',
			role: edge.role,
			image: edge.node?.image?.medium ?? null
		})),
		staff: (media.staff?.edges ?? []).map((edge) => ({
			name: edge.node?.name?.full ?? 'Desconocido',
			role: edge.role
		})),
		nextAiringEpisode: media.nextAiringEpisode
			? {
					episode: media.nextAiringEpisode.episode,
					airingAt: media.nextAiringEpisode.airingAt,
					timeUntilAiring: media.nextAiringEpisode.timeUntilAiring
				}
			: null
	};
}

const MEDIA_CARD_FIELDS = `
	id
	idMal
	siteUrl
	title { romaji english native }
	coverImage { large extraLarge medium color }
	format
	episodes
	averageScore
	status
	season
	seasonYear
	startDate { year }
	genres
	description(asHtml: false)
`;

const MEDIA_FULL_FIELDS = `
	${MEDIA_CARD_FIELDS}
	description(asHtml: false)
	source
	duration
	studios(isMain: true) { nodes { name } }
	tags { name isMediaSpoiler }
	trailer { id site }
	characters(sort: [ROLE, RELEVANCE], perPage: 8) {
		edges { role node { name { full } image { medium } } }
	}
	staff(sort: [RELEVANCE], perPage: 5) {
		edges { role node { name { full } } }
	}
	nextAiringEpisode { episode airingAt timeUntilAiring }
`;

function currentSeason() {
	const now = new Date();
	const month = now.getUTCMonth(); // 0-11
	const seasons = [
		'WINTER',
		'WINTER',
		'WINTER',
		'SPRING',
		'SPRING',
		'SPRING',
		'SUMMER',
		'SUMMER',
		'SUMMER',
		'FALL',
		'FALL',
		'FALL'
	];
	return { season: seasons[month], seasonYear: now.getUTCFullYear() };
}

/**
 * Anime trending right now on AniList, for the home page's "Populares"
 * section.
 * @returns {Promise<any[]>}
 */
export function getTrending() {
	return cached('trending', SECTION_CACHE_TTL_MS, async () => {
		const query = `
			query {
				Page(perPage: 12) {
					media(sort: TRENDING_DESC, isAdult: false, type: ANIME) {
						${MEDIA_CARD_FIELDS}
					}
				}
			}
		`;
		const data = await queryAniList(query);
		return data.Page.media.map(mapAniListMedia);
	});
}

/**
 * Anime airing in the current season, for the home page's "Del momento"
 * section.
 * @returns {Promise<any[]>}
 */
export function getSeasonNow() {
	const { season, seasonYear } = currentSeason();
	return cached(`season:${season}:${seasonYear}`, SECTION_CACHE_TTL_MS, async () => {
		const query = `
			query ($season: MediaSeason, $seasonYear: Int) {
				Page(perPage: 12) {
					media(
						season: $season
						seasonYear: $seasonYear
						sort: POPULARITY_DESC
						isAdult: false
						type: ANIME
					) {
						${MEDIA_CARD_FIELDS}
					}
				}
			}
		`;
		const data = await queryAniList(query, { season, seasonYear });
		return data.Page.media.map(mapAniListMedia);
	});
}

/**
 * @typedef {Object} AnimeSearchParams
 * @property {string} [query]
 * @property {string[]} [genres] - genre names, combined with OR by AniList
 * @property {string} [type] - tv | movie | ova | special | ona | music
 * @property {string} [status] - airing | complete | upcoming
 * @property {string} [orderBy] - e.g. popularity | score | start_date | title
 * @property {'asc' | 'desc'} [sort]
 * @property {number} [minScore] - 0-10 scale, like Jikan
 * @property {number} [year]
 * @property {number} [page] - 1-based
 * @property {number} [limit] - page size
 */

/**
 * Search anime. Covers both the simple home search box (`query` + `limit`)
 * and mis-animes' advanced filters (genres/type/status/order/score/year),
 * returning the same `{ animes, pagination }` shape as the old Jikan search.
 * @param {AnimeSearchParams} [params]
 * @returns {Promise<{ animes: any[], pagination: any }>}
 */
export async function searchAnime(params = {}) {
	const { query, genres, type, status, orderBy, sort = 'desc', minScore, year } = params;
	const page = params.page ?? 1;
	const perPage = params.limit ?? 12;

	const sortField = ORDER_TO_SORT_FIELD[orderBy] ?? (query ? 'SEARCH_MATCH' : 'POPULARITY');
	const sortValue =
		sortField === 'SEARCH_MATCH' ? sortField : `${sortField}${sort === 'asc' ? '' : '_DESC'}`;

	const variables = {
		search: query || undefined,
		genre_in: genres?.length ? genres.map(normalizeGenreForAniList) : undefined,
		format: type ? TYPE_TO_FORMAT[type] : undefined,
		status: status ? STATUS_TO_ANILIST[status] : undefined,
		averageScore_greater: minScore ? Math.round(minScore * 10) - 1 : undefined,
		seasonYear: year || undefined,
		page,
		perPage,
		sort: [sortValue]
	};

	const gql = `
		query (
			$search: String
			$genre_in: [String]
			$format: MediaFormat
			$status: MediaStatus
			$averageScore_greater: Int
			$seasonYear: Int
			$page: Int
			$perPage: Int
			$sort: [MediaSort]
		) {
			Page(page: $page, perPage: $perPage) {
				pageInfo { currentPage lastPage hasNextPage }
				media(
					search: $search
					genre_in: $genre_in
					format: $format
					status: $status
					averageScore_greater: $averageScore_greater
					seasonYear: $seasonYear
					isAdult: false
					type: ANIME
					sort: $sort
				) {
					${MEDIA_CARD_FIELDS}
				}
			}
		}
	`;

	const cacheKey = `search:${JSON.stringify(variables)}`;
	const data = await cached(cacheKey, DEFAULT_CACHE_TTL_MS, () => queryAniList(gql, variables));

	return {
		animes: data.Page.media.map(mapAniListMedia),
		pagination: {
			current_page: data.Page.pageInfo.currentPage,
			last_visible_page: data.Page.pageInfo.lastPage,
			has_next_page: data.Page.pageInfo.hasNextPage
		}
	};
}

/**
 * Fetch a single anime by MAL ID (card-level fields only — used to batch-load
 * a user's own catalog list).
 * @param {number} id
 * @returns {Promise<any>}
 */
export function getAnimeById(id) {
	return cached(`anime:${id}`, DETAIL_CACHE_TTL_MS, async () => {
		const query = `
			query ($id: Int) {
				Media(idMal: $id, type: ANIME) {
					${MEDIA_CARD_FIELDS}
				}
			}
		`;
		const data = await queryAniList(query, { id });
		if (!data.Media) throw new AniListError(`No se encontró el anime con id ${id}`, 404);
		return mapAniListMedia(data.Media);
	});
}

/**
 * Load several MAL IDs in one AniList request. The returned order matches the
 * input order so tracker shelves remain stable.
 * @param {number[]} ids
 * @returns {Promise<any[]>}
 */
export function getAnimeByMalIds(ids) {
	const uniqueIds = [...new Set(ids.filter((id) => Number.isInteger(id) && id > 0))];
	if (!uniqueIds.length) return Promise.resolve([]);

	return cached(`anime-batch:${uniqueIds.join(',')}`, DETAIL_CACHE_TTL_MS, async () => {
		const query = `
			query ($ids: [Int]) {
				Page(perPage: 50) {
					media(idMal_in: $ids, type: ANIME) {
						${MEDIA_CARD_FIELDS}
					}
				}
			}
		`;
		const data = await queryAniList(query, { ids: uniqueIds });
		const byId = new Map(data.Page.media.map((media) => [media.idMal, mapAniListMedia(media)]));
		return uniqueIds.map((id) => byId.get(id)).filter(Boolean);
	});
}

/**
 * Fetch the full anime record (adds description, studios, trailer,
 * characters, staff, next airing episode) for the anime detail page.
 * @param {number} id
 * @returns {Promise<any>}
 */
export function getAnimeFullById(id) {
	return cached(`anime-full:${id}`, DETAIL_CACHE_TTL_MS, async () => {
		const query = `
			query ($id: Int) {
				Media(idMal: $id, type: ANIME) {
					${MEDIA_FULL_FIELDS}
				}
			}
		`;
		const data = await queryAniList(query, { id });
		if (!data.Media) throw new AniListError(`No se encontró el anime con id ${id}`, 404);
		return mapAniListMedia(data.Media);
	});
}

/**
 * The full genre list, used to populate the genre filter. Genres change
 * essentially never, so this is cached for a full day. AniList has no
 * numeric genre IDs, so `mal_id` here is really just the genre name, kept
 * under that key so the existing filter UI (which reads `genre.mal_id`)
 * doesn't need to change.
 * @returns {Promise<{ mal_id: string, name: string }[]>}
 */
export function getAnimeGenres() {
	return cached('genres', GENRES_CACHE_TTL_MS, async () => {
		const data = await queryAniList(`query { GenreCollection }`);
		return (data.GenreCollection ?? []).map((name) => ({ mal_id: name, name }));
	});
}

/**
 * Airing schedule for a UTC time range (unix seconds) — powers the release
 * calendar. AniList's `airingSchedules` has no `isAdult` filter arg, so that
 * field is requested and filtered client-side instead.
 * @param {{ start: number, end: number }} params
 * @returns {Promise<{ episode: number, airingAt: number, media: any }[]>}
 */
export function getAiringSchedule({ start, end }) {
	return cached(`airing-schedule:${start}:${end}`, SECTION_CACHE_TTL_MS, async () => {
		const gql = `
			query ($start: Int, $end: Int, $page: Int) {
				Page(page: $page, perPage: 50) {
					pageInfo { hasNextPage }
					airingSchedules(airingAt_greater: $start, airingAt_lesser: $end, sort: TIME) {
						episode
						airingAt
						media {
							${MEDIA_CARD_FIELDS}
							isAdult
						}
					}
				}
			}
		`;

		const entries = [];
		// A week of global releases fits in one or two pages; capped so a bad
		// ?week= range can't page forever.
		for (let page = 1; page <= 5; page++) {
			const data = await queryAniList(gql, { start, end, page });
			for (const entry of data.Page.airingSchedules) {
				if (entry.media?.isAdult) continue;
				entries.push({
					episode: entry.episode,
					airingAt: entry.airingAt,
					media: mapAniListMedia(entry.media)
				});
			}
			if (!data.Page.pageInfo.hasNextPage) break;
		}
		return entries;
	});
}

/**
 * Fetch details for multiple animes by MAL ID. Individual failures don't
 * abort the batch; they're collected and returned alongside the successful
 * results so callers can surface them in the UI.
 * @param {number[]} ids
 * @returns {Promise<{ animes: any[], errors: { id: number, error: AniListError }[] }>}
 */
export async function getAnimesByIds(ids) {
	const animes = [];
	const errors = [];
	for (const id of ids) {
		try {
			animes.push(await getAnimeById(id));
		} catch (error) {
			errors.push({ id, error: /** @type {AniListError} */ (error) });
		}
	}
	return { animes, errors };
}
