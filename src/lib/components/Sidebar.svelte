<script>
  import { Sun, Star, CalendarDays, Home, List, Plus, ChevronDown, ChevronRight, X, Trash2, Pencil, Check, Settings, Palette } from '@lucide/svelte';
  import SearchBar from './SearchBar.svelte';
  import ConfirmDialog from './ConfirmDialog.svelte';
  import ThemeSettings from './ThemeSettings.svelte';
  import {
    getSmartLists,
    getCustomLists,
    getActiveListId,
    setActiveListId,
    getTaskCountForList,
    addCustomList,
    renameCustomList,
    deleteCustomList
  } from '$lib/stores/todoStore.svelte.js';

  let { isOpen = false, onclose = () => {} } = $props();

  let customListsExpanded = $state(true);
  let newListName = $state('');
  let showNewListInput = $state(false);
  let editingListId = $state(null);
  let editingListName = $state('');
  let confirmDeleteList = $state(null);
  let showThemeSettings = $state(false);
  let showProfileMenu = $state(false);

  const smartLists = $derived(getSmartLists());
  const customLists = $derived(getCustomLists());
  const activeListId = $derived(getActiveListId());

  const iconMap = {
    'sun': Sun,
    'star': Star,
    'calendar-days': CalendarDays,
    'home': Home,
    'list': List
  };

  function selectList(id) {
    setActiveListId(id);
    onclose();
  }

  function handleNewList() {
    if (newListName.trim()) {
      const list = addCustomList(newListName.trim());
      newListName = '';
      showNewListInput = false;
      setActiveListId(list.id);
    }
  }

  function startRename(list) {
    editingListId = list.id;
    editingListName = list.name;
  }

  function saveRename() {
    if (editingListName.trim() && editingListId) {
      renameCustomList(editingListId, editingListName.trim());
    }
    editingListId = null;
    editingListName = '';
  }

  function confirmDelete(list) {
    confirmDeleteList = list;
  }

  function handleDeleteList() {
    if (confirmDeleteList) {
      deleteCustomList(confirmDeleteList.id);
      confirmDeleteList = null;
    }
  }

  function handleNewListKeydown(e) {
    if (e.key === 'Enter') handleNewList();
    if (e.key === 'Escape') { showNewListInput = false; newListName = ''; }
  }

  function handleRenameKeydown(e) {
    if (e.key === 'Enter') saveRename();
    if (e.key === 'Escape') { editingListId = null; editingListName = ''; }
  }
</script>

