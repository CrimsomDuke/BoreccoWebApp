

interface PagedBasedResultDTO<T> {
    items: T[];
    pageNumber: number;
    pageSize: number;
    totalCount: number;
    isSuccess: boolean;
    errorMessage?: string;
    searchTerm?: string;
}