<script>
	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();

	const DATE_FORMATTER = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long' });
</script>

<svelte:head>
	<title>Noticias — AnimeStar</title>
</svelte:head>

<div class="container">
	<header class="card-header">
		<span class="hero-eyebrow">Boletín del catálogo</span>
		<h1>Noticias</h1>
		<p>Anuncios y novedades del mundo del anime.</p>
	</header>

	{#if data.error}
		<p class="notice notice-error">No se pudieron cargar las noticias: {data.error}</p>
	{/if}

	{#if data.news.length === 0}
		<p class="notice">Todavía no hay noticias publicadas.</p>
	{:else}
		<div class="grid">
			{#each data.news as item (item.id)}
				<a class="news-card" href="/noticias/{item.id}">
					{#if item.image_url}
						<div class="news-art">
							<img src={item.image_url} alt={item.title} loading="lazy" />
						</div>
					{/if}
					<div class="news-body">
						<span class="news-date">{DATE_FORMATTER.format(new Date(item.published_at))}</span>
						<h3>{item.title}</h3>
						{#if item.summary}
							<p class="news-summary">{item.summary}</p>
						{/if}
					</div>
				</a>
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

	.news-card {
		display: flex;
		flex-direction: column;
		background: var(--paper-100);
		border-radius: 4px;
		overflow: hidden;
		text-decoration: none;
		box-shadow: 0 6px 0 var(--ink-800);
		transition:
			transform 0.15s ease,
			box-shadow 0.15s ease;
	}

	.news-card:hover {
		transform: translateY(-4px);
		box-shadow:
			0 6px 0 var(--ink-800),
			0 0 0 2px var(--color-magenta);
	}

	.news-art {
		aspect-ratio: 16 / 9;
	}

	.news-art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.news-body {
		padding: 16px;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.news-date {
		font-family: var(--font-mono);
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--stamp-teal);
	}

	.news-body h3 {
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 1.05rem;
		margin: 0;
		color: var(--ink-text);
		line-height: 1.3;
	}

	.news-summary {
		color: var(--ink-text);
		opacity: 0.75;
		font-size: 0.85rem;
		line-height: 1.5;
		margin: 0;
	}

	.notice {
		font-family: var(--font-mono);
		color: var(--parchment-dim);
	}

	.notice-error {
		color: var(--stamp-red);
	}
</style>
