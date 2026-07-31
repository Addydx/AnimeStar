import { fail } from '@sveltejs/kit';
import { getAnimesByIds, getAnimeGenres, searchAnime } from '$lib/services/anilist';
import { ANIME_STATUSES } from '$lib/anime-status';
import {
	ANIME_TYPES,
	ANIME_TYPE_LABELS,
	AIRING_STATUSES,
	AIRING_STATUS_LABELS,
	ORDER_OPTIONS
} from '$lib/anime-filters';

const RESULTS_PER_PAGE = 12;

/** @type {import('./$types').PageServerLoad} */
export async function load({ parent, url }) {
	await parent();

	// TODO(feature-tracker): reemplazar por una lectura real de la tabla
	// anime_status de Supabase una vez confirmado su esquema.
	const entries = [];

	const { animes, errors } = await getAnimesByIds(entries.map((entry) => entry.animeId));
	const animesById = new Map(animes.map((anime) => [anime.mal_id, anime]));

	const myAnimeList = entries
		.map((entry) => ({ entry, anime: animesById.get(entry.animeId) }))
		.filter((item) => item.anime);

	const query = url.searchParams.get('q')?.trim() ?? '';
	// AniList genres are plain names (no numeric IDs like Jikan had), so these
	// are matched/passed through as strings — see getAnimeGenres in anilist.js.
	const selectedGenres = url.searchParams.getAll('genres').filter(Boolean);
	const type = ANIME_TYPES.includes(url.searchParams.get('type') ?? '')
		? url.searchParams.get('type')
		: '';
	const status = AIRING_STATUSES.includes(url.searchParams.get('status') ?? '')
		? url.searchParams.get('status')
		: '';
	const orderBy = ORDER_OPTIONS.some((o) => o.value === url.searchParams.get('order_by'))
		? url.searchParams.get('order_by')
		: '';
	const sort = url.searchParams.get('sort') === 'asc' ? 'asc' : 'desc';
	const minScoreRaw = Number(url.searchParams.get('min_score'));
	const minScore = minScoreRaw > 0 && minScoreRaw <= 10 ? minScoreRaw : undefined;
	const yearRaw = Number(url.searchParams.get('year'));
	const year = yearRaw >= 1917 && yearRaw <= 2100 ? yearRaw : undefined;
	const page = Math.max(1, Math.trunc(Number(url.searchParams.get('page'))) || 1);

	const hasFilters = Boolean(
		query || selectedGenres.length || type || status || orderBy || minScore || year
	);

	let searchResults = [];
	let searchError = '';
	let pagination = null;
	if (hasFilters) {
		try {
			const result = await searchAnime({
				query,
				genres: selectedGenres,
				type,
				status,
				orderBy,
				sort,
				minScore,
				year,
				page,
				limit: RESULTS_PER_PAGE
			});
			searchResults = result.animes;
			pagination = result.pagination;
		} catch (err) {
			searchError = err instanceof Error ? err.message : String(err);
		}
	}

	let genres = [];
	let genresError = '';
	try {
		genres = await getAnimeGenres();
	} catch (err) {
		genresError = err instanceof Error ? err.message : String(err);
	}

	return {
		myAnimeList,
		errors,
		query,
		selectedGenres,
		type,
		status,
		orderBy,
		sort,
		minScore: minScore ?? '',
		year: year ?? '',
		page,
		searchResults,
		searchError,
		pagination,
		genres,
		genresError,
		statuses: ANIME_STATUSES,
		animeTypes: ANIME_TYPES,
		animeTypeLabels: ANIME_TYPE_LABELS,
		airingStatuses: AIRING_STATUSES,
		airingStatusLabels: AIRING_STATUS_LABELS,
		orderOptions: ORDER_OPTIONS
	};
}

// TODO(feature-tracker): estas acciones se reescriben sobre la tabla
// anime_status de Supabase una vez confirmado su esquema (ver Feature 2).
/** @type {import('./$types').Actions} */
export const actions = {
	add: async ({ locals: { safeGetSession } }) => {
		const { user } = await safeGetSession();
		if (!user) return fail(401, { message: 'No autenticado' });
		return fail(501, { message: 'Tracker aún no conectado a Supabase' });
	},

	updateStatus: async ({ locals: { safeGetSession } }) => {
		const { user } = await safeGetSession();
		if (!user) return fail(401, { message: 'No autenticado' });
		return fail(501, { message: 'Tracker aún no conectado a Supabase' });
	},

	remove: async ({ locals: { safeGetSession } }) => {
		const { user } = await safeGetSession();
		if (!user) return fail(401, { message: 'No autenticado' });
		return fail(501, { message: 'Tracker aún no conectado a Supabase' });
	}
};
