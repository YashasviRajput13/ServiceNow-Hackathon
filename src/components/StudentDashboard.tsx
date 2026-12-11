import {
  ArrowRight,
  Check,
  ClipboardList,
  Clock,
  LifeBuoy,
  MessageSquareText,
  UserCheck,
} from 'lucide-react';
import { DEMO_STUDENT } from '../data/mockData';
import type {
  PrivateSelfHelpRecord,
  RequestStatus,
  StaffMember,
  SupportRequest,
} from '../types';
import { formatCategoryLabel, formatUrgencyLabel } from '../utils/routingEngine';

interface StudentDashboardProps {
  studentRequests: SupportRequest[];
  privatePlans: PrivateSelfHelpRecord[];
  staffMembers: StaffMember[];
  onStartForm: () => void;
  onStartAssistant: () => void;
  onOpenSos: () => void;
  onSignOut: () => void;
}

const TIMELINE_STAGES: RequestStatus[] = [
  'Received',
  'Reviewing',
  'Assigned',
  'Booked',
  'Closed',
];

export function StudentDashboard({
  studentRequests,
  privatePlans,
  staffMembers,
  onStartForm,
  onStartAssistant,
  onOpenSos,
  onSignOut,
}: StudentDashboardProps) {
  const getStaffName = (staffId: string | null) => {
    if (!staffId) return null;
    return staffMembers.find((member) => member.id === staffId) ?? null;
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 py-4 sm:py-8">
      {/* Greeting row */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-[#544D44]">
            {DEMO_STUDENT.program} · <span className="font-mono tabular-nums">{DEMO_STUDENT.studentId}</span>
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#1F1D1A] sm:text-4xl">
            Hi {DEMO_STUDENT.firstName}, how can we support you today?
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#544D44]">
            Choose whichever option feels easiest right now. You do not need to know which office to ask for.
          </p>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="self-start text-sm font-medium text-[#544D44] underline underline-offset-4 hover:text-[#1F1D1A] whitespace-nowrap shrink-0 sm:self-end"
        >
          Sign out
        </button>
      </section>

      {/* Three clear entry options (plain language, no department names) */}
      <section aria-labelledby="support-options-heading">
        <h2 id="support-options-heading" className="text-lg font-semibold text-[#1F1D1A]">
          Get support
        </h2>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {/* Option (a): Student Support Form */}
          <button
            type="button"
            onClick={onStartForm}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E3D9C8] bg-[#FBF8F2] p-6 text-left hover:border-[#0F6B5D] transition-colors"
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
              aria-hidden="true"
            >
              <img
                src="/assets/aistudio/image_94248f33.png"
                alt=""
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center opacity-25"
              />
              <div className="absolute inset-0 bg-[#FBF8F2]/30" />
            </div>
            <div className="relative z-10">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAE2D3]/90 text-[#0F6B5D]">
                <ClipboardList className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-[#1F1D1A]">
                Student Support Form
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[#3D3730]">
                Tap what feels closest and answer 3 quick questions. Takes about 1 minute.
              </p>
            </div>
            <span className="relative z-10 mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F6B5D] group-hover:translate-x-0.5 transition-transform">
              <span>Start quick form</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>

          {/* Option (b): AI Assistant */}
          <button
            type="button"
            onClick={onStartAssistant}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E3D9C8] bg-[#FBF8F2] p-6 text-left hover:border-[#0F6B5D] transition-colors"
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
              aria-hidden="true"
            >
              <img
                src="/assets/aistudio/image_94248f33.png"
                alt=""
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center opacity-25"
              />
              <div className="absolute inset-0 bg-[#FBF8F2]/30" />
            </div>
            <div className="relative z-10">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAE2D3]/90 text-[#0F6B5D]">
                <MessageSquareText className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-[#1F1D1A]">
                AI Assistant
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[#3D3730]">
                Explain what is on your mind in your own words. You can switch to a person anytime.
              </p>
            </div>
            <span className="relative z-10 mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F6B5D] group-hover:translate-x-0.5 transition-transform">
              <span>Describe in your own words</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>

          {/* Option (c): SOS */}
          <button
            type="button"
            onClick={onOpenSos}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E7C2BE] bg-[#FBF0EE] p-6 text-left hover:border-[#C81E1E] transition-colors"
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
              aria-hidden="true"
            >
              <img
                src="/assets/aistudio/image_94248f33.png"
                alt=""
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center opacity-25"
              />
              <div className="absolute inset-0 bg-[#FBF0EE]/35" />
            </div>
            <div className="relative z-10">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#C81E1E] text-white">
                <LifeBuoy className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-[#8C1616]">
                SOS — I need help now
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[#4E1D1D]">
                24/7 crisis lines and immediate human responder alert. No forms and no AI chat.
              </p>
            </div>
            <span className="relative z-10 mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#C81E1E] group-hover:translate-x-0.5 transition-transform">
              <span>Open immediate help</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>

      {/* Live Request Progress Section (Step 11) */}
      <section aria-labelledby="requests-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="requests-heading" className="text-lg font-semibold text-[#1F1D1A]">
            Your support requests & progress
          </h2>
          {studentRequests.length > 0 && (
            <span className="text-sm text-[#544D44]">
              Updates live when the support team assigns or books your session
            </span>
          )}
        </div>

        {studentRequests.length === 0 && privatePlans.length === 0 ? (
          <div className="rounded-2xl border border-[#E3D9C8] bg-[#FBF8F2] p-6 sm:p-8">
            <p className="text-base font-medium text-[#1F1D1A]">
              You do not have any open support requests yet.
            </p>
            <p className="mt-1.5 text-base text-[#544D44]">
              Once you submit a request using the Support Form or AI Assistant, your live status timeline will appear here so you always know what happens next.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {studentRequests.map((req) => {
              const currentIdx = TIMELINE_STAGES.indexOf(req.status);
              const assignedStaff = getStaffName(req.assignedStaffId);

              return (
                <article
                  key={req.id}
                  className="rounded-2xl border border-[#E3D9C8] bg-[#FBF8F2] p-6 sm:p-7"
                >
                  <div className="flex flex-col justify-between gap-3 border-b border-[#EAE0CE] pb-4 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#544D44]">
                        <span className="font-mono font-medium text-[#1F1D1A] tabular-nums">
                          {req.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatCategoryLabel(req.category)}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            req.urgency === 'high'
                              ? 'font-semibold text-[#B42318]'
                              : req.urgency === 'moderate'
                                ? 'font-semibold text-[#9A5B00]'
                                : 'font-medium text-[#0F6B5D]'
                          }
                        >
                          {formatUrgencyLabel(req.urgency)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-xs tabular-nums">{req.submittedAt}</span>
                      </div>
                      <h3 className="mt-2 text-xl font-semibold text-[#1F1D1A]">
                        {req.nextStepTitle}
                      </h3>
                      <p className="mt-1 text-sm text-[#544D44]">
                        Matched team: <strong className="font-semibold text-[#1F1D1A]">{req.recommendedTeam}</strong>
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-xs font-medium text-[#6B6257]">Current status</p>
                      <p className="mt-0.5 text-lg font-bold text-[#0F6B5D]">{req.status}</p>
                    </div>
                  </div>

                  {/* 5-stage live status timeline */}
                  <div className="mt-6" aria-label={`Status timeline for ${req.id}`}>
                    <ol className="grid grid-cols-5 gap-2">
                      {TIMELINE_STAGES.map((stage, idx) => {
                        const isDone = idx < currentIdx;
                        const isActive = idx === currentIdx;
                        return (
                          <li key={stage} className="flex flex-col gap-2">
                            <div
                              className={`h-2 w-full rounded-full transition-colors ${
                                isDone || isActive ? 'bg-[#0F6B5D]' : 'bg-[#E2D8C7]'
                              }`}
                            />
                            <div className="flex items-center gap-1 text-xs sm:text-sm">
                              {isDone && (
                                <Check
                                  className="h-3.5 w-3.5 shrink-0 text-[#0F6B5D]"
                                  aria-hidden="true"
                                />
                              )}
                              <span
                                className={`truncate ${
                                  isActive
                                    ? 'font-bold text-[#1F1D1A]'
                                    : isDone
                                      ? 'font-medium text-[#0F6B5D]'
                                      : 'text-[#7A7064]'
                                }`}
                              >
                                {stage}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {/* Assigned person, contact window & staff updates */}
                  <div className="mt-6 grid gap-4 border-t border-[#EAE0CE] pt-5 sm:grid-cols-2">
                    <div className="flex items-start gap-2.5 text-sm">
                      <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F6B5D]" aria-hidden="true" />
                      <div>
                        <p className="font-semibold text-[#1F1D1A]">Assigned support staff</p>
                        <p className="mt-0.5 text-[#544D44]">
                          {assignedStaff
                            ? `${assignedStaff.name} (${assignedStaff.role})`
                            : 'Waiting for staff assignment in triage queue'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 text-sm">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0F6B5D]" aria-hidden="true" />
                      <div>
                        <p className="font-semibold text-[#1F1D1A]">Expected contact window</p>
                        <p className="mt-0.5 text-[#544D44]">{req.contactTime}</p>
                      </div>
                    </div>
                  </div>

                  {req.staffNote && (
                    <div className="mt-4 rounded-xl bg-[#EFE8DC] p-4 text-sm text-[#2A2622]">
                      <p className="font-semibold text-[#0F6B5D]">Update from your support team</p>
                      <p className="mt-1 text-base text-[#1F1D1A]">{req.staffNote}</p>
                    </div>
                  )}

                  <div className="mt-4 border-t border-[#EAE0CE] pt-4">
                    <p className="text-xs font-semibold text-[#6B6257]">Approved summary you shared</p>
                    <p className="mt-1 text-sm leading-relaxed text-[#544D44]">{req.summary}</p>
                  </div>

                  {req.interimResources.length > 0 && (
                    <div className="mt-4 border-t border-[#EAE0CE] pt-4">
                      <p className="text-xs font-semibold text-[#6B6257]">
                        Interim support resources while you wait
                      </p>
                      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                        {req.interimResources.map((item) => (
                          <li
                            key={item.title}
                            className="rounded-xl bg-[#F4EFE6] px-3.5 py-2.5 text-sm"
                          >
                            <p className="font-semibold text-[#1F1D1A]">
                              {item.title}{' '}
                              <span className="font-mono text-xs font-normal text-[#6B6257]">
                                · {item.duration}
                              </span>
                            </p>
                            <p className="mt-0.5 text-xs text-[#544D44]">{item.description}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}

            {/* Private self-help plans (not shared with staff) */}
            {privatePlans.map((plan) => (
              <article
                key={plan.id}
                className="rounded-2xl border border-[#E3D9C8] bg-[#FBF8F2] p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE0CE] pb-3">
                  <div>
                    <p className="text-sm text-[#544D44]">
                      Private self-help toolkit · Not shared with university staff ·{' '}
                      <span className="font-mono text-xs tabular-nums">{plan.savedAt}</span>
                    </p>
                    <h3 className="mt-1 text-lg font-semibold text-[#1F1D1A]">
                      {plan.nextStepTitle}
                    </h3>
                  </div>
                </div>
                <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                  {plan.resources.map((res) => (
                    <li key={res.title} className="rounded-xl bg-[#F4EFE6] p-4">
                      <p className="text-sm font-semibold text-[#1F1D1A]">{res.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#544D44]">{res.description}</p>
                      <p className="mt-2 font-mono text-xs text-[#0F6B5D]">{res.duration}</p>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
