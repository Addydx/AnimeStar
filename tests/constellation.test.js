import assert from 'node:assert/strict';
import { test } from 'node:test';
import { connectStars, pickStars, shortTitle } from '../src/lib/constellation.js';

const anime = (mal_id, title) => ({
	mal_id,
	title,
	images: { jpg: { image_url: 'x' } },
	genres: []
});

test('une solo las que comparten género y no cierra vueltas', () => {
	const stars = [['Drama'], ['Drama'], ['Drama'], ['Deportes']].map((genres) => ({ genres }));
	const points = [0, 1, 2, 3].map((x) => ({ x, y: 0 }));
	assert.deepEqual(connectStars(stars, points), [
		[0, 1],
		[1, 2]
	]);
});

test('no repite anime ni franquicia', () => {
	const lists = [
		[anime(1, 'Black Clover'), anime(2, 'Black Clover Season 2')],
		[anime(1, 'Black Clover'), anime(3, 'Frieren')]
	];
	assert.deepEqual(
		pickStars(lists, 5).map((star) => star.mal_id),
		[1, 3]
	);
});

test('acorta títulos sin perder el nombre', () => {
	assert.equal(shortTitle('Frieren: Beyond Journey’s End'), 'Frieren');
	assert.equal(shortTitle('Gintama Season 3'), 'Gintama');
	assert.equal(shortTitle('Re:ZERO'), 'Re:ZERO');
	assert.equal(shortTitle('Season 2'), 'Season 2');
});
