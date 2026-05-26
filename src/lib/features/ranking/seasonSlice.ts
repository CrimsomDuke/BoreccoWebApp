
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiRequest, createInitialState } from '../../api/client';
import type { SeasonDTO } from '$lib/dtos/ranking_dtos';

const seasonInitialState = createInitialState<SeasonDTO[]>();

export const fetchSeasonsThunk = createAsyncThunk(
	'Season/GetSeasons',
	async () => {
		const response = await apiRequest('/Ranking/GetSeasons', 'GET');
		console.log('Fetched seasons:', response);
		return response as SeasonDTO[];
	}
);

const seasonSlice = createSlice({
	name: 'season',
	initialState: seasonInitialState,
	reducers: {
		clearSeasonState: () => seasonInitialState,
	},
	extraReducers: (builder) => {
		builder.addCase(fetchSeasonsThunk.pending, (state) => {
			state.loading = true;
			state.error = null;
		});
		builder.addCase(fetchSeasonsThunk.fulfilled, (state, action) => {
			state.loading = false;
			state.data = action.payload;
		});
		builder.addCase(fetchSeasonsThunk.rejected, (state, action) => {
			state.loading = false;
			state.error = action.error.message || 'Failed to fetch seasons';
		});
	}
});

export const { clearSeasonState } = seasonSlice.actions;
export default seasonSlice.reducer;
