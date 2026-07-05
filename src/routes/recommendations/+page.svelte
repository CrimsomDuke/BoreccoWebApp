

<script lang="ts">
    import BookSearcher from "$lib/components/recommendations/BookSearcher.svelte";
    import CategorySearcher from "$lib/components/recommendations/CategorySearcher.svelte";
    import type { CategoryDTO } from "$lib/dtos/book_dtos";
    import { recommendationTypes } from "$lib/dtos/recommendationTypes_dtos";
    
    import { goto } from "$app/navigation";

</script>

<main class="container py-5">
    <div class="container-fluid">
        <div class="container mt-5 col-md-12 col">
            <div class="col-md-8 col-lg-6 w-100 text-center mx-auto mb-5">
                <h1 class="display-5 fw-bold text-gradient mb-2">Discover Recommendations</h1>
                <p class="text-white">Find the best content tailored for you.</p>
            </div>

            <div class="container d-flex flex-wrap flex-row justify-content-center w-100">
                {#each recommendationTypes as type}
                    <a href="/recommendations/start?type={type.name}" class="m-2" style="text-decoration: none; min-height: 200px;">
                        <div class="type-card card m-2 text-white text-center" style="width: 18rem; height: 100%;">
                            <div class="card-body {type.colour}">
                                    <h4 class="card-title gradient-color">{type.name}</h4>
                                    <p class="card-text">{type.description}</p>
                                    <p class="card-text">Cost: {type.cost} points</p>
                                </div>
                        </div>
                    </a>
                {/each}
            </div>
        </div>
    </div>
</main>

<style>
    .type-card {
        cursor: pointer;
        transition: transform 0.2s ease-in-out;
    }

    .gradient-color {
        background: linear-gradient(to right, #f0ebec, #67b5e2);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        font-weight: bold;
    }

    .type-card:hover {
        transform: scale(1.05);
    }
</style>