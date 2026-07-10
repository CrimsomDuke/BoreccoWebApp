<script lang="ts">
    import { onMount } from 'svelte';
    import { requireAuth } from "$lib/guards/authGuard";
    import { useDispatch } from "svedux";
    import { useSelect } from '$lib/stores/hooks.svelte';
    import type { AppDispatch } from "$lib/stores";
    import { toast } from 'svelte-french-toast';
    import { 
            fetchBookRecommendationThunk, fetchAdvancedBookRecommendationThunk, 
            fetchCompleteBookRecommendationThunk,
            clearRecommendationsState
    } from "$lib/features/recommendations/recommendationsSlice";
    import RouletteWheel from '$lib/components/shared/RouletteWheel.svelte';
    import { recommendationPreferencesStore } from "$lib/stores/recommendationPreferencesStore";


    const dispatch = useDispatch<AppDispatch>();
    const recommendations = useSelect((state) => state.recommendations);

    let recommendationType = $state("");
    const AVAILABLE_STATES = ["LOADING", "RECOMMENDATIONS_FETCHED", "WHEEL_SPINNING", "WHEEL_RESULT", "ERROR"]; 
    let pageState = $state("LOADING"); // Initial state

    let selectedIndex = $state(-1); // Index of the selected recommendation

    let errorMessage = $state(""); // To store any error messages

        const getTimeLapseInMins = () =>{
        if(recommendationType === "Basic") {
            return 1;
        } else if(recommendationType === "Advanced") {
            return 5;
        } else if (recommendationType === "Complete"){
            return 30;
        }
    }
    const getCostByRecommendationType = () => {
        if(recommendationType === "Basic") {
            return 50;
        } else if(recommendationType === "Advanced") {
            return 75;
        } else if (recommendationType === "Complete"){
            return 100;
        }
    }

    onMount(async () => {
        try{
            await requireAuth();
            dispatch(clearRecommendationsState()); // Clear previous recommendations state

            // get the required data for the API call oh yeah
            const typeParam = window.location.search.split("type=")[1];
            recommendationType = typeParam;
            console.log("Recommendation Type:", recommendationType);
            const preferences = $recommendationPreferencesStore;

            if (!preferences || !preferences.bookId) {
                throw new Error("Recommendation preferences or Type are not set.");
            }

            if(!["Basic", "Advanced", "Complete"].includes(typeParam)) {
                recommendationType = "Basic"; // Default to Basic if type is invalid
            }

            if(typeParam === "Basic"){
                await dispatch(fetchBookRecommendationThunk(preferences.bookId));
            }else if(typeParam === "Advanced"){
                await dispatch(fetchAdvancedBookRecommendationThunk({ bookId: preferences.bookId, preferences }));
            }else if(typeParam === "Complete"){
                await dispatch(fetchCompleteBookRecommendationThunk({ bookId: preferences.bookId, preferences }));
            }

            if(recommendations().error){
                pageState = "ERROR";
                errorMessage = recommendations().error || "An unknown error occurred while fetching recommendations.";
            }

            if(recommendations().data && recommendations().data!.length > 0){
                pageState = "RECOMMENDATIONS_FETCHED";
                toast.success("You just spent " + getCostByRecommendationType() + " coins. \n You have to wait " + getTimeLapseInMins() + " minutes until you can ask for a new " + recommendationType + " recommendation.",{
                    duration: 5000,
                    position: 'top-right',
                });
            }

        }catch(error){
            console.error("Error fetching recommendations:", error);
            pageState = "ERROR";
        }
    })

    const onWheelComplete = (index: number, item: string) => {
        selectedIndex = index;
        pageState = "WHEEL_RESULT";
    }

    const getBooksPseudonamesForWheel = () => {
        //get the first 5 charactersm then ... and then the last 5 characters of the title
        return recommendations().data!.map((r) => {
            const title = r.title;
            if(title.length <= 10){
                return title;
            }

            const maxsublength = Math.floor(title.length / 5) ?? 1; // Ensure at least 1 character is taken from each end
            return `${title.substring(0, maxsublength)}...${title.substring(title.length - maxsublength)}`;
        });
    }

</script>


