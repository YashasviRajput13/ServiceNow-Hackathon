import { useState } from 'react';
import { ArrowRight, LifeBuoy } from 'lucide-react';

interface LoginScreenProps {
  openQueueCount: number;
  onLogin: () => void;
  onSwitchToStaff: () => void;
  onOpenSos: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/sahaara_mountain_sunrise.jpg';

export function LoginScreen({
  openQueueCount,
  onLogin,
  onSwitchToStaff,
  onOpenSos,
}: LoginScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#132226] text-white">
      {/* Full-bleed scenic sunrise mountain backdrop with resilient gradient fallback */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {!imgFailed ? (
          <img
            src={HERO_IMAGE_PATH}
            alt="Serene mountain valley at golden sunrise"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center scale-[1.01]"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-b from-[#1E3340] via-[#27403B] to-[#121F1A]" />
        )}
        {/* Measured multi-stop scrim for crisp WCAG AA+ text contrast across bright clouds & peaks */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#0E171D]/65 via-[#101C22]/45 to-[#0A1411]/80"
          aria-hidden="true"
        />
      </div>

      {/* Floating transparent hero navigation bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-6 sm:px-8 sm:py-7">
        {/* Brand mark */}
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <span className="inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-white ring-2 ring-white/50 shadow-md">
            <img
              src="/images/sahaara-logo.png"
              alt="SAHAARA logo"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center scale-110"
            />
          </span>
          <span className="font-display text-xl font-extrabold italic tracking-tight text-white sm:text-2xl">
            SAHAARA
          </span>
          <span className="hidden text-xs font-semibold text-white/80 sm:inline">सहारा</span>
        </div>

        {/* Right floating actions */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onSwitchToStaff}
            className="min-h-[42px] rounded-xl border border-white/25 bg-white/12 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/22 whitespace-nowrap shrink-0 transition-colors sm:px-4 sm:text-sm"
          >
            Staff view{' '}
            <span className="font-mono text-xs tabular-nums text-white/85">
              ({openQueueCount})
            </span>
          </button>

          <button
            type="button"
            onClick={onLogin}
            className="min-h-[42px] rounded-xl border border-white/25 bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/25 whitespace-nowrap shrink-0 transition-colors sm:px-5 sm:text-sm"
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={onOpenSos}
            className="hidden min-h-[42px] items-center gap-1.5 rounded-xl bg-[#C81E1E] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#9B1C1C] whitespace-nowrap shrink-0 transition-colors md:inline-flex"
          >
            <LifeBuoy className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>SOS - I need help now</span>
          </button>
        </div>
      </header>

      {/* Centered hero focal composition */}
      <main className="relative z-10 mx-auto flex flex-1 w-full max-w-4xl flex-col items-center justify-center px-5 pb-24 pt-6 text-center sm:px-8 sm:pb-16">
        {/* Bold two-line display headline */}
        <h1 className="font-display text-5xl font-extrabold leading-[0.98] tracking-tight text-white drop-shadow-sm sm:text-7xl md:text-[84px]">
          <span className="block">SAHAARA.</span>
          <span className="mt-1 block bg-gradient-to-r from-[#FF9F4A] via-[#FF7362] to-[#F25C78] bg-clip-text text-transparent">
            CALM SUPPORT.
          </span>
        </h1>

        {/* Crisp centered value proposition */}
        <p className="mt-6 max-w-xl text-base font-medium leading-relaxed text-white/95 drop-shadow-xs sm:text-xl">
          Support built for students.
          <br />
          SAHAARA matches you to the right next step in minutes — never a three-week wait.
        </p>

        {/* Primary high-contrast rounded white CTA */}
        <div className="mt-9 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={onLogin}
            className="group inline-flex min-h-[58px] items-center justify-center gap-3 rounded-full bg-white px-8 py-4 text-sm font-bold tracking-wide text-[#14231E] shadow-xl shadow-black/25 hover:bg-[#F3F6F5] active:scale-[0.98] whitespace-nowrap transition-all sm:px-10 sm:text-base"
          >
            <span>CONTINUE WITH UNIVERSITY ACCOUNT</span>
            <ArrowRight
              className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>

          <p className="text-xs font-medium text-white/80 sm:text-sm">
            Share once · Review and edit before anything is shared · Track updates live
          </p>
        </div>
      </main>

      {/* Quiet bottom bar */}
      <footer className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-center px-5 pb-20 pt-4 text-xs text-white/80 sm:px-8 sm:pb-6">
        <button
          type="button"
          onClick={onOpenSos}
          className="font-medium text-white/90 underline underline-offset-4 hover:text-white"
        >
          Need urgent help? 24/7 Campus Crisis Line: 000-000-0000
        </button>
      </footer>

      {/* Mobile thumb-zone persistent red SOS button */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-[#121C1A]/90 px-4 py-2 backdrop-blur-md md:hidden">
        <button
          type="button"
          onClick={onOpenSos}
          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#C81E1E] px-4 py-2.5 text-sm font-semibold text-white shadow-sm active:scale-[0.99] transition-transform"
        >
          <LifeBuoy className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">SOS - I need help now</span>
        </button>
      </div>
    </div>
  );
}
