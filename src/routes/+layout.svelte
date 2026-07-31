<script>
	import { onMount } from 'svelte';
	import { invalidate } from '$app/navigation';
	import favicon from '$lib/assets/favicon.svg';
	import '$lib/styles/forms.css';

	/** @type {{ children: import('svelte').Snippet, data: import('./$types').LayoutData }} */
	let { children, data } = $props();
	let { supabase, session, user } = $derived(data);

	let theme = $state(data.theme);

	function toggleTheme() {
		theme = theme === 'dark' ? 'light' : 'dark';
		document.documentElement.dataset.theme = theme;
		document.cookie = `theme=${theme}; path=/; max-age=31536000; samesite=lax`;
	}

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
			<a href="/estrenos">Estrenos</a>
			<a href="/novedades">Novedades</a>
			<a href="/noticias">Noticias</a>
			<button
				type="button"
				class="theme-toggle"
				onclick={toggleTheme}
				aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
				title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
			>
				{#if theme === 'dark'}
					<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
						<circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="1.6" />
						<path
							stroke="currentColor"
							stroke-width="1.6"
							stroke-linecap="round"
							d="M12 2.5v2.4M12 19.1v2.4M21.5 12h-2.4M4.9 12H2.5M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7M18.4 18.4l-1.7-1.7M7.3 7.3 5.6 5.6"
						/>
					</svg>
				{:else}
					<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
						<path
							stroke="currentColor"
							stroke-width="1.6"
							stroke-linejoin="round"
							d="M20 14.3A8.5 8.5 0 0 1 9.7 4a8.5 8.5 0 1 0 10.3 10.3Z"
						/>
					</svg>
				{/if}
			</button>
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

		/* Tinta para paneles decorativos oscuros (encabezado de perfil, aside
		   de signin) que se mantienen oscuros en ambos temas — a diferencia de
		   --parchment, que se invierte con el tema, estos NO se redefinen en
		   el bloque de modo claro, así que su contraste sobre esos paneles se
		   mantiene válido siempre. Ver WCAG AA (4.5:1) verificado en ambos temas. */
		--panel-ink: var(--color-lavender);
		--panel-ink-dim: #b9b2cf;
		--panel-accent: #a89bc4;

		--font-display: 'Staatliches', sans-serif;
		--font-body: 'IBM Plex Sans', system-ui, sans-serif;
		--font-mono: 'IBM Plex Mono', ui-monospace, monospace;
	}

	/* Modo claro: mismo catálogo, iluminado — se invierten los roles de
	   fondo/tinta manteniendo los mismos matices violeta/magenta/lavanda. */
	:global(:root[data-theme='light']) {
		--color-void: #2a2140;
		--color-plum: #2a2140;
		--color-magenta: #8a4f97;
		--color-lavender: #f4f0fb;

		--ink-900: #f4f0fb;
		--ink-800: #e3daf2;
		--ink-700: var(--color-purple);
		--paper-100: #fffdfc;
		--paper-200: #efe8f7;
		--paper-300: #d9d0ea;
		--stamp-red: var(--color-magenta);
		--stamp-red-dim: #6a3d75;
		--stamp-teal: #5b4a91;
		--stamp-mustard: #5c4c85; /* oscurecido desde #6f5fa3: fallaba WCAG AA (4.05:1) sobre --ink-800 */
		--ink-text: #2a2140;
		--parchment: #2a2140;
		--parchment-dim: #5c5270;
	}

	:global(body) {
		margin: 0;
		font-family: var(--font-body);
		background-color: var(--ink-900);
		color: var(--parchment);
		transition:
			background-color 0.2s,
			color 0.2s;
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

	.theme-toggle {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 34px;
		height: 34px;
		padding: 0;
		border-radius: 50%;
		border: 2px solid var(--stamp-mustard);
		background: transparent;
		color: var(--parchment);
		cursor: pointer;
		transition:
			color 0.15s,
			background-color 0.15s,
			transform 0.15s;
	}

	.theme-toggle:hover {
		color: var(--ink-900);
		background: var(--stamp-mustard);
		transform: rotate(-12deg);
	}

	.theme-toggle svg {
		width: 18px;
		height: 18px;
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
