<script>
	/** @type {{ item: { title: string, summary: string, link: string, pubDate: string } }} */
	let { item } = $props();

	const DATE_FORMATTER = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long' });
	const dateLabel = $derived.by(() => {
		const date = new Date(item.pubDate);
		return Number.isNaN(date.getTime()) ? '' : DATE_FORMATTER.format(date);
	});
</script>

<a class="news-card" href={item.link} target="_blank" rel="noopener noreferrer">
	<div class="news-art" aria-hidden="true">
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
	<div class="news-body">
		{#if dateLabel}
			<span class="news-date">{dateLabel}</span>
		{/if}
		<h3>{item.title}</h3>
		{#if item.summary}
			<p class="news-summary">{item.summary}</p>
		{/if}
		<span class="news-link">Leer en ANN ↗</span>
	</div>
</a>

<style>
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

	.news-card:hover,
	.news-card:focus-visible {
		transform: translateY(-4px);
		box-shadow:
			0 6px 0 var(--ink-800),
			0 0 0 2px var(--color-magenta);
	}

	.news-art {
		aspect-ratio: 16 / 9;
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
		opacity: 0.9;
	}

	.news-art svg {
		width: 34%;
		height: 34%;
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
		display: -webkit-box;
		line-clamp: 2;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.news-summary {
		color: var(--ink-text);
		opacity: 0.75;
		font-size: 0.85rem;
		line-height: 1.5;
		margin: 0;
		display: -webkit-box;
		line-clamp: 3;
		-webkit-line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.news-link {
		margin-top: 4px;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--stamp-red);
	}
</style>
