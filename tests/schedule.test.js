import assert from 'node:assert/strict';
import { test } from 'node:test';
import { groupByDay, validTimeZone } from '../src/lib/schedule.js';

test('usa el día y la hora de quien mira', () => {
	// 02:30 UTC del 24 son las 20:30 del 23 en Ciudad de México.
	const airingAt = Date.UTC(2026, 11, 24, 2, 30) / 1000;
	const start = Date.UTC(2026, 11, 23, 18);
	const mexico = groupByDay([{ episode: 1, airingAt, media: {} }], start, 'America/Mexico_City');
	assert.equal(mexico.length, 7);
	assert.equal(mexico[0].key, '2026-12-23');
	assert.match(mexico[0].entries[0].time, /^8:30/);

	const tokyo = groupByDay([{ episode: 1, airingAt, media: {} }], start, 'Asia/Tokyo');
	assert.match(tokyo.find((day) => day.entries.length).entries[0].time, /^11:30/);
});

test('ignora zonas horarias inventadas', () => {
	assert.equal(validTimeZone('Marte/Olimpo'), 'America/Mexico_City');
	assert.equal(validTimeZone(undefined), 'America/Mexico_City');
	assert.equal(validTimeZone('Asia/Tokyo'), 'Asia/Tokyo');
});
