import { ArrowRight, RotateCcw } from 'lucide-react';
import type { DifficultyTier, McqProgressMap, SetSummary } from '../types/optmath';

interface SetsDirectoryProps {
  sets: SetSummary[];
  activeTier: 'All' | DifficultyTier;
  onSelectTier: (tier: 'All' | DifficultyTier) => void;
  onOpenSet: (setId: string) => void;
  mcqProgress: McqProgressMap;
  onResetAllProgress: () => void;
}

const TIER_SECTIONS: {
  tier: DifficultyTier;
  indexLabel: string;
  heading: string;
  description: string;
  accentText: string;
}[] = [
  {
    tier: 'Basic',
    indexLabel: '01.',
    heading: 'Basic Tier',
    description: 'Core conceptual fluency and direct CDC grid problems (Sets 01–05)',
    accentText: 'text-emerald-700 dark:text-emerald-400',
  },
  {
    tier: 'Moderate',
    indexLabel: '02.',
    heading: 'Moderate Tier',
    description: 'Multi-step applications across algebra, trigonometry, and vectors (Sets 06–10)',
    accentText: 'text-amber-700 dark:text-amber-400',
  },
  {
    tier: 'Advanced',
    indexLabel: '03.',
    heading: 'Advanced Tier',
    description: 'Challenging synthesis, proofs, and real-world modeling (Sets 11–15)',
    accentText: 'text-rose-700 dark:text-rose-400',
  },
];

export function SetsDirectory({
  sets,
  activeTier,
  onSelectTier,
  onOpenSet,
  mcqProgress,
  onResetAllProgress,
}: SetsDirectoryProps) {
  const totalAnswered = Object.values(mcqProgress).reduce(
    (sum, setMap) => sum + Object.keys(setMap).length,
    0
  );

  const visibleSections =
    activeTier === 'All'
      ? TIER_SECTIONS
      : TIER_SECTIONS.filter((sec) => sec.tier === activeTier);

  return (
    <div className="space-y-10">
      {/* Editorial Hero Section */}
      <section className="border-b border-slate-200 pb-8 dark:border-slate-800">
        <div className="max-w-3xl">
          <p className="mb-2 text-xs font-medium tracking-wide text-blue-700 dark:text-blue-400">
            Grade 10 · CDC Specification Grid 2083
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15] [text-wrap:balance] dark:text-slate-50">
            SEE Optional Mathematics Practice Sets
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Fifteen curated model sets randomly drawn from the 55-set collection—five Basic, five Moderate, and five Advanced. Every paper follows the 75-mark, 27-question SEE grid with bilingual Nepali and English stems, interactive diagrams, and step-by-step worked solutions.
          </p>
        </div>

        {/* Summary Metrics Strip */}
        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-50">
              15 Sets
            </div>
            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              5 Basic · 5 Moderate · 5 Advanced
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-50">
              405 Questions
            </div>
            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              27 questions per paper · Nepali &amp; English
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-50">
              75 Marks
            </div>
            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Group A (11) · Group B (40) · Group C (24)
            </div>
          </div>
        </div>
      </section>

      {/* Tier Filter Bar */}
      <section aria-label="Filter model sets by difficulty">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Difficulty tier filter"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900"
          >
            {(['All', 'Basic', 'Moderate', 'Advanced'] as const).map((tier) => {
              const isActive = activeTier === tier;
              const count =
                tier === 'All'
                  ? sets.length
                  : sets.filter((s) => s.level === tier).length;
              return (
                <button
                  key={tier}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectTier(tier)}
                  className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {tier === 'All' ? `All Sets (${count})` : `${tier} (${count})`}
                </button>
              );
            })}
          </div>

          {totalAnswered > 0 && (
            <button
              type="button"
              onClick={onResetAllProgress}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-300 hover:text-rose-700 whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-rose-700 dark:hover:text-rose-400"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Saved MCQs ({totalAnswered})</span>
            </button>
          )}
        </div>
      </section>

      {/* Tier Grids */}
      <div className="space-y-10">
        {visibleSections.map((section) => {
          const tierSets = sets.filter((s) => s.level === section.tier);
          return (
            <section key={section.tier} className="space-y-4">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                    <span className="mr-2 font-mono text-base font-semibold text-slate-400 dark:text-slate-500">
                      {section.indexLabel}
                    </span>
                    {section.heading}
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                    {section.description}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {tierSets.map((setItem) => {
                  const answeredInSet = Object.keys(
                    mcqProgress[setItem.id] || {}
                  ).length;
                  const pct = Math.round((answeredInSet / setItem.mcqCount) * 100);

                  return (
                    <button
                      key={setItem.id}
                      type="button"
                      onClick={() => onOpenSet(setItem.id)}
                      className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-all duration-150 hover:border-blue-500 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
                    >
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-mono text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
                            {String(setItem.number).padStart(2, '0')}
                          </span>
                          <span className={`text-xs font-semibold ${section.accentText}`}>
                            {setItem.level}
                          </span>
                        </div>

                        <h3 className="mt-3 font-display text-lg font-semibold text-slate-900 group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400">
                          {setItem.title}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          {setItem.questionCount} questions · {setItem.totalMarks} marks
                        </p>
                      </div>

                      <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 tabular-nums dark:text-slate-400">
                            {answeredInSet > 0
                              ? `${answeredInSet}/${setItem.mcqCount} MCQs`
                              : `${setItem.diagramCount} diagrams`}
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-blue-700 transition-transform duration-150 group-hover:translate-x-0.5 dark:text-blue-400">
                            Open
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </div>

                        {answeredInSet > 0 && (
                          <div
                            className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                            aria-hidden="true"
                          >
                            <div
                              className="h-full rounded-full bg-blue-600 transition-all duration-300 dark:bg-blue-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
