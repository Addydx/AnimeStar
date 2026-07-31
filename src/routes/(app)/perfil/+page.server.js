import { getAnimesByIds } from '$lib/services/anilist';

/** @type {import('./$types').PageServerLoad} */
export async function load({ parent }) {
	await parent();

	// TODO(feature-profile): reemplazar por una lectura real de las tablas
	// anime_status/profiles de Supabase una vez confirmado su esquema.
	const entries = [];

	const { animes, errors } = await getAnimesByIds(entries.map((entry) => entry.animeId));
	const animesById = new Map(animes.map((anime) => [anime.mal_id, anime]));
	const savedAnimes = entries.map((entry) => animesById.get(entry.animeId)).filter(Boolean);

	const stats = { watching: 0, completed: 0, plan_to_watch: 0 };
	for (const entry of entries) {
		if (stats[entry.status] !== undefined) stats[entry.status]++;
	}

	return {
		savedAnimes,
		errors,
		stats: {
			total: entries.length,
			watching: stats.watching,
			completed: stats.completed,
			planToWatch: stats.plan_to_watch
		}
	};
}
