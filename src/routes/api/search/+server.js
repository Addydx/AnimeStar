import { json } from '@sveltejs/kit';
import { searchAnime, AniListError } from '#lib/services/anilist.js';
import { publicMessage } from '#lib/server/errors.js';

const MAX_QUERY_LENGTH = 100;

/** @type {import('./$types').RequestHandler} */
export async function GET({ url }) {
	const query = url.searchParams.get('q')?.trim().slice(0, MAX_QUERY_LENGTH) ?? '';
	if (!query) return json({ animes: [] });

	try {
		const { animes } = await searchAnime({ query, limit: 12 });
		return json({ animes });
	} catch (err) {
		const status = err instanceof AniListError && err.status === 429 ? 429 : 502;
		return json(
			{ error: publicMessage(err, 'No se pudo buscar. Inténtalo en un momento.') },
			{ status }
		);
	}
}
