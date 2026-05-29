<script lang="ts">
    import type { BookDTO } from "$lib/dtos/book_dtos";
    import { requireAuth } from "$lib/guards/authGuard";
    import { onMount } from "svelte";
    import { useDispatch } from "svedux";
    import { useSelect } from '$lib/stores/hooks.svelte';
    import type { AppDispatch } from "$lib/stores";
    import { fetchBooksBySearchThunk } from "$lib/features/books/bookSlice";
    import { DEFAULT_PAGE_SIZE } from "$lib/constants/num_constants";
    import BookListItem from "$lib/components/books/BookListItem.svelte";
    import Pager from "$lib/components/shared/Pager.svelte";

    const dispatch = useDispatch<AppDispatch>();

    const books = useSelect((state) => state.books);

    let searchData = $state({
        search: "",
        pageSize: DEFAULT_PAGE_SIZE,
        pageNumber: 0
    })

    onMount(async () => {
        requireAuth();
        await dispatch(fetchBooksBySearchThunk(searchData));
        
    });

    const bookItems = $derived(books().data?.pagedResult?.items ?? []);
    const totalRecords = $derived(books().data?.pagedResult?.totalCount ?? 0);
    const backendError = $derived(books().data?.pagedResult?.errorMessage);

    function handleSearch(){
        searchData.pageNumber = 0; // Reset to first page on new search
        dispatch(fetchBooksBySearchThunk(searchData));
    }

    function handlePageChange(page: number){
        searchData.pageNumber = page;
        searchData.pageSize = DEFAULT_PAGE_SIZE;
        searchData.search = searchData.search.trim(); // Ensure search term is clean
        dispatch(fetchBooksBySearchThunk(searchData));
    }

</script>

<main class="container py-5">
    <div class="row justify-content-center text-center mb-5">
        <div class="col-md-8 col-lg-6">
            <h1 class="display-5 fw-bold text-primary mb-2">Discover Your Next Read</h1>
            <p class="text-white">Search through thousands of cataloged volumes analyzed by Borecco AI.</p>
            
            <div class="input-group input-group-lg shadow-sm border border-secondary border-opacity-10 rounded-3 overflow-hidden mt-4">
                <input 
                    type="text" 
                    class="form-control bg-dark text-white border-0 fs-6" 
                    placeholder="Search by title, author, or genre..." 
                    bind:value={searchData.search}
                    onkeydown={(e) => e.key === 'Enter' && handleSearch()}
                >
                <button class="btn btn-primary px-4 fs-6 fw-bold" onclick={handleSearch}>
                    Search
                </button>
            </div>
        </div>
    </div>

    {#if books().error || backendError}
        <div class="alert alert-danger d-flex align-items-center border-0 shadow-sm rounded-3 mb-4" role="alert">
            <div>{books().error || backendError}</div>
        </div>
    {/if}

    {#if books().loading}
        <div class="text-center my-5 py-5">
            <div class="spinner-border text-primary" role="status" style="width: 3rem; height: 3rem;"></div>
            <p class="mt-3 text-white fw-medium tracking-wider">Scanning literary indexes...</p>
        </div>
    {:else}
        {#if bookItems.length === 0}
            <div class="text-center py-5 my-4 bg-dark bg-opacity-25 rounded-4 border border-dashed border-secondary border-opacity-20">
                <h3 class="h5 text-secondary fw-bold">No Books Found</h3>
                <p class="text-white small mx-auto col-md-6">
                    Borecco couldn't spot any matching records for <span class="text-warning">"{searchData.search || 'empty search'}"</span>. 
                    Check your spelling or look up structural keywords!
                </p>
            </div>
        {:else}
            <div class="d-flex justify-content-between align-items-center mb-4 border-bottom border-secondary border-opacity-10 pb-2">
                <h2 class="h5 fw-bold text-white mb-0">Search Results</h2>
                <span class="badge bg-secondary px-2 py-1 rounded-2 fw-normal">Found {totalRecords} matching volumes</span>
            </div>

            <div class="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4 justify-content-center mb-5">
                {#each bookItems as book}
                    <div class="col d-flex align-items-stretch">
                        <BookListItem {book} />
                    </div>
                {/each}
            </div>
            
            <div class="d-flex justify-content-center align-items-center border-top border-secondary border-opacity-10 pt-4 mt-5">
                <div class="bg-dark bg-opacity-20 p-2 px-4 rounded-pill border border-secondary border-opacity-10 shadow-sm">
                    <Pager 
                        currentPage={searchData.pageNumber}
                        totalCount={totalRecords}
                        pageSize={searchData.pageSize}
                        onPageChange={(page) => handlePageChange(page)}
                    />
                </div>
            </div>
        {/if}
    {/if}
</main>

<style>
    .tracking-wider {
        letter-spacing: 0.05em;
    }
    .border-dashed {
        border: 2px dashed rgba(255, 255, 255, 0.1) !important;
    }
    .input-group :global(.form-control:focus) {
        box-shadow: none;
        background-color: var(--bs-dark) !important;
        color: white !important;
    }
</style>