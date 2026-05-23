
<script lang="ts">
  import type { UserDTO } from "$lib/dtos/user_dtos";
  import { requireAuth } from "$lib/guards/authGuard";
  import { onMount } from "svelte";
  import { useSelector, useDispatch } from "svedux";
  import type { AppDispatch, RootState } from "$lib/stores";
  import { getMeThunk } from "$lib/features/userSlice";


  const dispatch = useDispatch<AppDispatch>();

  
        const loading = useSelector((state: RootState) => state.user.loading);
        const error = useSelector((state: RootState) => state.user.error);
        const user = useSelector((state: RootState) => state.user.data);

    let userData : UserDTO = {
      id: "",
      username: '',
      email: '',
      isAdmin: false,
      score: 0,
      achievements: []
    }

    onMount(async () => {
        requireAuth();
        if (!user.current && !loading.current) {
            await dispatch(getMeThunk());
        }
    })


</script>


<h1>Welcome to SvelteKit {user.current?.username} </h1>
<p>Visit <a href="https://svelte.dev/docs/kit">svelte.dev/docs/kit</a> to read the documentation</p>
