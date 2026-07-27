<script>
	/** @type {{ anime: any }} */
	let { anime } = $props();
</script>

<div class="anime-card">
	<div class="image-container">
		<img src={anime.images.jpg.image_url} alt={anime.title} />
		<div class="score" title="Score">★ {anime.score}</div>
	</div>
	<div class="content">
		<h3>{anime.title}</h3>
		<p class="synopsis">{anime.synopsis ? anime.synopsis.slice(0, 100) + '...' : 'No synopsis'}</p>
		<div class="meta">
			<span class="type">{anime.type}</span>
			<span class="episodes">{anime.episodes || '?'} eps</span>
		</div>
		<a href={anime.url} target="_blank" rel="noopener noreferrer" class="link">View on MAL</a>
	</div>
</div>

<style>
	.anime-card {
		background: #1e1e2e;
		border-radius: 12px;
		overflow: hidden;
		box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
		transition:
			transform 0.2s,
			box-shadow 0.2s;
		display: flex;
		flex-direction: column;
		height: 100%;
		color: #cdd6f4;
	}

	.anime-card:hover {
		transform: translateY(-5px);
		box-shadow: 0 10px 15px rgba(0, 0, 0, 0.4);
	}

	.image-container {
		position: relative;
		height: 250px;
		overflow: hidden;
	}

	.image-container img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.3s;
	}

	.anime-card:hover .image-container img {
		transform: scale(1.05);
	}

	.score {
		position: absolute;
		top: 10px;
		right: 10px;
		background: rgba(0, 0, 0, 0.7);
		color: #f9e2af;
		padding: 4px 8px;
		border-radius: 6px;
		font-weight: bold;
		font-size: 0.9rem;
		backdrop-filter: blur(4px);
	}

	.content {
		padding: 16px;
		display: flex;
		flex-direction: column;
		flex-grow: 1;
	}

	h3 {
		margin: 0 0 8px 0;
		font-size: 1.1rem;
		color: #89b4fa;
		line-height: 1.3;
	}

	.synopsis {
		font-size: 0.85rem;
		color: #a6adc8;
		margin-bottom: 12px;
		flex-grow: 1;
		line-height: 1.4;
	}

	.meta {
		display: flex;
		justify-content: space-between;
		font-size: 0.8rem;
		color: #6c7086;
		margin-bottom: 12px;
	}

	.link {
		text-align: center;
		background: #313244;
		color: #cdd6f4;
		text-decoration: none;
		padding: 8px;
		border-radius: 6px;
		font-size: 0.9rem;
		transition: background 0.2s;
	}

	.link:hover {
		background: #45475a;
	}
</style>
