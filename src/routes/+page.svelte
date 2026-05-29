
<script lang="ts">
  import type { UserDTO } from "$lib/dtos/user_dtos";
  import { requireAuth } from "$lib/guards/authGuard";
  import { onMount } from "svelte";
  import { useSelector, useDispatch } from "svedux";
  import type { AppDispatch, RootState } from "$lib/stores";
  import { getMeThunk } from "$lib/features/userSlice";
  import { clearBooksState, fetchRandomBooksThunk } from "$lib/features/books/bookSlice";
    import { useSelect } from "$lib/stores/hooks.svelte";
    import BookListItem from "$lib/components/books/BookListItem.svelte";
    import { goto } from "$app/navigation";


    const DEFAULT_N_BOOKS = 5;

    const dispatch = useDispatch<AppDispatch>();

    const user = useSelect((state) => state.user);
    const books = useSelect((state) => state.books);



    onMount(async () => {
        requireAuth();
        if (!user().data?.username && !user().loading) {
            await dispatch(getMeThunk());
        }
        dispatch(clearBooksState()); // Clear previous books

        console.log("User state:", user);

        if (!books().data && !books().loading) {
            console.log("Fetching random books...");    
            await dispatch(fetchRandomBooksThunk(DEFAULT_N_BOOKS));
        }
    })

    $effect(() => {
        if(user().error && user().error!.includes("401")){
            console.log("Unauthorized access detected. Redirecting to login...");
            goto('/auth/login');
        }
    });


</script>

<div>
    <p>{user().error}</p>
    <h1>Welcome {user().data?.username}, to Borecco</h1>
    <p>
        In BoreccoApp, you can search, review and ask for book recommendations, all thanks to our 
        friend Borecco, the Book-Loving AI who can help you find your next great read!
    </p>

    <p>
        You have {user().data?.score} points of this Season score, review books and ask fir recommendations (coming soon...)
        to increase your score and climb the ranking!
    </p>

    <div class="container m-3 d-flex align-items-center justify-content-center flex-column">
        <div class="container d-flex flex-wrap justify-content-center w-100">
            {#each books().data?.pagedResult?.items as book}
                <BookListItem {book} />
            {/each}
        </div>
    </div>
</div>
