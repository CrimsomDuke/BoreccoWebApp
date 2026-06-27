
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { apiRequest, createInitialState } from '../../api/client';
import type { CategoryDTO } from '$lib/dtos/book_dtos';

export interface CategoryState {
    categories: PagedBasedResultDTO<CategoryDTO> | null;
}

const categoryInitialState = createInitialState<CategoryState>();

export const fetchCategoriesBySearchThunk = createAsyncThunk('Categories/SearchCategories',
    async ({ search, pageNumber, pageSize }: { search: string; pageNumber: number; pageSize: number }) => {
        const response = await apiRequest(`/Category/Search`, 'POST', { search, pageNumber, pageSize });
        console.log('Fetched categories:', response);
        return response as PagedBasedResultDTO<CategoryDTO>;
});

const categorySlice = createSlice({
    name: 'categories',
    initialState: categoryInitialState,
    reducers: {
        resetCategories: (state) => categoryInitialState,
    },
    extraReducers: (builder) => {
        builder.addCase(fetchCategoriesBySearchThunk.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(fetchCategoriesBySearchThunk.fulfilled, (state, action: PayloadAction<PagedBasedResultDTO<CategoryDTO>>) => {
            state.loading = false;
            state.data = {
                categories: action.payload
            }
        });
        builder.addCase(fetchCategoriesBySearchThunk.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message || 'Failed to fetch categories';
        }); 
    }
});


export const { resetCategories } = categorySlice.actions;
export default categorySlice.reducer;