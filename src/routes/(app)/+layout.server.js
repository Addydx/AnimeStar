import { redirect } from '@sveltejs/kit';

/** @type {import('./$types').LayoutServerLoad} */
export async function load({ url, parent }) {
	const { session } = await parent();
	if (!session?.user) {
		redirect(303, `/auth/signin?callbackUrl=${encodeURIComponent(url.pathname)}`);
	}
	return { session };
}
