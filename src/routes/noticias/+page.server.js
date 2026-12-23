import { error } from '@sveltejs/kit';
import { publicMessage } from '#lib/server/errors.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals: { supabase } }) {
	if (!supabase) error(404, 'No hay noticias por ahora');

	const { data: news, error: dbError } = await supabase
		.from('news')
		.select('id, title, summary, image_url, published_at')
		.order('published_at', { ascending: false });

	return {
		news: news ?? [],
		error: publicMessage(dbError, 'No se pudieron cargar las noticias.')
	};
}
