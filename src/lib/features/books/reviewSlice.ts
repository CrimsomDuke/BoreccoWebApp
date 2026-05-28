
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { apiRequest, createInitialState } from '../../api/client';
import type { PagedBasedResultDTO } from '$lib/dtos/helpers_dtos';
import type { ReviewDTO, ReviewCreateDTO } from '$lib/dtos/review_dtos';

export interface ReviewsState {
	pagedResult: PagedBasedResultDTO<ReviewDTO> | null;
	currentReview: ReviewDTO | null;
}

const reviewsInitialState = createInitialState<ReviewsState>();

// Thunks
export const createReviewThunk = createAsyncThunk('Reviews/Create', async (payload: ReviewCreateDTO) => {
    console.log("Creating review with payload:", payload);
	const response = await apiRequest('/Review/Create', 'POST', payload);
	return response as ReviewDTO;
});

export const updateReviewThunk = createAsyncThunk('Reviews/Update', async ({ id, data }: { id: string; data: Partial<ReviewCreateDTO> }) => {
	const response = await apiRequest(`/Review/Update/${id}`, 'POST', data);
	return response as ReviewDTO;
});

export const deleteReviewThunk = createAsyncThunk('Reviews/Delete', async (id: string) => {
	await apiRequest(`/Review/Delete/${id}`, 'DELETE');
	return id;
});

export const fetchReviewsByBookThunk = createAsyncThunk('Reviews/GetByBook', async ({ bookId, searchQuery }: { bookId: string; searchQuery: any }) => {
	const response = await apiRequest(`/Review/GetReviewsByBook/${bookId}`, 'POST', searchQuery);
    console.log("Fetched reviews for book:", response);
	return response as PagedBasedResultDTO<ReviewDTO>;
});

export const fetchRecentReviewsByUserThunk = createAsyncThunk('Reviews/GetRecentByUser', async (userId: string) => {
	const response = await apiRequest(`/Review/GetRecentReviewsByUser/${userId}`, 'GET');
	return response as PagedBasedResultDTO<ReviewDTO>;
});

// Slice
const reviewSlice = createSlice({
	name: 'reviews',
	initialState: reviewsInitialState,
	reducers: {
		clearReviewsState: () => reviewsInitialState,
	},
	extraReducers: (builder) => {
			// create
			builder.addCase(createReviewThunk.pending, (state) => {
				state.loading = true;
				state.error = null;
			});
			builder.addCase(createReviewThunk.fulfilled, (state, action) => {
				state.loading = false;
				const review = action.payload;
                state.data = {
                    pagedResult: null,
                    currentReview: review
                }
			});
		builder.addCase(createReviewThunk.rejected, (state, action) => {
			state.loading = false;
			state.error = action.error.message || 'Failed to create review';
		});

		// update
		builder.addCase(updateReviewThunk.pending, (state) => {
			state.loading = true;
			state.error = null;
		});
		builder.addCase(updateReviewThunk.fulfilled, (state, action) => {
			state.loading = false;
			const updated = action.payload;
            state.data = {
                pagedResult: null,
                currentReview: updated
            }
		});
		builder.addCase(updateReviewThunk.rejected, (state, action) => {
			state.loading = false;
			state.error = action.error.message || 'Failed to update review';
		});

		// delete
		builder.addCase(deleteReviewThunk.pending, (state) => {
			state.loading = true;
			state.error = null;
		});
		builder.addCase(deleteReviewThunk.fulfilled, (state, action) => {
			state.loading = false;
			const id = action.payload;
            state.data = {
                pagedResult: null,
                currentReview: null
            }
		});
		builder.addCase(deleteReviewThunk.rejected, (state, action) => {
			state.loading = false;
			state.error = action.error.message || 'Failed to delete review';
		});

		// fetch by book
		builder.addCase(fetchReviewsByBookThunk.pending, (state) => {
			state.loading = true;
			state.error = null;
		});
		builder.addCase(fetchReviewsByBookThunk.fulfilled, (state, action) => {
			state.loading = false;
			state.data = {
				pagedResult: action.payload,
				currentReview: null
			} as ReviewsState;
		});
		builder.addCase(fetchReviewsByBookThunk.rejected, (state, action) => {
			state.loading = false;
			state.error = action.error.message || 'Failed to fetch reviews for book';
		});

		// fetch recent by user
		builder.addCase(fetchRecentReviewsByUserThunk.pending, (state) => {
			state.loading = true;
			state.error = null;
		});
		builder.addCase(fetchRecentReviewsByUserThunk.fulfilled, (state, action) => {
			state.loading = false;
			state.data = {
				pagedResult: action.payload,
				currentReview: null
			} as ReviewsState;
		});
		builder.addCase(fetchRecentReviewsByUserThunk.rejected, (state, action) => {
			state.loading = false;
			state.error = action.error.message || 'Failed to fetch recent reviews for user';
		});
	}
});

export const { clearReviewsState } = reviewSlice.actions;
export default reviewSlice.reducer;