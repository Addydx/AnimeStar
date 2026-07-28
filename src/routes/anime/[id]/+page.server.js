import { error } from '@sveltejs/kit';
import { getAnimeFullById, AniListError } from '$lib/services/anilist';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	const id = Number(params.id);
	if (!Number.isInteger(id) || id <= 0) {
		error(404, 'Anime no encontrado');
	}

	try {
		const anime = await getAnimeFullById(id);
		return { anime, characters: anime.characters, staff: anime.staff, nextAiringEpisode: anime.nextAiringEpisode };
	} catch (err) {
		if (err instanceof AniListError && err.status === 404) {
			error(404, 'Anime no encontrado');
		}
		error(502, err instanceof Error ? err.message : 'No se pudo cargar el anime desde AniList');
	}
}
