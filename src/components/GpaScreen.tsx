import { useState } from 'react';
import { AlertCircle, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import { UCC_GRADE_OPTIONS } from '../types';
import type { GpaCourse, GpaTipsResult, UccGrade } from '../types';

interface GpaScreenProps {
  courses: GpaCourse[];
  gpa: number;
  totalCredits: number;
  totalPoints: number;
  classification: string;
  onUpdateCourse: (id: string, patch: Partial<Omit<GpaCourse, 'id'>>) => void;
  onAddCourse: () => void;
  onRemoveCourse: (id: string) => void;
}

function getRingStrokeColor(gpa: number): string {
  if (gpa >= 3.6) return '#34A853';
  if (gpa >= 3.0) return '#4285F4';
  if (gpa >= 2.0) return '#FBBC04';
  return '#EA4335';
}

export function GpaScreen({
  courses,
  gpa,
  totalCredits,
  totalPoints,
  classification,
  onUpdateCourse,
  onAddCourse,
  onRemoveCourse,
}: GpaScreenProps) {
  const [tipsLoading, setTipsLoading] = useState(false);
  const [tipsError, setTipsError] = useState<string | null>(null);
  const [tipsResult, setTipsResult] = useState<GpaTipsResult | null>(null);

  const ringSize = 176;
  const strokeWidth = 12;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = Math.min(1, Math.max(0, gpa / 4.0));
  const strokeDashoffset = circumference * (1 - progressRatio);
  const ringColor = getRingStrokeColor(gpa);

  const handleGetAiTips = async () => {
    setTipsLoading(true);
    setTipsError(null);

    try {
      const response = await fetch('/api/gpa-tips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courses: courses.map((c) => ({
            code: c.code.trim() || 'COURSE',
            credits: c.credits,
            grade: c.grade,
          })),
          gpa,
          classification,
        }),
      });

      const data = (await response.json()) as GpaTipsResult & { error?: string };
      if (!response.ok) {
        throw new Error(data.error || 'Could not load AI study tips right now.');
      }

      setTipsResult(data);
    } catch (err) {
      setTipsError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setTipsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <header className="pt-1">
        <h1 className="text-[24px] font-bold tracking-tight text-[#202124] leading-tight">
          GPA Calculator
        </h1>
        <p className="mt-1 text-[13px] font-medium text-slate-500">
          UCC 4.00 Grading Scale <span aria-hidden="true">·</span> {courses.length} courses
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Course Rows + Add Course */}
        <section aria-label="Course grades" className="space-y-2.5 lg:col-span-7">
          <div className="hidden grid-cols-[1fr_84px_92px_44px] gap-2 px-2 text-[12px] font-medium text-slate-500 sm:grid">
            <span>Course code</span>
            <span>Credits</span>
            <span>Grade</span>
            <span className="sr-only">Remove</span>
          </div>

          {courses.map((course, idx) => (
            <div
              key={course.id}
              className="grid grid-cols-[1fr_72px_84px_40px] items-center gap-2 rounded-2xl border border-slate-200/70 bg-white p-2.5 shadow-[0_1px_2px_rgba(60,64,67,0.06)] sm:grid-cols-[1fr_84px_92px_44px] sm:p-3"
            >
              <input
                type="text"
                aria-label={`Course ${idx + 1} code`}
                value={course.code}
                onChange={(e) => onUpdateCourse(course.id, { code: e.target.value.toUpperCase() })}
                placeholder={`CSC ${201 + idx}`}
                maxLength={16}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-2.5 font-mono text-[13.5px] font-semibold text-[#202124] placeholder:text-slate-400 focus:border-[#4285F4] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4285F4]/25"
              />

              <select
                aria-label={`Course ${idx + 1} credit hours`}
                value={course.credits}
                onChange={(e) => onUpdateCourse(course.id, { credits: Number(e.target.value) })}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-2 text-[13.5px] font-medium text-[#202124] tabular-nums focus:border-[#4285F4] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4285F4]/25"
              >
                {[1, 2, 3, 4, 5, 6].map((cr) => (
                  <option key={cr} value={cr}>
                    {cr} cr
                  </option>
                ))}
              </select>

              <select
                aria-label={`Course ${idx + 1} grade`}
                value={course.grade}
                onChange={(e) => onUpdateCourse(course.id, { grade: e.target.value as UccGrade })}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-2 text-[13.5px] font-semibold text-[#202124] focus:border-[#4285F4] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4285F4]/25"
              >
                {UCC_GRADE_OPTIONS.map((opt) => (
                  <option key={opt.grade} value={opt.grade}>
                    {opt.grade}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => onRemoveCourse(course.id)}
                disabled={courses.length <= 1}
                aria-label={`Remove ${course.code || 'course'}`}
                className="flex h-11 w-10 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-[#FCE8E6] hover:text-[#EA4335] disabled:cursor-not-allowed disabled:opacity-30 sm:w-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={onAddCourse}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[#4285F4]/45 bg-white px-4 text-[14.5px] font-semibold text-[#1A73E8] transition-colors hover:bg-[#E8F0FE]/60 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
          >
            <Plus className="h-4 w-4" />
            Add course
          </button>
        </section>

        {/* Right Column: Circular GPA Ring + Get AI Study Tips */}
        <div className="space-y-4 lg:col-span-5">
          {/* Circular Result Card */}
          <section
            aria-label="GPA result"
            className="flex flex-col items-center rounded-2xl border border-slate-200/70 bg-white p-6 text-center shadow-[0_1px_3px_rgba(60,64,67,0.08),0_4px_12px_rgba(60,64,67,0.04)]"
          >
            <div className="relative flex items-center justify-center">
              <svg
                width={ringSize}
                height={ringSize}
                viewBox={`0 0 ${ringSize} ${ringSize}`}
                className="-rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  fill="none"
                  stroke="#EEF2F6"
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  fill="none"
                  stroke={ringColor}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-[stroke-dashoffset,stroke] duration-300 ease-out"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[36px] font-bold tracking-tight text-[#202124] tabular-nums leading-none">
                  {gpa.toFixed(2)}
                </span>
                <span className="mt-1 text-[12px] font-medium text-slate-500">out of 4.00</span>
              </div>
            </div>

            <p className="mt-4 text-[18px] font-bold text-[#202124]">{classification}</p>
            <p className="mt-1 text-[12.5px] font-medium text-slate-500 tabular-nums">
              {totalCredits} credit hours <span aria-hidden="true">·</span> {totalPoints.toFixed(1)}{' '}
              grade points
            </p>

            <button
              type="button"
              onClick={handleGetAiTips}
              disabled={tipsLoading}
              className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#4285F4] px-5 text-[15px] font-semibold text-white shadow-sm transition-all hover:bg-[#3367D6] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] focus-visible:ring-offset-2"
            >
              {tipsLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Analysing your courses...
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  Get AI study tips
                </>
              )}
            </button>

            {tipsError && (
              <div
                role="alert"
                className="mt-3 flex w-full items-start gap-2 rounded-xl border border-[#EA4335]/30 bg-[#FCE8E6]/70 p-3 text-left text-[13px] text-[#B3261E]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EA4335]" />
                <span>{tipsError}</span>
              </div>
            )}
          </section>

          {/* AI Study Tips Result Card */}
          {tipsResult && (
            <section
              aria-labelledby="ai-gpa-tips-heading"
              className="rounded-2xl border border-[#4285F4]/20 bg-white p-4 shadow-[0_1px_3px_rgba(60,64,67,0.08)] space-y-3"
            >
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E8F0FE] text-[#1A73E8]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <h2 id="ai-gpa-tips-heading" className="text-[15.5px] font-bold text-[#202124]">
                  Personalised study tips
                </h2>
              </div>

              <p className="text-[13.5px] leading-relaxed text-[#202124]">
                {tipsResult.encouragement}
              </p>

              {tipsResult.targetNote && (
                <p className="rounded-xl bg-[#E8F0FE]/60 p-3 text-[13px] leading-relaxed text-[#1A73E8]">
                  {tipsResult.targetNote}
                </p>
              )}

              <ul className="space-y-2.5">
                {tipsResult.tips.map((tip, idx) => (
                  <li key={idx} className="rounded-xl bg-[#F8F9FA] p-3">
                    <p className="text-[13.5px] font-semibold text-[#202124]">
                      {idx + 1}. {tip.title}
                    </p>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-slate-600">{tip.detail}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
