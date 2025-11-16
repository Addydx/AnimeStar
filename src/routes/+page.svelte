<script>
	import { popularAnime } from "$lib/api";
    import { onMount } from "svelte"; 

    let animes = [];

    //que es onMount: se ejecuta cuando el componente se monta en el DOM
    //que es DOM: es la estructura del documento HTML
    onMount( async() =>{
        animes = await popularAnime();
    })
</script>

<h1>Animes populares</h1>
<div>
    {#each animes as anime}
        <div>
            <img src={anime.images.jpg.image_url} alt={anime.title}>
            <h2>{anime.title}</h2>
        </div>
    {/each}
</div>