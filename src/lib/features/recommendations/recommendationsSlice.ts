// src/lib/features/recommendations/recommendationSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiRequest, createInitialState } from '../../api/client';
import type { BookRecommendationDTO } from '$lib/dtos/book_dtos';

export interface BookRecommendationPreferences {
    categoriesIds: string[];
    authorsGuids: string[];
}

const recommendationsInitialState = createInitialState<BookRecommendationDTO[]>();

// ⭐ Get basic book recommendation
export const fetchBookRecommendationThunk = createAsyncThunk(
    'recommendations/GetBookRecommendation',
    async (bookId: string) => {
        const response = await apiRequest(`/Recommendation/GetBookRecommendation/${bookId}`, 'GET');
        return response as BookRecommendationDTO[];
    }
);

// ⭐ Get advanced book recommendation with preferences
export const fetchAdvancedBookRecommendationThunk = createAsyncThunk(
    'recommendations/GetAdvancedBookRecommendation',
    async ({ bookId, preferences }: { bookId: string; preferences: BookRecommendationPreferences }) => {
        const response = await apiRequest(
            `/Recommendation/GetAdvancedBookRecommendation/${bookId}`, 
            'POST', 
            preferences
        );
        return response as BookRecommendationDTO[];
    }
);

// ⭐ Get complete book recommendation
export const fetchCompleteBookRecommendationThunk = createAsyncThunk(
    'recommendations/GetCompleteBookRecommendation',
    async ({ bookId, preferences }: { bookId: string; preferences: BookRecommendationPreferences }) => {
        const response = await apiRequest(
            `/Recommendation/GetCompleteBookRecommendation/${bookId}`, 
            'POST', 
            preferences
        );
        return response as BookRecommendationDTO[];
    }
);

const recommendationSlice = createSlice({
    name: 'recommendations',
    initialState: recommendationsInitialState,
    reducers: {
        clearRecommendationsState: () => recommendationsInitialState,
        clearRecommendations: (state) => {
            state.data = null;
            state.loading = false;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        // ⭐ Get basic book recommendation
        builder
            .addCase(fetchBookRecommendationThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchBookRecommendationThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchBookRecommendationThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || "Failed to fetch book recommendation";
            });

        // ⭐ Get advanced book recommendation
        builder
            .addCase(fetchAdvancedBookRecommendationThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAdvancedBookRecommendationThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchAdvancedBookRecommendationThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || "Failed to fetch advanced book recommendation";
            });

        // ⭐ Get complete book recommendation
        builder
            .addCase(fetchCompleteBookRecommendationThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchCompleteBookRecommendationThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchCompleteBookRecommendationThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || "Failed to fetch complete book recommendation";
            });
    }
});

export const { clearRecommendationsState, clearRecommendations } = recommendationSlice.actions;
export default recommendationSlice.reducer;