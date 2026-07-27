<script>
	import AnimeCard from '$lib/components/AnimeCard.svelte';

	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();
</script>

<div class="container">
	<header>
		<h1>My Anime List</h1>
		<p>A collection of animes I've watched.</p>
	</header>

	{#if data.errors?.length}
		<p class="empty">
			Failed to load {data.errors.length} anime(s): {data.errors.map((e) => e.id).join(', ')}
		</p>
	{/if}

	{#if data.animes.length === 0}
		<p class="empty">No animes found. Add some IDs to <code>src/lib/data/my_animes.json</code>!</p>
	{:else}
		<div class="grid">
			{#each data.animes as anime (anime.mal_id)}
				<AnimeCard {anime} />
			{/each}
		</div>
	{/if}
</div>

<style>
	.container {
		max-width: 1200px;
		margin: 0 auto;
		padding: 40px 20px;
	}

	header {
		text-align: center;
		margin-bottom: 40px;
	}

	h1 {
		font-size: 3rem;
		color: #cdd6f4;
		margin-bottom: 10px;
	}

	p {
		color: #a6adc8;
		font-size: 1.2rem;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
		gap: 30px;
	}

	.empty {
		text-align: center;
		color: #f38ba8;
		font-size: 1.2rem;
		margin-top: 50px;
	}

	code {
		background: #313244;
		padding: 4px 8px;
		border-radius: 4px;
		font-family: monospace;
	}
</style>
