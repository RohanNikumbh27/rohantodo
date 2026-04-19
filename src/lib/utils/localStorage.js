const STORAGE_KEY = 'todo-app-data';

const defaultData = {
  lists: [
    { id: 'my-day', name: 'My Day', icon: 'sun', isSmartList: true, color: '#facc15' },
    { id: 'important', name: 'Important', icon: 'star', isSmartList: true, color: '#ef4444' },
    { id: 'planned', name: 'Planned', icon: 'calendar-days', isSmartList: true, color: '#22c55e' },
    { id: 'tasks', name: 'Tasks', icon: 'home', isSmartList: true, color: '#38bdf8' },
  ],
  customLists: [],
  tasks: [],
  activeListId: 'my-day',
  selectedTaskId: null
};

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Merge with defaults to handle missing fields on upgrade
      return {
        ...defaultData,
        ...parsed,
        lists: defaultData.lists, // always use built-in smart lists
        customLists: parsed.customLists || [],
        tasks: parsed.tasks || [],
      };
    }
    return { ...defaultData };
  } catch {
    return { ...defaultData };
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage full, silently fail
  }
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
