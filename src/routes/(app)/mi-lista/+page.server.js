import { fail } from '@sveltejs/kit';
import { publicMessage } from '#lib/server/errors.js';
import { computeAnimeStats, computeMonthlyActivity } from '#lib/server/animeStats.js';
import { saveTrackerEntry, removeTrackerEntry } from '#lib/server/animeTracker.js';

const LIST_COLUMNS =
	'anime_id, anime_title, anime_image, status, episodes_watched, rating, total_episodes, genres, updated_at';

/** @type {import('./$types').PageServerLoad} */
export async function load({ parent, locals: { supabase } }) {
	const { user } = await parent();

	const { data, error: dbError } = await supabase
		.from('anime_status')
		.select(LIST_COLUMNS)
		.eq('user_id', user.id)
		.order('updated_at', { ascending: false });

	const entries = data ?? [];

	return {
		entries,
		error: publicMessage(dbError, 'No se pudo cargar tu lista.'),
		stats: computeAnimeStats(entries),
		monthlyActivity: computeMonthlyActivity(entries)
	};
}

/** @type {import('./$types').Actions} */
export const actions = {
	saveTracker: async ({ request, locals: { supabase, safeGetSession } }) => {
		const { user } = await safeGetSession();
		if (!user) return fail(401, { message: 'Inicia sesión para agregar a tu lista' });
		return saveTrackerEntry(supabase, user, await request.formData());
	},

	removeTracker: async ({ request, locals: { supabase, safeGetSession } }) => {
		const { user } = await safeGetSession();
		if (!user) return fail(401, { message: 'No autenticado' });
		return removeTrackerEntry(supabase, user, await request.formData());
	}
};
