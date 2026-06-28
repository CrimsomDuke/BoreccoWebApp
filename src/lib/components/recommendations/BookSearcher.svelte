<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { useDispatch } from "svedux";
    import { useSelect } from '$lib/stores/hooks.svelte';
    import type { AppDispatch } from "$lib/stores";
    import { fetchBooksBySearchThunk } from "$lib/features/books/bookSlice";
    import { DEFAULT_PAGE_SIZE } from "$lib/constants/num_constants";
    import BookListItem from "$lib/components/books/BookListItem.svelte";
  import BookMiniItem from "../books/BookMiniItem.svelte";
  import type { BookDTO } from "$lib/dtos/book_dtos";
    interface Props {
        onBookSelected?: (bookId: BookDTO) => void;
        placeholder?: string;
        delay?: number;
        maxResults?: number;
        selectedBook?: BookDTO | null;
    }

    const {
        onBookSelected = () => {},
        placeholder = "Search by title, author, or genre...",
        delay = 500,
        maxResults = 5,
        selectedBook = $bindable(null)
    }: Props = $props();

    const dispatch = useDispatch<AppDispatch>();

    const books = useSelect((state) => state.books);

    let searchTerm = $state('');
    let isOpen = $state(false);
    let highlightedIndex = $state(-1);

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
            dispatch(fetchBooksBySearchThunk({ 
                search: searchTerm, 
                pageNumber: 0, 
                pageSize: maxResults 
            }));
        }, delay);
    };

    // Handle input change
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

    function selectBook(book : BookDTO) {
        isOpen = false;
        highlightedIndex = -1;
        onBookSelected(book);
        
        // Find the book title to display
        const items = books().data?.pagedResult?.items ?? [];
        const selected = items.find(b => b.id === book.id);
        if (selected) {
            searchTerm = selected.title;
        }
        
        if (searchTimer) {
            clearTimeout(searchTimer);
            searchTimer = null;
        }
    }

    function handleKeydown(event: KeyboardEvent) {
        const items = books().data?.pagedResult?.items ?? [];
        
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
                    selectBook(items[highlightedIndex]);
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
        const combobox = target.closest('.book-searcher-container');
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

    const bookItems = $derived(books().data?.pagedResult?.items ?? []);
    const isLoading = $derived(books().loading ?? false);
    const error = $derived(books().error || books().data?.pagedResult?.errorMessage);
</script>

<div class="book-searcher-container mt-3">
    <div class="book-searcher-input-wrapper">
        <input
            type="text"
            class="book-searcher-input"
            placeholder={placeholder}
            bind:value={searchTerm}
            oninput={handleInput}
            onkeydown={handleKeydown}
            autocomplete="off"
            aria-expanded={isOpen}
        />
        <svg class="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
    </div>

    {#if isOpen}
        <div class="book-searcher-dropdown">
            {#if isLoading}
                <div class="dropdown-loading">
                    <span class="spinner"></span>
                    Loading...
                </div>
            {:else if error}
                <div class="dropdown-error">{error}</div>
            {:else if bookItems.length === 0}
                <div class="dropdown-empty">
                    {searchTerm.trim() ? 'No books found' : 'Start typing to search...'}
                </div>
            {:else}
                <div class="card bg-dark text-white d-flex flex-wrap flex-row">
                    {#each bookItems as book}
                        <BookMiniItem book={book} onBookSelected={onBookSelected} />
                    {/each}
                </div>
            {/if}
        </div>
    {/if}
</div>

<style>
    .book-searcher-container {
        position: relative;
        width: 100%;
    }

    .book-searcher-input-wrapper {
        position: relative;
        display: flex;
        align-items: center;
        background: var(--bs-dark, #1a1a1a);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 8px;
        transition: all 0.2s ease;
    }

    .book-searcher-input-wrapper:focus-within {
        border-color: #007bff;
        box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.25);
    }

    .book-searcher-input {
        flex: 1;
        padding: 0.625rem 0.75rem 0.625rem 2.75rem;
        background: transparent;
        border: none;
        color: white;
        font-size: 1rem;
        outline: none;
        min-height: 46px;
    }

    .book-searcher-input::placeholder {
        color: rgba(255, 255, 255, 0.4);
    }

    .search-icon {
        position: absolute;
        left: 0.75rem;
        top: 50%;
        transform: translateY(-50%);
        pointer-events: none;
    }

    .book-searcher-dropdown {
        position: absolute;
        top: calc(100% + 4px);
        left: 0;
        right: 0;
        background: var(--bs-dark, #1a1a1a);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 8px;
        max-height: 400px;
        overflow-y: auto;
        z-index: 1000;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
        padding: 0.25rem;
    }

    .book-searcher-dropdown::-webkit-scrollbar {
        width: 6px;
    }

    .book-searcher-dropdown::-webkit-scrollbar-track {
        background: rgba(255, 255, 255, 0.05);
        border-radius: 3px;
    }

    .book-searcher-dropdown::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.15);
        border-radius: 3px;
    }

    .book-list {
        list-style: none;
        margin: 0;
        padding: 0;
    }

    .book-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.5rem 0.75rem;
        border-radius: 6px;
        color: rgba(255, 255, 255, 0.8);
        cursor: pointer;
        transition: all 0.15s ease;
        gap: 1rem;
    }

    .book-item:hover,
    .book-item.highlighted {
        background: rgba(255, 255, 255, 0.08);
        color: white;
    }

    .book-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-width: 0;
    }

    .book-title {
        font-weight: 600;
        font-size: 0.95rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .book-author {
        font-size: 0.8rem;
        color: rgba(255, 255, 255, 0.5);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .book-cover-thumbnail {
        width: 40px;
        height: 56px;
        object-fit: cover;
        border-radius: 4px;
        flex-shrink: 0;
        background: rgba(255, 255, 255, 0.05);
    }

    .dropdown-loading,
    .dropdown-empty,
    .dropdown-error {
        padding: 1rem;
        text-align: center;
        color: rgba(255, 255, 255, 0.5);
        font-size: 0.9rem;
    }

    .dropdown-error {
        color: #dc3545;
    }

    .spinner {
        display: inline-block;
        width: 16px;
        height: 16px;
        border: 2px solid rgba(255, 255, 255, 0.1);
        border-top-color: #007bff;
        border-radius: 50%;
        animation: spin 0.6s linear infinite;
        margin-right: 0.5rem;
        vertical-align: middle;
    }

    @keyframes spin {
        to {
            transform: rotate(360deg);
        }
    }
</style>