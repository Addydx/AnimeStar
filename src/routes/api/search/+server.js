import { json } from '@sveltejs/kit';
import { searchAnime, AniListError } from '$lib/services/anilist';

/** @type {import('./$types').RequestHandler} */
export async function GET({ url }) {
	const query = url.searchParams.get('q')?.trim() ?? '';
	if (!query) return json({ animes: [] });

	try {
		const { animes } = await searchAnime({ query, limit: 12 });
		return json({ animes });
	} catch (err) {
		const status = err instanceof AniListError && err.status ? err.status : 502;
		return json(
			{ error: err instanceof Error ? err.message : 'No se pudo buscar en AniList' },
			{ status }
		);
	}
}
