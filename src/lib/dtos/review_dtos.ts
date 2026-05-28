import type { BookDTO } from "./book_dtos";
import type { UserDTO } from "./user_dtos";


export interface ReviewDTO {
    id: string;
    comment: string;
    rating: number;
    user: UserDTO;
    book: BookDTO;
    createdAt: string;
}

export interface ReviewCreateDTO {
    comment: string;
    rating: number;
    bookId: string;
    userId: string;
}