import { getSeasonNow, getTrending } from '$lib/services/anilist';

const SECTION_SIZE = 12;

/** @type {import('./$types').PageServerLoad} */
export function load() {
	return {
		seasonNow: getSeasonNow().then((animes) => animes.slice(0, SECTION_SIZE)),
		popular: getTrending().then((animes) => animes.slice(0, SECTION_SIZE))
	};
}
