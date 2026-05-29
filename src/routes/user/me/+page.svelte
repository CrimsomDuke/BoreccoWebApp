


<script lang="ts">
	import { onMount } from "svelte";
	import { store } from "$lib/stores";
	import { useSelect } from "$lib/stores/hooks.svelte";
	import { getMeThunk, logout } from "$lib/features/userSlice";

	// Select user state from store
	const userState = useSelect((state) => state.user);

	onMount(async () => {
		if (!userState().data && !userState().loading) {
			await store.dispatch(getMeThunk());
		}
	});
</script>

<style>

  .profile-avatar {
	width: 90px;
	height: 90px;
	border-radius: 50%;
	background: #87a1f7;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 2.5rem;
	color: #6366f1;
	margin-bottom: 1.2rem;
	box-shadow: 0 2px 12px 0 rgba(60,72,100,0.10);
  }
</style>

<div class="container min-vh-100 d-flex flex-column justify-content-center align-items-center py-4">
	{#if userState().loading}
		<div class="custom-card shadow-sm p-4 w-100" style="max-width: 420px;">
			<p class="text-center mb-0">Loading profile...</p>
		</div>
	{:else if userState().error}
		<div class="alert alert-danger w-100 text-center" style="max-width: 420px;">
			{userState().error}
		</div>
	{:else if userState().data}
		<div class="card shadow-sm p-4 w-100" style="max-width: 420px;">
			<div class="d-flex flex-column align-items-center">
				<div class="profile-avatar mb-3">
					{userState()?.data?.username ? userState()?.data?.username[0].toUpperCase() : "U"}
				</div>
				<h2 class="h4 fw-bold text-primary mb-1">{userState().data?.username || "Unknown User"}</h2>
				<div class="text-secondary mb-2" style="word-break: break-all;">{userState().data?.email || "No email provided"}</div>
				<div class="badge bg-info text-dark mb-2">Admin: {userState().data?.isAdmin ? 'Yes' : 'No'}</div>
				<div class="badge bg-secondary mb-3">Score: {userState().data?.score}</div>
				{#if userState().data?.achievements?.length}
					<div class="w-100 mt-2">
						<div class="fw-semibold mb-1">Achievements:</div>
						<ul class="list-group list-group-flush">
							{#each userState()?.data?.achievements as ach}
								<li class="list-group-item px-0 py-1"><strong>{ach.name}</strong>: {ach.description}</li>
							{/each}
						</ul>
					</div>
				{/if}
			</div>
		</div>
	{:else}
		<div class="card shadow-sm p-4 w-100" style="max-width: 420px;">
			<p class="text-center mb-0">No profile data found.</p>
		</div>
	{/if}

	<div class="w-100 mt-4" style="max-width: 420px;">
		<button class="btn btn-outline-danger w-100" onclick={() => store.dispatch(logout())}>Logout</button>
	</div>
</div>

