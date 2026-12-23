import { publicMessage } from '#lib/server/errors.js';
import { computeAchievements, computeAnimeStats } from '#lib/server/animeStats.js';

const TRACKER_COLUMNS =
	'anime_id, anime_title, anime_image, status, episodes_watched, genres, updated_at';
const COLLAGE_LIMIT = 10;

/** @type {import('./$types').PageServerLoad} */
export async function load({ parent, locals: { supabase } }) {
	const { user } = await parent();

	const { data: entries, error: trackerError } = await supabase
		.from('anime_status')
		.select(TRACKER_COLUMNS)
		.eq('user_id', user.id)
		.order('updated_at', { ascending: false });

	const animeEntries = entries ?? [];
	const stats = computeAnimeStats(animeEntries);
	const collage = animeEntries
		.filter((entry) => entry.anime_image)
		.slice(0, COLLAGE_LIMIT)
		.map(({ anime_id, anime_title, anime_image }) => ({ anime_id, anime_title, anime_image }));

	return {
		trackerError: publicMessage(trackerError, 'No se pudo cargar tu lista.'),
		isEmpty: animeEntries.length === 0,
		stats,
		achievements: computeAchievements(animeEntries),
		collage
	};
}
