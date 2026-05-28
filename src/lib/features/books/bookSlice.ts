

import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { apiRequest, createInitialState } from '../../api/client';
import type { BookDTO } from '$lib/dtos/book_dtos';

const booksInitialState = createInitialState<PagedBasedResultDTO<BookDTO>>();

export const fetchRandomBooksThunk = createAsyncThunk('Books/GetRandomBooks', async (n : number) => {
	const response = await apiRequest(`/Book/GetRandomBooks/${n}`, 'GET');
	console.log('Fetched random books:', response);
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

		// Fetch random books
		builder.addCase(fetchRandomBooksThunk.pending, (state) => {
			state.loading = true;
			state.error = null;
		});
		builder.addCase(fetchRandomBooksThunk.fulfilled, (state, action) => {
			state.loading = false;
			state.data = {
				items: action.payload,
				pageNumber: 1,
				searchTerm: '',
				pageSize: action.payload.length,
				totalCount: action.payload.length,
				errorMessage: undefined,
				isSuccess: true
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
			state.data = action.payload;
		});
		builder.addCase(fetchBooksBySearchThunk.rejected, (state, action) => {
			state.loading = false;
			state.error = action.error.message || "Failed to fetch books by search";
		});
	}
});

export const { clearBooksState } = bookSlice.actions;
export default bookSlice.reducer;

