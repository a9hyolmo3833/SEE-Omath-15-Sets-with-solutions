import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Printer,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type {
  ModelSetData,
  QuestionDisplayMode,
  SetSummary,
  SolutionLanguage,
} from '../types/optmath';
import { QuestionCard } from './QuestionCard';

interface SetWorkspaceProps {
  setData: ModelSetData;
  allSets: SetSummary[];
  onBackHome: () => void;
  onNavigateSet: (setId: string) => void;
  solLang: SolutionLanguage;
  onChangeSolLang: (lang: SolutionLanguage) => void;
  qDisplayMode: QuestionDisplayMode;
  onChangeQDisplayMode: (mode: QuestionDisplayMode) => void;
  setMcqProgress: Record<string, string>;
  onSelectMcqOption: (questionId: string, optionKey: string) => void;
  onResetSetMcqs: () => void;
}

export function SetWorkspace({
  setData,
  allSets,
  onBackHome,
  onNavigateSet,
  solLang,
  onChangeSolLang,
  qDisplayMode,
  onChangeQDisplayMode,
  setMcqProgress,
  onSelectMcqOption,
  onResetSetMcqs,
}: SetWorkspaceProps) {
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [showAllSolutions, setShowAllSolutions] = useState(false);

  // Reset per-set local state when changing sets
  useEffect(() => {
    setOpenSolutions({});
    setShowAllSolutions(false);
  }, [setData.id]);

  const currentIdx = allSets.findIndex((s) => s.id === setData.id);
  const prevSet = currentIdx > 0 ? allSets[currentIdx - 1] : null;
  const nextSet =
    currentIdx >= 0 && currentIdx < allSets.length - 1
      ? allSets[currentIdx + 1]
      : null;

  const mcqQuestions = useMemo(
    () => setData.questions.filter((q) => q.mcq !== null),
    [setData.questions]
  );

  const mcqAttemptedCount = Object.keys(setMcqProgress).length;
  const mcqCorrectCount = mcqQuestions.filter(
    (q) => q.mcq && setMcqProgress[q.id] === q.mcq.answer
  ).length;

  const groups = useMemo(() => {
    const map: {
      name: string;
      subtitle: string;
      questions: typeof setData.questions;
    }[] = [];
    for (const q of setData.questions) {
      let grp = map.find((g) => g.name === q.group);
      if (!grp) {
        grp = { name: q.group, subtitle: q.groupSubtitle, questions: [] };
        map.push(grp);
      }
      grp.questions.push(q);
    }
    return map;
  }, [setData.questions]);

  const handleToggleSolution = (questionId: string) => {
    setOpenSolutions((prev) => {
      const next = { ...prev, [questionId]: !prev[questionId] };
      const allOpen = setData.questions.every((q) => Boolean(next[q.id]));
      setShowAllSolutions(allOpen);
      return next;
    });
  };

  const handleToggleAllSolutions = () => {
    const nextState = !showAllSolutions;
    setShowAllSolutions(nextState);
    const updated: Record<string, boolean> = {};
    for (const q of setData.questions) {
      updated[q.id] = nextState;
    }
    setOpenSolutions(updated);
  };

  const tierColor =
    setData.level === 'Basic'
      ? 'text-emerald-700 dark:text-emerald-400'
      : setData.level === 'Moderate'
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-rose-700 dark:text-rose-400';

  return (
    <div className="space-y-6">
      {/* Top Set Breadcrumb & Title Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="no-print mb-3 inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-blue-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Model Sets</span>
          </button>

          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            {setData.title}
          </h1>

          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            <span className={`font-semibold ${tierColor}`}>{setData.level} Tier</span>
            <span aria-hidden="true">·</span>
            <span>{setData.questionCount} Questions</span>
            <span aria-hidden="true">·</span>
            <span>{setData.totalMarks} Marks</span>
            <span aria-hidden="true">·</span>
            <span>Source Paper #{setData.sourceSetNumber}</span>
          </div>
        </div>

        {/* Set Pagination */}
        <div className="no-print flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!prevSet}
            onClick={() => prevSet && onNavigateSet(prevSet.id)}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-500 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>{prevSet ? `Set ${String(prevSet.number).padStart(2, '0')}` : 'Prev'}</span>
          </button>
          <button
            type="button"
            disabled={!nextSet}
            onClick={() => nextSet && onNavigateSet(nextSet.id)}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-500 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
          >
            <span>{nextSet ? `Set ${String(nextSet.number).padStart(2, '0')}` : 'Next'}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Interactive Workspace Controls Toolbar */}
      <section
        aria-label="Practice controls and question navigation"
        className="no-print space-y-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Language & Display Switches */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Questions:
              </span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-950">
                {(
                  [
                    { id: 'both', label: 'Both' },
                    { id: 'en', label: 'English' },
                    { id: 'np', label: 'नेपाली' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={qDisplayMode === item.id}
                    onClick={() => onChangeQDisplayMode(item.id)}
                    className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      qDisplayMode === item.id
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Solutions:
              </span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-950">
                {(
                  [
                    { id: 'en', label: 'English' },
                    { id: 'np', label: 'नेपाली' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={solLang === item.id}
                    onClick={() => onChangeSolLang(item.id)}
                    className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      solLang === item.id
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Action Controls: Show All, Print */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={showAllSolutions}
              onClick={handleToggleAllSolutions}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-500 hover:text-blue-700 whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
            >
              {showAllSolutions ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hide All Solutions</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Show All Solutions</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-500 hover:text-blue-700 whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Question Jump Navigator + Live MCQ Score */}
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 dark:border-slate-800 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Jump to question" className="flex flex-wrap items-center gap-1.5">
            {setData.questions.map((q) => {
              const userAns = setMcqProgress[q.id];
              const isCorrect = q.mcq && userAns === q.mcq.answer;
              const isWrong = q.mcq && userAns && userAns !== q.mcq.answer;

              let btnClass =
                'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-500 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-blue-400';
              if (isCorrect) {
                btnClass =
                  'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300';
              } else if (isWrong) {
                btnClass =
                  'border-rose-500 bg-rose-50 text-rose-800 dark:border-rose-600 dark:bg-rose-950/40 dark:text-rose-300';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    const target = document.getElementById(`q-${q.id}`);
                    if (target) {
                      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }}
                  className={`inline-flex h-8 min-w-[2.1rem] items-center justify-center rounded-md border px-2 font-mono text-xs font-medium tabular-nums transition-colors ${btnClass}`}
                >
                  {q.no}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono text-xs font-medium text-slate-600 tabular-nums dark:text-slate-300">
              Group A Score: {mcqCorrectCount}/{mcqQuestions.length}
              {mcqAttemptedCount > 0 ? ` (${mcqAttemptedCount} answered)` : ''}
            </span>
            {mcqAttemptedCount > 0 && (
              <button
                type="button"
                onClick={onResetSetMcqs}
                className="text-xs font-medium text-rose-700 hover:underline dark:text-rose-400"
              >
                Reset MCQs
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Questions Grouped by CDC Sections (Group A, B, C) */}
      <div className="space-y-10">
        {groups.map((grp) => (
          <section key={grp.name} className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                {grp.name}
              </h2>
              {grp.subtitle && (
                <span className="font-mono text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                  {grp.subtitle}
                </span>
              )}
            </div>

            <div className="space-y-4">
              {grp.questions.map((q) => (
                <QuestionCard
                  key={`${setData.id}-${q.id}`}
                  question={q}
                  selectedOption={setMcqProgress[q.id]}
                  onSelectOption={onSelectMcqOption}
                  isSolutionOpen={Boolean(openSolutions[q.id])}
                  onToggleSolution={handleToggleSolution}
                  solLang={solLang}
                  qDisplayMode={qDisplayMode}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Bottom Set Navigation */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-500 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to All 15 Sets</span>
        </button>

        <div className="flex items-center gap-2">
          {prevSet && (
            <button
              type="button"
              onClick={() => onNavigateSet(prevSet.id)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-500 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>{prevSet.title}</span>
            </button>
          )}
          {nextSet && (
            <button
              type="button"
              onClick={() => onNavigateSet(nextSet.id)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <span>{nextSet.title}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
