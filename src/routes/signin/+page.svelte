<script>
	import { page } from '$app/stores';

	const callbackUrl = $derived($page.url.searchParams.get('callbackUrl') ?? '/');

	/** @type {'login' | 'register'} */
	let activeTab = $state('login');

	let email = $state('');
	let password = $state('');
	let username = $state('');
	let confirmPassword = $state('');

	/** @type {Record<string, string>} */
	let errors = $state({});
	let submitting = $state(false);
	let success = $state(false);

	function switchTab(tab) {
		activeTab = tab;
		errors = {};
		success = false;
	}

	function validate() {
		/** @type {Record<string, string>} */
		const next = {};
		const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

		if (!email.trim()) {
			next.email = 'Ingresa tu correo electrónico.';
		} else if (!emailPattern.test(email)) {
			next.email = 'Ese correo no parece válido.';
		}

		if (!password) {
			next.password = 'Ingresa una contraseña.';
		} else if (password.length < 8) {
			next.password = 'Debe tener al menos 8 caracteres.';
		}

		if (activeTab === 'register') {
			if (!username.trim()) {
				next.username = 'Elige un nombre de usuario.';
			} else if (username.trim().length < 3) {
				next.username = 'Debe tener al menos 3 caracteres.';
			}

			if (!confirmPassword) {
				next.confirmPassword = 'Confirma tu contraseña.';
			} else if (confirmPassword !== password) {
				next.confirmPassword = 'Las contraseñas no coinciden.';
			}
		}

		return next;
	}

	async function handleSubmit(event) {
		event.preventDefault();
		const validationErrors = validate();
		errors = validationErrors;
		if (Object.keys(validationErrors).length > 0) return;

		submitting = true;
		success = false;
		await new Promise((resolve) => setTimeout(resolve, 1200));
		submitting = false;
		success = true;
	}
</script>

<svelte:head>
	<title>Obtén tu Tarjeta — AnimeStar</title>
</svelte:head>

