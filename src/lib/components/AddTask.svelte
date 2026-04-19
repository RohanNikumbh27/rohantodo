<script>
  import { Plus, Calendar } from '@lucide/svelte';
  import { addTask, getActiveListId, updateTaskDueDate } from '$lib/stores/todoStore.svelte.js';

  let title = $state('');
  let dueDate = $state('');
  let expanded = $state(false);
  let inputEl;

  const activeListId = $derived(getActiveListId());

  function handleSubmit() {
    if (title.trim()) {
      const task = addTask(title.trim(), activeListId);
      if (dueDate) {
        updateTaskDueDate(task.id, dueDate);
      }
      title = '';
      dueDate = '';
      expanded = false;
    }
  }

  function handleKeydown(e) {
    if (e.key === 'Enter') handleSubmit();
    if (e.key === 'Escape') {
      title = '';
      expanded = false;
    }
  }
</script>

<div class="px-2 pb-3 pt-1" id="add-task-section">
  <div class="rounded-xl bg-bg-surface/80 border border-border hover:border-border-hover transition-all duration-200 overflow-hidden">
    <!-- Main input row -->
    <div class="flex items-center gap-2 px-3 py-3">
      <button
        onclick={() => { if (title.trim()) handleSubmit(); else { expanded = !expanded; inputEl?.focus(); } }}
        class="shrink-0 w-7 h-7 rounded-full bg-accent/15 flex items-center justify-center text-accent hover:bg-accent/25 transition-colors duration-150 cursor-pointer"
        aria-label="Add task"
      >
        <Plus size={16} />
      </button>
      <input
        type="text"
        bind:value={title}
        bind:this={inputEl}
        onkeydown={handleKeydown}
        onfocus={() => { expanded = true; }}
        placeholder="Add a task..."
        class="flex-1 bg-transparent text-sm text-text-primary placeholder-text-muted outline-none"
        id="add-task-input"
      />
    </div>

    <!-- Expanded options -->
    {#if expanded && title.trim()}
      <div class="px-3 pb-3 flex items-center gap-3 border-t border-border/50 pt-2" style="animation: fade-in 0.15s ease-out">
        <div class="flex items-center gap-1.5 text-text-muted">
          <Calendar size={14} />
          <input
            type="date"
            bind:value={dueDate}
            class="bg-transparent text-xs text-text-secondary outline-none cursor-pointer"
          />
        </div>
        <div class="flex-1"></div>
        <button
          onclick={handleSubmit}
          class="px-3 py-1 bg-accent text-white text-xs font-medium rounded-lg hover:bg-accent-hover transition-colors duration-150 cursor-pointer"
        >
          Add
        </button>
      </div>
    {/if}
  </div>
</div>
