<script>
	import AnimeCard from '$lib/components/AnimeCard.svelte';

	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();

	const user = $derived(data.session.user);

	const initials = $derived(
		(user.name ?? user.email ?? '?')
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((part) => part[0]?.toUpperCase())
			.join('')
	);

	const ACCENTS = [
		{ id: 'magenta', label: 'Magenta', value: 'var(--color-magenta)' },
		{ id: 'purple', label: 'Púrpura', value: 'var(--color-purple)' },
		{ id: 'teal', label: 'Menta', value: 'var(--stamp-teal)' },
		{ id: 'mustard', label: 'Ámbar', value: 'var(--stamp-mustard)' }
	];

	let accent = $state(ACCENTS[0]);

	let bio = $state('Coleccionista de tramas isekai y openings pegajosos. Siempre viendo algo.');
	let editingBio = $state(false);
	let bioDraft = $state(bio);

	function startEditingBio() {
		bioDraft = bio;
		editingBio = true;
	}

	function saveBio() {
		bio = bioDraft.trim() || bio;
		editingBio = false;
	}
</script>

<svelte:head>
	<title>Perfil — AnimeStar</title>
</svelte:head>

<div class="profile" style="--profile-accent: {accent.value}">
	<header class="profile-header">
		<div class="avatar">
			{#if user.image}
				<img src={user.image} alt={user.name ?? 'Avatar'} />
			{:else}
				<span class="avatar-initials">{initials}</span>
			{/if}
		</div>

		<div class="identity">
			<h1>{user.name ?? 'Sin nombre'}</h1>
			<p class="email">{user.email}</p>

			{#if editingBio}
				<div class="bio-edit">
					<textarea class="form-input" bind:value={bioDraft} maxlength="160"></textarea>
					<div class="bio-actions">
						<button class="form-button form-button-secondary" onclick={() => (editingBio = false)}>
							Cancelar
						</button>
						<button class="form-button" onclick={saveBio}>Guardar</button>
					</div>
				</div>
			{:else}
				<p class="bio">{bio}</p>
				<button class="edit-bio-link" onclick={startEditingBio}>Editar bio</button>
			{/if}
		</div>

		<div class="accent-picker">
			<span class="accent-label">Color de acento</span>
			<div class="swatches">
				{#each ACCENTS as option (option.id)}
					<button
						class="swatch"
						class:is-selected={accent.id === option.id}
						style="background: {option.value}"
						title={option.label}
						aria-label="Usar acento {option.label}"
						onclick={() => (accent = option)}
					></button>
				{/each}
			</div>
		</div>
	</header>

	<dl class="stats">
		<div>
			<dt>En tu lista</dt>
			<dd>{data.stats.total}</dd>
		</div>
		<div>
			<dt>Viendo</dt>
			<dd>{data.stats.watching}</dd>
		</div>
		<div>
			<dt>Completados</dt>
			<dd>{data.stats.completed}</dd>
		</div>
		<div>
			<dt>Pendientes</dt>
			<dd>{data.stats.planToWatch}</dd>
		</div>
	</dl>

	<section class="saved">
		<h2>Tus animes guardados</h2>
		{#if data.errors?.length}
			<p class="notice notice-error">
				{data.errors.length} título(s) no se pudieron cargar: {data.errors
					.map((e) => e.id)
					.join(', ')}
			</p>
		{/if}
		{#if data.savedAnimes.length === 0}
			<p class="notice">Todavía no guardaste ningún anime — explora el catálogo para empezar.</p>
		{:else}
			<div class="grid">
				{#each data.savedAnimes as anime (anime.mal_id)}
					<AnimeCard {anime} />
				{/each}
			</div>
		{/if}
	</section>
</div>

<style>
	.profile-header {
		position: relative;
		display: flex;
		align-items: flex-start;
		gap: 28px;
		padding: 36px 32px;
		margin-bottom: 32px;
		border-radius: 6px;
		overflow: hidden;
		background: linear-gradient(
			135deg,
			var(--color-plum) 0%,
			var(--color-void) 60%,
			var(--profile-accent) 160%
		);
		box-shadow: 0 8px 0 var(--ink-800);
	}

	.avatar {
		width: 96px;
		height: 96px;
		flex-shrink: 0;
		border-radius: 50%;
		overflow: hidden;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--ink-900);
		border: 3px solid var(--profile-accent);
	}

	.avatar img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.avatar-initials {
		font-family: var(--font-display);
		font-size: 2.2rem;
		color: var(--parchment);
	}

	.identity {
		flex: 1;
		min-width: 200px;
	}

	.identity h1 {
		font-size: 2rem;
		margin: 0 0 4px;
		color: var(--parchment);
	}

	.email {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--parchment-dim);
		margin: 0 0 12px;
	}

	.bio {
		color: var(--parchment);
		opacity: 0.85;
		line-height: 1.5;
		margin: 0 0 6px;
		max-width: 55ch;
	}

	.edit-bio-link {
		background: none;
		border: none;
		padding: 0;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		text-decoration: underline;
		color: var(--profile-accent);
		cursor: pointer;
	}

	.bio-edit {
		display: flex;
		flex-direction: column;
		gap: 8px;
		max-width: 55ch;
	}

	.bio-actions {
		display: flex;
		gap: 10px;
	}

	.bio-actions .form-button {
		width: auto;
		padding: 8px 16px;
		font-size: 0.85rem;
	}

	.accent-picker {
		display: flex;
		flex-direction: column;
		gap: 8px;
		align-items: flex-end;
	}

	.accent-label {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--parchment-dim);
	}

	.swatches {
		display: flex;
		gap: 8px;
	}

	.swatch {
		width: 24px;
		height: 24px;
		border-radius: 50%;
		border: 2px solid transparent;
		cursor: pointer;
		padding: 0;
	}

	.swatch.is-selected {
		border-color: var(--parchment);
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
		gap: 16px;
		margin: 0 0 40px;
	}

	.stats > div {
		background: var(--ink-800);
		border-radius: 4px;
		padding: 16px;
		text-align: center;
	}

	.stats dt {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--profile-accent);
		margin: 0 0 6px;
	}

	.stats dd {
		font-family: var(--font-mono);
		font-size: 1.6rem;
		color: var(--parchment);
		margin: 0;
	}

	.saved h2 {
		font-size: 1.4rem;
		color: var(--parchment);
		margin: 0 0 20px;
		padding-bottom: 8px;
		border-bottom: 2px solid var(--profile-accent);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
		gap: 20px;
	}

	.notice {
		font-family: var(--font-mono);
		color: var(--parchment-dim);
	}

	.notice-error {
		color: var(--stamp-red);
	}

	@media (max-width: 640px) {
		.profile-header {
			flex-direction: column;
			align-items: center;
			text-align: center;
			padding: 28px 20px;
		}

		.identity {
			min-width: 0;
		}

		.bio,
		.bio-edit {
			max-width: none;
		}

		.accent-picker {
			align-items: center;
		}
	}
</style>
