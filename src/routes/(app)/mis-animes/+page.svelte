<script>
	import { enhance } from '$app/forms';

	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();

	const myAnimeIds = $derived(new Set(data.myAnimeList.map((item) => item.entry.animeId)));

	const STAMP_CLASS = {
		watching: 'stamp-red',
		completed: 'stamp-teal',
		plan_to_watch: 'stamp-mustard'
	};

	function statusLabel(value) {
		return data.statuses.find((s) => s.value === value)?.label ?? value;
	}
</script>

<div class="container">
	<header class="card-header">
		<span class="hero-eyebrow">Member since today</span>
		<h1>My Catalog Card</h1>
		<p>Titles checked out under your name.</p>
	</header>

	<section class="lookup">
		<h2 class="lookup-title">Card catalog lookup</h2>
		<form method="GET" class="lookup-form">
			<input type="search" name="q" placeholder="Search the shelves…" value={data.query} />
			<button type="submit">Search</button>
		</form>

		{#if data.searchError}
			<p class="notice notice-error">Couldn't search: {data.searchError}</p>
		{/if}

		{#if data.searchResults.length > 0}
			<div class="grid">
				{#each data.searchResults as anime (anime.mal_id)}
					<div class="sleeve result-sleeve">
						<img src={anime.images.jpg.image_url} alt={anime.title} />
						<div class="sleeve-body">
							<h3>{anime.title}</h3>
							{#if myAnimeIds.has(anime.mal_id)}
								<p class="already-added">✓ Already checked out</p>
							{:else}
								<form method="POST" action="?/add" use:enhance class="inline-form">
									<input type="hidden" name="animeId" value={anime.mal_id} />
									<select name="status">
										{#each data.statuses as status (status.value)}
											<option value={status.value}>{status.label}</option>
										{/each}
									</select>
									<button type="submit">Check out</button>
								</form>
							{/if}
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</section>

	{#if data.errors?.length}
		<p class="notice notice-error">
			{data.errors.length} title(s) failed to load from the catalog: {data.errors
				.map((e) => e.id)
				.join(', ')}
		</p>
	{/if}

	<section>
		<h2 class="lookup-title">On your card</h2>
		{#if data.myAnimeList.length === 0}
			<p class="notice">Nothing checked out yet — search the shelves above to add a title.</p>
		{:else}
			<div class="grid">
				{#each data.myAnimeList as { entry, anime } (entry.id)}
					<div class="sleeve">
						<div class="sleeve-art">
							<img src={anime.images.jpg.image_url} alt={anime.title} />
							<span class="stamp {STAMP_CLASS[entry.status] ?? 'stamp-mustard'}">
								{statusLabel(entry.status)}
							</span>
						</div>
						<div class="sleeve-body">
							<h3>{anime.title}</h3>
							<div class="entry-actions">
								<form method="POST" action="?/updateStatus" use:enhance class="inline-form">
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
									<button type="submit">Save</button>
								</form>
								<form method="POST" action="?/remove" use:enhance>
									<input type="hidden" name="entryId" value={entry.id} />
									<button type="submit" class="return">Return</button>
								</form>
							</div>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</section>
</div>

<style>
	.container {
		max-width: 1200px;
		margin: 0 auto;
	}

	.card-header {
		text-align: center;
		margin-bottom: 40px;
	}

	.hero-eyebrow {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--stamp-mustard);
	}

	.card-header h1 {
		font-size: 3rem;
		margin: 8px 0 6px;
		color: var(--parchment);
	}

	.card-header p {
		color: var(--parchment-dim);
		margin: 0;
	}

	.lookup {
		background: var(--ink-800);
		border: 1px dashed var(--parchment-dim);
		border-radius: 6px;
		padding: 24px;
		margin-bottom: 44px;
	}

	.lookup-title {
		font-size: 1.4rem;
		margin: 0 0 16px;
		color: var(--parchment);
	}

	.lookup-form {
		display: flex;
		gap: 10px;
		margin-bottom: 8px;
	}

	.lookup-form input[type='search'] {
		flex: 1;
		padding: 10px 14px;
		border-radius: 4px;
		border: 1px solid var(--ink-700);
		background: var(--ink-900);
		color: var(--parchment);
		font-family: var(--font-body);
	}

	button,
	select {
		padding: 8px 12px;
		border-radius: 4px;
		border: 1px solid var(--ink-700);
		background: var(--ink-900);
		color: var(--parchment);
		font-family: var(--font-body);
		cursor: pointer;
	}

	.lookup-form button {
		background: var(--stamp-mustard);
		border-color: var(--stamp-mustard);
		color: var(--ink-900);
		font-weight: 600;
	}

	button:hover {
		filter: brightness(1.1);
	}

	.return {
		background: transparent;
		border-color: var(--stamp-red);
		color: var(--stamp-red);
	}

	.return:hover {
		background: var(--stamp-red);
		color: var(--parchment);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
		gap: 24px;
	}

	.sleeve {
		background: var(--paper-100);
		border-radius: 4px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		box-shadow: 0 6px 0 var(--ink-800);
	}

	.result-sleeve {
		flex-direction: row;
		align-items: stretch;
	}

	.result-sleeve img {
		width: 90px;
		object-fit: cover;
	}

	.sleeve-art {
		position: relative;
	}

	.sleeve-art img {
		width: 100%;
		height: 220px;
		object-fit: cover;
		display: block;
	}

	.stamp {
		position: absolute;
		top: 14px;
		right: 10px;
		font-family: var(--font-display);
		font-size: 0.85rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		padding: 3px 14px;
		color: var(--parchment);
		border: 2px solid currentColor;
		border-radius: 2px;
		transform: rotate(8deg);
		background: var(--ink-900);
		box-shadow: 0 0 0 2px var(--ink-900);
	}

	.stamp-red {
		color: var(--stamp-red);
	}

	.stamp-teal {
		color: var(--stamp-teal);
	}

	.stamp-mustard {
		color: var(--stamp-mustard);
	}

	.sleeve-body {
		padding: 14px;
		display: flex;
		flex-direction: column;
		gap: 10px;
		flex: 1;
		justify-content: space-between;
	}

	.sleeve-body h3 {
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 1rem;
		color: var(--ink-text);
		margin: 0;
		line-height: 1.3;
	}

	.inline-form {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
	}

	.inline-form select,
	.inline-form button {
		font-size: 0.85rem;
		padding: 6px 10px;
	}

	.entry-actions {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.already-added {
		font-size: 0.9rem;
		color: var(--stamp-teal);
		margin: 0;
	}

	.notice {
		font-family: var(--font-mono);
		color: var(--parchment-dim);
	}

	.notice-error {
		color: var(--stamp-red);
	}
</style>
