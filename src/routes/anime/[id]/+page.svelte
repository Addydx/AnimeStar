<script>
	import { onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import AnimeCard from '$lib/components/AnimeCard.svelte';
	import CommentThread from '$lib/components/CommentThread.svelte';
	import { ANIME_STATUSES } from '$lib/anime-status';

	/** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
	let { data, form } = $props();

	const anime = $derived(data.anime);
	const characters = $derived(data.characters ?? []);
	const nextAiringEpisode = $derived(data.nextAiringEpisode);
	const recommendations = $derived(data.recommendations ?? []);
	const comments = $derived(data.comments ?? []);
	const user = $derived(data.user);

	const STATUS_LABELS = Object.fromEntries(ANIME_STATUSES.map((s) => [s.value, s.label]));

	let newComment = $state('');

	let trackerEntry = $state(data.trackerEntry);
	let addingToList = $state(false);
	let ctaPulsing = $state(false);

	// data.trackerEntry solo cambia cuando el load() vuelve a correr (p.ej. al
	// navegar a otro anime); sincronizamos el estado local con eso.
	$effect(() => {
		trackerEntry = data.trackerEntry;
	});

	function pulseCta() {
		ctaPulsing = true;
		setTimeout(() => {
			ctaPulsing = false;
		}, 500);
	}

	function goToMyList() {
		goto(`/mi-lista?highlight=${anime.mal_id}`);
	}

	/** Ya está en la lista: el clic solo confirma visualmente y navega. */
	function handleTrackedClick() {
		pulseCta();
		setTimeout(goToMyList, 260);
	}

	const CHARACTER_ROLE_LABELS = {
		MAIN: 'Principal',
		SUPPORTING: 'Secundario',
		BACKGROUND: 'Aparición'
	};
	function roleLabel(role) {
		return CHARACTER_ROLE_LABELS[role] ?? role;
	}

	let now = $state(Date.now());

	onMount(() => {
		const interval = setInterval(() => {
			now = Date.now();
		}, 1000);
		return () => clearInterval(interval);
	});

	const countdown = $derived.by(() => {
		if (!nextAiringEpisode) return null;
		const secondsLeft = nextAiringEpisode.airingAt * 1000 - now;
		if (secondsLeft <= 0) return '00:00:00';
		const totalSeconds = Math.floor(secondsLeft / 1000);
		const days = Math.floor(totalSeconds / 86400);
		const hours = Math.floor((totalSeconds % 86400) / 3600);
		const minutes = Math.floor((totalSeconds % 3600) / 60);
		const seconds = totalSeconds % 60;
		const pad = (n) => String(n).padStart(2, '0');
		return days > 0
			? `${days}d ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
			: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
	});
</script>

<svelte:head>
	<title>{anime.title} — AnimeStar</title>
</svelte:head>

<div class="detail">
	<a href="/" class="back">‹ Volver al catálogo</a>

	<div class="record">
		<div class="art">
			<img src={anime.images.jpg.large_image_url ?? anime.images.jpg.image_url} alt={anime.title} />
			{#if anime.type}
				<span class="type-tag">{anime.type}</span>
			{/if}
		</div>

		<div class="body">
			<span class="hero-eyebrow">Ficha del catálogo</span>
			<h1>{anime.title}</h1>
			{#if anime.title_japanese}
				<p class="subtitle">{anime.title_japanese}</p>
			{/if}

			{#snippet bookmarkIcon(filled)}
				<svg
					class="bookmark-icon"
					viewBox="0 0 24 24"
					fill={filled ? 'currentColor' : 'none'}
					aria-hidden="true"
				>
					<path
						d="M6 3.5C6 2.67157 6.67157 2 7.5 2H16.5C17.3284 2 18 2.67157 18 3.5V21L12 17L6 21V3.5Z"
						stroke="currentColor"
						stroke-width="1.8"
						stroke-linejoin="round"
						stroke-linecap="round"
					/>
				</svg>
			{/snippet}

			{#if user}
				{#if trackerEntry}
					<button
						type="button"
						class="tracker-cta tracked"
						class:pulse={ctaPulsing}
						onclick={handleTrackedClick}
					>
						{@render bookmarkIcon(true)}
						<span>En mi lista — {STATUS_LABELS[trackerEntry.status] ?? trackerEntry.status}</span>
					</button>
				{:else}
					<form
						method="POST"
						action="?/saveTracker"
						use:enhance={() => {
							addingToList = true;
							return async ({ result }) => {
								addingToList = false;
								if (result.type === 'success' && result.data?.entry) {
									trackerEntry = result.data.entry;
									pulseCta();
									setTimeout(goToMyList, 420);
								}
							};
						}}
					>
						<input type="hidden" name="animeId" value={anime.mal_id} />
						<input type="hidden" name="animeTitle" value={anime.title} />
						<input type="hidden" name="animeImage" value={anime.images.jpg.image_url ?? ''} />
						<input
							type="hidden"
							name="genres"
							value={JSON.stringify((anime.genres ?? []).map((genre) => genre.name))}
						/>
						<input type="hidden" name="totalEpisodes" value={anime.episodes ?? ''} />
						<input type="hidden" name="status" value="viendo" />
						<input type="hidden" name="episodesWatched" value="0" />
						<input type="hidden" name="rating" value="0" />
						<button
							type="submit"
							class="tracker-cta"
							class:pulse={ctaPulsing}
							disabled={addingToList}
						>
							{@render bookmarkIcon(ctaPulsing)}
							<span>{addingToList ? 'Agregando…' : 'Agregar a mi lista'}</span>
						</button>
					</form>
				{/if}
			{:else}
				<a class="tracker-cta" href="/signin?callbackUrl=/anime/{anime.mal_id}">
					{@render bookmarkIcon(false)}
					<span>Inicia sesión para agregar a tu lista</span>
				</a>
			{/if}

			<dl class="counter-strip">
				<div>
					<dt>Eps</dt>
					<dd>{anime.episodes ?? '—'}</dd>
				</div>
				<div>
					<dt>Puntaje</dt>
					<dd>{anime.score ?? '—'}</dd>
				</div>
				<div>
					<dt>Año</dt>
					<dd>{anime.year ?? '—'}</dd>
				</div>
				<div>
					<dt>Estado</dt>
					<dd class="status-text">{anime.status ?? '—'}</dd>
				</div>
			</dl>

			{#if anime.genres?.length}
				<div class="tags">
					{#each anime.genres as genre (genre.mal_id)}
						<span class="tag">{genre.name}</span>
					{/each}
					{#each anime.themes ?? [] as theme (theme.mal_id)}
						<span class="tag tag-theme">{theme.name}</span>
					{/each}
				</div>
			{/if}

			<p class="synopsis">{anime.synopsis ?? 'No hay sinopsis disponible.'}</p>

			{#if anime.trailer?.embed_url}
				<div class="trailer">
					<iframe
						src={anime.trailer.embed_url}
						title="Tráiler de {anime.title}"
						loading="lazy"
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
						allowfullscreen
					></iframe>
				</div>
			{/if}

			{#if nextAiringEpisode}
				<div class="countdown">
					<span class="countdown-label">Episodio {nextAiringEpisode.episode} en</span>
					<span class="countdown-clock">{countdown}</span>
				</div>
			{/if}

			<dl class="meta">
				{#if anime.studios?.length}
					<div>
						<dt>Estudio</dt>
						<dd>{anime.studios.map((s) => s.name).join(', ')}</dd>
					</div>
				{/if}
				{#if anime.source}
					<div>
						<dt>Origen</dt>
						<dd>{anime.source}</dd>
					</div>
				{/if}
				{#if anime.rating}
					<div>
						<dt>Clasificación</dt>
						<dd>{anime.rating}</dd>
					</div>
				{/if}
				{#if anime.duration}
					<div>
						<dt>Duración</dt>
						<dd>{anime.duration}</dd>
					</div>
				{/if}
			</dl>

			<div class="actions">
				{#if user}
					<a class="secondary-link" href="/mis-animes">Ver Mi Año Otaku →</a>
				{/if}
				<a class="mal-link" href={anime.url} target="_blank" rel="noopener noreferrer"
					>Ver en AniList</a
				>
			</div>
		</div>
	</div>

	{#if characters.length}
		<section class="characters">
			<h2 class="section-title">Personajes principales</h2>
			<div class="character-grid">
				{#each characters as character (character.name)}
					<div class="character-card">
						{#if character.image}
							<img src={character.image} alt={character.name} loading="lazy" />
						{/if}
						<div class="character-info">
							<span class="character-name">{character.name}</span>
							<span class="character-role">{roleLabel(character.role)}</span>
						</div>
					</div>
				{/each}
			</div>
		</section>
	{/if}

	{#if recommendations.length}
		<section class="recommendations">
			<h2 class="section-title">También te podría interesar</h2>
			<p class="section-subtitle">Por género y tags en común con {anime.title}.</p>
			<div class="recommendation-grid">
				{#each recommendations as candidate (candidate.mal_id)}
					<AnimeCard anime={candidate} />
				{/each}
			</div>
		</section>
	{/if}

	<section class="comments-section">
		<h2 class="section-title">Comentarios</h2>

		{#if data.commentsError}
			<p class="notice notice-error">No se pudieron cargar los comentarios: {data.commentsError}</p>
		{/if}

		{#if user}
			<form
				method="POST"
				action="?/addComment"
				class="new-comment-form"
				use:enhance={() => {
					return async ({ update }) => {
						await update();
						newComment = '';
					};
				}}
			>
				<textarea
					name="content"
					bind:value={newComment}
					maxlength="2000"
					required
					placeholder="Comparte tu opinión sobre {anime.title}…"
				></textarea>
				<button type="submit" class="form-button">Comentar</button>
			</form>
		{:else}
			<p class="notice">
				<a href="/signin?callbackUrl=/anime/{anime.mal_id}">Inicia sesión</a> para dejar un comentario.
			</p>
		{/if}

		{#if form?.message}
			<p class="notice notice-error">{form.message}</p>
		{/if}

		{#if comments.length === 0}
			<p class="notice">Todavía no hay comentarios — sé el primero.</p>
		{:else}
			<ul class="comment-list">
				{#each comments as comment (comment.id)}
					<CommentThread {comment} currentUserId={user?.id ?? null} canReply={Boolean(user)} />
				{/each}
			</ul>
		{/if}
	</section>
</div>

<style>
	.detail {
		width: 100%;
	}

	.back {
		display: inline-block;
		color: var(--parchment-dim);
		text-decoration: none;
		font-family: var(--font-mono);
		font-size: 0.85rem;
		margin-bottom: 24px;
	}

	.back:hover {
		color: var(--stamp-mustard);
	}

	.record {
		display: grid;
		grid-template-columns: minmax(220px, 280px) 1fr;
		gap: 32px;
		background: var(--paper-100);
		border-radius: 6px;
		padding: 28px;
		box-shadow: 0 8px 0 var(--ink-800);
	}

	.art {
		position: relative;
	}

	.art img {
		width: 100%;
		border-radius: 4px;
		display: block;
	}

	.type-tag {
		position: absolute;
		top: 10px;
		right: 10px;
		font-family: var(--font-display);
		font-size: 0.8rem;
		letter-spacing: 0.05em;
		background: var(--stamp-red);
		color: var(--parchment);
		padding: 3px 10px;
		border-radius: 2px;
		transform: rotate(3deg);
	}

	.hero-eyebrow {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--stamp-mustard);
	}

	.body h1 {
		font-size: 2.4rem;
		margin: 8px 0 4px;
		color: var(--ink-text);
		line-height: 1.1;
	}

	.subtitle {
		color: var(--ink-text);
		opacity: 0.7;
		margin: 0 0 16px;
	}

	.tracker-cta {
		display: inline-flex;
		align-items: center;
		gap: 12px;
		width: fit-content;
		margin: 8px 0 4px;
		padding: 17px 32px;
		border-radius: 999px;
		border: 2px solid var(--stamp-red);
		background: var(--stamp-red-dim);
		color: #f4f0fb;
		font-family: var(--font-body);
		font-weight: 700;
		font-size: 1.15rem;
		text-decoration: none;
		cursor: pointer;
		box-shadow: 0 6px 0 color-mix(in srgb, #0d0710 55%, transparent);
		transition:
			transform 0.15s ease,
			filter 0.15s ease,
			box-shadow 0.15s ease;
	}

	.tracker-cta:hover,
	.tracker-cta:focus-visible {
		filter: brightness(1.1);
		transform: translateY(-2px) scale(1.02);
	}

	.tracker-cta:active {
		transform: translateY(1px) scale(0.98);
		box-shadow: 0 3px 0 color-mix(in srgb, #0d0710 55%, transparent);
	}

	.tracker-cta:disabled {
		cursor: default;
		filter: none;
		transform: none;
	}

	.tracker-cta.tracked {
		border-color: var(--ink-700);
		background: color-mix(in srgb, var(--ink-700) 10%, transparent);
		color: var(--ink-text);
		box-shadow: none;
	}

	.tracker-cta.tracked:active {
		box-shadow: none;
	}

	.bookmark-icon {
		width: 26px;
		height: 26px;
		flex-shrink: 0;
	}

	.tracker-cta.pulse .bookmark-icon {
		animation: bookmark-pulse 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	@keyframes bookmark-pulse {
		0% {
			transform: scale(1) rotate(0deg);
		}
		35% {
			transform: scale(1.32) rotate(-6deg);
		}
		65% {
			transform: scale(0.92) rotate(3deg);
		}
		100% {
			transform: scale(1) rotate(0deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.tracker-cta.pulse .bookmark-icon {
			animation: none;
		}
	}

	.counter-strip {
		display: flex;
		gap: 10px;
		margin: 16px 0;
		flex-wrap: wrap;
	}

	.counter-strip > div {
		background: var(--ink-900);
		border-radius: 3px;
		padding: 6px 12px;
		text-align: center;
		min-width: 64px;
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
		font-size: 1.1rem;
		color: var(--parchment);
		margin: 0;
		text-transform: capitalize;
	}

	.status-text {
		font-size: 0.75rem !important;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 20px;
	}

	.tag {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		padding: 3px 10px;
		border-radius: 12px;
		border: 1px solid var(--stamp-teal);
		color: var(--stamp-teal);
	}

	.tag-theme {
		border-color: var(--ink-text);
		color: var(--ink-text);
		opacity: 0.7;
	}

	.synopsis {
		max-width: 75ch;
		color: var(--ink-text);
		line-height: 1.6;
		margin-bottom: 20px;
	}

	.trailer {
		position: relative;
		width: 100%;
		aspect-ratio: 16 / 9;
		margin-bottom: 20px;
		border-radius: 4px;
		overflow: hidden;
		box-shadow: 0 0 0 2px var(--color-purple);
	}

	.trailer iframe {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
	}

	.countdown {
		display: flex;
		align-items: center;
		gap: 12px;
		background: var(--ink-900);
		border-radius: 4px;
		padding: 10px 14px;
		margin-bottom: 20px;
		width: fit-content;
	}

	.countdown-label {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--stamp-mustard);
	}

	.countdown-clock {
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
		font-size: 1.1rem;
		color: var(--color-magenta);
		font-weight: 600;
	}

	.meta {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
		gap: 12px;
		margin: 0 0 24px;
	}

	.meta dt {
		font-family: var(--font-mono);
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--ink-text);
		opacity: 0.7;
	}

	.meta dd {
		margin: 2px 0 0;
		color: var(--ink-text);
		font-weight: 600;
	}

	.actions {
		display: flex;
		gap: 16px;
		flex-wrap: wrap;
	}

	.secondary-link,
	.mal-link {
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 0.9rem;
		text-decoration: none;
		padding: 10px 16px;
		border-radius: 4px;
	}

	.secondary-link {
		background: var(--stamp-mustard);
		color: var(--ink-900);
	}

	.mal-link {
		border: 1px solid var(--ink-text);
		color: var(--ink-text);
	}

	.secondary-link:hover,
	.mal-link:hover {
		filter: brightness(1.08);
	}

	@media (max-width: 640px) {
		.record {
			grid-template-columns: 1fr;
		}
	}

	.characters,
	.recommendations,
	.comments-section {
		margin-top: 40px;
	}

	.new-comment-form {
		display: flex;
		flex-direction: column;
		gap: 10px;
		margin-bottom: 24px;
	}

	.new-comment-form textarea {
		font-family: var(--font-body);
		font-size: 0.95rem;
		padding: 10px 12px;
		border-radius: 4px;
		border: 1px solid var(--ink-700);
		background: var(--ink-900);
		color: var(--parchment);
		resize: vertical;
		min-height: 80px;
	}

	.new-comment-form .form-button {
		align-self: flex-start;
		width: auto;
		padding: 8px 20px;
	}

	.comment-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.notice {
		font-family: var(--font-mono);
		color: var(--parchment-dim);
	}

	.notice-error {
		color: var(--stamp-red);
	}

	.notice a {
		color: var(--stamp-mustard);
	}

	.section-title {
		font-size: 1.4rem;
		color: var(--parchment);
		margin: 0 0 20px;
		padding-bottom: 8px;
		border-bottom: 2px solid var(--color-purple);
	}

	.recommendations .section-title {
		margin-bottom: 4px;
	}

	.section-subtitle {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--parchment-dim);
		margin: 0 0 20px;
	}

	.recommendation-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
		gap: 20px;
	}

	.character-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
		gap: 16px;
	}

	.character-card {
		background: var(--paper-100);
		border-radius: 4px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		box-shadow: 0 4px 0 var(--ink-800);
		transition:
			transform 0.15s ease,
			box-shadow 0.15s ease;
	}

	.character-card:hover {
		transform: translateY(-3px);
		box-shadow:
			0 4px 0 var(--ink-800),
			0 0 0 2px var(--color-magenta);
	}

	.character-card img {
		width: 100%;
		aspect-ratio: 2 / 3;
		object-fit: cover;
		display: block;
		background: var(--ink-800);
	}

	.character-info {
		padding: 8px 10px;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.character-name {
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 0.85rem;
		color: var(--ink-text);
		line-height: 1.2;
	}

	.character-role {
		font-family: var(--font-mono);
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--ink-text);
		opacity: 0.7;
	}
</style>
