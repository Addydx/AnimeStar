<script>
	import { onMount } from 'svelte';
	import { invalidate } from '$app/navigation';
	import favicon from '$lib/assets/favicon.svg';
	import '$lib/styles/forms.css';

	/** @type {{ children: import('svelte').Snippet, data: import('./$types').LayoutData }} */
	let { children, data } = $props();
	let { supabase, session, user } = $derived(data);

	onMount(() => {
		const { data: authListener } = supabase.auth.onAuthStateChange((_event, newSession) => {
			if (newSession?.expires_at !== session?.expires_at) {
				invalidate('supabase:auth');
			}
		});

		return () => authListener.subscription.unsubscribe();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="app">
	<header class="counter">
		<a href="/" class="wordmark">
			<span class="wordmark-main">AnimeStar</span>
			<span class="wordmark-eyebrow">Catálogo y Préstamos</span>
		</a>

		<nav>
			<a href="/">Explorar</a>
			{#if user}
				<a href="/mis-animes">Mi Catálogo</a>
				<a href="/perfil">Perfil</a>
				<form method="POST" action="/signout" class="stub">
					<span class="stub-name">{user.email}</span>
					<button type="submit" class="stub-signout">Cerrar sesión</button>
				</form>
			{:else}
				<a href="/signin" class="stub stub-accent">Obtén tu Tarjeta</a>
			{/if}
		</nav>
	</header>

	<main>
		{@render children()}
	</main>
</div>

<style>
	:global(:root) {
		/* Paleta base */
		--color-void: #0d0710; /* Negro violeta */
		--color-plum: #241b3d; /* Violeta oscuro */
		--color-purple: #6c5ca8; /* Púrpura medio */
		--color-magenta: #9c5faa; /* Magenta/violeta */
		--color-lavender: #dad5ec; /* Lavanda claro */

		/* Tokens semánticos, derivados de la paleta base */
		--ink-900: var(--color-void);
		--ink-800: var(--color-plum);
		--ink-700: var(--color-purple);
		--paper-100: var(--color-lavender);
		--paper-200: #bfb9d2; /* lavanda 85% + violeta oscuro 15% */
		--paper-300: #9a94af; /* lavanda 65% + violeta oscuro 35% */
		--stamp-red: var(--color-magenta);
		--stamp-red-dim: #784984; /* magenta 75% + negro violeta 25% */
		--stamp-teal: #7d6eb2; /* púrpura 85% + lavanda 15% */
		--stamp-mustard: #8d80bc; /* púrpura 70% + lavanda 30% */
		--ink-text: var(--color-plum);
		--parchment: var(--color-lavender);
		--parchment-dim: #a39db8; /* lavanda 70% + violeta oscuro 30% */

		--font-display: 'Staatliches', sans-serif;
		--font-body: 'IBM Plex Sans', system-ui, sans-serif;
		--font-mono: 'IBM Plex Mono', ui-monospace, monospace;
	}

	:global(body) {
		margin: 0;
		font-family: var(--font-body);
		background-color: var(--ink-900);
		color: var(--parchment);
	}

	:global(h1),
	:global(h2),
	:global(h3) {
		font-family: var(--font-display);
		font-weight: 400;
		letter-spacing: 0.02em;
	}

	.app {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	.counter {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 18px clamp(1rem, 4vw, 4rem);
		background: var(--ink-800);
		border-bottom: 3px solid var(--stamp-mustard);
		background-image: linear-gradient(
			to right,
			transparent 0,
			transparent 6px,
			var(--ink-900) 6px,
			var(--ink-900) 8px
		);
		background-repeat: repeat-x;
		background-position: bottom;
		background-size: 14px 3px;
	}

	.wordmark {
		display: flex;
		flex-direction: column;
		text-decoration: none;
		line-height: 1;
	}

	.wordmark-main {
		font-family: var(--font-display);
		font-size: 2rem;
		color: var(--parchment);
		letter-spacing: 0.03em;
	}

	.wordmark-eyebrow {
		font-family: var(--font-mono);
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.18em;
		color: var(--stamp-mustard);
		margin-top: 4px;
	}

	nav {
		display: flex;
		align-items: center;
		gap: 24px;
		flex-wrap: wrap;
	}

	nav a {
		color: var(--parchment);
		text-decoration: none;
		font-weight: 600;
		font-size: 0.95rem;
		padding-bottom: 4px;
		border-bottom: 2px solid transparent;
		transition:
			color 0.15s,
			border-color 0.15s;
	}

	nav a:hover {
		color: var(--stamp-mustard);
		border-bottom-color: var(--stamp-mustard);
	}

	.stub {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 2px;
		line-height: 1.1;
	}

	.stub-name {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		font-weight: 400;
		color: var(--parchment-dim);
	}

	.stub-signout {
		background: none;
		border: none;
		padding: 0;
		font-family: inherit;
		color: var(--parchment);
		font-weight: 600;
		font-size: 0.95rem;
		cursor: pointer;
		border-bottom: 2px solid transparent;
		transition:
			color 0.15s,
			border-color 0.15s;
	}

	.stub-signout:hover {
		color: var(--stamp-mustard);
		border-bottom-color: var(--stamp-mustard);
	}

	.stub-accent {
		color: var(--stamp-red);
	}

	.stub-accent:hover {
		color: var(--stamp-mustard);
	}

	main {
		flex: 1;
		padding: 40px clamp(1rem, 4vw, 4rem) 60px;
	}

	@media (max-width: 600px) {
		.counter {
			flex-direction: column;
			align-items: flex-start;
		}
	}
</style>
