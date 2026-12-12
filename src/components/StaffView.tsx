import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Inbox,
  Search,
  UserCheck,
} from 'lucide-react';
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
type BadgeTone = 'urgent' | 'pending' | 'ongoing' | 'booked' | 'closed';

const BADGE_STYLES: Record<BadgeTone, { pill: string; dot: string }> = {
  urgent: {
    pill: 'border-[#E7C2BE] bg-[#FBF0EE] text-[#B42318]',
    dot: 'bg-[#C81E1E]',
  },
  pending: {
    pill: 'border-[#EBD9B4] bg-[#FDF3E2] text-[#9A5B00]',
    dot: 'bg-[#D68910]',
  },
  ongoing: {
    pill: 'border-[#BFE0D4] bg-[#E8F0EC] text-[#0F6B5D]',
    dot: 'bg-[#0F6B5D]',
  },
  booked: {
    pill: 'border-[#C4D8E8] bg-[#EEF5FA] text-[#1D5B84]',
    dot: 'bg-[#2E7BA6]',
  },
  closed: {
    pill: 'border-[#DED6C9] bg-[#F1ECE3] text-[#6B6257]',
    dot: 'bg-[#8A8073]',
  },
};

function formatSlotTime(contactTime: string): string {
  const range = contactTime.match(
    /Today,\s*(\d{1,2}:\d{2}\s*[AP]M)\s*[–-]\s*(\d{1,2}:\d{2}\s*[AP]M)/i,
  );
  if (range) return `Today, ${range[1]} – ${range[2]}`;

  const byTime = contactTime.match(/\(by\s*([^)]+)\)/i);
  if (byTime) return `Today by ${byTime[1]}`;

  const within = contactTime.match(/within\s+(\d+\s*(?:hours?|days?))/i);
  if (within) return `Within ${within[1]}`;

  if (/^Immediate/i.test(contactTime)) return 'Immediate';

  return contactTime;
}

function getStatusBadge(request: SupportRequest): { label: string; tone: BadgeTone } {
  if (request.status === 'Closed') return { label: 'Closed', tone: 'closed' };
  if (request.isSosAlert || request.urgency === 'high') {
    return { label: 'Urgent', tone: 'urgent' };
  }
  if (request.status === 'Booked') return { label: 'Booked', tone: 'booked' };
  if (request.status === 'Assigned') return { label: 'Ongoing', tone: 'ongoing' };
  return { label: 'Pending', tone: 'pending' };
}

