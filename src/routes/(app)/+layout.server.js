import { redirect } from '@sveltejs/kit';

/** @type {import('./$types').LayoutServerLoad} */
export async function load({ url, parent }) {
	const { accounts, session, user } = await parent();
	if (!accounts) redirect(303, '/');
	if (!session || !user) {
		redirect(303, `/signin?callbackUrl=${encodeURIComponent(url.pathname)}`);
	}
	return { session, user };
}
