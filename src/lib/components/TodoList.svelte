<script>
  import { Menu, MoreHorizontal, ListChecks, Trash2, Palette } from '@lucide/svelte';
  import TodoItem from './TodoItem.svelte';
  import AddTask from './AddTask.svelte';
  import BulkActions from './BulkActions.svelte';
  import ConfirmDialog from './ConfirmDialog.svelte';
  import ThemeSettings from './ThemeSettings.svelte';
  import {
    getActiveListId,
    getListById,
    getTasksForList,
    deleteSelectedTasks,
    completeSelectedTasks,
    deleteAllTasksInList
  } from '$lib/stores/todoStore.svelte.js';

  let { ontoggleSidebar = () => {} } = $props();

  const activeListId = $derived(getActiveListId());
  const activeList = $derived(getListById(activeListId));
  const tasks = $derived(getTasksForList(activeListId));

  const incompleteTasks = $derived(tasks.filter(t => !t.completed));
  const completedTasks = $derived(tasks.filter(t => t.completed));

  let selectMode = $state(false);
  let selectedIds = $state(new Set());
  let showDeleteAllConfirm = $state(false);
  let showMenu = $state(false);
  let showCompletedSection = $state(true);
  let showThemeSettings = $state(false);

  function toggleSelect(id) {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    selectedIds = next;
  }

  function selectAll() {
    selectedIds = new Set(tasks.map(t => t.id));
  }

  function deselectAll() {
    selectedIds = new Set();
  }

  function handleDeleteSelected() {
    deleteSelectedTasks([...selectedIds]);
    selectedIds = new Set();
  }

  function handleCompleteSelected() {
    completeSelectedTasks([...selectedIds]);
    selectedIds = new Set();
  }

  function cancelSelectMode() {
    selectMode = false;
    selectedIds = new Set();
  }

  function handleDeleteAll() {
    deleteAllTasksInList(activeListId);
    showDeleteAllConfirm = false;
    selectMode = false;
    selectedIds = new Set();
  }

  function getTodayFormatted() {
    return new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  // Reset select mode when switching lists
  $effect(() => {
    activeListId;
    selectMode = false;
    selectedIds = new Set();
    showMenu = false;
  });
</script>

<div class="flex-1 flex flex-col min-w-0 h-full" id="main-todo-list">
  <!-- Header -->
  <header class="shrink-0 px-4 sm:px-6 pt-5 pb-3">
    <div class="flex items-center gap-3">
      <!-- Mobile menu toggle -->
      <button
        onclick={ontoggleSidebar}
        class="lg:hidden p-2 -ml-2 text-text-muted hover:text-text-primary hover:bg-bg-hover rounded-lg transition-colors cursor-pointer"
        aria-label="Open sidebar"
      >
        <Menu size={20} />
      </button>

      <div class="flex-1 min-w-0">
        <h1 class="text-2xl sm:text-3xl font-bold text-text-primary truncate">{activeList?.name || 'Tasks'}</h1>
        {#if activeListId === 'my-day'}
          <p class="text-sm text-text-muted mt-0.5">{getTodayFormatted()}</p>
        {/if}
      </div>

      <!-- Actions menu -->
      <div class="relative">
        <button
          onclick={() => { showMenu = !showMenu; }}
          class="p-2 text-text-muted hover:text-text-primary hover:bg-bg-hover rounded-lg transition-colors cursor-pointer"
          aria-label="More options"
        >
          <MoreHorizontal size={20} />
        </button>

        {#if showMenu}
          <div
            class="absolute right-0 top-full mt-1 w-48 bg-bg-surface border border-border rounded-xl shadow-xl overflow-hidden z-30"
            style="animation: scale-in 0.15s ease-out"
          >
          <div class="p-1">
            <button
              onclick={() => { selectMode = !selectMode; if (!selectMode) cancelSelectMode(); showMenu = false; }}
              class="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-text-secondary hover:bg-bg-hover hover:text-text-primary rounded-lg transition-colors cursor-pointer"
            >
              <ListChecks size={16} />
              {selectMode ? 'Cancel Selection' : 'Select Tasks'}
            </button>
            <button
              onclick={() => { showThemeSettings = true; showMenu = false; }}
              class="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-text-secondary hover:bg-bg-hover hover:text-text-primary rounded-lg transition-colors cursor-pointer"
            >
              <Palette size={16} />
              Change Theme...
            </button>
            <div class="h-px bg-border my-1 mx-2"></div>
            <button
              onclick={() => { showDeleteAllConfirm = true; showMenu = false; }}
              class="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-danger hover:bg-danger-soft rounded-lg transition-colors cursor-pointer"
              disabled={tasks.length === 0}
            >
              <Trash2 size={16} />
              Delete All Tasks
            </button>
          </div>
          </div>

          <!-- Close menu on outside click -->
          <div class="fixed inset-0 z-20" onclick={() => { showMenu = false; }} role="presentation"></div>
        {/if}
      </div>
    </div>
  </header>

  <!-- Bulk actions bar -->
  {#if selectMode}
    <div class="px-4 sm:px-6">
      <BulkActions
        selectedCount={selectedIds.size}
        totalCount={tasks.length}
        ondeleteselected={handleDeleteSelected}
        oncompleteselected={handleCompleteSelected}
        onselectall={selectAll}
        ondeselectall={deselectAll}
        oncancel={cancelSelectMode}
      />
    </div>
  {/if}

  <!-- Task list -->
  <div class="flex-1 overflow-y-auto px-2 sm:px-4">
    {#if tasks.length === 0}
      <!-- Empty state -->
      <div class="flex flex-col items-center justify-center h-full text-center px-4 opacity-70">
        <div class="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mb-4">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="text-accent">
            <path d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <h3 class="text-lg font-medium text-text-primary mb-1">No tasks yet</h3>
        <p class="text-sm text-text-muted max-w-xs">Add your first task to get started organizing your day.</p>
      </div>
    {:else}
      <div class="space-y-0.5 py-1">
        {#each incompleteTasks as task (task.id)}
          <TodoItem
            {task}
            {selectMode}
            selected={selectedIds.has(task.id)}
            ontoggleselect={toggleSelect}
          />
        {/each}
      </div>

      <!-- Completed section -->
      {#if completedTasks.length > 0}
        <div class="mt-4">
          <button
            onclick={() => { showCompletedSection = !showCompletedSection; }}
            class="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-text-muted uppercase tracking-wider hover:text-text-secondary transition-colors cursor-pointer"
          >
            <span class="text-text-muted/60">{showCompletedSection ? '▾' : '▸'}</span>
            Completed ({completedTasks.length})
          </button>

          {#if showCompletedSection}
            <div class="space-y-0.5">
              {#each completedTasks as task (task.id)}
                <TodoItem
                  {task}
                  {selectMode}
                  selected={selectedIds.has(task.id)}
                  ontoggleselect={toggleSelect}
                />
              {/each}
            </div>
          {/if}
        </div>
      {/if}
    {/if}
  </div>

  <!-- Add task bar -->
  <AddTask />
</div>

<ConfirmDialog
  open={showDeleteAllConfirm}
  title="Delete All Tasks"
  message={'This will permanently delete all tasks in "' + (activeList?.name || '') + '". This action cannot be undone.'}
  onconfirm={handleDeleteAll}
  oncancel={() => { showDeleteAllConfirm = false; }}
/>

<ThemeSettings open={showThemeSettings} onclose={() => { showThemeSettings = false; }} />

