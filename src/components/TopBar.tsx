import { LifeBuoy } from 'lucide-react';
import type { StudentScreen, UserRole } from '../types';

interface TopBarProps {
  role: UserRole;
  studentScreen: StudentScreen;
  isLoggedIn: boolean;
  openQueueCount: number;
  onSwitchRole: (role: UserRole) => void;
  onGoHome: () => void;
  onOpenSos: () => void;
}

export function TopBar({
  role,
  studentScreen,
  isLoggedIn,
  openQueueCount,
  onSwitchRole,
  onGoHome,
  onOpenSos,
}: TopBarProps) {
  const showStudentSos = role === 'student';

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E3D9C8] bg-[#FBF8F2]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2.5 text-left text-xl font-bold tracking-tight text-[#1F1D1A] whitespace-nowrap shrink-0 rounded-lg py-1 pr-2 hover:text-[#0F6B5D] transition-colors"
            aria-label={isLoggedIn ? 'SAHAARA landing page' : 'SAHAARA'}
          >
            <span className="inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-[#E3D9C8] bg-white shadow-xs">
              <img
                src="/images/sahaara-logo.png"
                alt="SAHAARA logo"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center scale-110"
              />
            </span>
            <span className="font-display font-extrabold italic tracking-tight">SAHAARA</span>
            <span className="hidden text-xs font-semibold text-[#6B6257] sm:inline">सहारा</span>
          </button>

          {/* Zone 2: Student / Staff role switch (requested at the top) */}
          <div
            role="group"
            aria-label="Switch workspace role"
            className="flex items-center gap-1 rounded-xl bg-[#EAE2D3] p-1 shrink-0"
          >
            <button
              type="button"
              onClick={() => onSwitchRole('student')}
              aria-pressed={role === 'student'}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                role === 'student'
                  ? 'bg-[#FBF8F2] text-[#1F1D1A] shadow-xs'
                  : 'text-[#544D44] hover:text-[#1F1D1A]'
              }`}
            >
              Student view
            </button>
            <button
              type="button"
              onClick={() => onSwitchRole('staff')}
              aria-pressed={role === 'staff'}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                role === 'staff'
                  ? 'bg-[#FBF8F2] text-[#1F1D1A] shadow-xs'
                  : 'text-[#544D44] hover:text-[#1F1D1A]'
              }`}
            >
              Staff view{' '}
              <span className="font-mono text-xs tabular-nums text-[#0F6B5D]">
                ({openQueueCount})
              </span>
            </button>
          </div>

          {/* Zone 3: Persistent SOS button on desktop/tablet student screens */}
          <div className="hidden sm:flex items-center justify-end shrink-0">
            {showStudentSos ? (
              <button
                type="button"
                onClick={onOpenSos}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors ${
                  studentScreen === 'sos'
                    ? 'bg-[#9B1C1C] ring-2 ring-[#C81E1E] ring-offset-2 ring-offset-[#FBF8F2]'
                    : 'bg-[#C81E1E] hover:bg-[#9B1C1C]'
                }`}
              >
                <LifeBuoy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>SOS - I need help now</span>
              </button>
            ) : (
              <span className="text-sm font-medium text-[#544D44] whitespace-nowrap shrink-0">
                Support Triage Desk
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Mobile thumb-zone persistent SOS button visible on every student screen */}
      {showStudentSos && studentScreen !== 'sos' && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E5CACA] bg-[#FBF8F2]/95 px-4 py-2 backdrop-blur-md sm:hidden">
          <button
            type="button"
            onClick={onOpenSos}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#C81E1E] px-4 py-2.5 text-base font-semibold text-white shadow-xs active:scale-[0.99] transition-transform"
          >
            <LifeBuoy className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">SOS - I need help now</span>
          </button>
        </div>
      )}
    </>
  );
}
