<script>
	import { enhance } from '$app/forms';
	import { ANIME_STATUSES } from '$lib/anime-status';

	/**
	 * @type {{
	 *   open: boolean,
	 *   anime: { mal_id: number, title: string, image: string, genres: string[], episodes: number | null },
	 *   entry: { status: string, episodes_watched: number | null, rating: number | null, total_episodes: number | null } | null,
	 *   startInConfirmRemove?: boolean,
	 *   onclose?: () => void,
	 *   onsaved?: (entry: any) => void,
	 *   onremoved?: () => void
	 * }}
	 */
	let {
		open,
		anime,
		entry = null,
		startInConfirmRemove = false,
		onclose,
		onsaved,
		onremoved
	} = $props();

	const RATING_LABELS = {
		1: 'Apesta',
		2: 'Horrible',
		3: 'Muy malo',
		4: 'Malo',
		5: 'Mediocre',
		6: 'Decente',
		7: 'Bueno',
		8: 'Muy bueno',
		9: 'Sobresaliente',
		10: 'Obra maestra'
	};

	let status = $state(entry?.status ?? 'viendo');
	let episodesWatched = $state(entry?.episodes_watched ?? 0);
	let rating = $state(entry?.rating ?? 0);
	let saving = $state(false);
	let removing = $state(false);
	let confirmingRemove = $state(false);
	let errorMessage = $state('');
	/** @type {HTMLButtonElement | undefined} */
	let closeButton = $state();

	// Re-sincroniza los campos cada vez que el modal se abre (por si el
	// usuario abrió, cerró sin guardar, y vuelve a abrir), sin pisar lo que
	// esté editando mientras permanece abierto.
	$effect(() => {
		if (open) {
			status = entry?.status ?? 'viendo';
			episodesWatched = entry?.episodes_watched ?? 0;
			rating = entry?.rating ?? 0;
			errorMessage = '';
			confirmingRemove = startInConfirmRemove;
			closeButton?.focus();
		}
	});

	const totalEpisodes = $derived(anime.episodes ?? entry?.total_episodes ?? null);
	const progressPct = $derived(
		totalEpisodes ? Math.min(100, Math.round((episodesWatched / totalEpisodes) * 100)) : null
	);

	function close() {
		onclose?.();
	}

	/** @param {-1 | 1} delta */
	function stepEpisodes(delta) {
		const next = episodesWatched + delta;
		episodesWatched = totalEpisodes
			? Math.max(0, Math.min(totalEpisodes, next))
			: Math.max(0, next);
	}

	/** @param {KeyboardEvent} event */
	function handleKeydown(event) {
		if (event.key === 'Escape') close();
	}
</script>

<svelte:window onkeydown={open ? handleKeydown : undefined} />

