<script>
	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();

	const anime = $derived(data.anime);
</script>

<svelte:head>
	<title>{anime.title} — AnimeStar</title>
</svelte:head>

<div class="detail">
	<a href="/" class="back">‹ Back to the shelf</a>

	<div class="record">
		<div class="art">
			<img src={anime.images.jpg.large_image_url ?? anime.images.jpg.image_url} alt={anime.title} />
			{#if anime.type}
				<span class="type-tag">{anime.type}</span>
			{/if}
		</div>

		<div class="body">
			<span class="hero-eyebrow">Catalog record</span>
			<h1>{anime.title}</h1>
			{#if anime.title_japanese}
				<p class="subtitle">{anime.title_japanese}</p>
			{/if}

			<dl class="counter-strip">
				<div>
					<dt>Eps</dt>
					<dd>{anime.episodes ?? '—'}</dd>
				</div>
				<div>
					<dt>Score</dt>
					<dd>{anime.score ?? '—'}</dd>
				</div>
				<div>
					<dt>Year</dt>
					<dd>{anime.year ?? '—'}</dd>
				</div>
				<div>
					<dt>Status</dt>
					<dd class="status-text">{anime.status ?? '—'}</dd>
				</div>
			</dl>

			{#if anime.genres?.length}
				<div class="tags">
					{#each anime.genres as genre (genre.mal_id)}
						<span class="tag">{genre.name}</span>
					{/each}
					{#each anime.themes ?? [] as theme (theme.mal_id)}
						<span class="tag tag-theme">{theme.name}</span>
					{/each}
				</div>
			{/if}

			<p class="synopsis">{anime.synopsis ?? 'No synopsis on file.'}</p>

			{#if anime.trailer?.embed_url}
				<div class="trailer">
					<iframe
						src={anime.trailer.embed_url}
						title="{anime.title} trailer"
						loading="lazy"
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
						allowfullscreen
					></iframe>
				</div>
			{/if}

			<dl class="meta">
				{#if anime.studios?.length}
					<div>
						<dt>Studio</dt>
						<dd>{anime.studios.map((s) => s.name).join(', ')}</dd>
					</div>
				{/if}
				{#if anime.source}
					<div>
						<dt>Source</dt>
						<dd>{anime.source}</dd>
					</div>
				{/if}
				{#if anime.rating}
					<div>
						<dt>Rating</dt>
						<dd>{anime.rating}</dd>
					</div>
				{/if}
				{#if anime.duration}
					<div>
						<dt>Duration</dt>
						<dd>{anime.duration}</dd>
					</div>
				{/if}
			</dl>

			<div class="actions">
				<a class="add-link" href="/mis-animes?q={encodeURIComponent(anime.title)}"
					>Find in My Catalog Card →</a
				>
				<a class="mal-link" href={anime.url} target="_blank" rel="noopener noreferrer"
					>View on MyAnimeList</a
				>
			</div>
		</div>
	</div>
</div>

<style>
	.detail {
		max-width: 960px;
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

	.record {
		display: grid;
		grid-template-columns: minmax(220px, 280px) 1fr;
		gap: 32px;
		background: var(--paper-100);
		border-radius: 6px;
		padding: 28px;
		box-shadow: 0 8px 0 var(--ink-800);
	}

	.art {
		position: relative;
	}

	.art img {
		width: 100%;
		border-radius: 4px;
		display: block;
	}

	.type-tag {
		position: absolute;
		top: 10px;
		right: 10px;
		font-family: var(--font-display);
		font-size: 0.8rem;
		letter-spacing: 0.05em;
		background: var(--stamp-red);
		color: var(--parchment);
		padding: 3px 10px;
		border-radius: 2px;
		transform: rotate(3deg);
	}

	.hero-eyebrow {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--stamp-mustard);
	}

	.body h1 {
		font-size: 2.4rem;
		margin: 8px 0 4px;
		color: var(--ink-text);
		line-height: 1.1;
	}

	.subtitle {
		color: var(--ink-text);
		opacity: 0.6;
		margin: 0 0 16px;
	}

	.counter-strip {
		display: flex;
		gap: 10px;
		margin: 16px 0;
		flex-wrap: wrap;
	}

	.counter-strip > div {
		background: var(--ink-900);
		border-radius: 3px;
		padding: 6px 12px;
		text-align: center;
		min-width: 64px;
	}

	.counter-strip dt {
		font-family: var(--font-mono);
		font-size: 0.6rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--stamp-mustard);
	}

	.counter-strip dd {
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
		font-size: 1.1rem;
		color: var(--parchment);
		margin: 0;
		text-transform: capitalize;
	}

	.status-text {
		font-size: 0.75rem !important;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 20px;
	}

	.tag {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		padding: 3px 10px;
		border-radius: 12px;
		border: 1px solid var(--stamp-teal);
		color: var(--stamp-teal);
	}

	.tag-theme {
		border-color: var(--ink-text);
		color: var(--ink-text);
		opacity: 0.7;
	}

	.synopsis {
		color: var(--ink-text);
		line-height: 1.6;
		margin-bottom: 20px;
	}

	.trailer {
		position: relative;
		width: 100%;
		aspect-ratio: 16 / 9;
		margin-bottom: 20px;
		border-radius: 4px;
		overflow: hidden;
		box-shadow: 0 0 0 2px var(--color-purple);
	}

	.trailer iframe {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
	}

	.meta {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
		gap: 12px;
		margin: 0 0 24px;
	}

	.meta dt {
		font-family: var(--font-mono);
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--ink-text);
		opacity: 0.5;
	}

	.meta dd {
		margin: 2px 0 0;
		color: var(--ink-text);
		font-weight: 600;
	}

	.actions {
		display: flex;
		gap: 16px;
		flex-wrap: wrap;
	}

	.add-link,
	.mal-link {
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 0.9rem;
		text-decoration: none;
		padding: 10px 16px;
		border-radius: 4px;
	}

	.add-link {
		background: var(--stamp-mustard);
		color: var(--ink-900);
	}

	.mal-link {
		border: 1px solid var(--ink-text);
		color: var(--ink-text);
	}

	.add-link:hover,
	.mal-link:hover {
		filter: brightness(1.08);
	}

	@media (max-width: 640px) {
		.record {
			grid-template-columns: 1fr;
		}
	}
</style>
