

<script>
    import { onMount } from "svelte";
    import { page } from "$app/state";
    import { store } from "$lib/stores";
    import { useSelect } from "$lib/stores/hooks.svelte";
    import { fetchBookByIdThunk } from "$lib/features/books/bookSlice";
    import { fetchReviewsByBookThunk } from "$lib/features/books/reviewSlice";
    import { goto } from "$app/navigation";
    import BookReviewsSection from "$lib/components/books/BookReviewsSection.svelte";

    const book = useSelect((state) => state.books.data?.selectedBook);
    const reviews = useSelect((state) => state.reviews.data)

    onMount(async () => {
        const id = page.params.id;
        if (!id) {
            goto("/books");
            return;
        }
        await store.dispatch(fetchBookByIdThunk(id));

        //la pageNumber empieza en 0
        await store.dispatch(fetchReviewsByBookThunk({ bookId: id, searchQuery: { pageNumber: 0, pageSize: 40 } }));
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

{#if book()}
    <div class="container py-5">
        <div class="card mb-4">
            <div class="row g-0 align-items-center p-3">
                <div class="col-md-4 text-center">
                    {#if book()?.thumbnailUrl}
                        <img src={book()?.thumbnailUrl} alt="Book cover" class="img-fluid rounded mb-3" />
                    {:else}
                        <div class="book-thumbnail card bg-secondary text-white d-inline-flex align-items-center justify-content-center" style="width:160px;height:220px">No Cover</div>
                    {/if}
                </div>
                <div class="col-md-8">
                    <div class="card-body">
                        <h2 class="card-title">{book()?.title}</h2>
                        <p class="card-subtitle mb-2 text-muted">{#if book()?.authors?.length}by {book()?.authors.map(a => a.name).join(', ')}{:else}Author Unknown{/if}</p>

                        <div class="mb-3">
                            <span class="me-3 text-muted"><strong>Pages:</strong> {book()?.pageCount || 'N/A'}</span>
                            <span class="me-3 text-muted"><strong>Published:</strong> {formatDate(book()?.publishedDate)}</span>
                            {#if book()?.isbn}
                                <span class="me-3 text-muted"><strong>ISBN:</strong> {book()?.isbn}</span>
                            {/if}
                        </div>

                        {#if book()?.categories?.length}
                            <div class="mb-3">
                                {#each book()?.categories as bc}
                                    <span class="badge bg-primary me-1">{bc.name}</span>
                                {/each}
                            </div>
                        {/if}

                        <p class="card-text text-muted">{book()?.description}</p>
                    </div>
                </div>
            </div>
        </div>

        <div class="card border-dashed text-center text-muted p-4">
            <BookReviewsSection bookId={book()?.id} currentUserId={''} reviews={reviews()?.pagedResult?.items} />
        </div>
    </div>
{:else}
    <div class="container py-5">
        <div class="card p-4 text-center">
            <p class="mb-0">Loading book details...</p>
        </div>
        <div class="card border-dashed text-center text-muted p-4 mt-3">
            <div>Reviews section coming soon...</div>
        </div>
    </div>
{/if}