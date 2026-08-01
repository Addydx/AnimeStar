<script>
	import AnimeCard from '$lib/components/AnimeCard.svelte';

	/** @type {{ title: string, subtitle?: string, animes: any[], trackedIds?: number[], user?: boolean }} */
	let { title, subtitle = '', animes, trackedIds = [], user = false } = $props();

	/** @type {HTMLUListElement} */
	let scroller;
	const tracked = $derived(new Set(trackedIds));

	/** @param {-1 | 1} direction */
	function scrollShelf(direction) {
		scroller?.scrollBy({
			left: direction * Math.max(280, scroller.clientWidth * 0.8),
			behavior: 'smooth'
		});
	}
</script>

<section class="shelf-section">
	<div class="shelf-heading">
		<div>
			<h2>{title}</h2>
			{#if subtitle}<p>{subtitle}</p>{/if}
		</div>
		<div class="shelf-controls" aria-label="Controles de {title}">
			<button
				type="button"
				onclick={() => scrollShelf(-1)}
				aria-label="Desplazar {title} a la izquierda">←</button
			>
			<button
				type="button"
				onclick={() => scrollShelf(1)}
				aria-label="Desplazar {title} a la derecha">→</button
			>
		</div>
	</div>

	<ul class="shelf" bind:this={scroller} aria-label={title}>
		{#each animes as anime (anime.mal_id)}
			<li>
				<AnimeCard {anime} quickAdd tracked={tracked.has(anime.mal_id)} {user} />
			</li>
		{/each}
	</ul>
</section>

<style>
	.shelf-section {
		margin-bottom: 52px;
	}

	.shelf-heading {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 20px;
		margin-bottom: 18px;
	}

	.shelf-heading h2 {
		margin: 0;
		font-size: clamp(1.55rem, 3vw, 2.15rem);
		color: var(--parchment);
	}

	.shelf-heading p {
		margin: 4px 0 0;
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: var(--parchment-dim);
	}

	.shelf-controls {
		display: flex;
		gap: 8px;
	}

	.shelf-controls button {
		width: 38px;
		height: 38px;
		border: 1px solid var(--ink-700);
		border-radius: 50%;
		background: var(--ink-800);
		font-size: 1rem;
		color: var(--parchment);
		cursor: pointer;
		transition:
			border-color 0.15s,
			color 0.15s,
			transform 0.15s;
	}

	.shelf-controls button:hover,
	.shelf-controls button:focus-visible {
		border-color: var(--stamp-mustard);
		color: var(--stamp-mustard);
		transform: translateY(-2px);
	}

	.shelf {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: clamp(160px, 17vw, 220px);
		gap: 18px;
		margin: 0;
		padding: 5px 4px 16px;
		list-style: none;
		overflow-x: auto;
		overflow-y: hidden;
		overscroll-behavior-inline: contain;
		scroll-behavior: smooth;
		scroll-snap-type: inline proximity;
		scrollbar-color: var(--ink-700) transparent;
		scrollbar-width: thin;
		-webkit-overflow-scrolling: touch;
	}

	.shelf li {
		min-width: 0;
		scroll-snap-align: start;
	}

	@media (max-width: 640px) {
		.shelf {
			grid-auto-columns: min(44vw, 185px);
			gap: 13px;
			margin-inline: -1rem;
			padding-inline: 1rem;
			scroll-padding-inline: 1rem;
		}

		.shelf-controls {
			display: none;
		}
	}
</style>
