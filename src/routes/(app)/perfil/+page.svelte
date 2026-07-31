<script>
	import { enhance } from '$app/forms';

	/** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
	let { data, form } = $props();

	const user = $derived(data.user);
	const profile = $derived(data.profile);

	const displayName = $derived(profile.username || user.email);
	const initials = $derived((displayName ?? '?').trim().slice(0, 2).toUpperCase());

	const joinedLabel = $derived(
		profile.created_at
			? new Intl.DateTimeFormat('es-ES', { dateStyle: 'long' }).format(new Date(profile.created_at))
			: null
	);

	const STAMP_CLASS = {
		viendo: 'stamp-red',
		completado: 'stamp-teal',
		pausa: 'stamp-mustard',
		abandonado: 'stamp-mustard'
	};

	let editingUsername = $state(false);
	// Vacío al montar a propósito: el valor real se asigna en
	// startEditingUsername() justo antes de mostrar el formulario, que es la
	// única vez que se lee. Inicializarlo desde `profile` (un $derived) aquí
	// dispararía el warning state_referenced_locally de Svelte.
	let usernameDraft = $state('');

	function startEditingUsername() {
		usernameDraft = profile.username ?? '';
		editingUsername = true;
	}
</script>

<svelte:head>
	<title>Perfil — AnimeStar</title>
</svelte:head>

<div class="profile" style="--profile-accent: var(--color-magenta)">
	<header class="profile-header">
		<div class="avatar">
			{#if profile.avatar_url}
				<img src={profile.avatar_url} alt={displayName} />
			{:else}
				<span class="avatar-initials">{initials}</span>
			{/if}
		</div>

		<div class="identity">
			<h1>{displayName}</h1>
			<p class="email">{user.email}</p>
			{#if joinedLabel}
				<p class="joined">Miembro desde {joinedLabel}</p>
			{/if}

			{#if editingUsername}
				<form
					method="POST"
					action="?/updateUsername"
					class="username-edit"
					use:enhance={() => {
						return async ({ update }) => {
							await update();
							editingUsername = false;
						};
					}}
				>
					<input
						class="form-input"
						name="username"
						bind:value={usernameDraft}
						maxlength="40"
						placeholder="Tu nombre de usuario"
					/>
					<div class="username-actions">
						<button
							type="button"
							class="form-button form-button-secondary"
							onclick={() => (editingUsername = false)}
						>
							Cancelar
						</button>
						<button type="submit" class="form-button">Guardar</button>
					</div>
				</form>
			{:else}
				<button class="edit-username-link" onclick={startEditingUsername}>
					Editar nombre de usuario
				</button>
			{/if}

			{#if form?.message}
				<p class="notice notice-error">{form.message}</p>
			{/if}
		</div>

		<form method="POST" action="/signout" class="signout-form">
			<button type="submit" class="signout-button">Cerrar sesión</button>
		</form>
	</header>

	{#if data.profileError}
		<p class="notice notice-error">No se pudo cargar tu perfil: {data.profileError}</p>
	{/if}
	{#if data.trackerError}
		<p class="notice notice-error">No se pudo cargar tu catálogo: {data.trackerError}</p>
	{/if}

	<dl class="stats">
		<div>
			<dt>En tu lista</dt>
			<dd>{data.stats.total}</dd>
		</div>
		<div>
			<dt>Viendo</dt>
			<dd>{data.stats.viendo}</dd>
		</div>
		<div>
			<dt>Completados</dt>
			<dd>{data.stats.completado}</dd>
		</div>
		<div>
			<dt>En pausa</dt>
			<dd>{data.stats.pausa}</dd>
		</div>
		<div>
			<dt>Abandonados</dt>
			<dd>{data.stats.abandonado}</dd>
		</div>
		<div>
			<dt>Horas vistas (estimado)</dt>
			<dd>{data.stats.hoursWatched}</dd>
		</div>
	</dl>

	{#if data.stats.favoriteGenres.length}
		<section class="favorite-genres">
			<h2>Géneros favoritos</h2>
			<div class="tags">
				{#each data.stats.favoriteGenres as genre (genre.name)}
					<span class="tag">{genre.name} · {genre.count}</span>
				{/each}
			</div>
		</section>
	{/if}

	<section class="saved">
		<h2>Tus animes guardados</h2>
		{#if data.savedAnimes.length === 0}
			<p class="notice">Todavía no guardaste ningún anime — explora el catálogo para empezar.</p>
		{:else}
			<div class="grid">
				{#each data.savedAnimes as entry (entry.anime_id)}
					<a class="sleeve" href="/anime/{entry.anime_id}">
						<div class="sleeve-art">
							<img src={entry.anime_image} alt={entry.anime_title} loading="lazy" />
							<span class="stamp {STAMP_CLASS[entry.status] ?? 'stamp-mustard'}">
								{entry.status}
							</span>
						</div>
						<span class="sleeve-title">{entry.anime_title}</span>
					</a>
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

	.signout-form {
		margin-left: auto;
	}

	.signout-button {
		padding: 9px 14px;
		border: 1px solid var(--panel-accent);
		border-radius: 4px;
		background: transparent;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--panel-ink);
		cursor: pointer;
		transition:
			background-color 0.15s,
			border-color 0.15s;
	}

	.signout-button:hover,
	.signout-button:focus-visible {
		border-color: var(--stamp-red);
		background: var(--stamp-red-dim);
	}

	.identity h1 {
		font-size: 2rem;
		margin: 0 0 4px;
		/* --panel-ink, no --parchment: este texto va sobre el panel oscuro
		   decorativo (el gradiente de .profile-header), que no se invierte
		   con el tema — --parchment sí, y en modo claro quedaba del mismo
		   color que el fondo. */
		color: var(--panel-ink);
	}

	.email {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--panel-ink-dim);
		margin: 0 0 4px;
	}

	.joined {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--panel-ink-dim);
		margin: 0 0 12px;
	}

	.edit-username-link {
		background: none;
		border: none;
		padding: 0;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		text-decoration: underline;
		color: var(--panel-accent);
		cursor: pointer;
	}

	.username-edit {
		display: flex;
		flex-direction: column;
		gap: 8px;
		max-width: 55ch;
	}

	.username-actions {
		display: flex;
		gap: 10px;
	}

	.username-actions .form-button {
		width: auto;
		padding: 8px 16px;
		font-size: 0.85rem;
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
		gap: 16px;
		margin: 0 0 32px;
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
		/* stamp-mustard, no profile-accent: color-magenta sobre --ink-800
		   fallaba WCAG AA (4.27:1) en modo claro. */
		color: var(--stamp-mustard);
		margin: 0 0 6px;
	}

	.stats dd {
		font-family: var(--font-mono);
		font-size: 1.6rem;
		color: var(--parchment);
		margin: 0;
	}

	.favorite-genres {
		margin-bottom: 32px;
	}

	.favorite-genres h2,
	.saved h2 {
		font-size: 1.4rem;
		color: var(--parchment);
		margin: 0 0 20px;
		padding-bottom: 8px;
		border-bottom: 2px solid var(--profile-accent);
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.tag {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		padding: 4px 12px;
		border-radius: 12px;
		border: 1px solid var(--stamp-teal);
		color: var(--stamp-teal);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 16px;
	}

	.sleeve {
		display: flex;
		flex-direction: column;
		gap: 8px;
		text-decoration: none;
	}

	.sleeve-art {
		position: relative;
		border-radius: 4px;
		overflow: hidden;
		box-shadow: 0 6px 0 var(--ink-800);
		transition:
			transform 0.15s ease,
			box-shadow 0.15s ease;
	}

	.sleeve:hover .sleeve-art {
		transform: translateY(-4px);
		box-shadow:
			0 6px 0 var(--ink-800),
			0 0 0 2px var(--color-magenta);
	}

	.sleeve-art img {
		width: 100%;
		aspect-ratio: 2 / 3;
		object-fit: cover;
		display: block;
		background: var(--ink-800);
	}

	.stamp {
		position: absolute;
		top: 8px;
		right: 8px;
		font-family: var(--font-mono);
		font-size: 0.6rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		padding: 2px 8px;
		border-radius: 10px;
		background: var(--ink-900);
		color: var(--parchment);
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

	.sleeve-title {
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 0.85rem;
		color: var(--parchment);
		line-height: 1.3;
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

		.signout-form {
			margin-left: 0;
		}

		.username-edit {
			max-width: none;
		}
	}
</style>
