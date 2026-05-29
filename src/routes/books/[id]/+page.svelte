<script>
    import { onMount } from "svelte";
    import { page } from "$app/state";
    import { store } from "$lib/stores";
    import { useSelect } from "$lib/stores/hooks.svelte";
    import { fetchBookByIdThunk } from "$lib/features/books/bookSlice";
    import { fetchReviewsByBookThunk } from "$lib/features/books/reviewSlice";
    import { goto } from "$app/navigation";
    import BookReviewsSection from "$lib/components/books/BookReviewsSection.svelte";

    const bookState = useSelect((state) => state.books);
    const reviewsState = useSelect((state) => state.reviews)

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

    const book = $derived(bookState()?.data?.selectedBook);
    const isLoading = $derived(bookState().loading);
    const error = $derived(bookState().error);
    const reviewsList = $derived(reviewsState().data?.pagedResult?.items ?? []);

    const authorsList = $derived(book?.authors?.map(a => a.name).join(', ') || 'Author Unknown');
    const displayYear = $derived(book?.publishedDate ? new Date(book.publishedDate).getFullYear() : 'N/A');
</script>
<div class="container py-5">
    {#if isLoading}
        <!-- 1. Centralized Premium Loading Skeleton State -->
        <div class="text-center py-5 my-5">
            <div class="spinner-border text-primary" role="status" style="width: 3.5rem; height: 3.5rem;"></div>
            <p class="mt-3 text-white tracking-wider fw-medium">Consulting Borecco's archives...</p>
        </div>
    {:else if error}
        <!-- 2. Clean Error Fallback Bracket -->
        <div class="alert alert-danger border-0 shadow-sm rounded-3 d-flex align-items-center p-4" role="alert">
            <span class="fs-4 me-3">⚠️</span>
            <div>
                <h4 class="alert-heading fw-bold mb-1">Failed to retrieve records</h4>
                <p class="mb-0 text-opacity-75">{error}</p>
            </div>
        </div>
    {:else if book}
        <!-- 3. Main Document Display Profile Panel -->
        <div class="card border-0 bg-dark text-white rounded-4 shadow overflow-hidden mb-5">
            <div class="row g-0 align-items-stretch">
                <div class="col-md-4 bg-black bg-opacity-30 d-flex align-items-center justify-content-center p-2">
                    {#if book.thumbnailUrl}
                        <img 
                            src={book.thumbnailUrl} 
                            alt="Cover of {book.title}" 
                            class="img-fluid rounded-3 shadow-lg my-3 book-cover" 
                        />
                    {:else}
                        <div class="book-thumbnail-placeholder d-flex flex-column align-items-center justify-content-center bg-secondary bg-opacity-20 text-white rounded-3 shadow-inner">
                            <span class="small fw-bold text-uppercase tracking-widest">No Cover Art</span>
                        </div>
                    {/if}
                </div>

                <!-- Text metadata column block -->
                <div class="col-md-8 d-flex flex-column justify-content-between">
                    <div class="card-body p-4 p-lg-5">
                        <h1 class="display-6 fw-black text-warning mb-2">{book.title}</h1>
                        <p class="lead text-white mb-4 fw-medium">by {authorsList}</p>

                        <!-- Catalog Inline Parameter Badges Deck -->
                        <div class="d-flex flex-wrap gap-4 my-4 pb-4 border-bottom border-secondary border-opacity-10 text-white small">
                            <div><strong class="text-white-emphasis">Pages:</strong> <span class="text-white bg-light bg-opacity-10 px-2 py-1 rounded">{book.pageCount || 'N/A'}</span></div>
                            <div><strong class="text-white-emphasis">Released:</strong> <span class="text-white bg-light bg-opacity-10 px-2 py-1 rounded">{displayYear}</span></div>
                            {#if book.isbn}
                                <div><strong class="text-white-emphasis">ISBN:</strong> <span class="text-white bg-light bg-opacity-10 px-2 py-1 rounded font-monospace">{book.isbn}</span></div>
                            {/if}
                        </div>

                        <!-- Genre Categories Block -->
                        {#if book.categories?.length}
                            <div class="mb-4">
                                {#each book.categories as category}
                                    <span class="badge bg-primary bg-opacity-25 text-primary border border-primary border-opacity-20 px-3 py-2 rounded-2 me-1 small mb-1">
                                        {category.name}
                                    </span>
                                {/each}
                            </div>
                        {/if}

                        <!-- Description Summary Segment -->
                        <div class="mt-4">
                            <h5 class="h6 text-uppercase tracking-wider text-white fw-bold mb-2">Synopsis</h5>
                            <p class="card-text text-white-emphasis lh-lg fs-6" style="text-align: justify;">
                                {book.description || 'No database summary has been recorded for this book edition yet.'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 4. Community Reviews Interactive Terminal Block -->
        <div class="card bg-dark bg-opacity-50 border-dashed border-secondary border-opacity-20 p-4 p-md-5 rounded-4 shadow-sm">
            <BookReviewsSection bookId={book.id} reviews={reviewsList} />
        </div>
    {:else}
        <!-- Extreme edge case: Request finished without error but returned empty data -->
        <div class="text-center py-5 text-white">
            <span class="fs-1">🌌</span>
            <p class="mt-3">The requested document coordinates point to an empty vacuum.</p>
        </div>
    {/if}
</div>

<style>
    /* Styling expansions to guarantee uniform dimensions for custom elements */
    .fw-black {
        font-weight: 800;
    }
    .tracking-wider { letter-spacing: 0.05em; }
    .tracking-widest { letter-spacing: 0.12em; }
    
    .border-dashed {
        border: 2px dashed rgba(255, 255, 255, 0.1) !important;
    }

    .book-cover {
        max-height: 380px;
        object-fit: contain;
        transition: transform 0.2s ease-in-out;
    }
    .book-cover:hover {
        transform: scale(1.8);
    }

    .book-thumbnail-placeholder {
        width: 180px;
        height: 260px;
        border: 1px dashed rgba(255, 255, 255, 0.15);
    }

    @media (min-width: 768px) {
        .min-h-md-300 {
            min-height: 300px;
        }
    }
</style>