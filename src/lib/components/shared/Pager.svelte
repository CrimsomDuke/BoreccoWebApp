

<script lang="ts">

    import { COLORS } from '../pressets';

    interface Props {
        currentPage: number;
        totalCount: number;
        pageSize: number;
        onPageChange: (page: number) => void;
    }

    const { currentPage, totalCount, pageSize, onPageChange }: Props = $props();

    const totalPages = $derived(Math.floor(totalCount / pageSize));
    const totalDisplayablePages = $derived(Math.min(totalPages, 5));

    const range = $derived(() => {
        const start = Math.max(1, currentPage - 2);
        const end = Math.min(totalPages, currentPage + 2);
        return Array.from({ length: end - start + 1 }, (_, i) => start + i);
    })

</script>

<div class="d-flex justify-content-center align-items-center my-4">
    <button class="btn btn-secondary mx-1" onclick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}>
        Previous
    </button>
    <span class="mx-2">Page {currentPage + 1 } of {totalPages} ({totalCount} items)</span>
    {#if totalPages > 1}
        <div class="btn-group mx-2" role="group">
            {#each range() as page}
                <button 
                    class="btn btn-sm {page === currentPage ? 'btn-primary' : 'btn-outline-primary'}" 
                    onclick={() => onPageChange(page)} 
                    disabled={page === currentPage}>
                    {page}
                </button>
            {/each}
        </div>
    {/if}
    <p>{currentPage}</p>
    <button class="btn btn-secondary mx-1 {currentPage + 1 === totalPages ? 'disabled' : ''}" onclick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages}>
        Next
    </button>
</div>