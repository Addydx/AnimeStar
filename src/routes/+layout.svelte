<script>
	import favicon from '$lib/assets/favicon.svg';

	/** @type {{ children: import('svelte').Snippet, data: import('./$types').LayoutData }} */
	let { children, data } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="app">
	<nav>
		<a href="/">Home</a>
		{#if data.session?.user}
			<a href="/mis-animes">Mi Lista</a>
			<a href="/auth/signout">Cerrar sesión ({data.session.user.name ?? data.session.user.email})</a>
		{:else}
			<a href="/auth/signin">Iniciar sesión con Google</a>
		{/if}
	</nav>

	<main>
		{@render children()}
	</main>
</div>

<style>
	:global(body) {
		margin: 0;
		font-family: 'Inter', sans-serif;
		background-color: #11111b;
		color: #cdd6f4;
	}

	nav {
		display: flex;
		gap: 20px;
		padding: 20px;
		background-color: #181825;
		border-bottom: 1px solid #313244;
		justify-content: center;
	}

	nav a {
		color: #cdd6f4;
		text-decoration: none;
		font-weight: bold;
		font-size: 1.1rem;
		transition: color 0.2s;
	}

	nav a:hover {
		color: #89b4fa;
	}

	main {
		padding: 20px;
	}
</style>
