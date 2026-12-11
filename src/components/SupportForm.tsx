import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, PhoneCall, ShieldAlert } from 'lucide-react';
import { StepProgress } from './StepProgress';
import { detectCrisisKeyword, SAFETY_QUESTION_TEXT } from '../utils/safety';

type TopicId = 'exam_stress' | 'cant_sleep' | 'money_worries' | 'something_else';

interface TopicOption {
  id: TopicId;
  title: string;
  description: string;
}

const TOPICS: TopicOption[] = [
  {
    id: 'exam_stress',
    title: 'Exam stress',
    description: 'Feeling overwhelmed by tests, coursework deadlines, or revision pressure.',
  },
  {
    id: 'cant_sleep',
    title: "Can't sleep",
    description: 'Trouble falling asleep, racing thoughts at night, or feeling exhausted.',
  },
  {
    id: 'money_worries',
    title: 'Money worries',
    description: 'Stress about tuition, rent, food, or unexpected living expenses.',
  },
  {
    id: 'something_else',
    title: 'Something else',
    description: 'Study adjustments, personal stress, or anything else on your mind.',
  },
];

interface SupportFormProps {
  onBack: () => void;
  onTriggerSos: (reason: string) => void;
  onTalkToPerson: (contextText: string) => void;
  onSubmitForm: (compiledConcernText: string) => void;
}

