import { getSeasonNow, getPopularAnime } from '$lib/services/jikan';

const SECTION_SIZE = 12;

/** @type {import('./$types').PageServerLoad} */
export function load() {
	return {
		seasonNow: getSeasonNow().then((animes) => animes.slice(0, SECTION_SIZE)),
		popular: getPopularAnime().then((animes) => animes.slice(0, SECTION_SIZE))
	};
}
