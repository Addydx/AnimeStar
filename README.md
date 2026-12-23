<div align="center">

# AnimeStar ✨

**Cada anime es una estrella.** Descubre series, mira qué se estrena hoy y arma tu propia constelación.

![SvelteKit](https://img.shields.io/badge/SvelteKit-FF3E00?style=for-the-badge&logo=svelte&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Kubernetes](https://img.shields.io/badge/K3s-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/portada-claro.png">
  <img src="docs/portada-oscuro.png" alt="Portada de AnimeStar: los anime populares flotan como estrellas y se unen por género" width="900">
</picture>

</div>

## Qué puedes hacer

- 🌌 **Explorar el cielo:** las líneas unen los anime que comparten género. Las estrellas se arrastran y se abren con un toque.
- 📅 **Ver los estrenos** de la semana en tu hora local.
- 🔎 **Buscar** y consultar la ficha, el tráiler y los episodios de cada serie.
- ⭐ **Llevar tu lista** con episodios vistos, calificación y estadísticas (con cuenta).
- 🌗 **Cambiar de cielo:** noche estrellada o día con pétalos.

<img src="docs/estrenos.png" alt="Calendario de estrenos por día y hora" width="900">

## Tecnología

| Parte           | Con qué                                 |
| --------------- | --------------------------------------- |
| Aplicación      | SvelteKit 3, Svelte 5, Node 22          |
| Cuentas y datos | Supabase (Auth y Postgres)              |
| Catálogo        | API de AniList; noticias de MyAnimeList |
| Despliegue      | Docker, GitHub Actions, K3s con Fleet   |

## Correrlo en tu máquina

Necesitas Node 22.17 o superior.

```bash
npm install
npm run dev
```

Sin más configuración funciona como catálogo. Para activar cuentas, listas y comentarios, copia `.env.example` a `.env` y pon los datos de tu proyecto de Supabase.

| Comando         | Para qué                 |
| --------------- | ------------------------ |
| `npm test`      | Pruebas                  |
| `npm run lint`  | Revisar el formato       |
| `npm run build` | Compilar para producción |

## Seguridad

- Cada PR pasa por Gitleaks (claves), Trivy (dependencias e imagen), pruebas y un arranque real del contenedor.
- La imagen corre sin root, con el sistema de archivos de solo lectura, y se firma con Cosign.
- La app envía una política de contenido estricta y no muestra errores internos.

¿Encontraste una falla? Repórtala en privado desde la pestaña [Security](https://github.com/Addydx/AnimeStar/security).

## Créditos

Datos e imágenes de [AniList](https://anilist.co) y noticias de [MyAnimeList](https://myanimelist.net). Las portadas pertenecen a sus autores.

Hecho por [Alex Méndez](https://addydx.com). Código con licencia [MIT](LICENSE).
