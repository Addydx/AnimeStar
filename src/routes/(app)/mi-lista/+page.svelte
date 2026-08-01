<script>
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import AnimeTrackerModal from '$lib/components/AnimeTrackerModal.svelte';
	import { ANIME_STATUSES } from '$lib/anime-status';

	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();

	const STATUS_LABELS = Object.fromEntries(ANIME_STATUSES.map((s) => [s.value, s.label]));

	let entries = $state(data.entries);
	$effect(() => {
		entries = data.entries;
	});

	const highlightId = $derived(Number($page.url.searchParams.get('highlight')) || null);

	/** El tab de estado por defecto es el del anime resaltado, si viene uno. */
	function initialStatus() {
		const id = Number($page.url.searchParams.get('highlight'));
		if (id) {
			const match = data.entries.find((entry) => entry.anime_id === id);
			if (match) return match.status;
		}
		return 'viendo';
	}

	let pageTab = $state('lista');
	let activeStatus = $state(initialStatus());
	let sortBy = $state('updated');

	onMount(() => {
		if (highlightId) {
			document.getElementById(`entry-${highlightId}`)?.scrollIntoView({
				behavior: 'smooth',
				block: 'center'
			});
		}
	});

	const SORTERS = {
		updated: (/** @type {any} */ a, /** @type {any} */ b) =>
			new Date(b.updated_at ?? 0).getTime() - new Date(a.updated_at ?? 0).getTime(),
		rating: (/** @type {any} */ a, /** @type {any} */ b) => (b.rating ?? -1) - (a.rating ?? -1),
		alpha: (/** @type {any} */ a, /** @type {any} */ b) =>
			a.anime_title.localeCompare(b.anime_title)
	};

	const countsByStatus = $derived.by(() => {
		const counts = { viendo: 0, completado: 0, pausa: 0, abandonado: 0 };
		for (const entry of entries) {
			if (counts[entry.status] !== undefined) counts[entry.status]++;
		}
		return counts;
	});

	const visibleEntries = $derived(
		entries.filter((entry) => entry.status === activeStatus).sort(SORTERS[sortBy])
	);

	let modalOpen = $state(false);
	/** @type {any} */
	let modalEntry = $state(null);
	let modalStartRemoveConfirm = $state(false);

	/**
	 * @param {any} entry
	 * @param {boolean} startRemoveConfirm
	 */
	function openEditModal(entry, startRemoveConfirm = false) {
		modalEntry = entry;
		modalStartRemoveConfirm = startRemoveConfirm;
		modalOpen = true;
	}

	const modalAnime = $derived(
		modalEntry
			? {
					mal_id: modalEntry.anime_id,
					title: modalEntry.anime_title,
					image: modalEntry.anime_image,
					genres: modalEntry.genres ?? [],
					episodes: modalEntry.total_episodes ?? null
				}
			: { mal_id: 0, title: '', image: '', genres: [], episodes: null }
	);

	/** @param {any} updated */
	function handleSaved(updated) {
		entries = entries.map((entry) =>
			entry.anime_id === updated.anime_id ? { ...entry, ...updated } : entry
		);
		activeStatus = updated.status;
		modalOpen = false;
	}

	function handleRemoved() {
		if (modalEntry) {
			entries = entries.filter((entry) => entry.anime_id !== modalEntry.anime_id);
		}
		modalOpen = false;
	}

	/** @param {number} watched @param {number | null} total */
	function progressPct(watched, total) {
		if (!total) return null;
		return Math.min(100, Math.round(((watched ?? 0) / total) * 100));
	}

	const maxGenreCount = $derived(data.stats.favoriteGenres[0]?.count ?? 1);
	const topGenres = $derived(data.stats.favoriteGenres.slice(0, 8));
	const maxMonthlyEpisodes = $derived(
		Math.max(...data.monthlyActivity.map((bucket) => bucket.episodes), 1)
	);
	const hasMonthlyActivity = $derived(data.monthlyActivity.some((bucket) => bucket.episodes > 0));
	const daysWatched = $derived(Math.round((data.stats.hoursWatched / 24) * 10) / 10);
</script>

<svelte:head>
	<title>Mi Lista — AnimeStar</title>
	<meta name="description" content="Gestiona tu lista de anime y revisa tus estadísticas." />
</svelte:head>

