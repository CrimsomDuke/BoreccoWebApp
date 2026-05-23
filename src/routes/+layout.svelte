<script lang="ts">
	import favicon from '$lib/assets/favicon.svg';
  import Navbar from '$lib/components/shared/Navbar.svelte';
	import { WillowDark, Button } from '@svar-ui/svelte-core';
	import { Menu } from '@svar-ui/svelte-menu';
	import { Toolbar } from '@svar-ui/svelte-toolbar'; // Imported from its own package!

	let { children } = $props();
</script>

<WillowDark>
  <!-- Native layout wrapper to split the screen into top navbar and bottom content -->
  <div class="app-viewport">

	<!-- Top navigation bar -->
	 <Navbar />

    <!-- Main dynamic viewport area -->
    <main class="app-content">
      {@render children()}
    </main>

  </div>
</WillowDark>

<style>
  /* Base body overrides to make the app fill the complete browser window */
  :global(body) {
    margin: 0;
    padding: 0;
    background-color: #1a1a1e; /* Matches SVAR Dark fallback background */
  }

  .app-viewport {
    display: flex;
    flex-direction: column;
    height: 100vh;
    width: 100vw;
  }

  .app-content {
    flex-grow: 1;
    padding: 24px;
    overflow-y: auto;
  }
</style>