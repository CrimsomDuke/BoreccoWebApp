
<script lang="ts">
    import { useDispatch, useSelector } from 'svedux';
    import { registerThunk, setToken } from '$lib/features/auth/authSlice';
    import type { AppDispatch, RootState } from '$lib/stores';
    import { Button } from '@svar-ui/svelte-core';
    import { goto } from '$app/navigation';

    const dispatch = useDispatch<AppDispatch>();
    const loading = useSelector((state: RootState) => state.auth.loading);
    const error = useSelector((state: RootState) => state.auth.error);
    const token = useSelector((state: RootState) => state.auth.data);

    let form_data: { username: string; email: string; password: string } = {
        username: '',
        email: '',
        password: ''
    };

    async function submit() {
        console.log('Submitting register form with data:', form_data);
        await dispatch(registerThunk(form_data));
        console.log('Register thunk dispatched. token/current/error:', token.current, error.current);
        if (token.current) {
            setToken(token.current);
            await goto('/');
        } else if (!error.current) {
            await goto('/auth/login');
        }
    }
</script>

<svelte:head>
    <title>Register — Borecco</title>
</svelte:head>

<main class="auth-page">
    <section class="custom-card">
        <h2>Create an account</h2>
        <p class="subtitle">Join Borecco — minimal and fast</p>

            <p>error: {error.current}</p>

            {#if error.current}
                <div class="error" role="alert">{error.current}</div>
            {/if}

            <div class="form">
                <label class="field">
                    <span class="label">Username</span>
                    <input class="input" type="text" value={form_data.username} oninput={(e) => form_data.username = (e.target as HTMLInputElement).value} placeholder="your name" required />
                </label>

                <label class="field">
                    <span class="label">Email</span>
                    <input class="input" type="email" value={form_data.email} oninput={(e) => form_data.email = (e.target as HTMLInputElement).value} placeholder="you@company.com" required />
                </label>

                <label class="field">
                    <span class="label">Password</span>
                    <input class="input" type="password" value={form_data.password} oninput={(e) => form_data.password = (e.target as HTMLInputElement).value} placeholder="••••••••" required />
                </label>

                <div class="actions">
                    <Button type={"primary"} onclick={submit} disabled={loading.current}>
                        {#if loading.current}Creating…{:else}Create account{/if}
                    </Button>
                    <Button css="link" onclick={() => goto('/auth/login')}>Already have an account?</Button>
                </div>
            </div>
    </section>
</main>

<style>
    .auth-page { min-height: calc(100vh - 54px); display:flex; align-items:center; justify-content:center; padding:2rem 1rem }
    h2 { margin:0 0 0.25rem 0; font-size:1.25rem; font-weight:600 }
    .subtitle { margin:0 0 1rem 0; color:var(--muted); font-size:0.9rem }
    .actions { display:flex; align-items:center; justify-content:space-between; margin-top:0.25rem }
    /* primary button styles are provided globally or by the UI library */
</style>