import { fail } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { userAnimeList } from '$lib/server/db/schema';
import { getAnimesByIds, getAnimeGenres, searchAnime } from '$lib/services/anilist';
import { ANIME_STATUSES, ANIME_STATUS_VALUES } from '$lib/anime-status';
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
	const { session } = await parent();

	const entries = db
		.select()
		.from(userAnimeList)
		.where(eq(userAnimeList.userId, session.user.id))
		.all();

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

/** @type {import('./$types').Actions} */
export const actions = {
	add: async ({ request, locals }) => {
		const session = await locals.auth();
		if (!session?.user) return fail(401, { message: 'No autenticado' });

		const formData = await request.formData();
		const animeId = Number(formData.get('animeId'));
		const status = String(formData.get('status') ?? 'plan_to_watch');

		if (!Number.isInteger(animeId) || animeId <= 0) {
			return fail(400, { message: 'ID de anime inválido' });
		}
		if (!ANIME_STATUS_VALUES.includes(status)) {
			return fail(400, { message: 'Estado inválido' });
		}

		db.insert(userAnimeList)
			.values({ userId: session.user.id, animeId, status })
			.onConflictDoUpdate({
				target: [userAnimeList.userId, userAnimeList.animeId],
				set: { status }
			})
			.run();

		return { success: true };
	},

	updateStatus: async ({ request, locals }) => {
		const session = await locals.auth();
		if (!session?.user) return fail(401, { message: 'No autenticado' });

		const formData = await request.formData();
		const entryId = Number(formData.get('entryId'));
		const status = String(formData.get('status') ?? '');

		if (!Number.isInteger(entryId)) {
			return fail(400, { message: 'Entrada inválida' });
		}
		if (!ANIME_STATUS_VALUES.includes(status)) {
			return fail(400, { message: 'Estado inválido' });
		}

		const result = db
			.update(userAnimeList)
			.set({ status })
			.where(and(eq(userAnimeList.id, entryId), eq(userAnimeList.userId, session.user.id)))
			.run();

		if (result.changes === 0) {
			return fail(404, { message: 'Entrada no encontrada' });
		}
		return { success: true };
	},

	remove: async ({ request, locals }) => {
		const session = await locals.auth();
		if (!session?.user) return fail(401, { message: 'No autenticado' });

		const formData = await request.formData();
		const entryId = Number(formData.get('entryId'));

		if (!Number.isInteger(entryId)) {
			return fail(400, { message: 'Entrada inválida' });
		}

		const result = db
			.delete(userAnimeList)
			.where(and(eq(userAnimeList.id, entryId), eq(userAnimeList.userId, session.user.id)))
			.run();

		if (result.changes === 0) {
			return fail(404, { message: 'Entrada no encontrada' });
		}
		return { success: true };
	}
};
