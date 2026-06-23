<script lang="ts">
    import { requireAuth } from "$lib/guards/authGuard";
    import { onMount } from "svelte";
    import { useDispatch } from "svedux";
    import { useSelect } from '$lib/stores/hooks.svelte';
    import type { AppDispatch } from "$lib/stores";

    import { DEFAULT_PAGE_SIZE } from "$lib/constants/num_constants";
    import Pager from "$lib/components/shared/Pager.svelte";

    import { fetchClubsBySearchThunk, fetchTopClubsByScoreThunk } from "$lib/features/clubs/clubsSlice";
    import ClubListItem from "$lib/components/clubs/ClubListItem.svelte";


    const dispatch = useDispatch<AppDispatch>();
    const clubs = useSelect((state) => state.clubs);
    const topClubs = useSelect((state) => state.topClubs);

    let searchData = $state({
        search: "",
        pageSize: DEFAULT_PAGE_SIZE,
        pageNumber: 0
    })  

    onMount(async () => {
        requireAuth();
        await dispatch(fetchClubsBySearchThunk(searchData));
        await dispatch(fetchTopClubsByScoreThunk(10));
    });

    const clubItems = $derived(clubs().data?.pagedResult?.items ?? []);
    const totalRecords = $derived(clubs().data?.pagedResult?.totalCount ?? 0);
    const backendError = $derived(clubs().data?.pagedResult?.errorMessage);

    function handleSearch(){
        searchData.pageNumber = 0; // Reset to first page on new search
        dispatch(fetchClubsBySearchThunk(searchData));
    }

    function handlePageChange(page: number){
        searchData.pageNumber = page;
        searchData.pageSize = DEFAULT_PAGE_SIZE;
        searchData.search = searchData.search.trim(); // Ensure search term is clean
        dispatch(fetchClubsBySearchThunk(searchData));
    }

</script>

<main class="container py-5">
    <div class="container-fluid">
        <div class="container mt-5 col-md-8 col">
                <div class="col-md-8 col-lg-6 w-100 text-center mx-auto mb-5">
                    <h1 class="display-5 fw-bold text-gradient mb-2">These are the clubs winning this season!</h1>
                </div>
            {#if topClubs().loading}
                <div class="text-center my-5 py-5">
                    <div class="spinner-border text-primary" role="status" style="width: 3rem; height: 3rem;"></div>
                    <p class="mt-3 text-white fw-medium tracking-wider">Loading Top Clubs...</p>
                </div>
            {:else if topClubs().data?.pagedResult?.items?.length! > 0}
                <div class="d-flex justify-content-between align-items-center mb-4 border-bottom border-secondary border-opacity-10 pb-2 mt-5">
                    <h2 class="h5 fw-bold text-white mb-0">Top Clubs</h2>
                    <span class="badge bg-secondary px-2 py-1 rounded-2 fw-normal">Top {topClubs().data?.pagedResult?.items.length} clubs by score</span>
                </div>
                <div class="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4 justify-content-center mb-5">
                        <div class="container w-100">
                            <table class="table table-dark table-striped table-hover rounded-3 shadow-sm">
                                <thead>
                                    <tr>
                                        <th scope="col">Rank</th>
                                        <th scope="col">Club Name</th>
                                        <th scope="col">Score</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {#each topClubs().data?.pagedResult?.items as club, index}
                                        <tr>
                                            <th scope="row">{index + 1}</th>
                                            <td>{club.name}</td>
                                            <td>{club.totalScore}</td>
                                        </tr>
                                    {/each}
                                </tbody>
                            </table>
                        </div>
                </div>
            {/if}
        </div>

        <div class="container mt-5 col">
            <div class="row justify-content-center text-center mb-5">
                <div class="col-md-8 col-lg-6">
                    <h1 class="display-5 fw-bold text-primary mb-2">Look out for your new home!</h1>
                    <p class="text-white">Find the perfect club for you!</p>
                    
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

            {#if clubs().error || backendError}
                <div class="alert alert-danger d-flex align-items-center border-0 shadow-sm rounded-3 mb-4" role="alert">
                    <div>{clubs().error || backendError}</div>
                </div>
            {/if}

            {#if clubs().loading}
                <div class="text-center my-5 py-5">
                    <div class="spinner-border text-primary" role="status" style="width: 3rem; height: 3rem;"></div>
                    <p class="mt-3 text-white fw-medium tracking-wider">Loading...</p>
                </div>
            {:else}
                {#if clubItems.length === 0}
                    <div class="text-center py-5 my-4 bg-dark bg-opacity-25 rounded-4 border border-dashed border-secondary border-opacity-20">
                        <h3 class="h5 text-secondary fw-bold">No Clubs Found</h3>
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
                        {#each clubItems as club}
                            <div class="col d-flex align-items-stretch">

                                <ClubListItem club={club} />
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

        </div>
    </div>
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

    .text-gradient {
        background: linear-gradient(90deg, #ff7e5f, #feb47b);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
    }
</style>