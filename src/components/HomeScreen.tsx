import { useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  ChevronRight,
  Clock,
  Lightbulb,
  MapPin,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import { AMA_PROFILE, NEXT_EXAM, STUDY_TIPS, TODAY_CLASSES } from '../data/uccDefaults';

interface HomeScreenProps {
  currentGpa: number;
  currentClass: string;
  onOpenStudyBuddy: (prefillTopic?: string) => void;
  onOpenGpa: () => void;
}

const ACCENT_ICON_BG: Record<'blue' | 'green' | 'yellow', string> = {
  blue: 'bg-[#E8F0FE] text-[#1A73E8]',
  green: 'bg-[#E6F4EA] text-[#1E8E3E]',
  yellow: 'bg-[#FEF7E0] text-[#E37400]',
};

export function HomeScreen({
  currentGpa,
  currentClass,
  onOpenStudyBuddy,
  onOpenGpa,
}: HomeScreenProps) {
  const [attendedIds, setAttendedIds] = useState<Record<string, boolean>>({});
  const [tipIndex, setTipIndex] = useState(0);
  const [avatarError, setAvatarError] = useState(false);
  const [showProfileSheet, setShowProfileSheet] = useState(false);

  const todayFormatted = new Intl.DateTimeFormat('en-GH', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  }).format(new Date());

  const toggleAttended = (id: string) => {
    setAttendedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleNextTip = () => {
    setTipIndex((prev) => (prev + 1) % STUDY_TIPS.length);
  };

  return (
    <div className="space-y-4">
      {/* Greeting Header */}
      <header className="flex items-center justify-between gap-4 pt-1">
        <div className="min-w-0">
          <h1 className="text-[24px] font-bold tracking-tight text-[#202124] leading-tight">
            Akwaaba, {AMA_PROFILE.firstName}!
          </h1>
          <p className="mt-1 text-[13px] font-medium text-slate-500">
            {todayFormatted} <span aria-hidden="true">·</span> {AMA_PROFILE.level} UCC
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowProfileSheet(true)}
          aria-label="View student profile"
          className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F0FE] ring-2 ring-[#4285F4]/25 transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
        >
          {!avatarError ? (
            <img
              src={AMA_PROFILE.avatarUrl}
              alt={`${AMA_PROFILE.name} profile avatar`}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-sm font-bold text-[#1A73E8]">AA</span>
          )}
        </button>
      </header>

      {/* Main Responsive Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        {/* Left Column on Desktop: Today's Classes */}
        <section
          aria-labelledby="todays-classes-heading"
          className="lg:col-span-7 rounded-2xl bg-white p-4 shadow-[0_1px_3px_rgba(60,64,67,0.08),0_4px_12px_rgba(60,64,67,0.04)] border border-slate-200/60"
        >
          <div className="mb-2 flex items-center justify-between">
            <h2 id="todays-classes-heading" className="text-[16px] font-semibold text-[#202124]">
              Today&apos;s classes
            </h2>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {TODAY_CLASSES.length} lectures
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {TODAY_CLASSES.map((session) => {
              const isAttended = Boolean(attendedIds[session.id]);
              return (
                <div
                  key={session.id}
                  className="flex items-center gap-3 py-3 first:pt-2 last:pb-1"
                >
                  <button
                    type="button"
                    onClick={() => toggleAttended(session.id)}
                    aria-label={
                      isAttended
                        ? `Mark ${session.code} as not attended`
                        : `Mark ${session.code} as attended`
                    }
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] ${
                      isAttended
                        ? 'bg-[#E6F4EA] text-[#34A853]'
                        : ACCENT_ICON_BG[session.accent]
                    }`}
                  >
                    {isAttended ? (
                      <Check className="h-5 w-5" strokeWidth={2.5} />
                    ) : (
                      <span className="font-mono text-[11px] font-semibold tracking-tight">
                        {session.code.split(' ')[0]}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenStudyBuddy(session.topicHint)}
                    className="group flex min-h-[44px] flex-1 items-center justify-between gap-2 text-left rounded-xl px-1.5 py-1 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                  >
                    <div className="min-w-0">
                      <p
                        className={`truncate text-[15px] font-semibold leading-snug ${
                          isAttended ? 'text-slate-400 line-through' : 'text-[#202124]'
                        }`}
                      >
                        {session.code} {session.name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] text-slate-500">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          {session.time}
                        </span>
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="truncate">{session.venue}</span>
                        </span>
                      </div>
                    </div>

                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#4285F4]" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column on Desktop: Ask Study Buddy + Exam + Tip */}
        <div className="space-y-4 lg:col-span-5">
          {/* Highlighted Ask Study Buddy Card */}
          <button
            type="button"
            onClick={() => onOpenStudyBuddy()}
            className="group w-full rounded-2xl border border-[#4285F4]/20 bg-[#E8F0FE]/75 p-4 text-left shadow-[0_1px_3px_rgba(66,133,244,0.12)] transition-all hover:bg-[#E8F0FE] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#4285F4] text-white shadow-sm">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[17px] font-bold text-[#1A73E8]">Ask Study Buddy</h2>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#1A73E8] transition-transform group-hover:translate-x-1" />
                </div>
                <p className="mt-1 text-[14px] leading-relaxed text-[#202124]">
                  Paste your notes. Get a summary and a quiz in seconds.
                </p>
              </div>
            </div>
          </button>

          {/* Next Exam & Tip of the Day */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {/* Next Exam Countdown Card */}
            <div className="rounded-2xl border border-slate-200/60 bg-white p-4 shadow-[0_1px_3px_rgba(60,64,67,0.08),0_4px_12px_rgba(60,64,67,0.04)]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FCE8E6] text-[#EA4335]">
                    <CalendarClock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[12px] font-medium text-slate-500">Next exam</p>
                    <p className="text-[16px] font-bold text-[#202124] tabular-nums">
                      {NEXT_EXAM.courseCode} in {NEXT_EXAM.daysRemaining} days
                    </p>
                  </div>
                </div>
              </div>
              <p className="mt-2.5 text-[12px] text-slate-500">
                {NEXT_EXAM.courseTitle} <span aria-hidden="true">·</span> {NEXT_EXAM.dateLabel}{' '}
                <span aria-hidden="true">·</span> {NEXT_EXAM.venue}
              </p>
            </div>

            {/* Tip of the Day Card */}
            <div className="rounded-2xl border border-slate-200/60 bg-white p-4 shadow-[0_1px_3px_rgba(60,64,67,0.08),0_4px_12px_rgba(60,64,67,0.04)]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FEF7E0] text-[#E37400]">
                    <Lightbulb className="h-[18px] w-[18px]" />
                  </div>
                  <h2 className="text-[14px] font-semibold text-[#202124]">Tip of the day</h2>
                </div>
                <button
                  type="button"
                  onClick={handleNextTip}
                  aria-label="Show next study tip"
                  className="inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-[12px] font-medium text-[#1A73E8] hover:bg-[#E8F0FE]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Next tip
                </button>
              </div>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-slate-700">
                {STUDY_TIPS[tipIndex]}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Student Profile Bottom Sheet / Modal */}
      {showProfileSheet && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-sheet-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-[2px] sm:items-center"
          onClick={() => setShowProfileSheet(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 overflow-hidden rounded-full bg-[#E8F0FE] ring-2 ring-[#4285F4]/20">
                  {!avatarError ? (
                    <img
                      src={AMA_PROFILE.avatarUrl}
                      alt={AMA_PROFILE.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-bold text-[#1A73E8]">
                      AA
                    </div>
                  )}
                </div>
                <div>
                  <h3 id="profile-sheet-title" className="text-[17px] font-bold text-[#202124]">
                    {AMA_PROFILE.name}
                  </h3>
                  <p className="text-[13px] text-slate-500">
                    {AMA_PROFILE.programme} <span aria-hidden="true">·</span> {AMA_PROFILE.level}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileSheet(false)}
                aria-label="Close profile"
                className="flex h-11 w-11 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#F8F9FA] p-3">
                <p className="text-[12px] text-slate-500">Hall of Residence</p>
                <p className="mt-0.5 text-[14px] font-semibold text-[#202124]">
                  {AMA_PROFILE.hall}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowProfileSheet(false);
                  onOpenGpa();
                }}
                className="rounded-xl bg-[#E8F0FE]/70 p-3 text-left transition-colors hover:bg-[#E8F0FE]"
              >
                <p className="text-[12px] text-[#1A73E8]">Current GPA</p>
                <p className="mt-0.5 text-[14px] font-bold text-[#202124] tabular-nums">
                  {currentGpa.toFixed(2)} · {currentClass}
                </p>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
