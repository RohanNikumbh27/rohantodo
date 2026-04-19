<script>
  import '../app.css';
  import Sidebar from '$lib/components/Sidebar.svelte';
  import TaskDetail from '$lib/components/TaskDetail.svelte';
  import { getSelectedTaskId } from '$lib/stores/todoStore.svelte.js';
  import { initTheme } from '$lib/stores/themeStore.svelte.js';
  import { onMount } from 'svelte';

  let { children } = $props();

  let sidebarOpen = $state(false);
  const selectedTaskId = $derived(getSelectedTaskId());

  onMount(() => {
    initTheme();

    function handleToggle() {
      sidebarOpen = !sidebarOpen;
    }
    document.addEventListener('toggle-sidebar', handleToggle);
    return () => document.removeEventListener('toggle-sidebar', handleToggle);
  });
</script>

<svelte:head>
  <meta name="theme-color" content="#09090b" />
</svelte:head>

<div class="h-dvh w-full flex overflow-hidden bg-bg-primary">
  <!-- Sidebar -->
  <Sidebar isOpen={sidebarOpen} onclose={() => { sidebarOpen = false; }} />

  <!-- Main content -->
  <main class="flex-1 flex min-w-0 h-full">
    {@render children()}
  </main>

  <!-- Task detail panel -->
  {#if selectedTaskId}
    <TaskDetail />
  {/if}
</div>
