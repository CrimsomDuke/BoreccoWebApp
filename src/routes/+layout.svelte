<script lang="ts">
	import favicon from '$lib/assets/favicon.svg';
  	import Navbar from '$lib/components/shared/Navbar.svelte';
	import { page } from '$app/state'
	import { WillowDark, Button } from '@svar-ui/svelte-core';
	import { Provider } from 'svedux';
	import { store } from '../lib/stores';

    // global styles
    import '$lib/styles/global.css';
	 import 'bootstrap/dist/css/bootstrap.min.css';

	let { children } = $props();
</script>

<Provider store={store}>

	<WillowDark>
		<div class="app-viewport">

			{#if !page.url.toString().includes('auth')}
				<Navbar />
			{/if}

			<main class="app-content">
			{@render children()}
			</main>

		</div>
	</WillowDark>
</Provider>

<style>
  /* keep any small layout overrides here if needed */
</style>