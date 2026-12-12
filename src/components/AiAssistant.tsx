import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, PhoneCall, Send, ShieldAlert } from 'lucide-react';
import { DEMO_STUDENT } from '../data/mockData';
import type { ChatMessage } from '../types';
import { getAssistantReply } from '../utils/aiClient';
import { detectCrisisKeyword, SAFETY_QUESTION_TEXT } from '../utils/safety';
import { StepProgress } from './StepProgress';

interface AiAssistantProps {
  onBack: () => void;
  onTriggerSos: (reason: string) => void;
  onTalkToPerson: (contextText: string) => void;
  onSubmitConversation: (transcriptText: string) => void;
}

const STARTER_PROMPTS = [
  "I'm stressed before first-year exams and haven't slept properly for days.",
  'I am worried about paying rent after losing my part-time shift.',
  'I need quiet room adjustments for my exams next week.',
];

function formatCurrentTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function AiAssistant({
  onBack,
  onTriggerSos,
  onTalkToPerson,
  onSubmitConversation,
}: AiAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      text: `Hi ${DEMO_STUDENT.firstName}. Take your time and tell me what has been going on in your own words. When you are ready, I will help turn this into a clear summary you can review before sharing.`,
      time: formatCurrentTime(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const [safetyAnswer, setSafetyAnswer] = useState<'no' | 'yes' | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const listEndRef = useRef<HTMLDivElement | null>(null);

  const studentMessages = messages.filter((m) => m.role === 'student');

  const sendText = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isReplying) return;

    // Deterministic crisis-keyword check BEFORE any AI call
    if (detectCrisisKeyword(trimmed)) {
      onTriggerSos('Crisis phrase detected in AI Assistant chat');
      return;
    }

    const nextStudentMsg: ChatMessage = {
      id: `stu-${Date.now()}`,
      role: 'student',
      text: trimmed,
      time: formatCurrentTime(),
    };

    const updated = [...messages, nextStudentMsg];
    setMessages(updated);
    setInput('');
    setErrorMsg('');
    setIsReplying(true);

    const reply = await getAssistantReply(updated, DEMO_STUDENT.firstName);

    setMessages((prev) => [
      ...prev,
      {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        text: reply,
        time: formatCurrentTime(),
      },
    ]);
    setIsReplying(false);
    window.setTimeout(() => listEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  const handleSendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendText(input);
  };

  const handleSubmitConcern = () => {
    const allStudentText = studentMessages.map((m) => m.text).join(' ');
    if (detectCrisisKeyword(allStudentText)) {
      onTriggerSos('Crisis phrase detected on submission');
      return;
    }
    if (studentMessages.length === 0) {
      setErrorMsg('Please share a short message about what is going on first.');
      return;
    }
    if (safetyAnswer !== 'no') {
      setErrorMsg('Please confirm the safety question below before submitting.');
      return;
    }
    onSubmitConversation(allStudentText);
  };

  return (
    <div className="mx-auto max-w-3xl py-4 sm:py-8">
      <StepProgress currentStep={1} />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2 text-sm font-semibold text-[#544D44] hover:text-[#1F1D1A]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to dashboard</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onTalkToPerson(
              studentMessages.map((m) => m.text).join(' ') ||
                'Riya chose to talk to a person instead of using the AI assistant.',
            )
          }
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#0F6B5D] bg-[#FBF8F2] px-4 py-2 text-sm font-semibold text-[#0F6B5D] hover:bg-[#EFE8DC] whitespace-nowrap transition-colors"
        >
          <PhoneCall className="h-4 w-4" aria-hidden="true" />
          <span>Talk to a person instead</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E3D9C8] bg-[#FBF8F2]">
        {/* Header */}
        <div className="border-b border-[#EAE0CE] px-6 py-5">
          <h1 className="text-2xl font-bold tracking-tight text-[#1F1D1A]">
            Describe what is going on in your own words
          </h1>
          <p className="mt-1 text-sm text-[#544D44]">
            This assistant only helps organize your concern into a summary. Fixed university rules pick your next step, and AI never decides whether you are safe.
          </p>
        </div>

        {/* Mandatory explicit safety question always visible */}
        <div className="border-b border-[#E7C2BE] bg-[#FBF0EE] px-6 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#B42318]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#1F1D1A]">{SAFETY_QUESTION_TEXT}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSafetyAnswer('no');
                  setErrorMsg('');
                }}
                aria-pressed={safetyAnswer === 'no'}
                className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                  safetyAnswer === 'no'
                    ? 'border-[#0F6B5D] bg-[#0F6B5D] text-white'
                    : 'border-[#D8CCB7] bg-[#FBF8F2] text-[#1F1D1A] hover:border-[#0F6B5D]'
                }`}
              >
                No, I’m safe
              </button>
              <button
                type="button"
                onClick={() => onTriggerSos('Explicit safety check in AI Assistant answered Yes')}
                className="min-h-[40px] rounded-lg bg-[#C81E1E] px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-[#9B1C1C] whitespace-nowrap transition-colors"
              >
                Yes — SOS
              </button>
            </div>
          </div>
        </div>

        {/* Chat transcript */}
        <div
          className="max-h-[360px] space-y-4 overflow-y-auto px-6 py-5"
          aria-live="polite"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'student' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[86%] rounded-2xl px-4 py-3 text-base leading-relaxed ${
                  msg.role === 'student'
                    ? 'bg-[#0F6B5D] text-white'
                    : 'bg-[#EFE8DC] text-[#1F1D1A]'
                }`}
              >
                {msg.text}
              </div>
              <span className="mt-1 px-1 font-mono text-xs text-[#7A7064] tabular-nums">
                {msg.role === 'student' ? DEMO_STUDENT.firstName : 'SAHAARA Assistant'} · {msg.time}
              </span>
            </div>
          ))}

          {isReplying && (
            <div className="flex items-start">
              <div className="rounded-2xl bg-[#EFE8DC] px-4 py-3 text-sm text-[#544D44]">
                Listening and drafting a reply...
              </div>
            </div>
          )}
          <div ref={listEndRef} />
        </div>

        {/* Quick starter phrases for easy mobile demo */}
        {studentMessages.length === 0 && (
          <div className="border-t border-[#EAE0CE] bg-[#F4EFE6]/70 px-6 py-3.5">
            <p className="text-xs font-semibold text-[#6B6257]">
              Or tap a quick example to try:
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendText(prompt)}
                  className="min-h-[40px] rounded-xl border border-[#DDD1BE] bg-[#FBF8F2] px-3 py-2 text-left text-sm text-[#2A2622] hover:border-[#0F6B5D] hover:bg-[#E8F0EC] transition-colors"
                >
                  “{prompt}”
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={handleSendSubmit}
          className="flex items-center gap-2 border-t border-[#EAE0CE] px-4 py-3.5 sm:px-6"
        >
          <label htmlFor="assistant-message" className="sr-only">
            Write your message
          </label>
          <input
            id="assistant-message"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Write what is on your mind..."
            className="min-h-[48px] flex-1 rounded-xl border border-[#D8CCB7] bg-[#FFFDF9] px-4 py-2.5 text-base text-[#1F1D1A] placeholder:text-[#8A8073] focus:border-[#0F6B5D]"
          />
          <button
            type="submit"
            disabled={!input.trim() || isReplying}
            className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-[#1F1D1A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#332F2A] disabled:opacity-45 whitespace-nowrap shrink-0 transition-colors"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Send</span>
          </button>
        </form>

        {/* Submit bar */}
        <div className="flex flex-col justify-between gap-3 border-t border-[#EAE0CE] bg-[#F4EFE6] px-6 py-4 sm:flex-row sm:items-center">
          <div>
            {errorMsg ? (
              <p role="alert" className="text-sm font-semibold text-[#B42318]">
                {errorMsg}
              </p>
            ) : (
              <p className="text-sm text-[#544D44]">
                Ready when you are—you will review and approve the summary next.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleSubmitConcern}
            className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#0F6B5D] px-6 py-3 text-base font-semibold text-white hover:bg-[#0B5348] whitespace-nowrap shrink-0 transition-colors"
          >
            <span>Submit concern</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
