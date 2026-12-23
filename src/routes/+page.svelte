<script>
	import AnimeShelf from '#lib/components/AnimeShelf.svelte';
	import AnimeShelfSkeleton from '#lib/components/AnimeShelfSkeleton.svelte';
	import NewsCard from '#lib/components/NewsCard.svelte';
	import NewsCardSkeleton from '#lib/components/NewsCardSkeleton.svelte';
	import Constellation from '#lib/components/Constellation.svelte';
	import Sky from '#lib/components/Sky.svelte';
	import Search from '#lib/components/Search.svelte';

	/** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
	let { data, form } = $props();
</script>

<svelte:head>
	<title>AnimeStar: descubre tu próximo anime</title>
	<meta
		name="description"
		content="Descubre anime en tendencia, recomendaciones personales y títulos mejor calificados."
	/>
</svelte:head>

<section class="hero">
	<Sky />
	<div class="hero-copy">
		<h1>Cada anime es una estrella</h1>
		<p class="hero-sub">
			Toca una para conocerla. Las líneas unen las que comparten género{data.trackedIds.length
				? ', y las de tu lista brillan más.'
				: '.'}
		</p>
		<Search />
		{#await data.surprise then anime}
			{#if anime}
				<a class="surprise" href="/anime/{anime.mal_id}">Sorpréndeme</a>
			{/if}
		{/await}
	</div>
	<div class="hero-sky">
		{#await data.stars then stars}
			{#if stars.length}
				<Constellation {stars} ownIds={data.trackedIds} label="Anime destacados" />
			{/if}
		{/await}
	</div>
</section>

{#if data.trackerError}
	<p class="notice notice-error">{data.trackerError}</p>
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
		{:catch}
			<p class="notice notice-error">
				No pudimos preparar tus recomendaciones. Inténtalo en un momento.
			</p>
		{/await}
	{/if}

	{#await data.trending}
		<AnimeShelfSkeleton title="Populares ahora" />
	{:then animes}
		<AnimeShelf
			title="Populares ahora"
			subtitle="Lo más visto de esta temporada"
			{animes}
			trackedIds={data.trackedIds}
			user={data.user}
		/>
	{:catch}
		<p class="notice notice-error">No se pudo cargar lo más visto. Inténtalo en un momento.</p>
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
	{:catch}
		<p class="notice notice-error">
			No se pudieron cargar los mejor calificados. Inténtalo en un momento.
		</p>
	{/await}

	{#await data.recentlyAdded}
		<AnimeShelfSkeleton title="Recién agregados" />
	{:then animes}
		<AnimeShelf
			title="Recién agregados"
			subtitle="Lo último que llegó a AniList"
			{animes}
			trackedIds={data.trackedIds}
			user={data.user}
		/>
	{:catch}
		<p class="notice notice-error">No se pudo cargar lo más reciente. Inténtalo en un momento.</p>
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
	{:catch}
		<p class="notice notice-error">No se pudieron cargar las noticias. Inténtalo en un momento.</p>
	{/await}
</div>

<style>
	.hero {
		position: relative;
		display: grid;
		grid-template-columns: minmax(320px, 5fr) 7fr;
		align-items: center;
		gap: 24px;
		margin: -40px calc(-1 * clamp(1rem, 4vw, 4rem)) 0;
		padding: 24px clamp(1rem, 4vw, 4rem) 48px;
	}

	.hero-copy {
		position: relative;
		z-index: 3;
	}

	.hero-sky {
		position: relative;
		min-height: 600px;
	}

	.hero h1 {
		margin: 0 0 20px;
		font-size: clamp(2.7rem, 5.4vw, 4.6rem);
		line-height: 1.02;
		letter-spacing: -0.04em;
	}

	.hero-sub {
		max-width: 36ch;
		margin: 0 0 28px;
		font-size: 1.15rem;
		line-height: 1.55;
		color: var(--parchment-dim);
	}

	.surprise {
		display: inline-block;
		margin-top: 18px;
		padding: 6px 2px;
		font-weight: 700;
		color: var(--stamp-mustard);
		text-underline-offset: 5px;
	}

	.shelves {
		margin-top: 24px;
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
		font-size: 0.82rem;
		color: var(--parchment-dim);
	}

	.news-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
		gap: 18px;
	}

	.notice {
		padding: 14px 16px;
		border-radius: 16px;
		background: var(--ink-800);
		font-family: var(--font-mono);
		color: var(--parchment-dim);
	}

	.notice-error {
		color: var(--stamp-red);
	}

	@media (max-width: 1100px) {
		.hero {
			grid-template-columns: 1fr;
			padding-top: 44px;
		}

		.hero-sky {
			min-height: 500px;
		}
	}
</style>
