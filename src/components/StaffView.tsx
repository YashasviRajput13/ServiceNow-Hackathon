import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Search, UserCheck } from 'lucide-react';
import type { RequestStatus, StaffMember, SupportRequest } from '../types';
import { formatCategoryLabel, formatUrgencyLabel } from '../utils/routingEngine';

interface StaffViewProps {
  requests: SupportRequest[];
  staffMembers: StaffMember[];
  onAssignStaff: (requestId: string, staffId: string | null) => void;
  onUpdateStatus: (requestId: string, status: RequestStatus, note?: string) => void;
}

const ALL_STATUSES: RequestStatus[] = [
  'Received',
  'Reviewing',
  'Assigned',
  'Booked',
  'Closed',
];

type QueueFilter = 'all' | 'unassigned' | 'high';

export function StaffView({
  requests,
  staffMembers,
  onAssignStaff,
  onUpdateStatus,
}: StaffViewProps) {
  const [selectedId, setSelectedId] = useState<string>(requests[0]?.id ?? '');
  const [filter, setFilter] = useState<QueueFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [noteDraft, setNoteDraft] = useState<string>(requests[0]?.staffNote ?? '');
  const [savedFeedback, setSavedFeedback] = useState('');

  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      if (filter === 'unassigned' && req.assignedStaffId !== null) return false;
      if (filter === 'high' && req.urgency !== 'high') return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${req.studentName} ${req.id} ${req.summary} ${req.recommendedTeam} ${req.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [requests, filter, searchQuery]);

  const activeRequest =
    filteredRequests.find((r) => r.id === selectedId) ??
    requests.find((r) => r.id === selectedId) ??
    filteredRequests[0] ??
    null;

  const handleSelectRequest = (req: SupportRequest) => {
    setSelectedId(req.id);
    setNoteDraft(req.staffNote);
    setSavedFeedback('');
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRequest) return;
    onUpdateStatus(activeRequest.id, activeRequest.status, noteDraft.trim());
    setSavedFeedback('Student timeline updated');
    window.setTimeout(() => setSavedFeedback(''), 2500);
  };

  const getStaffById = (id: string | null) =>
    staffMembers.find((member) => member.id === id) ?? null;

  const openCount = requests.filter((r) => r.status !== 'Closed').length;
  const highCount = requests.filter((r) => r.urgency === 'high' && r.status !== 'Closed').length;
  const unassignedCount = requests.filter(
    (r) => r.assignedStaffId === null && r.status !== 'Closed',
  ).length;

  return (
    <div className="mx-auto max-w-6xl space-y-6 py-4 sm:py-8">
      {/* Staff Header & Compact Queue Summary */}
      <section className="flex flex-col justify-between gap-4 border-b border-[#E3D9C8] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-[#0F6B5D]">
            University Support Triage Queue
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#1F1D1A] sm:text-3xl">
            Incoming student requests
          </h1>
          <p className="mt-1 text-sm text-[#544D44]">
            Assign requests to named staff members and update status. Changes appear immediately on the student’s dashboard timeline.
          </p>
        </div>

        <dl className="flex flex-wrap items-center gap-6 text-sm">
          <div>
            <dt className="text-xs text-[#6B6257]">Open queue</dt>
            <dd className="font-mono text-xl font-bold text-[#1F1D1A] tabular-nums">{openCount}</dd>
          </div>
          <div className="h-8 w-px bg-[#DFD5C3]" aria-hidden="true" />
          <div>
            <dt className="text-xs text-[#6B6257]">High urgency</dt>
            <dd className="font-mono text-xl font-bold text-[#B42318] tabular-nums">{highCount}</dd>
          </div>
          <div className="h-8 w-px bg-[#DFD5C3]" aria-hidden="true" />
          <div>
            <dt className="text-xs text-[#6B6257]">Unassigned</dt>
            <dd className="font-mono text-xl font-bold text-[#9A5B00] tabular-nums">
              {unassignedCount}
            </dd>
          </div>
        </dl>
      </section>

      {/* Filters + Search toolbar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div
          role="group"
          aria-label="Filter queue"
          className="inline-flex items-center gap-1 rounded-xl bg-[#EAE2D3] p-1 self-start"
        >
          {(
            [
              { id: 'all', label: `All (${requests.length})` },
              { id: 'unassigned', label: `Unassigned (${unassignedCount})` },
              { id: 'high', label: `High urgency (${highCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              aria-pressed={filter === tab.id}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                filter === tab.id
                  ? 'bg-[#FBF8F2] text-[#1F1D1A] shadow-xs'
                  : 'text-[#544D44] hover:text-[#1F1D1A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A7064]"
            aria-hidden="true"
          />
          <label htmlFor="staff-search" className="sr-only">
            Search requests
          </label>
          <input
            id="staff-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student, team, summary..."
            className="min-h-[44px] w-full rounded-xl border border-[#D8CCB7] bg-[#FBF8F2] pl-10 pr-4 text-sm text-[#1F1D1A] placeholder:text-[#8A8073] focus:border-[#0F6B5D]"
          />
        </div>
      </div>

      {/* Main Split: Request Queue (Left) + Assignment & Status Panel (Right) */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Queue List */}
        <div className="overflow-hidden rounded-2xl border border-[#E3D9C8] bg-[#FBF8F2] lg:col-span-7">
          {filteredRequests.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-base font-semibold text-[#1F1D1A]">No matching requests</p>
              <p className="mt-1 text-sm text-[#544D44]">
                Try clearing the search input or switching to the All filter.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#EAE0CE]">
              {filteredRequests.map((req) => {
                const isSelected = activeRequest?.id === req.id;
                const assigned = getStaffById(req.assignedStaffId);
                return (
                  <li key={req.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectRequest(req)}
                      className={`w-full p-5 text-left transition-colors ${
                        isSelected
                          ? 'bg-[#E8F0EC]'
                          : req.isSosAlert
                            ? 'bg-[#FBF0EE] hover:bg-[#F7E3DF]'
                            : 'bg-[#FBF8F2] hover:bg-[#F4EFE6]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                          <span className="font-semibold text-[#1F1D1A]">{req.studentName}</span>
                          <span className="text-[#9E9282]" aria-hidden="true">·</span>
                          <span className="font-mono text-xs text-[#6B6257] tabular-nums">
                            {req.id}
                          </span>
                          <span className="text-[#9E9282]" aria-hidden="true">·</span>
                          <span className="font-mono text-xs text-[#6B6257] tabular-nums">
                            {req.submittedAt}
                          </span>
                        </div>

                        <span className="text-sm font-semibold text-[#0F6B5D] whitespace-nowrap">
                          {req.status}
                        </span>
                      </div>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#332E28]">
                        {req.summary}
                      </p>

                      {/* Clean unboxed metadata row */}
                      <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#544D44]">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            req.urgency === 'high'
                              ? 'text-[#B42318]'
                              : req.urgency === 'moderate'
                                ? 'text-[#9A5B00]'
                                : 'text-[#0F6B5D]'
                          }`}
                        >
                          {req.urgency === 'high' && (
                            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{req.isSosAlert ? 'SOS Alert · High' : formatUrgencyLabel(req.urgency)}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatCategoryLabel(req.category)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#1F1D1A]">{req.recommendedTeam}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {assigned ? `Assigned: ${assigned.name}` : 'Unassigned'}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Selected Request Assignment & Status Control Panel */}
        <aside className="rounded-2xl border border-[#E3D9C8] bg-[#FBF8F2] p-6 lg:sticky lg:top-24 lg:col-span-5">
          {!activeRequest ? (
            <p className="text-sm text-[#544D44]">Select a student request from the queue to review and assign it.</p>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-[#EAE0CE] pb-4">
                <div className="flex items-center justify-between gap-2 text-xs text-[#6B6257]">
                  <span className="font-mono tabular-nums">{activeRequest.id}</span>
                  <span className="font-mono tabular-nums">{activeRequest.submittedAt}</span>
                </div>
                <h2 className="mt-1.5 text-xl font-bold text-[#1F1D1A]">
                  {activeRequest.studentName}
                </h2>
                <p className="text-sm text-[#544D44]">
                  {activeRequest.studentYear} ·{' '}
                  <span className="font-mono text-xs tabular-nums">{activeRequest.studentId}</span>
                </p>
              </div>

              {/* Classification & fixed route info */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-[#6B6257]">Category</span>
                  <span className="font-medium text-[#1F1D1A]">
                    {formatCategoryLabel(activeRequest.category)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#6B6257]">Urgency</span>
                  <span
                    className={`font-semibold ${
                      activeRequest.urgency === 'high'
                        ? 'text-[#B42318]'
                        : activeRequest.urgency === 'moderate'
                          ? 'text-[#9A5B00]'
                          : 'text-[#0F6B5D]'
                    }`}
                  >
                    {formatUrgencyLabel(activeRequest.urgency)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#6B6257]">Recommended team</span>
                  <span className="font-semibold text-[#1F1D1A] text-right">
                    {activeRequest.recommendedTeam}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#6B6257]">Suggested next step</span>
                  <span className="text-right text-[#332E28]">{activeRequest.nextStepTitle}</span>
                </div>
              </div>

              <div className="rounded-xl bg-[#F4EFE6] p-4">
                <p className="text-xs font-semibold text-[#6B6257]">
                  Student-approved summary
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#1F1D1A]">
                  {activeRequest.summary}
                </p>
              </div>

              {/* Assign to named staff member */}
              <div>
                <label
                  htmlFor="assign-staff-select"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#1F1D1A]"
                >
                  <UserCheck className="h-4 w-4 text-[#0F6B5D]" aria-hidden="true" />
                  <span>Assign to staff member</span>
                </label>
                <select
                  id="assign-staff-select"
                  value={activeRequest.assignedStaffId ?? ''}
                  onChange={(e) => {
                    const nextStaff = e.target.value || null;
                    onAssignStaff(activeRequest.id, nextStaff);
                    setSavedFeedback('Assignment updated');
                    window.setTimeout(() => setSavedFeedback(''), 2000);
                  }}
                  className="mt-2 min-h-[48px] w-full rounded-xl border border-[#D8CCB7] bg-[#FFFDF9] px-3.5 text-sm font-medium text-[#1F1D1A] focus:border-[#0F6B5D]"
                >
                  <option value="">Unassigned</option>
                  {staffMembers.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} — {member.role} ({member.team})
                    </option>
                  ))}
                </select>
              </div>

              {/* Status selector (Received, Reviewing, Assigned, Booked, Closed) */}
              <div>
                <p className="text-sm font-semibold text-[#1F1D1A]">Update request status</p>
                <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-3">
                  {ALL_STATUSES.map((statusOption) => {
                    const isCurrent = activeRequest.status === statusOption;
                    return (
                      <button
                        key={statusOption}
                        type="button"
                        onClick={() => {
                          onUpdateStatus(activeRequest.id, statusOption);
                          setSavedFeedback(`Status set to ${statusOption}`);
                          window.setTimeout(() => setSavedFeedback(''), 2000);
                        }}
                        aria-pressed={isCurrent}
                        className={`min-h-[42px] rounded-xl border px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                          isCurrent
                            ? 'border-[#0F6B5D] bg-[#0F6B5D] text-white'
                            : 'border-[#D8CCB7] bg-[#FBF8F2] text-[#332E28] hover:border-[#0F6B5D]'
                        }`}
                      >
                        {statusOption}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional student-visible note */}
              <form onSubmit={handleSaveNote} className="space-y-2.5 border-t border-[#EAE0CE] pt-4">
                <label htmlFor="staff-note" className="block text-sm font-semibold text-[#1F1D1A]">
                  Message for student dashboard <span className="font-normal text-[#6B6257]">(optional)</span>
                </label>
                <textarea
                  id="staff-note"
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="e.g., Same-day drop-in booked for 3:15 PM today (Room 204 or video link)."
                  className="w-full rounded-xl border border-[#D8CCB7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#1F1D1A] placeholder:text-[#8A8073] focus:border-[#0F6B5D]"
                />
                <div className="flex items-center justify-between gap-2">
                  {savedFeedback ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F6B5D]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      {savedFeedback}
                    </span>
                  ) : (
                    <span className="text-xs text-[#6B6257]">Visible live in Student view</span>
                  )}
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-xl bg-[#1F1D1A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#332F2A] whitespace-nowrap transition-colors"
                  >
                    Save update
                  </button>
                </div>
              </form>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
