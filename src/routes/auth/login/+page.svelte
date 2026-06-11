
<script lang="ts">
    import { useDispatch, useSelector } from "svedux";
    import { loginThunk, setToken } from "$lib/features/auth/authSlice";
	import { getMeThunk } from "$lib/features/userSlice";
    import type { AppDispatch, RootState } from "$lib/stores";
  import type { LoginDTO } from "$lib/dtos/auth_dtos";
  import { Button } from '@svar-ui/svelte-core';
  import { goto } from "$app/navigation";

    const dispatch = useDispatch<AppDispatch>();
    const loading = useSelector((state: RootState) => state.auth.loading);
    const error = useSelector((state: RootState) => state.auth.error);
    const token = useSelector((state: RootState) => state.auth.data);

    let form_data: LoginDTO = {
        username: '',
        password: ''
    };

    async function submit() {
        console.log("Submitting login form with data:", form_data);
        const result = await dispatch(loginThunk(form_data));
        if (result.meta.requestStatus === 'fulfilled' && token.current){
            console.log("Login successful, token received:", token.current);
            dispatch(setToken(token.current));
            await dispatch(getMeThunk());
            await goto('/');
        }
    }


</script>
<svelte:head>
	<title>Login — Borecco</title>
</svelte:head>

<main class="auth-page">
	<section class="custom-bg custom-card">
		<h2>Welcome back</h2>
		<p class="subtitle">Sign in to access your account</p>

            <p>error: {error.current}</p>

			{#if error.current}
				<div class="error" role="alert">{error.current}</div>
			{/if}

		<div class="form">
			<label class="field">
				<span class="label">Email</span>
						<input
							type="text"
							value={form_data.username}
							  oninput={(e) => form_data.username = (e.target as HTMLInputElement).value}
							placeholder="Username"
							class="input"
							required
						/>
			</label>

			<label class="field">
				<span class="label">Password</span>
						<input
							type="password"
							value={form_data.password}
							  oninput={(e) => form_data.password = (e.target as HTMLInputElement).value}
							placeholder="••••••••"
							autocomplete="current-password"
							class="input"
							required
						/>
			</label>

			<div class="actions">
                <Button type={"primary"} onclick={submit} disabled={loading.current}>
                    {#if loading.current}Signing in…{:else}Sign in{/if}
                </Button>
				<Button css="link" onclick={() => goto('/auth/register')}>Create account</Button>
			</div>
		</div>
	</section>
</main>

<style>
	.auth-page {
		min-height: calc(100vh - 54px);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2rem 1rem;
	}

	h2 { margin: 0 0 0.25rem 0; font-size: 1.25rem; font-weight: 600; }
	.subtitle { margin: 0 0 1rem 0; color: var(--muted); font-size: 0.9rem; }

	.actions { display:flex; align-items:center; justify-content:space-between; margin-top:0.25rem }
	.btn.primary { background: linear-gradient(90deg,var(--brand-500) 0%, #2563eb 100%); color: white; }
</style>