function StatusBadge({ request }: { request: SupportRequest }) {
  const badge = getStatusBadge(request);
  const styles = BADGE_STYLES[badge.tone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${styles.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />
      {badge.label}
    </span>
  );
}

interface MetricCardProps {
  label: string;
  value: number;
  hint: string;
  icon: ReactNode;
  tone: 'neutral' | 'amber' | 'teal' | 'red';
}

const METRIC_STYLES = {
  neutral: {
    card: 'border-[#E3D9C8] bg-[#FBF8F2]',
    bar: 'bg-[#B8A88F]',
    icon: 'bg-[#EAE2D3] text-[#544D44]',
    value: 'text-[#1F1D1A]',
  },
  amber: {
    card: 'border-[#EBD9B4] bg-[#FDF6E8]',
    bar: 'bg-[#D68910]',
    icon: 'bg-[#F6E3BE] text-[#9A5B00]',
    value: 'text-[#9A5B00]',
  },
  teal: {
    card: 'border-[#C8E0D6] bg-[#EDF5F1]',
    bar: 'bg-[#0F6B5D]',
    icon: 'bg-[#D9EBE3] text-[#0F6B5D]',
    value: 'text-[#0B5348]',
  },
  red: {
    card: 'border-[#EBCFCA] bg-[#FBF1EF]',
    bar: 'bg-[#C81E1E]',
    icon: 'bg-[#F7DED9] text-[#B42318]',
    value: 'text-[#B42318]',
  },
} as const;

function MetricCard({ label, value, hint, icon, tone }: MetricCardProps) {
  const styles = METRIC_STYLES[tone];

  return (
    <div className={`relative overflow-hidden rounded-2xl border p-4 shadow-xs sm:p-5 ${styles.card}`}>
      <span className={`absolute inset-x-0 top-0 h-1 ${styles.bar}`} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold tracking-wide text-[#544D44]">{label}</p>
        <span
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${styles.icon}`}
        >
          {icon}
        </span>
      </div>
      <p className={`mt-2 font-mono text-2xl font-bold tabular-nums sm:text-3xl ${styles.value}`}>
        {value}
      </p>
      <p className="mt-1 text-xs leading-snug text-[#6B6257]">{hint}</p>
    </div>
  );
}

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
        const assigned = staffMembers.find((member) => member.id === req.assignedStaffId);
        const hay =
          `${req.studentName} ${req.studentId} ${req.id} ${req.summary} ${req.recommendedTeam} ${req.category} ${req.contactTime} ${assigned?.name ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [requests, staffMembers, filter, searchQuery]);

  // Keep the drawer aligned with the visible, highlighted row.
  const activeRequest = filteredRequests.find((r) => r.id === selectedId) ?? filteredRequests[0] ?? null;

  // Refresh the note draft whenever a different row opens in the drawer.
  useEffect(() => {
    setNoteDraft(activeRequest?.staffNote ?? '');
    setSavedFeedback('');
  }, [activeRequest?.id]);

  const handleSelectRequest = (req: SupportRequest) => {
    setSelectedId(req.id);
    setNoteDraft(req.staffNote);
    setSavedFeedback('');
  };

  const handleSaveNote = (e: FormEvent) => {
    e.preventDefault();
    if (!activeRequest) return;
    onUpdateStatus(activeRequest.id, activeRequest.status, noteDraft.trim());
    setSavedFeedback('Student timeline updated');
    window.setTimeout(() => setSavedFeedback(''), 2500);
  };

  const getStaffById = (id: string | null) =>
    staffMembers.find((member) => member.id === id) ?? null;

  const totalCount = requests.length;
  const pendingCount = requests.filter(
    (r) => r.assignedStaffId === null && r.status !== 'Closed',
  ).length;
  const ongoingCount = requests.filter(
    (r) => r.assignedStaffId !== null && r.status !== 'Closed',
  ).length;
  const urgentCount = requests.filter(
    (r) => (r.isSosAlert || r.urgency === 'high') && r.status !== 'Closed',
  ).length;
  const highCount = requests.filter((r) => r.urgency === 'high' && r.status !== 'Closed').length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 py-4 sm:py-8">
      {/* Staff Header */}
      <section className="flex flex-col justify-between gap-4 border-b border-[#E3D9C8] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-[#0F6B5D]">
            University Support Triage Queue
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#1F1D1A] sm:text-3xl">
            SAHAARA Support Operations
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-[#544D44]">
            Scan the live queue, open a row for full context, then assign and update status. Changes appear immediately on the student’s dashboard timeline.
          </p>
        </div>
      </section>

      {/* KPI Summary Cards */}
      <section aria-label="Queue summary metrics" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <MetricCard
          label="Total Requests"
          value={totalCount}
          hint="All requests currently in the queue"
          tone="neutral"
          icon={<Inbox className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Pending / Unassigned"
          value={pendingCount}
          hint="Waiting for a named staff owner"
          tone="amber"
          icon={<Clock3 className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Ongoing / Assigned"
          value={ongoingCount}
          hint="Owned and in progress with staff"
          tone="teal"
          icon={<UserCheck className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Urgent / SOS"
          value={urgentCount}
          hint="High-urgency or SOS alerts needing attention"
          tone="red"
          icon={<AlertTriangle className="h-4 w-4" aria-hidden="true" />}
        />
      </section>

      {/* Filters + Search toolbar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div
          role="group"
          aria-label="Filter queue"
          className="inline-flex items-center gap-1 self-start rounded-xl bg-[#EAE2D3] p-1"
        >
          {(
            [
              { id: 'all', label: `All (${requests.length})` },
              { id: 'unassigned', label: `Unassigned (${pendingCount})` },
              { id: 'high', label: `High urgency (${highCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              aria-pressed={filter === tab.id}
              className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                filter === tab.id
                  ? 'bg-[#FBF8F2] text-[#1F1D1A] shadow-xs'
                  : 'text-[#544D44] hover:text-[#1F1D1A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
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
            placeholder="Search student, ID, team, summary..."
            className="min-h-[44px] w-full rounded-xl border border-[#D8CCB7] bg-[#FBF8F2] pl-10 pr-4 text-sm text-[#1F1D1A] placeholder:text-[#8A8073] focus:border-[#0F6B5D]"
          />
        </div>
      </div>

      {/* Main Split: Operations Table (Left) + Triage Detail Drawer (Right) */}
      <div className="grid items-start gap-6 xl:grid-cols-12">
        <section className="overflow-hidden rounded-2xl border border-[#E3D9C8] bg-[#FBF8F2] xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE0CE] px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-[#1F1D1A]">
                SAHAARA Support Operations Table
              </h2>
              <p className="mt-0.5 text-xs text-[#6B6257]">
                Select a row to open the full student-approved context and action panel.
              </p>
            </div>
            <span className="font-mono text-xs font-medium text-[#6B6257] tabular-nums">
              Showing {filteredRequests.length} of {requests.length}
            </span>
          </div>

          {filteredRequests.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-base font-semibold text-[#1F1D1A]">No matching requests</p>
              <p className="mt-1 text-sm text-[#544D44]">
                Try clearing the search input or switching to the All filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] border-collapse text-left">
                <caption className="sr-only">
                  SAHAARA student support operations queue. Select a row to review the request.
                </caption>
                <thead>
                  <tr className="bg-[#F4EFE6] text-[11px] font-semibold uppercase tracking-wide text-[#6B6257]">
                    <th scope="col" className="px-4 py-3 pl-5 font-semibold">
                      Student ID
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Student Name
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Request Category
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Slot / Time
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Dept Allotted
                    </th>
                    <th scope="col" className="px-4 py-3 pr-5 font-semibold">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE0CE]">
                  {filteredRequests.map((req) => {
                    const isSelected = activeRequest?.id === req.id;
                    const assigned = getStaffById(req.assignedStaffId);

                    return (
                      <tr
                        key={req.id}
                        tabIndex={0}
                        aria-selected={isSelected}
                        onClick={() => handleSelectRequest(req)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectRequest(req);
                          }
                        }}
                        className={`cursor-pointer align-top transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0F6B5D] ${
                          isSelected
                            ? 'bg-[#E8F0EC]'
                            : req.isSosAlert
                              ? 'bg-[#FBF0EE] hover:bg-[#F7E3DF]'
                              : 'bg-[#FBF8F2] hover:bg-[#F4EFE6]'
                        }`}
                      >
                        <td
                          className={`whitespace-nowrap px-4 py-4 pl-5 font-mono text-xs font-medium text-[#544D44] tabular-nums ${
                            isSelected
                              ? 'border-l-4 border-l-[#0F6B5D]'
                              : 'border-l-4 border-l-transparent'
                          }`}
                        >
                          {req.studentId}
                        </td>
                        <td className="px-4 py-4">
                          <span className="block text-sm font-semibold text-[#1F1D1A]">
                            {req.studentName}
                          </span>
                          <span className="mt-0.5 block font-mono text-[11px] text-[#7A7064] tabular-nums">
                            {req.id}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm text-[#332E28]">
                          {formatCategoryLabel(req.category)}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            title={req.contactTime}
                            className="block max-w-[190px] text-sm text-[#332E28]"
                          >
                            {formatSlotTime(req.contactTime)}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="block max-w-[170px] text-sm font-medium text-[#1F1D1A]">
                            {req.recommendedTeam}
                          </span>
                          <span className="mt-0.5 block text-xs text-[#6B6257]">
                            {assigned ? `Assigned: ${assigned.name}` : 'Unassigned'}
                          </span>
                        </td>
                        <td className="px-4 py-4 pr-5">
                          <StatusBadge request={req} />
                          <span className="mt-1 block text-[11px] text-[#6B6257]">
                            {req.isSosAlert ? 'SOS alert' : formatUrgencyLabel(req.urgency)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Selected Request Triage Detail & Action Drawer */}
        <aside
          aria-labelledby="triage-detail-heading"
          className="rounded-2xl border border-[#E3D9C8] bg-[#FBF8F2] p-5 sm:p-6 xl:sticky xl:top-24 xl:col-span-4"
        >
          {!activeRequest ? (
            <p className="text-sm text-[#544D44]">
              Select a student request from the table to review and assign it.
            </p>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-[#EAE0CE] pb-4">
                <div className="flex items-center justify-between gap-2 text-xs text-[#6B6257]">
                  <span className="font-mono tabular-nums">{activeRequest.id}</span>
                  <span className="font-mono tabular-nums">{activeRequest.submittedAt}</span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                  <h2
                    id="triage-detail-heading"
                    className="text-xl font-bold text-[#1F1D1A]"
                  >
                    {activeRequest.studentName}
                  </h2>
                  <StatusBadge request={activeRequest} />
                </div>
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
                  <span className="text-right font-semibold text-[#1F1D1A]">
                    {activeRequest.recommendedTeam}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="shrink-0 whitespace-nowrap text-[#6B6257]">Suggested next step</span>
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
                      {member.name} — {member.role}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status selector (Received, Reviewing, Assigned, Booked, Closed) */}
              <div>
                <p className="text-sm font-semibold text-[#1F1D1A]">Update request status</p>
                <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-3">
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
                        className={`min-h-[42px] whitespace-nowrap rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors ${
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
                  Message for student dashboard{' '}
                  <span className="font-normal text-[#6B6257]">(optional)</span>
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
                    className="min-h-[40px] whitespace-nowrap rounded-xl bg-[#1F1D1A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#332F2A]"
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
