import { loadData, saveData, generateId } from '$lib/utils/localStorage.js';

// Use a simple mutable object as storage.
// Components re-derive on every call since they use $derived().
let data = loadData();

function persist() {
  saveData({
    customLists: data.customLists,
    tasks: data.tasks,
    activeListId: data.activeListId,
    selectedTaskId: data.selectedTaskId
  });
}

// Internal version counter to make $derived() reactively trigger
let _version = $state({ v: 0 });

function notify() {
  persist();
  _version.v++;
}

// ─── Getters (all read _version.v to be reactive) ───

export function getActiveListId() {
  _version.v;
  return data.activeListId;
}

export function setActiveListId(id) {
  data.activeListId = id;
  data.selectedTaskId = null;
  notify();
}

export function getSelectedTaskId() {
  _version.v;
  return data.selectedTaskId;
}

export function setSelectedTaskId(id) {
  data.selectedTaskId = id;
  notify();
}

export function getSmartLists() {
  _version.v;
  return data.lists;
}

export function getCustomLists() {
  _version.v;
  return [...data.customLists];
}

export function getAllLists() {
  _version.v;
  return [...data.lists, ...data.customLists];
}

export function getListById(id) {
  _version.v;
  return [...data.lists, ...data.customLists].find(l => l.id === id);
}

export function getTasks() {
  _version.v;
  return [...data.tasks];
}

export function getTasksForList(listId) {
  _version.v;
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  switch (listId) {
    case 'my-day':
      return data.tasks.filter(t => t.myDay === todayStr);
    case 'important':
      return data.tasks.filter(t => t.important);
    case 'planned':
      return data.tasks.filter(t => t.dueDate);
    case 'tasks':
      return [...data.tasks];
    default:
      return data.tasks.filter(t => t.listId === listId);
  }
}

export function getTaskById(id) {
  _version.v;
  return data.tasks.find(t => t.id === id);
}

export function getTaskCountForList(listId) {
  _version.v;
  return getTasksForList(listId).filter(t => !t.completed).length;
}

export function searchTasks(query) {
  _version.v;
  if (!query) return [];
  const lower = query.toLowerCase();
  return data.tasks.filter(t =>
    t.title.toLowerCase().includes(lower) ||
    (t.note && t.note.toLowerCase().includes(lower))
  );
}

// ─── Task Mutations ─────────────────────────────────

export function addTask(title, listId) {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const effectiveListId = listId || data.activeListId;

  const task = {
    id: generateId(),
    title,
    completed: false,
    important: effectiveListId === 'important',
    listId: ['my-day', 'important', 'planned', 'tasks'].includes(effectiveListId) ? null : effectiveListId,
    myDay: effectiveListId === 'my-day' ? todayStr : null,
    dueDate: null,
    note: '',
    createdAt: now.toISOString()
  };

  data.tasks = [task, ...data.tasks];
  notify();
  return task;
}

export function deleteTask(id) {
  data.tasks = data.tasks.filter(t => t.id !== id);
  if (data.selectedTaskId === id) {
    data.selectedTaskId = null;
  }
  notify();
}

export function toggleTaskComplete(id) {
  data.tasks = data.tasks.map(t =>
    t.id === id ? { ...t, completed: !t.completed } : t
  );
  notify();
}

export function toggleTaskImportant(id) {
  data.tasks = data.tasks.map(t =>
    t.id === id ? { ...t, important: !t.important } : t
  );
  notify();
}

export function toggleTaskMyDay(id) {
  const todayStr = new Date().toISOString().split('T')[0];
  data.tasks = data.tasks.map(t =>
    t.id === id ? { ...t, myDay: t.myDay === todayStr ? null : todayStr } : t
  );
  notify();
}

export function updateTaskTitle(id, title) {
  data.tasks = data.tasks.map(t =>
    t.id === id ? { ...t, title } : t
  );
  notify();
}

export function updateTaskNote(id, note) {
  data.tasks = data.tasks.map(t =>
    t.id === id ? { ...t, note } : t
  );
  notify();
}

export function updateTaskDueDate(id, dueDate) {
  data.tasks = data.tasks.map(t =>
    t.id === id ? { ...t, dueDate } : t
  );
  notify();
}

// ─── Bulk Operations ────────────────────────────────

export function deleteSelectedTasks(ids) {
  const idSet = new Set(ids);
  data.tasks = data.tasks.filter(t => !idSet.has(t.id));
  if (idSet.has(data.selectedTaskId)) {
    data.selectedTaskId = null;
  }
  notify();
}

export function completeSelectedTasks(ids) {
  const idSet = new Set(ids);
  data.tasks = data.tasks.map(t =>
    idSet.has(t.id) ? { ...t, completed: true } : t
  );
  notify();
}

export function deleteAllTasksInList(listId) {
  const tasksInList = getTasksForList(listId);
  const idSet = new Set(tasksInList.map(t => t.id));
  data.tasks = data.tasks.filter(t => !idSet.has(t.id));
  if (idSet.has(data.selectedTaskId)) {
    data.selectedTaskId = null;
  }
  notify();
}

// ─── List Mutations ─────────────────────────────────

export function addCustomList(name) {
  const list = {
    id: generateId(),
    name,
    icon: 'list',
    isSmartList: false,
    color: '#38bdf8'
  };
  data.customLists = [...data.customLists, list];
  notify();
  return list;
}

export function renameCustomList(id, name) {
  data.customLists = data.customLists.map(l =>
    l.id === id ? { ...l, name } : l
  );
  notify();
}

export function deleteCustomList(id) {
  data.customLists = data.customLists.filter(l => l.id !== id);
  data.tasks = data.tasks.filter(t => t.listId !== id);
  if (data.activeListId === id) {
    data.activeListId = 'my-day';
  }
  notify();
}
