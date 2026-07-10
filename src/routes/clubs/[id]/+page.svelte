<script lang="ts">
    import { requireAuth } from "$lib/guards/authGuard";
    import { onMount } from "svelte";
    import { useDispatch } from "svedux";
    import { useSelect } from "$lib/stores/hooks.svelte";
    import type { AppDispatch } from "$lib/stores";
    import { goto } from "$app/navigation";
    import { page } from "$app/state";
    import { fetchClubByIdForPageThunk, joinClubThunk } from "$lib/features/clubs/clubsSlice";
    import Ranking from "$lib/components/shared/Ranking.svelte";
    import { toast } from "svelte-french-toast";
  import { POINTER_PER_JOINING_CLUB } from "$lib/constants/num_constants";

    const dispatch = useDispatch<AppDispatch>();
    const clubs = useSelect((state) => state.clubs);

    onMount(async () => {
        requireAuth();

        const id = page.params.id;
        if (!id) {
            goto("/clubs");
            return;
        }

        await dispatch(fetchClubByIdForPageThunk(id));

        console.log(
            "Club page data after dispatch:",
            clubs().data?.clubPageData,
        );
    });

    const club = $derived(clubs().data?.clubPageData?.club);
    const topMembersList = $derived(clubs().data?.clubPageData?.topMembers);
    const amIMemberStatus = $derived(
        clubs().data?.clubPageData?.amIMember ?? false,
    );
    const isLoading = $derived(clubs().loading);
    const error = $derived(clubs().error);


    const handleJoinClub = async () => {
        const id = page.params.id;
        if (!id) {
            goto("/clubs");
            return;
        }

        await dispatch(joinClubThunk(id));
        if(clubs().error) {
            toast.error(`Failed to join the club: ${clubs().error}`);
        } else {
            toast.success(`Successfully joined the club! You gained ${POINTER_PER_JOINING_CLUB} points.`);
        }
        await dispatch(fetchClubByIdForPageThunk(id));
    }
</script>

<main class="container py-5">
    {#if isLoading}
        <div class="text-center py-5 my-5">
            <div
                class="spinner-border text-primary"
                role="status"
                style="width: 3.5rem; height: 3.5rem;"
            ></div>
            <p class="mt-3 text-white tracking-wider fw-medium">
                Consulting Borecco's archives...
            </p>
        </div>
    {:else if error}
        <div
            class="alert alert-danger border-0 shadow-sm rounded-3 d-flex align-items-center p-4"
            role="alert"
        >
            <span class="fs-4 me-3">Error papi</span>
            <div>
                <h4 class="alert-heading fw-bold mb-1">
                    Failed to retrieve records
                </h4>
                <p class="mb-0 text-opacity-75">{error}</p>
            </div>
        </div>
    {:else if club}
        <div
            class="row banner-container"
            style={`background-color: ${club.hexRepresentativeColor};`}
        >
            <div class="col-12 text-center">
                <h1 class="fw-bold text-white">{club.name}</h1>
                <h5 class="text-gray">{club.description}</h5>
                <div>
                    {#if amIMemberStatus}
                        <span class="badge bg-success">You are a member</span>
                    {:else}
                        <button
                            class="btn btn-outline-light mt-3"
                            onclick={handleJoinClub}
                        >
                            Join Club
                        </button>
                    {/if}
                </div>
            </div>
        </div>

        <Ranking
            title="Look who's leading the pack!"
            subtitle="The most active members of this club"
            itemList={topMembersList?.items.map((member) => ({
                name: member.username,
                score: member.score,
                position: 0,
            })) ?? []}
            sortingFunction={(a, b) => b.score - a.score}
            showHeaders={true}
            emptyMessage="No members found."
        />
    {/if}
</main>

<style>
    .banner-container {
        height: 300px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
    }
</style>
