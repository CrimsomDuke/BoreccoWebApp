

export const TOKEN_KEY = "borecco_auth_token";
const BASE_URL = "http://localhost:5009/api";

export interface ApiState<T> {
    data: T | null;
    loading: boolean;
    error: string | null;
}

export const createInitialState = <T>(): ApiState<T> => ({
    data: null,
    loading: false,
    error: null,
});

export async function apiRequest(endpoint: string, method: string, body?: any) {
    const headers: HeadersInit = {
        "Content-Type": "application/json",
    };

    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        method,
        headers,
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        console.log("API Error Response:", errorBody);
        throw new Error(errorBody.message || errorBody.error || `API Network Error: Status ${response.status}`);
    }

    return response.json();
}