import { fail } from '@sveltejs/kit';
import { getAnimeById, getAnimeGenres, searchAnime, AniListError } from '$lib/services/anilist';
import { ANIME_STATUSES, ANIME_STATUS_VALUES } from '$lib/anime-status';
import {
	ANIME_TYPES,
	ANIME_TYPE_LABELS,
	AIRING_STATUSES,
	AIRING_STATUS_LABELS,
	ORDER_OPTIONS
} from '$lib/anime-filters';

const RESULTS_PER_PAGE = 12;
const TRACKER_COLUMNS = 'id, anime_id, anime_title, anime_image, status, episodes_watched, genres';

/** @type {import('./$types').PageServerLoad} */
export async function load({ parent, url, locals: { supabase } }) {
	const { user } = await parent();

	const { data: myAnimeList, error: trackerError } = await supabase
		.from('anime_status')
		.select(TRACKER_COLUMNS)
		.eq('user_id', user.id)
		.order('updated_at', { ascending: false });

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
		myAnimeList: myAnimeList ?? [],
		trackerError: trackerError?.message ?? '',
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

/** @type {import('./$types').Actions} */
export const actions = {
	add: async ({ request, locals: { supabase, safeGetSession } }) => {
		const { user } = await safeGetSession();
		if (!user) return fail(401, { message: 'No autenticado' });

		const formData = await request.formData();
		const animeId = Number(formData.get('animeId'));
		const status = String(formData.get('status') ?? ANIME_STATUS_VALUES[0]);

		if (!Number.isInteger(animeId) || animeId <= 0) {
			return fail(400, { message: 'ID de anime inválido' });
		}
		if (!ANIME_STATUS_VALUES.includes(status)) {
			return fail(400, { message: 'Estado inválido' });
		}

		let anime;
		try {
			anime = await getAnimeById(animeId);
		} catch (err) {
			const message =
				err instanceof AniListError ? err.message : 'No se pudo obtener el anime desde AniList';
			return fail(502, { message });
		}

		// No hay garantía de una restricción única (user_id, anime_id) en el
		// esquema conocido, así que se resuelve con lectura + insert/update en
		// vez de un upsert con onConflict.
		const { data: existing, error: lookupError } = await supabase
			.from('anime_status')
			.select('id')
			.eq('user_id', user.id)
			.eq('anime_id', animeId)
			.maybeSingle();

		if (lookupError) return fail(500, { message: lookupError.message });

		const payload = {
			user_id: user.id,
			anime_id: animeId,
			anime_title: anime.title,
			anime_image: anime.images.jpg.image_url || null,
			status,
			genres: anime.genres.map((g) => g.name)
		};

		const { error: dbError } = existing
			? await supabase.from('anime_status').update(payload).eq('id', existing.id)
			: await supabase.from('anime_status').insert(payload);

		if (dbError) return fail(500, { message: dbError.message });
		return { success: true };
	},

	updateStatus: async ({ request, locals: { supabase, safeGetSession } }) => {
		const { user } = await safeGetSession();
		if (!user) return fail(401, { message: 'No autenticado' });

		const formData = await request.formData();
		const entryId = String(formData.get('entryId') ?? '');
		const status = String(formData.get('status') ?? '');
		const episodesRaw = formData.get('episodesWatched');

		if (!entryId) return fail(400, { message: 'Entrada inválida' });
		if (!ANIME_STATUS_VALUES.includes(status)) {
			return fail(400, { message: 'Estado inválido' });
		}

		/** @type {{ status: string, episodes_watched?: number }} */
		const update = { status };
		if (episodesRaw !== null && episodesRaw !== '') {
			const episodesWatched = Math.trunc(Number(episodesRaw));
			if (!Number.isFinite(episodesWatched) || episodesWatched < 0) {
				return fail(400, { message: 'Episodios inválidos' });
			}
			update.episodes_watched = episodesWatched;
		}

		const { data, error: dbError } = await supabase
			.from('anime_status')
			.update(update)
			.eq('id', entryId)
			.eq('user_id', user.id)
			.select('id');

		if (dbError) return fail(500, { message: dbError.message });
		if (!data?.length) return fail(404, { message: 'Entrada no encontrada' });
		return { success: true };
	},

	remove: async ({ request, locals: { supabase, safeGetSession } }) => {
		const { user } = await safeGetSession();
		if (!user) return fail(401, { message: 'No autenticado' });

		const formData = await request.formData();
		const entryId = String(formData.get('entryId') ?? '');
		if (!entryId) return fail(400, { message: 'Entrada inválida' });

		const { data, error: dbError } = await supabase
			.from('anime_status')
			.delete()
			.eq('id', entryId)
			.eq('user_id', user.id)
			.select('id');

		if (dbError) return fail(500, { message: dbError.message });
		if (!data?.length) return fail(404, { message: 'Entrada no encontrada' });
		return { success: true };
	}
};
