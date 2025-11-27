const BASE_URL = 'https://api.jikan.moe/v4';

/**
 * Fetch anime details by ID
 * @param {number} id
 * @returns {Promise<any>}
 */
export async function getAnimeById(id) {
    const response = await fetch(`${BASE_URL}/anime/${id}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch anime with ID ${id}`);
    }
    const data = await response.json();
    return data.data;
}

/**
 * Search for animes
 * @param {string} query
 * @returns {Promise<any[]>}
 */
export async function searchAnime(query) {
    const response = await fetch(`${BASE_URL}/anime?q=${encodeURIComponent(query)}&limit=10`);
    if (!response.ok) {
        throw new Error('Failed to search anime');
    }
    const data = await response.json();
    return data.data;
}

/**
 * Fetch details for multiple animes by ID (with delay to respect rate limits)
 * @param {number[]} ids
 * @returns {Promise<any[]>}
 */
export async function getAnimesByIds(ids) {
    const results = [];
    for (const id of ids) {
        try {
            const anime = await getAnimeById(id);
            results.push(anime);
            // Jikan rate limit is roughly 3 requests per second, so we wait a bit
            await new Promise((resolve) => setTimeout(resolve, 350));
        } catch (error) {
            console.error(error);
        }
    }
    return results;
}
