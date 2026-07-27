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

<h1 class="title">Animes populares</h1>
{#if loading}
	<p class="status">Cargando...</p>
{:else if error}
	<p class="status error">No se pudo cargar el anime popular: {error}</p>
{:else}
	<div class="grid-container">
		{#each animes as anime}
			<div class="card">
				<img src={anime.images.jpg.image_url} alt={anime.title} />
				<h2 class="anime-title">{anime.title}</h2>
			</div>
		{/each}
	</div>
{/if}

<style>
	.title {
		text-align: center;
		color: blueviolet;
	}

	.grid-container {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
	}

	.card {
		background: white;
	}

	.status {
		text-align: center;
	}

	.status.error {
		color: #f38ba8;
	}
</style>