{#if open}
	<div
		class="modal-backdrop"
		onclick={(event) => {
			if (event.target === event.currentTarget) close();
		}}
		role="presentation"
	>
		<div class="modal" role="dialog" aria-modal="true" aria-labelledby="tracker-modal-title">
			<header class="modal-header">
				<h2 id="tracker-modal-title">{entry ? 'Editar seguimiento' : 'Agregar a mi lista'}</h2>
				<button
					type="button"
					class="modal-close"
					onclick={close}
					aria-label="Cerrar"
					bind:this={closeButton}>✕</button
				>
			</header>

			<div class="modal-anime">
				{#if anime.image}
					<img src={anime.image} alt="" />
				{/if}
				<span class="modal-anime-title">{anime.title}</span>
			</div>

			<form
				method="POST"
				action="?/saveTracker"
				use:enhance={() => {
					saving = true;
					errorMessage = '';
					return async ({ result }) => {
						saving = false;
						removing = false;
						if (result.type === 'success' && result.data?.removed) {
							onremoved?.();
							close();
						} else if (result.type === 'success' && result.data?.entry) {
							onsaved?.(result.data.entry);
							close();
						} else if (result.type === 'failure') {
							errorMessage = /** @type {string} */ (result.data?.message) ?? 'No se pudo guardar.';
						} else {
							errorMessage = 'Ocurrió un error inesperado. Intenta de nuevo.';
						}
					};
				}}
			>
				<input type="hidden" name="animeId" value={anime.mal_id} />
				<input type="hidden" name="animeTitle" value={anime.title} />
				<input type="hidden" name="animeImage" value={anime.image ?? ''} />
				<input type="hidden" name="genres" value={JSON.stringify(anime.genres ?? [])} />
				<input type="hidden" name="totalEpisodes" value={totalEpisodes ?? ''} />
				<input type="hidden" name="status" value={status} />
				<input type="hidden" name="rating" value={rating} />

				<fieldset class="field">
					<legend>Estado</legend>
					<div class="status-tabs" role="tablist" aria-label="Estado del anime">
						{#each ANIME_STATUSES as option (option.value)}
							<button
								type="button"
								role="tab"
								aria-selected={status === option.value}
								class="status-tab"
								class:active={status === option.value}
								onclick={() => (status = option.value)}
							>
								{option.label}
							</button>
						{/each}
					</div>
				</fieldset>

				<div class="field">
					<label for="episodes-watched">Episodios vistos</label>
					<div class="episode-input">
						<button
							type="button"
							class="stepper"
							onclick={() => stepEpisodes(-1)}
							disabled={episodesWatched <= 0}
							aria-label="Restar un episodio">−</button
						>
						<input
							id="episodes-watched"
							name="episodesWatched"
							type="number"
							min="0"
							max={totalEpisodes ?? undefined}
							bind:value={episodesWatched}
						/>
						<button
							type="button"
							class="stepper"
							onclick={() => stepEpisodes(1)}
							disabled={totalEpisodes !== null && episodesWatched >= totalEpisodes}
							aria-label="Sumar un episodio">+</button
						>
						{#if totalEpisodes}
							<span class="episode-total">/ {totalEpisodes}</span>
						{/if}
					</div>
					{#if totalEpisodes}
						<div
							class="progress-track"
							role="progressbar"
							aria-valuenow={progressPct}
							aria-valuemin="0"
							aria-valuemax="100"
							aria-label="Progreso de episodios"
						>
							<div class="progress-fill" style="width: {progressPct}%"></div>
						</div>
					{/if}
				</div>

				<div class="field">
					<span class="field-label" id="rating-label">Calificación</span>
					<div class="rating-picker" role="group" aria-labelledby="rating-label">
						{#each Array(10) as _, i (i)}
							{@const value = i + 1}
							<button
								type="button"
								class="rating-pill"
								class:active={rating >= value}
								aria-pressed={rating === value}
								aria-label={`Calificar con ${value} de 10`}
								onclick={() => (rating = rating === value ? 0 : value)}
							>
								{value}
							</button>
						{/each}
					</div>
					<p class="rating-caption">
						{rating ? `${rating}/10 — ${RATING_LABELS[rating]}` : 'Sin calificar'}
					</p>
				</div>

				{#if errorMessage}
					<p class="modal-error" role="alert">{errorMessage}</p>
				{/if}

				<div class="modal-actions">
					{#if entry}
						<div class="remove-zone">
							{#if confirmingRemove}
								<span class="remove-confirm-text">¿Quitar de tu lista?</span>
								<button type="button" class="btn-ghost" onclick={() => (confirmingRemove = false)}
									>Cancelar</button
								>
								<button
									type="submit"
									formaction="?/removeTracker"
									class="btn-danger"
									disabled={removing}
									onclick={() => (removing = true)}
								>
									{removing ? 'Quitando…' : 'Sí, quitar'}
								</button>
							{:else}
								<button
									type="button"
									class="btn-remove-trigger"
									onclick={() => (confirmingRemove = true)}>Quitar de mi lista</button
								>
							{/if}
						</div>
					{/if}
					<button type="submit" class="btn-primary" disabled={saving || confirmingRemove}>
						{saving ? 'Guardando…' : 'Guardar'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}

<style>
	.modal-backdrop {
		position: fixed;
		inset: 0;
		z-index: 100;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 20px;
		background: rgb(13 7 16 / 72%);
		backdrop-filter: blur(2px);
	}

	.modal {
		width: min(480px, 100%);
		max-height: 90vh;
		overflow-y: auto;
		border-radius: 10px;
		padding: 26px;
		background: linear-gradient(150deg, var(--color-plum), var(--color-void));
		box-shadow:
			0 16px 0 rgb(13 7 16 / 45%),
			0 0 0 1px color-mix(in srgb, var(--panel-accent) 35%, transparent);
		color: var(--panel-ink);
	}

	.modal-header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 16px;
	}

	.modal-header h2 {
		margin: 0;
		font-size: 1.5rem;
		color: var(--panel-ink);
	}

	.modal-close {
		flex-shrink: 0;
		width: 32px;
		height: 32px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 1px solid var(--panel-accent);
		background: transparent;
		color: var(--panel-ink);
		font-size: 0.9rem;
		cursor: pointer;
		transition:
			border-color 0.15s,
			background-color 0.15s;
	}

	.modal-close:hover,
	.modal-close:focus-visible {
		border-color: var(--stamp-red);
		background: color-mix(in srgb, var(--stamp-red) 20%, transparent);
	}

	.modal-anime {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 22px;
		padding-bottom: 18px;
		border-bottom: 1px solid color-mix(in srgb, var(--panel-accent) 35%, transparent);
	}

	.modal-anime img {
		width: 44px;
		height: 62px;
		object-fit: cover;
		border-radius: 4px;
		flex-shrink: 0;
	}

	.modal-anime-title {
		font-weight: 600;
		line-height: 1.3;
		color: var(--panel-ink);
	}

	.field {
		border: 0;
		padding: 0;
		margin: 0 0 22px;
	}

	.field legend,
	.field-label,
	.field label {
		display: block;
		margin: 0 0 10px;
		padding: 0;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--panel-ink-dim);
	}

	.status-tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.status-tab {
		padding: 9px 14px;
		border-radius: 999px;
		border: 1px solid var(--panel-accent);
		background: transparent;
		color: var(--panel-ink-dim);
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
		border-color: var(--stamp-red);
	}

	.status-tab.active {
		border-color: var(--stamp-red);
		background: var(--stamp-red-dim);
		color: var(--panel-ink);
	}

	.episode-input {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.stepper {
		width: 34px;
		height: 34px;
		flex-shrink: 0;
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 1px solid var(--panel-accent);
		background: transparent;
		color: var(--panel-ink);
		font-size: 1.1rem;
		line-height: 1;
		cursor: pointer;
		transition: border-color 0.15s;
	}

	.stepper:hover:not(:disabled) {
		border-color: var(--stamp-mustard);
	}

	.stepper:disabled {
		cursor: not-allowed;
		border-color: color-mix(in srgb, var(--panel-accent) 50%, transparent);
		color: var(--panel-ink-dim);
	}

	.episode-input input[type='number'] {
		width: 80px;
		padding: 8px 10px;
		border-radius: 6px;
		border: 1px solid var(--panel-accent);
		background: rgb(13 7 16 / 35%);
		color: var(--panel-ink);
		font-family: var(--font-mono);
		font-size: 1rem;
		text-align: center;
	}

	.episode-total {
		font-family: var(--font-mono);
		font-size: 0.9rem;
		color: var(--panel-ink-dim);
	}

	.progress-track {
		margin-top: 10px;
		height: 6px;
		border-radius: 999px;
		background: color-mix(in srgb, var(--panel-ink) 15%, transparent);
		overflow: hidden;
	}

	.progress-fill {
		height: 100%;
		border-radius: inherit;
		background: var(--stamp-mustard);
		transition: width 0.2s ease;
	}

	.rating-picker {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.rating-pill {
		width: 34px;
		height: 34px;
		display: grid;
		place-items: center;
		border-radius: 6px;
		border: 1px solid var(--panel-accent);
		background: transparent;
		color: var(--panel-ink-dim);
		font-family: var(--font-mono);
		font-size: 0.8rem;
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color 0.15s,
			border-color 0.15s,
			color 0.15s;
	}

	.rating-pill:hover {
		border-color: var(--stamp-mustard);
	}

	.rating-pill.active {
		border-color: var(--stamp-mustard);
		background: color-mix(in srgb, var(--stamp-mustard) 22%, transparent);
		color: var(--panel-ink);
	}

	.rating-caption {
		margin: 10px 0 0;
		font-family: var(--font-mono);
		font-size: 0.78rem;
		color: var(--panel-ink-dim);
	}

	.modal-error {
		margin: 0 0 16px;
		padding: 10px 12px;
		border-radius: 6px;
		background: color-mix(in srgb, var(--stamp-red) 25%, transparent);
		color: var(--panel-ink);
		font-family: var(--font-mono);
		font-size: 0.8rem;
	}

	.modal-actions {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		flex-wrap: wrap;
		padding-top: 6px;
	}

	.remove-zone {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
	}

	.remove-confirm-text {
		font-family: var(--font-mono);
		font-size: 0.78rem;
		color: var(--panel-ink-dim);
	}

	.btn-remove-trigger {
		border: 0;
		background: transparent;
		padding: 0;
		font-family: var(--font-mono);
		font-size: 0.78rem;
		text-decoration: underline;
		color: var(--panel-accent);
		cursor: pointer;
	}

	.btn-remove-trigger:hover,
	.btn-remove-trigger:focus-visible {
		color: var(--panel-ink);
	}

	.btn-ghost {
		padding: 9px 14px;
		border-radius: 6px;
		border: 1px solid var(--panel-accent);
		background: transparent;
		color: var(--panel-ink);
		font-family: var(--font-body);
		font-size: 0.82rem;
		font-weight: 600;
		cursor: pointer;
	}

	.btn-danger {
		padding: 9px 14px;
		border-radius: 6px;
		border: 1px solid var(--stamp-red);
		background: var(--stamp-red-dim);
		color: var(--panel-ink);
		font-family: var(--font-body);
		font-size: 0.82rem;
		font-weight: 700;
		cursor: pointer;
	}

	.btn-danger:disabled,
	.btn-primary:disabled {
		cursor: not-allowed;
	}

	.btn-primary {
		padding: 12px 26px;
		border-radius: 999px;
		border: 2px solid var(--stamp-red);
		background: var(--stamp-red-dim);
		color: var(--panel-ink);
		font-family: var(--font-body);
		font-size: 0.95rem;
		font-weight: 700;
		cursor: pointer;
		transition: filter 0.15s ease;
	}

	.btn-primary:hover:not(:disabled),
	.btn-primary:focus-visible:not(:disabled) {
		filter: brightness(1.1);
	}

	@media (max-width: 480px) {
		.modal {
			padding: 20px;
		}

		.modal-actions {
			flex-direction: column;
			align-items: stretch;
		}

		.btn-primary {
			width: 100%;
		}
	}
</style>
