import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  Loader2,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { EXAMPLE_STUDY_NOTES, EXAMPLE_STUDY_RESULT } from '../data/uccDefaults';
import type { StudyBuddyResult, StudyMode } from '../types';

interface StudyBuddyScreenProps {
  prefillNotes?: string;
  onClearPrefill?: () => void;
}

const MODE_OPTIONS: ReadonlyArray<{
  id: StudyMode;
  label: string;
  Icon: typeof BookOpen;
}> = [
  { id: 'summarise', label: 'Summarise', Icon: BookOpen },
  { id: 'quiz', label: 'Quiz me', Icon: HelpCircle },
  { id: 'explain', label: 'Explain simply', Icon: Lightbulb },
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function StudyBuddyScreen({ prefillNotes, onClearPrefill }: StudyBuddyScreenProps) {
  const [notes, setNotes] = useState(prefillNotes || '');
  const [mode, setMode] = useState<StudyMode>('summarise');
  const [result, setResult] = useState<StudyBuddyResult>(EXAMPLE_STUDY_RESULT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Interactive Quiz State
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);

  useEffect(() => {
    if (prefillNotes && prefillNotes.trim()) {
      setNotes(prefillNotes);
      onClearPrefill?.();
    }
  }, [prefillNotes, onClearPrefill]);

  const resetQuizState = () => {
    setQuestionIndex(0);
    setSelectedOption(null);
    setChecked(false);
    setScore(0);
    setQuizCompleted(false);
  };

  const handleGenerate = async () => {
    const trimmed = notes.trim();
    if (!trimmed) {
      setError('Paste your lecture notes or type a topic above to generate study materials.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/study-buddy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: trimmed, mode }),
      });

      const data = (await response.json()) as StudyBuddyResult & { error?: string };
      if (!response.ok) {
        throw new Error(data.error || 'Could not generate study response. Please try again.');
      }

      setResult({ ...data, isExample: false });
      resetQuizState();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const activeQuestions = result.questions ?? [];
  const currentQuestion = activeQuestions[questionIndex];

  const handleCheckAnswer = () => {
    if (selectedOption === null || !currentQuestion || checked) return;
    setChecked(true);
    if (selectedOption === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (questionIndex + 1 < activeQuestions.length) {
      setQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setChecked(false);
    } else {
      setQuizCompleted(true);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <header className="pt-1">
        <h1 className="text-[24px] font-bold tracking-tight text-[#202124] leading-tight">
          Study Buddy
        </h1>
        <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1A73E8]">
          <Sparkles className="h-3.5 w-3.5 text-[#4285F4]" />
          Powered by Gemini
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Notes Input + Chips + Generate CTA */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_1px_3px_rgba(60,64,67,0.08),0_4px_12px_rgba(60,64,67,0.04)] space-y-3.5">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="study-notes-input" className="text-[13px] font-semibold text-slate-700">
                Your notes or topic
              </label>
              <button
                type="button"
                onClick={() => {
                  setNotes(EXAMPLE_STUDY_NOTES);
                  setError(null);
                }}
                className="min-h-[32px] whitespace-nowrap rounded-lg px-2 text-[12px] font-medium text-[#1A73E8] hover:bg-[#E8F0FE]/60"
              >
                Use sample notes
              </button>
            </div>
            <textarea
              id="study-notes-input"
              rows={5}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Paste your lecture notes or type a topic"
              className="w-full resize-y rounded-2xl border border-slate-200 bg-[#F8F9FA] p-3.5 text-[14.5px] leading-relaxed text-[#202124] placeholder:text-slate-400 focus:border-[#4285F4] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4285F4]/25"
            />
          </div>

          {/* 3 Selectable Chips */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Study mode">
            {MODE_OPTIONS.map(({ id, label, Icon }) => {
              const isSelected = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  aria-pressed={isSelected}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] ${
                    isSelected
                      ? 'border-[#4285F4]/40 bg-[#E8F0FE] text-[#1A73E8]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {isSelected ? (
                    <Check className="h-4 w-4 text-[#1A73E8]" strokeWidth={2.5} />
                  ) : (
                    <Icon className="h-4 w-4 text-slate-500" />
                  )}
                  {label}
                </button>
              );
            })}
          </div>

          {/* Wide Primary Button */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#4285F4] px-5 text-[15px] font-semibold text-white shadow-sm transition-all hover:bg-[#3367D6] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] focus-visible:ring-offset-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Generating with Gemini...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                Generate with Gemini
              </>
            )}
          </button>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#EA4335]/30 bg-[#FCE8E6]/70 p-3 text-[13px] text-[#B3261E]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EA4335]" />
              <span>{error}</span>
            </div>
          )}
        </section>

        {/* Right Column: Summary Card + Quiz Card */}
        <div className="space-y-4 lg:col-span-7">
          {/* Summary Card (5 bullet points) */}
          <section
            aria-labelledby="summary-card-title"
            className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_1px_3px_rgba(60,64,67,0.08),0_4px_12px_rgba(60,64,67,0.04)]"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-slate-500">
                  {result.isExample ? 'Example result' : 'Generated study guide'}
                </p>
                <h2 id="summary-card-title" className="truncate text-[17px] font-bold text-[#202124]">
                  {result.title}
                </h2>
              </div>
              <span className="shrink-0 text-[12px] font-medium text-[#1A73E8]">
                {result.mode === 'explain'
                  ? 'Simple guide'
                  : result.mode === 'quiz'
                    ? 'Key takeaways'
                    : '5-point summary'}
              </span>
            </div>

            {result.mode === 'explain' && result.simpleExplanation && (
              <div className="mb-3.5 rounded-xl bg-[#E8F0FE]/55 p-3.5 text-[14px] leading-relaxed text-[#202124]">
                {result.simpleExplanation}
              </div>
            )}

            <ul className="space-y-2.5">
              {result.summaryBullets.map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-3 text-[14px] leading-relaxed text-slate-700">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E8F0FE] text-[11px] font-bold text-[#1A73E8] tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Quiz Card ("Question 1 of 5", options A-D, Check answer) */}
          {activeQuestions.length > 0 && (
            <section
              aria-labelledby="quiz-card-title"
              className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_1px_3px_rgba(60,64,67,0.08),0_4px_12px_rgba(60,64,67,0.04)]"
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <h2 id="quiz-card-title" className="text-[16px] font-bold text-[#202124]">
                  Practice quiz
                </h2>
                <span className="text-[12.5px] font-semibold text-slate-600 tabular-nums">
                  {quizCompleted
                    ? `Score: ${score} of ${activeQuestions.length}`
                    : `Question ${questionIndex + 1} of ${activeQuestions.length}`}
                </span>
              </div>

              {/* Thin Material Progress Bar */}
              <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#4285F4] transition-all duration-300"
                  style={{
                    width: `${
                      quizCompleted
                        ? 100
                        : ((questionIndex + (checked ? 1 : 0)) / activeQuestions.length) * 100
                    }%`,
                  }}
                />
              </div>

              {quizCompleted ? (
                <div className="space-y-3 py-2 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E6F4EA] text-[#34A853]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-[18px] font-bold text-[#202124] tabular-nums">
                      You scored {score} / {activeQuestions.length}
                    </p>
                    <p className="mt-1 text-[13.5px] text-slate-600">
                      {score >= 4
                        ? 'Solid mastery! You are well prepared for UCC exam questions on this topic.'
                        : 'Good effort! Review the 5 summary points above and try another round.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={resetQuizState}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#E8F0FE] px-5 text-[14px] font-semibold text-[#1A73E8] hover:bg-[#D2E3FC]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Restart quiz
                  </button>
                </div>
              ) : (
                currentQuestion && (
                  <div className="space-y-3">
                    <p className="text-[15px] font-semibold leading-snug text-[#202124]">
                      {currentQuestion.question}
                    </p>

                    <div className="space-y-2">
                      {currentQuestion.options.slice(0, 4).map((opt, idx) => {
                        const letter = OPTION_LETTERS[idx];
                        const isSelected = selectedOption === idx;
                        const isCorrect = idx === currentQuestion.correctIndex;

                        let styleClass =
                          'border-slate-200 bg-white text-[#202124] hover:bg-slate-50';
                        if (checked) {
                          if (isCorrect) {
                            styleClass =
                              'border-[#34A853] bg-[#E6F4EA]/75 text-[#137333]';
                          } else if (isSelected && !isCorrect) {
                            styleClass =
                              'border-[#EA4335] bg-[#FCE8E6]/75 text-[#C5221F]';
                          } else {
                            styleClass = 'border-slate-200 bg-slate-50/50 text-slate-500';
                          }
                        } else if (isSelected) {
                          styleClass =
                            'border-[#4285F4] bg-[#E8F0FE]/75 text-[#1A73E8]';
                        }

                        return (
                          <button
                            key={letter}
                            type="button"
                            disabled={checked}
                            onClick={() => setSelectedOption(idx)}
                            className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[14px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] ${styleClass}`}
                          >
                            <div className="flex items-start gap-3">
                              <span
                                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[12px] font-bold ${
                                  checked && isCorrect
                                    ? 'bg-[#34A853] text-white'
                                    : checked && isSelected && !isCorrect
                                      ? 'bg-[#EA4335] text-white'
                                      : isSelected
                                        ? 'bg-[#4285F4] text-white'
                                        : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {letter}
                              </span>
                              <span className="leading-snug">{opt}</span>
                            </div>

                            {checked && isCorrect && (
                              <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[#137333]">
                                <CheckCircle2 className="h-4 w-4 text-[#34A853]" />
                                Correct
                              </span>
                            )}
                            {checked && isSelected && !isCorrect && (
                              <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[#C5221F]">
                                <XCircle className="h-4 w-4 text-[#EA4335]" />
                                Incorrect
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {checked && currentQuestion.explanation && (
                      <div className="rounded-xl bg-[#F8F9FA] p-3 text-[13px] leading-relaxed text-slate-700">
                        <span className="font-semibold text-[#202124]">Explanation: </span>
                        {currentQuestion.explanation}
                      </div>
                    )}

                    <div className="pt-1">
                      {!checked ? (
                        <button
                          type="button"
                          onClick={handleCheckAnswer}
                          disabled={selectedOption === null}
                          className="flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-[#4285F4] px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#3367D6] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                        >
                          Check answer
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleNextQuestion}
                          className="flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-2xl bg-[#202124] px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                        >
                          {questionIndex + 1 < activeQuestions.length ? 'Next question' : 'See final score'}
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                )
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
