<script>
	/** @type {{ item: { title: string, summary: string, link: string, pubDate: string, category: string | null, image: string | null } }} */
	let { item } = $props();

	const DATE_FORMATTER = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' });
	const dateLabel = $derived.by(() => {
		const date = new Date(item.pubDate);
		return Number.isNaN(date.getTime()) ? '' : DATE_FORMATTER.format(date);
	});
</script>

<a class="news-card" href={item.link} target="_blank" rel="noopener noreferrer">
	<div class="art">
		{#if item.image}
			<img src={item.image} alt="" loading="lazy" />
		{:else}
			<div class="art-placeholder" aria-hidden="true">
				<svg viewBox="0 0 24 24" fill="none">
					<path
						stroke="currentColor"
						stroke-width="1.4"
						stroke-linecap="round"
						stroke-linejoin="round"
						d="M4 6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v12a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2V6Z"
					/>
					<path
						stroke="currentColor"
						stroke-width="1.4"
						stroke-linecap="round"
						stroke-linejoin="round"
						d="M17 4a2 2 0 0 1 2 2v13a1 1 0 0 0 1 1"
					/>
					<path
						stroke="currentColor"
						stroke-width="1.4"
						stroke-linecap="round"
						d="M7.5 8h6M7.5 11h6M7.5 14h3.5"
					/>
				</svg>
			</div>
		{/if}
		{#if item.category}
			<span class="status-pill">{item.category}</span>
		{/if}
	</div>
	<div class="body">
		<h3>{item.title}</h3>
		<p class="meta">{dateLabel}{dateLabel ? ' · ' : ''}Leer en MyAnimeList ↗</p>
	</div>
</a>

<style>
	.news-card {
		background: var(--paper-100);
		border-radius: 4px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		text-decoration: none;
		box-shadow: 0 6px 0 var(--ink-800);
		transition:
			transform 0.15s ease,
			box-shadow 0.15s ease;
	}

	.news-card:hover,
	.news-card:focus-visible {
		transform: translateY(-4px);
		box-shadow:
			0 6px 0 var(--ink-800),
			0 0 0 2px var(--color-magenta);
	}

	.art {
		position: relative;
		aspect-ratio: 3 / 2;
	}

	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		background: var(--ink-800);
	}

	.art-placeholder {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		background: repeating-linear-gradient(
			135deg,
			var(--color-purple) 0,
			var(--color-purple) 10px,
			var(--color-magenta) 10px,
			var(--color-magenta) 20px
		);
		color: var(--color-lavender);
	}

	.art-placeholder svg {
		width: 30%;
		height: 30%;
	}

	.status-pill {
		position: absolute;
		top: 8px;
		left: 8px;
		font-family: var(--font-mono);
		font-size: 0.62rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		padding: 2px 8px;
		border-radius: 10px;
		background: var(--ink-900);
		color: var(--stamp-mustard);
		border: 1px solid var(--stamp-mustard);
	}

	.body {
		padding: 12px 14px;
		display: flex;
		flex-direction: column;
		gap: 6px;
		flex: 1;
	}

	.body h3 {
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 0.95rem;
		margin: 0;
		line-height: 1.3;
		color: var(--ink-text);
		display: -webkit-box;
		line-clamp: 2;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.meta {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--ink-text);
		opacity: 0.7;
		margin: 0;
	}
</style>
