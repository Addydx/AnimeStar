import { getAiringSchedule } from '$lib/services/anilist';

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_WEEK_OFFSET = 8;

const DAY_FORMATTER = new Intl.DateTimeFormat('es-ES', {
	timeZone: 'UTC',
	weekday: 'long',
	day: 'numeric',
	month: 'long'
});

const TIME_FORMATTER = new Intl.DateTimeFormat('es-ES', {
	timeZone: 'UTC',
	hour: '2-digit',
	minute: '2-digit'
});

/**
 * Group airing entries into calendar days (UTC) between rangeStart/rangeEnd
 * so every day in the window shows up even with zero premieres.
 * @param {{ episode: number, airingAt: number, media: any }[]} entries
 * @param {number} rangeStartMs
 */
function groupByDay(entries, rangeStartMs) {
	/** @type {Map<string, { key: string, label: string, entries: any[] }>} */
	const days = new Map();

	for (let i = 0; i < 7; i++) {
		const dayStart = rangeStartMs + i * DAY_MS;
		const key = new Date(dayStart).toISOString().slice(0, 10);
		days.set(key, { key, label: DAY_FORMATTER.format(new Date(dayStart)), entries: [] });
	}

	for (const entry of entries) {
		const key = new Date(entry.airingAt * 1000).toISOString().slice(0, 10);
		const day = days.get(key);
		if (!day) continue;
		day.entries.push({
			...entry,
			time: TIME_FORMATTER.format(new Date(entry.airingAt * 1000))
		});
	}

	return [...days.values()];
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ url }) {
	const rawOffset = Math.trunc(Number(url.searchParams.get('week'))) || 0;
	const weekOffset = Math.max(-MAX_WEEK_OFFSET, Math.min(MAX_WEEK_OFFSET, rawOffset));

	const now = Date.now();
	const rangeStartMs = now + weekOffset * 7 * DAY_MS;
	const rangeEndMs = rangeStartMs + 7 * DAY_MS;

	let days = [];
	let error = '';
	try {
		const entries = await getAiringSchedule({
			start: Math.floor(rangeStartMs / 1000),
			end: Math.floor(rangeEndMs / 1000)
		});
		days = groupByDay(entries, rangeStartMs);
	} catch (err) {
		error = err instanceof Error ? err.message : String(err);
	}

	return {
		days,
		weekOffset,
		canGoEarlier: weekOffset > -MAX_WEEK_OFFSET,
		canGoLater: weekOffset < MAX_WEEK_OFFSET,
		error
	};
}
