import { fail } from '@sveltejs/kit';

const MINUTES_PER_EPISODE = 24; // estimado (TV estándar) — anime_status no guarda duración real.
const TOP_GENRES_LIMIT = 5;

/**
 * @param {{ status: string, episodes_watched: number | null, genres: string[] | null }[]} entries
 */
function computeStats(entries) {
	const stats = { total: entries.length, viendo: 0, completado: 0, pausa: 0, abandonado: 0 };
	let totalEpisodes = 0;
	/** @type {Map<string, number>} */
	const genreCounts = new Map();

	for (const entry of entries) {
		if (stats[entry.status] !== undefined) stats[entry.status]++;
		totalEpisodes += entry.episodes_watched ?? 0;
		for (const genre of entry.genres ?? []) {
			genreCounts.set(genre, (genreCounts.get(genre) ?? 0) + 1);
		}
	}

	const favoriteGenres = [...genreCounts.entries()]
		.sort((a, b) => b[1] - a[1])
		.slice(0, TOP_GENRES_LIMIT)
		.map(([name, count]) => ({ name, count }));

	return {
		...stats,
		totalEpisodes,
		hoursWatched: Math.round((totalEpisodes * MINUTES_PER_EPISODE) / 60),
		favoriteGenres
	};
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ parent, locals: { supabase } }) {
	const { user } = await parent();

	// Si un trigger en Supabase ya crea la fila de profiles al registrarse,
	// esto es un no-op; si no existe, la app se autorepara sin pisar datos.
	await supabase.from('profiles').upsert({ id: user.id }, { onConflict: 'id', ignoreDuplicates: true });

	const { data: profile, error: profileError } = await supabase
		.from('profiles')
		.select('id, username, avatar_url, created_at')
		.eq('id', user.id)
		.single();

	const { data: entries, error: trackerError } = await supabase
		.from('anime_status')
		.select('anime_id, anime_title, anime_image, status, episodes_watched, genres')
		.eq('user_id', user.id)
		.order('status', { ascending: true });

	const savedAnimes = entries ?? [];

	return {
		profile: profile ?? { id: user.id, username: null, avatar_url: null, created_at: null },
		profileError: profileError?.message ?? '',
		trackerError: trackerError?.message ?? '',
		savedAnimes,
		stats: computeStats(savedAnimes)
	};
}

/** @type {import('./$types').Actions} */
export const actions = {
	updateUsername: async ({ request, locals: { supabase, safeGetSession } }) => {
		const { user } = await safeGetSession();
		if (!user) return fail(401, { message: 'No autenticado' });

		const formData = await request.formData();
		const username = String(formData.get('username') ?? '').trim();

		if (username.length > 40) {
			return fail(400, { message: 'El nombre de usuario es muy largo (máx. 40 caracteres)' });
		}

		const { error: dbError } = await supabase
			.from('profiles')
			.update({ username: username || null })
			.eq('id', user.id);

		if (dbError) return fail(500, { message: dbError.message });
		return { success: true };
	}
};
