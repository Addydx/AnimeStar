<script>
	/** @type {{ user: { email?: string }, profile: { username?: string | null, avatar_url?: string | null } | null }} */
	let { user, profile } = $props();

	const displayName = $derived(profile?.username || user.email || 'Usuario');
	const initials = $derived((displayName ?? '?').trim().slice(0, 2).toUpperCase());
</script>

<a href="/perfil" class="profile-trigger" aria-label="Ver perfil de {displayName}">
	{#if profile?.avatar_url}
		<img src={profile.avatar_url} alt="" class="avatar-img" />
	{:else}
		<span class="avatar-initials">{initials}</span>
	{/if}
</a>

<style>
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
		text-decoration: none;
		transition: border-color 0.15s;
	}

	.profile-trigger:hover,
	.profile-trigger:focus-visible {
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
</style>
