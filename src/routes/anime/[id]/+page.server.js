import { error } from '@sveltejs/kit';
import { getAnimeFullById, JikanError } from '$lib/services/jikan';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	const id = Number(params.id);
	if (!Number.isInteger(id) || id <= 0) {
		error(404, 'Anime not found');
	}

	try {
		const anime = await getAnimeFullById(id);
		return { anime };
	} catch (err) {
		if (err instanceof JikanError && err.status === 404) {
			error(404, 'Anime not found');
		}
		error(502, err instanceof Error ? err.message : 'Failed to load anime from Jikan');
	}
}
