<script>
	import { enhance } from '$app/forms';

	/** @type {{ anime: any, quickAdd?: boolean, tracked?: boolean, user?: boolean }} */
	let { anime, quickAdd = false, tracked = false, user = false } = $props();

	let previewOpen = $state(false);
	let added = $state(false);
	let pending = $state(false);
	const isTracked = $derived(tracked || added);

	const STATUS_TONE = {
		Emitiendo: 'live',
		Finalizado: 'done',
		Próximamente: 'soon'
	};

	const status = $derived(
		anime.status && STATUS_TONE[anime.status]
			? { label: anime.status, tone: STATUS_TONE[anime.status] }
			: null
	);
	const image = $derived(anime.images?.jpg?.image_url ?? anime.images?.jpg?.large_image_url ?? '');
	const meta = $derived(
		[anime.type, anime.episodes ? `${anime.episodes} ep` : null].filter(Boolean).join(' · ')
	);

	/** @param {MouseEvent} event */
	function handleArtClick(event) {
		if (window.matchMedia('(hover: none)').matches && !previewOpen) {
			event.preventDefault();
			previewOpen = true;
		}
	}
</script>

<article class="anime-card" class:preview-open={previewOpen}>
	<a class="art" href="/anime/{anime.mal_id}" aria-label={anime.title} onclick={handleArtClick}>
		<img src={image} alt={anime.title} loading="lazy" />
		{#if status}
			<span class="status-pill status-{status.tone}">{status.label}</span>
		{/if}
		<div class="preview">
			{#if anime.score}<strong class="preview-score">★ {anime.score}</strong>{/if}
			<p>{anime.synopsis ?? 'Abre la ficha para descubrir más sobre este anime.'}</p>
			<span class="preview-hint">Ver ficha →</span>
		</div>
	</a>

	{#if quickAdd}
		{#if user}
			<form
				method="POST"
				action="?/quickAdd"
				use:enhance={() => {
					pending = true;
					return async ({ result, update }) => {
						await update({ reset: false, invalidateAll: false });
						if (result.type === 'success') added = true;
						pending = false;
					};
				}}
			>
				<input type="hidden" name="animeId" value={anime.mal_id} />
				<button
					type="submit"
					class="quick-add"
					class:added={isTracked}
					disabled={isTracked || pending}
					aria-label={isTracked
						? `${anime.title} ya está en tu tracker`
						: `Agregar ${anime.title} a viendo`}
					title={isTracked ? 'Ya está en tu tracker' : 'Agregar a viendo'}
				>
					{isTracked ? '✓' : pending ? '…' : '+'}
				</button>
			</form>
		{:else}
			<a
				class="quick-add"
				href="/signin?callbackUrl=/"
				aria-label="Inicia sesión para agregar {anime.title}"
				title="Inicia sesión para agregar">+</a
			>
		{/if}
	{/if}

	<div class="body">
		<h3><a href="/anime/{anime.mal_id}">{anime.title}</a></h3>
		{#if meta}
			<p class="meta">{meta}</p>
		{/if}
	</div>
</article>

<style>
	.anime-card {
		position: relative;
		background: var(--paper-100);
		border-radius: 5px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		box-shadow: 0 6px 0 var(--ink-800);
		transition:
			transform 0.2s ease,
			box-shadow 0.2s ease;
	}

	.anime-card:hover,
	.anime-card:focus-within,
	.anime-card.preview-open {
		transform: translateY(-4px) scale(1.015);
		box-shadow:
			0 8px 0 var(--ink-800),
			0 0 0 2px var(--color-magenta);
	}

	.art {
		position: relative;
		display: block;
		aspect-ratio: 2 / 3;
		overflow: hidden;
	}

	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		background: var(--ink-800);
		transition:
			transform 0.35s ease,
			filter 0.25s ease;
	}

	.anime-card:hover .art img,
	.anime-card:focus-within .art img,
	.anime-card.preview-open .art img {
		transform: scale(1.06);
		filter: brightness(0.42) saturate(0.8);
	}

	.status-pill {
		position: absolute;
		top: 8px;
		left: 8px;
		z-index: 2;
		font-family: var(--font-mono);
		font-size: 0.62rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		padding: 3px 8px;
		border-radius: 10px;
	}

	.status-live {
		background: var(--color-magenta);
		color: #fff;
	}

	.status-done {
		background: #241b3d;
		color: #dad5ec;
	}

	.status-soon {
		border: 1px solid #a89bc4;
		background: #241b3d;
		color: #dad5ec;
	}

	.preview {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		padding: 18px 13px 14px;
		box-sizing: border-box;
		background: linear-gradient(transparent 10%, rgb(13 7 16 / 35%) 35%, rgb(13 7 16 / 96%));
		color: #f4f0fb;
		opacity: 0;
		transform: translateY(10px);
		pointer-events: none;
		transition:
			opacity 0.22s ease,
			transform 0.22s ease;
	}

	.anime-card:hover .preview,
	.anime-card:focus-within .preview,
	.anime-card.preview-open .preview {
		opacity: 1;
		transform: translateY(0);
	}

	.preview-score {
		font-family: var(--font-mono);
		font-size: 0.82rem;
		color: #c9b9ff;
	}

	.preview p {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 6;
		overflow: hidden;
		margin: 7px 0;
		font-size: 0.78rem;
		line-height: 1.45;
	}

	.preview-hint {
		font-family: var(--font-mono);
		font-size: 0.68rem;
		color: #dad5ec;
	}

	.quick-add {
		position: absolute;
		top: 8px;
		right: 8px;
		z-index: 4;
		width: 34px;
		height: 34px;
		display: grid;
		place-items: center;
		box-sizing: border-box;
		padding: 0;
		border: 2px solid #f4f0fb;
		border-radius: 50%;
		background: rgb(13 7 16 / 82%);
		font-family: var(--font-body);
		font-size: 1.35rem;
		line-height: 1;
		color: #f4f0fb;
		text-decoration: none;
		cursor: pointer;
		transition:
			background-color 0.15s,
			transform 0.15s;
	}

	.quick-add:hover,
	.quick-add:focus-visible {
		background: var(--color-magenta);
		transform: scale(1.08);
	}

	.quick-add.added,
	.quick-add:disabled {
		border-color: #a89bc4;
		background: #4a3b70;
		color: #f4f0fb;
		cursor: default;
	}

	.body {
		padding: 12px 14px;
		display: flex;
		flex-direction: column;
		gap: 6px;
		flex: 1;
	}

	.body h3 {
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 0.95rem;
		margin: 0;
		line-height: 1.3;
	}

	.body h3 a {
		color: var(--ink-text);
		text-decoration: none;
	}

	.body h3 a:hover {
		color: var(--color-purple);
		text-decoration: underline;
	}

	.meta {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--ink-text);
		opacity: 0.7;
		margin: 0;
	}

	@media (prefers-reduced-motion: reduce) {
		.anime-card,
		.art img,
		.preview,
		.quick-add {
			transition: none;
		}
	}
</style>
