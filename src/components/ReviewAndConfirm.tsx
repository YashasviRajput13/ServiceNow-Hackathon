import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Lock,
  PhoneCall,
  Users,
} from 'lucide-react';
import type { AnalysisResult, RoutingRecommendation } from '../types';
import {
  computeFixedRoute,
  formatCategoryLabel,
  formatUrgencyLabel,
} from '../utils/routingEngine';
import { detectCrisisKeyword } from '../utils/safety';
import { StepProgress } from './StepProgress';

interface ReviewAndConfirmProps {
  analysis: AnalysisResult;
  initialRequestedPerson: boolean;
  onBackToStart: () => void;
  onTriggerSos: (reason: string) => void;
  onConfirmShare: (params: {
    editedSummary: string;
    recommendation: RoutingRecommendation;
    requestedPerson: boolean;
  }) => void;
  onKeepPrivateSelfHelp: (params: {
    editedSummary: string;
    recommendation: RoutingRecommendation;
  }) => void;
}

export function ReviewAndConfirm({
  analysis,
  initialRequestedPerson,
  onBackToStart,
  onTriggerSos,
  onConfirmShare,
  onKeepPrivateSelfHelp,
}: ReviewAndConfirmProps) {
  const [stage, setStage] = useState<'recommendation' | 'confirm'>('recommendation');
  const [requestedPerson, setRequestedPerson] = useState(initialRequestedPerson);
  const [editedSummary, setEditedSummary] = useState(analysis.summary);
  const [approved, setApproved] = useState(false);

  // Deterministic fixed-rule routing engine (never AI)
  const recommendation = computeFixedRoute(
    analysis.category,
    analysis.urgency,
    requestedPerson,
  );

  const handleSummaryChange = (next: string) => {
    setEditedSummary(next);
    if (detectCrisisKeyword(next)) {
      onTriggerSos('Crisis phrase detected while editing summary');
    }
  };

  const handleShareSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (detectCrisisKeyword(editedSummary)) {
      onTriggerSos('Crisis phrase detected on summary approval');
      return;
    }
    if (!approved || !editedSummary.trim()) return;
    onConfirmShare({
      editedSummary: editedSummary.trim(),
      recommendation,
      requestedPerson,
    });
  };

  return (
    <div className="mx-auto max-w-3xl py-4 sm:py-8">
      <StepProgress currentStep={stage === 'recommendation' ? 2 : 3} />

      <div className="mb-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (stage === 'confirm') {
              setStage('recommendation');
            } else {
              onBackToStart();
            }
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2 text-sm font-semibold text-[#544D44] hover:text-[#1F1D1A]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{stage === 'confirm' ? 'Back to recommendation' : 'Start over'}</span>
        </button>

        <span className="text-xs text-[#6B6257]">
          {analysis.engine === 'gemini'
            ? 'Summary drafted with Gemini · Routed by fixed rules'
            : 'Summary drafted via offline keyword fallback · Routed by fixed rules'}
        </span>
      </div>

      {stage === 'recommendation' ? (
        <section className="space-y-6 rounded-2xl border border-[#E3D9C8] bg-[#FBF8F2] p-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#544D44]">
              <span>{formatCategoryLabel(analysis.category)}</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  analysis.urgency === 'high'
                    ? 'font-semibold text-[#B42318]'
                    : analysis.urgency === 'moderate'
                      ? 'font-semibold text-[#9A5B00]'
                      : 'font-semibold text-[#0F6B5D]'
                }
              >
                {formatUrgencyLabel(analysis.urgency)}
              </span>
              {requestedPerson && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#0F6B5D]">Direct person requested</span>
                </>
              )}
            </div>

            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[#1F1D1A] sm:text-3xl">
              {recommendation.nextStepTitle}
            </h1>

            <p className="mt-3 text-base leading-relaxed text-[#332E28]">
              {recommendation.reason}
            </p>
          </div>

          {/* Matched details */}
          <div className="grid gap-4 border-y border-[#EAE0CE] py-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Users className="mt-0.5 h-5 w-5 shrink-0 text-[#0F6B5D]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#1F1D1A]">Matched support team</p>
                <p className="mt-0.5 text-base text-[#544D44]">{recommendation.team}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#0F6B5D]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#1F1D1A]">When to expect support</p>
                <p className="mt-0.5 text-base text-[#544D44]">{recommendation.contactTime}</p>
              </div>
            </div>
          </div>

          <p className="text-base leading-relaxed text-[#544D44]">
            {recommendation.nextStepDetail}
          </p>

          {/* Self-help or interim resources */}
          {recommendation.interimResources.length > 0 && (
            <div className="space-y-3 rounded-xl bg-[#F4EFE6] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1F1D1A]">
                <BookOpen className="h-4 w-4 text-[#0F6B5D]" aria-hidden="true" />
                <span>
                  {recommendation.sharingOptional
                    ? 'Self-help & peer support included right away'
                    : 'Interim support resources you can use while you wait'}
                </span>
              </div>
              <ul className="divide-y divide-[#E3D9C8]">
                {recommendation.interimResources.map((item) => (
                  <li key={item.title} className="py-3 first:pt-1 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-base font-semibold text-[#1F1D1A]">{item.title}</p>
                      <span className="font-mono text-xs text-[#0F6B5D] tabular-nums">
                        {item.duration}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-[#544D44]">{item.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Actions: Proceed OR Talk to a person instead */}
          <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[#EAE0CE] pt-6 sm:flex-row sm:items-center">
            {!requestedPerson ? (
              <button
                type="button"
                onClick={() => setRequestedPerson(true)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#D8CCB7] bg-[#FBF8F2] px-4 py-2.5 text-sm font-semibold text-[#1F1D1A] hover:border-[#0F6B5D] hover:bg-[#EFE8DC] whitespace-nowrap transition-colors"
              >
                <PhoneCall className="h-4 w-4 text-[#0F6B5D]" aria-hidden="true" />
                <span>Talk to a person instead</span>
              </button>
            ) : (
              <p className="text-sm font-medium text-[#0F6B5D]">
                Switched to a direct one-on-one human callback.
              </p>
            )}

            <button
              type="button"
              onClick={() => setStage('confirm')}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#0F6B5D] px-6 py-3 text-base font-semibold text-white hover:bg-[#0B5348] whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Review & confirm summary</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : (
        <form
          onSubmit={handleShareSubmit}
          className="space-y-6 rounded-2xl border border-[#E3D9C8] bg-[#FBF8F2] p-6 sm:p-8"
        >
          <div>
            <p className="text-sm font-semibold text-[#0F6B5D]">
              You decide what gets shared
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1F1D1A] sm:text-3xl">
              Review and edit your summary
            </h1>
            <p className="mt-2 text-base text-[#544D44]">
              Check the short summary below. Edit any wording you want—nothing is sent to{' '}
              <strong className="font-semibold text-[#1F1D1A]">{recommendation.team}</strong>{' '}
              until you approve it.
            </p>
          </div>

          <div>
            <label htmlFor="editable-summary" className="block text-sm font-semibold text-[#1F1D1A]">
              Plain-language summary
            </label>
            <textarea
              id="editable-summary"
              rows={4}
              value={editedSummary}
              onChange={(e) => handleSummaryChange(e.target.value)}
              className="mt-2 w-full rounded-xl border border-[#D8CCB7] bg-[#FFFDF9] px-4 py-3 text-base leading-relaxed text-[#1F1D1A] focus:border-[#0F6B5D]"
            />
            <p className="mt-1.5 text-xs text-[#6B6257]">
              Matched next step: {recommendation.nextStepTitle} · {recommendation.team}
            </p>
          </div>

          {recommendation.sharingOptional && (
            <div className="rounded-xl border border-[#C9DDD5] bg-[#E8F0EC] p-5">
              <div className="flex items-start gap-3">
                <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#0F6B5D]" aria-hidden="true" />
                <div>
                  <p className="text-base font-semibold text-[#1F1D1A]">
                    Sharing is optional for mild self-help
                  </p>
                  <p className="mt-1 text-sm text-[#332E28]">
                    You can keep this completely private and save the self-help resources to your dashboard, or approve sharing below if you want a staff advisor to follow up.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onKeepPrivateSelfHelp({
                        editedSummary: editedSummary.trim() || analysis.summary,
                        recommendation,
                      })
                    }
                    className="mt-4 inline-flex min-h-[46px] items-center justify-center rounded-xl border border-[#0F6B5D] bg-[#FBF8F2] px-5 py-2.5 text-sm font-semibold text-[#0F6B5D] hover:bg-[#EFE8DC] whitespace-nowrap transition-colors"
                  >
                    Keep private & use self-help only
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Explicit consent checkbox */}
          <label className="flex min-h-[54px] cursor-pointer items-start gap-3 rounded-xl border border-[#E3D9C8] bg-[#F4EFE6]/70 p-4">
            <input
              type="checkbox"
              checked={approved}
              onChange={(e) => setApproved(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-[#0F6B5D]"
            />
            <span className="text-base text-[#1F1D1A]">
              I have read and edited this summary as needed, and I approve sharing it with{' '}
              <strong className="font-semibold">{recommendation.team}</strong>.
            </span>
          </label>

          <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[#EAE0CE] pt-5 sm:flex-row sm:items-center">
            <p className="text-sm text-[#6B6257]">
              After sending, you can track every update on your dashboard.
            </p>
            <button
              type="submit"
              disabled={!approved || !editedSummary.trim()}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#0F6B5D] px-6 py-3 text-base font-semibold text-white hover:bg-[#0B5348] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 transition-colors"
            >
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span>Approve & share request</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
