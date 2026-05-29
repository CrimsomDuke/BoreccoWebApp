

import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { apiRequest, createInitialState, TOKEN_KEY } from '../api/client';
import type { UserDTO } from '$lib/dtos/user_dtos';
import { goto } from '$app/navigation';

const userInitialState = createInitialState<UserDTO>();

export const getMeThunk = createAsyncThunk('Auth/Me', async () => {
    const response = await apiRequest('/Auth/Me', 'GET');
    return response as UserDTO;
});

const userSlice = createSlice({
    name: 'user',
    initialState: userInitialState,
    reducers: {
        clearUserState: () => userInitialState,
        logout: () => {
            localStorage.removeItem(TOKEN_KEY);
            goto('/auth/login');
        }
    },
    extraReducers: (builder) => { 
        builder.addCase(getMeThunk.pending, (state) => {
            state.loading = true;
            console.log('Fetching user data...');
            state.error = null;
        });
        builder.addCase(getMeThunk.fulfilled, (state, action) => {
            state.loading = false;
            state.data = action.payload;
        });
        builder.addCase(getMeThunk.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message || "Failed to fetch user data";
        });
    }
})


export const { clearUserState, logout } = userSlice.actions;
export default userSlice.reducer;