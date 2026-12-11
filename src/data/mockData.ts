import type { StaffMember, SupportRequest } from '../types';

export const DEMO_STUDENT = {
  name: 'Riya Patel',
  firstName: 'Riya',
  studentId: 'STU-2026-1042',
  program: 'Year 1 · B.Sc. Computer Science',
  email: 'riya.patel@university.edu',
};

// Made-up university support staff members
export const STAFF_MEMBERS: StaffMember[] = [
  {
    id: 'staff-1',
    name: 'Dr. Maya Chen',
    role: 'Lead Counsellor',
    team: 'Counselling Team',
  },
  {
    id: 'staff-2',
    name: 'Samir Kulkarni',
    role: 'Wellbeing Drop-In Advisor',
    team: 'Wellbeing Drop-In Team',
  },
  {
    id: 'staff-3',
    name: 'Hannah Brooks',
    role: 'Academic Advisor',
    team: 'Academic Advising',
  },
  {
    id: 'staff-4',
    name: 'David Okafor',
    role: 'Financial Aid Specialist',
    team: 'Financial Aid Team',
  },
  {
    id: 'staff-5',
    name: 'Priya Nair',
    role: 'Accessibility Coordinator',
    team: 'Disability Services',
  },
];

// 4 pre-loaded sample requests so the Staff view queue is populated on first load
export const INITIAL_REQUESTS: SupportRequest[] = [
  {
    id: 'REQ-4081',
    studentName: 'Aarav Mehta',
    studentId: 'STU-2025-3318',
    studentYear: 'Year 2 · Economics',
    source: 'form',
    category: 'wellbeing',
    urgency: 'high',
    summary:
      'Aarav has been experiencing severe sleeplessness and panic episodes over the last two weeks while preparing for midterms and feels unable to concentrate in lectures.',
    recommendedTeam: 'Counselling Team',
    nextStepTitle: 'Priority Counsellor case with interim support',
    contactTime: 'Contact today within 2 hours (by 5:00 PM)',
    reason:
      'Recommended because high distress and ongoing sleeplessness need timely one-on-one counsellor care.',
    interimResources: [],
    status: 'Reviewing',
    assignedStaffId: 'staff-1',
    staffNote: 'Reviewing intake summary to confirm 3:30 PM phone slot.',
    submittedAt: 'Today, 09:42 AM',
    statusHistory: [
      { status: 'Received', timestamp: 'Today, 09:42 AM' },
      { status: 'Reviewing', timestamp: 'Today, 09:55 AM', note: 'Picked up by triage desk.' },
    ],
  },
  {
    id: 'REQ-4080',
    studentName: 'Chloe Park',
    studentId: 'STU-2024-8821',
    studentYear: 'Year 3 · Architecture',
    source: 'assistant',
    category: 'financial',
    urgency: 'moderate',
    summary:
      'Chloe lost her part-time campus shift this month and is worried about covering next month’s rent and studio materials before final critiques.',
    recommendedTeam: 'Financial Aid Team',
    nextStepTitle: 'Same-day drop-in with Financial Aid',
    contactTime: 'Today, 2:00 PM – 5:00 PM drop-in window',
    reason:
      'Recommended because money worries are affecting her week and Financial Aid can review emergency grants today.',
    interimResources: [],
    status: 'Assigned',
    assignedStaffId: 'staff-4',
    staffNote: 'Emergency bursary checklist sent ahead of 2:30 PM drop-in.',
    submittedAt: 'Today, 09:15 AM',
    statusHistory: [
      { status: 'Received', timestamp: 'Today, 09:15 AM' },
      { status: 'Reviewing', timestamp: 'Today, 09:22 AM' },
      { status: 'Assigned', timestamp: 'Today, 09:30 AM', note: 'Assigned to David Okafor.' },
    ],
  },
  {
    id: 'REQ-4079',
    studentName: 'Marcus Reid',
    studentId: 'STU-2026-2190',
    studentYear: 'Year 1 · Biology',
    source: 'form',
    category: 'accommodation',
    urgency: 'moderate',
    summary:
      'Marcus recently received an ADHD assessment update and is asking for a quiet testing room and extra time before next week’s lab practicals.',
    recommendedTeam: 'Disability Services',
    nextStepTitle: 'Same-day drop-in with Disability Services',
    contactTime: 'Today, 2:00 PM – 5:00 PM drop-in window',
    reason:
      'Recommended because Marcus needs exam adjustments and Disability Services handles temporary and ongoing accommodations.',
    interimResources: [],
    status: 'Booked',
    assignedStaffId: 'staff-5',
    staffNote: 'Booked for 3:00 PM online adjustment intake with Priya Nair.',
    submittedAt: 'Today, 08:38 AM',
    statusHistory: [
      { status: 'Received', timestamp: 'Today, 08:38 AM' },
      { status: 'Reviewing', timestamp: 'Today, 08:45 AM' },
      { status: 'Assigned', timestamp: 'Today, 08:52 AM', note: 'Assigned to Priya Nair.' },
      { status: 'Booked', timestamp: 'Today, 09:05 AM', note: '3:00 PM session confirmed.' },
    ],
  },
  {
    id: 'REQ-4078',
    studentName: 'Fatima Al-Mansoor',
    studentId: 'STU-2025-6412',
    studentYear: 'Year 2 · Mechanical Engineering',
    source: 'form',
    category: 'academic',
    urgency: 'mild',
    summary:
      'Fatima fell slightly behind on two thermodynamics problem sets after a brief cold and wants advice on balancing her exam revision timetable.',
    recommendedTeam: 'Academic Advising',
    nextStepTitle: 'Self-help study resources & peer study group',
    contactTime: 'Optional advisor reply within 24 hours',
    reason:
      'Recommended because her coursework concern is early-stage and Academic Advising study tools fit well.',
    interimResources: [],
    status: 'Received',
    assignedStaffId: null,
    staffNote: '',
    submittedAt: 'Today, 08:12 AM',
    statusHistory: [{ status: 'Received', timestamp: 'Today, 08:12 AM' }],
  },
];
