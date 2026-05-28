

<script>
    import { onMount } from "svelte";
    import { page } from "$app/state";
    import { store } from "$lib/stores";
    import { useSelect } from "$lib/stores/hooks.svelte";
    import { fetchBookByIdThunk } from "$lib/features/books/bookSlice";
    import { goto } from "$app/navigation";

    const book = useSelect((state) => state.books.data?.selectedBook);

    onMount(async () => {
        const id = page.params.id;
        if (!id) {
            goto("/books");
            return;
        }
        await store.dispatch(fetchBookByIdThunk(id));
    });

    // Helper functions for formatting
    /**
     * @param {string | number | Date | undefined} dateStr
     */
    function formatDate(dateStr) {
        if (!dateStr) return "Unknown";
        const date = new Date(dateStr);
        return date.toLocaleDateString();
    }
</script>

<style>
    .book-page-container {
        min-height: 80vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #f8fafc 60%, #e0e7ff 100%);
        padding: 2rem 0;
    }
    .book-card {
        background: #fff;
        border-radius: 1.5rem;
        box-shadow: 0 6px 32px 0 rgba(60,72,100,0.12);
        padding: 2.5rem 2rem 2rem 2rem;
        max-width: 600px;
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-bottom: 2.5rem;
        position: relative;
    }
    .book-thumbnail {
        width: 160px;
        height: 220px;
        object-fit: cover;
        border-radius: 0.5rem;
        box-shadow: 0 2px 12px 0 rgba(60,72,100,0.10);
        margin-bottom: 1.5rem;
        background: #f3f4f6;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
        color: #a1a1aa;
    }
    .book-title {
        font-size: 2.2rem;
        font-weight: 700;
        color: #1e293b;
        margin-bottom: 0.5rem;
        text-align: center;
    }
    .book-author {
        font-size: 1.1rem;
        color: #475569;
        margin-bottom: 1.2rem;
        text-align: center;
    }
    .book-meta {
        display: flex;
        gap: 1.5rem;
        margin-bottom: 1.2rem;
        flex-wrap: wrap;
        justify-content: center;
    }
    .book-meta-item {
        font-size: 0.98rem;
        color: #64748b;
        background: #f1f5f9;
        border-radius: 0.5rem;
        padding: 0.3rem 0.8rem;
        margin-bottom: 0.3rem;
    }
    .book-description {
        font-size: 1.08rem;
        color: #334155;
        margin-bottom: 1.5rem;
        text-align: center;
        line-height: 1.6;
    }
    .book-categories {
        display: flex;
        gap: 0.7rem;
        flex-wrap: wrap;
        justify-content: center;
        margin-bottom: 1.5rem;
    }
    .category-badge {
        background: #6366f1;
        color: #fff;
        border-radius: 0.5rem;
        padding: 0.2rem 0.8rem;
        font-size: 0.93rem;
        font-weight: 500;
        letter-spacing: 0.02em;
    }
    .reviews-section-placeholder {
        width: 100%;
        max-width: 600px;
        min-height: 120px;
        margin: 0 auto;
        background: #f8fafc;
        border: 2px dashed #c7d2fe;
        border-radius: 1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #6366f1;
        font-size: 1.15rem;
        font-style: italic;
        opacity: 0.7;
        margin-bottom: 2rem;
    }
</style>

{#if book()}
    <div class="book-page-container">
        <div class="book-card">
            {#if book()?.thumbnailUrl}
                <img class="book-thumbnail" src={book()?.thumbnailUrl} alt="Book cover" />
            {:else}
                <div class="book-thumbnail">No Cover</div>
            {/if}
            <div class="book-title">{book()?.title}</div>
            <div class="book-author">
                {#if book()?.authors?.length}
                    by {book()?.authors.map(a => a.name).join(', ')}
                {:else}
                    Author Unknown
                {/if}
            </div>
            <div class="book-meta">
                <div class="book-meta-item"><strong>Pages:</strong> {book()?.pageCount || 'N/A'}</div>
                <div class="book-meta-item"><strong>Published:</strong> {formatDate(book()?.publishedDate)}</div>
                {#if book()?.isbn}
                    <div class="book-meta-item"><strong>ISBN:</strong> {book()?.isbn}</div>
                {/if}
            </div>
            <div class="book-categories">
                    {#each book()?.categories as bc}
                        <span class="category-badge">{bc.name}</span>
                    {/each}
            </div>
            <div class="book-description">{book()?.description}</div>
        </div>
        <div class="reviews-section-placeholder">
            Reviews section coming soon...
        </div>
    </div>
{:else}
    <div class="book-page-container">
        <div class="book-card">
            <p>Loading book details...</p>
        </div>
        <div class="reviews-section-placeholder">
            Reviews section coming soon...
        </div>
    </div>
{/if}