<div class="my-list">
	<header class="page-heading">
		<span class="eyebrow">Tu catálogo personal</span>
		<h1>Mi Lista</h1>
	</header>

	{#if data.error}
		<p class="notice notice-error">No pudimos cargar tu lista: {data.error}</p>
	{/if}

	{#if data.entries.length === 0}
		<section class="empty-state">
			<div class="empty-orbit" aria-hidden="true">✦</div>
			<span class="eyebrow">Tu lista está vacía</span>
			<h2>Todavía no agregaste ningún anime</h2>
			<p>
				Explora el catálogo y usa el botón "Agregar a mi lista" en la ficha de cualquier anime para
				empezar a hacer seguimiento.
			</p>
			<a href="/" class="primary-action">Explorar anime</a>
		</section>
	{:else}
		<div class="page-tabs" role="tablist" aria-label="Sección">
			<button
				type="button"
				role="tab"
				aria-selected={pageTab === 'lista'}
				class="page-tab"
				class:active={pageTab === 'lista'}
				onclick={() => (pageTab = 'lista')}>Lista</button
			>
			<button
				type="button"
				role="tab"
				aria-selected={pageTab === 'estadisticas'}
				class="page-tab"
				class:active={pageTab === 'estadisticas'}
				onclick={() => (pageTab = 'estadisticas')}>Estadísticas</button
			>
		</div>

		{#if pageTab === 'lista'}
			<div class="list-controls">
				<div class="status-tabs" role="tablist" aria-label="Estado">
					{#each ANIME_STATUSES as option (option.value)}
						<button
							type="button"
							role="tab"
							aria-selected={activeStatus === option.value}
							class="status-tab"
							class:active={activeStatus === option.value}
							onclick={() => (activeStatus = option.value)}
						>
							{option.label} ({countsByStatus[option.value]})
						</button>
					{/each}
				</div>

				<label class="sort-control">
					<span>Ordenar por</span>
					<select bind:value={sortBy}>
						<option value="updated">Actualizado recientemente</option>
						<option value="rating">Calificación</option>
						<option value="alpha">Alfabético</option>
					</select>
				</label>
			</div>

			{#if visibleEntries.length === 0}
				<p class="empty-tab">
					No tienes anime en "{STATUS_LABELS[activeStatus]}" todavía.
				</p>
			{:else}
				<div class="table-card">
					<table class="list-table">
						<thead>
							<tr>
								<th scope="col" class="col-cover"><span class="sr-only">Portada</span></th>
								<th scope="col">Título</th>
								<th scope="col">Progreso</th>
								<th scope="col">Calificación</th>
								<th scope="col"><span class="sr-only">Acciones</span></th>
							</tr>
						</thead>
						<tbody>
							{#each visibleEntries as entry (entry.anime_id)}
								{@const pct = progressPct(entry.episodes_watched, entry.total_episodes)}
								<tr
									id="entry-{entry.anime_id}"
									class="list-row"
									class:highlighted={entry.anime_id === highlightId}
								>
									<td class="col-cover">
										<a href="/anime/{entry.anime_id}">
											<img src={entry.anime_image} alt="" loading="lazy" />
										</a>
									</td>
									<td class="col-title">
										<a href="/anime/{entry.anime_id}">{entry.anime_title}</a>
									</td>
									<td class="col-progress">
										<span class="progress-label">
											{entry.episodes_watched ?? 0}{entry.total_episodes
												? ` / ${entry.total_episodes}`
												: ''}
										</span>
										{#if pct !== null}
											<div class="mini-progress-track">
												<div class="mini-progress-fill" style="width: {pct}%"></div>
											</div>
										{/if}
									</td>
									<td class="col-rating">
										{#if entry.rating}
											<span class="rating-badge">★ {entry.rating}</span>
										{:else}
											<span class="rating-empty">—</span>
										{/if}
									</td>
									<td class="col-actions">
										<button type="button" class="row-action" onclick={() => openEditModal(entry)}
											>Editar</button
										>
										<button
											type="button"
											class="row-action row-action-danger"
											onclick={() => openEditModal(entry, true)}>Quitar</button
										>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		{:else}
			<div class="stat-grid">
				<div class="stat-tile">
					<span class="stat-label">Días vistos</span>
					<strong class="stat-value">{daysWatched}</strong>
				</div>
				<div class="stat-tile">
					<span class="stat-label">Calificación promedio</span>
					<strong class="stat-value">{data.stats.averageRating ?? '—'}</strong>
					{#if data.stats.ratedCount}
						<span class="stat-sub">de {data.stats.ratedCount} calificados</span>
					{/if}
				</div>
				<div class="stat-tile">
					<span class="stat-label">Total en tu lista</span>
					<strong class="stat-value">{data.stats.total}</strong>
				</div>
				<div class="stat-tile">
					<span class="stat-label">Racha más larga</span>
					<strong class="stat-value">{data.stats.longestStreak}<small>d</small></strong>
				</div>
			</div>

			<div class="status-stat-grid">
				{#each ANIME_STATUSES as option (option.value)}
					<div class="status-stat">
						<span class="status-stat-count">{data.stats[option.value]}</span>
						<span class="status-stat-label">{option.label}</span>
					</div>
				{/each}
			</div>

			<div class="chart-row">
				<section class="chart-card">
					<h3>Géneros más vistos</h3>
					{#if topGenres.length === 0}
						<p class="chart-empty">Registra géneros para ver esta gráfica.</p>
					{:else}
						<div class="bar-list">
							{#each topGenres as genre (genre.name)}
								<div class="bar-row">
									<span class="bar-label">{genre.name}</span>
									<div class="bar-track">
										<div
											class="bar-fill genre-fill"
											style="width: {Math.round((genre.count / maxGenreCount) * 100)}%"
										></div>
									</div>
									<span class="bar-value">{genre.count}</span>
								</div>
							{/each}
						</div>
					{/if}
				</section>

				<section class="chart-card">
					<h3>Actividad por mes</h3>
					<p class="chart-caption">
						Episodios vistos según la última actualización de cada anime — es una aproximación, no
						un historial exacto.
					</p>
					{#if hasMonthlyActivity}
						<div class="month-chart">
							{#each data.monthlyActivity as bucket (bucket.key)}
								<div class="month-col">
									<span class="month-value">{bucket.episodes || ''}</span>
									<div
										class="month-bar"
										style="height: {Math.max(
											3,
											Math.round((bucket.episodes / maxMonthlyEpisodes) * 120)
										)}px"
									></div>
									<span class="month-label">{bucket.label}</span>
								</div>
							{/each}
						</div>
					{:else}
						<p class="chart-empty">Todavía no hay suficiente actividad para graficar.</p>
					{/if}
				</section>
			</div>
		{/if}
	{/if}
</div>

<AnimeTrackerModal
	open={modalOpen}
	anime={modalAnime}
	entry={modalEntry}
	startInConfirmRemove={modalStartRemoveConfirm}
	onclose={() => (modalOpen = false)}
	onsaved={handleSaved}
	onremoved={handleRemoved}
/>

<style>
	.my-list {
		width: min(1180px, 100%);
		margin: 0 auto;
	}

	.page-heading {
		margin-bottom: 22px;
	}

	.page-heading h1 {
		margin: 4px 0 0;
		font-size: clamp(2.4rem, 6vw, 4rem);
		color: var(--parchment);
	}

	.eyebrow {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.15em;
		color: var(--stamp-mustard);
	}

	.notice {
		padding: 14px 16px;
		border-radius: 5px;
		background: var(--ink-800);
		font-family: var(--font-mono);
		color: var(--parchment-dim);
		margin-bottom: 20px;
	}

	.notice-error {
		color: var(--stamp-red);
	}

	.empty-state {
		min-height: 50vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: clamp(32px, 7vw, 80px);
		border: 1px dashed var(--ink-700);
		border-radius: 12px;
		background: linear-gradient(145deg, var(--ink-800), var(--ink-900));
		text-align: center;
	}

	.empty-orbit {
		width: 84px;
		height: 84px;
		display: grid;
		place-items: center;
		margin-bottom: 24px;
		border: 1px solid var(--stamp-mustard);
		border-radius: 50%;
		font-size: 2rem;
		color: var(--stamp-mustard);
		box-shadow: 0 0 50px color-mix(in srgb, var(--stamp-red) 35%, transparent);
	}

	.empty-state h2 {
		max-width: 600px;
		margin: 10px 0;
		font-size: clamp(1.8rem, 5vw, 3rem);
		line-height: 1.1;
		color: var(--parchment);
	}

	.empty-state p {
		max-width: 520px;
		margin: 8px 0 0;
		line-height: 1.6;
		color: var(--parchment-dim);
	}

	.primary-action {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: fit-content;
		margin-top: 28px;
		padding: 12px 24px;
		border: 2px solid var(--stamp-red);
		border-radius: 999px;
		background: var(--stamp-red-dim);
		font-family: var(--font-body);
		font-weight: 700;
		color: #f4f0fb;
		text-decoration: none;
		transition: filter 0.15s ease;
	}

	.primary-action:hover,
	.primary-action:focus-visible {
		filter: brightness(1.1);
	}

	.page-tabs {
		display: flex;
		gap: 8px;
		margin-bottom: 24px;
		border-bottom: 2px solid var(--ink-800);
	}

	.page-tab {
		padding: 10px 4px;
		margin-bottom: -2px;
		border: 0;
		border-bottom: 2px solid transparent;
		background: transparent;
		font-family: var(--font-display);
		font-size: 1.3rem;
		color: var(--parchment-dim);
		cursor: pointer;
	}

	.page-tab.active {
		color: var(--parchment);
		border-bottom-color: var(--stamp-red);
	}

	.list-controls {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		flex-wrap: wrap;
		margin-bottom: 22px;
	}

	.status-tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.status-tab {
		padding: 9px 14px;
		border-radius: 999px;
		border: 1px solid var(--ink-700);
		background: transparent;
		color: var(--parchment-dim);
		font-family: var(--font-body);
		font-size: 0.82rem;
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color 0.15s,
			border-color 0.15s,
			color 0.15s;
	}

	.status-tab:hover {
		border-color: var(--stamp-mustard);
	}

	.status-tab.active {
		border-color: var(--stamp-mustard);
		background: color-mix(in srgb, var(--stamp-mustard) 20%, transparent);
		color: var(--parchment);
	}

	.sort-control {
		display: flex;
		align-items: center;
		gap: 8px;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--parchment-dim);
	}

	.sort-control select {
		padding: 7px 10px;
		border-radius: 4px;
		border: 1px solid var(--ink-700);
		background: var(--ink-900);
		color: var(--parchment);
		font-family: var(--font-body);
		font-size: 0.85rem;
	}

	.empty-tab {
		padding: 40px 20px;
		text-align: center;
		font-family: var(--font-mono);
		color: var(--parchment-dim);
	}

	.table-card {
		overflow-x: auto;
		border-radius: 8px;
		border: 1px solid var(--parchment-dim);
		background: color-mix(in srgb, var(--ink-800) 75%, var(--ink-900));
	}

	.list-table {
		width: 100%;
		border-collapse: collapse;
		min-width: 560px;
	}

	.list-table thead th {
		text-align: left;
		padding: 14px 16px;
		font-family: var(--font-mono);
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--parchment-dim);
		border-bottom: 1px solid color-mix(in srgb, var(--parchment) 18%, transparent);
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	.list-row {
		border-bottom: 1px solid color-mix(in srgb, var(--parchment) 10%, transparent);
	}

	.list-row:last-child {
		border-bottom: 0;
	}

	.list-row.highlighted {
		animation: row-highlight 2.4s ease;
	}

	@keyframes row-highlight {
		0%,
		15% {
			background: color-mix(in srgb, var(--stamp-mustard) 10%, transparent);
		}
		100% {
			background: transparent;
		}
	}

	.list-table td {
		padding: 10px 16px;
		vertical-align: middle;
	}

	.col-cover img {
		width: 42px;
		height: 58px;
		object-fit: cover;
		border-radius: 4px;
		display: block;
	}

	.col-title a {
		color: var(--parchment);
		font-weight: 600;
		text-decoration: none;
	}

	.col-title a:hover {
		color: var(--stamp-mustard);
		text-decoration: underline;
	}

	.col-progress {
		min-width: 140px;
	}

	.progress-label {
		display: block;
		margin-bottom: 4px;
		font-family: var(--font-mono);
		font-size: 0.78rem;
		color: var(--parchment-dim);
	}

	.mini-progress-track {
		width: 100%;
		height: 6px;
		border-radius: 999px;
		background: color-mix(in srgb, var(--parchment) 15%, transparent);
		overflow: hidden;
	}

	.mini-progress-fill {
		height: 100%;
		border-radius: inherit;
		background: var(--stamp-mustard);
	}

	.rating-badge {
		font-family: var(--font-mono);
		font-weight: 700;
		color: var(--stamp-mustard);
	}

	.rating-empty {
		color: var(--parchment-dim);
	}

	.col-actions {
		display: flex;
		gap: 8px;
		white-space: nowrap;
	}

	.row-action {
		padding: 7px 12px;
		border-radius: 4px;
		border: 1px solid var(--ink-700);
		background: transparent;
		color: var(--parchment);
		font-family: var(--font-body);
		font-size: 0.78rem;
		font-weight: 600;
		cursor: pointer;
		transition: border-color 0.15s;
	}

	.row-action:hover {
		border-color: var(--stamp-mustard);
	}

	.row-action-danger {
		border-color: var(--stamp-red);
		background: color-mix(in srgb, var(--stamp-red) 12%, transparent);
	}

	.stat-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
		gap: 14px;
		margin-bottom: 20px;
	}

	.stat-tile {
		display: flex;
		flex-direction: column;
		padding: 18px 20px;
		border-radius: 8px;
		border: 1px solid var(--parchment-dim);
		background: color-mix(in srgb, var(--ink-800) 75%, var(--ink-900));
	}

	.stat-label {
		font-family: var(--font-mono);
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--parchment-dim);
		margin-bottom: 6px;
	}

	.stat-value {
		font-family: var(--font-display);
		font-weight: 400;
		font-size: 2.2rem;
		color: var(--parchment);
		line-height: 1;
	}

	.stat-value small {
		font-size: 1.1rem;
		margin-left: 2px;
	}

	.stat-sub {
		margin-top: 4px;
		font-family: var(--font-mono);
		font-size: 0.68rem;
		color: var(--parchment-dim);
	}

	.status-stat-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
		gap: 12px;
		margin-bottom: 32px;
	}

	.status-stat {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 14px;
		border-radius: 8px;
		background: color-mix(in srgb, var(--ink-800) 60%, var(--ink-900));
	}

	.status-stat-count {
		font-family: var(--font-display);
		font-size: 1.8rem;
		color: var(--parchment);
	}

	.status-stat-label {
		font-family: var(--font-mono);
		font-size: 0.68rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--parchment-dim);
	}

	.chart-row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
		gap: 20px;
	}

	.chart-card {
		padding: 22px;
		border-radius: 8px;
		border: 1px solid var(--parchment-dim);
		background: color-mix(in srgb, var(--ink-800) 75%, var(--ink-900));
	}

	.chart-card h3 {
		margin: 0 0 6px;
		font-size: 1.2rem;
		color: var(--parchment);
	}

	.chart-caption {
		margin: 0 0 18px;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--parchment-dim);
		line-height: 1.5;
	}

	.chart-empty {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--parchment-dim);
	}

	.bar-list {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.bar-row {
		display: grid;
		grid-template-columns: 100px 1fr 28px;
		align-items: center;
		gap: 10px;
	}

	.bar-label {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: var(--parchment-dim);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.bar-track {
		height: 14px;
		border-radius: 4px;
		background: color-mix(in srgb, var(--parchment) 12%, transparent);
		overflow: hidden;
	}

	.bar-fill {
		height: 100%;
		border-radius: 4px 0 0 4px;
	}

	.genre-fill {
		background: var(--stamp-red);
	}

	.bar-value {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-variant-numeric: tabular-nums;
		color: var(--parchment);
		text-align: right;
	}

	.month-chart {
		display: flex;
		align-items: flex-end;
		gap: 10px;
		height: 170px;
		padding-top: 20px;
	}

	.month-col {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
	}

	.month-value {
		font-family: var(--font-mono);
		font-size: 0.68rem;
		font-variant-numeric: tabular-nums;
		color: var(--parchment);
		min-height: 1em;
	}

	.month-bar {
		width: 100%;
		max-width: 28px;
		border-radius: 4px 4px 0 0;
		background: var(--stamp-mustard);
	}

	.month-label {
		font-family: var(--font-mono);
		font-size: 0.68rem;
		text-transform: uppercase;
		color: var(--parchment-dim);
	}

	@media (max-width: 640px) {
		.list-controls {
			flex-direction: column;
			align-items: stretch;
		}

		.bar-row {
			grid-template-columns: 76px 1fr 24px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.list-row.highlighted {
			animation: none;
		}
	}
</style>
