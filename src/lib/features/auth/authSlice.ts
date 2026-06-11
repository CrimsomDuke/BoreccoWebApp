import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { apiRequest, createInitialState, TOKEN_KEY } from '../../api/client';
import type { LoginDTO, RegisterDTO } from '$lib/dtos/auth_dtos';


export const authInitialState = createInitialState<string>();

export const loginThunk = createAsyncThunk('Auth/Login', async (credentials: LoginDTO) => {
    const response = await apiRequest('/Auth/Login', 'POST', credentials);
    console.log("Login response:", response.token);
    return response.token;
});

export const registerThunk = createAsyncThunk('Auth/Register', async (credentials: RegisterDTO) => {
    const response = await apiRequest('/Auth/Register', 'POST', credentials);
    return response.token;
});

const authSlice = createSlice({
    name: 'auth',
    initialState: authInitialState,
    reducers: {
        logout(state) {
            localStorage.removeItem(TOKEN_KEY);
            state.data = null;
        },
        setToken(state, action: PayloadAction<string>) {
            console.log("Setting token in state and localStorage:", action.payload);
            localStorage.setItem(TOKEN_KEY, action.payload);
            state.data = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder.addCase(loginThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
            state.data = null;
        });
        builder.addCase(loginThunk.fulfilled, (state, action) => {
            state.loading = false;
            state.data = action.payload;
        });
        builder.addCase(loginThunk.rejected, (state, action) => {
            state.loading = false;
            console.error("Login error:", action.error.message);
            state.error = action.error.message || "Login failed";
        });
        builder.addCase(registerThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(registerThunk.fulfilled, (state, action) => {
            state.loading = false;
            state.data = action.payload;
        });
        builder.addCase(registerThunk.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message || "Registration failed";
        });
    }
});

export const { logout, setToken } = authSlice.actions;
export default authSlice.reducer;