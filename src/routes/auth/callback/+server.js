import { redirect } from '@sveltejs/kit';
import { safePath } from '#lib/safe-path.js';

/** @type {import('./$types').RequestHandler} */
export const GET = async ({ url, locals: { supabase } }) => {
	const code = url.searchParams.get('code');
	if (!supabase) redirect(303, '/');

	if (code) {
		const { error } = await supabase.auth.exchangeCodeForSession(code);
		if (!error) {
			redirect(303, safePath(url.searchParams.get('next')));
		}
	}

	redirect(303, '/signin?error=auth_callback_failed');
};
