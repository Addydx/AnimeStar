import { error } from '@sveltejs/kit';
import { getAnimeFullById, searchAnime, AniListError } from '$lib/services/anilist';

const RECOMMENDATIONS_LIMIT = 8;

/**
 * Recommend by shared genres/tags: same idea as an AniList "more like this"
 * rail, but built on our own searchAnime so it works without any user data.
 * Best-effort — a failure here shouldn't break the anime detail page.
 * @param {any} anime
 */
async function getRecommendations(anime) {
	const genres = (anime.genres ?? []).map((g) => g.mal_id);
	if (!genres.length) return [];

	try {
		const { animes } = await searchAnime({
			genres,
			orderBy: 'score',
			sort: 'desc',
			limit: RECOMMENDATIONS_LIMIT + 1
		});
		return animes.filter((candidate) => candidate.mal_id !== anime.mal_id).slice(0, RECOMMENDATIONS_LIMIT);
	} catch {
		return [];
	}
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	const id = Number(params.id);
	if (!Number.isInteger(id) || id <= 0) {
		error(404, 'Anime no encontrado');
	}

	try {
		const anime = await getAnimeFullById(id);
		const recommendations = await getRecommendations(anime);
		return {
			anime,
			characters: anime.characters,
			staff: anime.staff,
			nextAiringEpisode: anime.nextAiringEpisode,
			recommendations
		};
	} catch (err) {
		if (err instanceof AniListError && err.status === 404) {
			error(404, 'Anime no encontrado');
		}
		error(502, err instanceof Error ? err.message : 'No se pudo cargar el anime desde AniList');
	}
}
