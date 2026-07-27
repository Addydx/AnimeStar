import { fail } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { userAnimeList } from '$lib/server/db/schema';
import { getAnimesByIds, searchAnime } from '$lib/services/jikan';
import { ANIME_STATUSES, ANIME_STATUS_VALUES } from '$lib/anime-status';

/** @type {import('./$types').PageServerLoad} */
export async function load({ parent, url }) {
	const { session } = await parent();

	const entries = db
		.select()
		.from(userAnimeList)
		.where(eq(userAnimeList.userId, session.user.id))
		.all();

	const { animes, errors } = await getAnimesByIds(entries.map((entry) => entry.animeId));
	const animesById = new Map(animes.map((anime) => [anime.mal_id, anime]));

	const myAnimeList = entries
		.map((entry) => ({ entry, anime: animesById.get(entry.animeId) }))
		.filter((item) => item.anime);

	const query = url.searchParams.get('q')?.trim() ?? '';
	let searchResults = [];
	let searchError = '';
	if (query) {
		try {
			searchResults = await searchAnime(query);
		} catch (err) {
			searchError = err instanceof Error ? err.message : String(err);
		}
	}

	return {
		myAnimeList,
		errors,
		query,
		searchResults,
		searchError,
		statuses: ANIME_STATUSES
	};
}

/** @type {import('./$types').Actions} */
export const actions = {
	add: async ({ request, locals }) => {
		const session = await locals.auth();
		if (!session?.user) return fail(401, { message: 'No autenticado' });

		const formData = await request.formData();
		const animeId = Number(formData.get('animeId'));
		const status = String(formData.get('status') ?? 'plan_to_watch');

		if (!Number.isInteger(animeId) || animeId <= 0) {
			return fail(400, { message: 'ID de anime inválido' });
		}
		if (!ANIME_STATUS_VALUES.includes(status)) {
			return fail(400, { message: 'Status inválido' });
		}

		db.insert(userAnimeList)
			.values({ userId: session.user.id, animeId, status })
			.onConflictDoUpdate({
				target: [userAnimeList.userId, userAnimeList.animeId],
				set: { status }
			})
			.run();

		return { success: true };
	},

	updateStatus: async ({ request, locals }) => {
		const session = await locals.auth();
		if (!session?.user) return fail(401, { message: 'No autenticado' });

		const formData = await request.formData();
		const entryId = Number(formData.get('entryId'));
		const status = String(formData.get('status') ?? '');

		if (!Number.isInteger(entryId)) {
			return fail(400, { message: 'Entrada inválida' });
		}
		if (!ANIME_STATUS_VALUES.includes(status)) {
			return fail(400, { message: 'Status inválido' });
		}

		const result = db
			.update(userAnimeList)
			.set({ status })
			.where(and(eq(userAnimeList.id, entryId), eq(userAnimeList.userId, session.user.id)))
			.run();

		if (result.changes === 0) {
			return fail(404, { message: 'Entrada no encontrada' });
		}
		return { success: true };
	},

	remove: async ({ request, locals }) => {
		const session = await locals.auth();
		if (!session?.user) return fail(401, { message: 'No autenticado' });

		const formData = await request.formData();
		const entryId = Number(formData.get('entryId'));

		if (!Number.isInteger(entryId)) {
			return fail(400, { message: 'Entrada inválida' });
		}

		const result = db
			.delete(userAnimeList)
			.where(and(eq(userAnimeList.id, entryId), eq(userAnimeList.userId, session.user.id)))
			.run();

		if (result.changes === 0) {
			return fail(404, { message: 'Entrada no encontrada' });
		}
		return { success: true };
	}
};
