<script>
	/** @type {{ data: import('./$types').PageData }} */
	let { data } = $props();

	const SLIDE_COUNT = 6;
	let currentSlide = $state(0);

	function goToSlide(index) {
		currentSlide = Math.max(0, Math.min(SLIDE_COUNT - 1, index));
	}

	function previousSlide() {
		goToSlide(currentSlide - 1);
	}

	function nextSlide() {
		goToSlide(currentSlide + 1);
	}

	/** @param {KeyboardEvent} event */
	function handleCarouselKeydown(event) {
		if (event.key === 'ArrowLeft') {
			event.preventDefault();
			previousSlide();
		}
		if (event.key === 'ArrowRight') {
			event.preventDefault();
			nextSlide();
		}
	}
</script>

<svelte:window onkeydown={handleCarouselKeydown} />

<svelte:head>
	<title>Mi Año Otaku — AnimeStar</title>
	<meta name="description" content="Tus horas, animes, géneros, rachas y logros en AnimeStar." />
</svelte:head>

<div class="otaku-year">
	<header class="page-heading">
		<span class="eyebrow">Tu historia en AnimeStar</span>
		<h1>Mi Año Otaku</h1>
	</header>

	{#if data.trackerError}
		<p class="notice notice-error">No pudimos reconstruir tu año: {data.trackerError}</p>
	{:else if data.isEmpty}
		<section class="empty-state">
			<div class="empty-orbit" aria-hidden="true">✦</div>
			<span class="eyebrow">Tu historia empieza aquí</span>
			<h2>Aún no hay episodios en tu año otaku</h2>
			<p>
				Explora el catálogo y empieza a registrar anime. Tus horas, géneros, rachas y logros
				aparecerán aquí conforme avances.
			</p>
			<a href="/" class="primary-action">Explorar anime</a>
		</section>
	{:else}
		<section class="wrapped" aria-label="Resumen de tu año otaku">
			<div class="story-progress" aria-label="Progreso del resumen">
				{#each Array(SLIDE_COUNT) as _, index}
					<button
						type="button"
						class:complete={index <= currentSlide}
						aria-label="Ir a la tarjeta {index + 1} de {SLIDE_COUNT}"
						aria-current={index === currentSlide ? 'step' : undefined}
						onclick={() => goToSlide(index)}
					>
						<span></span>
					</button>
				{/each}
			</div>

			<div class="slide-stage" aria-live="polite">
				{#key currentSlide}
					{#if currentSlide === 0}
						<article class="slide slide-intro">
							<span class="slide-kicker">AnimeStar presenta</span>
							<h2>Tu año<br />viendo anime</h2>
							<p>Una mirada a todo lo que viviste episodio a episodio.</p>
							<button type="button" class="primary-action" onclick={nextSlide}>Empezar</button>
						</article>
					{:else if currentSlide === 1}
						<article class="slide slide-hours">
							<span class="slide-kicker">Tiempo bien invertido</span>
							<strong class="giant-number">{data.stats.hoursWatched}</strong>
							<h2>horas vistas</h2>
							<p>{data.stats.totalEpisodes} episodios · estimación de 24 minutos por episodio</p>
						</article>
					{:else if currentSlide === 2}
						<article class="slide slide-completed">
							<span class="slide-kicker">Llegaste hasta los créditos</span>
							<strong class="giant-number">{data.stats.completado}</strong>
							<h2>{data.stats.completado === 1 ? 'anime completado' : 'animes completados'}</h2>
							<p>Cada final también abre la puerta a una nueva historia.</p>
						</article>
					{:else if currentSlide === 3}
						<article class="slide slide-genre">
							<span class="slide-kicker">Tu género favorito</span>
							<strong class="giant-word">{data.stats.favoriteGenre?.name ?? 'Por descubrir'}</strong
							>
							<p>
								{data.stats.favoriteGenre
									? `Aparece en ${data.stats.favoriteGenre.count} de tus animes.`
									: 'Registra géneros para descubrir tu favorito.'}
							</p>
						</article>
					{:else if currentSlide === 4}
						<article class="slide slide-streak">
							<span class="slide-kicker">No rompiste el ritmo</span>
							<strong class="giant-number">{data.stats.longestStreak}</strong>
							<h2>{data.stats.longestStreak === 1 ? 'día de racha' : 'días de racha'}</h2>
							<p>Tu secuencia más larga de días consecutivos con actividad.</p>
						</article>
					{:else}
						<article class="slide slide-finale">
							<div class="finale-copy">
								<span class="slide-kicker">Tu año, portada por portada</span>
								<h2>Esta historia es tuya</h2>
								<p>Tus incorporaciones más recientes, reunidas en un solo lugar.</p>
							</div>
							{#if data.collage.length}
								<div class="cover-collage">
									{#each data.collage as anime, index (anime.anime_id)}
										<a href="/anime/{anime.anime_id}" style="--cover-index: {index}">
											<img src={anime.anime_image} alt={anime.anime_title} loading="lazy" />
										</a>
									{/each}
								</div>
							{:else}
								<div class="finale-mark" aria-hidden="true">✦</div>
							{/if}
						</article>
					{/if}
				{/key}
			</div>

			<div class="carousel-controls">
				<button
					type="button"
					class="arrow-button"
					onclick={previousSlide}
					disabled={currentSlide === 0}
					aria-label="Tarjeta anterior">←</button
				>
				<span>{currentSlide + 1} / {SLIDE_COUNT}</span>
				<button
					type="button"
					class="arrow-button"
					onclick={nextSlide}
					disabled={currentSlide === SLIDE_COUNT - 1}
					aria-label="Tarjeta siguiente">→</button
				>
			</div>
		</section>
	{/if}

	<section class="achievements" aria-labelledby="achievements-title">
		<div class="section-heading">
			<div>
				<span class="eyebrow">Colección de insignias</span>
				<h2 id="achievements-title">Tus logros</h2>
			</div>
			<span class="achievement-count">
				{data.achievements.filter((achievement) => achievement.unlocked).length} / {data
					.achievements.length}
				desbloqueados
			</span>
		</div>

		<div class="achievement-grid">
			{#each data.achievements as achievement (achievement.id)}
				<article class="achievement" class:unlocked={achievement.unlocked}>
					<div class="badge" aria-hidden="true">
						{achievement.unlocked ? achievement.icon : '◆'}
					</div>
					<div>
						<span class="achievement-state">
							{achievement.unlocked ? 'Desbloqueado' : 'Bloqueado'}
						</span>
						<h3>{achievement.name}</h3>
						<p>{achievement.description}</p>
					</div>
				</article>
			{/each}
		</div>
	</section>
</div>

<style>
	.otaku-year {
		width: min(1180px, 100%);
		margin: 0 auto;
	}

	.page-heading {
		margin-bottom: 22px;
	}

	.page-heading h1,
	.section-heading h2 {
		margin: 4px 0 0;
		color: var(--parchment);
	}

	.page-heading h1 {
		font-size: clamp(2.4rem, 6vw, 4.5rem);
	}

	.eyebrow,
	.slide-kicker,
	.achievement-state,
	.achievement-count {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.15em;
	}

	.eyebrow {
		color: var(--stamp-mustard);
	}

	.wrapped {
		border-radius: 12px;
	}

	.story-progress {
		display: grid;
		grid-template-columns: repeat(6, 1fr);
		gap: 7px;
		padding: 0 4px 12px;
	}

	.story-progress button {
		height: 12px;
		padding: 4px 0;
		border: 0;
		background: transparent;
		cursor: pointer;
	}

	.story-progress span {
		display: block;
		height: 4px;
		border-radius: 999px;
		background: var(--ink-700);
		transition: background-color 0.25s ease;
	}

	.story-progress button.complete span {
		background: var(--stamp-mustard);
	}

	.slide-stage {
		min-height: min(72vh, 680px);
	}

	.slide {
		min-height: min(72vh, 680px);
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: clamp(32px, 7vw, 90px);
		border: 1px solid color-mix(in srgb, var(--parchment) 22%, transparent);
		border-radius: 12px;
		text-align: center;
		color: var(--panel-ink);
		overflow: hidden;
		box-shadow: 0 10px 0 var(--ink-800);
		animation: slide-in 0.42s cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.slide-intro {
		background:
			radial-gradient(
				circle at 80% 20%,
				color-mix(in srgb, var(--color-magenta) 80%, transparent),
				transparent 32%
			),
			linear-gradient(145deg, var(--color-plum), var(--color-void));
	}

	.slide-hours {
		background: linear-gradient(145deg, #382354, #6c5ca8 70%, #9c5faa);
	}

	.slide-completed {
		background: linear-gradient(160deg, #174044, #4a3b70 60%, #241b3d);
	}

	.slide-genre {
		background:
			radial-gradient(circle at 50% 110%, #9c5faa, transparent 50%),
			linear-gradient(135deg, #241b3d, #503a70);
	}

	.slide-streak {
		background:
			radial-gradient(circle at 50% 105%, #b24d76, transparent 48%),
			linear-gradient(150deg, #281438, #6d315f);
	}

	.slide-finale {
		position: relative;
		display: grid;
		grid-template-columns: minmax(220px, 0.8fr) minmax(300px, 1.2fr);
		gap: clamp(24px, 5vw, 64px);
		background: linear-gradient(145deg, #0d0710, #352450);
		text-align: left;
	}

	.slide-kicker {
		color: #dad5ec;
		opacity: 0.82;
	}

	.slide h2 {
		max-width: 900px;
		margin: 10px 0;
		font-size: clamp(2.2rem, 7vw, 6.5rem);
		line-height: 0.92;
		color: #f4f0fb;
	}

	.slide p {
		max-width: 620px;
		margin: 12px 0 0;
		font-size: clamp(0.95rem, 2vw, 1.2rem);
		line-height: 1.55;
		color: #dad5ec;
	}

	.giant-number,
	.giant-word {
		display: block;
		font-family: var(--font-display);
		font-weight: 400;
		line-height: 0.82;
		color: #f4f0fb;
		text-wrap: balance;
	}

	.giant-number {
		margin-top: 20px;
		font-size: clamp(8rem, 28vw, 20rem);
	}

	.giant-word {
		max-width: 100%;
		margin: 30px 0 18px;
		font-size: clamp(4.5rem, 15vw, 11rem);
	}

	.primary-action {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: fit-content;
		margin-top: 28px;
		padding: 12px 24px;
		border: 2px solid #f4f0fb;
		border-radius: 999px;
		background: #f4f0fb;
		font-family: var(--font-body);
		font-weight: 700;
		color: #241b3d;
		text-decoration: none;
		cursor: pointer;
		transition:
			transform 0.15s ease,
			box-shadow 0.15s ease;
	}

	.primary-action:hover,
	.primary-action:focus-visible {
		transform: translateY(-2px);
		box-shadow: 0 5px 0 color-mix(in srgb, #0d0710 65%, transparent);
	}

	.finale-copy {
		position: relative;
		z-index: 1;
	}

	.finale-copy h2 {
		font-size: clamp(3rem, 7vw, 6rem);
	}

	.cover-collage {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 8px;
		transform: rotate(2deg) scale(1.08);
	}

	.cover-collage a {
		min-width: 0;
		border-radius: 4px;
		overflow: hidden;
		box-shadow: 0 5px 0 rgb(13 7 16 / 45%);
		animation: cover-in 0.4s calc(var(--cover-index) * 45ms) ease both;
	}

	.cover-collage a:nth-child(3n + 1) {
		transform: translateY(18px);
	}

	.cover-collage img {
		display: block;
		width: 100%;
		aspect-ratio: 2 / 3;
		object-fit: cover;
	}

	.finale-mark {
		display: grid;
		place-items: center;
		font-size: clamp(8rem, 22vw, 16rem);
		color: var(--stamp-mustard);
		text-shadow: 0 0 60px var(--stamp-red);
	}

	.carousel-controls {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 18px;
		padding-top: 24px;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--parchment-dim);
	}

	.arrow-button {
		width: 46px;
		height: 46px;
		border: 1px solid var(--ink-700);
		border-radius: 50%;
		background: var(--ink-800);
		font-size: 1.3rem;
		color: var(--parchment);
		cursor: pointer;
	}

	.arrow-button:hover:not(:disabled),
	.arrow-button:focus-visible:not(:disabled) {
		border-color: var(--stamp-mustard);
		color: var(--stamp-mustard);
	}

	.arrow-button:disabled {
		opacity: 0.3;
		cursor: not-allowed;
	}

	.empty-state {
		min-height: 54vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: clamp(32px, 7vw, 80px);
		border: 1px dashed var(--ink-700);
		border-radius: 12px;
		background: linear-gradient(145deg, var(--ink-800), var(--ink-900));
		text-align: center;
	}

	.empty-orbit {
		width: 84px;
		height: 84px;
		display: grid;
		place-items: center;
		margin-bottom: 24px;
		border: 1px solid var(--stamp-mustard);
		border-radius: 50%;
		font-size: 2rem;
		color: var(--stamp-mustard);
		box-shadow: 0 0 50px color-mix(in srgb, var(--stamp-red) 35%, transparent);
	}

	.empty-state h2 {
		max-width: 700px;
		margin: 10px 0;
		font-size: clamp(2.2rem, 6vw, 4.5rem);
		line-height: 1;
		color: var(--parchment);
	}

	.empty-state p {
		max-width: 590px;
		margin: 8px 0 0;
		line-height: 1.6;
		color: var(--parchment-dim);
	}

	.achievements {
		padding-top: 72px;
	}

	.section-heading {
		display: flex;
		align-items: end;
		justify-content: space-between;
		gap: 24px;
		margin-bottom: 22px;
	}

	.section-heading h2 {
		font-size: clamp(2rem, 5vw, 3.4rem);
	}

	.achievement-count {
		color: var(--parchment-dim);
	}

	.achievement-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
		gap: 14px;
	}

	.achievement {
		display: grid;
		grid-template-columns: 64px 1fr;
		gap: 16px;
		align-items: start;
		padding: 20px;
		border: 1px solid var(--paper-300);
		border-radius: 8px;
		background: color-mix(in srgb, var(--ink-800) 75%, var(--ink-900));
		filter: grayscale(1);
		opacity: 0.52;
	}

	.achievement.unlocked {
		border-color: var(--stamp-mustard);
		background: linear-gradient(
			145deg,
			var(--ink-800),
			color-mix(in srgb, var(--stamp-red) 25%, var(--ink-800))
		);
		filter: none;
		opacity: 1;
		box-shadow: 0 5px 0 var(--ink-800);
	}

	.badge {
		width: 64px;
		height: 64px;
		display: grid;
		place-items: center;
		border: 2px solid var(--paper-300);
		border-radius: 50%;
		background: var(--ink-900);
		font-size: 1.75rem;
		color: var(--paper-300);
	}

	.unlocked .badge {
		border-color: var(--stamp-mustard);
		box-shadow: inset 0 0 18px color-mix(in srgb, var(--stamp-mustard) 25%, transparent);
	}

	.achievement-state {
		color: var(--parchment-dim);
	}

	.unlocked .achievement-state {
		color: var(--stamp-mustard);
	}

	.achievement h3 {
		margin: 5px 0;
		font-size: 1.25rem;
		color: var(--parchment);
	}

	.achievement p {
		margin: 0;
		font-size: 0.85rem;
		line-height: 1.45;
		color: var(--parchment-dim);
	}

	.notice {
		padding: 18px;
		border-radius: 6px;
		font-family: var(--font-mono);
		color: var(--parchment-dim);
		background: var(--ink-800);
	}

	.notice-error {
		color: var(--stamp-red);
	}

	@keyframes slide-in {
		from {
			opacity: 0;
			transform: translateX(24px) scale(0.985);
		}
		to {
			opacity: 1;
			transform: translateX(0) scale(1);
		}
	}

	@keyframes cover-in {
		from {
			opacity: 0;
			transform: translateY(18px) scale(0.95);
		}
		to {
			opacity: 1;
		}
	}

	@media (max-width: 720px) {
		.slide-stage,
		.slide {
			min-height: 68vh;
		}

		.slide-finale {
			grid-template-columns: 1fr;
			align-content: center;
			text-align: center;
		}

		.cover-collage {
			grid-template-columns: repeat(5, 1fr);
			transform: rotate(1deg);
		}

		.section-heading {
			align-items: flex-start;
			flex-direction: column;
		}
	}

	@media (max-width: 440px) {
		.slide {
			padding: 28px 18px;
		}

		.cover-collage {
			grid-template-columns: repeat(4, 1fr);
		}

		.achievement {
			grid-template-columns: 52px 1fr;
		}

		.badge {
			width: 52px;
			height: 52px;
			font-size: 1.4rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.slide,
		.cover-collage a {
			animation: none;
		}

		.primary-action,
		.story-progress span {
			transition: none;
		}
	}
</style>
