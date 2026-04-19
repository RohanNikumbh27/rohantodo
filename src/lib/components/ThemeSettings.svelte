<script>
  import { Sun, Moon, Settings, X } from '@lucide/svelte';
  import {
    getTheme,
    getAccentName,
    getAccentColors,
    toggleTheme,
    setAccentColor
  } from '$lib/stores/themeStore.svelte.js';

  let { open = false, onclose = () => {} } = $props();

  const theme = $derived(getTheme());
  const accentName = $derived(getAccentName());
  const accents = getAccentColors();
</script>

{#if open}
  <!-- Backdrop -->
  <div
    class="fixed inset-0 z-50 bg-black/40"
    style="animation: fade-in 0.15s ease-out"
    onclick={onclose}
    role="presentation"
  ></div>

  <!-- Panel -->
  <div
    class="fixed bottom-0 left-0 right-0 z-50 sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2
      w-full sm:w-[400px] sm:max-w-[90vw] bg-bg-secondary border border-border sm:rounded-2xl rounded-t-2xl
      shadow-2xl overflow-hidden"
    style="animation: slide-up 0.2s ease-out"
    role="dialog"
    aria-label="Settings"
  >
    <!-- Header -->
    <div class="flex items-center justify-between px-5 pt-5 pb-4 border-b border-border">
      <div class="flex items-center gap-2.5">
        <Settings size={18} class="text-accent" />
        <h2 class="text-base font-semibold text-text-primary">Settings</h2>
      </div>
      <button
        onclick={onclose}
        class="p-1.5 text-text-muted hover:text-text-primary hover:bg-bg-hover rounded-lg transition-colors cursor-pointer"
        aria-label="Close"
      >
        <X size={16} />
      </button>
    </div>

    <!-- Scrollable content -->
    <div class="max-h-[70vh] overflow-y-auto">
      <!-- Appearance section -->
      <div class="px-5 pt-4 pb-1">
        <p class="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Appearance</p>
      </div>

      <!-- Theme toggle -->
      <div class="px-5 pb-4">
        <p class="text-xs font-medium text-text-secondary mb-2">Theme</p>
        <div class="flex gap-2">
          <button
            onclick={() => { if (theme !== 'dark') toggleTheme(); }}
            class="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer
              {theme === 'dark'
                ? 'bg-accent/15 text-accent ring-1 ring-accent/30'
                : 'bg-bg-hover text-text-secondary hover:text-text-primary'}"
          >
            <Moon size={16} />
            Dark
          </button>
          <button
            onclick={() => { if (theme !== 'light') toggleTheme(); }}
            class="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer
              {theme === 'light'
                ? 'bg-accent/15 text-accent ring-1 ring-accent/30'
                : 'bg-bg-hover text-text-secondary hover:text-text-primary'}"
          >
            <Sun size={16} />
            Light
          </button>
        </div>
      </div>

      <!-- Accent color picker -->
      <div class="px-5 pb-6">
        <p class="text-xs font-medium text-text-secondary mb-3">Accent Color</p>
        <div class="grid grid-cols-5 gap-2.5">
          {#each accents as color (color.name)}
            <button
              onclick={() => setAccentColor(color.name)}
              class="group relative flex flex-col items-center gap-1.5 cursor-pointer"
              aria-label="Set accent to {color.name}"
            >
              <div
                class="w-9 h-9 rounded-full transition-all duration-200 group-hover:scale-110
                  {accentName === color.name ? 'ring-2 ring-offset-2 ring-offset-bg-secondary' : ''}"
                style="background-color: {color.value}; {accentName === color.name ? `ring-color: ${color.value}` : ''}"
              >
                {#if accentName === color.name}
                  <svg class="w-full h-full p-2" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6L5 9L10 3" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                {/if}
              </div>
              <span class="text-[10px] font-medium {accentName === color.name ? 'text-text-primary' : 'text-text-muted'}">{color.name}</span>
            </button>
          {/each}
        </div>
      </div>
    </div>
  </div>
{/if}
