import type {
  ConcernCategory,
  ResourceItem,
  RoutingRecommendation,
  UrgencyLevel,
} from '../types';

// Fixed-rules routing engine (deterministic — NOT AI).
// Maps category + urgency to the exact university next step, team, and reason.

const WELLBEING_SELF_HELP_RESOURCES: ResourceItem[] = [
  {
    title: '5-minute pre-sleep wind-down audio',
    description: 'Guided breathing and nervous-system reset for racing thoughts at night.',
    duration: '5 min',
  },
  {
    title: 'Exam week calm & focus worksheet',
    description: 'Simple one-page plan to break down revision without pulling all-nighters.',
    duration: '10 min',
  },
  {
    title: 'Peer Support Circle (First-Year Drop-In)',
    description: 'Relaxed student-led group every Tuesday & Thursday at 5:30 PM (online or Student Hub).',
    duration: '45 min',
  },
];

const HIGH_URGENCY_INTERIM_RESOURCES: ResourceItem[] = [
  {
    title: 'Tonight’s sleep reset guide',
    description: 'Practical grounding steps you can use tonight while waiting for your counsellor call.',
    duration: '6 min',
  },
  {
    title: 'Short-term exam & deadline flexibility checklist',
    description: 'What to expect if you need a brief extension so you do not have to navigate forms alone.',
    duration: '4 min',
  },
  {
    title: '24/7 Campus Crisis Line & Tele-MANAS',
    description: 'If things feel heavier before your appointment, call 000-000-0000 or 14416 anytime.',
    duration: '24/7',
  },
];

const ACADEMIC_RESOURCES: ResourceItem[] = [
  {
    title: 'Exam prioritization planner',
    description: 'Quick template to triage topics when exams are days away.',
    duration: '8 min',
  },
  {
    title: 'Peer study accountability group',
    description: 'Quiet 50-minute co-studying sessions hosted daily by senior students.',
    duration: '50 min',
  },
];

const FINANCIAL_RESOURCES: ResourceItem[] = [
  {
    title: 'Short-term emergency bursary checklist',
    description: 'See what documents help speed up same-week student relief grants.',
    duration: '5 min',
  },
  {
    title: 'Campus meal & transit voucher info',
    description: 'Confidential immediate essentials support available at the Student Hub.',
    duration: '3 min',
  },
];

const ACCOMMODATION_RESOURCES: ResourceItem[] = [
  {
    title: 'Temporary exam adjustment guide',
    description: 'Overview of quiet rooms, extra time, and flexible deadlines during flare-ups.',
    duration: '5 min',
  },
  {
    title: 'How to share documentation safely',
    description: 'What is optional vs. helpful when meeting with Disability Services.',
    duration: '4 min',
  },
];

