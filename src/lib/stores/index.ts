

import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import userReducer from '../features/userSlice';
import bookReducer from '../features/books/bookSlice';
import rankingReducer from '../features/ranking/rankingSlice';
import seasonReducer from '../features/ranking/seasonSlice';
import reviewsReducer from '../features/books/reviewSlice';
import clubReducer, { topClubsReducer } from '../features/clubs/clubsSlice';
import categoriesReducer from '../features/categories/categorySlice';
import recommendationsReducer from '../features/recommendations/recommendationsSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        user: userReducer,
        books: bookReducer,
        ranking: rankingReducer,
        season: seasonReducer,
        reviews: reviewsReducer,
        clubs: clubReducer,
        topClubs: topClubsReducer,
        categories: categoriesReducer,
        recommendations: recommendationsReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;