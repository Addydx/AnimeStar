<script>
	import AnimeCard from './AnimeCard.svelte';
	import AnimeCardSkeleton from './AnimeCardSkeleton.svelte';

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
			if (!res.ok) throw new Error(json.error ?? 'No se pudo buscar');
			results = json.animes ?? [];
			searched = true;
		} catch (err) {
			if (id !== requestId) return;
			error = err instanceof Error ? err.message : String(err);
			results = [];
		} finally {
			if (id === requestId) loading = false;
		}
	}
</script>

<section class="search">
	<label class="search-label" for="anime-search">Buscar en el catálogo</label>
	<input
		id="anime-search"
		type="search"
		placeholder="Busca un título…"
		bind:value={query}
		oninput={onInput}
	/>

	{#if loading}
		<div class="grid">
			{#each { length: 6 } as _, i (i)}
				<AnimeCardSkeleton />
			{/each}
		</div>
	{:else if error}
		<p class="notice notice-error">No se pudo buscar: {error}</p>
	{:else if searched && results.length === 0}
		<p class="notice">Sin resultados para "{query}".</p>
	{:else if results.length}
		<div class="grid">
			{#each results as anime (anime.mal_id)}
				<AnimeCard {anime} />
			{/each}
		</div>
	{/if}
</section>

<style>
	.search {
		max-width: 1200px;
		margin: 0 auto 48px;
	}

	.search-label {
		display: block;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.15em;
		color: var(--stamp-mustard);
		margin-bottom: 8px;
	}

	.search input[type='search'] {
		width: 100%;
		padding: 12px 16px;
		border-radius: 4px;
		border: 1px solid var(--ink-700);
		background: var(--ink-900);
		color: var(--parchment);
		font-family: var(--font-body);
		font-size: 1rem;
		box-sizing: border-box;
		transition: border-color 0.15s ease;
	}

	.search input[type='search']:focus {
		outline: none;
		border-color: var(--color-magenta);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
		gap: 20px;
		margin-top: 20px;
	}

	.notice {
		font-family: var(--font-mono);
		color: var(--parchment-dim);
		margin-top: 20px;
	}

	.notice-error {
		color: var(--stamp-red);
	}
</style>
