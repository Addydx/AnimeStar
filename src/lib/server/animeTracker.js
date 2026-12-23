import { fail } from '@sveltejs/kit';
import { ANIME_STATUS_VALUES } from '#lib/anime-status.js';
import { publicMessage } from './errors';

const MAX_TITLE_LENGTH = 300;
const MAX_GENRES = 20;
const SAVE_ERROR = 'No se pudo guardar. Inténtalo de nuevo.';
const MAX_GENRE_LENGTH = 40;

/** @param {FormDataEntryValue | null} raw */
function parseRating(raw) {
	const value = Number(raw);
	if (!Number.isInteger(value) || value < 1 || value > 10) return null;
	return value;
}

/** @param {FormDataEntryValue | null} raw */
function parseGenres(raw) {
	try {
		const parsed = JSON.parse(String(raw ?? '[]'));
		return Array.isArray(parsed)
			? parsed
					.filter((genre) => typeof genre === 'string' && genre.length <= MAX_GENRE_LENGTH)
					.slice(0, MAX_GENRES)
			: [];
	} catch {
		return [];
	}
}

/**
 * Solo portadas de AniList: la dirección llega del formulario y se muestra como imagen.
 * @param {FormDataEntryValue | null} raw
 */
function parseImage(raw) {
	try {
		const url = new URL(String(raw ?? ''));
		const trusted = url.protocol === 'https:' && url.hostname.endsWith('.anilist.co');
		return trusted ? url.href : null;
	} catch {
		return null;
	}
}

/**
 * Guarda (inserta o actualiza) la entrada de `anime_status` del usuario para un
 * anime — lógica compartida por cualquier ruta que use `AnimeTrackerModal.svelte`
 * o el quick-add del botón "Agregar a mi lista" (misma action `?/saveTracker`,
 * cada ruta solo reenvía su `formData`).
 * @param {import('@supabase/supabase-js').SupabaseClient} supabase
 * @param {{ id: string }} user
 * @param {FormData} formData
 */
export async function saveTrackerEntry(supabase, user, formData) {
	const animeId = Number(formData.get('animeId'));
	if (!Number.isInteger(animeId) || animeId <= 0) {
		return fail(400, { message: 'Anime inválido' });
	}

	const status = String(formData.get('status') ?? '');
	if (!ANIME_STATUS_VALUES.includes(status)) {
		return fail(400, { message: 'Estado inválido' });
	}

	const animeTitle = String(formData.get('animeTitle') ?? '')
		.trim()
		.slice(0, MAX_TITLE_LENGTH);
	if (!animeTitle) return fail(400, { message: 'Falta el título del anime' });

	const episodesRaw = Number(formData.get('episodesWatched'));
	const episodesWatched = Number.isFinite(episodesRaw) ? Math.max(0, Math.trunc(episodesRaw)) : 0;
	const rating = parseRating(formData.get('rating'));
	const animeImage = parseImage(formData.get('animeImage'));
	const genres = parseGenres(formData.get('genres'));

	const totalEpisodesRaw = Number(formData.get('totalEpisodes'));
	const totalEpisodes =
		Number.isFinite(totalEpisodesRaw) && totalEpisodesRaw > 0 ? Math.trunc(totalEpisodesRaw) : null;

	const payload = {
		anime_title: animeTitle,
		anime_image: animeImage,
		status,
		episodes_watched: totalEpisodes ? Math.min(episodesWatched, totalEpisodes) : episodesWatched,
		rating,
		total_episodes: totalEpisodes,
		genres,
		updated_at: new Date().toISOString()
	};

	const { data: existing, error: lookupError } = await supabase
		.from('anime_status')
		.select('id')
		.eq('user_id', user.id)
		.eq('anime_id', animeId)
		.maybeSingle();

	if (lookupError) return fail(500, { message: publicMessage(lookupError, SAVE_ERROR) });

	const { error: writeError } = existing
		? await supabase
				.from('anime_status')
				.update(payload)
				.eq('id', existing.id)
				.eq('user_id', user.id)
		: await supabase
				.from('anime_status')
				.insert({ ...payload, user_id: user.id, anime_id: animeId });

	if (writeError) return fail(500, { message: publicMessage(writeError, SAVE_ERROR) });

	return {
		success: true,
		entry: {
			anime_id: animeId,
			anime_title: payload.anime_title,
			anime_image: payload.anime_image,
			status: payload.status,
			episodes_watched: payload.episodes_watched,
			rating: payload.rating,
			total_episodes: payload.total_episodes,
			genres: payload.genres,
			updated_at: payload.updated_at
		}
	};
}

/**
 * Quita la entrada de `anime_status` del usuario para un anime — lógica
 * compartida por las mismas rutas que `saveTrackerEntry`.
 * @param {import('@supabase/supabase-js').SupabaseClient} supabase
 * @param {{ id: string }} user
 * @param {FormData} formData
 */
export async function removeTrackerEntry(supabase, user, formData) {
	const animeId = Number(formData.get('animeId'));
	if (!Number.isInteger(animeId) || animeId <= 0) {
		return fail(400, { message: 'Anime inválido' });
	}

	const { data, error: deleteError } = await supabase
		.from('anime_status')
		.delete()
		.eq('user_id', user.id)
		.eq('anime_id', animeId)
		.select('id');

	if (deleteError)
		return fail(500, {
			message: publicMessage(deleteError, 'No se pudo quitar. Inténtalo de nuevo.')
		});
	if (!data?.length) return fail(404, { message: 'No estaba en tu lista' });

	return { success: true, removed: true, animeId };
}
