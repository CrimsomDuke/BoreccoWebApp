// src/lib/guards/auth.ts
import { goto } from '$app/navigation';
import { browser } from '$app/environment';
import { TOKEN_KEY } from '$lib/api/client';

export function requireAuth() {
    if (!browser) return false;
    
    const token = localStorage.getItem(TOKEN_KEY);
    
    if (!token) {
        goto('/auth/login');
        console.log('No token found, redirecting to login page');
        return false;
    }
    
    return true;
}