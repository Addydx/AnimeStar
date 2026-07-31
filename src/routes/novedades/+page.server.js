import { getLatestNews } from '$lib/server/animeNewsNetwork';

/** @type {import('./$types').PageServerLoad} */
export async function load() {
	try {
		const news = await getLatestNews();
		return { news, error: '' };
	} catch (err) {
		return { news: [], error: err instanceof Error ? err.message : 'Error desconocido' };
	}
}
