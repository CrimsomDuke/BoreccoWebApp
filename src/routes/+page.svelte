
<script lang="ts">
  import type { UserDTO } from "$lib/dtos/user_dtos";
  import { requireAuth } from "$lib/guards/authGuard";
  import { onMount } from "svelte";
  import { useSelector, useDispatch } from "svedux";
  import type { AppDispatch, RootState } from "$lib/stores";
  import { getMeThunk } from "$lib/features/userSlice";
  import { clearBooksState, fetchRandomBooksThunk } from "$lib/features/books/bookSlice";
    import { useSelect } from "$lib/stores/hooks.svelte";
    import BookListItem from "$lib/components/books/BookListItem.svelte";
    import { goto } from "$app/navigation";
    import { toast } from "svelte-french-toast";


    const DEFAULT_N_BOOKS = 5;

    const dispatch = useDispatch<AppDispatch>();

    const user = useSelect((state) => state.user);
    const books = useSelect((state) => state.books);

    const recommendedBooks = $derived(books().data?.pagedResult?.items ?? []);

    onMount(async () => {
        requireAuth();
        if (!user().data?.username && !user().loading) {
            await dispatch(getMeThunk());
        }
        dispatch(clearBooksState()); // Clear previous books

        console.log("User state:", user);

        if (!books().data && !books().loading) {
            console.log("Fetching random books...");    
            await dispatch(fetchRandomBooksThunk(DEFAULT_N_BOOKS));
        }

        toast("Welcome to BoreccoApp! Explore your personalized book recommendations.", {
            duration: 1000,
            position: "bottom-center"
        });
    })

    $effect(() => {
        if(user().error && user().error!.includes("401")){
            console.log("Unauthorized access detected. Redirecting to login...");
            goto('/auth/login');
        }
    });


</script>

<div class="container py-5">
    {#if user().error || books().error}
        <div class="alert alert-danger alert-dismissible fade show border-0 shadow-sm mb-4" role="alert">
            <i class="bi bi-exclamation-triangle-fill me-2"></i>
            {user().error || books().error}
        </div>
    {/if}


    <div class="card border-0 bg-dark text-white p-4 p-md-5 rounded-4 shadow mb-5 text-center text-md-start">
        <div class="row align-items-center g-4">
            <div class="col-md-3 d-flex justify-content-center" style="max-height: 400px; overflow: hidden;">
                <img src="icon.svg" alt="Borecco"  class="image"/>
            </div>
            <div class="col-md-6">
                <h1 class="display-4 fw-black mb-3">Welcome, <span class="text-warning">{user().data?.username || 'Avid Reader'}</span>!</h1>
                <p class="lead text-secondary mb-4 col-lg-10" style="line-height: 1.6;">
                    In BoreccoApp, you can search, review, and unlock advanced book recommendations. 
                    All thanks to our friend <strong class="text-white">Borecco, the Book-Loving ML Model</strong> who helps you find your next epic read!
                </p>
                
                {#if user().data?.achievements && user()?.data!.achievements.length > 0}
                    <div class="d-flex flex-wrap justify-content-center justify-content-md-start gap-2 align-items-center mt-3">
                        <small class="text-uppercase text-muted fw-bold me-2 d-block w-100 w-md-auto mb-2 mb-md-0">Unlocked Trophies:</small>
                        {#each user().data!.achievements as achievement}
                            <span class="badge bg-secondary border border-light border-opacity-10 px-3 py-2 rounded-3" title={achievement.description}>
                                {achievement.name}
                            </span>
                        {/each}
                    </div>
                {/if}
            </div>

            <div class="col-md-3 text-center">
                <div class="bg-black bg-opacity-25 border border-secondary border-opacity-10 rounded-4 p-4 d-inline-block w-100 shadow-inner">
                    <p class="text-uppercase text-white small fw-black tracking-widest mb-1">Current Season Score</p>
                    <div class="display-3 fw-bold text-warning my-2">{user().data?.score ?? 0}</div>
                    <p class="text-white small mb-0 px-3">
                        Review more books to stack points, dominate tiers, and claim the leaderboard crown!
                    </p>
                </div>
            </div>
        </div>
    </div>

    <div class="mb-4 d-flex justify-content-between align-items-end border-bottom border-secondary border-opacity-10 pb-3">
        <div>
            <h2 class="h3 fw-bold mb-1"><span class="me-2"></span> Borecco's Curated Picks</h2>
            <p class="text-muted small mb-0">Random literary discoveries selected specifically for your gamer rank.</p>
        </div>
        {#if books().loading}
            <span class="badge bg-secondary px-3 py-2 d-flex align-items-center gap-2">
                <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                Analyzing catalog...
            </span>
        {/if}
    </div>

    {#if !books().loading && recommendedBooks.length === 0}
        <div class="text-center py-5 my-4 bg-light bg-opacity-10 rounded-4 border border-dashed">
            <span class="fs-1 text-muted">📚</span>
            <h3 class="h5 mt-3 text-secondary">The shelves look empty</h3>
            <p class="text-muted small">We couldn't source any random picks right now. Try updating your filters!</p>
        </div>
    {:else}
        <div class="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4 justify-content-center">
            {#each recommendedBooks as book}
                <div class="col d-flex align-items-stretch">
                    <BookListItem {book} />
                </div>
            {/each}
        </div>
    {/if}
</div>

<style>
    /* Minimalist typography token overrides to back up Bootstrap weights */
    .fw-black {
        font-weight: 800;
    }
    .tracking-wider {
        letter-spacing: 0.05em;
    }
    .tracking-widest {
        letter-spacing: 0.1em;
    }
    /* Simple dynamic border styling for empty data pools */
    .border-dashed {
        border: 2px dashed rgba(255, 255, 255, 0.15) !important;
    }
</style>