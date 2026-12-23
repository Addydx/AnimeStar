/** @type {import('./$types').LayoutServerLoad} */
export async function load({ locals: { accounts, safeGetSession, supabase }, cookies, depends }) {
	// invalidate('supabase:auth') (disparado por el listener de
	// onAuthStateChange en +layout.svelte) solo re-ejecuta loads que
	// declaran esta dependencia explícitamente. Sin esto, tras iniciar
	// sesión el server load no se refresca en la navegación cliente-side
	// que sigue: la sesión/usuario del servidor queda obsoleta hasta un
	// reload completo — la barra de navegación y los guards de rutas
	// protegidas siguen viendo al usuario como anónimo.
	depends('supabase:auth');
	const { session, user } = await safeGetSession();

	let profile = null;
	if (user) {
		const { data } = await supabase
			.from('profiles')
			.select('username, avatar_url')
			.eq('id', user.id)
			.maybeSingle();
		profile = data;
	}

	return {
		accounts,
		session,
		user,
		profile,
		cookies: cookies.getAll(),
		theme: cookies.get('theme') === 'light' ? 'light' : 'dark'
	};
}
