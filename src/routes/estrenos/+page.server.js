import { getAiringSchedule } from '#lib/services/anilist.js';
import { publicMessage } from '#lib/server/errors.js';
import { groupByDay, validTimeZone } from '#lib/schedule.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_WEEK_OFFSET = 8;

/** @type {import('./$types').PageServerLoad} */
export async function load({ url, cookies }) {
	const rawOffset = Math.trunc(Number(url.searchParams.get('week'))) || 0;
	const weekOffset = Math.max(-MAX_WEEK_OFFSET, Math.min(MAX_WEEK_OFFSET, rawOffset));

	const timeZone = validTimeZone(cookies.get('tz'));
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
		days = groupByDay(entries, rangeStartMs, timeZone);
	} catch (err) {
		error = publicMessage(err, 'No se pudo cargar el calendario. Inténtalo en un momento.');
	}

	return {
		days,
		timeZone,
		weekOffset,
		canGoEarlier: weekOffset > -MAX_WEEK_OFFSET,
		canGoLater: weekOffset < MAX_WEEK_OFFSET,
		error
	};
}
