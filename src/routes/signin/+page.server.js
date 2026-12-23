import { redirect } from '@sveltejs/kit';
import { safePath } from '#lib/safe-path.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ parent, url }) {
	const { accounts, user } = await parent();
	if (!accounts) redirect(303, '/');
	if (user) redirect(303, safePath(url.searchParams.get('callbackUrl')));
}
