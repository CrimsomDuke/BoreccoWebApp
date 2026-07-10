


<script lang="ts">
	import { onMount } from "svelte";
	import { store } from "$lib/stores";
	import { useSelect } from "$lib/stores/hooks.svelte";
	import { getMeThunk, logout, clearUserState } from "$lib/features/userSlice";
	import { leaveClubThunk } from "$lib/features/clubs/clubsSlice";
  import { POINTER_PER_LEAVING_CLUB } from "$lib/constants/num_constants";
  import { toast } from "svelte-french-toast";

	// Select user state from store
	const userState = useSelect((state) => state.user);
	const clubState = useSelect((state) => state.clubs);

	onMount(async () => {
		clearUserState(); // Clear user state to ensure fresh data
		await store.dispatch(getMeThunk());
	});

	const handleLeaveClub = async () => {

		let confirmLeave = confirm("Are you sure you want to leave the club? There will be score-based consequences for leaving a club.");
		if (!confirmLeave) {
			return;
		}

		if (userState().data?.club) {
			await store.dispatch(leaveClubThunk(userState()?.data?.club?.id || ''));
			
			toast.error(`You have left the club. Your score has been decreased by ${POINTER_PER_LEAVING_CLUB} points.`); // Notify user about score decrease
			await store.dispatch(getMeThunk()); // Refresh user data after leaving the club
		}
	};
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

  .custom-card {
	background-color: #1e1e2f;
	color: #fff;
	border-radius: 0.5rem;
	box-shadow: 0 2px 12px 0 rgba(60,72,100,0.10);
	transition: box-shadow 0.6s ease-in-out;
  }

  .dashed-border {
	border: 2px dashed #6c757d;
	border-radius: 0.5rem;
  }

  .custom-card :hover{
	box-shadow: 0 4px 20px 0 rgba(60,72,100,0.15);
	scale: 1.05;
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
				{#if userState().data?.club}
					<div class="custom-card w-100 mt-3 d-flex flex-column align-items-center dashed-border border-2 border-secondary rounded p-3 border-black" 
						style="background-color: {userState().data?.club?.hexRepresentativeColor};">
						<h1 class="h4 fw-bold text-primary mb-1">Club</h1>
						<h2 class="h5 fw-semibold">{userState().data?.club?.name}</h2>

						<div class="container">
							<button class="btn btn-danger w-100 mt-3" onclick={handleLeaveClub}>
								Leave Club
							</button>
						</div>
					</div>
				{/if}
			</div>
		</div>
	{:else}
		<div class="shadow-sm p-4 w-100 dashed-border" style="max-width: 420px;">
			<p class="text-center mb-0">No profile data found.</p>
		</div>
	{/if}

	<div class="w-100 mt-4" style="max-width: 420px;">
		<button class="btn btn-outline-danger w-100" onclick={() => store.dispatch(logout())}>Logout</button>
	</div>
</div>
