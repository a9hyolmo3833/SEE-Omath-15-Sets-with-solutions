import { CheckCircle2, ChevronDown, XCircle } from 'lucide-react';
import type { QuestionDisplayMode, QuestionItem, SolutionLanguage } from '../types/optmath';
import { MathHtmlBlock } from './MathHtmlBlock';

interface QuestionCardProps {
  question: QuestionItem;
  selectedOption?: string;
  onSelectOption: (questionId: string, optionKey: string) => void;
  isSolutionOpen: boolean;
  onToggleSolution: (questionId: string) => void;
  solLang: SolutionLanguage;
  qDisplayMode: QuestionDisplayMode;
}

export function QuestionCard({
  question,
  selectedOption,
  onSelectOption,
  isSolutionOpen,
  onToggleSolution,
  solLang,
  qDisplayMode,
}: QuestionCardProps) {
  const qDisplayClass =
    qDisplayMode === 'en'
      ? 'qstem-only-en'
      : qDisplayMode === 'np'
        ? 'qstem-only-np'
        : '';

  const solLangClass = solLang === 'np' ? 'sol-mode-np' : 'sol-mode-en';

  const mcq = question.mcq;
  const hasAttempted = Boolean(selectedOption && mcq);
  const isCorrect = Boolean(hasAttempted && mcq && selectedOption === mcq.answer);

  return (
    <article
      id={`q-${question.id}`}
      className="scroll-mt-36 rounded-xl border border-slate-200 bg-white p-4 sm:p-6 transition-colors dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Question Header: clean unboxed metadata with typographic separators */}
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-slate-100 pb-3 dark:border-slate-800/80">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <span className="font-mono text-base font-semibold text-blue-700 tabular-nums dark:text-blue-400">
            Q{question.no}
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {question.area}
          </span>
        </div>
        <span className="font-mono text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
          {question.marks}
        </span>
      </div>

      {/* Question Body & Diagrams */}
      <div className={`math-content ${qDisplayClass}`}>
        <MathHtmlBlock
          html={question.qboxHtml}
          scripts={question.questionScripts}
          active={true}
        />
      </div>

      {/* Interactive MCQ Options */}
      {mcq && (
        <div className="mt-4">
          <div
            role="radiogroup"
            aria-label={`Options for Question ${question.no}`}
            className="grid grid-cols-1 gap-2 sm:grid-cols-2"
          >
            {mcq.options.map((opt) => {
              const isSelected = selectedOption === opt.key;
              const isRightAnswer = opt.key === mcq.answer;

              let stateClasses =
                'border-slate-200 bg-slate-50/70 text-slate-900 hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:hover:border-blue-500 dark:hover:bg-slate-800/70';

              if (hasAttempted) {
                if (isSelected && isCorrect) {
                  stateClasses =
                    'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500/80 dark:bg-emerald-950/40 dark:text-emerald-100';
                } else if (isSelected && !isCorrect) {
                  stateClasses =
                    'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-500/80 dark:bg-rose-950/40 dark:text-rose-100';
                } else if (!isCorrect && isRightAnswer) {
                  stateClasses =
                    'border-emerald-400 bg-emerald-50/60 text-emerald-950 dark:border-emerald-600/70 dark:bg-emerald-950/25 dark:text-emerald-100';
                }
              }

              return (
                <button
                  key={opt.key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectOption(question.id, opt.key)}
                  className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${stateClasses}`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold ${
                      isSelected
                        ? isCorrect
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-rose-600 bg-rose-600 text-white'
                        : !isCorrect && hasAttempted && isRightAnswer
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {opt.key}
                  </span>
                  <div className="math-content min-w-0 flex-1 text-sm leading-relaxed">
                    <MathHtmlBlock html={opt.html} active={true} />
                  </div>
                </button>
              );
            })}
          </div>

          {hasAttempted && (
            <div
              aria-live="polite"
              className={`mt-2.5 flex items-center gap-2 text-xs font-medium ${
                isCorrect
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {isCorrect ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Correct answer ({mcq.answer})</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Incorrect · Correct option is ({mcq.answer})</span>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Solution Toggle & Collapsible Step-by-Step Working */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
        <button
          type="button"
          aria-expanded={isSolutionOpen}
          onClick={() => onToggleSolution(question.id)}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 ${
            isSolutionOpen
              ? 'border-blue-700 bg-blue-700 text-white hover:bg-blue-800 dark:border-blue-500 dark:bg-blue-600 dark:hover:bg-blue-500'
              : 'border-slate-300 bg-white text-slate-800 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-300'
          }`}
        >
          <span>{isSolutionOpen ? 'Hide Solution' : 'Show Solution'}</span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${
              isSolutionOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        <div
          className={`${isSolutionOpen ? 'mt-4 block' : 'hidden print:block'} rounded-lg border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50`}
        >
          <div className={`sol-content ${solLangClass}`}>
            <MathHtmlBlock
              html={question.solwrapHtml}
              scripts={question.solutionScripts}
              active={isSolutionOpen}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
