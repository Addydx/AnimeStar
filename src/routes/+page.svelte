<script>
	import AnimeCard from '$lib/components/AnimeCard.svelte';
	import AnimeCardSkeleton from '$lib/components/AnimeCardSkeleton.svelte';
	import NewsCard from '$lib/components/NewsCard.svelte';
	import NewsCardSkeleton from '$lib/components/NewsCardSkeleton.svelte';
	import Search from '$lib/components/Search.svelte';

	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();
</script>

<section class="hero">
	<span class="hero-eyebrow">Vitrina del catálogo</span>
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

<section class="shelf-section">
	<div class="shelf-header">
		<h2>Noticias</h2>
		<a class="see-all" href="/novedades">Ver todas →</a>
	</div>
	{#await data.news}
		<div class="grid grid-news">
			{#each { length: 6 } as _, i (i)}
				<NewsCardSkeleton />
			{/each}
		</div>
	{:then news}
		{#if news.length === 0}
			<p class="notice">No hay noticias disponibles por ahora.</p>
		{:else}
			<div class="grid grid-news">
				{#each news as item (item.id)}
					<NewsCard {item} />
				{/each}
			</div>
		{/if}
	{:catch}
		<p class="notice notice-error">
			No se pudieron cargar las noticias de Anime News Network. Intenta de nuevo más tarde.
		</p>
	{/await}
</section>

<style>
	.hero {
		margin: 0 0 48px;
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
		max-width: 65ch;
		margin: 0 auto;
		font-size: 1.05rem;
		color: var(--parchment-dim);
		line-height: 1.5;
	}

	.shelf-section {
		margin: 0 0 48px;
	}

	.shelf-section h2 {
		font-size: 1.6rem;
		color: var(--parchment);
		margin: 0 0 20px;
		padding-bottom: 8px;
		border-bottom: 2px solid var(--color-purple);
	}

	.shelf-header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 16px;
		margin: 0 0 20px;
		padding-bottom: 8px;
		border-bottom: 2px solid var(--color-purple);
	}

	.shelf-header h2 {
		margin: 0;
		padding: 0;
		border: none;
	}

	.see-all {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--stamp-mustard);
		text-decoration: none;
		white-space: nowrap;
	}

	.see-all:hover {
		color: var(--stamp-red);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
		gap: 20px;
	}

	.grid-news {
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
	}

	.notice {
		font-family: var(--font-mono);
		color: var(--parchment-dim);
	}

	.notice-error {
		color: var(--stamp-red);
	}
</style>
