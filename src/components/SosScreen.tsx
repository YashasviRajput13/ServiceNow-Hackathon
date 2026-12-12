import { ArrowLeft, CheckCircle2, PhoneCall, ShieldAlert } from 'lucide-react';

interface SosScreenProps {
  triggerReason: string | null;
  responderNotifiedAt: string | null;
  onNotifyResponder: () => void;
  onReturnSafely: () => void;
}

// Calm crisis support screen. NEVER uses AI chat or automated triage.
export function SosScreen({
  triggerReason,
  responderNotifiedAt,
  onNotifyResponder,
  onReturnSafely,
}: SosScreenProps) {
  return (
    <section
      aria-labelledby="sos-heading"
      className="mx-auto max-w-3xl space-y-6 py-6 sm:py-10"
    >
      <div className="rounded-2xl border border-[#E7C2BE] bg-[#FBF8F2] p-6 sm:p-10">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FBF0EE] text-[#C81E1E]">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#B42318]">
              Immediate human support · No AI chat
            </p>
            <h1
              id="sos-heading"
              className="mt-1.5 text-3xl font-bold tracking-tight text-[#1F1D1A]"
            >
              You do not have to go through this alone. Help is here right now.
            </h1>
          </div>
        </div>

        <p className="mt-4 text-base leading-relaxed text-[#332E28]">
          Take one slow breath. You do not need to fill out any forms or wait in a queue.
          Trained human responders are available 24 hours a day to talk with you right now.
        </p>

        {triggerReason && (
          <p className="mt-3 text-sm text-[#6B6257]">
            Opened directly from: {triggerReason}.
          </p>
        )}

        {/* 24/7 Crisis Lines */}
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          <a
            href="tel:0000000000"
            className="flex min-h-[112px] flex-col justify-between rounded-2xl border border-[#E5B8B8] bg-[#FBF0EE] p-5 hover:border-[#C81E1E] transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#8C1616]">
                24/7 Campus Crisis Line
              </span>
              <PhoneCall className="h-5 w-5 text-[#C81E1E]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tracking-tight text-[#1F1D1A] tabular-nums">
              000-000-0000
            </p>
            <p className="mt-1 text-sm text-[#5C2323]">
              Campus Crisis Line: 000-000-0000 · Tap to call on-duty staff
            </p>
          </a>

          <a
            href="tel:14416"
            className="flex min-h-[112px] flex-col justify-between rounded-2xl border border-[#E3D9C8] bg-[#F4EFE6] p-5 hover:border-[#0F6B5D] transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#0F6B5D]">
                24/7 National Mental Health Line
              </span>
              <PhoneCall className="h-5 w-5 text-[#0F6B5D]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tracking-tight text-[#1F1D1A] tabular-nums">
              Tele-MANAS 14416
            </p>
            <p className="mt-1 text-sm text-[#544D44]">
              Free, confidential 24/7 support with a trained counsellor
            </p>
          </a>
        </div>

        {/* Notify a human responder button */}
        <div className="mt-7 border-t border-[#EAE0CE] pt-7">
          {!responderNotifiedAt ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={onNotifyResponder}
                className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#C81E1E] px-6 py-4 text-base font-semibold text-white hover:bg-[#9B1C1C] active:scale-[0.99] transition-all"
              >
                <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Notify a human responder</span>
              </button>
              <p className="text-center text-sm text-[#544D44]">
                Alerts an on-duty campus responder immediately so a real person can reach out to you.
              </p>
            </div>
          ) : (
            <div
              role="status"
              className="rounded-xl border border-[#BFE0D4] bg-[#E8F0EC] p-5"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#0F6B5D]" aria-hidden="true" />
                <div>
                  <p className="text-base font-bold text-[#1F1D1A]">
                    A human responder on campus has been notified
                  </p>
                  <p className="mt-1 text-base text-[#332E28]">
                    Your alert was sent at{' '}
                    <span className="font-mono font-medium tabular-nums">{responderNotifiedAt}</span>.
                    An on-duty staff member has been flagged to contact you immediately. If you are in immediate physical danger, please call{' '}
                    <strong className="font-semibold">Campus Crisis Line: 000-000-0000</strong> right away.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[#EAE0CE] pt-5">
          <button
            type="button"
            onClick={onReturnSafely}
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#544D44] hover:text-[#1F1D1A]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to SAHAARA</span>
          </button>
          <span className="text-xs text-[#6B6257]">
            Real human support only · No automated chat
          </span>
        </div>
      </div>
    </section>
  );
}
