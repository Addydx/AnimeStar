const BASE = 'http://interno.invalid';

/**
 * Devuelve una ruta de este sitio, o `/` si el valor apunta a otro lado.
 * Comparar solo el primer `/` no basta: `//otro.com` y `/\otro.com` también salen del sitio.
 * @param {string | null | undefined} value
 */
export function safePath(value) {
	if (!value?.startsWith('/')) return '/';
	try {
		const url = new URL(value, BASE);
		const path = url.pathname + url.search + url.hash;
		return url.origin === BASE && !path.startsWith('//') ? path : '/';
	} catch {
		return '/';
	}
}
