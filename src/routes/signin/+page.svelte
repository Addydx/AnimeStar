<script>
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';

	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();

	const callbackUrl = $derived($page.url.searchParams.get('callbackUrl') ?? '/');

	/** @type {'login' | 'register'} */
	let activeTab = $state('login');

	let email = $state('');
	let password = $state('');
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

		if (activeTab === 'login') {
			const { error } = await data.supabase.auth.signInWithPassword({ email, password });
			submitting = false;
			if (error) {
				errors = { form: 'Correo o contraseña incorrectos.' };
				return;
			}
			await goto(callbackUrl);
			return;
		}

		const { error } = await data.supabase.auth.signUp({
			email,
			password,
			options: { emailRedirectTo: `${location.origin}/auth/callback?next=${callbackUrl}` }
		});
		submitting = false;
		if (error) {
			errors = { form: error.message };
			return;
		}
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

			{#if errors.form}
				<p class="form-error">{errors.form}</p>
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
					✓ Revisa tu correo para confirmar tu cuenta antes de iniciar sesión.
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
		/* panel-accent/panel-ink, no stamp-mustard/parchment: este bloque va
		   sobre .branding, un panel oscuro decorativo que no se invierte con
		   el tema — esos tokens sí se invierten y en modo claro quedaban casi
		   del mismo color que el fondo. */
		color: var(--panel-accent);
		position: relative;
	}

	.branding h1 {
		font-size: 2.4rem;
		margin: 12px 0 16px;
		color: var(--panel-ink);
		position: relative;
	}

	.branding p {
		color: var(--panel-ink-dim);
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
		color: var(--panel-ink);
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

	.mock-form {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.fine-print {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--ink-text);
		opacity: 0.7;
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
