import { Calculator, Home, Sparkles } from 'lucide-react';
import type { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onChangeTab: (tab: TabId) => void;
}

const NAV_ITEMS: ReadonlyArray<{ id: TabId; label: string; Icon: typeof Home }> = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'study-buddy', label: 'Study Buddy', Icon: Sparkles },
  { id: 'gpa', label: 'GPA', Icon: Calculator },
];

export function BottomNav({ activeTab, onChangeTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/80 bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-3 items-center px-2">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className="group flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
            >
              <span
                className={`flex h-7 w-14 items-center justify-center rounded-full transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#E8F0FE] text-[#1A73E8]'
                    : 'text-slate-500 group-hover:bg-slate-100 group-hover:text-slate-800'
                }`}
              >
                <Icon className="h-[20px] w-[20px]" strokeWidth={isActive ? 2.25 : 1.9} />
              </span>
              <span
                className={`whitespace-nowrap text-[11px] leading-tight tracking-tight transition-colors ${
                  isActive ? 'font-semibold text-[#1A73E8]' : 'font-medium text-slate-600'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
