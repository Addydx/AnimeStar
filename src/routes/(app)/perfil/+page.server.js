import { fail } from '@sveltejs/kit';
import { publicMessage } from '#lib/server/errors.js';
import { computeAnimeStats } from '#lib/server/animeStats.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ parent, locals: { supabase } }) {
	const { user } = await parent();

	// Si un trigger en Supabase ya crea la fila de profiles al registrarse,
	// esto es un no-op; si no existe, la app se autorepara sin pisar datos.
	await supabase
		.from('profiles')
		.upsert({ id: user.id }, { onConflict: 'id', ignoreDuplicates: true });

	const { data: profile, error: profileError } = await supabase
		.from('profiles')
		.select('id, username, avatar_url, created_at')
		.eq('id', user.id)
		.single();

	const { data: entries, error: trackerError } = await supabase
		.from('anime_status')
		.select('anime_id, anime_title, anime_image, status, episodes_watched, genres, updated_at')
		.eq('user_id', user.id)
		.order('status', { ascending: true });

	const savedAnimes = entries ?? [];
	const stats = computeAnimeStats(savedAnimes);

	return {
		profile: profile ?? { id: user.id, username: null, avatar_url: null, created_at: null },
		profileError: publicMessage(profileError, 'No se pudo cargar tu perfil.'),
		trackerError: publicMessage(trackerError, 'No se pudo cargar tu lista.'),
		savedAnimes,
		stats: { ...stats, favoriteGenres: stats.favoriteGenres.slice(0, 5) }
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

		if (dbError)
			return fail(500, { message: publicMessage(dbError, 'No se pudo guardar el nombre.') });
		return { success: true };
	}
};
