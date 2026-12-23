import { error, fail } from '@sveltejs/kit';
import { publicMessage } from '#lib/server/errors.js';
import { getAnimeFullById, searchAnime, AniListError } from '#lib/services/anilist.js';
import { saveTrackerEntry, removeTrackerEntry } from '#lib/server/animeTracker.js';

const RECOMMENDATIONS_LIMIT = 8;
const MAX_COMMENT_LENGTH = 2000;
const TRACKER_COLUMNS = 'status, episodes_watched, rating, total_episodes, updated_at';

/**
 * Recommend by shared genres/tags: same idea as an AniList "more like this"
 * rail, but built on our own searchAnime so it works without any user data.
 * Best-effort — a failure here shouldn't break the anime detail page.
 * @param {any} anime
 */
async function getRecommendations(anime) {
	const genres = (anime.genres ?? []).map((g) => g.mal_id);
	if (!genres.length) return [];

	try {
		const { animes } = await searchAnime({
			genres,
			orderBy: 'score',
			sort: 'desc',
			limit: RECOMMENDATIONS_LIMIT + 1
		});
		return animes
			.filter((candidate) => candidate.mal_id !== anime.mal_id)
			.slice(0, RECOMMENDATIONS_LIMIT);
	} catch {
		return [];
	}
}

/**
 * Load flat comments for this anime and nest them by parent_id into a tree.
 * Author usernames are resolved in a second query (not a PostgREST embed —
 * there's no confirmed FK from comments.user_id to profiles.id) and fall
 * back to a generic label if the profile isn't visible/found.
 * @param {import('@supabase/supabase-js').SupabaseClient} supabase
 * @param {number} animeId
 */
async function getCommentTree(supabase, animeId) {
	if (!supabase) return { tree: [], error: '' };

	const { data: rows, error: dbError } = await supabase
		.from('comments')
		.select('id, user_id, content, parent_id, created_at')
		.eq('anime_id', animeId)
		.order('created_at', { ascending: true });

	if (dbError)
		return { tree: [], error: publicMessage(dbError, 'No se pudieron cargar los comentarios.') };
	if (!rows?.length) return { tree: [], error: '' };

	const userIds = [...new Set(rows.map((r) => r.user_id))];
	const { data: profiles } = await supabase
		.from('profiles')
		.select('id, username')
		.in('id', userIds);
	const usernames = new Map((profiles ?? []).map((p) => [p.id, p.username]));

	/** @type {Map<string, any>} */
	const byId = new Map(
		rows.map((r) => [
			r.id,
			{ ...r, username: usernames.get(r.user_id) || 'Usuario de AnimeStar', replies: [] }
		])
	);

	const tree = [];
	for (const row of byId.values()) {
		const parent = row.parent_id && byId.get(row.parent_id);
		if (parent) {
			parent.replies.push(row);
		} else {
			tree.push(row);
		}
	}
	return { tree, error: '' };
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ params, parent, locals: { supabase } }) {
	const id = Number(params.id);
	if (!Number.isInteger(id) || id <= 0) {
		error(404, 'Anime no encontrado');
	}

	const { user } = await parent();

	try {
		const anime = await getAnimeFullById(id);
		const recommendations = await getRecommendations(anime);
		const { tree: comments, error: commentsError } = await getCommentTree(supabase, id);

		let trackerEntry = null;
		let trackerError = '';
		if (user) {
			const { data, error: entryError } = await supabase
				.from('anime_status')
				.select(TRACKER_COLUMNS)
				.eq('user_id', user.id)
				.eq('anime_id', id)
				.maybeSingle();
			trackerEntry = data ?? null;
			trackerError = publicMessage(entryError, 'No se pudo consultar tu lista.');
		}

		return {
			anime,
			characters: anime.characters,
			staff: anime.staff,
			nextAiringEpisode: anime.nextAiringEpisode,
			recommendations,
			comments,
			commentsError,
			trackerEntry,
			trackerError
		};
	} catch (err) {
		if (err instanceof AniListError && err.status === 404) {
			error(404, 'Anime no encontrado');
		}
		error(502, publicMessage(err, 'No se pudo cargar este anime. Inténtalo en un momento.'));
	}
}

/** @type {import('./$types').Actions} */
export const actions = {
	addComment: async ({ request, params, locals: { supabase, safeGetSession } }) => {
		const { user } = await safeGetSession();
		if (!user) return fail(401, { message: 'Inicia sesión para comentar' });

		const animeId = Number(params.id);
		if (!Number.isInteger(animeId) || animeId <= 0) return fail(400, { message: 'Anime inválido' });
		const formData = await request.formData();
		const content = String(formData.get('content') ?? '').trim();
		const parentIdRaw = formData.get('parentId');
		const parentId = parentIdRaw ? String(parentIdRaw) : null;

		if (!content) return fail(400, { message: 'El comentario no puede estar vacío' });
		if (content.length > MAX_COMMENT_LENGTH) {
			return fail(400, { message: `El comentario supera los ${MAX_COMMENT_LENGTH} caracteres` });
		}

		const { error: dbError } = await supabase.from('comments').insert({
			user_id: user.id,
			anime_id: animeId,
			content,
			parent_id: parentId
		});

		if (dbError)
			return fail(500, { message: publicMessage(dbError, 'No se pudo publicar tu comentario.') });
		return { success: true };
	},

	deleteComment: async ({ request, locals: { supabase, safeGetSession } }) => {
		const { user } = await safeGetSession();
		if (!user) return fail(401, { message: 'No autenticado' });

		const formData = await request.formData();
		const commentId = String(formData.get('commentId') ?? '');
		if (!commentId) return fail(400, { message: 'Comentario inválido' });

		const { data, error: dbError } = await supabase
			.from('comments')
			.delete()
			.eq('id', commentId)
			.eq('user_id', user.id)
			.select('id');

		if (dbError)
			return fail(500, { message: publicMessage(dbError, 'No se pudo borrar el comentario.') });
		if (!data?.length) return fail(404, { message: 'Comentario no encontrado o ya eliminado' });
		return { success: true };
	},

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
