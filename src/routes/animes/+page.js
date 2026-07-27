import { getAnimesByIds } from '$lib/services/jikan';
import myAnimes from '$lib/data/my_animes.json';

/** @type {import('./$types').PageLoad} */
export async function load() {
	const { animes, errors } = await getAnimesByIds(myAnimes);
	return {
		animes,
		errors
	};
}
