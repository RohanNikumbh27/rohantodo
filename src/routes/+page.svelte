<script>
  import TodoList from '$lib/components/TodoList.svelte';

  // Access parent's sidebarOpen through a custom approach
  // We'll use a simple event dispatch pattern
</script>

<TodoList ontoggleSidebar={() => {
  // We need to toggle sidebar from the page level
  // Use a workaround: dispatch a custom event
  const event = new CustomEvent('toggle-sidebar', { bubbles: true });
  document.dispatchEvent(event);
}} />
