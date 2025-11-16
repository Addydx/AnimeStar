export async function popularAnime(){
    const res = await fetch('https://api.jikan.moe/v4/top/anime');
    const data = await res.json();//esto es una promesa 
    return data.data;
}