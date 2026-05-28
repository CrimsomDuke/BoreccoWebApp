
export interface PagedBasedResultDTO<T>{
    searchTerm : string;
    pageNumber : number;
    pageSize : number;
    totalCount : number;
    errorMessage : string | null;
    isSuccess : boolean;
    items: T[];
}

export interface PagerData{
    currentPage: number;
    totalCount: number,
    pageSize: number
}