import { getSeasonNow, getTrending } from '$lib/services/anilist';
import { getLatestNews } from '$lib/server/animeNewsNetwork';

const SECTION_SIZE = 12;
const NEWS_PREVIEW_SIZE = 6;

/** @type {import('./$types').PageServerLoad} */
export function load() {
	return {
		seasonNow: getSeasonNow().then((animes) => animes.slice(0, SECTION_SIZE)),
		popular: getTrending().then((animes) => animes.slice(0, SECTION_SIZE)),
		news: getLatestNews().then((items) => items.slice(0, NEWS_PREVIEW_SIZE))
	};
}
