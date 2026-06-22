import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { apiRequest, createInitialState } from '../../api/client';
import type { CreateClubDTO } from '$lib/dtos/club_dtos';
import type { ClubDTO } from '$lib/dtos/club_dtos';

export interface ClubState {
    pagedResult : PagedBasedResultDTO<ClubDTO> | null;
    individualClub : ClubDTO | null;
    clubToCreate : CreateClubDTO | null;
}

const clubInitialState = createInitialState<ClubState>();

export const fetchClubByIdThunk = createAsyncThunk('Clubs/GetById', async (id: string) => {
    const response = await apiRequest(`/Club/${id}`, 'GET');
    return response as ClubDTO;
});

export const fetchClubsBySearchThunk = createAsyncThunk('Clubs/SearchClubs', 
    async ({ search, pageNumber, pageSize }: { search: string; pageNumber: number; pageSize: number }) => {
        const response = await apiRequest(`/Club/search?search=${search}&pageNumber=${pageNumber}&pageSize=${pageSize}`, 'GET');
        return response as PagedBasedResultDTO<ClubDTO>;
});

export const createClubThunk = createAsyncThunk('Clubs/CreateClub', async (createClubDTO : CreateClubDTO) => {
    const response = await apiRequest('/Club', 'POST', createClubDTO);
    return response as ClubDTO;
});

export const joinClubThunk = createAsyncThunk('Clubs/JoinClub', async (clubId : string) => {
    const response = await apiRequest(`/Club/${clubId}/join`, 'POST');
    return response as ClubDTO;
});

export const leaveClubThunk = createAsyncThunk('Clubs/LeaveClub', async (clubId : string) => {
    const response = await apiRequest(`/Club/${clubId}/leave`, 'POST');
    return response as ClubDTO;
});

export const fetchTopClubsByScoreThunk = createAsyncThunk('Clubs/GetTopClubsByScore', async (n : number) => {
    const response = await apiRequest(`/Club/top/score?limit=${n}`, 'GET');
    return response as PagedBasedResultDTO<ClubDTO>;
});

const clubSlice = createSlice({
    name: 'clubs',
    initialState: clubInitialState,
    reducers: {
        clearClubState: () => clubInitialState,
    },
    extraReducers: (builder) => {
        // Fetch club by ID
        builder.addCase(fetchClubByIdThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(fetchClubByIdThunk.fulfilled, (state, action) => {
            state.loading = false;
            state.data = {
                pagedResult: null,
                individualClub: action.payload,
                clubToCreate: null
            }
        });
        builder.addCase(fetchClubByIdThunk.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message || "Failed to fetch club by ID";
        });

        // Fetch clubs by search
        builder.addCase(fetchClubsBySearchThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(fetchClubsBySearchThunk.fulfilled, (state, action) => {
            state.loading = false;
            state.data = {
                pagedResult: action.payload,
                individualClub: null,
                clubToCreate: null
            }
        });
        builder.addCase(fetchClubsBySearchThunk.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message || "Failed to fetch clubs by search";
        });

        // Create club
        builder.addCase(createClubThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(createClubThunk.fulfilled, (state, action) => {
            state.loading = false;
            state.data = {
                pagedResult: null,
                individualClub: action.payload,
                clubToCreate: null
            }
        });
        builder.addCase(createClubThunk.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message || "Failed to create club";
        });

        // Join club
        builder.addCase(joinClubThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(joinClubThunk.fulfilled, (state, action) => {
            state.loading = false;
            state.data = {
                pagedResult: null,
                individualClub: action.payload,
                clubToCreate: null
            }
        });
        builder.addCase(joinClubThunk.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message || "Failed to join club";
        });

        // Leave club
        builder.addCase(leaveClubThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(leaveClubThunk.fulfilled, (state, action) => {
            state.loading = false;
            state.data = {
                pagedResult: null,
                individualClub: action.payload,
                clubToCreate: null
            }
        });
        builder.addCase(leaveClubThunk.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message || "Failed to leave club";
        });

        // Fetch top clubs by score
        builder.addCase(fetchTopClubsByScoreThunk.pending, (state) => {
            state.loading = true;
           	state.error = null;
		});

        builder.addCase(fetchTopClubsByScoreThunk.fulfilled, (state, action) => {
            state.loading = false;
            state.data = {
                pagedResult : action.payload,
                individualClub: null,
                clubToCreate: null
            }
        });

        builder.addCase(fetchTopClubsByScoreThunk.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message || "Failed to fetch top clubs by score";
        });
    }
});

export const { clearClubState } = clubSlice.actions;
export default clubSlice.reducer;