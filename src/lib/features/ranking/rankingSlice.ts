
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiRequest, createInitialState } from '../../api/client';
import type { SeasonRankingDTO, SeasonRankingListDTO } from '$lib/dtos/ranking_dtos';


const rankingInitialState = createInitialState<SeasonRankingListDTO>();

export const fetchCurrentSeasonRankingThunk = createAsyncThunk('Ranking/GetCurrentSeasonRanking', 
    async (topN : number) => {
        const response = await apiRequest(`/Ranking/GetCurrentSeasonRanking?topN=${topN}`, 'GET');
        console.log('Fetched current season ranking:', response);
        return response as SeasonRankingListDTO;
    }
);


export const fetchPreviousSeasonRankingThunk = createAsyncThunk(
    'Ranking/GetPreviousSeasonRanking',
    async ({ seasonName, topN }: { seasonName: string; topN: number }) => {
        const response = await apiRequest(`/Ranking/GetPreviousSeasonRanking?seasonName=${encodeURIComponent(seasonName)}&topN=${topN}`, 'GET');
        return response as SeasonRankingListDTO;
    }
);

const rankingSlice = createSlice({
    name: 'ranking',
    initialState: rankingInitialState,
    reducers: {
        clearRankingState: () => rankingInitialState,
    },
    extraReducers: (builder) => {

        //Current season
        builder.addCase(fetchCurrentSeasonRankingThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
        });

        builder.addCase(fetchCurrentSeasonRankingThunk.fulfilled, (state, action) => {
            state.loading = false;
            state.data = action.payload;
        });
        builder.addCase(fetchCurrentSeasonRankingThunk.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message || "Failed to fetch current season ranking";
        });

        //Previous season

        builder.addCase(fetchPreviousSeasonRankingThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
        });

        builder.addCase(fetchPreviousSeasonRankingThunk.fulfilled, (state, action) => {
            state.loading = false;
            state.data = action.payload;
        });

        builder.addCase(fetchPreviousSeasonRankingThunk.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message || "Failed to fetch previous season ranking";
        });
    }
})

export const { clearRankingState } = rankingSlice.actions;
export default rankingSlice.reducer;