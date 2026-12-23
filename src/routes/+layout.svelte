<script>
	import { onMount, tick } from 'svelte';
	import { invalidate } from '$app/navigation';
	import favicon from '#lib/assets/favicon.svg';
	import ProfileMenu from '#lib/components/ProfileMenu.svelte';
	import '@fontsource/zen-kaku-gothic-new/latin-400.css';
	import '@fontsource/zen-kaku-gothic-new/latin-500.css';
	import '@fontsource/zen-kaku-gothic-new/latin-700.css';
	import '@fontsource/zen-kaku-gothic-new/latin-900.css';
	import '#lib/styles/forms.css';

	/** @type {{ children: import('svelte').Snippet, data: import('./$types').LayoutData }} */
	let { children, data } = $props();
	let { accounts, supabase, session, user, profile } = $derived(data);

	let theme = $state(data.theme);
	let scrollY = $state(0);

	/** El tema nuevo se abre en círculo desde el botón. @param {MouseEvent} event */
	async function toggleTheme(event) {
		const next = theme === 'dark' ? 'light' : 'dark';
		const apply = async () => {
			theme = next;
			document.documentElement.dataset.theme = next;
			document.cookie = `theme=${next}; path=/; max-age=31536000; samesite=lax`;
			await tick();
		};
		const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!document.startViewTransition || still) return apply();

		const box = /** @type {HTMLElement} */ (event.currentTarget).getBoundingClientRect();
		const x = box.left + box.width / 2;
		const y = box.top + box.height / 2;
		const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
		const transition = document.startViewTransition(apply);
		await transition.ready;
		document.documentElement.animate(
			{ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
			{
				duration: 700,
				easing: 'cubic-bezier(0.3, 0, 0.1, 1)',
				pseudoElement: '::view-transition-new(root)'
			}
		);
	}

	onMount(() => {
		if (!supabase) return;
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

<svelte:window bind:scrollY />

<div class="app">
	<header class="counter" class:scrolled={scrollY > 12}>
		<a href="/" class="wordmark">
			<img src={favicon} alt="" width="34" height="34" />
			AnimeStar
		</a>

		<nav>
			<a href="/">Explorar</a>
			<a href="/estrenos">Estrenos</a>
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
				<a href="/mi-lista">Mi lista</a>
				<a href="/mis-animes">Mi año otaku</a>
				<ProfileMenu {user} {profile} />
			{:else if accounts}
				<a href="/signin" class="enter">Entrar</a>
			{/if}
		</nav>
	</header>

	<main>
		{@render children()}
	</main>

	<footer>
		<p>
			Hecho por <a href="https://addydx.com">Alex Méndez</a>. Datos e imágenes de
			<a href="https://anilist.co" rel="noopener">AniList</a> y noticias de
			<a href="https://myanimelist.net" rel="noopener">MyAnimeList</a>.
		</p>
	</footer>
</div>

<style>
	:global(:root) {
		color-scheme: dark;

		--color-void: #070a1c;
		--color-plum: #161d42;
		--color-purple: #5560d6;
		--color-magenta: #5560d6;

		--ink-900: #070a1c;
		--ink-800: #131a3a;
		--ink-700: #47529a;
		--paper-100: #10163a;
		--paper-200: #1a2250;
		--paper-300: #2b3568;
		--ink-text: #eef1ff;
		--parchment: #eef1ff;
		--parchment-dim: #aeb8de;
		--stamp-red: #ff9dc0;
		--stamp-red-dim: #5560d6;
		--stamp-teal: #a9b8ff;
		--stamp-mustard: #ffd97a;

		/* Paneles que se quedan oscuros en ambos temas. */
		--panel-ink: #f1f3ff;
		--panel-ink-dim: #c3cbec;
		--panel-accent: #ffd97a;

		--line: #9fb4ff;
		--line-strong: #ffd97a;
		--shadow: 0 10px 30px rgb(0 0 0 / 34%);
		--header: rgb(7 10 28 / 72%);
		--sky:
			radial-gradient(900px 560px at 82% 720px, #33276e 0, transparent 72%),
			radial-gradient(800px 480px at 16% -60px, #12395c 0, transparent 72%);

		--font-body: 'Zen Kaku Gothic New', system-ui, sans-serif;
		--font-display: var(--font-body);
		--font-mono: var(--font-body);
	}

	:global(:root[data-theme='light']) {
		color-scheme: light;

		--color-void: #0c1232;
		--color-plum: #1d2759;
		--color-purple: #4351c4;
		--color-magenta: #c2255c;

		--ink-900: #fbfdff;
		--ink-800: #edf3fd;
		--ink-700: #9fb0dc;
		--paper-100: #ffffff;
		--paper-200: #f3f7ff;
		--paper-300: #dde7fa;
		--ink-text: #14204a;
		--parchment: #14204a;
		--parchment-dim: #52608c;
		--stamp-red: #b81e54;
		--stamp-red-dim: #c2255c;
		--stamp-teal: #3b4fb5;
		--stamp-mustard: #3b4fb5;

		--line: #7d9ae0;
		--line-strong: #f0568c;
		--shadow: 0 10px 28px rgb(58 90 168 / 13%);
		--header: rgb(251 253 255 / 78%);
		--sky:
			radial-gradient(900px 560px at 84% 760px, #ffdbe8 0, transparent 72%),
			radial-gradient(820px 480px at 14% -60px, #cbe7ff 0, transparent 72%);
	}

	:global(body) {
		margin: 0;
		font-family: var(--font-body);
		font-weight: 500;
		background: var(--sky) no-repeat var(--ink-900);
		color: var(--parchment);
	}

	:global(h1),
	:global(h2),
	:global(h3) {
		font-family: var(--font-display);
		font-weight: 900;
		letter-spacing: -0.025em;
		text-wrap: balance;
	}

	:global(:focus-visible) {
		outline: 3px solid var(--line-strong);
		outline-offset: 3px;
	}

	:global(::view-transition-old(root)),
	:global(::view-transition-new(root)) {
		animation: none;
		mix-blend-mode: normal;
	}

	.app {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		overflow-x: clip;
	}

	.counter {
		position: sticky;
		top: 0;
		z-index: 20;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px 24px;
		padding: 14px clamp(1rem, 4vw, 4rem);
		transition: background-color 0.25s;
	}

	.counter.scrolled {
		background-color: var(--header);
		-webkit-backdrop-filter: blur(16px) saturate(160%);
		backdrop-filter: blur(16px) saturate(160%);
	}

	.wordmark {
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: 1.4rem;
		font-weight: 900;
		letter-spacing: -0.03em;
		color: var(--parchment);
		text-decoration: none;
	}

	nav {
		display: flex;
		align-items: center;
		gap: clamp(14px, 2.2vw, 28px);
	}

	nav a {
		color: var(--parchment);
		text-decoration: none;
		font-weight: 700;
		font-size: 0.98rem;
	}

	nav a:not(.enter):hover {
		color: var(--stamp-mustard);
	}

	.enter {
		padding: 8px 18px;
		border-radius: 99px;
		background: var(--color-magenta);
		color: #fff;
	}

	.enter:hover {
		filter: brightness(1.1);
	}

	.theme-toggle {
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: color-mix(in srgb, var(--parchment) 10%, transparent);
		color: var(--parchment);
		cursor: pointer;
		transition: rotate 0.4s cubic-bezier(0.3, 0, 0.1, 1);
	}

	.theme-toggle:hover {
		rotate: 40deg;
	}

	.theme-toggle svg {
		width: 20px;
		height: 20px;
	}

	main {
		flex: 1;
		padding: 40px clamp(1rem, 4vw, 4rem) 60px;
	}

	footer {
		padding: 28px clamp(1rem, 4vw, 4rem) 36px;
		color: var(--parchment-dim);
		font-size: 0.9rem;
	}

	footer p {
		margin: 0;
	}

	footer a {
		color: var(--parchment);
	}

	@media (max-width: 720px) {
		.counter {
			position: relative;
			flex-wrap: wrap;
		}

		nav {
			flex-wrap: wrap;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.theme-toggle {
			transition: none;
		}
	}
</style>
