<script>
	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();

	function capitalize(text) {
		return text.charAt(0).toUpperCase() + text.slice(1);
	}
</script>

<svelte:head>
	<title>Calendario de estrenos — AnimeStar</title>
</svelte:head>

<div class="container">
	<header class="card-header">
		<span class="hero-eyebrow">Franqueo semanal</span>
		<h1>Calendario de estrenos</h1>
		<p>Próximos episodios, ordenados día por día (hora UTC).</p>
	</header>

	<nav class="week-nav">
		<a
			class="week-link"
			class:is-disabled={!data.canGoEarlier}
			href={data.canGoEarlier ? `?week=${data.weekOffset - 1}` : undefined}
			aria-disabled={!data.canGoEarlier}
		>
			← Semana anterior
		</a>
		<span class="week-indicator">
			{data.weekOffset === 0 ? 'Esta semana' : data.weekOffset > 0 ? `+${data.weekOffset} semanas` : `${data.weekOffset} semanas`}
		</span>
		<a
			class="week-link"
			class:is-disabled={!data.canGoLater}
			href={data.canGoLater ? `?week=${data.weekOffset + 1}` : undefined}
			aria-disabled={!data.canGoLater}
		>
			Semana siguiente →
		</a>
	</nav>

	{#if data.error}
		<p class="notice notice-error">No se pudo cargar el calendario: {data.error}</p>
	{/if}

	<div class="days">
		{#each data.days as day (day.key)}
			<section class="day">
				<h2 class="day-label">{capitalize(day.label)}</h2>
				{#if day.entries.length === 0}
					<p class="notice">Sin estrenos programados.</p>
				{:else}
					<ul class="entries">
						{#each day.entries as entry (entry.media.mal_id + ':' + entry.episode)}
							<li class="entry">
								<a class="entry-art" href="/anime/{entry.media.mal_id}">
									<img src={entry.media.images.jpg.image_url} alt={entry.media.title} loading="lazy" />
								</a>
								<div class="entry-body">
									<h3><a href="/anime/{entry.media.mal_id}">{entry.media.title}</a></h3>
									<div class="entry-meta">
										<span class="tag">Episodio {entry.episode}</span>
										<span class="time-stamp">{entry.time} UTC</span>
									</div>
								</div>
							</li>
						{/each}
					</ul>
				{/if}
			</section>
		{/each}
	</div>
</div>

<style>
	.container {
		width: 100%;
	}

	.card-header {
		text-align: center;
		margin-bottom: 32px;
	}

	.hero-eyebrow {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--stamp-mustard);
	}

	.card-header h1 {
		font-size: 3rem;
		margin: 8px 0 6px;
		color: var(--parchment);
	}

	.card-header p {
		color: var(--parchment-dim);
		margin: 0;
	}

	.week-nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 14px 20px;
		margin-bottom: 32px;
		background: var(--ink-800);
		border-radius: 6px;
	}

	.week-link {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--stamp-mustard);
		text-decoration: none;
		font-weight: 600;
	}

	.week-link:hover {
		text-decoration: underline;
	}

	.week-link.is-disabled {
		/* --parchment-dim ya es la variante "apagada"; una opacity adicional
		   de 0.4 la dejaba en 1.76:1 sobre --ink-800 (falla WCAG AA). */
		color: var(--parchment-dim);
		pointer-events: none;
	}

	.week-indicator {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--parchment-dim);
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}

	.days {
		display: flex;
		flex-direction: column;
		gap: 32px;
	}

	.day-label {
		font-size: 1.3rem;
		color: var(--parchment);
		margin: 0 0 14px;
		padding-bottom: 8px;
		border-bottom: 2px dashed var(--parchment-dim);
	}

	.entries {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.entry {
		display: flex;
		gap: 14px;
		background: var(--paper-100);
		border-radius: 4px;
		overflow: hidden;
		box-shadow: 0 4px 0 var(--ink-800);
	}

	.entry-art {
		flex-shrink: 0;
		width: 64px;
		height: 88px;
		display: block;
	}

	.entry-art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.entry-body {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 8px;
		padding: 10px 14px 10px 0;
		min-width: 0;
	}

	.entry-body h3 {
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 0.95rem;
		margin: 0;
		line-height: 1.3;
	}

	.entry-body h3 a {
		color: var(--ink-text);
		text-decoration: none;
	}

	.entry-body h3 a:hover {
		text-decoration: underline;
	}

	.entry-meta {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
	}

	.tag {
		font-family: var(--font-mono);
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		padding: 2px 8px;
		border-radius: 10px;
		border: 1px solid var(--stamp-teal);
		color: var(--stamp-teal);
	}

	.time-stamp {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--ink-text);
		opacity: 0.65;
	}

	.notice {
		font-family: var(--font-mono);
		color: var(--parchment-dim);
	}

	.notice-error {
		color: var(--stamp-red);
	}

	@media (max-width: 600px) {
		.week-nav {
			flex-wrap: wrap;
			justify-content: center;
			text-align: center;
		}
	}
</style>
