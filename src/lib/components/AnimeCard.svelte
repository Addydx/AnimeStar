<script>
	/** @type {{ anime: any }} */
	let { anime } = $props();

	const STATUS_TONE = {
		'Currently Airing': { label: 'Emitiendo', tone: 'live' },
		'Finished Airing': { label: 'Finalizado', tone: 'done' },
		'Not yet aired': { label: 'Próximamente', tone: 'soon' }
	};

	const status = $derived(STATUS_TONE[anime.status] ?? null);
	const image = $derived(
		anime.images?.jpg?.image_url ?? anime.images?.jpg?.large_image_url ?? ''
	);
	const meta = $derived(
		[anime.type, anime.episodes ? `${anime.episodes} ep` : null].filter(Boolean).join(' · ')
	);
</script>

<article class="anime-card">
	<a class="art" href="/anime/{anime.mal_id}" aria-label={anime.title}>
		<img src={image} alt={anime.title} loading="lazy" />
		{#if status}
			<span class="status-pill status-{status.tone}">{status.label}</span>
		{/if}
		{#if anime.score}
			<span class="score">★ {anime.score}</span>
		{/if}
	</a>
	<div class="body">
		<h3><a href="/anime/{anime.mal_id}">{anime.title}</a></h3>
		{#if meta}
			<p class="meta">{meta}</p>
		{/if}
	</div>
</article>

<style>
	.anime-card {
		background: var(--paper-100);
		border-radius: 4px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		box-shadow: 0 6px 0 var(--ink-800);
		transition:
			transform 0.15s ease,
			box-shadow 0.15s ease;
	}

	.anime-card:hover,
	.anime-card:focus-within {
		transform: translateY(-4px);
		box-shadow:
			0 6px 0 var(--ink-800),
			0 0 0 2px var(--color-magenta);
	}

	.art {
		position: relative;
		display: block;
		aspect-ratio: 2 / 3;
	}

	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		background: var(--ink-800);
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
	}

	.status-live {
		background: var(--color-magenta);
		color: var(--parchment);
	}

	.status-done {
		background: var(--ink-800);
		color: var(--parchment-dim);
	}

	.status-soon {
		border: 1px solid var(--stamp-teal);
		color: var(--stamp-teal);
	}

	.score {
		position: absolute;
		top: 8px;
		right: 8px;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		background: var(--ink-900);
		color: var(--color-purple);
		padding: 2px 6px;
		border-radius: 2px;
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
	}

	.body h3 a {
		color: var(--ink-text);
		text-decoration: none;
	}

	.body h3 a:hover {
		color: var(--color-purple);
		text-decoration: underline;
	}

	.meta {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--ink-text);
		opacity: 0.6;
		margin: 0;
	}
</style>