export function computeFixedRoute(
  category: ConcernCategory,
  urgency: UrgencyLevel,
  requestedPersonDirectly = false,
): RoutingRecommendation {
  // If the student clicked "Talk to a person instead", always connect them with a human
  // using at least moderate/high human touch while respecting category team rules.
  if (requestedPersonDirectly) {
    const team = getTeamForCategory(category, 'high');
    return {
      team,
      nextStepTitle: 'Direct one-on-one call with a support staff member',
      nextStepDetail:
        'A real person from the right team will reach out directly—no automated self-help required.',
      reason:
        'Recommended because you asked to talk directly with a person, and we matched you to the right team right away.',
      contactTime: 'Today within 2 hours (before 5:00 PM)',
      sharingOptional: false,
      interimResources: HIGH_URGENCY_INTERIM_RESOURCES,
    };
  }

  // Category-specific team routing rules (Financial, Accommodation, Academic)
  if (category === 'financial') {
    if (urgency === 'high') {
      return {
        team: 'Financial Aid Team',
        nextStepTitle: 'Priority Financial Aid case & emergency relief review',
        nextStepDetail:
          'A Financial Aid specialist will contact you to review urgent bursaries, fee holds, or essential support.',
        reason:
          'Recommended because you are facing urgent financial pressure, and our Financial Aid team handles emergency grants and payment plans.',
        contactTime: 'Today within 2 hours (before 5:00 PM)',
        sharingOptional: false,
        interimResources: FINANCIAL_RESOURCES,
      };
    }
    if (urgency === 'moderate') {
      return {
        team: 'Financial Aid Team',
        nextStepTitle: 'Same-day drop-in with Financial Aid',
        nextStepDetail:
          'A 20-minute same-day drop-in session (online or in person) to walk through funding and budget options.',
        reason:
          'Recommended because you mentioned money worries affecting your week, and a same-day Financial Aid drop-in avoids a multi-week wait.',
        contactTime: 'Today, 2:00 PM – 5:00 PM drop-in window',
        sharingOptional: false,
        interimResources: FINANCIAL_RESOURCES,
      };
    }
    return {
      team: 'Financial Aid Team',
      nextStepTitle: 'Self-help financial guides & optional advisor check-in',
      nextStepDetail:
        'Review our student budgeting and grant guides now, or share this request with Financial Aid for a callback.',
      reason:
        'Recommended because your money question is early-stage, and Financial Aid guides plus optional peer/advisor support can help right away.',
      contactTime: 'Instant access (optional team reply within 24 hours)',
      sharingOptional: true,
      interimResources: FINANCIAL_RESOURCES,
    };
  }

  if (category === 'accommodation') {
    if (urgency === 'high') {
      return {
        team: 'Disability Services',
        nextStepTitle: 'Priority Disability Services coordinator review',
        nextStepDetail:
          'A coordinator will contact you quickly to arrange interim exam or classroom adjustments.',
        reason:
          'Recommended because you need timely study or accessibility adjustments, and Disability Services can put interim accommodations in place.',
        contactTime: 'Today within 2 hours (before 5:00 PM)',
        sharingOptional: false,
        interimResources: ACCOMMODATION_RESOURCES,
      };
    }
    if (urgency === 'moderate') {
      return {
        team: 'Disability Services',
        nextStepTitle: 'Same-day drop-in with Disability Services',
        nextStepDetail:
          'Meet briefly with an accessibility advisor today to review practical adjustments for classes or exams.',
        reason:
          'Recommended because you mentioned needing study or accessibility support, and Disability Services offers same-day drop-in guidance.',
        contactTime: 'Today, 2:00 PM – 5:00 PM drop-in window',
        sharingOptional: false,
        interimResources: ACCOMMODATION_RESOURCES,
      };
    }
    return {
      team: 'Disability Services',
      nextStepTitle: 'Accessibility self-help toolkit & optional check-in',
      nextStepDetail:
        'Explore available classroom and exam adjustments privately, or share your summary to open a support plan.',
      reason:
        'Recommended because you are exploring study adjustments, and Disability Services resources let you prepare at your own pace.',
      contactTime: 'Instant access (optional advisor reply within 24 hours)',
      sharingOptional: true,
      interimResources: ACCOMMODATION_RESOURCES,
    };
  }

  if (category === 'academic') {
    if (urgency === 'high') {
      return {
        team: 'Academic Advising',
        nextStepTitle: 'Priority Academic Advisor & Counsellor check-in',
        nextStepDetail:
          'An Academic Advisor will contact you with exam flexibility options and link you with wellbeing support if needed.',
        reason:
          'Recommended because intense exam or coursework pressure is affecting you heavily right now, and Academic Advising can coordinate immediate options.',
        contactTime: 'Today within 2 hours (before 5:00 PM)',
        sharingOptional: false,
        interimResources: [...ACADEMIC_RESOURCES, HIGH_URGENCY_INTERIM_RESOURCES[0]],
      };
    }
    if (urgency === 'moderate') {
      return {
        team: 'Academic Advising',
        nextStepTitle: 'Same-day Academic Advising drop-in session',
        nextStepDetail:
          'A focused 20-minute same-day drop-in to map out upcoming exams, extensions, or study workload.',
        reason:
          'Recommended because coursework and exam pressure are making it hard to keep up, and a same-day Academic Advising drop-in gets you a clear plan today.',
        contactTime: 'Today, 2:00 PM – 5:00 PM drop-in window',
        sharingOptional: false,
        interimResources: ACADEMIC_RESOURCES,
      };
    }
    return {
      team: 'Academic Advising',
      nextStepTitle: 'Self-help study resources & peer study group',
      nextStepDetail:
        'Start immediately with our exam planning tools and student peer study sessions—sharing with staff is optional.',
      reason:
        'Recommended because your study stress is currently manageable, and self-help planning tools or a peer study group can help right away.',
      contactTime: 'Instant access today',
      sharingOptional: true,
      interimResources: ACADEMIC_RESOURCES,
    };
  }

  // Wellbeing & Other: Fixed rules strictly by urgency (Mild / Moderate / High)
  if (urgency === 'high') {
    return {
      team: 'Counselling Team',
      nextStepTitle: 'Priority Counsellor case with interim support',
      nextStepDetail:
        'A campus counsellor will review your summary and contact you directly, while you have immediate calming resources to use right now.',
      reason:
        'Recommended because high distress or ongoing sleeplessness deserves timely one-on-one counsellor care rather than waiting three weeks.',
      contactTime: 'Contact today within 2 hours (by 5:00 PM)',
      sharingOptional: false,
      interimResources: HIGH_URGENCY_INTERIM_RESOURCES,
    };
  }

  if (urgency === 'moderate') {
    return {
      team: 'Wellbeing Drop-In Team',
      nextStepTitle: 'Same-day drop-in support session',
      nextStepDetail:
        'A 25-minute same-day check-in (phone, video, or in-person) with a wellbeing advisor to help with stress and sleep right away.',
      reason:
        'Recommended because stress and poor sleep are affecting your week now, and a same-day drop-in gets you practical support today.',
      contactTime: 'Today, 2:00 PM – 5:00 PM drop-in window',
      sharingOptional: false,
      interimResources: WELLBEING_SELF_HELP_RESOURCES.slice(0, 2),
    };
  }

  // Mild wellbeing / other
  return {
    team: 'Wellbeing & Peer Support',
    nextStepTitle: 'Self-help resources & peer support group',
    nextStepDetail:
      'Immediate access to sleep and stress tools plus an optional student peer group—you choose whether to share this with staff.',
    reason:
      'Recommended because your concern is currently mild, and self-help resources or peer support can help today with no appointment wait.',
    contactTime: 'Instant access (sharing with staff is optional)',
    sharingOptional: true,
    interimResources: WELLBEING_SELF_HELP_RESOURCES,
  };
}

function getTeamForCategory(category: ConcernCategory, urgency: UrgencyLevel): string {
  if (category === 'financial') return 'Financial Aid Team';
  if (category === 'accommodation') return 'Disability Services';
  if (category === 'academic') return 'Academic Advising';
  if (urgency === 'high') return 'Counselling Team';
  return 'Wellbeing Drop-In Team';
}

export function formatCategoryLabel(category: ConcernCategory): string {
  switch (category) {
    case 'academic':
      return 'Academic';
    case 'wellbeing':
      return 'Wellbeing';
    case 'financial':
      return 'Financial';
    case 'accommodation':
      return 'Accommodation';
    default:
      return 'General support';
  }
}

export function formatUrgencyLabel(urgency: UrgencyLevel): string {
  switch (urgency) {
    case 'high':
      return 'High urgency';
    case 'moderate':
      return 'Moderate urgency';
    default:
      return 'Mild urgency';
  }
}
