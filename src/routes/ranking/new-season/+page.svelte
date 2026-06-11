
<script lang="ts">
    // page for starting a new season, uniquely a form that receive a name, and then calls the 
    // changeSeasonThunk to start a new season with that name.
    	import { onMount } from "svelte";
	import { useDispatch } from "svedux";
    import type { AppDispatch } from "$lib/stores";
    import { changeSeasonThunk } from "$lib/features/ranking/seasonSlice";
    import { requireAuth } from "$lib/guards/authGuard";
    	import { goto } from "$app/navigation";

    const dispatch = useDispatch<AppDispatch>();

    let seasonName = '';

    onMount(() => {
        requireAuth();
    });

    async function startNewSeason() {
        if (!seasonName || seasonName.trim().length < 3) {
            alert('Please enter a valid season name (at least 3 characters).');
            return;
        }
        try {
            await dispatch(changeSeasonThunk(seasonName.trim()));
            alert('New season started successfully!');
            goto('/ranking'); 
        } catch (err: any) {
            alert(err?.message || 'Failed to start new season');
        }
    }
</script>

<div class="w-100">
    <input type="text" bind:value={seasonName} placeholder="Enter new season name" />
    <button onclick={startNewSeason}>Start New Season</button>
</div>