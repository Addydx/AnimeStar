/** Posición (en %) y tamaño (en px) de cada estrella: escritorio y celular. */
export const STAR_SPOTS = [
	{ x: 17, y: 32, size: 150, mx: 21, my: 18, msize: 104 },
	{ x: 44, y: 13, size: 114, mx: 59, my: 11, msize: 80 },
	{ x: 64, y: 38, size: 106, mx: 84, my: 35, msize: 74 },
	{ x: 43, y: 58, size: 114, mx: 52, my: 40, msize: 86 },
	{ x: 82, y: 12, size: 94, mx: 18, my: 58, msize: 78 },
	{ x: 87, y: 62, size: 106, mx: 51, my: 76, msize: 82 },
	{ x: 64, y: 83, size: 98, mx: 84, my: 67, msize: 72 },
	{ x: 15, y: 80, size: 94 },
	{ x: 91, y: 36, size: 74 }
];

/**
 * "Frieren: Beyond Journey's End" se queda en "Frieren": cabe bajo la estrella
 * y además reconoce las temporadas de una misma serie.
 * @param {string} title
 */
export function shortTitle(title) {
	const short = title
		.split(/:\s| [–-] /)[0]
		.replace(/\s+(season|part|temporada)\s+\d+$/i, '')
		.replace(/\s+\d+(st|nd|rd|th) season$/i, '')
		.trim();
	return short || title;
}

/** @param {{ genres?: string[] }} a @param {{ genres?: string[] }} b */
export function sharedGenres(a, b) {
	return (a.genres ?? []).filter((genre) => b.genres?.includes(genre));
}

/**
 * Une estrellas cercanas que comparten género, sin cerrar vueltas, para que se
 * lea como una constelación y no como una telaraña.
 * @param {{ genres?: string[] }[]} stars
 * @param {{ x: number, y: number }[]} points
 * @returns {[number, number][]}
 */
export function connectStars(stars, points) {
	const pairs = [];
	for (let a = 0; a < stars.length; a++) {
		for (let b = a + 1; b < stars.length; b++) {
			if (!sharedGenres(stars[a], stars[b]).length) continue;
			const distance = Math.hypot(points[a].x - points[b].x, points[a].y - points[b].y);
			pairs.push({ a, b, distance });
		}
	}
	pairs.sort((one, two) => one.distance - two.distance);

	const group = stars.map((_, index) => index);
	/** @type {[number, number][]} */
	const edges = [];
	for (const { a, b } of pairs) {
		if (group[a] === group[b]) continue;
		const [from, to] = [group[b], group[a]];
		group.forEach((value, index) => {
			if (value === from) group[index] = to;
		});
		edges.push([a, b]);
	}
	return edges;
}

/**
 * Junta listas sin repetir anime ni franquicia, para que el cielo sea variado.
 * @param {any[][]} lists
 * @param {number} limit
 */
export function pickStars(lists, limit) {
	const seen = new Set();
	const picked = [];
	for (const anime of lists.flat()) {
		if (picked.length >= limit) break;
		const franchise = shortTitle(anime.title).toLocaleLowerCase('es');
		if (seen.has(anime.mal_id) || seen.has(franchise)) continue;
		seen.add(anime.mal_id).add(franchise);
		picked.push({
			mal_id: anime.mal_id,
			title: anime.title,
			image: anime.images.jpg.large_image_url || anime.images.jpg.image_url,
			color: anime.color ?? null,
			genres: (anime.genres ?? []).map((genre) => genre.name)
		});
	}
	return picked;
}
