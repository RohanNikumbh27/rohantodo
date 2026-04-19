<script>
  import { Star, Trash2, Check as CheckIcon } from '@lucide/svelte';
  import { toggleTaskComplete, toggleTaskImportant, setSelectedTaskId, getSelectedTaskId } from '$lib/stores/todoStore.svelte.js';

  let { task, selectMode = false, selected = false, ontoggleselect = () => {} } = $props();

  const selectedTaskId = $derived(getSelectedTaskId());
  const isActive = $derived(selectedTaskId === task.id);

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
    if (diff > 0 && diff <= 7) return date.toLocaleDateString('en-US', { weekday: 'long' });
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function handleClick() {
    if (selectMode) {
      ontoggleselect(task.id);
    } else {
      setSelectedTaskId(task.id);
    }
  }
</script>

<div
  class="group flex items-center gap-2 px-3 py-2.5 rounded-xl transition-all duration-150 cursor-pointer
    {isActive ? 'bg-accent/10 border border-accent/20' : 'hover:bg-bg-hover border border-transparent'}
    {task.completed ? 'opacity-60' : ''}"
  onclick={handleClick}
  role="button"
  tabindex="0"
  onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleClick(); } }}
  style="animation: list-item-enter 0.25s ease-out both"
  id="task-{task.id}"
>
  <!-- Select checkbox (multi-select mode) -->
  {#if selectMode}
    <button
      onclick={(e) => { e.stopPropagation(); ontoggleselect(task.id); }}
      class="shrink-0 w-[18px] h-[18px] rounded-[4px] border-2 flex items-center justify-center transition-all duration-150 cursor-pointer
        {selected ? 'bg-accent border-accent' : 'border-text-muted/40 hover:border-accent/60'}"
      aria-label="Select task"
    >
      {#if selected}
        <CheckIcon size={12} class="text-white" />
      {/if}
    </button>
  {/if}

  <!-- Completion circle -->
  <button
    onclick={(e) => { e.stopPropagation(); toggleTaskComplete(task.id); }}
    class="shrink-0 w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center transition-all duration-200 cursor-pointer
      {task.completed ? 'bg-accent border-accent' : 'border-text-muted/40 hover:border-accent group-hover:border-accent/60'}"
    aria-label="{task.completed ? 'Mark as incomplete' : 'Mark as complete'}"
  >
    {#if task.completed}
      <svg width="10" height="10" viewBox="0 0 12 12" fill="none" class="text-white">
        <path d="M2 6L5 9L10 3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
          style="stroke-dasharray: 24; animation: checkmark-draw 0.3s ease-out forwards;" />
      </svg>
    {/if}
  </button>

  <!-- Content -->
  <div class="flex-1 min-w-0">
    <p class="text-sm font-medium truncate transition-all duration-200
      {task.completed ? 'line-through text-text-muted' : 'text-text-primary'}">
      {task.title}
    </p>
    <div class="flex items-center gap-2 mt-0.5">
      {#if task.listId}
        <span class="text-xs text-text-muted">Tasks</span>
      {/if}
      {#if task.dueDate}
        {@const relDate = getRelativeDate(task.dueDate)}
        <span class="text-xs flex items-center gap-1 {relDate === 'Today' ? 'text-accent' : relDate === 'Yesterday' ? 'text-danger' : 'text-text-muted'}">
          📅 {relDate}
        </span>
      {/if}
      {#if task.note}
        <span class="text-xs text-text-muted">📝</span>
      {/if}
    </div>
  </div>

  <!-- Star toggle -->
  <button
    onclick={(e) => { e.stopPropagation(); toggleTaskImportant(task.id); }}
    class="shrink-0 p-1 transition-all duration-200 cursor-pointer
      {task.important ? 'text-star' : 'text-text-muted/30 opacity-0 group-hover:opacity-100 hover:text-star/70'}"
    aria-label="{task.important ? 'Remove from important' : 'Mark as important'}"
  >
    <Star size={16} fill={task.important ? 'currentColor' : 'none'} />
  </button>
</div>
