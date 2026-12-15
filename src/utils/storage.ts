import type { McqProgressMap, QuestionDisplayMode, SolutionLanguage } from '../types/optmath';

const KEYS = {
  theme: 'optmath-theme',
  solLang: 'optmath-sol-lang',
  qDisplay: 'optmath-q-display',
  mcqProgress: 'optmath-mcq-progress',
};

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function loadTheme(): 'light' | 'dark' {
  const saved = safeGet(KEYS.theme);
  if (saved === 'dark' || saved === 'light') return saved;
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  safeSet(KEYS.theme, theme);
}

export function loadSolutionLanguage(): SolutionLanguage {
  const saved = safeGet(KEYS.solLang);
  return saved === 'np' ? 'np' : 'en';
}

export function saveSolutionLanguage(lang: SolutionLanguage): void {
  safeSet(KEYS.solLang, lang);
}

export function loadQuestionDisplayMode(): QuestionDisplayMode {
  const saved = safeGet(KEYS.qDisplay);
  if (saved === 'en' || saved === 'np' || saved === 'both') return saved;
  return 'both';
}

export function saveQuestionDisplayMode(mode: QuestionDisplayMode): void {
  safeSet(KEYS.qDisplay, mode);
}

export function loadMcqProgress(): McqProgressMap {
  const raw = safeGet(KEYS.mcqProgress);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveMcqProgress(progress: McqProgressMap): void {
  safeSet(KEYS.mcqProgress, JSON.stringify(progress));
}
