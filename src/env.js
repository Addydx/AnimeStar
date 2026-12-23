import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value) => value?.trim() || undefined;

/**
 * Se leen al arrancar, no al compilar: la misma imagen sirve en cualquier entorno.
 * Sin ellas, AnimeStar funciona como catálogo, sin cuentas ni comentarios.
 */
export const variables = defineEnvVars({
	PUBLIC_SUPABASE_URL: {
		public: true,
		schema: optional,
		description: 'URL del proyecto de Supabase'
	},
	PUBLIC_SUPABASE_PUBLISHABLE_KEY: {
		public: true,
		schema: optional,
		description: 'Clave publicable. Es pública: lo que protege los datos son las políticas RLS'
	}
});
