<script>
  import { Search, X } from '@lucide/svelte';
  import { searchTasks, setActiveListId, setSelectedTaskId } from '$lib/stores/todoStore.svelte.js';

  let query = $state('');
  let results = $derived(searchTasks(query));
  let showResults = $state(false);

  function handleInput(e) {
    query = e.target.value;
    showResults = query.length > 0;
  }

  function clearSearch() {
    query = '';
    showResults = false;
  }

  function selectResult(task) {
    setSelectedTaskId(task.id);
    query = '';
    showResults = false;
  }

  function handleBlur() {
    // Delay to allow click on result
    setTimeout(() => { showResults = false; }, 200);
  }
</script>

<div class="relative" id="search-bar">
  <div class="relative">
    <Search size={16} class="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
    <input
      type="text"
      placeholder="Search tasks..."
      value={query}
      oninput={handleInput}
      onfocus={() => { if (query) showResults = true; }}
      onblur={handleBlur}
      class="w-full pl-9 pr-8 py-2 rounded-lg bg-bg-hover/50 text-sm text-text-primary placeholder-text-muted border border-transparent focus:bg-bg-hover transition-all duration-200 outline-none"
      id="search-input"
    />
    {#if query}
      <button
        onclick={clearSearch}
        class="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors cursor-pointer"
        aria-label="Clear search"
      >
        <X size={14} />
      </button>
    {/if}
  </div>

  {#if showResults && results.length > 0}
    <div
      class="absolute top-full left-0 right-0 mt-1 bg-bg-surface border border-border rounded-lg shadow-xl overflow-hidden z-50 max-h-60 overflow-y-auto"
      style="animation: scale-in 0.15s ease-out"
    >
      {#each results as task (task.id)}
        <button
          onclick={() => selectResult(task)}
          class="w-full text-left px-3 py-2.5 hover:bg-bg-hover transition-colors duration-100 border-b border-border/50 last:border-b-0 cursor-pointer"
        >
          <p class="text-sm text-text-primary truncate {task.completed ? 'line-through opacity-50' : ''}">{task.title}</p>
          {#if task.note}
            <p class="text-xs text-text-muted truncate mt-0.5">{task.note}</p>
          {/if}
        </button>
      {/each}
    </div>
  {:else if showResults && query.length > 0}
    <div
      class="absolute top-full left-0 right-0 mt-1 bg-bg-surface border border-border rounded-lg shadow-xl p-4 z-50"
      style="animation: scale-in 0.15s ease-out"
    >
      <p class="text-sm text-text-muted text-center">No tasks found</p>
    </div>
  {/if}
</div>
