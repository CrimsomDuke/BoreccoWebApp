

import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { apiRequest, createInitialState } from '../../api/client';
import type { BookDTO } from '$lib/dtos/book_dtos';

export interface BooksState {
	pagedResult: PagedBasedResultDTO<BookDTO> | null;
	selectedBook: BookDTO | null;
}

const booksInitialState = createInitialState<BooksState>();

export const fetchBookByIdThunk = createAsyncThunk('Books/GetById', async (id: string) => {
	const response = await apiRequest(`/Book/${id}`, 'GET');
	return response as BookDTO;
});

export const fetchRandomBooksThunk = createAsyncThunk('Books/GetRandomBooks', async (n : number) => {
	const response = await apiRequest(`/Book/GetRandomBooks/${n}`, 'GET');
	return response as BookDTO[];
});

export const fetchBooksBySearchThunk = createAsyncThunk('Books/SearchBooks', 
	async ({ search, pageNumber, pageSize }: { search: string; pageNumber: number; pageSize: number }) => {
		const response = await apiRequest('/Book/Search', 'POST', { search, pageNumber, pageSize });
		return response as PagedBasedResultDTO<BookDTO>;
});

const bookSlice = createSlice({
	name: 'books',
	initialState: booksInitialState,
	reducers: {
		clearBooksState: () => booksInitialState,
	},
	extraReducers: (builder) => {
		// Fetch book by ID
		builder.addCase(fetchBookByIdThunk.pending, (state) => {
			state.loading = true;
			state.error = null;
		});
		builder.addCase(fetchBookByIdThunk.fulfilled, (state, action) => {
			state.loading = false;
			state.data = {
				pagedResult: null,
				selectedBook: action.payload
			}
		});
		builder.addCase(fetchBookByIdThunk.rejected, (state, action) => {
			state.loading = false;
			state.error = action.error.message || "Failed to fetch book by ID";
		});

		// Fetch random books
		builder.addCase(fetchRandomBooksThunk.pending, (state) => {
			state.loading = true;
			state.error = null;
		});
		builder.addCase(fetchRandomBooksThunk.fulfilled, (state, action) => {
			state.loading = false;
			state.data = {
				pagedResult: {
					items: action.payload,
					pageNumber: 1,
					searchTerm: '',
					pageSize: action.payload.length,
					totalCount: action.payload.length,
					errorMessage: undefined,
					isSuccess: true
				},
				selectedBook: null
			}
		});
		builder.addCase(fetchRandomBooksThunk.rejected, (state, action) => {
			state.loading = false;
			state.error = action.error.message || "Failed to fetch random books";
		});

		// Fetch books by search
		builder.addCase(fetchBooksBySearchThunk.pending, (state) => {
			state.loading = true;
			state.error = null;
		});
		builder.addCase(fetchBooksBySearchThunk.fulfilled, (state, action) => {
			state.loading = false;
			state.data = {
				pagedResult: action.payload,
				selectedBook: null
			}
		});
		builder.addCase(fetchBooksBySearchThunk.rejected, (state, action) => {
			state.loading = false;
			state.error = action.error.message || "Failed to fetch books by search";
		});
	}
});

export const { clearBooksState } = bookSlice.actions;
export default bookSlice.reducer;

