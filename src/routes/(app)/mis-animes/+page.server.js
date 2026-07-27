import { eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { userAnimeList } from '$lib/server/db/schema';
import { getAnimesByIds } from '$lib/services/jikan';

/** @type {import('./$types').PageServerLoad} */
export async function load({ parent }) {
	const { session } = await parent();

	const entries = db
		.select()
		.from(userAnimeList)
		.where(eq(userAnimeList.userId, session.user.id))
		.all();

	const { animes, errors } = await getAnimesByIds(entries.map((entry) => entry.animeId));

	return { animes, errors, entries };
}
