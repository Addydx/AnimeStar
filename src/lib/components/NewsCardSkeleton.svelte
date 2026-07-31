<div class="news-card-skeleton" aria-hidden="true">
	<div class="news-art-skeleton"></div>
	<div class="news-body-skeleton">
		<div class="line line-short"></div>
		<div class="line"></div>
		<div class="line line-medium"></div>
	</div>
</div>

<style>
	.news-card-skeleton {
		display: flex;
		flex-direction: column;
		border-radius: 4px;
		overflow: hidden;
		background: var(--paper-100);
	}

	.news-art-skeleton,
	.line {
		background: linear-gradient(100deg, var(--ink-800) 30%, var(--ink-700) 50%, var(--ink-800) 70%);
		background-size: 200% 100%;
		animation: shimmer 1.4s ease-in-out infinite;
	}

	.news-art-skeleton {
		aspect-ratio: 16 / 9;
	}

	.news-body-skeleton {
		padding: 16px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.line {
		height: 10px;
		border-radius: 2px;
	}

	.line-short {
		width: 40%;
	}

	.line-medium {
		width: 70%;
	}

	@media (prefers-reduced-motion: reduce) {
		.news-art-skeleton,
		.line {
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
