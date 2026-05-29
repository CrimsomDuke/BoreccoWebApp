

<script lang="ts">

    import type { ReviewCreateDTO, ReviewDTO } from '$lib/dtos/review_dtos'
        import { createEventDispatcher } from 'svelte';
        import { goto } from '$app/navigation';
        import { useSelect } from '$lib/stores/hooks.svelte';

        const MAX_PAGE_SIZE = 40; // from num_constants, but avoid circular import

        interface Props{
            bookId: string;
            reviews: ReviewDTO[];
        }

        let { bookId, reviews } = $props();

        const reviewState = useSelect((state) => state.reviews);

        const dispatch = createEventDispatcher();
    
        import { useDispatch } from 'svedux';
        import { createReviewThunk, deleteReviewThunk, fetchReviewsByBookThunk } from '$lib/features/books/reviewSlice';
        import type { AppDispatch } from '$lib/stores';

        const storeDispatch = useDispatch<AppDispatch>();

        let  reviewPageData = $state({
            rating: 1,
            commentText: '',
            submitting: false,
            formError: null as string | null
        })

        async function submitReview(ev?: Event) {
            ev?.preventDefault();
            reviewPageData.formError = null;
            if (!reviewPageData.commentText || reviewPageData.commentText.trim().length < 3) {
                reviewPageData.formError = 'Please enter a longer comment.';
                return;
            }
            reviewPageData. submitting = true;
            try {
                const payload = {
                    comment: reviewPageData.commentText.trim(),
                    rating: reviewPageData.rating,
                    bookId: bookId,
                } as ReviewCreateDTO;
                await storeDispatch(createReviewThunk(payload));

                if(reviewState().data?.currentReview && !reviewState().error){
                    window.location.reload() 
                }

                // clear form
                reviewPageData.commentText = '';
                reviewPageData.rating = 0;
            } catch (err: any) {
                reviewPageData.formError = err?.message || 'Failed to submit review';
            } finally {

                if(reviewState().error){
                    reviewPageData.formError = reviewState().error;
                }
                reviewPageData.submitting = false;
            }
        }

        function formatDate(dateStr: string | number | Date | undefined) {
                if (!dateStr) return 'Unknown';
                const d = new Date(dateStr as any);
                return d.toLocaleDateString();
        }

        function stars(n: number | undefined) {
                const v = Math.max(0, Math.min(5, Math.floor(n || 0)));
                return '★'.repeat(v) + '☆'.repeat(5 - v);
        }

        async function handleDelete(id: string) {
            await storeDispatch(deleteReviewThunk(id));
        }

</script>

<section class="reviews-section container">
    <h3 class="mb-3">Reviews ({reviews?.length || 0})</h3>

    <form class="mb-3" onsubmit={submitReview}>
        {#if reviewPageData.formError}
            <div class="alert alert-danger py-2">{ reviewState().error || reviewPageData.formError }</div>
        {/if}
        <div class="row g-2 align-items-center">
            <div class="col-auto">
                <label class="form-label small">Rating</label>
                <select class="form-select" bind:value={reviewPageData.rating} style="width:100px">
                    <option value={5}>5</option>
                    <option value={4}>4</option>
                    <option value={3}>3</option>
                    <option value={2}>2</option>
                    <option value={1}>1</option>
                </select>
            </div>
            <div class="col">
                <label class="form-label small">Comment</label>
                <input class="form-control" type="text" bind:value={reviewPageData.commentText} placeholder="Write a short review" />
            </div>
            <div class="col-auto">
                <button class="btn btn-primary" type="submit" disabled={reviewPageData.submitting}>{reviewPageData.submitting ? 'Posting…' : 'Post'}</button>
            </div>
        </div>
    </form>

    {#if reviews && reviews.length}
        <ul class="list-group">
            {#each reviews as r}
                <li class="list-group-item">
                    <div class="d-flex w-100 justify-content-between align-items-start">
                        <div>
                                    <div class="fw-semibold">{r.user?.username ?? 'Anonymous'} (Score: {r.user?.score ?? 0})</div>
                                    <div class="text-muted small">{formatDate(r.createdAt)}</div>
                        </div>
                        <div class="text-end">
                            <div class="text-warning small">{stars(r.rating)}</div>
                            <button type="button"
                                 disabled // la reimplementaré cuando sea necesario
                                class="btn btn-sm btn-outline-danger mt-2 d-none" onclick={() => handleDelete(r.id)}>
                                Delete
                            </button>
                        </div>
                    </div>
                    <p class="mt-2 mb-0 text-break">{r.comment}</p>
                </li>
            {/each}
        </ul>
    {:else}
        <div class="card text-center p-3">
            <div class="text-muted">No reviews yet — be the first to review.</div>
        </div>
    {/if}

</section>

