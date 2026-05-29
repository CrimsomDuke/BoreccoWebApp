
<script lang="ts">
	import { onMount } from "svelte";
	import { useDispatch } from "svedux";
	import type { AppDispatch } from "$lib/stores";
	import { useSelect } from "$lib/stores/hooks.svelte";
	import { fetchCurrentSeasonRankingThunk, clearRankingState } from "$lib/features/ranking/rankingSlice";
	import { requireAuth } from "$lib/guards/authGuard";
	import { goto } from "$app/navigation";

	const DEFAULT_TOP_N = 30;
	const dispatch = useDispatch<AppDispatch>();

	const ranking = useSelect((state) => state.ranking);
	const user = useSelect((state) => state.user);

	onMount(async () => {
		requireAuth();
		dispatch(clearRankingState()); // Clear Ranking, me habia olvidado de esta mierda
		if (!ranking()?.data && !ranking()?.loading) {
			await dispatch(fetchCurrentSeasonRankingThunk(DEFAULT_TOP_N));
		}
	});

    function getRankingClass(position: number){
        if(position === 1) return 'gold';
        if(position === 2) return 'silver';
        if(position === 3) return 'bronze';
        return '';
    }
</script>

<div class="w-100">
	<h1 class="leaderboard-title">Current Season Ranking</h1>

	{#if ranking()?.loading}
		<div class="loading-message">Loading ranking...</div>
	{:else if ranking()?.error}
		<div class="error-message">{ranking().error}</div>
	{:else if ranking().data?.items?.length! > 0}
        <div class="container">
            <h1>These are the best reviewers of the season!</h1>
            <p>Check out the top {ranking().data?.totalCount} performers of the current season.</p>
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
				{#each ranking()?.data?.items ?? [] as item}
					<tr class={getRankingClass(item.position) || (user()?.data?.id === item.userId ? 'highlight' : '')}>
						<td>{item.position}</td>
						<td>{item.userName}</td>
						<td>{item.seasonScore}</td>
					</tr>
				{/each}
			</tbody>
		</table>
		{#if ranking()?.data?.currentUserRanking && !(ranking()?.data?.items ?? []).some(i => i.userId === user()?.data?.id)}
			<div class="leaderboard-table {getRankingClass(ranking().data?.currentUserRanking?.position!)}" style="margin-top:1.5rem;">
				<div style="padding:1rem; font-weight:bold; border-radius:8px;">
					Your position: #{ranking().data?.currentUserRanking?.position} — {ranking().data?.currentUserRanking?.userName} ({ranking().data?.currentUserRanking?.seasonScore} pts)
				</div>
			</div>
		{/if}
	{:else}
		<div class="loading-message">No ranking data available.</div>
	{/if}

    <div style="margin-top:7rem;">
    </div>

    <div class="container m-3 ">
        <h5>Don't you wanna check out the ranking of previous seasons?</h5>
        <button class="btn btn-primary mt-2" onclick={() => goto('/ranking/previous')}>
            View Past Seasons
        </button>
    </div>
</div>

<style>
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

    .gold {
        background-color: #ffd70033;
    }
    .silver {
        background-color: #c0c0c033;
    }
    .bronze {
        background-color: #cd7f3233;
    }
</style>
