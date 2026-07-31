<script>
	/** @type {{ user: { email?: string }, profile: { username?: string | null, avatar_url?: string | null } | null }} */
	let { user, profile } = $props();

	let open = $state(false);
	/** @type {HTMLDivElement | undefined} */
	let root = $state();

	const displayName = $derived(profile?.username || user.email || 'Usuario');
	const initials = $derived((displayName ?? '?').trim().slice(0, 2).toUpperCase());

	function toggle() {
		open = !open;
	}

	function close() {
		open = false;
	}

	/** @param {MouseEvent} event */
	function onWindowClick(event) {
		if (open && root && !root.contains(/** @type {Node} */ (event.target))) close();
	}

	/** @param {KeyboardEvent} event */
	function onWindowKeydown(event) {
		if (open && event.key === 'Escape') close();
	}
</script>

<svelte:window onclick={onWindowClick} onkeydown={onWindowKeydown} />

<div class="profile-menu" bind:this={root}>
	<button
		type="button"
		class="profile-trigger"
		onclick={toggle}
		aria-haspopup="menu"
		aria-expanded={open}
		aria-label="Menú de perfil de {displayName}"
	>
		{#if profile?.avatar_url}
			<img src={profile.avatar_url} alt="" class="avatar-img" />
		{:else}
			<span class="avatar-initials">{initials}</span>
		{/if}
	</button>

	{#if open}
		<div class="dropdown" role="menu">
			<a href="/perfil" role="menuitem" class="dropdown-item" onclick={close}>Mi perfil</a>
			<form method="POST" action="/signout" role="none" class="signout-form">
				<button type="submit" role="menuitem" class="dropdown-item">Cerrar sesión</button>
			</form>
		</div>
	{/if}
</div>

<style>
	.profile-menu {
		position: relative;
	}

	.profile-trigger {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 38px;
		height: 38px;
		padding: 0;
		border-radius: 50%;
		border: 2px solid var(--stamp-mustard);
		background: var(--ink-900);
		cursor: pointer;
		overflow: hidden;
		transition: border-color 0.15s;
	}

	.profile-trigger:hover,
	.profile-trigger[aria-expanded='true'] {
		border-color: var(--stamp-red);
	}

	.avatar-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.avatar-initials {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--stamp-mustard);
	}

	.dropdown {
		position: absolute;
		top: calc(100% + 10px);
		right: 0;
		min-width: 160px;
		display: flex;
		flex-direction: column;
		background: var(--paper-100);
		border-radius: 4px;
		overflow: hidden;
		box-shadow: 0 6px 0 var(--ink-800);
		z-index: 20;
	}

	.dropdown-item {
		display: block;
		width: 100%;
		padding: 10px 14px;
		border: none;
		background: none;
		font-family: var(--font-body);
		font-size: 0.9rem;
		font-weight: 600;
		text-align: left;
		text-decoration: none;
		color: var(--ink-text);
		cursor: pointer;
		transition: background-color 0.15s;
	}

	.dropdown-item:hover {
		background: var(--paper-200);
	}

	.signout-form {
		border-top: 1px solid var(--paper-300);
	}
</style>
