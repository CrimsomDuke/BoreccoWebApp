<script lang="ts">
    import BookSearcher from "$lib/components/recommendations/BookSearcher.svelte";
    import CategorySearcher from "$lib/components/recommendations/CategorySearcher.svelte";
    import type { BookDTO, CategoryDTO } from "$lib/dtos/book_dtos";
    import { onMount } from "svelte";
    import { goto } from "$app/navigation";
    import BookListItem from "$lib/components/books/BookListItem.svelte";
    import { toast } from 'svelte-french-toast';

    import { recommendationPreferencesStore } from "$lib/stores/recommendationPreferencesStore";
    import type { RecommendationPreferencesDTO } from "$lib/dtos/recommendationTypes_dtos";

    let recommendationType = $state("");
    const isBasic = $derived(() => recommendationType === "Basic");

    onMount(() => {
        const typeParam = window.location.search.split("type=")[1];
        recommendationType = typeParam;
        console.log("Recommendation Type:", recommendationType);
    });

    const selectedCategories = $state<CategoryDTO[]>([]);
    let selectedBook = $state<BookDTO | null>(null);

    const handleGetRecommmendationsClicked = () => {
        if (!selectedBook) {
            alert("Please select a book first.");
            return;
        }

        const bookId = selectedBook.id;
        const typeParam = recommendationType;

        const selectedCategoriesIds = selectedCategories.map(category => category.id);

        const preferences : RecommendationPreferencesDTO = {
            bookId: bookId,
            categoriesIds: selectedCategoriesIds,
        };

        recommendationPreferencesStore.set(preferences);

        console.log("Selected Book ID:", preferences);
        goto(`/recommendations/results?type=${typeParam}`);
    }
</script>

<main class="container py-5">
    <div class="container-fluid">
        <div class="container mt-5 col-md-8 col">
            <div class="col-md-8 col-lg-6 w-100 text-center mx-auto mb-5">
                <h1 class="display-5 fw-bold text-gradient mb-2">
                    Discover Recommendations using the {recommendationType} Filter
                </h1>
                <p class="text-white">
                    Find the best content tailored for you.
                </p>
            </div>

            <BookSearcher
                placeholder="Search for books..."
                onBookSelected={(bookDTO: BookDTO) => {
                    selectedBook = bookDTO;
                    console.log("Selected Book:", selectedBook);
                }}
            />

            {#if selectedBook}
                <div
                    class="container d-flex align-items-center justify-content-center mt-4 w-100"
                >
                    <div
                        class="card bg-dark text-white"
                        style="max-width: 400px;"
                    >
                        <div class="card-body d-flex flex-row align-items-center">
                            <div class="d-flex justify-content-center mb-3">
                                <img
                                    src={selectedBook.thumbnailUrl}
                                    alt={selectedBook.title + ' cover'}
                                    class="img-fluid rounded"
                                    style="height: 200px; object-fit: cover; min-width: 150px;"
                                />
                            </div>
                            <div class="text-center">
                                <h5 class="card-title">{selectedBook.title}</h5>
                                <p class="card-text">{selectedBook.description.substring(0, 200)}...</p>
                            </div>
                        </div>
                    </div>
                </div>
            {/if}

            {#if selectedBook}
                <div class="mt-4 text-center">
                    <button
                        onclick={handleGetRecommmendationsClicked}
                        class="btn btn-primary"
                    >
                        Get Recommendations
                    </button>
                </div>
            {/if}

            {#if !isBasic()}
                <div class="mt-3">
                                <p>Add some categories to filter your preferences</p>
                    <CategorySearcher onCategorySelected={(category: CategoryDTO) => {
                        if (!selectedCategories.find(c => c.id === category.id)) {
                            selectedCategories.push(category);
                        }
                        console.log("Selected Categories:", selectedCategories);
                    }} />
                </div>
            {/if}
        </div>
    </div>
</main>
