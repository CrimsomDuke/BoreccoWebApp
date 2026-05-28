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

<main>
    <div class="container m-3 d-flex align-items-center justify-content-center flex-column">
        <h1>Search for Books</h1>
        <div class="input-group mb-3 w-100">
            <input type="text" class="form-control" placeholder="Search for books..." bind:value={searchData.search}>
            <button class="btn btn-primary" onclick={() => handleSearch()}>Search</button>
        </div>

        <p>{books().data?.pagedResult?.errorMessage }</p>
        <p>{books().loading }</p>
        <p>{books().error }</p>

        {#if books()?.loading}
            <p>Loading...</p>
        {:else if books().error}
            <p>{books().error}</p>
        {:else if books().data?.pagedResult?.items.length === 0}
            <p>No books found. Try a different search?</p>
        {:else}
            <div class="container d-flex flex-wrap justify-content-center w-100">
                {#each books().data?.pagedResult?.items as book}
                    <BookListItem {book} />
                {/each}
            </div>
            
            <Pager 
                currentPage={searchData.pageNumber}
                totalCount={books().data?.pagedResult?.totalCount || 0}
                pageSize={searchData.pageSize}
                onPageChange={(page) => {
                    handlePageChange(page);
                }}
            />
        {/if}
    </div>
</main>