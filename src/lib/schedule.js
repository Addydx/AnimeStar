const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_TIME_ZONE = 'America/Mexico_City';

/**
 * La zona llega en una cookie, así que se comprueba antes de usarla.
 * @param {string | undefined} value
 */
export function validTimeZone(value) {
	try {
		return new Intl.DateTimeFormat('es-MX', {
			timeZone: value || DEFAULT_TIME_ZONE
		}).resolvedOptions().timeZone;
	} catch {
		return DEFAULT_TIME_ZONE;
	}
}

/**
 * Agrupa los episodios en los siete días que siguen, con el calendario y la hora
 * de quien mira. Los días sin estrenos también aparecen.
 * @param {{ episode: number, airingAt: number, media: any }[]} entries
 * @param {number} rangeStartMs
 * @param {string} timeZone
 */
export function groupByDay(entries, rangeStartMs, timeZone) {
	const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone });
	const dayLabel = new Intl.DateTimeFormat('es-MX', {
		timeZone,
		weekday: 'long',
		day: 'numeric',
		month: 'long'
	});
	const time = new Intl.DateTimeFormat('es-MX', { timeZone, hour: 'numeric', minute: '2-digit' });

	/** @type {Map<string, { key: string, label: string, entries: any[] }>} */
	const days = new Map();
	for (let i = 0; i < 7; i++) {
		const date = new Date(rangeStartMs + i * DAY_MS);
		const key = dayKey.format(date);
		days.set(key, { key, label: dayLabel.format(date), entries: [] });
	}

	for (const entry of entries) {
		const date = new Date(entry.airingAt * 1000);
		days.get(dayKey.format(date))?.entries.push({ ...entry, time: time.format(date) });
	}

	return [...days.values()];
}
