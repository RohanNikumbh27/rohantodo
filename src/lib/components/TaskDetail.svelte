<script>
  import { X, Sun, Star, Calendar, Trash2, SunMedium } from '@lucide/svelte';
  import ConfirmDialog from './ConfirmDialog.svelte';
  import {
    getTaskById,
    getSelectedTaskId,
    setSelectedTaskId,
    updateTaskTitle,
    updateTaskNote,
    updateTaskDueDate,
    toggleTaskImportant,
    toggleTaskMyDay,
    toggleTaskComplete,
    deleteTask
  } from '$lib/stores/todoStore.svelte.js';

  const selectedTaskId = $derived(getSelectedTaskId());
  const task = $derived(selectedTaskId ? getTaskById(selectedTaskId) : null);

  let showDeleteConfirm = $state(false);
  let editingTitle = $state(false);
  let titleInput = $state('');

  // Sync title input when task changes
  $effect(() => {
    if (task) {
      titleInput = task.title;
      editingTitle = false;
    }
  });

  function close() {
    setSelectedTaskId(null);
  }

  function handleTitleSave() {
    if (titleInput.trim() && task) {
      updateTaskTitle(task.id, titleInput.trim());
    }
    editingTitle = false;
  }

  function handleDelete() {
    if (task) {
      deleteTask(task.id);
      showDeleteConfirm = false;
    }
  }

  function getRelativeDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(date);
    taskDate.setHours(0, 0, 0, 0);
    const diff = (taskDate - today) / (1000 * 60 * 60 * 24);

    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    if (diff === -1) return 'Yesterday';
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function getTodayStr() {
    return new Date().toISOString().split('T')[0];
  }
</script>

{#if task}
  <!-- Mobile backdrop -->
  <div
    class="fixed inset-0 bg-black/40 z-40 lg:hidden"
    style="animation: fade-in 0.15s ease-out"
    onclick={close}
    role="presentation"
  ></div>

  <aside
    class="fixed right-0 top-0 bottom-0 w-full sm:w-96 bg-bg-secondary border-l border-border z-50 flex flex-col
      lg:relative lg:w-80 lg:shrink-0 xl:w-96"
    style="animation: slide-in-right 0.2s ease-out"
    id="task-detail-panel"
  >
    <!-- Header -->
    <div class="flex items-center justify-between p-4 border-b border-border">
      <h2 class="text-sm font-semibold text-text-secondary">Task Details</h2>
      <button
        onclick={close}
        class="p-1 text-text-muted hover:text-text-primary transition-colors cursor-pointer rounded-lg hover:bg-bg-hover"
        aria-label="Close details"
      >
        <X size={18} />
      </button>
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-y-auto p-4 space-y-4">
      <!-- Completion + Title -->
      <div class="flex items-start gap-3">
        <button
          onclick={() => toggleTaskComplete(task.id)}
          class="shrink-0 mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 cursor-pointer
            {task.completed ? 'bg-accent border-accent' : 'border-text-muted/40 hover:border-accent'}"
          aria-label="{task.completed ? 'Mark as incomplete' : 'Mark as complete'}"
        >
          {#if task.completed}
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" class="text-white">
              <path d="M2 6L5 9L10 3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          {/if}
        </button>

        <div class="flex-1 min-w-0">
          {#if editingTitle}
            <input
              type="text"
              bind:value={titleInput}
              onblur={handleTitleSave}
              onkeydown={(e) => { if (e.key === 'Enter') handleTitleSave(); if (e.key === 'Escape') { editingTitle = false; titleInput = task.title; } }}
              class="w-full bg-bg-hover text-text-primary font-medium rounded-lg px-2 py-1 outline-none border border-border"
              autofocus={true}
            />
          {:else}
            <button
              onclick={() => { editingTitle = true; }}
              class="text-left w-full text-text-primary font-medium cursor-pointer hover:text-accent transition-colors
                {task.completed ? 'line-through opacity-60' : ''}"
            >
              {task.title}
            </button>
          {/if}
        </div>
      </div>

      <!-- Quick actions -->
      <div class="space-y-1">
        <!-- Add to My Day -->
        <button
          onclick={() => toggleTaskMyDay(task.id)}
          class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors duration-150 cursor-pointer
            {task.myDay === getTodayStr() ? 'bg-star-soft text-star' : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'}"
        >
          <SunMedium size={16} />
          <span>{task.myDay === getTodayStr() ? 'Added to My Day' : 'Add to My Day'}</span>
        </button>

        <!-- Mark Important -->
        <button
          onclick={() => toggleTaskImportant(task.id)}
          class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors duration-150 cursor-pointer
            {task.important ? 'bg-danger-soft text-danger' : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'}"
        >
          <Star size={16} fill={task.important ? 'currentColor' : 'none'} />
          <span>{task.important ? 'Marked as Important' : 'Mark as Important'}</span>
        </button>

        <!-- Due Date -->
        <div class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-text-secondary hover:bg-bg-hover transition-colors">
          <Calendar size={16} />
          <div class="flex-1 flex items-center gap-2">
            <span>{task.dueDate ? getRelativeDate(task.dueDate) : 'Add due date'}</span>
          </div>
          <input
            type="date"
            value={task.dueDate || ''}
            onchange={(e) => updateTaskDueDate(task.id, e.target.value || null)}
            class="bg-transparent text-xs text-text-muted outline-none cursor-pointer w-6 opacity-50 hover:opacity-100"
          />
        </div>
      </div>

      <!-- Notes -->
      <div>
        <label for="task-note" class="text-xs font-medium text-text-muted uppercase tracking-wider mb-2 block">Notes</label>
        <textarea
          id="task-note"
          value={task.note || ''}
          onchange={(e) => updateTaskNote(task.id, e.target.value)}
          placeholder="Add a note..."
          rows="4"
          class="w-full bg-bg-hover/50 text-sm text-text-primary rounded-lg px-3 py-2.5 outline-none border border-transparent placeholder-text-muted resize-none transition-colors"
        ></textarea>
      </div>

      <!-- Created date -->
      <div class="text-xs text-text-muted pt-2">
        Created {new Date(task.createdAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
      </div>
    </div>

    <!-- Footer with delete -->
    <div class="p-4 border-t border-border">
      <button
        onclick={() => { showDeleteConfirm = true; }}
        class="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-danger hover:bg-danger-soft transition-colors duration-150 cursor-pointer"
        id="delete-task-btn"
      >
        <Trash2 size={16} />
        Delete Task
      </button>
    </div>
  </aside>

  <ConfirmDialog
    open={showDeleteConfirm}
    title="Delete Task"
    message={'Are you sure you want to delete "' + task.title + '"? This action cannot be undone.'}
    onconfirm={handleDelete}
    oncancel={() => { showDeleteConfirm = false; }}
  />
{/if}
