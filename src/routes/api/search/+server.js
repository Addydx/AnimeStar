import { json } from '@sveltejs/kit';
import { searchAnime, JikanError } from '$lib/services/jikan';

/** @type {import('./$types').RequestHandler} */
export async function GET({ url }) {
	const query = url.searchParams.get('q')?.trim() ?? '';
	if (!query) return json({ animes: [] });

	try {
		const { animes } = await searchAnime({ query, sfw: true, limit: 12 });
		return json({ animes });
	} catch (err) {
		const status = err instanceof JikanError && err.status ? err.status : 502;
		return json(
			{ error: err instanceof Error ? err.message : 'Failed to search Jikan' },
			{ status }
		);
	}
}
