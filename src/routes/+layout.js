import { createBrowserClient, createServerClient, isBrowser } from '@supabase/ssr';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from '$app/env/public';

/** @type {import('./$types').LayoutLoad} */
export async function load({ data, depends, fetch }) {
	depends('supabase:auth');

	let supabase = null;
	if (data.accounts) {
		supabase = isBrowser()
			? createBrowserClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
					global: { fetch }
				})
			: createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
					global: { fetch },
					cookies: { getAll: () => data.cookies }
				});
	}

	return {
		supabase,
		accounts: data.accounts,
		session: data.session,
		user: data.user,
		profile: data.profile,
		theme: data.theme
	};
}
