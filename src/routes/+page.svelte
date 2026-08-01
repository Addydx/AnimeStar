<script>
	import AnimeShelf from '$lib/components/AnimeShelf.svelte';
	import AnimeShelfSkeleton from '$lib/components/AnimeShelfSkeleton.svelte';
	import NewsCard from '$lib/components/NewsCard.svelte';
	import NewsCardSkeleton from '$lib/components/NewsCardSkeleton.svelte';
	import Search from '$lib/components/Search.svelte';

	/** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
	let { data, form } = $props();
</script>

<svelte:head>
	<title>Explorar anime — AnimeStar</title>
	<meta
		name="description"
		content="Descubre anime en tendencia, recomendaciones personales y títulos mejor calificados."
	/>
</svelte:head>

<section class="hero">
	<div class="hero-copy">
		<span class="hero-eyebrow">Tu próxima historia empieza aquí</span>
		<h1>Explora sin límites</h1>
		<p class="hero-sub">
			Temporada, clásicos y recomendaciones construidas alrededor de lo que te gusta.
		</p>
	</div>

	{#await data.surprise}
		<span class="surprise surprise-loading" aria-label="Preparando una recomendación">✦</span>
	{:then anime}
		{#if anime}
			<a class="surprise" href="/anime/{anime.mal_id}">
				<span aria-hidden="true">✦</span>
				<div>
					<strong>Sorpréndeme</strong>
					<small
						>{data.favoriteGenre ? `Afinado a ${data.favoriteGenre}` : 'Algo para descubrir'}</small
					>
				</div>
			</a>
		{/if}
	{/await}
</section>

<Search />

{#if data.trackerError}
	<p class="notice notice-error">La personalización no está disponible: {data.trackerError}</p>
{/if}
{#if form?.message}
	<p class="notice notice-error">{form.message}</p>
{/if}

<div class="shelves">
	{#if data.continueWatching}
		{#await data.continueWatching}
			<AnimeShelfSkeleton title="Mi seguimiento" />
		{:then animes}
			{#if animes.length}
				<AnimeShelf
					title="Mi seguimiento"
					subtitle="Así avanza lo que marcaste como viendo"
					{animes}
					trackedIds={data.trackedIds}
					user={data.user}
				/>
			{/if}
		{/await}
	{/if}

	{#if data.recommendations}
		{#await data.recommendations}
			<AnimeShelfSkeleton title="Para ti" />
		{:then animes}
			{#if animes.length}
				<AnimeShelf
					title="Para ti"
					subtitle="Porque {data.favoriteGenre} domina tu lista"
					{animes}
					trackedIds={data.trackedIds}
					user={data.user}
				/>
			{/if}
		{:catch error}
			<p class="notice notice-error">No pudimos preparar tus recomendaciones: {error.message}</p>
		{/await}
	{/if}

	{#await data.trending}
		<AnimeShelfSkeleton title="Trending ahora" />
	{:then animes}
		<AnimeShelf
			title="Trending ahora"
			subtitle="Los títulos más populares de la temporada"
			{animes}
			trackedIds={data.trackedIds}
			user={data.user}
		/>
	{:catch error}
		<p class="notice notice-error">No se pudo cargar lo más visto: {error.message}</p>
	{/await}

	{#await data.bestRated}
		<AnimeShelfSkeleton title="Mejor calificados" />
	{:then animes}
		<AnimeShelf
			title="Mejor calificados"
			subtitle="Las puntuaciones más altas de AniList"
			{animes}
			trackedIds={data.trackedIds}
			user={data.user}
		/>
	{:catch error}
		<p class="notice notice-error">No se pudieron cargar los mejor calificados: {error.message}</p>
	{/await}

	{#await data.recentlyAdded}
		<AnimeShelfSkeleton title="Recién agregados" />
	{:then animes}
		<AnimeShelf
			title="Recién agregados"
			subtitle="Lo más reciente del catálogo"
			{animes}
			trackedIds={data.trackedIds}
			user={data.user}
		/>
	{:catch error}
		<p class="notice notice-error">No se pudo cargar lo más reciente: {error.message}</p>
	{/await}

	{#await data.news}
		<section class="news-section">
			<div class="news-heading">
				<h2>Noticias</h2>
				<p>Lo último de MyAnimeList</p>
			</div>
			<div class="news-grid">
				{#each { length: 6 } as _, i (i)}
					<NewsCardSkeleton />
				{/each}
			</div>
		</section>
	{:then newsItems}
		{#if newsItems.length}
			<section class="news-section">
				<div class="news-heading">
					<h2>Noticias</h2>
					<p>Lo último de MyAnimeList</p>
				</div>
				<div class="news-grid">
					{#each newsItems as item (item.id)}
						<NewsCard {item} />
					{/each}
				</div>
			</section>
		{/if}
	{:catch error}
		<p class="notice notice-error">No se pudieron cargar las noticias: {error.message}</p>
	{/await}
</div>

<style>
	.hero {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 32px;
		margin: 0 0 34px;
		padding: clamp(28px, 5vw, 56px);
		border: 1px solid color-mix(in srgb, var(--parchment) 16%, transparent);
		border-radius: 10px;
		background:
			radial-gradient(
				circle at 90% 10%,
				color-mix(in srgb, var(--stamp-red) 44%, transparent),
				transparent 35%
			),
			linear-gradient(145deg, #241b3d, #0d0710);
		box-shadow: 0 8px 0 var(--ink-800);
	}

	.hero-copy {
		max-width: 720px;
	}

	.hero-eyebrow {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: #b9b2cf;
	}

	.hero h1 {
		margin: 8px 0 12px;
		font-size: clamp(3rem, 8vw, 6.5rem);
		line-height: 0.92;
		color: #f4f0fb;
	}

	.hero-sub {
		max-width: 58ch;
		margin: 0;
		font-size: clamp(0.95rem, 2vw, 1.08rem);
		line-height: 1.55;
		color: #dad5ec;
	}

	.surprise {
		min-width: 190px;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 13px 18px;
		border: 2px solid #c9b9ff;
		border-radius: 999px;
		background: rgb(13 7 16 / 64%);
		color: #f4f0fb;
		text-decoration: none;
		transition:
			transform 0.18s ease,
			background-color 0.18s ease,
			box-shadow 0.18s ease;
	}

	.surprise > span {
		font-size: 1.65rem;
		color: #c9b9ff;
	}

	.surprise strong,
	.surprise small {
		display: block;
	}

	.surprise strong {
		font-size: 0.95rem;
	}

	.surprise small {
		margin-top: 2px;
		font-family: var(--font-mono);
		font-size: 0.62rem;
		color: #b9b2cf;
	}

	.surprise:hover,
	.surprise:focus-visible {
		transform: translateY(-3px) rotate(-1deg);
		background: #6c5ca8;
		box-shadow: 0 5px 0 #0d0710;
	}

	.surprise-loading {
		min-width: 50px;
		width: 50px;
		height: 50px;
		box-sizing: border-box;
		justify-content: center;
		animation: pulse 1.2s ease-in-out infinite;
	}

	.shelves {
		margin-top: 48px;
	}

	.news-section {
		margin-bottom: 52px;
	}

	.news-heading {
		margin-bottom: 18px;
	}

	.news-heading h2 {
		margin: 0;
		font-size: clamp(1.55rem, 3vw, 2.15rem);
		color: var(--parchment);
	}

	.news-heading p {
		margin: 4px 0 0;
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: var(--parchment-dim);
	}

	.news-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
		gap: 18px;
	}

	.notice {
		padding: 14px 16px;
		border-radius: 5px;
		background: var(--ink-800);
		font-family: var(--font-mono);
		color: var(--parchment-dim);
	}

	.notice-error {
		color: var(--stamp-red);
	}

	@keyframes pulse {
		50% {
			opacity: 0.5;
			transform: scale(0.95);
		}
	}

	@media (max-width: 720px) {
		.hero {
			align-items: flex-start;
			flex-direction: column;
		}

		.surprise {
			min-width: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.surprise {
			transition: none;
		}

		.surprise-loading {
			animation: none;
		}
	}
</style>
