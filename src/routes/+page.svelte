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

<h1 class="title">Animes populares</h1>
<div class="grid-container">
    {#each animes as anime}
        <div class="card">
            <img src={anime.images.jpg.image_url} alt={anime.title}>
            <h2 class="anime-title">{anime.title}</h2>
        </div>
    {/each}
</div>

<style>
    .title{
        text-align: center;
        color: blueviolet;
    }

    .grid-container{
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    }

    .card{
        background: white;
    }
</style>