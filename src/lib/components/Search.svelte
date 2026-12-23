<script>
	const DEBOUNCE_MS = 400;

	let query = $state('');
	let results = $state([]);
	let loading = $state(false);
	let error = $state('');
	let searched = $state(false);

	let debounceTimer;
	let requestId = 0;

	function onInput() {
		clearTimeout(debounceTimer);
		const q = query.trim();
		if (!q) {
			requestId++;
			results = [];
			searched = false;
			loading = false;
			error = '';
			return;
		}
		loading = true;
		debounceTimer = setTimeout(() => runSearch(q), DEBOUNCE_MS);
	}

	async function runSearch(q) {
		const id = ++requestId;
		error = '';
		try {
			const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
			const json = await res.json();
			if (id !== requestId) return; // a newer keystroke already superseded this request
			if (!res.ok) throw new Error('search');
			results = json.animes ?? [];
			searched = true;
		} catch {
			if (id !== requestId) return;
			error = 'No se pudo buscar. Inténtalo en un momento.';
			results = [];
		} finally {
			if (id === requestId) loading = false;
		}
	}

	function clear() {
		query = '';
		onInput();
	}
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && query && clear()} />

<search class="search">
	<input
		type="search"
		placeholder="Busca un anime"
		aria-label="Busca un anime"
		autocomplete="off"
		maxlength="100"
		bind:value={query}
		oninput={onInput}
	/>

	{#if loading || error || searched}
		<div class="panel" aria-live="polite">
			{#if loading}
				<p>Buscando…</p>
			{:else if error}
				<p>{error}</p>
			{:else if !results.length}
				<p>No encontramos "{query}". Prueba con el título en inglés o japonés.</p>
			{:else}
				<ul>
					{#each results as anime (anime.mal_id)}
						<li>
							<a href="/anime/{anime.mal_id}">
								<img src={anime.images.jpg.image_url} alt="" loading="lazy" />
								<span>
									<strong>{anime.title}</strong>
									<small>{[anime.type, anime.year].filter(Boolean).join(', ')}</small>
								</span>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	{/if}
</search>

<style>
	.search {
		position: relative;
		display: block;
		max-width: 430px;
	}

	input {
		width: 100%;
		box-sizing: border-box;
		padding: 16px 24px;
		border: 1px solid color-mix(in srgb, var(--ink-700) 70%, transparent);
		border-radius: 99px;
		background: color-mix(in srgb, var(--paper-100) 82%, transparent);
		box-shadow: var(--shadow);
		color: var(--parchment);
		font: 500 1.05rem var(--font-body);
	}

	input::placeholder {
		color: var(--parchment-dim);
	}

	.panel {
		position: absolute;
		inset: calc(100% + 10px) 0 auto;
		max-height: 380px;
		overflow-y: auto;
		padding: 8px;
		border-radius: 22px;
		background: var(--paper-100);
		box-shadow: 0 18px 50px rgb(0 0 0 / 32%);
	}

	.panel p {
		margin: 0;
		padding: 14px;
		color: var(--parchment-dim);
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	a {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 8px;
		border-radius: 14px;
		color: var(--parchment);
		text-decoration: none;
	}

	a:hover,
	a:focus-visible {
		background: var(--paper-200);
	}

	img {
		width: 46px;
		height: 46px;
		border-radius: 50%;
		object-fit: cover;
		object-position: 50% 22%;
		background: var(--ink-800);
	}

	small {
		display: block;
		margin-top: 2px;
		font-size: 0.85rem;
		color: var(--parchment-dim);
	}
</style>
