import { fail } from '@sveltejs/kit';
import {
	getAnimeById,
	getAnimeByMalIds,
	getSeasonNow,
	searchAnime,
	AniListError
} from '$lib/services/anilist';
import { computeAnimeStats } from '$lib/server/animeStats';
import { getLatestNews } from '$lib/server/myAnimeListNews';

const SECTION_SIZE = 14;
const NEWS_PREVIEW_SIZE = 6;
const TRACKER_COLUMNS =
	'anime_id, anime_title, anime_image, status, episodes_watched, genres, updated_at';

/** @param {any[]} entries */
function trackerFallback(entries) {
	return entries.map((entry) => ({
		mal_id: entry.anime_id,
		title: entry.anime_title,
		images: {
			jpg: { image_url: entry.anime_image ?? '', large_image_url: entry.anime_image ?? '' }
		},
		type: null,
		episodes: null,
		score: null,
		status: 'Emitiendo',
		synopsis: null
	}));
}

/** @param {Promise<any[]>[]} sources */
async function randomAnime(sources) {
	for (const source of sources) {
		try {
			const candidates = await source;
			if (candidates.length) return candidates[Math.floor(Math.random() * candidates.length)];
		} catch {
			// Si una fuente externa falla, se intenta la siguiente fila disponible.
		}
	}
	return null;
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ parent, locals: { supabase } }) {
	const { user } = await parent();
	let trackerEntries = [];
	let trackerError = '';

	if (user) {
		const { data, error } = await supabase
			.from('anime_status')
			.select(TRACKER_COLUMNS)
			.eq('user_id', user.id)
			.order('updated_at', { ascending: false });
		trackerEntries = data ?? [];
		trackerError = error?.message ?? '';
	}

	const trackedIds = trackerEntries.map((entry) => entry.anime_id);
	const trackedIdSet = new Set(trackedIds);
	const watchingEntries = trackerEntries
		.filter((entry) => entry.status === 'viendo')
		.slice(0, SECTION_SIZE);
	const stats = computeAnimeStats(trackerEntries);
	const favoriteGenre = stats.favoriteGenre?.name ?? null;

	const continueWatching = watchingEntries.length
		? getAnimeByMalIds(watchingEntries.map((entry) => entry.anime_id)).catch(() =>
				trackerFallback(watchingEntries)
			)
		: null;
	const recommendations = favoriteGenre
		? searchAnime({ genres: [favoriteGenre], orderBy: 'popularity', limit: SECTION_SIZE * 2 }).then(
				({ animes }) =>
					animes.filter((anime) => !trackedIdSet.has(anime.mal_id)).slice(0, SECTION_SIZE)
			)
		: null;
	const trending = getSeasonNow().then((animes) => animes.slice(0, SECTION_SIZE));
	const bestRated = searchAnime({ orderBy: 'score', limit: SECTION_SIZE }).then(
		({ animes }) => animes
	);
	const recentlyAdded = searchAnime({ orderBy: 'start_date', limit: SECTION_SIZE }).then(
		({ animes }) => animes
	);
	const news = getLatestNews().then((items) => items.slice(0, NEWS_PREVIEW_SIZE));
	const surprise = randomAnime(
		recommendations
			? [recommendations, trending, bestRated, recentlyAdded]
			: [trending, bestRated, recentlyAdded]
	);

	return {
		user: Boolean(user),
		trackerError,
		trackedIds,
		favoriteGenre,
		continueWatching,
		recommendations,
		trending,
		bestRated,
		recentlyAdded,
		news,
		surprise
	};
}

/** @type {import('./$types').Actions} */
export const actions = {
	quickAdd: async ({ request, locals: { supabase, safeGetSession } }) => {
		const { user } = await safeGetSession();
		if (!user) return fail(401, { message: 'Inicia sesión para agregar anime' });

		const formData = await request.formData();
		const animeId = Number(formData.get('animeId'));
		if (!Number.isInteger(animeId) || animeId <= 0) {
			return fail(400, { message: 'Anime inválido' });
		}

		const { data: existing, error: lookupError } = await supabase
			.from('anime_status')
			.select('id')
			.eq('user_id', user.id)
			.eq('anime_id', animeId)
			.maybeSingle();

		if (lookupError) return fail(500, { message: lookupError.message });
		if (existing) return { success: true, animeId, alreadyTracked: true };

		let anime;
		try {
			anime = await getAnimeById(animeId);
		} catch (error) {
			const message =
				error instanceof AniListError ? error.message : 'No se pudo obtener el anime desde AniList';
			return fail(502, { message });
		}

		const { error: insertError } = await supabase.from('anime_status').insert({
			user_id: user.id,
			anime_id: animeId,
			anime_title: anime.title,
			anime_image: anime.images.jpg.image_url || null,
			status: 'viendo',
			genres: anime.genres.map((genre) => genre.name)
		});

		if (insertError) return fail(500, { message: insertError.message });
		return { success: true, animeId };
	}
};
