<script lang="ts" generics="T extends GenericRankingItem">

    import type { GenericRankingItem } from "$lib/dtos/generic_helpers";

    interface Props<T> {
        itemList: T[];
        itemRenderer?: (item: T, index: number) => string;
        emptyMessage?: string;
        sortingFunction?: (a: T, b: T) => number;
        showHeaders?: boolean;
        title?: string;
        subtitle?: string;
    }

    const { 
        itemList, 
        itemRenderer, 
        emptyMessage = "No items to display.", 
        sortingFunction,
        showHeaders = true,
        title = "Current Season Ranking",
        subtitle = "Check out the top performers of the current season."
    }: Props<T> = $props();


    function getRankingClass(position: number): string {
        if (position === 1) return 'gold';
        if (position === 2) return 'silver';
        if (position === 3) return 'bronze';
        return '';
    }

    // Sort the items
    const sortedItemList = $derived(() => {
        if (!itemList || itemList.length === 0) return [];
        if (sortingFunction) {
            return [...itemList].sort(sortingFunction);
        }
        return itemList;
    });
</script>

<div class="w-100">
    {#if title}
        <h1 class="leaderboard-title">{title}</h1>
    {/if}

    {#if subtitle && sortedItemList().length > 0}
        <div class="container">
            <p class="subtitle">{subtitle}</p>
        </div>
    {/if}

    {#if sortedItemList().length === 0}
        <div class="empty-message">{emptyMessage}</div>
    {:else}
        <table class="leaderboard-table">
            {#if showHeaders}
                <thead>
                    <tr>
                        <th>Position</th>
                        <th>User</th>
                        <th>Score</th>
                        {#if itemRenderer}
                            <th>Details</th>
                        {/if}
                    </tr>
                </thead>
            {/if}
            <tbody>
                {#each sortedItemList() as item, index (index)}
                    <tr 
                        class={getRankingClass(index + 1)}
                    >
                        <td class="rank-cell">
                            <span class="rank-number">{index + 1}</span>
                        </td>
                        <td>
                            {#if itemRenderer}
                                {@html itemRenderer(item, index)}
                            {:else}
                                {item.name || 'Unknown User'}
                            {/if}
                        </td>
                        <td class="score-cell">{item.score || 0}</td>
                        {#if itemRenderer}
                            <td>{@html itemRenderer(item, index)}</td>
                        {/if}
                    </tr>
                {/each}
            </tbody>
        </table>
    {/if}
</div>

<style>
    .leaderboard-table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 2rem;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 2px 8px rgba(0,0,0,0.07);
        background: white;
    }

    .leaderboard-table th {
        font-weight: 600;
        letter-spacing: 0.03em;
        padding: 0.75rem 1.2rem;
        text-align: left;
        border-bottom: 2px solid #e0e0e0;
        background: #f8f9fa;
        color: #333;
    }

    .leaderboard-table td {
        padding: 0.75rem 1.2rem;
        text-align: left;
        border-bottom: 1px solid #f0f0f0;
        color: #555;
    }

    .leaderboard-table tr:last-child td {
        border-bottom: none;
    }

    .leaderboard-table tr:hover {
        background-color: rgba(0, 0, 0, 0.02);
    }

    .leaderboard-table tr.highlight {
        font-weight: bold;
        background-color: rgba(25, 118, 210, 0.08);
    }

    .leaderboard-title {
        margin-top: 2rem;
        margin-bottom: 0.5rem;
        text-align: center;
        font-size: 2rem;
        font-weight: 700;
        color: #1976d2;
    }

    .subtitle {
        text-align: center;
        color: #666;
        margin-bottom: 1rem;
        font-size: 1rem;
    }

    .empty-message {
        text-align: center;
        margin-top: 2rem;
        padding: 2rem;
        color: #888;
        font-size: 1.1rem;
        background: #f8f9fa;
        border-radius: 8px;
    }

    .rank-cell {
        font-weight: 600;
        width: 80px;
    }

    .rank-number {
        display: inline-block;
        width: 30px;
        height: 30px;
        line-height: 30px;
        text-align: center;
        border-radius: 50%;
        background: #f0f0f0;
        font-size: 0.85rem;
    }

    .score-cell {
        font-weight: 600;
        color: #1976d2;
    }

    /* Medal styles */
    .gold {
        background-color: #ffd70033 !important;
    }
    .gold .rank-number {
        background: #ffd700;
        color: #8B7500;
    }

    .silver {
        background-color: #c0c0c033 !important;
    }
    .silver .rank-number {
        background: #c0c0c0;
        color: #555;
    }

    .bronze {
        background-color: #cd7f3233 !important;
    }
    .bronze .rank-number {
        background: #cd7f32;
        color: white;
    }

    /* Dark mode support */
    @media (prefers-color-scheme: dark) {
        .leaderboard-table {
            background: #1a1a1a;
        }
        .leaderboard-table th {
            background: #2a2a2a;
            color: #e0e0e0;
            border-bottom-color: #333;
        }
        .leaderboard-table td {
            color: #bbb;
            border-bottom-color: #2a2a2a;
        }
        .leaderboard-title {
            color: #4da3ff;
        }
        .subtitle {
            color: #999;
        }
        .empty-message {
            background: #1a1a1a;
            color: #666;
        }
        .rank-number {
            background: #2a2a2a;
            color: #888;
        }
    }
</style>