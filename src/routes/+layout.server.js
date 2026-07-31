/** @type {import('./$types').LayoutServerLoad} */
export async function load({ locals: { safeGetSession }, cookies }) {
	const { session, user } = await safeGetSession();
	return {
		session,
		user,
		cookies: cookies.getAll(),
		theme: cookies.get('theme') === 'light' ? 'light' : 'dark'
	};
}
