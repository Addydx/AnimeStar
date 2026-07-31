<script>
	import NewsCard from '$lib/components/NewsCard.svelte';

	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();
</script>

<svelte:head>
	<title>Novedades — AnimeStar</title>
</svelte:head>

<div class="container">
	<header class="card-header">
		<span class="hero-eyebrow">En vivo desde Anime News Network</span>
		<h1>Novedades</h1>
		<p>Lo último de la industria, directo del RSS de ANN.</p>
	</header>

	{#if data.error}
		<p class="notice notice-error">
			No se pudieron cargar las novedades: {data.error}. Intenta de nuevo más tarde.
		</p>
	{:else if data.news.length === 0}
		<p class="notice">No hay novedades disponibles por ahora.</p>
	{:else}
		<div class="grid">
			{#each data.news as item (item.id)}
				<NewsCard {item} />
			{/each}
		</div>
	{/if}
</div>

<style>
	.container {
		width: 100%;
	}

	.card-header {
		text-align: center;
		margin-bottom: 40px;
	}

	.hero-eyebrow {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--stamp-mustard);
	}

	.card-header h1 {
		font-size: 3rem;
		margin: 8px 0 6px;
		color: var(--parchment);
	}

	.card-header p {
		color: var(--parchment-dim);
		margin: 0;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 24px;
	}

	.notice {
		font-family: var(--font-mono);
		color: var(--parchment-dim);
	}

	.notice-error {
		color: var(--stamp-red);
	}
</style>