<div class="signin-layout">
	<aside class="branding">
		<span class="hero-eyebrow">Solicitud de membresía</span>
		<h1>Obtén tu tarjeta de catálogo</h1>
		<p>
			Inicia sesión para guardar títulos, llevar el registro de tu progreso y armar tu propia
			estantería.
		</p>
		<ul class="perks">
			<li>Guarda animes en tu catálogo personal</li>
			<li>Marca qué estás viendo, pendiente o completado</li>
			<li>Los títulos públicos siguen abiertos para todos, con o sin tarjeta</li>
		</ul>
	</aside>

	<div class="form-panel">
		<form method="POST" action="/auth/signin/google" class="google-form">
			<input type="hidden" name="csrfToken" />
			<input type="hidden" name="callbackUrl" value={callbackUrl} />
			<button type="submit" class="form-button">Continuar con Google</button>
		</form>

		<div class="divider"><span>o</span></div>

		<div class="form-tabs" role="tablist">
			<button
				type="button"
				role="tab"
				class="form-tab"
				class:is-active={activeTab === 'login'}
				aria-selected={activeTab === 'login'}
				onclick={() => switchTab('login')}
			>
				Iniciar sesión
			</button>
			<button
				type="button"
				role="tab"
				class="form-tab"
				class:is-active={activeTab === 'register'}
				aria-selected={activeTab === 'register'}
				onclick={() => switchTab('register')}
			>
				Crear cuenta
			</button>
		</div>

		<form class="mock-form" onsubmit={handleSubmit} novalidate>
			{#if activeTab === 'register'}
				<div class="form-field">
					<label class="form-label" for="username">Nombre de usuario</label>
					<input
						id="username"
						class="form-input"
						class:has-error={errors.username}
						type="text"
						bind:value={username}
						aria-describedby={errors.username ? 'username-error' : undefined}
						aria-invalid={Boolean(errors.username)}
						disabled={submitting}
					/>
					{#if errors.username}
						<span class="form-error" id="username-error">{errors.username}</span>
					{/if}
				</div>
			{/if}

			<div class="form-field">
				<label class="form-label" for="email">Correo electrónico</label>
				<input
					id="email"
					class="form-input"
					class:has-error={errors.email}
					type="email"
					bind:value={email}
					aria-describedby={errors.email ? 'email-error' : undefined}
					aria-invalid={Boolean(errors.email)}
					disabled={submitting}
				/>
				{#if errors.email}
					<span class="form-error" id="email-error">{errors.email}</span>
				{/if}
			</div>

			<div class="form-field">
				<label class="form-label" for="password">Contraseña</label>
				<input
					id="password"
					class="form-input"
					class:has-error={errors.password}
					type="password"
					bind:value={password}
					aria-describedby={errors.password ? 'password-error' : undefined}
					aria-invalid={Boolean(errors.password)}
					disabled={submitting}
				/>
				{#if errors.password}
					<span class="form-error" id="password-error">{errors.password}</span>
				{/if}
			</div>

			{#if activeTab === 'register'}
				<div class="form-field">
					<label class="form-label" for="confirm-password">Confirmar contraseña</label>
					<input
						id="confirm-password"
						class="form-input"
						class:has-error={errors.confirmPassword}
						type="password"
						bind:value={confirmPassword}
						aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
						aria-invalid={Boolean(errors.confirmPassword)}
						disabled={submitting}
					/>
					{#if errors.confirmPassword}
						<span class="form-error" id="confirm-password-error">{errors.confirmPassword}</span>
					{/if}
				</div>
			{/if}

			<button type="submit" class="form-button form-button-secondary" disabled={submitting}>
				{#if submitting}
					<span class="form-spinner" aria-hidden="true"></span>
					Procesando…
				{:else}
					{activeTab === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
				{/if}
			</button>

			{#if success}
				<p class="form-success">
					✓ Vista previa completa. El acceso con correo aún no está conectado a un backend real —
					usa "Continuar con Google" para iniciar sesión de verdad.
				</p>
			{/if}
		</form>

		<p class="fine-print">Los títulos públicos no requieren tarjeta de catálogo.</p>
	</div>
</div>

<style>
	.signin-layout {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0;
		min-height: 70vh;
		border-radius: 6px;
		overflow: hidden;
		box-shadow: 0 8px 0 var(--ink-800);
	}

	.branding {
		background: linear-gradient(155deg, var(--color-plum) 0%, var(--color-void) 100%);
		padding: 48px 40px;
		display: flex;
		flex-direction: column;
		justify-content: center;
		position: relative;
		overflow: hidden;
	}

	.branding::before {
		content: '';
		position: absolute;
		inset: -20% -20% auto auto;
		width: 60%;
		aspect-ratio: 1;
		background: radial-gradient(circle, var(--color-magenta) 0%, transparent 70%);
		opacity: 0.25;
	}

	.branding::after {
		content: '';
		position: absolute;
		inset: auto auto -30% -20%;
		width: 50%;
		aspect-ratio: 1;
		background: radial-gradient(circle, var(--color-purple) 0%, transparent 70%);
		opacity: 0.25;
	}

	.hero-eyebrow {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--stamp-mustard);
		position: relative;
	}

	.branding h1 {
		font-size: 2.4rem;
		margin: 12px 0 16px;
		color: var(--parchment);
		position: relative;
	}

	.branding p {
		color: var(--parchment-dim);
		line-height: 1.6;
		margin: 0 0 24px;
		position: relative;
		max-width: 42ch;
	}

	.perks {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 12px;
		position: relative;
	}

	.perks li {
		font-family: var(--font-body);
		font-size: 0.9rem;
		color: var(--parchment);
		padding-left: 20px;
		position: relative;
	}

	.perks li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 8px;
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--color-magenta);
	}

	.form-panel {
		background: var(--paper-100);
		padding: 48px 40px;
		display: flex;
		flex-direction: column;
	}

	.google-form {
		margin: 0;
	}

	.divider {
		display: flex;
		align-items: center;
		gap: 12px;
		margin: 24px 0;
		color: var(--ink-text);
		opacity: 0.5;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		text-transform: uppercase;
	}

	.divider::before,
	.divider::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--ink-text);
		opacity: 0.3;
	}

	.mock-form {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.fine-print {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--ink-text);
		opacity: 0.6;
		margin: 24px 0 0;
		text-align: center;
	}

	@media (max-width: 800px) {
		.signin-layout {
			grid-template-columns: 1fr;
			min-height: 0;
		}

		.branding {
			padding: 32px 28px;
		}

		.form-panel {
			padding: 32px 28px;
		}
	}
</style>
