<script>
  import { Trash2, CheckCheck, CheckSquare, XSquare } from '@lucide/svelte';

  let { selectedCount = 0, totalCount = 0, ondeleteselected = () => {}, oncompleteselected = () => {}, onselectall = () => {}, ondeselectall = () => {}, oncancel = () => {} } = $props();
</script>

{#if selectedCount > 0}
  <div
    class="flex items-center gap-2 px-3 py-2 bg-accent/10 border border-accent/20 rounded-xl mb-2"
    style="animation: fade-in 0.15s ease-out"
    id="bulk-actions-bar"
  >
    <span class="text-xs font-medium text-accent">
      {selectedCount} selected
    </span>

    <div class="flex-1"></div>

    <div class="flex items-center gap-1">
      <button
        onclick={onselectall}
        class="flex items-center gap-1 px-2 py-1 text-xs text-text-secondary hover:text-text-primary hover:bg-bg-hover rounded-md transition-colors cursor-pointer"
        title="Select All"
      >
        <CheckSquare size={13} />
        <span class="hidden sm:inline">All</span>
      </button>

      <button
        onclick={ondeselectall}
        class="flex items-center gap-1 px-2 py-1 text-xs text-text-secondary hover:text-text-primary hover:bg-bg-hover rounded-md transition-colors cursor-pointer"
        title="Deselect All"
      >
        <XSquare size={13} />
        <span class="hidden sm:inline">None</span>
      </button>

      <div class="w-px h-4 bg-border mx-1"></div>

      <button
        onclick={oncompleteselected}
        class="flex items-center gap-1 px-2 py-1 text-xs text-success hover:bg-success-soft rounded-md transition-colors cursor-pointer"
        title="Complete selected"
      >
        <CheckCheck size={13} />
        <span class="hidden sm:inline">Done</span>
      </button>

      <button
        onclick={ondeleteselected}
        class="flex items-center gap-1 px-2 py-1 text-xs text-danger hover:bg-danger-soft rounded-md transition-colors cursor-pointer"
        title="Delete selected"
      >
        <Trash2 size={13} />
        <span class="hidden sm:inline">Delete</span>
      </button>
    </div>

    <button
      onclick={oncancel}
      class="text-text-muted hover:text-text-primary p-1 transition-colors cursor-pointer"
      aria-label="Cancel selection"
    >
      ✕
    </button>
  </div>
{/if}
