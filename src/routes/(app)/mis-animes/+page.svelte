<script>
	import { enhance } from '$app/forms';

	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();

	const myAnimeIds = $derived(new Set(data.myAnimeList.map((item) => item.entry.animeId)));
</script>

<div class="container">
	<header>
		<h1>Mi Lista</h1>
		<p>Los animes que has añadido a tu cuenta.</p>
	</header>

	<section class="search">
		<form method="GET">
			<input type="search" name="q" placeholder="Buscar anime..." value={data.query} />
			<button type="submit">Buscar</button>
		</form>

		{#if data.searchError}
			<p class="empty">Error buscando: {data.searchError}</p>
		{/if}

		{#if data.searchResults.length > 0}
			<div class="grid">
				{#each data.searchResults as anime (anime.mal_id)}
					<div class="anime-card search-card">
						<img src={anime.images.jpg.image_url} alt={anime.title} />
						<div class="content">
							<h3>{anime.title}</h3>
							{#if myAnimeIds.has(anime.mal_id)}
								<p class="already-added">Ya está en tu lista</p>
							{:else}
								<form method="POST" action="?/add" use:enhance>
									<input type="hidden" name="animeId" value={anime.mal_id} />
									<select name="status">
										{#each data.statuses as status (status.value)}
											<option value={status.value}>{status.label}</option>
										{/each}
									</select>
									<button type="submit">Añadir</button>
								</form>
							{/if}
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</section>

	{#if data.errors?.length}
		<p class="empty">
			Failed to load {data.errors.length} anime(s): {data.errors.map((e) => e.id).join(', ')}
		</p>
	{/if}

	{#if data.myAnimeList.length === 0}
		<p class="empty">Tu lista está vacía. Busca un anime arriba para añadirlo.</p>
	{:else}
		<div class="grid">
			{#each data.myAnimeList as { entry, anime } (entry.id)}
				<div class="anime-card">
					<img src={anime.images.jpg.image_url} alt={anime.title} />
					<div class="content">
						<h3>{anime.title}</h3>
						<div class="entry-actions">
							<form method="POST" action="?/updateStatus" use:enhance>
								<input type="hidden" name="entryId" value={entry.id} />
								<select
									name="status"
									value={entry.status}
									onchange={(e) => e.currentTarget.form?.requestSubmit()}
								>
									{#each data.statuses as status (status.value)}
										<option value={status.value}>{status.label}</option>
									{/each}
								</select>
								<button type="submit">Guardar</button>
							</form>
							<form method="POST" action="?/remove" use:enhance>
								<input type="hidden" name="entryId" value={entry.id} />
								<button type="submit" class="remove">Eliminar</button>
							</form>
						</div>
					</div>
				</div>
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

	.search {
		margin-bottom: 40px;
	}

	.search form {
		display: flex;
		gap: 10px;
		justify-content: center;
		margin-bottom: 20px;
	}

	.search input[type='search'] {
		padding: 8px 12px;
		border-radius: 6px;
		border: 1px solid #313244;
		background: #1e1e2e;
		color: #cdd6f4;
	}

	button,
	select {
		padding: 8px 12px;
		border-radius: 6px;
		border: 1px solid #313244;
		background: #313244;
		color: #cdd6f4;
		cursor: pointer;
	}

	button:hover {
		background: #45475a;
	}

	button.remove {
		background: #45283a;
		border-color: #f38ba8;
		color: #f38ba8;
	}

	button.remove:hover {
		background: #5a3448;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
		gap: 30px;
	}

	.anime-card {
		background: #1e1e2e;
		border-radius: 12px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		color: #cdd6f4;
	}

	.anime-card img {
		width: 100%;
		height: 250px;
		object-fit: cover;
	}

	.anime-card .content {
		padding: 16px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.anime-card h3 {
		margin: 0;
		font-size: 1.1rem;
		color: #89b4fa;
	}

	.entry-actions {
		display: flex;
		gap: 10px;
		align-items: center;
	}

	.already-added {
		font-size: 0.9rem;
		color: #a6e3a1;
	}

	.empty {
		text-align: center;
		color: #f38ba8;
		font-size: 1.2rem;
		margin-top: 20px;
	}
</style>
