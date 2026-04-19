<script>
  let { open = false, title = 'Are you sure?', message = '', confirmText = 'Delete', cancelText = 'Cancel', variant = 'danger', onconfirm = () => {}, oncancel = () => {} } = $props();

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) {
      oncancel();
    }
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') {
      oncancel();
    }
  }
</script>

{#if open}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <!-- svelte-ignore a11y_interactive_supports_focus -->
  <div
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    onkeydown={handleKeydown}
    onclick={handleBackdropClick}
    role="dialog"
    aria-modal="true"
    aria-labelledby="confirm-dialog-title"
    tabindex="-1"
  >
    <!-- Backdrop -->
    <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" style="animation: fade-in 0.15s ease-out"></div>

    <!-- Dialog -->
    <div
      class="relative w-full max-w-sm rounded-xl bg-bg-surface border border-border p-6 shadow-2xl"
      style="animation: scale-in 0.2s ease-out"
    >
      <h3 id="confirm-dialog-title" class="text-lg font-semibold text-text-primary mb-2">{title}</h3>
      <p class="text-sm text-text-secondary mb-6">{message}</p>

      <div class="flex gap-3 justify-end">
        <button
          onclick={oncancel}
          class="px-4 py-2 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors duration-150 cursor-pointer"
        >
          {cancelText}
        </button>
        <button
          onclick={onconfirm}
          class="px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer
            {variant === 'danger' ? 'bg-danger text-white hover:bg-danger-hover' : 'bg-accent text-white hover:bg-accent-hover'}"
        >
          {confirmText}
        </button>
      </div>
    </div>
  </div>
{/if}
