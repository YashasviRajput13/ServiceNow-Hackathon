import type { AnalysisResult, ChatMessage, ConcernCategory, UrgencyLevel } from '../types';

// Keyword fallback classifier so the hackathon demo never breaks if Gemini API is unavailable.
export function fallbackAnalyzeConcern(text: string): AnalysisResult {
  const lower = text.toLowerCase();

  let category: ConcernCategory = 'other';
  if (
    /\b(money|rent|tuition|fees|bursary|food|broke|afford|bills|financial|loan|scholarship)\b/.test(
      lower,
    )
  ) {
    category = 'financial';
  } else if (
    /\b(disability|accommodation|extra time|adhd|dyslexia|chronic|mobility|quiet room|accessible|accessibility|adjustment)\b/.test(
      lower,
    )
  ) {
    category = 'accommodation';
  } else if (
    /\b(sleep|insomnia|anxious|anxiety|stress|overwhelmed|panic|lonely|exhausted|burnout|crying|depressed|mental|tired)\b/.test(
      lower,
    )
  ) {
    // If exams AND sleep/anxiety appear together, classify as wellbeing when sleep/distress is prominent,
    // or academic if primarily about grades/coursework without sleep/wellbeing distress.
    const hasSleepOrDistress = /\b(sleep|insomnia|panic|anxious|anxiety|exhausted|crying|depressed|overwhelmed|can't sleep)\b/.test(
      lower,
    );
    category = hasSleepOrDistress ? 'wellbeing' : 'academic';
  } else if (
    /\b(exam|exams|course|grade|assignment|deadline|professor|study|failing|class|classes|extension)\b/.test(
      lower,
    )
  ) {
    category = 'academic';
  }

  let urgency: UrgencyLevel = 'moderate';
  if (
    /\b(severely|stuck|haven't slept|barely slept|can't cope|cannot cope|panic|breaking down|urgent|eviction|no food|weeks|more than a month|can't get out of bed|really struggling)\b/.test(
      lower,
    )
  ) {
    urgency = 'high';
  } else if (
    /\b(a little|managing|just started|mild|curious|tips|small question|mostly okay|slightly)\b/.test(
      lower,
    )
  ) {
    urgency = 'mild';
  }

  const cleaned = text.replace(/\s+/g, ' ').trim();
  const excerpt = cleaned.length > 150 ? `${cleaned.slice(0, 147).trim()}...` : cleaned;

  const summaryByCategory: Record<ConcernCategory, string> = {
    wellbeing: `Riya shared that she is experiencing stress and difficulty sleeping that is affecting her daily routine. Details shared: "${excerpt}"`,
    academic: `Riya is looking for support with coursework or upcoming exam pressure. Details shared: "${excerpt}"`,
    financial: `Riya shared concerns about managing money, living costs, or university fees. Details shared: "${excerpt}"`,
    accommodation: `Riya is requesting guidance on study or accessibility adjustments to help her participate comfortably. Details shared: "${excerpt}"`,
    other: `Riya reached out for support with a personal concern affecting her university week. Details shared: "${excerpt}"`,
  };

  return {
    category,
    urgency,
    summary: summaryByCategory[category],
    engine: 'keyword-fallback',
  };
}

export async function analyzeConcernWithGemini(
  text: string,
  source: 'form' | 'assistant',
): Promise<AnalysisResult> {
  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);

    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, source }),
      signal: controller.signal,
    });
    window.clearTimeout(timeout);

    if (!response.ok) {
      return fallbackAnalyzeConcern(text);
    }

    const data = await response.json();
    if (data && data.category && data.urgency && data.summary) {
      return {
        category: data.category,
        urgency: data.urgency,
        summary: data.summary,
        engine: 'gemini',
      };
    }
    return fallbackAnalyzeConcern(text);
  } catch {
    return fallbackAnalyzeConcern(text);
  }
}

export async function getAssistantReply(
  messages: ChatMessage[],
  studentName: string,
): Promise<string> {
  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName,
        messages: messages.map((m) => ({ role: m.role, text: m.text })),
      }),
      signal: controller.signal,
    });
    window.clearTimeout(timeout);

    if (response.ok) {
      const data = await response.json();
      if (typeof data?.reply === 'string' && data.reply.trim()) {
        return data.reply.trim();
      }
    }
  } catch {
    // Fall through to calm offline prompt so the conversation continues smoothly.
  }

  const studentTurns = messages.filter((m) => m.role === 'student').length;
  if (studentTurns === 1) {
    return 'Thank you for sharing that, Riya—it makes sense that this feels heavy right now. How long has this been going on, and how is it affecting your sleep or classes?';
  }
  return 'I appreciate you explaining a bit more. Whenever you feel ready, tap "Submit concern" below and I will prepare a short summary you can review and edit before anything is shared.';
}
