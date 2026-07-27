<script>
	import { page } from '$app/stores';

	const callbackUrl = $derived($page.url.searchParams.get('callbackUrl') ?? '/');
</script>

<svelte:head>
	<title>Get a Catalog Card — AnimeStar</title>
</svelte:head>

<div class="wrap">
	<div class="ticket">
		<span class="hero-eyebrow">Membership application</span>
		<h1>Get your catalog card</h1>
		<p>Sign in to check out titles, stamp your progress, and keep your own shelf.</p>

		<form method="POST" action="/auth/signin/google">
			<input type="hidden" name="csrfToken" />
			<input type="hidden" name="callbackUrl" value={callbackUrl} />
			<button type="submit">Continue with Google</button>
		</form>

		<p class="fine-print">No browsing card required — public titles stay open to everyone.</p>
	</div>
</div>

<style>
	.wrap {
		display: flex;
		justify-content: center;
		padding: 40px 0;
	}

	.ticket {
		max-width: 420px;
		width: 100%;
		background: var(--paper-100);
		border-radius: 4px;
		padding: 40px 32px;
		text-align: center;
		box-shadow: 0 8px 0 var(--ink-800);
		position: relative;
	}

	.ticket::before,
	.ticket::after {
		content: '';
		position: absolute;
		top: 50%;
		width: 24px;
		height: 24px;
		background: var(--ink-900);
		border-radius: 50%;
		transform: translateY(-50%);
	}

	.ticket::before {
		left: -12px;
	}

	.ticket::after {
		right: -12px;
	}

	.hero-eyebrow {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--stamp-mustard);
	}

	h1 {
		font-size: 2.2rem;
		margin: 10px 0 12px;
		color: var(--ink-text);
	}

	.ticket p {
		color: var(--ink-text);
		opacity: 0.75;
		line-height: 1.5;
		margin: 0 0 28px;
	}

	form {
		margin-bottom: 20px;
	}

	button {
		width: 100%;
		padding: 14px;
		border-radius: 4px;
		border: none;
		background: var(--stamp-red);
		color: var(--parchment);
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 1rem;
		cursor: pointer;
		transition: filter 0.15s;
	}

	button:hover {
		filter: brightness(1.1);
	}

	.fine-print {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		margin: 0 !important;
		opacity: 0.6 !important;
	}
</style>