<!-- Mobile backdrop -->
{#if isOpen}
  <div
    class="fixed inset-0 bg-black/50 z-30 lg:hidden"
    style="animation: fade-in 0.15s ease-out"
    onclick={onclose}
    role="presentation"
  ></div>
{/if}

<aside
  class="fixed lg:relative z-40 h-full flex flex-col bg-bg-secondary border-r border-border
    w-72 shrink-0 transition-transform duration-300 ease-out will-change-transform
    {isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}"
  id="sidebar"
>
  <!-- Header -->
  <div class="p-4 pb-2">
    <div class="flex items-center justify-between mb-4">
      <!-- Clickable profile area -->
      <div class="relative flex-1 min-w-0">
        <button
          onclick={() => { showProfileMenu = !showProfileMenu; }}
          class="flex items-center gap-3 w-full text-left cursor-pointer rounded-lg p-1 -m-1 hover:bg-bg-hover transition-colors"
          id="profile-btn"
        >
          <div class="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
            <span class="text-accent font-semibold text-sm">R</span>
          </div>
          <div class="min-w-0">
            <p class="text-sm font-medium text-text-primary truncate">Rohan Nikumbh</p>
            <p class="text-xs text-text-muted truncate">My Tasks</p>
          </div>
        </button>

        <!-- Profile dropdown menu -->
        {#if showProfileMenu}
          <div class="fixed inset-0 z-40" onclick={() => { showProfileMenu = false; }} role="presentation"></div>
          <div
            class="absolute left-0 top-full mt-1 w-56 bg-bg-surface border border-border rounded-xl shadow-xl overflow-hidden z-50"
            style="animation: scale-in 0.15s ease-out"
          >
            <div class="p-1">
              <button
                onclick={() => { showThemeSettings = true; showProfileMenu = false; }}
                class="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-text-secondary hover:bg-bg-hover hover:text-text-primary rounded-lg transition-colors cursor-pointer"
              >
                <Palette size={16} />
                Appearance
              </button>
              <button
                onclick={() => { showProfileMenu = false; }}
                class="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-text-secondary hover:bg-bg-hover hover:text-text-primary rounded-lg transition-colors cursor-pointer"
              >
                <Settings size={16} />
                Settings
              </button>
            </div>
          </div>
        {/if}
      </div>

      <button
        class="lg:hidden text-text-muted hover:text-text-primary transition-colors p-1.5 cursor-pointer shrink-0"
        onclick={onclose}
        aria-label="Close sidebar"
      >
        <X size={20} />
      </button>
    </div>

    <!-- Search -->
    <SearchBar />
  </div>

  <!-- Smart Lists -->
  <nav class="flex-1 overflow-y-auto px-2 py-2" id="sidebar-nav">
    <div class="space-y-0.5">
      {#each smartLists as list (list.id)}
        {@const Icon = iconMap[list.icon] || Home}
        {@const count = getTaskCountForList(list.id)}
        <button
          onclick={() => selectList(list.id)}
          class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer group
            {activeListId === list.id ? 'bg-accent/15 text-accent' : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'}"
          id="nav-{list.id}"
        >
          <Icon size={18} style={activeListId === list.id ? '' : `color: ${list.color}`} class={activeListId === list.id ? 'text-accent' : ''} />
          <span class="flex-1 text-left">{list.name}</span>
          {#if count > 0}
            <span class="text-xs tabular-nums px-1.5 py-0.5 rounded-full {activeListId === list.id ? 'bg-accent/20 text-accent' : 'bg-bg-hover text-text-muted'}">{count}</span>
          {/if}
        </button>
      {/each}
    </div>

    <!-- Separator -->
    <div class="h-px bg-border my-3 mx-3"></div>

    <!-- Custom Lists -->
    <div>
      <button
        onclick={() => { customListsExpanded = !customListsExpanded; }}
        class="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-text-muted uppercase tracking-wider hover:text-text-secondary transition-colors cursor-pointer"
      >
        {#if customListsExpanded}
          <ChevronDown size={14} />
        {:else}
          <ChevronRight size={14} />
        {/if}
        Lists
        <span class="ml-auto text-text-muted/50">{customLists.length}</span>
      </button>

      {#if customListsExpanded}
        <div class="space-y-0.5 mt-1">
          {#each customLists as list (list.id)}
            {@const count = getTaskCountForList(list.id)}
            <div class="group flex items-center">
              {#if editingListId === list.id}
                <div class="flex-1 flex items-center gap-1 px-2">
                  <input
                    type="text"
                    bind:value={editingListName}
                    onkeydown={handleRenameKeydown}
                    class="flex-1 bg-bg-hover text-sm text-text-primary rounded-md px-2 py-1.5 outline-none border border-border"
                    autofocus={true}
                  />
                  <button onclick={saveRename} class="text-success hover:text-success p-1 cursor-pointer" aria-label="Save">
                    <Check size={14} />
                  </button>
                  <button onclick={() => { editingListId = null; }} class="text-text-muted hover:text-text-primary p-1 cursor-pointer" aria-label="Cancel">
                    <X size={14} />
                  </button>
                </div>
              {:else}
                <button
                  onclick={() => selectList(list.id)}
                  class="flex-1 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer
                    {activeListId === list.id ? 'bg-accent/15 text-accent' : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'}"
                >
                  <List size={18} class={activeListId === list.id ? 'text-accent' : 'text-accent/50'} />
                  <span class="flex-1 text-left truncate">{list.name}</span>
                  {#if count > 0}
                    <span class="text-xs tabular-nums px-1.5 py-0.5 rounded-full {activeListId === list.id ? 'bg-accent/20 text-accent' : 'bg-bg-hover text-text-muted'}">{count}</span>
                  {/if}
                </button>

                <!-- Actions (visible on hover/focus) -->
                <div class="flex items-center gap-0.5 pr-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                  <button
                    onclick={() => startRename(list)}
                    class="p-1 text-text-muted hover:text-text-primary transition-colors cursor-pointer"
                    aria-label="Rename list"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onclick={() => confirmDelete(list)}
                    class="p-1 text-text-muted hover:text-danger transition-colors cursor-pointer"
                    aria-label="Delete list"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              {/if}
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </nav>

  <!-- New List Button -->
  <div class="p-3 border-t border-border">
    {#if showNewListInput}
      <div class="flex items-center gap-2">
        <input
          type="text"
          bind:value={newListName}
          onkeydown={handleNewListKeydown}
          placeholder="List name..."
          class="flex-1 bg-bg-hover text-sm text-text-primary rounded-lg px-3 py-2 outline-none border border-border placeholder-text-muted"
          autofocus={true}
        />
        <button
          onclick={handleNewList}
          class="p-2 bg-accent text-white rounded-lg hover:bg-accent-hover transition-colors cursor-pointer"
          aria-label="Create list"
        >
          <Plus size={16} />
        </button>
      </div>
    {:else}
      <button
        onclick={() => { showNewListInput = true; }}
        class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-text-muted hover:text-accent hover:bg-accent/5 transition-all duration-150 cursor-pointer"
        id="new-list-btn"
      >
        <Plus size={18} />
        <span>New List</span>
      </button>
    {/if}
  </div>
</aside>

<ConfirmDialog
  open={confirmDeleteList !== null}
  title="Delete List"
  message="This will delete the list and all its tasks. This action cannot be undone."
  onconfirm={handleDeleteList}
  oncancel={() => { confirmDeleteList = null; }}
/>

<ThemeSettings open={showThemeSettings} onclose={() => { showThemeSettings = false; }} />
