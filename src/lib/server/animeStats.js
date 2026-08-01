const MINUTES_PER_EPISODE = 24;
const DAY_IN_MS = 86_400_000;

/**
 * @typedef {{
 *   anime_id: number,
 *   anime_title: string,
 *   anime_image: string | null,
 *   status: string,
 *   episodes_watched: number | null,
 *   rating: number | null,
 *   genres: string[] | null,
 *   updated_at: string | null
 * }} AnimeStatusEntry
 */

const MONTH_LABELS = [
	'Ene',
	'Feb',
	'Mar',
	'Abr',
	'May',
	'Jun',
	'Jul',
	'Ago',
	'Sep',
	'Oct',
	'Nov',
	'Dic'
];

/**
 * Convierte un timestamp en una clave UTC estable para que los cambios de
 * horario de verano no creen días de 23 o 25 horas al calcular una racha.
 * @param {string | null} value
 */
function toUtcDay(value) {
	if (!value) return null;
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return null;
	return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / DAY_IN_MS;
}

/** @param {AnimeStatusEntry[]} entries */
export function computeLongestStreak(entries) {
	const activeDays = [
		...new Set(entries.map((entry) => toUtcDay(entry.updated_at)).filter(Number.isFinite))
	].sort((a, b) => a - b);

	let longest = 0;
	let current = 0;
	let previous = null;

	for (const day of activeDays) {
		current = previous !== null && day === previous + 1 ? current + 1 : 1;
		longest = Math.max(longest, current);
		previous = day;
	}

	return longest;
}

/**
 * Estadísticas compartidas por el perfil y Mi Año Otaku.
 * @param {AnimeStatusEntry[]} entries
 */
export function computeAnimeStats(entries) {
	const byStatus = { total: entries.length, viendo: 0, completado: 0, pausa: 0, abandonado: 0 };
	let totalEpisodes = 0;
	let ratingSum = 0;
	let ratingCount = 0;
	/** @type {Map<string, number>} */
	const genreCounts = new Map();

	for (const entry of entries) {
		if (byStatus[entry.status] !== undefined) byStatus[entry.status]++;
		totalEpisodes += Math.max(0, entry.episodes_watched ?? 0);

		if (typeof entry.rating === 'number' && entry.rating > 0) {
			ratingSum += entry.rating;
			ratingCount++;
		}

		for (const genre of new Set(entry.genres ?? [])) {
			if (genre) genreCounts.set(genre, (genreCounts.get(genre) ?? 0) + 1);
		}
	}

	const favoriteGenres = [...genreCounts.entries()]
		.sort(([nameA, countA], [nameB, countB]) => countB - countA || nameA.localeCompare(nameB))
		.map(([name, count]) => ({ name, count }));

	return {
		...byStatus,
		totalEpisodes,
		hoursWatched: Math.round((totalEpisodes * MINUTES_PER_EPISODE) / 60),
		favoriteGenres,
		favoriteGenre: favoriteGenres[0] ?? null,
		distinctGenres: genreCounts.size,
		longestStreak: computeLongestStreak(entries),
		averageRating: ratingCount ? Math.round((ratingSum / ratingCount) * 10) / 10 : null,
		ratedCount: ratingCount
	};
}

/**
 * Actividad aproximada por mes: suma `episodes_watched` agrupado por el mes
 * de la última actualización de cada entrada. `anime_status` no guarda un
 * historial de cuándo se vio cada episodio — solo la última vez que el
 * registro se tocó — así que esto responde "en qué mes se actualizó por
 * última vez cada anime", no "cuántos episodios se vieron ese mes exacto".
 * Es la misma aproximación que ya usa `computeLongestStreak` para las rachas.
 * @param {AnimeStatusEntry[]} entries
 * @param {number} months
 */
export function computeMonthlyActivity(entries, months = 6) {
	const now = new Date();
	const buckets = [];
	for (let i = months - 1; i >= 0; i--) {
		const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
		buckets.push({
			key: `${date.getUTCFullYear()}-${date.getUTCMonth()}`,
			label: MONTH_LABELS[date.getUTCMonth()],
			episodes: 0
		});
	}
	const byKey = new Map(buckets.map((bucket) => [bucket.key, bucket]));

	for (const entry of entries) {
		const date = entry.updated_at ? new Date(entry.updated_at) : null;
		if (!date || Number.isNaN(date.getTime())) continue;
		const bucket = byKey.get(`${date.getUTCFullYear()}-${date.getUTCMonth()}`);
		if (bucket) bucket.episodes += Math.max(0, entry.episodes_watched ?? 0);
	}

	return buckets;
}

/** @param {AnimeStatusEntry[]} entries */
export function computeAchievements(entries) {
	const stats = computeAnimeStats(entries);
	return [
		{
			id: 'maratonista',
			icon: '🎖️',
			name: 'Maratonista',
			description: 'Completa un anime de 50 episodios o más.',
			unlocked: entries.some(
				(entry) => entry.status === 'completado' && (entry.episodes_watched ?? 0) >= 50
			)
		},
		{
			id: 'racha-fuego',
			icon: '🔥',
			name: 'Racha de fuego',
			description: 'Registra actividad durante 7 días consecutivos.',
			unlocked: stats.longestStreak >= 7
		},
		{
			id: 'primeros-pasos',
			icon: '📺',
			name: 'Primeros pasos',
			description: 'Completa tu primer anime.',
			unlocked: stats.completado >= 1
		},
		{
			id: 'century',
			icon: '💯',
			name: 'Century',
			description: 'Supera los 100 episodios vistos.',
			unlocked: stats.totalEpisodes > 100
		},
		{
			id: 'explorador-generos',
			icon: '🌸',
			name: 'Explorador de géneros',
			description: 'Registra anime de 5 géneros distintos.',
			unlocked: stats.distinctGenres >= 5
		}
	];
}
