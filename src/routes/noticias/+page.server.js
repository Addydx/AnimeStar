/** @type {import('./$types').PageServerLoad} */
export async function load({ locals: { supabase } }) {
	const { data: news, error: dbError } = await supabase
		.from('news')
		.select('id, title, summary, image_url, published_at')
		.order('published_at', { ascending: false });

	return {
		news: news ?? [],
		error: dbError?.message ?? ''
	};
}
