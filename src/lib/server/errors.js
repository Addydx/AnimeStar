/**
 * Deja el detalle en el registro del servidor y devuelve un texto apto para el público:
 * los mensajes de la base revelan nombres de tablas, columnas y políticas.
 * @param {unknown} error
 * @param {string} message
 */
export function publicMessage(error, message) {
	if (!error) return '';
	console.error(message, error);
	return message;
}
