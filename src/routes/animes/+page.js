import { getAnimesByIds } from '$lib/services/jikan';
import myAnimes from '$lib/data/my_animes.json';

/** @type {import('./$types').PageLoad} */
export async function load() {
    // In a real app, you might want to cache this or handle errors more robustly
    const animes = await getAnimesByIds(myAnimes);
    return {
        animes
    };
}
