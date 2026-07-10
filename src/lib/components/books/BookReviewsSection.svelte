

<script lang="ts">

        import type { ReviewCreateDTO, ReviewDTO } from '$lib/dtos/review_dtos'
        import { createEventDispatcher } from 'svelte';
        import { goto } from '$app/navigation';
        import { useSelect } from '$lib/stores/hooks.svelte';
        import { toast } from 'svelte-french-toast';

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
  import { POINTS_PER_REVIEW } from '$lib/constants/num_constants';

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
                    toast.success(`You've earned ${POINTS_PER_REVIEW} points for your review!`, {
                        duration: 3000
                    });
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

<section class="reviews-section container text-start px-0">
    <div class="d-flex align-items-center justify-content-between mb-4 border-bottom border-secondary border-opacity-10 pb-3">
        <h3 class="h4 mb-0 text-white d-flex align-items-center gap-2">
                Reviews 
            <span class="badge bg-secondary fs-6 rounded-pill">{reviews?.length || 0}</span>
        </h3>
    </div>

    <form class="card bg-dark border-secondary border-opacity-20 p-4 rounded-4 shadow-sm mb-4" onsubmit={submitReview}>
        {#if reviewPageData.formError}
            <div class="alert alert-danger border-0 shadow-sm py-2 rounded-3 mb-3 d-flex align-items-center" role="alert">
                <div class="small">{ reviewState().error || reviewPageData.formError }</div>
            </div>
        {/if}
        
        <div class="row g-3 align-items-end">
            <div class="col-sm-auto">
                <label class="form-label small text-white text-uppercase tracking-wider fw-bold mb-2">Rating</label>
                <div class="input-group">
                    <span class="input-group-text bg-black bg-opacity-25 border-0 text-warning">⭐</span>
                    <select class="form-select bg-black bg-opacity-25 text-white border-0 fs-6" bind:value={reviewPageData.rating} style="width:90px">
                        <option value={5} class="bg-dark">5</option>
                        <option value={4} class="bg-dark">4</option>
                        <option value={3} class="bg-dark">3</option>
                        <option value={2} class="bg-dark">2</option>
                        <option value={1} class="bg-dark">1</option>
                    </select>
                </div>
            </div>

            <div class="col-sm">
                <label class="form-label small text-white text-uppercase tracking-wider fw-bold mb-2">Comment</label>
                <input 
                    class="form-control bg-black bg-opacity-25 text-white border-0 py-2 placeholder-muted" 
                    type="text" 
                    bind:value={reviewPageData.commentText} 
                    placeholder="Write a short review..." 
                />
            </div>

            <div class="col-sm-auto w-100 w-sm-auto">
                <button 
                    class="btn btn-primary px-4 py-2 fw-bold w-100 d-flex align-items-center justify-content-center gap-2" 
                    type="submit" 
                    disabled={reviewPageData.submitting}
                >
                    {#if reviewPageData.submitting}
                        <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                        <span>Posting…</span>
                    {:else}
                        <span>Post</span>
                    {/if}
                </button>
            </div>
        </div>
    </form>

    {#if reviews && reviews.length > 0}
        <div class="d-flex flex-column gap-3">
            {#each reviews as r}
                <div class="card bg-dark bg-opacity-40 border-secondary border-opacity-10 rounded-4 p-4 shadow-inner review-card">
                    <div class="d-flex w-100 justify-content-between align-items-start gap-3">
                        
                        <div class="d-flex align-items-center gap-3">
                            <div class="avatar-placeholder rounded-circle bg-secondary bg-opacity-25 d-none d-sm-flex align-items-center justify-content-center fw-bold text-primary text-uppercase">
                                {(r.user?.username ?? 'A').charAt(0)}
                            </div>
                            <div>
                                <div class="fw-bold text-white d-flex align-items-center flex-wrap gap-2">
                                    <span>{r.user?.username ?? 'Anonymous'}</span>
                                    <span class="badge bg-black bg-opacity-50 text-warning border border-warning border-opacity-20 font-monospace small px-2 py-0.5">
                                        {r.user?.score ?? 0} Score
                                    </span>
                                </div>
                                <div class="text-white small mt-0.5">{formatDate(r.createdAt)}</div>
                            </div>
                        </div>

                        <div class="text-end">
                            <div class="bg-black bg-opacity-25 px-3 py-1.5 rounded-pill border border-secondary border-opacity-10 text-warning small tracking-wider shadow-sm d-inline-block font-monospace">
                                {stars(r.rating)}
                            </div>
                            
                            <button type="button"
                                 disabled 
                                class="btn btn-sm btn-outline-danger mt-2 d-none" onclick={() => handleDelete(r.id)}>
                                Delete
                            </button>
                        </div>
                    </div>

                    <p class="mt-3 mb-0 text-white lh-base fs-6 text-break ps-sm-5 ms-sm-2" style="text-align: justify;">
                        {r.comment}
                    </p>
                </div>
            {/each}
        </div>
    {:else}
        <div class="text-center py-5 my-2 bg-dark bg-opacity-20 rounded-4 border border-dashed border-secondary border-opacity-20">
            <h4 class="h6 text-white fw-bold mb-1">No reviews yet</h4>
            <p class="text-white small mb-0 px-3">Be the first to review this book and upgrade your season rank score!</p>
        </div>
    {/if}
</section>

<style>
    /* Premium style layout tokens */
    .tracking-wider {
        letter-spacing: 0.05em;
    }
    .border-dashed {
        border: 2px dashed rgba(255, 255, 255, 0.1) !important;
    }
    .placeholder-muted::placeholder {
        color: rgba(255, 255, 255, 0.3) !important;
    }

    .review-card {
        transition: border-color 0.2s ease-in-out, transform 0.2s ease-in-out;
    }
    .review-card:hover {
        border-color: rgba(25, 118, 210, 0.25) !important;
        transform: translateY(-2px);
    }

    .avatar-placeholder {
        width: 42px;
        height: 42px;
        font-size: 1.1rem;
        border: 1px solid rgba(255, 255, 255, 0.05);
    }
</style>