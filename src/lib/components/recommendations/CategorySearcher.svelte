<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { useDispatch } from "svedux";
    import { useSelect } from '$lib/stores/hooks.svelte';
    import type { AppDispatch } from "$lib/stores";

    import { fetchCategoriesBySearchThunk } from "$lib/features/categories/categorySlice";
  import type { CategoryDTO } from "$lib/dtos/book_dtos";


    interface Props {
        onCategorySelected: (category: CategoryDTO) => void;
    }


    let { onCategorySelected }: Props = $props();

    let searchTerm = $state('');
    let isOpen = $state(false);
    let selectedId = $state<string | null>(null);
    let highlightedIndex = $state(-1);

    let categoriesSelected = $state<CategoryDTO[]>([]);
    
    const dispatch = useDispatch<AppDispatch>();

    const categories = useSelect(state => state.categories);

    // Timer for debouncing
    let searchTimer: NodeJS.Timeout | null = null;

    const handleSearch = () => {
        // Clear any existing timer
        if (searchTimer) {
            clearTimeout(searchTimer);
        }

        // If search is empty, don't search
        if (searchTerm.trim() === '') {
            isOpen = false;
            return;
        }

        isOpen = true;

        // Start new timer
        searchTimer = setTimeout(() => {
            dispatch(fetchCategoriesBySearchThunk({ search: searchTerm, pageNumber: 1, pageSize: 10 }));
        }, 500);
    };

    // ⭐ Handle input change
    function handleInput(event: Event) {
        const target = event.target as HTMLInputElement;
        searchTerm = target.value;
        highlightedIndex = -1;
        
        if (searchTerm.trim() === '') {
            isOpen = false;
            return;
        }
        
        handleSearch();
    }

    function selectCategory(categoryId: string) {
        selectedId = categoryId;
        isOpen = false;
        highlightedIndex = -1;
        // Find the category object to pass to the parent
        const items = categories()?.data?.categories?.items ?? [];
        const selected = items.find(c => c.id === categoryId);
        if (selected) {
            onCategorySelected(selected);
        }

        // Find the category name to display
        if (selected) {
            searchTerm = selected.name;
        }
        
        if (searchTimer) {
            clearTimeout(searchTimer);
            searchTimer = null;
        }
    }

    function handleKeydown(event: KeyboardEvent) {
        const items = categories()?.data?.categories?.items ?? [];
        
        if (!isOpen) {
            if (event.key === 'ArrowDown' || event.key === 'Enter') {
                event.preventDefault();
                if (searchTerm.trim() !== '') {
                    isOpen = true;
                    handleSearch();
                }
            }
            return;
        }

        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                highlightedIndex = Math.min(highlightedIndex + 1, items.length - 1);
                break;
            case 'ArrowUp':
                event.preventDefault();
                highlightedIndex = Math.max(highlightedIndex - 1, -1);
                break;
            case 'Enter':
                event.preventDefault();
                if (highlightedIndex >= 0 && highlightedIndex < items.length) {
                    selectCategory(items[highlightedIndex].id);
                }
                break;
            case 'Escape':
                event.preventDefault();
                isOpen = false;
                highlightedIndex = -1;
                break;
        }
    }

    function handleOutsideClick(event: MouseEvent) {
        const target = event.target as HTMLElement;
        const combobox = target.closest('.combobox-container');
        if (!combobox) {
            isOpen = false;
            highlightedIndex = -1;
        }
    }

    onMount(() => {
        document.addEventListener('click', handleOutsideClick);
    });

    onDestroy(() => {
        document.removeEventListener('click', handleOutsideClick);
        if (searchTimer) {
            clearTimeout(searchTimer);
        }
    });

    const items = $derived(categories()?.data?.categories?.items ?? []);
    const isLoading = $derived(categories().loading ?? false);
</script>

<div class="combobox-container">
    <div class="combobox-input-wrapper">
        <input
            type="text"
            placeholder="Search category"
            class="form-control bg-dark text-white border-0 fs-6"
            bind:value={searchTerm}
            oninput={handleInput}
            onkeydown={handleKeydown}
            autocomplete="off"
            aria-expanded={isOpen}
        />
        <svg class="dropdown-arrow" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M5 8L10 13L15 8" stroke="rgba(255,255,255,0.3)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
    </div>

    {#if isOpen}
        <div class="dropdown">
            {#if isLoading}
                <div class="dropdown-item text-muted">Loading...</div>
            {:else if items.length === 0}
                <div class="dropdown-item text-muted">No results found</div>
            {:else}
                {#each items as category, index}
                    <!-- svelte-ignore a11y_click_events_have_key_events -->
                    <!-- svelte-ignore a11y_no_static_element_interactions -->
                    <div
                        onclick={() => {
                            categoriesSelected.push(category);
                            isOpen = false;
                            highlightedIndex = -1;
                            onCategorySelected(category);
                        }}
                        class="dropdown-item"
                    >
                        {category.name}
                    </div>
                {/each}
            {/if}
        </div>
    {/if}

    <div class="card bg-dark text-white mt-3">
        <div class="card-body">
            <h5 class="card-title">Selected Categories</h5>
            {#if categoriesSelected.length === 0}
                <p class="card-text text-muted">No categories selected.</p>
            {:else}
                <ul class="list-group list-group-flush">
                    {#each categoriesSelected as category}
                        <li class="list-group-item bg-dark text-white">
                            <span>{category.name}</span>
                            <button
                                class="btn btn-sm btn-outline-danger float-end"
                                onclick={() => categoriesSelected = categoriesSelected.filter(c => c.id !== category.id)}
                            >
                                <i class="bi bi-x-lg">x</i>
                            </button>
                        </li>
                    {/each}
                </ul>
            {/if}
        </div>
    </div>
</div>

<style>
    .combobox-container {
        position: relative;
        width: 100%;
    }

    .combobox-input-wrapper {
        position: relative;
        display: flex;
        align-items: center;
    }

    .combobox-input-wrapper input {
        padding-right: 2.5rem;
    }

    .dropdown-arrow {
        position: absolute;
        right: 0.75rem;
        top: 50%;
        transform: translateY(-50%);
        pointer-events: none;
        transition: transform 0.2s ease;
    }

    .combobox-container:focus-within .dropdown-arrow {
        transform: translateY(-50%) rotate(180deg);
    }

    .dropdown {
        position: relative;
        top: calc(100% + 4px);
        left: 0;
        right: 0;
        background: var(--bs-dark, #1a1a1a);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 8px;
        max-height: 250px;
        overflow-y: auto;
        z-index: 1000;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
        padding: 0.25rem 0;
    }

    .dropdown-item {
        padding: 0.5rem 0.75rem;
        cursor: pointer;
        color: rgba(255, 255, 255, 0.8);
        transition: all 0.15s ease;
    }

    .dropdown-item:hover,
    .dropdown-item.highlighted {
        background: rgba(255, 255, 255, 0.08);
        color: white;
    }

    .dropdown-item.selected {
        background: rgba(40, 167, 69, 0.15);
        color: #28a745;
    }

    .text-muted {
        color: rgba(255, 255, 255, 0.4) !important;
    }
</style>