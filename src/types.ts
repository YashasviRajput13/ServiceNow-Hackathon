export type UserRole = 'student' | 'staff';

export type StudentScreen =
  | 'login'
  | 'dashboard'
  | 'form'
  | 'assistant'
  | 'analyzing'
  | 'review'
  | 'sos';

export type ConcernCategory =
  | 'academic'
  | 'wellbeing'
  | 'financial'
  | 'accommodation'
  | 'other';

export type UrgencyLevel = 'mild' | 'moderate' | 'high';

export type RequestStatus =
  | 'Received'
  | 'Reviewing'
  | 'Assigned'
  | 'Booked'
  | 'Closed';

export type IntakeSource = 'form' | 'assistant' | 'direct_human' | 'sos_alert';

export interface AnalysisResult {
  category: ConcernCategory;
  urgency: UrgencyLevel;
  summary: string;
  engine: 'gemini' | 'keyword-fallback';
}

export interface ResourceItem {
  title: string;
  description: string;
  duration: string;
}

export interface RoutingRecommendation {
  team: string;
  nextStepTitle: string;
  nextStepDetail: string;
  reason: string;
  contactTime: string;
  sharingOptional: boolean;
  interimResources: ResourceItem[];
}

export interface StatusUpdateEntry {
  status: RequestStatus;
  timestamp: string;
  note?: string;
}

export interface SupportRequest {
  id: string;
  studentName: string;
  studentId: string;
  studentYear: string;
  source: IntakeSource;
  category: ConcernCategory;
  urgency: UrgencyLevel;
  summary: string;
  recommendedTeam: string;
  nextStepTitle: string;
  contactTime: string;
  reason: string;
  interimResources: ResourceItem[];
  status: RequestStatus;
  assignedStaffId: string | null;
  staffNote: string;
  submittedAt: string;
  statusHistory: StatusUpdateEntry[];
  isSosAlert?: boolean;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  team: string;
}

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'student';
  text: string;
  time: string;
}

export interface PrivateSelfHelpRecord {
  id: string;
  savedAt: string;
  summary: string;
  nextStepTitle: string;
  resources: ResourceItem[];
}
