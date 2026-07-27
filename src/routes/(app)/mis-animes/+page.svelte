<script>
	import { enhance } from '$app/forms';
	import { page as pageStore } from '$app/stores';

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

	function pageHref(targetPage) {
		const params = new URLSearchParams($pageStore.url.searchParams);
		params.set('page', String(targetPage));
		return `?${params.toString()}`;
	}

	let debounceTimer;
	function debouncedSubmit(event) {
		clearTimeout(debounceTimer);
		const form = event.currentTarget.form;
		debounceTimer = setTimeout(() => form?.requestSubmit(), 400);
	}
	function immediateSubmit(event) {
		clearTimeout(debounceTimer);
		event.currentTarget.form?.requestSubmit();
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
		<form method="GET" use:enhance class="filters">
			<input
				type="search"
				name="q"
				placeholder="Search the shelves…"
				value={data.query}
				oninput={debouncedSubmit}
			/>

			<div class="filter-row">
				<label>
					Genre
					<select name="genres" multiple size="4" onchange={immediateSubmit}>
						{#each data.genres as genre (genre.mal_id)}
							<option value={genre.mal_id} selected={data.selectedGenres.includes(genre.mal_id)}>
								{genre.name}
							</option>
						{/each}
					</select>
				</label>

				<div class="filter-stack">
					<label>
						Type
						<select name="type" onchange={immediateSubmit}>
							<option value="">Any</option>
							{#each data.animeTypes as t (t)}
								<option value={t} selected={data.type === t}>{t.toUpperCase()}</option>
							{/each}
						</select>
					</label>

					<label>
						Airing status
						<select name="status" onchange={immediateSubmit}>
							<option value="">Any</option>
							{#each data.airingStatuses as s (s)}
								<option value={s} selected={data.status === s}>{s}</option>
							{/each}
						</select>
					</label>

					<label>
						Sort by
						<select name="order_by" onchange={immediateSubmit}>
							<option value="">Relevance</option>
							{#each data.orderOptions as o (o.value)}
								<option value={o.value} selected={data.orderBy === o.value}>{o.label}</option>
							{/each}
						</select>
					</label>

					<label>
						Direction
						<select name="sort" onchange={immediateSubmit}>
							<option value="desc" selected={data.sort === 'desc'}>High → low</option>
							<option value="asc" selected={data.sort === 'asc'}>Low → high</option>
						</select>
					</label>

					<label>
						Min score
						<input
							type="number"
							name="min_score"
							min="1"
							max="10"
							step="0.1"
							value={data.minScore}
							oninput={debouncedSubmit}
						/>
					</label>

					<label>
						Year
						<input
							type="number"
							name="year"
							min="1917"
							max="2100"
							value={data.year}
							oninput={debouncedSubmit}
						/>
					</label>
				</div>
			</div>

			<div class="filter-actions">
				<button type="submit">Search</button>
				<a href="/mis-animes" class="clear-link">Clear filters</a>
			</div>
		</form>

		{#if data.genresError}
			<p class="notice notice-error">Genre list unavailable: {data.genresError}</p>
		{/if}
		{#if data.searchError}
			<p class="notice notice-error">Couldn't search: {data.searchError}</p>
		{/if}

		{#if data.searchResults.length > 0}
			<div class="grid">
				{#each data.searchResults as anime (anime.mal_id)}
					<div class="sleeve result-sleeve">
						<img src={anime.images.jpg.image_url} alt={anime.title} />
						<div class="sleeve-body">
							<h3><a href="/anime/{anime.mal_id}">{anime.title}</a></h3>
							<p class="meta-line">
								{anime.type ?? '—'} · {anime.year ?? '—'} · {anime.episodes ?? '?'} eps · ★ {anime.score ??
									'—'}
							</p>
							{#if anime.genres?.length}
								<div class="tags">
									{#each anime.genres.slice(0, 3) as genre (genre.mal_id)}
										<span class="tag">{genre.name}</span>
									{/each}
								</div>
							{/if}
							{#if anime.synopsis}
								<details class="synopsis-toggle">
									<summary>Synopsis</summary>
									<p>{anime.synopsis}</p>
								</details>
							{/if}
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

			{#if data.pagination}
				<nav class="pagination">
					{#if data.page > 1}
						<a href={pageHref(data.page - 1)}>← Prev</a>
					{/if}
					<span class="page-indicator">
						Page {data.pagination.current_page} of {data.pagination.last_visible_page}
					</span>
					{#if data.pagination.has_next_page}
						<a href={pageHref(data.page + 1)}>Next →</a>
					{/if}
				</nav>
			{/if}
		{:else if data.query || data.selectedGenres.length || data.type || data.status || data.orderBy || data.minScore || data.year}
			{#if !data.searchError}
				<p class="notice">No titles on the shelf match that lookup.</p>
			{/if}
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
							<h3><a href="/anime/{anime.mal_id}">{anime.title}</a></h3>
							<dl class="counter-strip">
								<div>
									<dt>Eps</dt>
									<dd>{anime.episodes ?? '—'}</dd>
								</div>
								<div>
									<dt>Score</dt>
									<dd>{anime.score ?? '—'}</dd>
								</div>
								<div>
									<dt>Year</dt>
									<dd>{anime.year ?? '—'}</dd>
								</div>
							</dl>
							{#if anime.genres?.length}
								<div class="tags">
									{#each anime.genres.slice(0, 3) as genre (genre.mal_id)}
										<span class="tag">{genre.name}</span>
									{/each}
								</div>
							{/if}
							{#if anime.synopsis}
								<details class="synopsis-toggle">
									<summary>Synopsis</summary>
									<p>{anime.synopsis}</p>
								</details>
							{/if}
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

	.filters {
		display: flex;
		flex-direction: column;
		gap: 16px;
		margin-bottom: 8px;
	}

	.filters > input[type='search'] {
		padding: 10px 14px;
		border-radius: 4px;
		border: 1px solid var(--ink-700);
		background: var(--ink-900);
		color: var(--parchment);
		font-family: var(--font-body);
	}

	.filter-row {
		display: flex;
		gap: 20px;
		flex-wrap: wrap;
	}

	.filter-stack {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
		gap: 12px;
		flex: 1;
		align-content: start;
	}

	.filters label {
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--parchment-dim);
	}

	button,
	select,
	.filters input {
		padding: 8px 12px;
		border-radius: 4px;
		border: 1px solid var(--ink-700);
		background: var(--ink-900);
		color: var(--parchment);
		font-family: var(--font-body);
		cursor: pointer;
	}

	.filters select[multiple] {
		cursor: default;
	}

	.filter-actions {
		display: flex;
		align-items: center;
		gap: 16px;
	}

	.filter-actions button {
		background: var(--stamp-mustard);
		border-color: var(--stamp-mustard);
		color: var(--ink-900);
		font-weight: 600;
	}

	.clear-link {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--parchment-dim);
		text-decoration: underline;
	}

	.clear-link:hover {
		color: var(--stamp-mustard);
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
		width: 100px;
		flex-shrink: 0;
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
		gap: 8px;
		flex: 1;
	}

	.sleeve-body h3 {
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 1rem;
		margin: 0;
		line-height: 1.3;
	}

	.sleeve-body h3 a {
		color: var(--ink-text);
		text-decoration: none;
	}

	.sleeve-body h3 a:hover {
		text-decoration: underline;
	}

	.meta-line {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--ink-text);
		opacity: 0.7;
		margin: 0;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.tag {
		font-family: var(--font-mono);
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		padding: 2px 8px;
		border-radius: 10px;
		border: 1px solid var(--stamp-teal);
		color: var(--stamp-teal);
	}

	.synopsis-toggle {
		font-size: 0.8rem;
		color: var(--ink-text);
	}

	.synopsis-toggle summary {
		cursor: pointer;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		opacity: 0.7;
	}

	.synopsis-toggle p {
		margin: 8px 0 0;
		line-height: 1.5;
		opacity: 0.85;
	}

	.counter-strip {
		display: flex;
		gap: 8px;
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
		margin-top: auto;
	}

	.already-added {
		font-size: 0.9rem;
		color: var(--stamp-teal);
		margin: 0;
	}

	.pagination {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 20px;
		margin-top: 24px;
		font-family: var(--font-mono);
	}

	.pagination a {
		color: var(--stamp-mustard);
		text-decoration: none;
		font-weight: 600;
	}

	.pagination a:hover {
		text-decoration: underline;
	}

	.page-indicator {
		color: var(--parchment-dim);
		font-size: 0.85rem;
	}

	.notice {
		font-family: var(--font-mono);
		color: var(--parchment-dim);
	}

	.notice-error {
		color: var(--stamp-red);
	}
</style>
