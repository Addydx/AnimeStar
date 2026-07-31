<script>
	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();

	const item = $derived(data.item);
	const dateLabel = $derived(new Intl.DateTimeFormat('es-ES', { dateStyle: 'long' }).format(new Date(item.published_at)));
</script>

<svelte:head>
	<title>{item.title} — Noticias — AnimeStar</title>
</svelte:head>

<div class="article">
	<a href="/noticias" class="back">‹ Volver a noticias</a>

	<header class="article-header">
		<span class="article-date">{dateLabel}</span>
		<h1>{item.title}</h1>
		{#if item.summary}
			<p class="article-summary">{item.summary}</p>
		{/if}
	</header>

	{#if item.image_url}
		<div class="article-art">
			<img src={item.image_url} alt={item.title} />
		</div>
	{/if}

	{#if item.content}
		<p class="article-content">{item.content}</p>
	{/if}
</div>

<style>
	.article {
		width: 100%;
		max-width: 72ch;
		margin: 0 auto;
	}

	.back {
		display: inline-block;
		color: var(--parchment-dim);
		text-decoration: none;
		font-family: var(--font-mono);
		font-size: 0.85rem;
		margin-bottom: 24px;
	}

	.back:hover {
		color: var(--stamp-mustard);
	}

	.article-header {
		margin-bottom: 24px;
	}

	.article-date {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--stamp-mustard);
	}

	.article-header h1 {
		font-size: 2.4rem;
		margin: 8px 0 12px;
		color: var(--parchment);
		line-height: 1.15;
	}

	.article-summary {
		color: var(--parchment-dim);
		font-size: 1.05rem;
		line-height: 1.6;
		margin: 0;
	}

	.article-art {
		border-radius: 6px;
		overflow: hidden;
		margin-bottom: 24px;
		box-shadow: 0 8px 0 var(--ink-800);
	}

	.article-art img {
		width: 100%;
		display: block;
	}

	.article-content {
		color: var(--parchment);
		line-height: 1.7;
		white-space: pre-wrap;
		overflow-wrap: break-word;
	}
</style>
