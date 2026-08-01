<script>
	import AnimeCardSkeleton from '$lib/components/AnimeCardSkeleton.svelte';

	/** @type {{ title: string }} */
	let { title } = $props();
</script>

<section class="shelf-section" aria-label="Cargando {title}" aria-busy="true">
	<div class="shelf-heading">
		<h2>{title}</h2>
		<div class="control-skeleton" aria-hidden="true"></div>
	</div>
	<div class="shelf">
		{#each { length: 7 } as _, index (index)}
			<AnimeCardSkeleton />
		{/each}
	</div>
</section>

<style>
	.shelf-section {
		margin-bottom: 52px;
	}

	.shelf-heading {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 18px;
	}

	.shelf-heading h2 {
		margin: 0;
		font-size: clamp(1.55rem, 3vw, 2.15rem);
		color: var(--parchment);
	}

	.control-skeleton {
		width: 84px;
		height: 38px;
		border-radius: 20px;
		background: var(--ink-800);
	}

	.shelf {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: clamp(160px, 17vw, 220px);
		gap: 18px;
		overflow: hidden;
		padding: 5px 4px 16px;
	}

	@media (max-width: 640px) {
		.shelf {
			grid-auto-columns: min(44vw, 185px);
			gap: 13px;
			margin-inline: -1rem;
			padding-inline: 1rem;
		}

		.control-skeleton {
			display: none;
		}
	}
</style>