export function SupportForm({
  onBack,
  onTriggerSos,
  onTalkToPerson,
  onSubmitForm,
}: SupportFormProps) {
  const [selectedTopic, setSelectedTopic] = useState<TopicId | null>(null);
  const [q1Answer, setQ1Answer] = useState('');
  const [q2Answer, setQ2Answer] = useState('');
  const [q3Notes, setQ3Notes] = useState('');
  const [safetyAnswer, setSafetyAnswer] = useState<'no' | 'yes' | null>(null);
  const [validationError, setValidationError] = useState('');

  // Conditional follow-up questions tailored to the chosen plain-language card
  const getFollowUpQuestions = (topic: TopicId) => {
    if (topic === 'money_worries') {
      return {
        q1Label: '1. What feels most urgent right now?',
        q1Options: [
          'Everyday essentials (food, groceries, transport)',
          'Rent or housing bills',
          'Tuition, books, or course fees',
        ],
        q2Label: '2. How much is this affecting your week?',
        q2Options: [
          'A little — I want to plan ahead and know my options',
          'A lot — it is distracting me from classes and sleep',
          'Severely — I need urgent financial help this week',
        ],
      };
    }

    if (topic === 'something_else') {
      return {
        q1Label: '1. What area does this affect most?',
        q1Options: [
          'Accessibility or classroom/exam adjustments (quiet room, extra time)',
          'Classes, grades, or falling behind in coursework',
          'Personal wellbeing, stress, or feeling isolated',
        ],
        q2Label: '2. How much is this getting in the way of daily life?',
        q2Options: [
          'A little — I am managing mostly',
          'A lot — it is hard to keep up',
          'Severely — I feel stuck and need support soon',
        ],
      };
    }

    if (topic === 'cant_sleep') {
      return {
        q1Label: '1. How long have you been having trouble sleeping?',
        q1Options: [
          'Just started this week',
          'For 1 to 3 weeks',
          'More than a month or barely sleeping at all',
        ],
        q2Label: '2. What seems to keep you awake most?',
        q2Options: [
          'Stress about upcoming exams or coursework deadlines',
          'Racing thoughts, anxiety, or feeling overwhelmed',
          'Irregular schedule or physical exhaustion',
        ],
      };
    }

    // exam_stress
    return {
      q1Label: '1. How is exam stress showing up for you right now?',
      q1Options: [
        'Trouble focusing or planning my study schedule',
        'Trouble sleeping, feeling anxious, or exhausted before exams',
        'Feeling unable to cope and falling behind across classes',
      ],
      q2Label: '2. How much is this getting in the way of daily life?',
      q2Options: [
        'A little — I am managing mostly and want tips',
        'A lot — it is affecting my sleep and focus this week',
        'Severely — I feel stuck and need support soon',
      ],
    };
  };

  const handleTopicSelect = (topicId: TopicId) => {
    setSelectedTopic(topicId);
    setQ1Answer('');
    setQ2Answer('');
    setValidationError('');
  };

  const handleFillRiyaExample = () => {
    setSelectedTopic('exam_stress');
    setQ1Answer('Trouble sleeping, feeling anxious, or exhausted before exams');
    setQ2Answer('A lot — it is affecting my sleep and focus this week');
    setQ3Notes(
      'My first-year exams start next week and I have barely slept for four nights. I feel overwhelmed every time I try to revise.',
    );
    setSafetyAnswer('no');
    setValidationError('');
  };

  const handleSafetySelect = (choice: 'no' | 'yes') => {
    setSafetyAnswer(choice);
    setValidationError('');
    if (choice === 'yes') {
      onTriggerSos('Explicit safety check answered Yes');
    }
  };

  const buildCompiledText = () => {
    const topicTitle = TOPICS.find((t) => t.id === selectedTopic)?.title ?? 'General concern';
    return [
      `Selected topic: ${topicTitle}.`,
      q1Answer ? `Follow-up 1: ${q1Answer}.` : '',
      q2Answer ? `Impact level: ${q2Answer}.` : '',
      q3Notes.trim() ? `Student details: ${q3Notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' ');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Deterministic crisis-keyword guard before anything else
    if (detectCrisisKeyword(q3Notes)) {
      onTriggerSos('Crisis keyword detected in support form');
      return;
    }

    if (!selectedTopic) {
      setValidationError('Please choose one of the four cards above.');
      return;
    }
    if (!q1Answer || !q2Answer) {
      setValidationError('Please answer the first two short questions so we can match the right next step.');
      return;
    }
    if (safetyAnswer !== 'no') {
      setValidationError('Please answer the safety question before submitting.');
      return;
    }

    onSubmitForm(buildCompiledText());
  };

  const followUps = selectedTopic ? getFollowUpQuestions(selectedTopic) : null;

  return (
    <div className="mx-auto max-w-3xl py-4 sm:py-8">
      <StepProgress currentStep={1} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2 text-sm font-semibold text-[#544D44] hover:text-[#1F1D1A]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to dashboard</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleFillRiyaExample}
            className="min-h-[40px] rounded-xl border border-[#D8CCB7] bg-[#FBF8F2] px-3.5 py-2 text-sm font-medium text-[#0F6B5D] hover:bg-[#EFE8DC] whitespace-nowrap transition-colors"
          >
            Fill Riya’s example
          </button>
          <button
            type="button"
            onClick={() => onTalkToPerson(buildCompiledText() || 'Riya requested to talk directly with a support staff member.')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#D8CCB7] bg-[#FBF8F2] px-3.5 py-2 text-sm font-semibold text-[#1F1D1A] hover:bg-[#EFE8DC] whitespace-nowrap transition-colors"
          >
            <PhoneCall className="h-4 w-4 text-[#0F6B5D]" aria-hidden="true" />
            <span>Talk to a person instead</span>
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-8 rounded-2xl border border-[#E3D9C8] bg-[#FBF8F2] p-6 sm:p-8"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1F1D1A] sm:text-3xl">
            What is weighing on you right now?
          </h1>
          <p className="mt-2 text-base text-[#544D44]">
            Pick the plain-language option that feels closest. You do not need to pick a department.
          </p>
        </div>

        {/* Step A: Plain-language cards */}
        <fieldset>
          <legend className="sr-only">Choose a topic</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {TOPICS.map((topic) => {
              const isSelected = selectedTopic === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => handleTopicSelect(topic.id)}
                  aria-pressed={isSelected}
                  className={`flex min-h-[104px] flex-col justify-between rounded-xl border p-5 text-left transition-colors ${
                    isSelected
                      ? 'border-[#0F6B5D] bg-[#E8F0EC]'
                      : 'border-[#E3D9C8] bg-[#F4EFE6]/60 hover:border-[#B8AA93]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-lg font-semibold text-[#1F1D1A]">{topic.title}</span>
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? 'border-[#0F6B5D] bg-[#0F6B5D] text-white'
                          : 'border-[#C9BDA9] bg-[#FBF8F2]'
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#544D44]">
                    {topic.description}
                  </p>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Step B: 3 short conditional follow-up questions */}
        {followUps && (
          <div className="space-y-7 border-t border-[#EAE0CE] pt-7">
            {/* Q1 */}
            <fieldset>
              <legend className="text-base font-semibold text-[#1F1D1A]">
                {followUps.q1Label}
              </legend>
              <div className="mt-3 space-y-2.5">
                {followUps.q1Options.map((option) => {
                  const selected = q1Answer === option;
                  return (
                    <label
                      key={option}
                      className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-base transition-colors ${
                        selected
                          ? 'border-[#0F6B5D] bg-[#E8F0EC] font-medium text-[#1F1D1A]'
                          : 'border-[#E3D9C8] bg-[#F4EFE6]/50 text-[#332E28] hover:border-[#B8AA93]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="q1"
                        value={option}
                        checked={selected}
                        onChange={() => {
                          setQ1Answer(option);
                          setValidationError('');
                        }}
                        className="h-4 w-4 accent-[#0F6B5D]"
                      />
                      <span>{option}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Q2 */}
            {q1Answer && (
              <fieldset>
                <legend className="text-base font-semibold text-[#1F1D1A]">
                  {followUps.q2Label}
                </legend>
                <div className="mt-3 space-y-2.5">
                  {followUps.q2Options.map((option) => {
                    const selected = q2Answer === option;
                    return (
                      <label
                        key={option}
                        className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-base transition-colors ${
                          selected
                            ? 'border-[#0F6B5D] bg-[#E8F0EC] font-medium text-[#1F1D1A]'
                            : 'border-[#E3D9C8] bg-[#F4EFE6]/50 text-[#332E28] hover:border-[#B8AA93]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="q2"
                          value={option}
                          checked={selected}
                          onChange={() => {
                            setQ2Answer(option);
                            setValidationError('');
                          }}
                          className="h-4 w-4 accent-[#0F6B5D]"
                        />
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {/* Q3: Free-text context */}
            {q2Answer && (
              <div>
                <label htmlFor="support-notes" className="block text-base font-semibold text-[#1F1D1A]">
                  3. Anything else you want to share? <span className="font-normal text-[#6B6257]">(optional)</span>
                </label>
                <p className="mt-1 text-sm text-[#544D44]">
                  A sentence or two helps us prepare a clear summary for you to review before sharing.
                </p>
                <textarea
                  id="support-notes"
                  rows={3}
                  value={q3Notes}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setQ3Notes(nextVal);
                    if (detectCrisisKeyword(nextVal)) {
                      onTriggerSos('Crisis phrase typed in support form');
                    }
                  }}
                  placeholder="For example: My first-year exams start next week and I haven't been sleeping well..."
                  className="mt-2.5 w-full rounded-xl border border-[#D8CCB7] bg-[#FFFDF9] px-4 py-3 text-base text-[#1F1D1A] placeholder:text-[#8A8073] focus:border-[#0F6B5D]"
                />
              </div>
            )}

            {/* Mandatory explicit safety question */}
            <fieldset className="rounded-xl border border-[#E7C2BE] bg-[#FBF0EE] p-5">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#B42318]" aria-hidden="true" />
                <div>
                  <legend className="text-base font-semibold text-[#1F1D1A]">
                    Safety check: {SAFETY_QUESTION_TEXT}
                  </legend>
                  <p className="mt-1 text-sm text-[#5C2323]">
                    Choosing “Yes” takes you directly to immediate human crisis support with no forms or AI.
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleSafetySelect('no')}
                  aria-pressed={safetyAnswer === 'no'}
                  className={`min-h-[50px] rounded-xl border px-4 py-3 text-base font-semibold transition-colors ${
                    safetyAnswer === 'no'
                      ? 'border-[#0F6B5D] bg-[#0F6B5D] text-white'
                      : 'border-[#D8CCB7] bg-[#FBF8F2] text-[#1F1D1A] hover:border-[#0F6B5D]'
                  }`}
                >
                  No, I am safe right now
                </button>
                <button
                  type="button"
                  onClick={() => handleSafetySelect('yes')}
                  aria-pressed={safetyAnswer === 'yes'}
                  className="min-h-[50px] rounded-xl border border-[#C81E1E] bg-[#C81E1E] px-4 py-3 text-base font-semibold text-white hover:bg-[#9B1C1C] transition-colors"
                >
                  Yes — get help now
                </button>
              </div>
            </fieldset>
          </div>
        )}

        {validationError && (
          <p role="alert" className="text-sm font-semibold text-[#B42318]">
            {validationError}
          </p>
        )}

        <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[#EAE0CE] pt-6 sm:flex-row sm:items-center">
          <p className="text-sm text-[#6B6257]">
            Nothing is shared with university staff until you review and approve your summary.
          </p>
          <button
            type="submit"
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#0F6B5D] px-6 py-3 text-base font-semibold text-white hover:bg-[#0B5348] whitespace-nowrap shrink-0 transition-colors"
          >
            <span>Submit concern</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}
