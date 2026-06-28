


<script lang="ts">
    import type { BookDTO } from '$lib/dtos/book_dtos';
    import { COLORS } from '../pressets';

    interface Props {
        book: BookDTO;
        onBookSelected?: (book: BookDTO) => void;
    }

    const { book, onBookSelected }: Props = $props();
</script>

<div class="book-item card mb-1 shadow-sm m-1 bg-black text-white" style="max-width: 100px;" >
    <a href="" class="text-decoration-none text-white" onclick={() => onBookSelected && onBookSelected(book)}>
        <img class="card-img-top img-fluid rounded-top" style="width: 100%; height: 9rem; object-fit: cover;" 
            src={book.thumbnailUrl} alt={book.title + ' cover'} />
        <div class="card-body d-flex flex-row align-items-start">
            <p class="d-flex text-center w-100 align-self-center justify-content-center">
                {book.title}
            </p>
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