{#if pageState === "LOADING"}
    <div class="d-flex justify-content-center align-items-center" style="height: 100vh;">
        <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
        </div>
        <div class="ms-3 text-white fw-medium tracking-wider">
            <h1 class="">Fetching Recommendations...</h1>
            <p>Please wait while we fetch personalized recommendations for you.</p>
        </div>
    </div>
{:else if pageState === "RECOMMENDATIONS_FETCHED"}
    <div class="d-flex justify-content-center align-items-center" style="height: 100vh;">
        <div class="container">
            <RouletteWheel items={getBooksPseudonamesForWheel()} onComplete={onWheelComplete} />
        </div>
    </div>

{:else if pageState === "WHEEL_RESULT"}
<div class="recommendation-card">
    <div class="card-inner">
        <div class="card-header">
            <span class="badge">Recommendation</span>
        </div>

        <div class="card-body">
            <div class="book-cover-wrapper">
                <img 
                    src={recommendations().data![selectedIndex].thumbnailUrl} 
                    alt={recommendations().data![selectedIndex].title}
                    class="book-cover"
                />
            </div>

            <div class="book-info">
                <span class="score-badge m-3">There's a {Math.round(recommendations().data![selectedIndex].recommendationScore * 100)}% chances you'll like it!</span>
                <h2 class="book-title">{recommendations().data![selectedIndex].title}</h2>
                <p class="book-description">{recommendations().data![selectedIndex].description}</p>
            </div>
        </div>

        <div class="card-footer">
            <a 
                href={`/books/${recommendations().data![selectedIndex].bookId}`} 
                class="btn-details"
            >
                View Book Details
                <span class="arrow">→</span>
            </a>
        </div>
    </div>
</div>
{:else if pageState === "ERROR"}
    <div class="d-flex justify-content-center align-items-center" style="height: 100vh;">
        <div class="container text-center">
            <h2 class="text-danger mb-4">Error Fetching Recommendations</h2>
            <p class="text-white">{errorMessage}</p>
        </div>
    </div>
{/if}


<style>
    .recommendation-card {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        padding: 2rem 1rem;
    }

    .card-inner {
        max-width: 600px;
        width: 100%;
        background: #1c2333;
        border-radius: 20px;
        border: 1px solid rgba(255, 255, 255, 0.06);
        overflow: hidden;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        transition: transform 0.3s ease;
    }

    .card-inner:hover {
        transform: translateY(-4px);
    }

    .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.25rem 1.5rem 0.75rem 1.5rem;
        border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    }

    .badge {
        font-size: 0.7rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: rgba(255, 255, 255, 0.5);
        background: rgba(255, 255, 255, 0.06);
        padding: 0.25rem 0.75rem;
        border-radius: 100px;
    }

    .score-badge {
        font-size: 0.75rem;
        font-weight: 700;
        color: #58a6ff;
        background: rgba(88, 166, 255, 0.12);
        padding: 0.25rem 0.75rem;
        border-radius: 100px;
        border: 1px solid rgba(88, 166, 255, 0.15);
    }

    .card-body {
        padding: 1.5rem;
        display: flex;
        gap: 1.5rem;
        align-items: flex-start;
    }

    .book-cover-wrapper {
        flex-shrink: 0;
        width: 140px;
        border-radius: 12px;
        overflow: hidden;
        background: rgba(255, 255, 255, 0.04);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
    }

    .book-cover {
        width: 100%;
        height: auto;
        display: block;
        aspect-ratio: 2 / 3;
        object-fit: cover;
    }

    .book-info {
        flex: 1;
        min-width: 0;
        word-wrap: break-word;
        overflow-wrap: break-word;
    }

    .book-title {
        font-size: 1.25rem;
        font-weight: 700;
        color: #f0f6fc;
        margin: 0 0 0.5rem 0;
        line-height: 1.3;
    }

    .book-description {
        font-size: 0.85rem;
        color: rgba(255, 255, 255, 0.6);
        line-height: 1.6;
        margin: 0;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        overflow: hidden;
        word-wrap: break-word;
        overflow-wrap: break-word;
    }

    .card-footer {
        padding: 1rem 1.5rem 1.5rem 1.5rem;
        border-top: 1px solid rgba(255, 255, 255, 0.04);
        display: flex;
        justify-content: flex-end;
    }

    .btn-details {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.6rem 1.5rem;
        font-size: 0.85rem;
        font-weight: 600;
        color: #f0f6fc;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 8px;
        text-decoration: none;
        transition: all 0.25s ease;
    }

    .btn-details:hover {
        background: #58a6ff;
        border-color: #58a6ff;
        color: #0d1117;
        transform: translateX(4px);
    }

    .btn-details .arrow {
        display: inline-block;
        transition: transform 0.25s ease;
    }

    .btn-details:hover .arrow {
        transform: translateX(4px);
    }

    /* Dark theme mobile adjustments */
    @media (max-width: 600px) {
        .card-body {
            flex-direction: column;
            align-items: center;
            text-align: center;
            padding: 1.25rem;
        }

        .book-cover-wrapper {
            width: 120px;
        }

        .card-header {
            flex-direction: column;
            gap: 0.5rem;
            align-items: center;
            text-align: center;
        }

        .book-title {
            font-size: 1.1rem;
        }

        .book-description {
            font-size: 0.8rem;
            word-wrap: break-word;
            overflow-wrap: break-word;
        }

        .card-footer {
            justify-content: center;
        }

        .btn-details {
            width: 100%;
            justify-content: center;
        }
    }

    @media (max-width: 400px) {
        .recommendation-card {
            padding: 1rem 0.75rem;
        }

        .card-inner {
            border-radius: 16px;
        }

        .card-body {
            padding: 1rem;
            gap: 1rem;
        }

        .book-cover-wrapper {
            width: 100px;
        }

        .book-title {
            font-size: 1rem;
        }

        .card-footer {
            padding: 0.75rem 1rem 1rem 1rem;
        }

        .btn-details {
            font-size: 0.8rem;
            padding: 0.5rem 1rem;
        }
    }
</style>