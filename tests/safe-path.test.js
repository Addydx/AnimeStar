import assert from 'node:assert/strict';
import { test } from 'node:test';
import { safePath } from '../src/lib/safe-path.js';

test('conserva rutas del sitio', () => {
	for (const path of ['/', '/mi-lista', '/anime/52991?x=1#comentarios']) {
		assert.equal(safePath(path), path);
	}
});

test('rechaza destinos fuera del sitio', () => {
	const bad = [
		null,
		'',
		'mi-lista',
		'https://otro.com',
		'//otro.com',
		'/\\otro.com',
		'/.//otro.com',
		'/\t/otro.com',
		'javascript:alert(1)'
	];
	for (const value of bad) assert.equal(safePath(value), '/', String(value));
});
