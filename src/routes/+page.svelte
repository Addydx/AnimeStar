<script>
	import AnimeCard from '$lib/components/AnimeCard.svelte';
	import AnimeCardSkeleton from '$lib/components/AnimeCardSkeleton.svelte';
	import Search from '$lib/components/Search.svelte';

	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();
</script>

<section class="hero">
	<span class="hero-eyebrow">Front of house</span>
	<h1>El catálogo, siempre en emisión</h1>
	<p class="hero-sub">
		Lo que está en emisión esta temporada, lo más popular del archivo, o busca cualquier título
		directo del catálogo de MyAnimeList.
	</p>
</section>

<Search />

<section class="shelf-section">
	<h2>Del momento</h2>
	{#await data.seasonNow}
		<div class="grid">
			{#each { length: 6 } as _, i (i)}
				<AnimeCardSkeleton />
			{/each}
		</div>
	{:then animes}
		<div class="grid">
			{#each animes as anime (anime.mal_id)}
				<AnimeCard {anime} />
			{/each}
		</div>
	{:catch err}
		<p class="notice notice-error">No se pudo cargar la temporada: {err.message}</p>
	{/await}
</section>

<section class="shelf-section">
	<h2>Populares</h2>
	{#await data.popular}
		<div class="grid">
			{#each { length: 6 } as _, i (i)}
				<AnimeCardSkeleton />
			{/each}
		</div>
	{:then animes}
		<div class="grid">
			{#each animes as anime (anime.mal_id)}
				<AnimeCard {anime} />
			{/each}
		</div>
	{:catch err}
		<p class="notice notice-error">No se pudo cargar lo popular: {err.message}</p>
	{/await}
</section>

<style>
	.hero {
		max-width: 640px;
		margin: 0 auto 48px;
		text-align: center;
	}

	.hero-eyebrow {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--stamp-mustard);
	}

	.hero h1 {
		font-size: 3.4rem;
		margin: 8px 0 12px;
		color: var(--parchment);
	}

	.hero-sub {
		font-size: 1.05rem;
		color: var(--parchment-dim);
		line-height: 1.5;
		margin: 0;
	}

	.shelf-section {
		max-width: 1200px;
		margin: 0 auto 48px;
	}

	.shelf-section h2 {
		font-size: 1.6rem;
		color: var(--parchment);
		margin: 0 0 20px;
		padding-bottom: 8px;
		border-bottom: 2px solid var(--color-purple);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
		gap: 20px;
	}

	.notice {
		font-family: var(--font-mono);
		color: var(--parchment-dim);
	}

	.notice-error {
		color: var(--stamp-red);
	}
</style>
