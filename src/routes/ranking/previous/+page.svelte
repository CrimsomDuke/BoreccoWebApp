<script lang="ts">
    import { onMount } from "svelte";
    import { useDispatch } from "svedux";
    import type { AppDispatch } from "$lib/stores";
    import { useSelect } from "$lib/stores/hooks.svelte";
    import { fetchPreviousSeasonRankingThunk, clearRankingState } from "$lib/features/ranking/rankingSlice";
    import { fetchSeasonsThunk } from "$lib/features/ranking/seasonSlice";
    import { requireAuth } from "$lib/guards/authGuard";
    import { goto } from "$app/navigation";

    const DEFAULT_TOP_N = 30;
    const dispatch = useDispatch<AppDispatch>();

    const ranking = useSelect((state) => state.ranking);
    const user = useSelect((state) => state.user);
    const seasons = useSelect((state) => state.season);

    let selectedSeason: string = $state(""); // Made a reactive rune variable for Svelte 5 consistency

    onMount(async () => {
        requireAuth();
        if (!seasons()?.data && !seasons()?.loading) {
            await dispatch(fetchSeasonsThunk());
        }
    });

    async function fetchRankingForSeason(seasonName: string) {
        dispatch(clearRankingState());
        if (!seasonName) return;
        await dispatch(fetchPreviousSeasonRankingThunk({ seasonName, topN: DEFAULT_TOP_N }));
    } 

    function getRankingClass(position: number) {
        if (position === 1) return 'gold';
        if (position === 2) return 'silver';
        if (position === 3) return 'bronze';
        return '';
    }
</script>

<div>
    <h1 class="leaderboard-title">{selectedSeason} Season Rankingsss</h1>

    <p>{ranking().data === null} asdasd</p>

    {#if seasons()?.loading}
        <div class="loading-message">Loading seasons...</div>
    {:else if seasons()?.error}
        <div class="error-message">{seasons().error}</div>
    {:else if seasons()?.data && seasons().data?.length! > 0}
        <div class="container mb-3">
            <label for="season-select" class="form-label">Select a season:</label>
            <select
                id="season-select"
                class="form-select"
                bind:value={selectedSeason}
                onchange={async () => await fetchRankingForSeason(selectedSeason)}
            >
                <option value="" disabled selected>Select a season</option>
                {#each seasons().data as season}
                    <option value={season.seasonName}>
                        {season.seasonName} {season.finished ? '(finished)' : ''}
                    </option>
                {/each}
            </select>
        </div>

        {#if selectedSeason}
            {#if ranking()?.loading}
                <div class="loading-message">Loading ranking...</div>
            {:else if ranking()?.error}
                <div class="error-message">{ranking().error}</div>
            {:else if !ranking()?.data || !ranking()?.data?.items || ranking().data?.items.length === 0}
                <div class="loading-message fw-bold my-4">
                    No records were found in this season.
                </div>
            {:else}
                <div class="container">
                    <h2>Top reviewers for {selectedSeason}</h2>
                    <p>Check out the top {ranking().data?.items.length} performers of {selectedSeason}.</p>
                </div>
                
                <table class="leaderboard-table">
                    <thead>
                        <tr>
                            <th>Position</th>
                            <th>User</th>
                            <th>Score</th>
                        </tr>
                    </thead>
                    <tbody>
                        {#each ranking().data?.items as item}
                            <tr class={getRankingClass(item.position) || (user()?.data?.id === item.userId ? 'highlight' : '')}>
                                <td>{item.position}</td>
                                <td>{item.userName}</td>
                                <td>{item.seasonScore}</td>
                            </tr>
                        {/each}
                    </tbody>
                </table>

                {#if ranking().data?.currentUserRanking && !ranking().data?.items.some(i => i.userId === user()?.data?.id)}
                    <div class="leaderboard-table {getRankingClass(ranking().data?.currentUserRanking!.position!)}" style="margin-top:1.5rem;">
                        <div style="padding:1rem; font-weight:bold; border-radius:8px;">
                            Your position: #{ranking().data?.currentUserRanking!.position} — {ranking().data?.currentUserRanking!.userName} ({ranking().data?.currentUserRanking!.seasonScore} pts)
                        </div>
                    </div>
                {/if}
            {/if}
        {/if}
    {:else}
        <div class="loading-message">No seasons available.</div>
    {/if}

    <div class="container m-3 d-flex align-items-center justify-content-center flex-column">
        <button class="btn btn-secondary mt-2" onclick={() => {
            goto('/ranking')
        }}>
            Back to Current Season
        </button>
    </div>
</div>

<style>
    /* Styling elements remain clean and intact */
    .leaderboard-table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 2rem;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 2px 8px rgba(0,0,0,0.07);
    }
    .leaderboard-table th, .leaderboard-table td {
        padding: 0.75rem 1.2rem;
        text-align: left;
        border-bottom: 1px solid;
    }
    .leaderboard-table th {
        font-weight: 600;
        letter-spacing: 0.03em;
    }
    .leaderboard-table tr.highlight {
        font-weight: bold;
    }
    .leaderboard-table tr:last-child td {
        border-bottom: none;
    }
    .leaderboard-title {
        margin-top: 2rem;
        margin-bottom: 1rem;
        text-align: center;
        font-size: 2rem;
        font-weight: 700;
        color: #1976d2;
    }
    .error-message {
        color: #d32f2f;
        text-align: center;
        margin-top: 1rem;
    }
    .loading-message {
        text-align: center;
        margin-top: 2rem;
        color: #888;
    }
    .gold { background-color: #ffd70033; }
    .silver { background-color: #c0c0c033; }
    .bronze { background-color: #cd7f3233; }
</style>