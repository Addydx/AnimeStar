<div class="anime-card-skeleton" aria-hidden="true"></div>

<style>
	.anime-card-skeleton {
		aspect-ratio: 2 / 3.4;
		border-radius: 4px;
		background: linear-gradient(
			100deg,
			var(--ink-800) 30%,
			var(--ink-700) 50%,
			var(--ink-800) 70%
		);
		background-size: 200% 100%;
		animation: shimmer 1.4s ease-in-out infinite;
	}

	@media (prefers-reduced-motion: reduce) {
		.anime-card-skeleton {
			animation: none;
		}
	}

	@keyframes shimmer {
		0% {
			background-position: 200% 0;
		}
		100% {
			background-position: -200% 0;
		}
	}
</style>
