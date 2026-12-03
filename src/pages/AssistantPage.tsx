import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, Send } from 'lucide-react';
import { CAREERS_DATA } from '../data/sampleData';
import { useCareer } from '../context/CareerContext';
import { TaskStatus } from '../types';

const SUGGESTED_QUESTIONS = [
  'What should I focus on this week?',
  'Recommend courses for my target career',
  'Suggest a portfolio project idea',
  'How can I improve my resume?',
  'Review my internship and interview readiness',
  'Which career tracks match my interests?',
];

export const AssistantPage: React.FC = () => {
  const { state, sendAssistantMessage, clearAssistantHistory, setActivePage } = useCareer();
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const targetCareer =
    CAREERS_DATA.find((c) => c.id === state.profile.targetCareerId) || CAREERS_DATA[0];
  const pendingTasksCount = state.roadmapTasks.filter(
    (t) => t.status !== TaskStatus.Completed
  ).length;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.assistantMessages.length]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendAssistantMessage(input);
    setInput('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1E293B] sm:text-3xl">
            AI Career Assistant
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Simulated rule-based assistant connected to your saved roadmap, courses, projects, and
            internship tracker.
          </p>
        </div>

        <button
          type="button"
          onClick={clearAssistantHistory}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#64748B] hover:text-[#1E293B] transition-colors whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Chat</span>
        </button>
      </div>

      {/* Clear Simulated Mode Notice */}
      <div className="rounded-xl border border-[#E2E8F0] bg-[#EFF6FF] px-4 py-3 text-xs text-[#1E293B]">
        <span className="font-semibold">Simulated Assistant Mode:</span> Responses are generated
        locally using rule-based recommendations over your stored CareerOS profile rather than an
        external live AI API.
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chat Column */}
        <div className="flex h-[560px] flex-col rounded-xl border border-[#E2E8F0] bg-white lg:col-span-8">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {state.assistantMessages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-[#4F46E5] text-white'
                        : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#1E293B]'
                    }`}
                  >
                    {msg.text}

                    {!isUser && msg.actionPage && msg.actionLabel && (
                      <div className="mt-3 border-t border-[#E2E8F0] pt-2.5">
                        <button
                          type="button"
                          onClick={() => setActivePage(msg.actionPage!)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA]"
                        >
                          <span>{msg.actionLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                  <span className="mt-1 font-mono text-[11px] text-[#64748B]">
                    {isUser ? 'You' : 'CareerOS Simulated Assistant'} · {msg.timestamp}
                  </span>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-[#E2E8F0] p-3.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about weekly priorities, courses, projects, or interviews..."
              className="flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5] focus:bg-white"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#4338CA] disabled:opacity-50 transition-colors"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>

        {/* Context & Suggested Prompts Column */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <h2 className="font-display text-sm font-bold text-[#1E293B]">Suggested Questions</h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Click any prompt for guidance tailored to your saved data.
            </p>
            <div className="mt-3 space-y-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendAssistantMessage(q)}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-left text-xs font-medium text-[#1E293B] transition-colors hover:border-[#4F46E5]/40 hover:bg-[#EFF6FF]"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <h2 className="font-display text-sm font-bold text-[#1E293B]">
              Referenced Student Context
            </h2>
            <dl className="mt-3 space-y-2.5 text-xs">
              <div className="flex justify-between gap-2 border-b border-[#E2E8F0] pb-2">
                <dt className="text-[#64748B]">Target Career</dt>
                <dd className="font-medium text-[#1E293B] text-right">{targetCareer.title}</dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-[#E2E8F0] pb-2">
                <dt className="text-[#64748B]">Pending Roadmap Tasks</dt>
                <dd className="font-mono font-medium text-[#1E293B] tabular-nums">
                  {pendingTasksCount}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-[#E2E8F0] pb-2">
                <dt className="text-[#64748B]">Portfolio Projects</dt>
                <dd className="font-mono font-medium text-[#1E293B] tabular-nums">
                  {state.projects.length}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Tracked Applications</dt>
                <dd className="font-mono font-medium text-[#1E293B] tabular-nums">
                  {state.applications.length}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};
