import { error } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params, locals: { supabase } }) {
	const { data: item, error: dbError } = await supabase
		.from('news')
		.select('id, title, summary, content, image_url, published_at')
		.eq('id', params.id)
		.maybeSingle();

	if (dbError) {
		// 22P02 = invalid_text_representation — a malformed uuid in the URL is
		// a bad route, not a server failure.
		if (dbError.code === '22P02') error(404, 'Noticia no encontrada');
		error(502, dbError.message);
	}
	if (!item) error(404, 'Noticia no encontrada');

	return { item };
}
