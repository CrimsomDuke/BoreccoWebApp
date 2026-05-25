

import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { apiRequest, createInitialState } from '../api/client';
import type { BookDTO } from '$lib/dtos/book_dtos';

const booksInitialState = createInitialState<BookDTO[]>();

export const fetchRandomBooksThunk = createAsyncThunk('Books/GetRandomBooks', async (n : number) => {
	const response = await apiRequest(`/Book/GetRandomBooks/${n}`, 'GET');
	return response as BookDTO[];
});

const bookSlice = createSlice({
	name: 'books',
	initialState: booksInitialState,
	reducers: {
		clearBooksState: () => booksInitialState,
	},
	extraReducers: (builder) => {
		builder.addCase(fetchRandomBooksThunk.pending, (state) => {
			state.loading = true;
			state.error = null;
		});
		builder.addCase(fetchRandomBooksThunk.fulfilled, (state, action) => {
			state.loading = false;
			state.data = action.payload;
		});
		builder.addCase(fetchRandomBooksThunk.rejected, (state, action) => {
			state.loading = false;
			state.error = action.error.message || "Failed to fetch random books";
		});
	}
});

export const { clearBooksState } = bookSlice.actions;
export default bookSlice.reducer;

