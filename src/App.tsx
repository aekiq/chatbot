/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { AlertCircle, BookOpen, RotateCcw } from 'lucide-react';
import { Header } from './components/Header.tsx';
import { QuestionComposer } from './components/QuestionComposer.tsx';
import { AnswerCard } from './components/AnswerCard.tsx';
import { ReferenceSections } from './components/ReferenceSections.tsx';
import { GeminiSettingsModal } from './components/GeminiSettingsModal.tsx';
import { HUMANITIES_DEPARTMENTS } from './data/humanitiesData.ts';
import {
  askGeminiAdvisor,
  clearStoredGeminiApiKey,
  getStoredGeminiApiKey,
  setStoredGeminiApiKey,
} from './services/geminiAdvisor.ts';
import type { AdvisingCardEntry, ConversationTurn } from './types/advising.ts';

const STORAGE_KEY = 'humanities_advising_cards_v1';

function formatTimeLabel(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export default function App() {
  const [question, setQuestion] = useState('');
  const [selectedDepartmentId, setSelectedDepartmentId] = useState('all');
  const [cards, setCards] = useState<AdvisingCardEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AdvisingCardEntry[];
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage read error
    }
    return [];
  });
  const [apiKey, setApiKey] = useState<string>(() => getStoredGeminiApiKey());
  const [isLoading, setIsLoading] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedAttempt, setLastFailedAttempt] = useState<{
    question: string;
    departmentId: string;
  } | null>(null);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsNotice, setSettingsNotice] = useState<string | null>(null);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const cardsSectionRef = useRef<HTMLElement | null>(null);

  const hasApiKey = apiKey.trim().length > 0;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    } catch {
      // Ignore storage quota error
    }
  }, [cards]);

  const focusComposer = () => {
    const desk = document.getElementById('ask-desk');
    desk?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      inputRef.current?.focus();
    }, 200);
  };

  const openSettingsModal = (notice: string | null = null) => {
    setSettingsNotice(notice);
    setIsSettingsOpen(true);
  };

  const handleSaveKey = (newKey: string) => {
    const trimmed = newKey.trim();
    setStoredGeminiApiKey(trimmed);
    setApiKey(trimmed);
    setSettingsNotice(null);
    setErrorMessage(null);
  };

  const handleDeleteKey = () => {
    clearStoredGeminiApiKey();
    setApiKey('');
    setSettingsNotice(null);
  };

  const handleSubmitQuestion = async (
    overrideQuestion?: string,
    overrideDepartmentId?: string
  ) => {
    const targetQuestion = (overrideQuestion ?? question).trim();
    const targetDeptId = overrideDepartmentId ?? selectedDepartmentId;

    if (isLoading) return;

    if (!targetQuestion) {
      setErrorMessage('질문 내용을 먼저 입력해 주세요.');
      setLastFailedAttempt(null);
      inputRef.current?.focus();
      return;
    }

    const activeKey = apiKey.trim() || getStoredGeminiApiKey();
    if (!activeKey) {
      setErrorMessage(
        'Gemini API 키가 입력되지 않았습니다. 화면 상단의 입력창이나 [API 키 설정]에서 본인 키를 먼저 입력해 주세요.'
      );
      setLastFailedAttempt(null);
      openSettingsModal(
        '질문을 실행하려면 먼저 본인 Gemini API 키를 입력해야 합니다. 입력된 키는 브라우저 sessionStorage에만 임시 저장되어 탭을 닫으면 사라집니다.'
      );
      return;
    }

    const deptObj =
      HUMANITIES_DEPARTMENTS.find((d) => d.id === targetDeptId) ??
      HUMANITIES_DEPARTMENTS[0];

    setErrorMessage(null);
    setLastFailedAttempt(null);
    setPendingQuestion(targetQuestion);
    setIsLoading(true);
    setQuestion('');

    const history: ConversationTurn[] = cards
      .slice(0, 4)
      .reverse()
      .map((c) => ({
        question: c.question,
        department: c.answer.department,
        title: c.answer.title,
        summary: c.answer.summary,
      }));

    try {
      const answer = await askGeminiAdvisor({
        apiKey: activeKey,
        question: targetQuestion,
        department: deptObj.name,
        history,
      });

      const newEntry: AdvisingCardEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        question: targetQuestion,
        selectedDepartment: deptObj.name,
        createdAt: formatTimeLabel(new Date()),
        answer,
      };

      setCards((prev) => [newEntry, ...prev]);

      setTimeout(() => {
        cardsSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 60);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : '네트워크 연결을 확인한 뒤 다시 시도해 주세요.';
      setErrorMessage(message);
      setLastFailedAttempt({
        question: targetQuestion,
        departmentId: targetDeptId,
      });
      setQuestion(targetQuestion);
    } finally {
      setIsLoading(false);
      setPendingQuestion(null);
    }
  };

  const handleRemoveCard = (id: string) => {
    setCards((prev) => prev.filter((card) => card.id !== id));
  };

  const handleClearAll = () => {
    setCards([]);
    setErrorMessage(null);
  };

  const handleSelectAndAskDepartment = (
    departmentId: string,
    sampleQuestion: string
  ) => {
    setSelectedDepartmentId(departmentId);
    setQuestion(sampleQuestion);
    focusComposer();
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#faf8f5] text-stone-900">
      <Header
        hasApiKey={hasApiKey}
        onOpenSettings={() => openSettingsModal(null)}
      />

      <GeminiSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => {
          setIsSettingsOpen(false);
          setSettingsNotice(null);
        }}
        hasApiKey={hasApiKey}
        promptNotice={settingsNotice}
        onSaveKey={handleSaveKey}
        onDeleteKey={handleDeleteKey}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 sm:py-14 space-y-12">
        {/* Editorial Masthead */}
        <section className="max-w-3xl space-y-3">
          <p className="text-xs font-medium text-stone-500">
            인문대학 전공·학사지도 데스크 · 교육과정 · 졸업요건 · 다전공 안내
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 leading-[1.3] text-balance">
            인문대학 전공과 학사 규정, 궁금한 점을 바로 질문하세요
          </h1>
          <p className="text-[15px] text-stone-600 leading-relaxed max-w-2xl">
            학과를 선택하고 질문을 입력하면 전공필수, 복수·부전공 학점 기준, 졸업 요건을 구조화된 안내 카드로 정리해 드립니다.
          </p>
        </section>

        {/* Primary Composer: Question Input + [질문하기] Button */}
        <QuestionComposer
          inputRef={inputRef}
          question={question}
          onQuestionChange={setQuestion}
          selectedDepartmentId={selectedDepartmentId}
          onSelectDepartment={setSelectedDepartmentId}
          onSubmitQuestion={handleSubmitQuestion}
          isLoading={isLoading}
          hasApiKey={hasApiKey}
          onSaveInlineKey={handleSaveKey}
          onDeleteKey={handleDeleteKey}
          onOpenSettings={() => openSettingsModal(null)}
        />

        {/* Answer Cards Area */}
        <section
          id="answer-cards"
          ref={cardsSectionRef}
          aria-live="polite"
          className="space-y-6 scroll-mt-24"
        >
          <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-3">
            <div className="flex items-baseline gap-2.5">
              <h2 className="font-serif text-xl font-semibold text-stone-900">
                학사 안내 답변 카드
              </h2>
              <span className="text-xs font-mono tabular-nums text-stone-500">
                {cards.length}건
              </span>
            </div>

            {cards.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-xs font-medium text-stone-500 hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                기록 전체 지우기
              </button>
            )}
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="p-5 bg-white border border-red-300 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="w-5 h-5 text-red-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-red-900">
                    오류 안내
                  </p>
                  <p className="text-sm text-stone-700 leading-relaxed">
                    {errorMessage}
                  </p>
                </div>
              </div>

              {lastFailedAttempt && (
                <button
                  type="button"
                  onClick={() =>
                    handleSubmitQuestion(
                      lastFailedAttempt.question,
                      lastFailedAttempt.departmentId
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>다시 시도</span>
                </button>
              )}
            </div>
          )}

          {/* Loading Card */}
          {isLoading && (
            <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-5 animate-pulse">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#1E3A8A]">
                  학사 요람과 이수 기준을 정리하여 답변 카드를 작성하고 있습니다
                </span>
                <span className="text-xs text-stone-400">작성 중</span>
              </div>
              {pendingQuestion && (
                <p className="text-sm text-stone-600">
                  <span className="font-semibold text-stone-800 mr-2">질문</span>
                  {pendingQuestion}
                </p>
              )}
              <div className="space-y-3 pt-2">
                <div className="h-6 bg-stone-200/80 rounded w-2/3" />
                <div className="h-4 bg-stone-100 rounded w-full" />
                <div className="h-4 bg-stone-100 rounded w-5/6" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="h-14 bg-stone-100 rounded-lg" />
                <div className="h-14 bg-stone-100 rounded-lg" />
                <div className="h-14 bg-stone-100 rounded-lg" />
              </div>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && cards.length === 0 && !errorMessage && (
            <div className="bg-white border border-stone-200 rounded-xl p-8 sm:p-10">
              <div className="max-w-2xl space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-stone-500">
                  <BookOpen className="w-4 h-4 text-[#1E3A8A]" aria-hidden="true" />
                  <span>답변 카드 안내</span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-stone-900">
                  {hasApiKey
                    ? '아직 질문한 학사 내역이 없습니다'
                    : 'Gemini API 키를 입력하고 첫 학사 안내를 받아보세요'}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {hasApiKey
                    ? '위의 입력창에 전공 교육과정, 복수·부전공 학점, 졸업논문, 교직이수, 수강신청에 대해 질문하고 [질문하기] 버튼을 눌러 보세요. 각 질문마다 핵심 요약, 세부 항목, 학점 기준표, 확인 사항이 담긴 카드가 생성됩니다.'
                    : '현재 Gemini API 키가 입력되지 않았습니다. 상단 입력창 또는 [API 키 설정]에 본인 키를 입력하시면 브라우저에서 바로 답변 카드를 생성해 드립니다. (입력된 키는 sessionStorage에 임시 보관되며 탭을 닫으면 사라집니다.)'}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {!hasApiKey && (
                    <button
                      type="button"
                      onClick={() => openSettingsModal(null)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172D6B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Gemini API 키 입력하기
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const sample = HUMANITIES_DEPARTMENTS[0].sampleQuestion;
                      setSelectedDepartmentId('all');
                      setQuestion(sample);
                      if (hasApiKey) {
                        void handleSubmitQuestion(sample, 'all');
                      } else {
                        focusComposer();
                      }
                    }}
                    className="px-4 py-2 text-xs font-semibold text-[#1E3A8A] bg-[#faf8f5] border border-stone-300 rounded-lg hover:border-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {hasApiKey ? '예시 질문으로 첫 답변 카드 받아보기' : '예시 질문 채워넣기'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Rendered Answer Cards */}
          {cards.length > 0 && (
            <div className="space-y-6">
              {cards.map((entry, idx) => (
                <AnswerCard
                  key={entry.id}
                  entry={entry}
                  indexNumber={cards.length - idx}
                  onAskFollowUp={(followUp) =>
                    handleSubmitQuestion(followUp, selectedDepartmentId)
                  }
                  onRemove={handleRemoveCard}
                  isLoading={isLoading}
                />
              ))}
            </div>
          )}
        </section>

        {/* Department Guides & Academic Timeline */}
        <ReferenceSections
          selectedDepartmentId={selectedDepartmentId}
          onSelectAndAskDepartment={handleSelectAndAskDepartment}
        />
      </main>

      <footer className="border-t border-stone-200 bg-white/70 mt-16">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-500">
          <p className="font-medium text-stone-700">
            인문대학 전공 학사 안내 데스크
          </p>
          <p>
            제시되는 표준 학점과 규정은 참고용 안내이며, 최종 졸업 사정 기준은 소속 대학 학칙 및 입학 연도 수강편람을 확인하세요.
          </p>
        </div>
      </footer>
    </div>
  );
}
