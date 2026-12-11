import { useState } from 'react';
import type { FormEvent, KeyboardEvent, RefObject } from 'react';
import { CheckCircle2, Info, KeyRound, Send, Trash2 } from 'lucide-react';
import { HUMANITIES_DEPARTMENTS, QUICK_QUESTIONS } from '../data/humanitiesData.ts';

interface QuestionComposerProps {
  inputRef: RefObject<HTMLTextAreaElement | null>;
  question: string;
  onQuestionChange: (value: string) => void;
  selectedDepartmentId: string;
  onSelectDepartment: (departmentId: string) => void;
  onSubmitQuestion: (questionText?: string, overrideDepartmentId?: string) => void;
  isLoading: boolean;
  hasApiKey: boolean;
  onSaveInlineKey: (apiKey: string) => void;
  onDeleteKey: () => void;
  onOpenSettings: () => void;
}

export function QuestionComposer({
  inputRef,
  question,
  onQuestionChange,
  selectedDepartmentId,
  onSelectDepartment,
  onSubmitQuestion,
  isLoading,
  hasApiKey,
  onSaveInlineKey,
  onDeleteKey,
  onOpenSettings,
}: QuestionComposerProps) {
  const [inlineKeyInput, setInlineKeyInput] = useState('');

  const activeDepartment =
    HUMANITIES_DEPARTMENTS.find((dept) => dept.id === selectedDepartmentId) ??
    HUMANITIES_DEPARTMENTS[0];

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;
    onSubmitQuestion();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (!isLoading) {
        onSubmitQuestion();
      }
    }
  };

  const handleInlineKeySubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = inlineKeyInput.trim();
    if (!trimmed) return;
    onSaveInlineKey(trimmed);
    setInlineKeyInput('');
  };

  return (
    <section
      id="ask-desk"
      className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.04)]"
    >
      {/* Top API Key Strip (Password-masked input + sessionStorage notice) */}
      <div className="mb-6 pb-5 border-b border-stone-200/80 space-y-3">
        {hasApiKey ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-stone-600">
              <CheckCircle2
                className="w-4 h-4 text-emerald-700 shrink-0"
                aria-hidden="true"
              />
              <span className="font-semibold text-stone-800">
                Gemini API 키 설정됨
              </span>
              <span aria-hidden="true">·</span>
              <span>브라우저 sessionStorage 임시 저장 (탭 종료 시 삭제)</span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenSettings}
                className="text-xs font-semibold text-[#1E3A8A] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                키 변경
              </button>
              <button
                type="button"
                onClick={onDeleteKey}
                className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-stone-900 whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>키 삭제</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-start gap-2.5 text-xs text-stone-700 bg-[#f5f2eb] border border-stone-200 rounded-lg px-3.5 py-2.5 leading-relaxed">
              <Info
                className="w-4 h-4 text-[#1E3A8A] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                <strong>API 키 안내:</strong> Gemini API 키가 입력되지 않았습니다. 아래 입력창(또는 상단 <strong>API 키 설정</strong>)에 본인의 키를 입력하면 바로 질문할 수 있으며, 입력된 키는 브라우저의 <strong>sessionStorage</strong>에만 임시 저장되어 탭을 닫으면 사라집니다.
              </span>
            </div>

            <form
              onSubmit={handleInlineKeySubmit}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
            >
              <label htmlFor="inline-gemini-api-key" className="sr-only">
                Gemini API 키 입력
              </label>
              <div className="relative flex-1">
                <KeyRound
                  className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="inline-gemini-api-key"
                  type="password"
                  autoComplete="off"
                  spellCheck={false}
                  value={inlineKeyInput}
                  onChange={(e) => setInlineKeyInput(e.target.value)}
                  placeholder="Gemini API 키를 입력하세요 (비밀번호 마스킹 · 탭 닫으면 자동 삭제)"
                  className="w-full h-10 pl-10 pr-3.5 text-xs text-stone-900 placeholder:text-stone-400 bg-[#faf8f5] border border-stone-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
                />
              </div>
              <button
                type="submit"
                disabled={!inlineKeyInput.trim()}
                className="h-10 px-4 text-xs font-semibold text-white bg-stone-800 hover:bg-stone-900 disabled:bg-stone-300 disabled:text-stone-500 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                API 키 적용
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Interactive Department Filter Selector */}
      <div className="mb-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <span className="text-xs font-medium text-stone-500">
            전공 학과 선택
          </span>
          <span className="text-xs text-stone-500">
            {activeDepartment.name} · {activeDepartment.division}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="인문대학 학과 선택"
          className="flex flex-wrap gap-1.5"
        >
          {HUMANITIES_DEPARTMENTS.map((dept) => {
            const isSelected = dept.id === selectedDepartmentId;
            return (
              <button
                key={dept.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectDepartment(dept.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] ${
                  isSelected
                    ? 'bg-[#1E3A8A] text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200/80 hover:text-stone-900'
                }`}
              >
                {dept.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Question Input Form + [질문하기] Button */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <label htmlFor="academic-question-input" className="sr-only">
          전공 및 학사 안내 질문 입력창
        </label>
        <div className="flex flex-col sm:flex-row items-stretch gap-3">
          <div className="flex-1">
            <textarea
              ref={inputRef}
              id="academic-question-input"
              rows={2}
              value={question}
              onChange={(e) => onQuestionChange(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              maxLength={2000}
              placeholder={`예: ${activeDepartment.sampleQuestion}`}
              className="w-full min-h-[56px] px-4 py-3 text-[15px] leading-relaxed text-stone-900 placeholder:text-stone-400 bg-[#faf8f5] border border-stone-300 rounded-lg resize-none focus:outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15 transition-colors disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 min-h-[56px] px-7 py-3 text-sm font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172D6B] disabled:bg-stone-300 disabled:text-stone-500 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{isLoading ? '답변 작성 중...' : '질문하기'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
          <span>Enter 키로 바로 질문할 수 있습니다 (줄바꿈은 Shift + Enter)</span>
          <span className="font-mono tabular-nums">{question.length}/2000</span>
        </div>
      </form>

      {/* Hairline Divider & Quick Question Triggers */}
      <div className="mt-6 pt-5 border-t border-stone-200/80">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-stone-500 mr-1 whitespace-nowrap">
            예시 질문
          </span>
          {QUICK_QUESTIONS.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={isLoading}
              onClick={() => {
                onSelectDepartment(item.departmentId);
                onQuestionChange(item.prompt);
                onSubmitQuestion(item.prompt, item.departmentId);
              }}
              className="px-3 py-1.5 text-xs font-medium text-stone-700 bg-[#faf8f5] border border-stone-200 rounded-lg hover:border-[#1E3A8A]/50 hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
