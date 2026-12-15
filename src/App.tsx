import { ArrowUp, Moon, Sun } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { SetsDirectory } from './components/SetsDirectory';
import { SetWorkspace } from './components/SetWorkspace';
import type {
  DifficultyTier,
  McqProgressMap,
  ModelSetData,
  QuestionDisplayMode,
  SetSummary,
  SolutionLanguage,
} from './types/optmath';
import {
  loadMcqProgress,
  loadQuestionDisplayMode,
  loadSolutionLanguage,
  loadTheme,
  saveMcqProgress,
  saveQuestionDisplayMode,
  saveSolutionLanguage,
  saveTheme,
} from './utils/storage';

function parseHashSetId(): string | null {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (/^set\d{2}$/.test(hash)) return hash;
  return null;
}

export default function App() {
  const [manifest, setManifest] = useState<SetSummary[]>([]);
  const [manifestError, setManifestError] = useState<string | null>(null);
  const [loadingManifest, setLoadingManifest] = useState(true);

  const [activeSetId, setActiveSetId] = useState<string | null>(() => parseHashSetId());
  const [activeSetData, setActiveSetData] = useState<ModelSetData | null>(null);
  const [loadingSet, setLoadingSet] = useState(false);
  const [setError, setSetError] = useState<string | null>(null);

  const [activeTier, setActiveTier] = useState<'All' | DifficultyTier>('All');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [solLang, setSolLang] = useState<SolutionLanguage>(() => loadSolutionLanguage());
  const [qDisplayMode, setQDisplayMode] = useState<QuestionDisplayMode>(() =>
    loadQuestionDisplayMode()
  );
  const [mcqProgress, setMcqProgress] = useState<McqProgressMap>(() => loadMcqProgress());
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Sync theme class on mount/change
  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  // Listen to browser hash navigation (Back/Forward buttons)
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '').trim();
      if (hash === '') {
        setActiveSetId(null);
      } else if (/^set\d{2}$/.test(hash)) {
        setActiveSetId(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Show Back-to-Top helper when scrolled down
  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 480);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Load 15-set manifest once
  useEffect(() => {
    let cancelled = false;
    setLoadingManifest(true);
    fetch('/data/sets-manifest.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SetSummary[]>;
      })
      .then((data) => {
        if (!cancelled) {
          setManifest(data);
          setManifestError(null);
          setLoadingManifest(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setManifestError('Unable to load the model sets directory.');
          setLoadingManifest(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load individual set JSON whenever activeSetId changes
  useEffect(() => {
    if (!activeSetId) {
      setActiveSetData(null);
      setSetError(null);
      return;
    }

    let cancelled = false;
    setLoadingSet(true);
    setSetError(null);

    fetch(`/data/${activeSetId}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ModelSetData>;
      })
      .then((data) => {
        if (!cancelled) {
          setActiveSetData(data);
          setLoadingSet(false);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSetError('Could not load the selected model set.');
          setLoadingSet(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeSetId]);

  const navigateToHome = useCallback((tier?: 'All' | DifficultyTier) => {
    if (tier) setActiveTier(tier);
    if (window.location.hash) {
      window.location.hash = '';
    }
    setActiveSetId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToSet = useCallback((setId: string) => {
    window.location.hash = setId;
    setActiveSetId(setId);
  }, []);

  const handleSelectMcqOption = useCallback(
    (questionId: string, optionKey: string) => {
      if (!activeSetId) return;
      setMcqProgress((prev) => {
        const nextSet = { ...(prev[activeSetId] || {}), [questionId]: optionKey };
        const updated = { ...prev, [activeSetId]: nextSet };
        saveMcqProgress(updated);
        return updated;
      });
    },
    [activeSetId]
  );

  const handleResetSetMcqs = useCallback(() => {
    if (!activeSetId) return;
    setMcqProgress((prev) => {
      const updated = { ...prev };
      delete updated[activeSetId];
      saveMcqProgress(updated);
      return updated;
    });
  }, [activeSetId]);

  const handleResetAllProgress = useCallback(() => {
    setMcqProgress({});
    saveMcqProgress({});
  }, []);

  const handleChangeSolLang = useCallback((lang: SolutionLanguage) => {
    setSolLang(lang);
    saveSolutionLanguage(lang);
  }, []);

  const handleChangeQDisplayMode = useCallback((mode: QuestionDisplayMode) => {
    setQDisplayMode(mode);
    saveQuestionDisplayMode(mode);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Skip Link */}
      <a
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          const mainEl = document.getElementById('main-content');
          mainEl?.focus();
          mainEl?.scrollIntoView({ behavior: 'smooth' });
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      {/* Top Bar: 3-Zone Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              navigateToHome('All');
            }}
            className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:text-lg dark:text-slate-50"
          >
            SEE Optional Mathematics
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex dark:text-slate-300"
          >
            <button
              type="button"
              onClick={() => navigateToHome('All')}
              className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-white"
            >
              All Sets
            </button>
            <button
              type="button"
              onClick={() => navigateToHome('Basic')}
              className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-white"
            >
              Basic
            </button>
            <button
              type="button"
              onClick={() => navigateToHome('Moderate')}
              className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-white"
            >
              Moderate
            </button>
            <button
              type="button"
              onClick={() => navigateToHome('Advanced')}
              className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-white"
            >
              Advanced
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-500 hover:text-blue-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-blue-400 dark:hover:text-blue-300"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4" aria-hidden="true" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" aria-hidden="true" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
      >
        {activeSetId ? (
          loadingSet ? (
            <div className="space-y-4">
              <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
              <div className="h-24 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="h-64 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
            </div>
          ) : setError || !activeSetData ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
              <p>{setError || 'Model set not found.'}</p>
              <button
                type="button"
                onClick={() => navigateToHome()}
                className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-slate-100 dark:text-slate-900"
              >
                Return to All Sets
              </button>
            </div>
          ) : (
            <SetWorkspace
              setData={activeSetData}
              allSets={manifest}
              onBackHome={() => navigateToHome()}
              onNavigateSet={navigateToSet}
              solLang={solLang}
              onChangeSolLang={handleChangeSolLang}
              qDisplayMode={qDisplayMode}
              onChangeQDisplayMode={handleChangeQDisplayMode}
              setMcqProgress={mcqProgress[activeSetData.id] || {}}
              onSelectMcqOption={handleSelectMcqOption}
              onResetSetMcqs={handleResetSetMcqs}
            />
          )
        ) : loadingManifest ? (
          <div className="space-y-6">
            <div className="h-32 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-44 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"
                />
              ))}
            </div>
          </div>
        ) : manifestError ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
            {manifestError}
          </div>
        ) : (
          <SetsDirectory
            sets={manifest}
            activeTier={activeTier}
            onSelectTier={setActiveTier}
            onOpenSet={navigateToSet}
            mcqProgress={mcqProgress}
            onResetAllProgress={handleResetAllProgress}
          />
        )}
      </main>

      {/* Scroll to Top Button (Only visible when scrolled) */}
      {showScrollTop && (
        <button
          type="button"
          aria-label="Scroll to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="no-print fixed bottom-5 right-5 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-md transition-transform hover:-translate-y-0.5 hover:border-blue-500 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            SEE Optional Mathematics – 30 Model Sets 2083 by S. Tsering Lama.
          </p>
        </div>
      </footer>
    </div>
  );
}
