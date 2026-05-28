

<script lang="ts">

    import { COLORS } from '../pressets';

    interface Props {
        currentPage: number;
        totalCount: number;
        pageSize: number;
        onPageChange: (page: number) => void;
    }

    const { currentPage, totalCount, pageSize, onPageChange }: Props = $props();

    const totalPages = $derived(Math.ceil(totalCount / pageSize));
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
    <span class="mx-2">Page {currentPage} of {totalPages} ({totalCount} items)</span>
    {#each range() as page, i}
        <button class="btn btn-outline-secondary mx-1" onclick={() => onPageChange(page)} disabled={currentPage === page} 
            style="background-color: {currentPage === page ? COLORS.primary : 'transparent'}">
            {page}
        </button>
    {/each}
    <button class="btn btn-secondary mx-1" onclick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages}>
        Next
    </button>
</div>