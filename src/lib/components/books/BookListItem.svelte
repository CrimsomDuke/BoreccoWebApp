


<script lang="ts">
    import type { BookDTO } from '$lib/dtos/book_dtos';
    import { COLORS } from '../pressets';

    interface Props {
        book: BookDTO;
    }

    const { book }: Props = $props();

    // Derived son mis values que dependen de otras variables reactivas
    const authors = $derived(book.authors?.map(a => a.name).join(', ') || 'Unknown');
    const categories = $derived(book.categories?.map(c => c.name).join(', ') || 'Uncategorized');
    const publishedYear = $derived(book.publishedDate ? new Date(book.publishedDate).getFullYear() : 'N/A');
</script>

<div class="book-item card mb-4 shadow-sm bg-black text-white m-2" style="max-width: 260px;" >
    <a href={`/books/details` } class="text-decoration-none text-white">
        <img class="card-img-top img-fluid rounded-top" style="width: 100%; height: 22rem; object-fit: cover;" 
            src={book.thumbnailUrl} alt={book.title + ' cover'} />
        <div class="card-body p-3 d-flex flex-column align-items-start">
            <h5 class="card-title mb-2 w-100">{book.title}</h5>
            <h6>By: {authors}</h6>
            <div class="mb-2 text-secondary w-100" style="font-size: 0.95rem;">{categories}</div>
            <p class="card-text mb-2 w-100" style="font-size: 1.02rem;">{book.description.substring(0, 100)}.....</p>
            <ul class="list-inline mb-0 w-100" style="font-size: 0.93rem; color: {COLORS.clearGrey};">
                <li class="list-inline-item">Published: {publishedYear}</li>
            </ul>
        </div>
    </a>
</div>

<style>
    .book-item{
                transition: all 0.3s ease;
    }
    .book-item:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 16px rgba(255, 105, 180, 0.3);
        position: relative;
    }
</style>

