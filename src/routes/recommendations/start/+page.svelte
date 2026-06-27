

<script lang="ts">
  import BookSearcher from "$lib/components/recommendations/BookSearcher.svelte";
    import CategorySearcher from "$lib/components/recommendations/CategorySearcher.svelte";
    import type { BookDTO, CategoryDTO } from "$lib/dtos/book_dtos";
    import  { onMount }  from "svelte";    
    import { goto } from "$app/navigation";

    let recommendationType = $state("");

    onMount(() => {
        const typeParam = window.location.search.split("type=")[1];
        recommendationType = typeParam;
    })

    const selectedCategories = $state<CategoryDTO[]>([]);
    let selectedBook = $state<BookDTO | null>(null);
</script>

<main class="container py-5">
    <div class="container-fluid">
        <div class="container mt-5 col-md-8 col">
            <div class="col-md-8 col-lg-6 w-100 text-center mx-auto mb-5">
                <h1 class="display-5 fw-bold text-gradient mb-2">Discover Recommendations using the {recommendationType} Filter</h1>
                <p class="text-white">Find the best content tailored for you.</p>
            </div>
            <CategorySearcher onCategorySelected={(categoryId) => console.log(categoryId)} />

            <BookSearcher 
                placeholder="Search for books..." 
                onBookSelected={(bookDTO : BookDTO) => {
                    selectedBook = bookDTO;
                    console.log("Selected Book:", selectedBook);
                }} 
            />
        </div>
    </div>
</main>