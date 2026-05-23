

interface PagedBasedResultDTO<T> {
    items: T[];
    page_number: number;
    page_size: number;
    total_count: number;
    is_success: boolean;
    error_message?: string;
    search_term?: string;
}