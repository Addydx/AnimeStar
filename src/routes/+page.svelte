<script>
	import { getPopularAnime } from '$lib/services/jikan';
	import { onMount } from 'svelte';

	let animes = $state([]);
	let error = $state('');
	let loading = $state(true);

	onMount(async () => {
		try {
			animes = await getPopularAnime();
		} catch (err) {
			error = err instanceof Error ? err.message : String(err);
		} finally {
			loading = false;
		}
	});
</script>

<section class="hero">
	<span class="hero-eyebrow">Front of house</span>
	<h1>Now on the shelf</h1>
	<p class="hero-sub">
		The catalog's most checked-out titles this season, straight off the MyAnimeList charts.
	</p>
</section>

{#if loading}
	<p class="notice">Pulling the ledger…</p>
{:else if error}
	<p class="notice notice-error">Couldn't reach the charts: {error}</p>
{:else}
	<div class="shelf">
		{#each animes as anime (anime.mal_id)}
			<article class="sleeve">
				<div class="sleeve-art">
					<img src={anime.images.jpg.image_url} alt={anime.title} loading="lazy" />
					{#if anime.rank}
						<span class="rank">No. {String(anime.rank).padStart(3, '0')}</span>
					{/if}
					{#if anime.type}
						<span class="type-tag">{anime.type}</span>
					{/if}
				</div>
				<div class="sleeve-body">
					<h2><a href="/anime/{anime.mal_id}">{anime.title}</a></h2>
					<dl class="counter-strip">
						<div>
							<dt>Eps</dt>
							<dd>{anime.episodes ?? '—'}</dd>
						</div>
						<div>
							<dt>Score</dt>
							<dd>{anime.score ?? '—'}</dd>
						</div>
					</dl>
				</div>
			</article>
		{/each}
	</div>
{/if}

<style>
	.hero {
		max-width: 640px;
		margin: 0 auto 48px;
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
		font-size: 1.05rem;
		color: var(--parchment-dim);
		line-height: 1.5;
		margin: 0;
	}

	.notice {
		text-align: center;
		font-family: var(--font-mono);
		color: var(--parchment-dim);
	}

	.notice-error {
		color: var(--stamp-red);
	}

	.shelf {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
		gap: 24px;
		max-width: 1200px;
		margin: 0 auto;
	}

	.sleeve {
		background: var(--paper-100);
		border-radius: 4px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		box-shadow: 0 6px 0 var(--ink-800);
		transition: transform 0.15s;
	}

	.sleeve:hover {
		transform: translateY(-4px);
	}

	.sleeve-art {
		position: relative;
		aspect-ratio: 2 / 3;
	}

	.sleeve-art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.rank {
		position: absolute;
		top: 8px;
		left: 8px;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		background: var(--ink-900);
		color: var(--parchment);
		padding: 2px 6px;
		border-radius: 2px;
	}

	.type-tag {
		position: absolute;
		top: 8px;
		right: 8px;
		font-family: var(--font-display);
		font-size: 0.75rem;
		letter-spacing: 0.05em;
		background: var(--stamp-red);
		color: var(--parchment);
		padding: 2px 8px;
		border-radius: 2px;
		transform: rotate(3deg);
	}

	.sleeve-body {
		padding: 14px;
		display: flex;
		flex-direction: column;
		gap: 10px;
		flex: 1;
	}

	.sleeve-body h2 {
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 1rem;
		margin: 0;
		line-height: 1.3;
	}

	.sleeve-body h2 a {
		color: var(--ink-text);
		text-decoration: none;
	}

	.sleeve-body h2 a:hover {
		text-decoration: underline;
	}

	.counter-strip {
		margin: auto 0 0;
		display: flex;
		gap: 10px;
	}

	.counter-strip > div {
		background: var(--ink-900);
		border-radius: 3px;
		padding: 4px 8px;
		flex: 1;
		text-align: center;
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
		font-size: 1rem;
		color: var(--parchment);
		margin: 0;
	}
</style>
