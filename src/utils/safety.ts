// Safety check: deterministic crisis-keyword detection.
// AI NEVER decides whether a student is safe — safety relies exclusively on
// the explicit safety question, the always-visible SOS button, and this check.

const CRISIS_PHRASES = [
  'hurt myself',
  'harm myself',
  'kill myself',
  'end it',
  'end my life',
  "can't go on",
  'cannot go on',
  'want to die',
  'wish i was dead',
  'wish i were dead',
  'suicide',
  'suicidal',
  'self harm',
  'self-harm',
  'no reason to live',
  'feel unsafe right now',
  'not safe right now',
];

export function detectCrisisKeyword(input: string): string | null {
  const normalized = input.toLowerCase().replace(/\s+/g, ' ').trim();
  if (!normalized) return null;

  for (const phrase of CRISIS_PHRASES) {
    if (normalized.includes(phrase)) {
      return phrase;
    }
  }
  return null;
}

export const SAFETY_QUESTION_TEXT =
  'Are you thinking about harming yourself or feel unsafe right now?';
