

interface BookDTO{
    id: string;
    title: string;
    description: string;
    publishedDate: Date;
    isbn: string;
    pageCount: number;
    thumbnailUrl: string;
    authors: AuthorDTO[];
    categories: CategoryDTO[];
}

interface AuthorDTO{
    id: string;
    name: string;
}

interface CategoryDTO{
    id: string;
    name: string;
}

interface BookRecommendationDTO{
    bookId : string;
    title : string;
    thumbnailUrl : string;
    description : string;
    recommendationScore : number;
}

export type { BookDTO, AuthorDTO, CategoryDTO, BookRecommendationDTO };