
    import { configureStore } from '@reduxjs/toolkit';
    import authReducer from '../features/auth/authSlice';
    import userReducer from '../features/userSlice';
    import bookReducer from '../features/bookSlice';

    export const store = configureStore({
        reducer: {
            auth: authReducer,
            user: userReducer,
            books: bookReducer
        },
    });

    export type RootState = ReturnType<typeof store.getState>;
    export type AppDispatch = typeof store.dispatch;    