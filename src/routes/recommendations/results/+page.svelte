<script lang="ts">
    import { onMount } from 'svelte';
    import { requireAuth } from "$lib/guards/authGuard";
    import { useDispatch } from "svedux";
    import { useSelect } from '$lib/stores/hooks.svelte';
    import type { AppDispatch } from "$lib/stores";
    import RouletteWheel from '$lib/components/shared/RouletteWheel.svelte';

    const AVAILABLE_STATES = ["LOADING", "RECOMMENDATIONS_FETCHED", "WHEEL_SPINNING", "WHEEL_RESULT", "ERROR"]; 
    const pageState = $state("LOADING"); // Initial state

    let selectedIndex = $state(-1); // Index of the selected recommendation

</script>


{#if pageState === "LOADING"}
    <div class="d-flex justify-content-center align-items-center" style="height: 100vh;">
        <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
        </div>
    </div>

    <div class="d-flex justify-content-center align-items-center" style="height: 100vh;">
        <div class="container">
            <RouletteWheel items={["asdasdasdasdasdasdads", "qwe", "zxc", "sadasd", "asdasd"]} onComplete={(index, item) => { selectedIndex = index; }} />
        </div>
    </div>
        <p>{selectedIndex}</p>
{:else if pageState === "RECOMMENDATIONS_FETCHED"}
    <div class="d-flex justify-content-center align-items-center" style="height: 100vh;">
        <div class="container">
            <RouletteWheel items={["asd", "qwe", "zxc"]} onComplete={(index, item) => { selectedIndex = index; }} />
        </div>
    </div>

{:else if pageState === "WHEEL_SPINNING"}
    <p>asd</p>
{:else if pageState === "WHEEL_RESULT"}

{:else if pageState === "ERROR"}
    <div class="alert alert-danger" role="alert">
        An error occurred while fetching recommendations. Please try again later.
    </div>
{/if}
