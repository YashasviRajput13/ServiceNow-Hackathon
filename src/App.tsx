import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AiAssistant } from './components/AiAssistant';
import { LoginScreen } from './components/LoginScreen';
import { ReviewAndConfirm } from './components/ReviewAndConfirm';
import { SosScreen } from './components/SosScreen';
import { StaffView } from './components/StaffView';
import { StepProgress } from './components/StepProgress';
import { StudentDashboard } from './components/StudentDashboard';
import { SupportForm } from './components/SupportForm';
import { TopBar } from './components/TopBar';
import { DEMO_STUDENT, INITIAL_REQUESTS, STAFF_MEMBERS } from './data/mockData';
import type {
  AnalysisResult,
  IntakeSource,
  PrivateSelfHelpRecord,
  RequestStatus,
  RoutingRecommendation,
  StudentScreen,
  SupportRequest,
  UserRole,
} from './types';
import { analyzeConcernWithGemini, fallbackAnalyzeConcern } from './utils/aiClient';
import { detectCrisisKeyword } from './utils/safety';

function nowLabel() {
  return `Today, ${new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

export default function App() {
  const [role, setRole] = useState<UserRole>('student');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [studentScreen, setStudentScreen] = useState<StudentScreen>('login');

  // All data held purely in React state (no backend DB)
  const [requests, setRequests] = useState<SupportRequest[]>(INITIAL_REQUESTS);
  const [privatePlans, setPrivatePlans] = useState<PrivateSelfHelpRecord[]>([]);

  // Active intake flow state
  const [pendingAnalysis, setPendingAnalysis] = useState<AnalysisResult | null>(null);
  const [pendingSource, setPendingSource] = useState<IntakeSource>('form');
  const [pendingRequestedPerson, setPendingRequestedPerson] = useState(false);

  // SOS state
  const [sosReason, setSosReason] = useState<string | null>(null);
  const [responderNotifiedAt, setResponderNotifiedAt] = useState<string | null>(null);

  const studentRequests = requests.filter((r) => r.studentId === DEMO_STUDENT.studentId);
  const openQueueCount = requests.filter((r) => r.status !== 'Closed').length;

  const handleOpenSos = (reason?: string) => {
    setRole('student');
    setSosReason(reason ?? null);
    setStudentScreen('sos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = () => {
    setIsLoggedIn(true);
    setStudentScreen('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = () => {
    setIsLoggedIn(false);
    setStudentScreen('login');
  };

  const handleGoHome = () => {
    setRole('student');
    setStudentScreen('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Step 5 & 6: Submit from form or assistant -> crisis check -> Gemini analysis (with keyword fallback)
  const handleAnalyzeConcern = async (text: string, source: 'form' | 'assistant') => {
    if (detectCrisisKeyword(text)) {
      handleOpenSos('Crisis phrase detected before analysis');
      return;
    }

    setPendingSource(source);
    setPendingRequestedPerson(false);
    setStudentScreen('analyzing');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const result = await analyzeConcernWithGemini(text, source);
    setPendingAnalysis(result);
    setStudentScreen('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Direct "Talk to a person instead" shortcut from Form or AI Assistant
  const handleTalkToPersonDirect = (contextText: string) => {
    if (detectCrisisKeyword(contextText)) {
      handleOpenSos('Crisis phrase detected');
      return;
    }
    const quickAnalysis = fallbackAnalyzeConcern(contextText);
    setPendingSource('direct_human');
    setPendingRequestedPerson(true);
    setPendingAnalysis({
      ...quickAnalysis,
      urgency: quickAnalysis.urgency === 'mild' ? 'moderate' : quickAnalysis.urgency,
      summary:
        contextText.trim().length > 20
          ? quickAnalysis.summary
          : 'Riya asked to speak directly with a university support staff member rather than using automated steps.',
    });
    setStudentScreen('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Step 8: Student approves & shares request -> adds to Staff queue + Riya's live dashboard
  const handleConfirmShare = ({
    editedSummary,
    recommendation,
    requestedPerson,
  }: {
    editedSummary: string;
    recommendation: RoutingRecommendation;
    requestedPerson: boolean;
  }) => {
    if (!pendingAnalysis) return;
    const timestamp = nowLabel();
    const nextNum = 4082 + requests.length - INITIAL_REQUESTS.length;

    const newRequest: SupportRequest = {
      id: `REQ-${nextNum}`,
      studentName: DEMO_STUDENT.name,
      studentId: DEMO_STUDENT.studentId,
      studentYear: DEMO_STUDENT.program,
      source: requestedPerson ? 'direct_human' : pendingSource,
      category: pendingAnalysis.category,
      urgency: requestedPerson && pendingAnalysis.urgency === 'mild'
        ? 'moderate'
        : pendingAnalysis.urgency,
      summary: editedSummary,
      recommendedTeam: recommendation.team,
      nextStepTitle: recommendation.nextStepTitle,
      contactTime: recommendation.contactTime,
      reason: recommendation.reason,
      interimResources: recommendation.interimResources,
      status: 'Received',
      assignedStaffId: null,
      staffNote: '',
      submittedAt: timestamp,
      statusHistory: [{ status: 'Received', timestamp }],
    };

    setRequests((prev) => [newRequest, ...prev]);
    setPendingAnalysis(null);
    setStudentScreen('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Optional private self-help path for mild concerns (does NOT share with Staff queue)
  const handleKeepPrivateSelfHelp = ({
    editedSummary,
    recommendation,
  }: {
    editedSummary: string;
    recommendation: RoutingRecommendation;
  }) => {
    const record: PrivateSelfHelpRecord = {
      id: `SELF-${Date.now()}`,
      savedAt: nowLabel(),
      summary: editedSummary,
      nextStepTitle: recommendation.nextStepTitle,
      resources: recommendation.interimResources,
    };
    setPrivatePlans((prev) => [record, ...prev]);
    setPendingAnalysis(null);
    setStudentScreen('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // SOS "Notify a human responder" also flags the Staff queue immediately
  const handleNotifyHumanResponder = () => {
    const timestamp = nowLabel();
    setResponderNotifiedAt(timestamp);

    const existingSos = requests.find(
      (r) => r.studentId === DEMO_STUDENT.studentId && r.isSosAlert && r.status !== 'Closed',
    );
    if (existingSos) return;

    const sosRequest: SupportRequest = {
      id: `SOS-${4082 + requests.length}`,
      studentName: DEMO_STUDENT.name,
      studentId: DEMO_STUDENT.studentId,
      studentYear: DEMO_STUDENT.program,
      source: 'sos_alert',
      category: 'wellbeing',
      urgency: 'high',
      summary:
        'Urgent SOS alert triggered by student requesting immediate contact from a human campus responder.',
      recommendedTeam: 'Campus Crisis Responder Team',
      nextStepTitle: 'Immediate human responder outreach',
      contactTime: 'Immediate (on-duty responder alerted)',
      reason: 'Triggered directly from the SAHAARA SOS screen.',
      interimResources: [],
      status: 'Received',
      assignedStaffId: 'staff-1',
      staffNote: 'On-duty responder alerted immediately from SOS screen.',
      submittedAt: timestamp,
      statusHistory: [{ status: 'Received', timestamp, note: 'SOS responder alert sent.' }],
      isSosAlert: true,
    };
    setRequests((prev) => [sosRequest, ...prev]);
  };

  // Staff actions: assign named staff member & update request status (live sync to Student dashboard)
  const handleAssignStaff = (requestId: string, staffId: string | null) => {
    const timestamp = nowLabel();
    const staffName = STAFF_MEMBERS.find((s) => s.id === staffId)?.name;

    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const shouldAdvanceToAssigned =
          staffId !== null && (req.status === 'Received' || req.status === 'Reviewing');
        const nextStatus: RequestStatus = shouldAdvanceToAssigned ? 'Assigned' : req.status;

        return {
          ...req,
          assignedStaffId: staffId,
          status: nextStatus,
          statusHistory: shouldAdvanceToAssigned
            ? [
                ...req.statusHistory,
                {
                  status: 'Assigned',
                  timestamp,
                  note: staffName ? `Assigned to ${staffName}` : undefined,
                },
              ]
            : req.statusHistory,
        };
      }),
    );
  };

  const handleUpdateStatus = (requestId: string, status: RequestStatus, note?: string) => {
    const timestamp = nowLabel();
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        return {
          ...req,
          status,
          staffNote: note !== undefined ? note : req.staffNote,
          statusHistory:
            req.status !== status
              ? [...req.statusHistory, { status, timestamp, note }]
              : req.statusHistory,
        };
      }),
    );
  };

  if (role === 'student' && studentScreen === 'login') {
    return (
      <LoginScreen
        openQueueCount={openQueueCount}
        onLogin={handleLogin}
        onSwitchToStaff={() => {
          setRole('staff');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSos={() => handleOpenSos('SOS button')}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4EFE6] text-[#1F1D1A]">
      <TopBar
        role={role}
        studentScreen={studentScreen}
        isLoggedIn={isLoggedIn}
        openQueueCount={openQueueCount}
        onSwitchRole={(nextRole) => {
          setRole(nextRole);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onGoHome={handleGoHome}
        onOpenSos={() => handleOpenSos('SOS button')}
      />

      <main className="flex-1 px-4 pb-24 sm:px-6 sm:pb-12">
        {role === 'staff' ? (
          <StaffView
            requests={requests}
            staffMembers={STAFF_MEMBERS}
            onAssignStaff={handleAssignStaff}
            onUpdateStatus={handleUpdateStatus}
          />
        ) : (
          <>
            {studentScreen === 'dashboard' && (
              <StudentDashboard
                studentRequests={studentRequests}
                privatePlans={privatePlans}
                staffMembers={STAFF_MEMBERS}
                onStartForm={() => {
                  setStudentScreen('form');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onStartAssistant={() => {
                  setStudentScreen('assistant');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenSos={() => handleOpenSos('Dashboard SOS card')}
                onSignOut={handleSignOut}
              />
            )}

            {studentScreen === 'form' && (
              <SupportForm
                onBack={() => setStudentScreen('dashboard')}
                onTriggerSos={(reason) => handleOpenSos(reason)}
                onTalkToPerson={handleTalkToPersonDirect}
                onSubmitForm={(text) => void handleAnalyzeConcern(text, 'form')}
              />
            )}

            {studentScreen === 'assistant' && (
              <AiAssistant
                onBack={() => setStudentScreen('dashboard')}
                onTriggerSos={(reason) => handleOpenSos(reason)}
                onTalkToPerson={handleTalkToPersonDirect}
                onSubmitConversation={(text) => void handleAnalyzeConcern(text, 'assistant')}
              />
            )}

            {studentScreen === 'analyzing' && (
              <div className="mx-auto max-w-2xl py-8">
                <StepProgress currentStep={2} />
                <div className="flex flex-col items-center rounded-2xl border border-[#E3D9C8] bg-[#FBF8F2] px-6 py-14 text-center">
                  <Loader2
                    className="h-9 w-9 animate-spin text-[#0F6B5D]"
                    aria-hidden="true"
                  />
                  <h1 className="mt-5 text-2xl font-bold text-[#1F1D1A]">
                    Preparing your summary and next step...
                  </h1>
                  <p className="mt-2 max-w-md text-base text-[#544D44]">
                    We are organizing what you shared into plain language and matching it with fixed university support rules. Nothing is shared yet.
                  </p>
                </div>
              </div>
            )}

            {studentScreen === 'review' && pendingAnalysis && (
              <ReviewAndConfirm
                analysis={pendingAnalysis}
                initialRequestedPerson={pendingRequestedPerson}
                onBackToStart={() => setStudentScreen('dashboard')}
                onTriggerSos={(reason) => handleOpenSos(reason)}
                onConfirmShare={handleConfirmShare}
                onKeepPrivateSelfHelp={handleKeepPrivateSelfHelp}
              />
            )}

            {studentScreen === 'sos' && (
              <SosScreen
                triggerReason={sosReason}
                responderNotifiedAt={responderNotifiedAt}
                onNotifyResponder={handleNotifyHumanResponder}
                onReturnSafely={() => {
                  setStudentScreen(isLoggedIn ? 'dashboard' : 'login');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-[#E3D9C8] bg-[#FBF8F2] px-4 py-4 pb-20 text-center text-xs text-[#6B6257] sm:pb-4">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 sm:flex-row">
          <p>This is a prototype with sample data.</p>
          <p>SAHAARA · Student Triage &amp; Routing Prototype</p>
        </div>
      </footer>
    </div>
  );
}
