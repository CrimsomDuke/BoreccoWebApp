<script lang="ts">
     import { requireAuth } from "$lib/guards/authGuard";
    import { onMount } from "svelte";
    import { useDispatch } from "svedux";
    import { useSelect } from '$lib/stores/hooks.svelte';
    import type { AppDispatch } from "$lib/stores";
        import { goto } from "$app/navigation";
        import { page } from "$app/state";
        import { fetchClubByIdForPageThunk } from "$lib/features/clubs/clubsSlice";

    
    const dispatch = useDispatch<AppDispatch>();
    const clubs = useSelect((state) => state.clubs);
    const topMembers = useSelect((state) => state.clubs);
    const amIMember = useSelect((state) => state.clubs);

    onMount(async () => {
        requireAuth();

        const id = page.params.id;
        if (!id) {
            goto("/clubs");
            return;
        }

        await dispatch(fetchClubByIdForPageThunk(id));
    })

    const club = $derived(clubs().data?.clubPageData?.club);
    const topMembersList = $derived(clubs().data?.clubPageData?.topMembers ?? []);
    const amIMemberStatus = $derived(clubs().data?.clubPageData?.amIMember ?? false);
    const isLoading = $derived(clubs().loading);
    const error = $derived(clubs().error);
</script>

<main class="container py-5">
<p class="lead text-white">Am I a member? {amIMemberStatus}</p>
<p>{topMembersList.length ?? 0} top members</p>
    {#if isLoading}
        <div class="text-center py-5 my-5">
            <div class="spinner-border text-primary" role="status" style="width: 3.5rem; height: 3.5rem;"></div>
            <p class="mt-3 text-white tracking-wider fw-medium">Consulting Borecco's archives...</p>
        </div>
    {:else if error}
        <div class="alert alert-danger border-0 shadow-sm rounded-3 d-flex align-items-center p-4" role="alert">
            <span class="fs-4 me-3">⚠️</span>
            <div>
                <h4 class="alert-heading fw-bold mb-1">Failed to retrieve records</h4>
                <p class="mb-0 text-opacity-75">{error}</p>
            </div>
        </div>
    {:else if club}
        <div class="row banner-container" style={`background-color: ${club.hexRepresentativeColor};`}>
            <div class="col-12">
                <h1 class="fw-bold text-white">{club.name}</h1>
                <h5 class="text-gray">{club.description}</h5>
            </div>
        </div>
    {/if}
</main>

<style>
    .banner-container{
        height: 300px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
    }
</style>