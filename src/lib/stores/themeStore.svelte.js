// Theme & accent color preferences, persisted in localStorage

const PREFS_KEY = 'todo-app-prefs';

const accentColors = [
  { name: 'Sky', value: '#38bdf8', hover: '#7dd3fc' },
  { name: 'Violet', value: '#8b5cf6', hover: '#a78bfa' },
  { name: 'Rose', value: '#f43f5e', hover: '#fb7185' },
  { name: 'Emerald', value: '#10b981', hover: '#34d399' },
  { name: 'Amber', value: '#f59e0b', hover: '#fbbf24' },
  { name: 'Orange', value: '#f97316', hover: '#fb923c' },
  { name: 'Indigo', value: '#6366f1', hover: '#818cf8' },
  { name: 'Pink', value: '#ec4899', hover: '#f472b6' },
  { name: 'Teal', value: '#14b8a6', hover: '#2dd4bf' },
  { name: 'Red', value: '#ef4444', hover: '#f87171' },
];

const defaultPrefs = {
  theme: 'dark',
  accentName: 'Sky',
};

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) return { ...defaultPrefs, ...JSON.parse(raw) };
    return { ...defaultPrefs };
  } catch {
    return { ...defaultPrefs };
  }
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {}
}

let _prefs = $state(loadPrefs());

function applyTheme() {
  if (typeof document === 'undefined') return;

  // Set data-theme attribute
  document.documentElement.setAttribute('data-theme', _prefs.theme);

  // Set accent color CSS variables
  const accent = accentColors.find(c => c.name === _prefs.accentName) || accentColors[0];
  document.documentElement.style.setProperty('--color-accent', accent.value);
  document.documentElement.style.setProperty('--color-accent-hover', accent.hover);
  document.documentElement.style.setProperty('--color-accent-soft', accent.value + '1a');
  document.documentElement.style.setProperty('--color-accent-glow', accent.value + '33');

  // Update theme-color meta
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', _prefs.theme === 'dark' ? '#09090b' : '#f4f4f5');
  }

  savePrefs(_prefs);
}

// Version counter for reactivity
let _v = $state({ v: 0 });

export function getTheme() {
  _v.v;
  return _prefs.theme;
}

export function getAccentName() {
  _v.v;
  return _prefs.accentName;
}

export function getAccentColors() {
  return accentColors;
}

export function toggleTheme() {
  _prefs.theme = _prefs.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  _v.v++;
}

export function setTheme(theme) {
  _prefs.theme = theme;
  applyTheme();
  _v.v++;
}

export function setAccentColor(name) {
  _prefs.accentName = name;
  applyTheme();
  _v.v++;
}

export function initTheme() {
  applyTheme();
}
